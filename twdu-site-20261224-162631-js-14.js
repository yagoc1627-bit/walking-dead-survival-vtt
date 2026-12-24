
    setEmbedNotice("Owlbear conectado: os NPCs são locais ao perfil do mestre neste navegador e não são enviados pelo app. Cópias antigas em metadados Owlbear podem continuar acessíveis aos jogadores.");
    setNpcPrivacyWarning("No Owlbear, esta coleção é salva apenas neste navegador e perfil do mestre; não sincroniza entre dispositivos. Cópias legadas em metadados Owlbear podem continuar visíveis aos jogadores.");
  } catch (err) {
    obr = null; console.info("Owlbear SDK não detectado; NPCs bloqueados neste iframe", err);
    setEmbedNotice("Dentro de um iframe sem perfil Owlbear confirmado: NPCs bloqueados. O app não ativa o perfil independente dentro de quadros incorporados.");
    setNpcPrivacyWarning("NPCs indisponíveis: não foi possível confirmar com segurança o perfil Owlbear.");
  }
}
let npcDialogRoleGuardVisibility = null;
function hideNpcEditorForRoleCheck() {
  const dialog = q("#npcEditorDialog");
  if (npcDialogRoleGuardVisibility === null) npcDialogRoleGuardVisibility = dialog.style.visibility;
  dialog.style.visibility = "hidden";
}
function restoreNpcEditorAfterGmCheck() {
  const dialog = q("#npcEditorDialog");
  if (npcDialogRoleGuardVisibility !== null) dialog.style.visibility = npcDialogRoleGuardVisibility;
  npcDialogRoleGuardVisibility = null;
}
function clearNpcEditorForNonGm() {
  const dialog = q("#npcEditorDialog");
  if (dialog.open) dialog.close();
  restoreNpcEditorAfterGmCheck();
  q("#npcDialogFields").replaceChildren();
  q("#npcDialogEyebrow").textContent = "";
  q("#npcDialogTitle").textContent = "Registro de NPC";
  npcEditing = null;
}
async function refreshRoleAccess() {
  const epoch = ++roleEpoch, previousRole = currentRole, previousOwner = npcOwnerId, previousMode = wantedNpcMode || npcMode;
  hideNpcEditorForRoleCheck();
  currentRole = "UNKNOWN"; npcOwnerId = null;
  sheetContextEpoch++; sheetLoadEpoch++; clearTimeout(saveTimer); sheetLocalKey = null; owlPlayerId = null;
  sheet = defaults(); fillForm(); setSaveState("Carregando perfil…", "saving");
  setNpcMode(false, false); q("#npcModeBtn").hidden = true;
  if (appEnvironment === "STANDALONE" && isTopLevelWindow()) {
    currentRole = "STANDALONE"; npcOwnerId = "standalone";
    restoreNpcEditorAfterGmCheck(); q("#npcModeBtn").hidden = false;
    const sameProfile = previousRole === "STANDALONE";
    if (!sameProfile) loadNpcBook();
    if (epoch !== roleEpoch) return;
    await loadSheet();
    if (sameProfile && previousMode && epoch === roleEpoch) setNpcMode(true);
    return;
  }
  let nextRole = "UNKNOWN", nextOwner = null;
  try {
    if (obr && app