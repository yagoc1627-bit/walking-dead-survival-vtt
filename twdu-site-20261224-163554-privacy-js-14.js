""; q("#rollHistory").innerHTML = ""; q("#pushBtn").disabled = true; activateTab("main"); scheduleSave(); });
}
async function connectOwlbear() {
  if (isTopLevelWindow()) {
    appEnvironment = "STANDALONE";
    setEmbedNotice("Site independente: ficha e coleção de NPCs ficam somente neste navegador; NPCs não são enviados ao Owlbear e não sincronizam entre dispositivos. Em aparelho/perfil compartilhado, outras pessoas com acesso ao navegador podem ver ou alterar esses dados.");
    setNpcPrivacyWarning("Modo site independente: NPCs ficam somente neste navegador, sem envio ao Owlbear nem sincronização entre dispositivos. Isso não protege contra outras pessoas que usam este mesmo aparelho/perfil do navegador.");
    return;
  }
  appEnvironment = "EMBEDDED";
  try {
    const { default: SDK } = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm");
    if (!SDK.isAvailable) throw new Error("SDK indisponível");
    await new Promise(resolve => SDK.onReady(resolve)); obr = SDK;
    if (typeof obr.player?.getRole !== "function" || typeof obr.player?.onChange !== "function") throw new Error("API de função/perfil indisponível");
    obr.player.onChange(() => { void refreshRoleAccess(); });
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
  npcDialogRoleGuardVisib