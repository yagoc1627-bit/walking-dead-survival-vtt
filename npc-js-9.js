function rollNpc(skillKey, item = null) {
  const npc = npcCurrent(); if (!npc) return;
  const entry = NPC_SKILLS.find(([key]) => key === skillKey); if (!entry) return;
  const [key, label] = entry;
  const level = npc.skills[key] || "base";
  const base = NPC_LEVELS[level] || NPC_LEVELS.base;
  const situational = clamp(q("#npcBonus").value, -12, 12);
  const equipmentBonus = item ? clamp(item.bonus, -20, 20) : 0;
  const count = Math.max(1, Math.min(40, base + situational + equipmentBonus));
  const dice = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 6));
  const hits = dice.filter(value => value === 6).length;
  const title = item ? `${item.name} · ${label}` : label;
  const result = q("#npcRollResult"); result.className = "roll-result live";
  result.replaceChildren(); const strong = makeNode("strong", "", `${hits} ${hits === 1 ? "sucesso" : "sucessos"}`);
  result.append(strong, document.createElement("br"), document.createTextNode(`${title} · ${count}d6 (perícia ${base}${equipmentBonus ? `, arma ${equipmentBonus > 0 ? "+" : ""}${equipmentBonus}` : ""}${situational ? `, situação ${situational > 0 ? "+" : ""}${situational}` : ""})`));
  const diceRoot = q("#npcRollDice"); diceRoot.replaceChildren();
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
      weapon: () => { addNum("Bônus", "bonus", -20, 20); addNum("Dano", "damage", 0, 99); addNum("Peso", "weight", 0, 999); root.append(npcDialogField("Perícia da arma", "skill", base.skill, "select", { choices: NPC_SKILLS })); },
      armor: () => { addNum("Proteção", "protection", 0, 99); addNum("Penalidade de agilidade", "agility", 0, 99); },
      gear: () => { addNum("Peso", "weight", 0, 999); addNum("Bônus", "bonus", -20, 20); },
      vehicle: () => { addNum("Casco", "hull", 0, 99); addNum("Armadura", "armor", 0, 99); addNum("Manobrabilidade", "maneuverability", -20, 20); addNum("Dano", "damage", 0, 99); },
    };
    typeFields[base.type]?.();
    root.querySelector('[name="type"]')?.addEventListener("change", () => {
      const fields = Object.fromEntries([...root.querySelectorAll("input,select,textarea")].map(el => [el.name, el.type === "checkbox" ? el.checked : el.value]));
      openNpcEntryEditor(group, fields.type, id, fields);
    });
  }
  q("#npcEditorDialog").showModal();
}
