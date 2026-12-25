hildren();
  for (const value of dice) { const die = makeNode("span", `die ${value === 6 ? "success" : ""}`, String(value)); die.title = "Dado de perícia d6"; diceRoot.append(die); }
}
function npcDialogField(labelText, name, value, type = "text", options = {}) {
  const label = makeNode("label", "", labelText); const field = type === "textarea" ? document.createElement("textarea") : document.createElement(type === "select" ? "select" : "input");
  field.name = name;
  if (type === "textarea") { field.rows = options.rows || 3; field.maxLength = options.maxLength || 2000; field.value = value ?? ""; }
  else if (type === "select") { for (const [v, label] of options.choices || []) { const option = document.createElement("option"); option.value = v; option.textContent = label; field.append(option); } field.value = value; }
  else { field.type = type; field.value = value ?? ""; if (options.min !== undefined) field.min = options.min; if (options.max !== undefined) field.max = options.max; if (options.maxLength) field.maxLength = options.maxLength; if (options.required) field.required = true; }
  label.append(field); return label;
}
function openNpcEntryEditor(group, type, id = null, override = null) {
  if (!hasGmAccess()) return;
  const npc = npcCurrent(); if (!npc) return;
  const list = group === "issue" ? npc.issues : npc.inventory;
  const item = id ? list.find(x => x.id === id) : null;
  const base = override || item || normalizeNpcEntry({ type, name: "", skill: "closeCombat" }, type);
  npcEditing = { group, type, id: item?.id || null };
  q("#npcDialogEyebrow").textContent = group === "issue" ? "QUESTÃO DO NPC" : "INVENTÁRIO DO NPC";
  q("#npcDialogTitle").textContent = `${item ? "Editar" : "Adicionar"} ${group === "issue" ? "questão" : (NPC_ITEM_TYPES[type] || "item").toLowerCase()}`;
  const root = q("#npcDialogFields"); root.replaceChildren();
  root.append(npcDialogField("Nome", "name", base.name, "text", { maxLength: 100, required: true }));
  if (group === "inventory") root.append(npcDialogField("Tipo", "type", base.type, "select", { choices: Object.entries(NPC_ITEM_TYPES) }));
  root.append(npcDialogField("Descrição / detalhes", "description", base.description, "textarea", { rows: 3, maxLength: 2000 }));
  const addNum = (label, key, min, max) => root.append(npcDialogField(label, key, base[key], "number", { min, max }));
  if (group === "issue") {
    const label = makeNode("label", "check-field"); const check = document.createElement("input"); check.type = "checkbox"; check.name = "secret"; check.checked = base.secret; label.append(check, document.createTextNode(" Questão secreta")); root.append(label);
  } else {
    const typeFields = {
  