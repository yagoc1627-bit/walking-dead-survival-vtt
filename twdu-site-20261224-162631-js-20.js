tions.append(roll); }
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
  if (npcMode && appEnvironment === "STANDALONE") setNpcPrivacyWarning("Modo site independente: NPCs ficam somente neste navegador, sem envio ao Owlbear nem sincronização entre dispositivos. Isso não protege contra outras pessoas que usam este mesmo aparelho/perfil do navegador.");
  if (npcMode && currentRole === "GM") setNpcPrivacyWarning("No Owlbear, esta coleção é salva apenas neste navegador e perfil do mestre; não sincroniza entre dispositivos. Cópias legadas em metadados Owlbear podem continuar visíveis aos jogadores.");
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
  else if (field === "back