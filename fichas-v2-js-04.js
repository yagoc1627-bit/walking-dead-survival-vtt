ew Error("A permissão mudou durante o processamento."); onSaved(value); syncPortrait(imageId, removeId, emptyId, getValue()); }
    catch (err) { console.info("Retrato recusado", err); alert(err.message || "Não consegui processar essa imagem."); }
    finally { input.value = ""; }
  });
  const remove = q(`#${removeId}`); remove?.addEventListener("click", () => { if (!isAllowed()) return; onSaved(""); syncPortrait(imageId, removeId, emptyId, getValue()); });
}
function fillForm() { qa("[name]").forEach(el => { const value = getPath(sheet, el.name); if (el.type === "checkbox") el.checked = Boolean(value); else if (value !== undefined) el.value = value; }); renderAbilities(); renderLists(); syncPcPortrait(); }
function readFormField(el) {
  const value = el.type === "checkbox" ? el.checked : el.type === "number" ? clamp(el.value, Number(el.min || 0), Number(el.max || 999)) : asText(el.value, el.maxLength > 0 ? el.maxLength : 8000);
  if (el.type === "number") el.value = value; setPath(sheet, el.name, value);
  if (el.name === "description") qa('[name="description"]').forEach(other => { if (other !== el) other.value = value; });
  if (el.name === "foundryMetadata.value") validateMetadata();
}
function setSaveState(text, cls = "") { const node = q("#saveState"); node.textContent = text; node.className = `save-state ${cls}`; }
let owlMetadataQueue = Promise.resolve();
function updateOwlMetadata(mutator) {
  const write = owlMetadataQueue.catch(() => false).then(async () => {
    if (!obr) return false;
    const current = await obr.player.getMetadata();
    const metadata = { ...(current && typeof current === "object" ? current : {}) };
    mutator(metadata);
    const encoded = JSON.stringify(metadata);
    if (encoded.length > SHEET_METADATA_MAX_CHARS) throw new Error("Metadados acima do limite local de segurança");
    await obr.player.setMetadata(metadata);
    return true;
  });
  owlMetadataQueue = write.catch(() => false);
  return write;
}
let sheetLocalKey = STORAGE_KEY;
async function persist() {
  let localSaved = false, owlSaved = false;
  try { localStorage.setItem(sheetLocalKey, JSON.stringify(sheet)); localSaved = true; }
  catch (err) { console.info("Armazenamento local indisponível; tentando Owlbear", err); }
  if (obr) {
    try {
      owlSaved = await updateOwlMetadata(metadata => {
        metadata[STORAGE_KEY] = sheet;
        const extra = parseMetadata();
        if (extra) metadata[META_KEY] = extra;
      });
    } catch (err) { console.warn("Falha ao sincronizar metadados Owlbear", err); }
  }
  if (owlSaved) setSaveState("Salvo no Owlbear");
  else if (localSaved) setSaveState("Salvo neste navegador");
  else { setSaveState("Falha ao salvar", "error"); }
}
function scheduleSave() { setSaveState("Salvando…", "saving"); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); }
async function loadSheet() {
  if (obr) {
    try { const playerId = String(obr.player.id || await obr.player.getId() || ""); sheetLocalKe