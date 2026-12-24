ility = null;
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
    if (obr && appEnvironment === "EMBEDDED") {
      nextRole = await obr.player.getRole();
      if (["GM", "PLAYER"].includes(nextRole)) nextOwner = String(obr.player.id || await obr.player.getId() || "");
      if (nextRole === "GM" && !nextOwner) throw new Error("ID do mestre indisponível");
    } else if (explicitTestMode()) {
      nextRole = window.__TWDU_TEST_ROLE__;
      if (nextRole === "GM") nextOwner = "explicit-test-gm";
      if (nextRole === "PLAYER") nextOwner = "explicit-test-player";
      if (window.__TWDU_TEST_ROLE_WAIT__) await window.__TWDU_TEST_ROLE_WAIT__;
    }
  } catch (err) { console.warn("Perfil Owlbear não confirmado; NPCs bloqueados", err); nextRole = "UNKNOWN"; nextOwner = null; }
  if (epoch !== roleEpoch) return;
  currentRole = ["GM", "PLAYER"].includes(nextRole) ? nextRole : "UNKNOWN"; npcOwnerId = nextOwner;
  if (!hasGmAccess()) {
    if (currentRole === "PLAYER" && !nextOwner) setEmbedNotice("Perfil Owlbear de jogador reconhecido, mas ID ausente: a ficha não será carregada nem salva em armazenamento local compartilhado; NPCs seguem bloqueados.");
    else if (currentRole === "PLAYER") setEmbedNotice("Owlbear conectado como jogador. Fich