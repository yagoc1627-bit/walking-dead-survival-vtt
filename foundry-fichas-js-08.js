us", "bonus", base.bonus, "number", 'min="-20" max="20"')}</div>`;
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
  if (!editing) return;
  const kind = editing.kind, root = q("#dialogFields"), read = name => q(`[name="${name}"]`, root), name = asText(read("name")?.value.trim(), 100);
  if (!name) { read("name")?.focus(); return; }
  let item = editing.id ? sheet.items.find(i => i.id === editing.id) : null;
  if (!item) { if (sheet.items.length >= MAX_ITEMS) { alert("A ficha chegou ao limite de 100 itens."); return; } item = { id: newId(), type: kind }; sheet.items.push(item); }
  item.type = kind === "item" ? read("type").value : kind;
  for (const field of ["name", "description", "notes", "skill"]) if (read(field)) item[field] = asText(read(field).value, field === "description" ? 2000 : 10