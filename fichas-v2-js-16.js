revivente";
  q("#npcModeBtn").hidden = !hasGmAccess();
  q("#exportBtn").hidden = npcMode; q("#importBtn").hidden = npcMode; q("#newBtn").hidden = npcMode;
  if (npcMode && hasGmAccess()) renderNpcBook();
}
function createNpc() {
  if (!hasGmAccess()) return;
  if (npcBook.npcs.length >= 100) { alert("A coleção chegou ao limite de 100 NPCs."); return; }
  const npc = defaultNpc(); npcBook.npcs.push(npc); npcBook.selectedId = npc.id; renderNpcBook(); q("#npcName").focus(); q("#npcName").select(); scheduleNpcSave();
}
function saveNpcField(field, value) {
  if (!hasGmAccess()) return;
  const npc = npcCurrent(); if (!npc) return;
  if (field === "name") { npc.name = npcCleanText(value, 80); const option = [...q("#npcSelect").options].find(o => o.value === npc.id); if (option) option.textContent = npc.name || "NPC sem nome"; }
  else if (field === "background") npc.background = npcCleanText(value, 120);
  else if (field === "description") npc.description = npcCleanText(value, 2000);
  else if (field === "health") npc.health = clamp(value, 0, 3);
  else if (field.startsWith("skill:")) npc.skills[field.slice(6)] = NPC_LEVELS[value] ? value : "base";
  scheduleNpcSave();
}
function rollNpc(skillKey, item = null) {
  if (!hasGmAccess()) return;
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
  if (type === "textarea") { field.rows = options.rows || 3; field.m