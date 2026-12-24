yId, value) {
  const image = q(`#${imageId}`), remove = q(`#${removeId}`), empty = q(`#${emptyId}`), portrait = safePortrait(value);
  if (image) { image.hidden = !portrait; if (portrait) image.src = portrait; else image.removeAttribute("src"); }
  if (remove) remove.hidden = !portrait;
  if (empty) empty.hidden = Boolean(portrait);
}
function syncPcPortrait() { syncPortrait("pcPortraitImage", "pcPortraitRemove", "pcPortraitEmpty", sheet.portrait); }
function syncNpcPortrait(npc = npcCurrent()) { syncPortrait("npcPortraitImage", "npcPortraitRemove", "npcPortraitEmpty", npc?.portrait || ""); }
async function fileToPortrait(file) {
  if (!file || !/^image[/](jpeg|png|webp)$/i.test(file.type) || file.size > PHOTO_MAX_INPUT) throw new Error("Escolha JPG, PNG ou WebP com até 12 MB.");
  let bitmap, objectUrl;
  try {
    if (window.createImageBitmap) bitmap = await createImageBitmap(file);
    else {
      objectUrl = URL.createObjectURL(file);
      bitmap = await new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error("Imagem inválida.")); image.src = objectUrl; });
    }
    const ratio = Math.min(1, PHOTO_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * ratio)), height = Math.max(1, Math.round(bitmap.height * ratio));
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
function bindPortraitInput(inputId, onSaved, isAllowed, imageId, removeId, emptyId, getValue) {
  const input = q(`#${inputId}`); if (!input) return;
  input.addEventListener("change", async () => {
    const file = input.files?.[0]; if (!file) return;
    try { if (!isAllowed()) throw new Error("Ação indisponível para este perfil."); const value = await fileToPortrait(file); if (!isAllowed()) throw n