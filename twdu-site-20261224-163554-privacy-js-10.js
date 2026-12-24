eSelect.addEventListener("change", updateKindFields);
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
function rollDice(label, attrCount, skillCount) {
  if (clamp(sheet.health.value, 0, 3) === 0) { q("#rollResult").className = "roll-result live"; q("#rollResult").textContent = "Você está Quebrado e não pode fazer testes."; q("#rollDice").innerHTML = ""; q("#pushBtn").disabled = true; lastRoll = null; return; }
  const gearCount = clamp(q("#gearDice").value, 0, 12), situational = clamp(q("#bonusDice").value, 0, 12), stressCount = clamp(sheet.stress.value, 0, 10);
  // The original sums critical-injury effects and subtracts that value from the ordinary dice pool.
  const injuryModifier = sheet.items.filter(i => i.type === "injury" && !i.treated).re