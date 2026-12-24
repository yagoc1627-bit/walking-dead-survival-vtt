lse;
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
  const level = npc.ski