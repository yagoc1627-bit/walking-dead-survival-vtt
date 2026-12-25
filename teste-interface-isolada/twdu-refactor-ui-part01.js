/* Functional UI layer for the TWDU survivor sheet. Presentation only: never changes the sheet model or its JSON format. */
(() => {
  const workspace = document.querySelector("#survivorWorkspace");
  if (!workspace || document.querySelector(".twdu-game-mode-toggle")) return;

  const q = (selector, root = document) => root.querySelector(selector);
  const qa = (selector, root = document) => [...root.querySelectorAll(selector)];
  const modeButtons = q(".topbar .tools");
  if (!modeButtons) return;

  // The safe default is Game mode. The control is local UI state, not character data.
  let editing = false;
  let lastRollAction = null;
  const originalDisabled = new WeakMap();
  // Keep the live value present when Game mode locks a control. defaultValue is
  // only the HTML seed and can be stale after importing/loading a character.
  const lockedValue = new WeakMap();
  let noticeTimer = 0;

  const toggle = document.createElement("div");
  toggle.className = "twdu-game-mode-toggle";
  toggle.setAttribute("role", "group");
  toggle.setAttribute("aria-label", "Modo da ficha");
  toggle.innerHTML = `
    <button type="button" class="button" data-twdu-mode="game" aria-pressed="true">Modo Jogo</button>
    <button type="button" class="button" data-twdu-mode="edit" aria-pressed="false">Editar ficha</button>
    <span class="twdu-mode-explanation" role="status" aria-live="polite">Modo Jogo: identidade, atributos e registros protegidos; saúde, estresse, experiência e rolagens continuam disponíveis.</span>`;
  const explanation = q(".twdu-mode-explanation", toggle);
  const gameButton = q('[data-twdu-mode="game"]', toggle);
  const editButton = q('[data-twdu-mode="edit"]', toggle);
  const insertBefore = q("#saveState", modeButtons);
  modeButtons.insertBefore(toggle, insertBefore || null);

  const isNpcMode = () => q("#npcModeBtn")?.getAttribute("aria-pressed") === "true";
  const isSafeResource = el => ["health.value", "stress.value", "experience.value"].includes(el.name);
  const lockSelector = [
    "#importBtn", "#fileInput", "#newBtn", "#pcPortraitInput", "#pcPortraitRemove",
    "[data-add]", "[data-edit]", "[data-remove]", "[data-toggle-equip]",
    "#saveEntry", "#deleteEntry"
  ].join(",");

  function setControlLock(control, shouldLock) {
    if (!(control instanceof HTMLButtonElement || control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement)) return;
    if (!originalDisabled.has(control)) originalDisabled.set(control, control.disabled);
    if (shouldLock && !lockedValue.has(control)) {
      if (control instanceof HTMLInputElement && control.type === "checkbox") {
        lockedValue.set(control, { checked: control.checked });
      } else if (!(control instanceof HTMLInputElement && control.type === "file") && "value" in control) {
        lockedValue.set(control, { value: control.value });
      }
    }
    const original = originalDisabled.get(control);
    control.disabled = shouldLock ? true : original;
    if (shouldLock) control.setAttribute("aria-disabled", "true");
    else {
      lockedValue.delete(control);
      if (control.getAttribute("aria-disabled") === "true") control.removeAttribute("aria-disabled");
    }
  }

  function applyLocks() {
    const lock = !editing && !isNpcMode();
    qa("[name]", workspace).forEach(el => setControlLock(el, lock && !isSafeResource(el)));
    qa(lockSelector).forEach(el => setControlLock(el, lock));
    qa('[data-step]', workspace).forEach(el => {
      const isResource = ['health.value', 'stress.value', 'experience.value'].includes(el.dataset.step);
      setControlLock(el, lock && !isResource);
    });
    // Portrait labels and any already-open item editor are protected too.
    qa(".portrait-picker", workspace).forEach(el => {
      el.setAttribute("aria-disabled", String(lock));
      if (lock) el.title = "Disponível no modo Edição da ficha";
      else el.removeAttribute("title");
    });
    const dia