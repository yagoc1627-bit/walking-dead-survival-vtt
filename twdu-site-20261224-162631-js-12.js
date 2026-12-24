Image", "pcPortraitRemove", "pcPortraitEmpty", () => sheet.portrait);
  document.addEventListener("input", e => { const el = e.target; if (el.matches("[name]") && !el.closest("#dialogFields")) { readFormField(el); scheduleSave(); } if (el.matches("#gearDice,#bonusDice")) el.value = clamp(el.value, 0, 12); });
  document.addEventListener("change", e => { if (e.target.matches("[name]") && !e.target.closest("#dialogFields")) { readFormField(e.target); scheduleSave(); } });
  q("#abilities").addEventListener("click", e => {
    const attr = e.target.closest("[data-roll-attribute]"), skill = e.target.closest("[data-roll-skill]");
    if (attr) { const a = ATTRS.find(x => x.key === attr.dataset.rollAttribute); rollDice(`Atributo: ${a.label}`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), 0); }
    else if (skill) { const a = ATTRS.find(x => x.key === skill.dataset.attribute); rollDice(`${SKILL_LABELS[skill.dataset.rollSkill]} (${a.label})`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), clamp(getPath(sheet, `skills.${skill.dataset.rollSkill}.value`), 0, 12)); }
  });
  document.addEventListener("click", e => {
    const tab = e.target.closest("[data-tab]"); if (tab) activateTab(tab.dataset.tab);
    const step = e.target.closest("[data-step]"); if (step) { const input = q(`[name="${step.dataset.step}"]`); if (input) { input.value = clamp(Number(input.value) + Number(step.dataset.delta), Number(input.min || 0), Number(input.max || 99)); readFormField(input); scheduleSave(); } }
    const add = e.target.closest("[data-add]"); if (add) openEditor(add.dataset.add === "item" ? "item" : add.dataset.add);
    const edit = e.target.closest("[data-edit]"); if (edit) { const [kind, id] = edit.dataset.edit.split(":"); openEditor(kind, id); }
    const remove = e.target.closest("[data-remove]"); if (remove && confirm("Excluir este registro da ficha?")) { sheet.items = sheet.items.filter(i => i.id !== remove.dataset.remove); renderLists(); scheduleSave(); }
    const equip = e.target.closest("[data-toggle-equip]"); if (equip) { const item = sheet.items.find(i => i.id === equip.dataset.toggleEquip); if (item) { item.equipped = !item.equipped; renderLists(); scheduleSave(); } }
  });
  q("#pushBtn").addEventListener("click", doForce);
  q("#saveEntry").addEventListener("click", e => { e.preventDefault(); saveEditor(); });
  q("#exportBtn").addEventListener("click", () => { const blob = new Blob([JSON.stringify({ format: "twdu-owlbear-sheet", version: 2, sheet }, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href =