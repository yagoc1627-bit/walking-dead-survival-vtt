delta="1" aria-label="Aumentar ${key}">+</button>`;
      input.before(stepper);
      stepper.insertBefore(input, stepper.lastElementChild);
      score.classList.add("twdu-score-control");
    });
  };
  decorateAttributes();
  if (abilities && window.MutationObserver) {
    new MutationObserver(decorateAttributes).observe(abilities, { childList: true, subtree: true });
  }

  const addStatusMeter = (name, count) => {
    const control = workspace?.querySelector(`[name="${name}"]`);
    const resource = control?.closest(".resource");
    if (!resource || resource.querySelector(".twdu-status-meter")) return;
    const meter = document.createElement("span");
    meter.className = "twdu-status-meter";
    meter.setAttribute("aria-hidden", "true");
    meter.dataset.for = name;
    meter.innerHTML = Array.from({ length: count }, () => "<i></i>").join("");
    const note = resource.querySelector("small");
    resource.insertBefore(meter, note || null);
  };
  addStatusMeter("health.value", 3);
  addStatusMeter("stress.value", 10);
  const syncStatusMeters = () => {
    const health = Number(workspace?.querySelector('[name="health.value"]')?.value ?? 3);
    const stress = Number(workspace?.querySelector('[name="stress.value"]')?.value ?? 0);
    workspace?.querySelectorAll('.twdu-status-meter[data-for="health.value"] i').forEach((pip, i) => pip.classList.toggle("is-on", i < health));
    workspace?.querySelectorAll('.twdu-status-meter[data-for="stress.value"] i').forEach((pip, i) => pip.classList.toggle("is-on", i < stress));
  };
  syncStatusMeters();
  ["input", "change"].forEach(type => workspace?.addEventListener(type, event => {
    if (["health.value", "stress.value"].includes(event.target?.name)) syncStatusMeters();
  }));
  document.addEventListener("click", event => {
    if (event.target.closest('[data-step="health.value"], [data-step="stress.value"]')) syncStatusMeters();
  });
  if (typeof fillForm === "function") {
    const originalFillForm = fillForm;
    fillForm = function (...args) { const result = originalFillForm.apply(this, args); syncStatusMeters(); return result; };
  }

  const oldTabs = document.querySelector(".sheet-tabs");
  if (oldTabs) oldTabs.setAttribute("aria-hidden", "true");
  const setView = view => {
    if (!views.some(([key]) => key === view)) return;
    document.body.classList.remove("twdu-view-character", "twdu-view-skills", "twdu-view-equipment");
    document.body.classList.add(`twdu-view-${view}`);
    nav.querySelectorAll("[data-player-view]").forEach(button => button.setAttribute("aria-selected", String(button.dataset.playerView === view)));
    document.querySelectorAll("#survivorWorkspace .tab-pane").forEach(pane => {
      const visible = view === "character" ? pane.dataset.pane === "main" : view === "equipment" && ["inventory", "talents", "bioNotes"].includes(pane.dataset.pane);
      pane.hidden = !visible;
      pane.classList.toggle("active", visible);
    });
    document.querySelector("#survivorWorkspace .ability-panel")?.setAttribute("aria-hidden", String(view === "equipment"));
  };
  nav.addEventListener("click", event => {
    const button = event.target.closest("[data-player-view]");
    if (button) setView(button.dataset.playerView);
  });
  document.addEventListener("click", event => {
    const oldTab = event.target.closest(".sheet-tabs [data-tab]");
    if (oldTab) setView(oldTab.dataset.tab === "inventory" || oldTab.dataset.tab === "talents" || oldTab.dataset.tab === "bioNotes" ? "equipment" : "character");
  });
  setView("character");
  const showMode = isNpc => {
    document.body.classList.toggle("twdu-player-ui", !isNpc);
    nav.hidden = isNpc;
    fullscreen.hidden = isNpc || new URLSearchParams(location.search).get('ficha') === 'tela-cheia';
    if (brandSmall) brandSmall.textContent = isNpc ? "MODO NPC · TWDU" : "MODO SOBREVIVENTE · TWDU";
  };
  document.querySelector("#npcModeBtn")?.addEventListener("click", () => setTimeout(() => showMode(true), 0));
  d