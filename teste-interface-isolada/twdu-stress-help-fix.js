/* Presentation-only fix for the isolated TWDU preview.
 * Include after twdu-refactor-ui.js. Does not change sheet data, rolls, or mechanics.
 */
(() => {
  "use strict";
  if (typeof document === "undefined" || document.__twduStressHelpFixInstalled) return;
  document.__twduStressHelpFixInstalled = true;

  function refreshStressHelp() {
    const input = document.querySelector('[name="stress.value"]');
    const resource = input?.closest(".resource");
    const note = resource?.querySelector(".twdu-risk-stress-note");
    if (!input || !note) return;

    const value = Number(input.value);
    if (!Number.isFinite(value)) return;
    const stress = Math.max(0, Math.min(10, Math.trunc(value)));
    note.hidden = stress <= 0;
    note.textContent = `Estresse ativo: ${stress} dado${stress === 1 ? "" : "s"} de estresse.`;
  }

  // Direct editing dispatches input/change; the existing +/- stepper mutates the
  // value in a click handler without dispatching either event. Handle that click
  // after the original delegated handler has updated the field.
  ["input", "change"].forEach(type => {
    document.addEventListener(type, event => {
      if (event.target?.matches?.('[name="stress.value"]')) refreshStressHelp();
    });
  });
  document.addEventListener("click", event => {
    // Stepper and Forçar handlers update the value synchronously without input/change.
    if (event.target?.closest?.('[data-step="stress.value"], #pushBtn')) {
      queueMicrotask(refreshStressHelp);
    }
  });

  // fillForm is the existing hydration path for loading, replacing, or re-rendering
  // the survivor. Refresh only after it finishes; do not alter its data or return value.
  if (typeof fillForm === "function") {
    const originalFillForm = fillForm;
    fillForm = function (...args) {
      const result = originalFillForm.apply(this, args);
      refreshStressHelp();
      return result;
    };
  }

  refreshStressHelp();
})();
