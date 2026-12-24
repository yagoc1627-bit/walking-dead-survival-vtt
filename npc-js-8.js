function renderNpcSkills(npc) {
  const root = q("#npcSkills"); root.replaceChildren();
  for (const [key, label] of NPC_SKILLS) {
    const card = makeNode("div", "npc-skill-card");
    const roll = makeNode("button", "roll-name npc-roll-name", label); roll.type = "button"; roll.dataset.npcRollSkill = key;
    const levelLabel = makeNode("label", "npc-level-label", "Nível");
    const select = document.createElement("select"); select.setAttribute("aria-label", `Nível: ${label}`); select.dataset.npcSkill = key;
    for (const [level, display] of [["base", "Base"], ["trained", "Treinado"], ["expert", "Perito"], ["master", "Mestre"]]) {
      const option = document.createElement("option"); option.value = level; option.textContent = `${display} · ${NPC_LEVELS[level]}d6`; select.append(option);
    }
    select.value = npc.skills[key]; levelLabel.append(select); card.append(roll, levelLabel); root.append(card);
  }
}
function renderNpcEntries(npc) {
  const issues = q("#npcIssues"); issues.replaceChildren();
  if (!npc.issues.length) issues.append(makeNode("p", "empty-note", "Nenhuma questão cadastrada."));
  for (const item of npc.issues) issues.append(npcEntryCard(item, "issue"));
  const inventory = q("#npcInventory"); inventory.replaceChildren();
  if (!npc.inventory.length) inventory.append(makeNode("p", "empty-note", "Inventário vazio."));
  for (const item of npc.inventory) inventory.append(npcEntryCard(item, "inventory"));
}
function npcEntryCard(item, group) {
  const article = makeNode("article", `entry npc-entry ${item.type === "issue" ? "injury-entry" : "inventory-entry"}`);
  article.dataset.npcEntryId = item.id; article.dataset.npcEntryGroup = group;
  article.append(makeNode("div", "entry-icon", item.type === "issue" ? "✦" : (item.type === "weapon" ? "⚔" : item.type === "armor" ? "▣" : item.type === "vehicle" ? "▰" : "◇")));
  const main = makeNode("div", "entry-main");
  const title = makeNode("h3", "", item.name || "Sem nome");
  if (item.type === "issue" && item.secret) title.append(makeNode("span", "npc-secret-badge", " Secreta"));
  main.append(title, makeNode("p", "", item.description || "Sem descrição"));
  let meta = "";
  if (item.type === "weapon") meta = `Bônus ${item.bonus >= 0 ? "+" : ""}${item.bonus} · Dano ${item.damage} · Peso ${item.weight} · ${NPC_SKILLS.find(([k]) => k === item.skill)?.[1] || item.skill}`;
  if (item.type === "armor") meta = `Proteção ${item.protection} · Penalidade de agilidade ${item.agility}`;
  if (item.type === "gear") meta = `Peso ${item.weight} · Bônus ${item.bonus >= 0 ? "+" : ""}${item.bonus}`;
  if (item.type === "vehicle") meta = `Casco ${item.hull} · Armadura ${item.armor} · Manobrabilidade ${item.maneuverability} · Dano ${item.damage}`;
  if (item.type === "issue" && item.secret) meta = "Marcada como questão secreta";
  if (meta) main.append(makeNode("div", "entry-meta", meta));
  const actions = makeNode("div", "entry-actions");
  if (item.type === "weapon") { const roll = makeNode("button", "icon-button", "🎲"); roll.type = "button"; roll.title = "Rolar ataque"; roll.setAttribute("aria-label", `Rolar com ${item.name}`); roll.dataset.npcRollWeapon = item.id; actions.append(roll); }
  const edit = makeNode("button", "icon-button", "✎"); edit.type = "button"; edit.title = "Editar"; edit.setAttribute("aria-label", `Editar ${item.name}`); edit.dataset.npcEntryEdit = item.id; edit.dataset.npcEntryGroup = group; actions.append(edit);
  const del = makeNode("button", "icon-button delete", "×"); del.type = "button"; del.title = "Excluir"; del.setAttribute("aria-label", `Excluir ${item.name}`); del.dataset.npcEntryDelete = item.id; del.dataset.npcEntryGroup = group; actions.append(del);
  article.append(main, actions); return article;
}
function setNpcMode(active) {
  npcMode = Boolean(active);
  q("#survivorWorkspace").hidden = npcMode;
  q("#npcWorkspace").hidden = !npcMode;
  q("#survivorModeBtn").classList.toggle("active", !npcMode);
  q("#npcModeBtn").classList.toggle("active", npcMode);
  q("#survivorModeBtn").setAttribute("aria-pressed", String(!npcMode));
  q("#npcModeBtn").setAttribute("aria-pressed", String(npcMode));
  q(".brand h1").textContent = npcMode ? "Registro de NPCs" : "Registro de sobrevivente";
  q("#exportBtn").hidden = npcMode; q("#importBtn").hidden = npcMode; q("#newBtn").hidden = npcMode;
  if (npcMode) renderNpcBook();
}
function createNpc() {
  if (npcBook.npcs.length >= 100) { alert("A coleção chegou ao limite de 100 NPCs."); return; }
  const npc = defaultNpc(); npcBook.npcs.push(npc); npcBook.selectedId = npc.id; renderNpcBook(); q("#npcName").focus(); q("#npcName").select(); scheduleNpcSave();
}
function saveNpcField(field, value) {
  const npc = npcCurrent(); if (!npc) return;
  if (field === "name") { npc.name = npcCleanText(value, 80); const option = [...q("#npcSelect").options].find(o => o.value === npc.id); if (option) option.textContent = npc.name || "NPC sem nome"; }
  else if (field === "background") npc.background = npcCleanText(value, 120);
  else if (field === "description") npc.description = npcCleanText(value, 2000);
  else if (field === "health") npc.health = clamp(value, 0, 3);
  else if (field.startsWith("skill:")) npc.skills[field.slice(6)] = NPC_LEVELS[value] ? value : "base";
  scheduleNpcSave();
}
