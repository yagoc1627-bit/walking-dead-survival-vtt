"armor") meta = `Proteção ${item.protection} · Penalidade de agilidade ${item.agility}`;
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
  q(".brand h1").textContent = npcMode ? "Registro de NPCs" : "Registro de sobrevivente";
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
  if (field === "name") { npc.name = npcCleanText(value, 80); const option = [...