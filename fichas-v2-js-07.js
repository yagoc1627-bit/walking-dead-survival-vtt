ry" ? "ferimento crítico" : kind === "talent" ? "talento" : "item"}`;
  const base = item || { type: kind, name: "", description: "", weight: 0, bonus: 0, damage: 1, skill: "", equipped: false, protection: 0, penalty: 0, effect: 0, treated: false, notes: "" };
  let fields = formField("Nome", "name", base.name, "text", 'maxlength="100" required');
  if (kind === "item") fields = `<label>Tipo<select name="type"><option value="weapon" ${base.type === "weapon" ? "selected" : ""}>Arma</option><option value="armor" ${base.type === "armor" ? "selected" : ""}>Armadura</option><option value="gear" ${base.type === "gear" ? "selected" : ""}>Equipamento</option></select></label>` + fields;
  fields += formField("Descrição / efeito", "description", base.description, "textarea", 'rows="3" maxlength="2000"');
  if (kind === "item") {
    fields += `<div class="field-grid">${formField("Peso", "weight", base.weight, "number", 'min="0" max="999"')}${formField("Bônus", "bonus", base.bonus, "number", 'min="-20" max="20"')}</div>`;
    fields += `<div class="field-grid" data-item-fields="weapon">${formField("Dano", "damage", base.damage, "number", 'min="0" max="99"')}<label>Perícia<select name="skill">${[['', 'Nenhuma'], ...Object.entries(SKILL_LABELS)].map(([v, l]) => `<option value="${esc(v)}" ${base.skill === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label></div>`;
    fields += `<div class="field-grid" data-item-fields="armor">${formField("Proteção", "protection", base.protection, "number", 'min="0" max="99"')}${formField("Penalidade de agilidade", "penalty", base.penalty, "number", 'min="0" max="99"')}</div><label class="check-field"><input name="equipped" type="checkbox" ${base.equipped ? "checked" : ""}> Equipado / carregado</label>`;
  } else if (kind === "injury") {
    fields += `<div class="field-grid">${formField("Penalidade em dados", "effect", Math.abs(Number(base.effect || 0)), "number", 'min="0" max="20"')}<label class="check-field"><input name="treated" type="checkbox" ${base.treated ? "checked" : ""}> Tratado</label></div>` + formField("Notas / condição", "notes", base.notes, "textarea", 'rows="2" maxlength="1000"');
  } else fields += formField("Notas", "notes", base.notes, "textarea", 'rows="2" maxlength="1000"');
  q("#dialogFields").innerHTML = fields;
  const del = q("#deleteEntry"); del.hidden = !item; del.onclick = () => { if (item && confirm(`Excluir “${item.name}”?`)) { sheet.items = sheet.items.filter(x => x.id !== item.id); q("#editorDialog").close(); renderLists(); scheduleSave(); } };
  const typeSelect = q('#dialogFields select[name="type"]'); if (typeSelect) typeSelect.addEventListener("change", updateKindFields);
  updateKindFields(); q("#editorDialog").showModal();
}
function updateKindFields() { const type = q('#dialogFields select[name="type"]')?.value; qa("[data-item-fields]").forEach(el => { el.hidden = Boolean(type && el.dataset.itemFields !== type); }); }
function saveEditor() {
  if (!editing