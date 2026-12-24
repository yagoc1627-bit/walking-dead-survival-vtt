ppend(npcEntryCard(item, "inventory"));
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
function setNpcMode(active, recordPreference = true) {
  if (active && !hasGmAccess()) active = false;
  if (recordPreference && hasGmAccess()) wantedNpcMode = Boolean(active);
  npcMode = Boolean(active);
  q("#survivorWorkspace").hidden = npcMode;
  q("#npcWorkspace").hidden = !npcMode;
  q("#survivorModeBtn").classList.toggle("active", !npcMode);
  q("#npcModeBtn").classList.toggle("active", npcMode);
  q("#survivorModeBtn").setAttribute("aria-pressed", String(!npcMode));
  q("#npcModeBtn").setAttribute("aria-pressed", String(npcMode));
  q(".brand h1").textContent = npcMode ? "Registro de NPCs" : "Registro de sob