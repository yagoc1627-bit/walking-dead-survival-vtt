p.height * ratio));
    const canvas = document.createElement("canvas"), context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Não foi possível processar a imagem.");
    for (let attempt = 0; attempt < 7; attempt++) {
      canvas.width = width; canvas.height = height; context.fillStyle = "#ffffff"; context.fillRect(0, 0, width, height); context.drawImage(bitmap, 0, 0, width, height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", Math.max(.42, .82 - attempt * .07)));
      if (!blob) throw new Error("Formato de imagem não suportado.");
      if (blob.size <= PHOTO_MAX_DATA_URL * 3 / 4) {
        const dataUrl = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error("Falha ao ler imagem.")); reader.readAsDataURL(blob); });
        if (safePortrait(dataUrl)) return dataUrl;
      }
      width = Math.max(64, Math.round(width * .8)); height = Math.max(64, Math.round(height * .8));
    }
    throw new Error("A imagem não coube no limite de armazenamento.");
  } finally { bitmap?.close?.(); if (objectUrl) URL.revokeObjectURL(objectUrl); }
}
function bindPortraitInput(inputId, onSaved, isAllowed, imageId, removeId, emptyId, getValue, scopeKey = () => "") {
  const input = q(`#${inputId}`); if (!input) return;
  input.addEventListener("change", async () => {
    const file = input.files?.[0]; if (!file) return;
    const expectedScope = scopeKey();
    try { if (!isAllowed()) throw new Error("Ação indisponível para este perfil."); const value = await fileToPortrait(file); if (!isAllowed() || expectedScope !== scopeKey()) throw new Error("O perfil ou registro mudou durante o processamento."); onSaved(value); syncPortrait(imageId, removeId, emptyId, getValue()); }
    catch (err) { console.info("Retrato recusado", err); alert(err.message || "Não consegui processar essa imagem."); }
    finally { input.value = ""; }
  });
  const remove = q(`#${removeId}`); remove?.addEventListener("click", () => { if (!isAllowed()) return; onSaved(""); syncPortrait(imageId, removeId, emptyId, getValue()); });
}
function fillForm() { qa("[name]").forEach(el => { const value = getPath(sheet, el.name); if (el.type === "checkbox") el.checked = Boolean(value); else if (value !== undefined) el.value = value; }); renderAbilities(); renderLists(); syncPcPortrait(); }
function readFormField(el) {
  const value = el.type === "checkbox" ? el.checked : el.type === "number" ? clamp(el.value, Number(el.min || 0), Numb