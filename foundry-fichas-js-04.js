FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error("Falha ao ler imagem.")); reader.readAsDataURL(blob); });
        if (safePortrait(dataUrl)) return dataUrl;
      }
      width = Math.max(64, Math.round(width * .8)); height = Math.max(64, Math.round(height * .8));
    }
    throw new Error("A imagem não coube no limite de armazenamento.");
  } finally { bitmap?.close?.(); if (objectUrl) URL.revokeObjectURL(objectUrl); }
}
function bindPortraitInput(inputId, onSaved, isAllowed, imageId, removeId, emptyId, getValue) {
  const input = q(`#${inputId}`); if (!input) return;
  input.addEventListener("change", async () => {
    const file = input.files?.[0]; if (!file) return;
    try { if (!isAllowed()) throw new Error("Ação indisponível para este perfil."); const value = await fileToPortrait(file); if (!isAllowed()) throw new Error("A permissão mudou durante o processamento."); onSaved(value); syncPortrait(imageId, removeId, emptyId, getValue()); }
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
    if (encoded.length > SHEET_METADATA_MAX_CHARS) throw new Error("Metadados acima do li