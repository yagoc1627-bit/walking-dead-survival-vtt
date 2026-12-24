aw.attributes?.[a.key] || {}), value: clamp(raw.attributes?.[a.key]?.value, 0, 12) }; for (const [key] of a.skills) base.skills[key] = { ...(raw.skills?.[key] || {}), value: clamp(raw.skills?.[key]?.value, 0, 12) }; }
  base.items = Array.isArray(raw.items) ? raw.items.slice(0, MAX_ITEMS).map(normalizeItem) : []; return base;
}
function renderAbilities() {
  q("#abilities").innerHTML = ATTRS.map(a => `<section class="attribute-card"><div class="attribute-head"><button class="roll-name" data-roll-attribute="${a.key}" type="button">${a.label}</button><label class="score"><span>Atributo</span><input aria-label="Atributo: ${a.label}" type="number" min="0" max="12" name="attributes.${a.key}.value" value="${clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12)}"></label></div><div class="skill-list">${a.skills.map(([key, label]) => `<div class="skill-row"><button class="roll-name" type="button" data-roll-skill="${key}" data-attribute="${a.key}">${label}</button><input aria-label="Perícia: ${label}" title="${label}" type="number" min="0" max="12" name="skills.${key}.value" value="${clamp(getPath(sheet, `skills.${key}.value`), 0, 12)}"></div>`).join("")}</div></section>`).join("");
}
function syncPortrait(imageId, removeId, emptyId, value) {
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
    let width = Math.max(1, Math.round(bitmap.width * ratio)), height = Math.max(1, Math.round(bitma