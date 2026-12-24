 URL.createObjectURL(blob); a.download = `${(sheet.name || "sobrevivente").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}-twdu.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  q("#importBtn").addEventListener("click", () => q("#fileInput").click());
  q("#fileInput").addEventListener("change", async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try { if (file.size > 2_000_000) throw new Error("Arquivo grande demais"); const parsed = JSON.parse(await file.text()), data = parsed.sheet || parsed; if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Formato inválido"); if (!confirm("Substituir a ficha de sobrevivente atual? Exporte antes para guardar uma cópia.")) return; sheet = mergeDefaults(data); fillForm(); validateMetadata(); scheduleSave(); }
    catch (err) { console.warn("Importação recusada", err); alert("Não consegui ler essa ficha. Escolha um JSON válido exportado por esta extensão."); }
    e.target.value = "";
  });
  q("#newBtn").addEventListener("click", () => { if (!confirm("Criar uma ficha nova e substituir a atual? Exporte antes se quiser guardar uma cópia.")) return; sheet = defaults(); fillForm(); lastRoll = null; q("#rollResult").className = "roll-result empty"; q("#rollResult").textContent = "Escolha um atributo ou perícia para testar."; q("#rollDice").innerHTML = ""; q("#rollHistory").innerHTML = ""; q("#pushBtn").disabled = true; activateTab("main"); scheduleSave(); });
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