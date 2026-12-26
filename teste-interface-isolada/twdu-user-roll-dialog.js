/* Isolated result-window adapter for the TWDU visual preview.
   Moves the legacy result DOM; it does not roll dice, alter sheet state, or replace listeners. */
(() => {
  if (window.__twduUserRollDialogInstalled) return;

  const workspace = document.querySelector("#survivorWorkspace");
  const result = document.querySelector("#rollResult");
  const dice = document.querySelector("#rollDice");
  const legacyPanel = result?.closest(".roller-panel");
  const forceButton = document.querySelector("#pushBtn");
  if (!workspace || !result || !dice || !legacyPanel || !forceButton || typeof HTMLDialogElement === "undefined" || typeof HTMLDialogElement.prototype.showModal !== "function") {
    console.warn("Janela de resultado TWDU não instalada: estrutura ou <dialog> nativo indisponível.");
    return;
  }

  window.__twduUserRollDialogInstalled = true;
  document.body.classList.add("twdu-roll-dialog-enabled");

  const dialog = document.createElement("dialog");
  dialog.className = "twdu-roll-result-dialog";
  dialog.setAttribute("aria-label", "Resultado do teste");
  dialog.setAttribute("aria-describedby", "rollResult");
  dialog.setAttribute("data-twdu-user-roll-dialog", "");

  const toolbar = document.createElement("div");
  toolbar.className = "twdu-roll-dialog-toolbar";
  const label = document.createElement("span");
  label.className = "twdu-roll-dialog-label";
  label.textContent = "RESULTADO DO TESTE";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "button ghost twdu-roll-dialog-close";
  closeButton.textContent = "Fechar";
  closeButton.setAttribute("aria-label", "Fechar resultado da rolagem");
  closeButton.setAttribute("autofocus", "");
  toolbar.append(label, closeButton);

  const heading = legacyPanel.querySelector("h2");
  if (heading) {
    if (!heading.id) heading.id = "twdu-roll-result-heading";
    dialog.setAttribute("aria-labelledby", heading.id);
    dialog.removeAttribute("aria-label");
  }

  // Relocate, rather than clone, the live legacy controls and result nodes. This
  // keeps the original #pushBtn handler, history, data, and DOM listeners intact.
  dialog.append(toolbar, legacyPanel);
  document.body.append(dialog);

  let opener = null;
  const closeDialog = () => {
    if (dialog.open) dialog.close();
  };
  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("close", () => {
    const restore = opener;
    opener = null;
    if (restore?.isConnected && !restore.disabled && !restore.closest("[hidden]")) {
      requestAnimationFrame(() => restore.focus({ preventScroll: true }));
    }
  });

  function showForTest(source) {
    if (dialog.open) return; // A later test updates the live DOM in the already-open window.
    opener = source;
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
  }

  // Listen only for the actual legacy attribute/skill roll controls. The core
  // handler runs later in the same click; its fresh result/die nodes prove that
  // a test completed. A blocked-at-zero-health message has no dice and is ignored.
  document.addEventListener("click", event => {
    if (!(event.target instanceof Element) || document.querySelector("#npcModeBtn")?.getAttribute("aria-pressed") === "true") return;
    const source = event.target.closest("[data-roll-attribute], [data-roll-skill]");
    if (!source || !workspace.contains(source) || source.disabled || source.closest("[hidden]")) return;

    const previousResultNode = result.firstChild;
    const previousDiceNode = dice.firstChild;
    queueMicrotask(() => {
      const didRenderNewResult = result.firstChild !== previousResultNode;
      const didRenderNewDice = dice.firstChild !== previousDiceNode;
      const hasActualDice = dice.querySelectorAll(".die").length > 0;
      const isBlocked = /Você está Quebrado e não pode fazer testes\./i.test(result.textContent || "");
      if (didRenderNewResult && didRenderNewDice && hasActualDice && !isBlocked) showForTest(source);
    });
  }, true);
})();
