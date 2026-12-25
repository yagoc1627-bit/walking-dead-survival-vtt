/* Supplemental player presentation layer; the original sheet model and persistence stay untouched. */
function setupPlayerPresentation() {
  if (!document.querySelector("#survivorWorkspace") || document.querySelector(".twdu-bottom-tabs")) return;
  document.body.classList.add("twdu-player-ui", "twdu-view-character");

  const brandTitle = document.querySelector(".brand h1");
  if (brandTitle) brandTitle.textContent = "Registro de sobrevivente";
  const brandSmall = document.querySelector(".brand small");
  if (brandSmall) brandSmall.textContent = "MODO SOBREVIVENTE · TWDU";

  const nav = document.createElement("nav");
  nav.className = "twdu-bottom-tabs";
  nav.setAttribute("aria-label", "Seções da ficha do jogador");
  nav.setAttribute("role", "tablist");
  const views = [
    ["character", "♙", "Personagem"],
    ["skills", "⌁", "Perícias"],
    ["equipment", "▣", "Habilidades / equipamento"],
  ];
  nav.innerHTML = views.map(([key, icon, label], index) => `<button type="button" role="tab" data-player-view="${key}" aria-selected="${index === 0}" aria-label="${label}"><span class="tab-icon" aria-hidden="true">${icon}</span><span>${label}</span></button>`).join("");
  document.body.append(nav);

  const fullscreen = document.createElement("button");
  fullscreen.type = "button";
  fullscreen.id = "openFullScreenBtn";
  fullscreen.className = "button ghost twdu-open-fullscreen";
  fullscreen.textContent = "Criar / abrir ficha";
  fullscreen.setAttribute("aria-label", "Criar ou abrir ficha em tela cheia");
  if (new URLSearchParams(location.search).get('ficha') === 'tela-cheia') fullscreen.hidden = true;
  const tools = document.querySelector(".topbar .tools");
  if (tools) tools.insertBefore(fullscreen, tools.firstChild);

  const nameInput = document.querySelector('#survivorWorkspace [name="name"]');
  const title = document.querySelector(".identity-copy h2");
  if (nameInput && title) {
    const updateName = () => { title.textContent = nameInput.value.trim() || "Quem ainda está de pé?"; };
    nameInput.addEventListener("input", updateName);
    updateName();
  }

  /* Reuse the existing TWDU name input and model fields; only their presentation changes. */
  const workspace = document.querySelector("#survivorWorkspace");
  const identity = workspace?.querySelector(".identity");
  const identityFields = identity?.querySelector(".identity-fields");
  const nameField = identityFields?.querySelector('[name="name"]')?.closest("label");
  const identityCopy = identity?.querySelector(".identity-copy");
  if (nameField && identityCopy) {
    nameField.classList.add("twdu-name-field");
    nameField.querySelector("input")?.setAttribute("aria-label", "Nome do personagem");
    const description = identityCopy.querySelector("p");
    identityCopy.insertBefore(nameField, description || null);
  }
  identity?.querySelector(".identity-title")?.classList.add("twdu-identity-row");
  identityFields?.classList.add("twdu-identity-details");
  const attributesHeading = document.querySelector(".ability-panel .section-head");
  const attributesEyebrow = attributesHeading?.querySelector(".eyebrow");
  const attributesTitle = attributesHeading?.querySelector("h2");
  if (attributesEyebrow) attributesEyebrow.textContent = "THE WALKING DEAD UNIVERSE";
  if (attributesTitle) attributesTitle.textContent = "ATRIBUTOS";
  const abilities = workspace?.querySelector("#abilities");
  const decorateAttributes = () => {
    abilities?.querySelectorAll(".attribute-card .score").forEach(score => {
      const input = score.querySelector('input[name^="attributes."]');
      if (!input || score.querySelector(".twdu-attr-stepper")) return;
      const key = input.name.split(".")[1];
      const stepper = document.createElement("span");
      stepper.className = "twdu-attr-stepper";
      stepper.innerHTML = `<button type="button" data-step="${input.name}" data-delta="-1" aria-label="Diminuir ${key}">−</button><button type="button" data-step="${input.name}" data-delta="1" aria-label="Aumentar ${key}">+</button>`;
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
  document.querySelector("#survivorModeBtn")?.addEventListener("click", () => setTimeout(() => showMode(false), 0));

  fullscreen.addEventListener("click", async () => {
    try {
      if (!obr?.modal?.open) throw new Error("Owlbear modal API indisponível");
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; await persist(); }
      const url = new URL(window.location.href);
      url.hash = "";
      url.searchParams.set("ficha", "tela-cheia");
      await obr.modal.open({ id: "twdu-player-sheet-fullscreen", url: url.toString(), fullScreen: true });
    } catch (error) {
      console.warn("Não foi possível abrir a ficha em tela cheia", error);
      const notice = document.querySelector("#embedNotice");
      if (notice) { notice.hidden = false; notice.textContent = "Tela cheia disponível quando esta ficha for aberta dentro do Owlbear Rodeo."; }
    }
  });
}
setupPlayerPresentation();
