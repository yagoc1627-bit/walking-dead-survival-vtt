er(el.max || 999)) : asText(el.value, el.maxLength > 0 ? el.maxLength : 8000);
  if (el.type === "number") el.value = value; setPath(sheet, el.name, value);
  if (el.name === "description") qa('[name="description"]').forEach(other => { if (other !== el) other.value = value; });
  if (el.name === "foundryMetadata.value") validateMetadata();
}
function setSaveState(text, cls = "") { const node = q("#saveState"); node.textContent = text; node.className = `save-state ${cls}`; }
let owlMetadataQueue = Promise.resolve();
function updateOwlMetadata(mutator, contextEpoch, playerId) {
  const write = owlMetadataQueue.catch(() => false).then(async () => {
    if (!obr || !playerId || contextEpoch !== sheetContextEpoch || playerId !== owlPlayerId) return false;
    const current = await obr.player.getMetadata();
    if (!obr || contextEpoch !== sheetContextEpoch || playerId !== owlPlayerId) return false;
    const metadata = { ...(current && typeof current === "object" ? current : {}) };
    mutator(metadata);
    const encoded = JSON.stringify(metadata);
    if (encoded.length > SHEET_METADATA_MAX_CHARS) throw new Error("Metadados acima do limite local de segurança");
    await obr.player.setMetadata(metadata);
    return contextEpoch === sheetContextEpoch && playerId === owlPlayerId;
  });
  owlMetadataQueue = write.catch(() => false);
  return write;
}
let sheetLocalKey = STORAGE_KEY;
async function persist() {
  const contextEpoch = sheetContextEpoch, playerId = owlPlayerId, localKey = sheetLocalKey;
  const snapshot = JSON.stringify(sheet);
  let localSaved = false, owlSaved = false;
  if (localKey && contextEpoch === sheetContextEpoch) {
    try { localStorage.setItem(localKey, snapshot); localSaved = true; }
    catch (err) { console.info("Armazenamento local indisponível", err); }
  }
  if (obr && playerId) {
    try {
      const savedSheet = JSON.parse(snapshot);
      owlSaved = await updateOwlMetadata(metadata => {
        metadata[STORAGE_KEY] = savedSheet;
        let extra = null; try { const parsed = JSON.parse(savedSheet.foundryMetadata?.value || "{}"); extra = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null; } catch {}
        if (extra) metadata[META_KEY] = extra;
      }, contextEpoch, playerId);
    } catch (err) { console.warn("Falha ao sincronizar metadados Owlbear", err); }
  }
  if (contextEpoch !== sheetContextEpoch) return;
  if (owlSaved) setSaveState("Salvo no Owlbear");
  else if (localSaved) setSaveState("Salvo neste navegador");
  else if (obr && !playerId) setSaveState("ID do jogador indisponível; fich