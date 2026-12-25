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
