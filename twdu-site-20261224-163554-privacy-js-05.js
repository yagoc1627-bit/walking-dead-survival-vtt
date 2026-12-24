function fillForm() { qa("[name]").forEach(el => { const value = getPath(sheet, el.name); if (el.type === "checkbox") el.checked = Boolean(value); else if (value !== undefined) el.value = value; }); renderAbilities(); renderLists(); syncPcPortrait(); }
function readFormField(el) {
  const value = el.type === "checkbox" ? el.checked : el.type === "number" ? clamp(el.value, Number(el.min || 0), Number(el.max || 999)) : asText(el.value, el.maxLength > 0 ? el.maxLength : 8000);
  if (el.type === "number") el.value = value; setPath(sheet, el.name, value);
  if (el.name === "description") qa('[name="description"]').forEach(other => { if (other !== el) other.value = value; });
  if (el.name === "foundryMetadata.value") validateMetadata();
}
function setSaveState(text, cls = "") { const node = q("#saveState"); node.textContent = text; node.className = `save-state ${cls}`; }
let owlMetadataQueue = Promise.resolve();
function updateOwlMetadata(update, contextEpoch, playerId) {
  const write = owlMetadataQueue.catch(() => false).then(async () => {
    if (!obr || !playerId || contextEpoch !== sheetContextEpoch || playerId !== owlPlayerId) return false;
    // OBR.player.setMetadata merges these supplied top-level keys into existing metadata.
    // Send only this extension's current fields: never echo other extensions' keys or legacy NPC data.
    const encoded = JSON.stringify(update);
    if (encoded.length > SHEET_METADATA_MAX_CHARS) throw new Error("Metadados acima do limite local de segurança");
    await obr.player.setMetadata(update);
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
      const update = { [STORAGE_KEY]: savedSheet };
      let extra = null; try { const parsed = JSON.parse(savedSheet.foundryMetadata?.value || "{}"); extra = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null; } catch {}
      if (extra) u