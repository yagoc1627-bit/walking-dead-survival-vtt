function openEditor(kind, id = null) {
  const item = id ? sheet.items.find(i => i.id === id && (kind === "item" ? ["weapon", "armor", "gear"].includes(i.type) : i.type === kind)) : null;
  editing = { kind, id: item?.id || null };
  q("#dialogEyebrow").textContent = kind === "injury" ? "FERIMENTO CRÍTICO" : kind === "talent" ? "TALENTO" : "INVENTÁRIO";
  q("#dialogTitle").textContent = item ? `Editar ${kind === "injury" ? "ferimento" : kind === "talent" ? "talento" : "item"}` : `Adicionar ${kind === "injury" ? "ferimento crítico" : kind === "talent" ? "talento" : "item"}`;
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
  if (!editing) return;
  const kind = editing.kind, root = q("#dialogFields"), read = name => q(`[name="${name}"]`, root), name = asText(read("name")?.value.trim(), 100);
  if (!name) { read("name")?.focus(); return; }
  let item = editing.id ? sheet.items.find(i => i.id === editing.id) : null;
  if (!item) { if (sheet.items.length >= MAX_ITEMS) { alert("A ficha chegou ao limite de 100 itens."); return; } item = { id: newId(), type: kind }; sheet.items.push(item); }
  item.type = kind === "item" ? read("type").value : kind;
  for (const field of ["name", "description", "notes", "skill"]) if (read(field)) item[field] = asText(read(field).value, field === "description" ? 2000 : 1000);
  for (const field of ["weight", "bonus", "damage", "protection", "penalty", "effect"]) if (read(field)) item[field] = clamp(read(field).value, field === "bonus" || field === "effect" ? -20 : 0, field === "bonus" || field === "effect" ? 20 : 999);
  for (const field of ["equipped", "treated"]) if (read(field)) item[field] = read(field).checked;
  q("#editorDialog").close(); editing = null; renderLists(); scheduleSave();
}
function activateTab(name) { qa(".tab-button").forEach(b => { const active = b.dataset.tab === name; b.classList.toggle("active", active); b.setAttribute("aria-selected", String(active)); }); qa(".tab-pane").forEach(p => { const active = p.dataset.pane === name; p.hidden = !active; p.classList.toggle("active", active); }); }
function randomDie() { return 1 + Math.floor(Math.random() * 6); }
