" · pânico?" : ""}</b>`; history.prepend(entry); while (history.children.length > 8) history.lastChild.remove(); }
}
function doForce() {
  if (!lastRoll || lastRoll.pushed || lastRoll.dice.some(d => d.kind === "stress" && d.value === 1)) return;
  lastRoll.pushed = true;
  sheet.stress.value = Math.min(10, clamp(sheet.stress.value, 0, 10) + 1); const input = q('[name="stress.value"]'); if (input) input.value = sheet.stress.value;
  const stressValue = randomDie(); lastRoll.dice.push({ kind: "stress", value: stressValue, locked: stressValue === 1 || stressValue === 6 });
  // The source adds a stress die, then pushes every unlocked die; 1/6 lock stress, 6 locks ordinary dice.
  lastRoll.dice.filter(d => !d.locked).forEach(d => { d.value = randomDie(); d.locked = d.kind === "stress" ? d.value === 1 || d.value === 6 : d.value === 6; });
  scheduleSave(); renderRoll();
}
function attachEvents() {
  bindPortraitInput("pcPortraitInput", value => { sheet.portrait = value; scheduleSave(); }, () => true, "pcPortraitImage", "pcPortraitRemove", "pcPortraitEmpty", () => sheet.portrait);
  document.addEventListener("input", e => { const el = e.target; if (el.matches("[name]") && !el.closest("#dialogFields")) { readFormField(el); scheduleSave(); } if (el.matches("#gearDice,#bonusDice")) el.value = clamp(el.value, 0, 12); });
  document.addEventListener("change", e => { if (e.target.matches("[name]") && !e.target.closest("#dialogFields")) { readFormField(e.target); scheduleSave(); } });
  q("#abilities").addEventListener("click", e => {
    const attr = e.target.closest("[data-roll-attribute]"), skill = e.target.closest("[data-roll-skill]");
    if (attr) { const a = ATTRS.find(x => x.key === attr.dataset.rollAttribute); rollDice(`Atributo: ${a.label}`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), 0); }
    else if (skill) { const a = ATTRS.find(x => x.key === skill.dataset.attribute); rollDice(`${SKILL_LABELS[skill.dataset.rollSkill]} (${a.label})`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), clamp(getPath(sheet, `skills.${skill.dataset.rollSkill}.value`), 0, 12)); }
  });
  document.addEventListener("click", e => {
    const tab = e.target.closest("[data-tab]"); if (tab) activateTab(tab.dataset.tab);
    const step = e.target.closest("[data-step]"); if (step) { const input = q(`[name="${step.dataset.step}"]`); if (input) { input.value = clamp(Number(input.value) + Number(step.dataset.delta), Number(input.min || 0), Number(input.max || 99))