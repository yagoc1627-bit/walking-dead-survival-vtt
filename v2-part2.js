function renderAbilities() {
  q("#abilities").innerHTML = ATTRS.map(a => `<section class="attribute-card"><div class="attribute-head"><button class="roll-name" data-roll-attribute="${a.key}" type="button">${a.label}</button><label class="score"><span>Atributo</span><input aria-label="Atributo: ${a.label}" type="number" min="0" max="12" name="attributes.${a.key}.value" value="${clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12)}"></label></div><div class="skill-list">${a.skills.map(([key, label]) => `<div class="skill-row"><button class="roll-name" type="button" data-roll-skill="${key}" data-attribute="${a.key}">${label}</button><input aria-label="Perícia: ${label}" title="${label}" type="number" min="0" max="12" name="skills.${key}.value" value="${clamp(getPath(sheet, `skills.${key}.value`), 0, 12)}"></div>`).join("")}</div></section>`).join("");
}
function fillForm() { qa("[name]").forEach(el => { const value = getPath(sheet, el.name); if (el.type === "checkbox") el.checked = Boolean(value); else if (value !== undefined) el.value = value; }); renderAbilities(); renderLists(); }
function readFormField(el) {
  const value = el.type === "checkbox" ? el.checked : el.type === "number" ? clamp(el.value, Number(el.min || 0), Number(el.max || 999)) : asText(el.value, el.maxLength > 0 ? el.maxLength : 8000);
  if (el.type === "number") el.value = value; setPath(sheet, el.name, value);
  if (el.name === "description") qa('[name="description"]').forEach(other => { if (other !== el) other.value = value; });
  if (el.name === "foundryMetadata.value") validateMetadata();
}
function setSaveState(text, cls = "") { const node = q("#saveState"); node.textContent = text; node.className = `save-state ${cls}`; }
async function persist() {
  let localSaved = false, owlSaved = false;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet)); localSaved = true; }
  catch (err) { console.info("Armazenamento local indisponível; tentando Owlbear", err); }
  if (obr) {
    try {
      const current = await obr.player.getMetadata();
      const metadata = { ...(current && typeof current === "object" ? current : {}), [STORAGE_KEY]: sheet };
      const extra = parseMetadata();
      if (extra) metadata[META_KEY] = extra;
      await obr.player.setMetadata(metadata); owlSaved = true;
    } catch (err) { console.warn("Falha ao sincronizar metadados Owlbear", err); }
  }
  if (owlSaved) setSaveState("Salvo no Owlbear");
  else if (localSaved) setSaveState("Salvo neste navegador");
  else { setSaveState("Falha ao salvar", "error"); }
}
function scheduleSave() { setSaveState("Salvando…", "saving"); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); }
async function loadSheet() {
  try { const local = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); if (local && typeof local === "object") sheet = mergeDefaults(local); } catch { /* usa ficha nova */ }
  try { if (obr) { const metadata = await obr.player.getMetadata(); if (metadata?.[STORAGE_KEY] && typeof metadata[STORAGE_KEY] === "object") sheet = mergeDefaults(metadata[STORAGE_KEY]); } } catch (err) { console.info("Usando armazenamento local", err); }
  fillForm(); validateMetadata(); setSaveState(obr ? "Ficha sincronizada" : "Salvo neste navegador");
}
function signed(n) { const v = Number(n) || 0; return v > 0 ? `+${esc(v)}` : esc(v); }
