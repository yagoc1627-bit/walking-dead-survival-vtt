ait file.text()), data = parsed.sheet || parsed; if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Formato inválido"); if (!confirm("Substituir a ficha de sobrevivente atual? Exporte antes para guardar uma cópia.")) return; sheet = mergeDefaults(data); fillForm(); validateMetadata(); scheduleSave(); }
    catch (err) { console.warn("Importação recusada", err); alert("Não consegui ler essa ficha. Escolha um JSON válido exportado por esta extensão."); }
    e.target.value = "";
  });
  q("#newBtn").addEventListener("click", () => { if (!confirm("Criar uma ficha nova e substituir a atual? Exporte antes se quiser guardar uma cópia.")) return; sheet = defaults(); fillForm(); lastRoll = null; q("#rollResult").className = "roll-result empty"; q("#rollResult").textContent = "Escolha um atributo ou perícia para testar."; q("#rollDice").innerHTML = ""; q("#rollHistory").innerHTML = ""; q("#pushBtn").disabled = true; activateTab("main"); scheduleSave(); });
}
async function connectOwlbear() {
  if (!window.parent || window.parent === window) { q("#embedNotice").hidden = false; q("#embedNotice").textContent = "Modo navegador: fichas de NPC desativadas fora do Owlbear."; return; }
  try {
    const { default: SDK } = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm");
    if (!SDK.isAvailable) throw new Error("SDK indisponível");
    await new Promise(resolve => SDK.onReady(resolve)); obr = SDK;
    if (typeof obr.player?.getRole !== "function" || typeof obr.player?.onChange !== "function") throw new Error("API de função/perfil indisponível");
    obr.player.onChange(() => { void refreshRoleAccess(); });
    q("#embedNotice").hidden = false; q("#embedNotice").textContent = "Owlbear conectado. NPCs só são habilitados para mestre.";
  } catch (err) {
    obr = null; console.info("Owlbear SDK não detectado; fichas de NPC bloqueadas", err);
    q("#embedNotice").hidden = false; q("#embedNotice").textContent = "Modo navegador: fichas de NPC desativadas fora do Owlbear.";
  }
}
async function refreshRoleAccess() {
  const epoch = ++roleEpoch, previousRole = currentRole, previousOwner = npcOwnerId, previousMode = wantedNpcMode || npcMode;
  currentRole = "UNKNOWN"; npcOwnerId = null;
  setNpcMode(false, false); q("#npcModeBtn").hidden = true;
  let nextRole = "UNKNOWN", nextOwner = null;
  try {
    if (obr) {
      nextRole = await obr.player.getRole();
      if (nextRole === "GM") nextOwner = String(obr.player.id || await obr.player.getId() || "");
      if (nextRole === "GM" && !nextOwner) throw new Error("ID do mestre indisponível");
    } else if (explicitTestMode()) {
      nextRole = window.__TWDU_TEST_ROLE__;
  