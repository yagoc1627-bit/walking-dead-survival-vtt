);

  function findRollSource(action) {
    if (!action) return null;
    const selector = action.type === "attribute" ? "[data-roll-attribute]" : "[data-roll-skill]";
    const attribute = action.type === "attribute" ? "data-roll-attribute" : "data-roll-skill";
    return qa(selector, workspace).find(el => el.dataset[action.type === "attribute" ? "rollAttribute" : "rollSkill"] === action.key && !el.disabled) || null;
  }
  function syncRollBanner() {
    const result = q("#rollResult");
    const dice = q("#rollDice");
    if (!result || !dice) return;
    const hasResult = !result.classList.contains("empty") && Boolean(result.textContent.trim());
    const characterOrSkillsView = !document.body.classList.contains("twdu-player-ui")
      || document.body.classList.contains("twdu-view-character")
      || document.body.classList.contains("twdu-view-skills");
    banner.hidden = !(hasResult && !isNpcMode() && characterOrSkillsView);
    if (!hasResult) {
      bannerResult.replaceChildren();
      bannerDice.replaceChildren();
      repeatButton.disabled = true;
      forceButton.disabled = true;
      return;
    }
    bannerResult.replaceChildren(...[...result.childNodes].map(node => node.cloneNode(true)));
    bannerDice.replaceChildren(...[...dice.childNodes].map(node => node.cloneNode(true)));
    const canRepeat = Boolean(lastRoll && Number(healthControl?.value ?? 3) > 0 && findRollSource(lastRollAction));
    repeatButton.disabled = !canRepeat;
    const existingForce = q("#pushBtn");
    forceButton.disabled = !lastRoll || !existingForce || existingForce.disabled;
  }
  repeatButton.addEventListener("click", () => {
    if (repeatButton.disabled) return;
    const source = findRollSource(lastRollAction);
    if (source) source.click(); // Existing roll handler does all computation and rendering.
  });
  forceButton.addEventListener("click", () => {
    const existingForce = q("#pushBtn");
    if (!forceButton.disabled && existingForce && !existingForce.disabled) existingForce.click();
  });
  // Existing roll handlers update result/dice synchronously. Refresh in the next microtask
  // after those handlers finish instead of observing their DOM (which can echo UI writes).
  ["#pushBtn", "#newBtn"].forEach(selector => q(selector)?.addEventListener("click", () => queueMicrotask(syncRollBanner)));

  // Do not observe the whole workspace: lock/risk attributes and inline notices are UI writes,
  // and broad subtree observers can feed rerenders back into themselves. Dynamic controls that
  // matter here are handled at their source (inventoryList, roll nodes, NPC mode button) or by
  // delegated event guards; this keeps the UI reactive without a document-wide mutation loop.
  ["beforeinput", "input", "change"].forEach(type => workspace.addEventListener(type, event => {
    const target = event.target;
    if (editing || isNpcMode() || !target?.matches?.("[name]")) return;
    if (isSafeResource(target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (type !== "beforeinput") {
      const old = lockedValue.get(target);
      if (old && "checked" in old) target.checked = old.checked;
      else if (old && typeof old.value === "string") target.value = old.value;
    }
    explanation.textContent = "Bloqueado no Modo Jogo. Ative Editar ficha para alterar esse registro.";
  }, true));
  const npcModeButton = q("#npcModeBtn");
  if (npcModeButton) new MutationObserver(() => { applyLocks(); syncRollBanner(); }).observe(npcModeButton, { attributes: true, attributeFilter: ["aria-pressed"] });
  [q("#npcModeBtn"), q("#survivorModeBtn")].filter(Boolean).forEach(button => button.addEventListener("click", () => setTimeout(() => { applyLocks(); syncRollBanner(); }, 0)));
  q(".twdu-bottom-tabs")?.addEventListener("click", () => setTimeout(syncRollBanner, 0));

  applyLocks();
  updateRiskIndicators();
  syncRollBanner();
})();
