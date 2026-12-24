mite local de segurança");
    await obr.player.setMetadata(metadata);
    return true;
  });
  owlMetadataQueue = write.catch(() => false);
  return write;
}
let sheetLocalKey = STORAGE_KEY;
async function persist() {
  let localSaved = false, owlSaved = false;
  if (sheetLocalKey) {
    try { localStorage.setItem(sheetLocalKey, JSON.stringify(sheet)); localSaved = true; }
    catch (err) { console.info("Armazenamento local indisponível; tentando Owlbear", err); }
  }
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
    try { const playerId = String(obr.player.id || await obr.player.getId() || ""); sheetLocalKey = playerId ? STORAGE_KEY + "/player/" + encodeURIComponent(playerId) : null; }
    catch { sheetLocalKey = null; }
  }
  if (sheetLocalKey) {
    try { const local = JSON.parse(localStorage.getItem(sheetLocalKey) || "null"); if (local && typeof local === "object") sheet = mergeDefaults(local); } catch { /* usa ficha nova */ }
  }
  try { if (obr) { const metadata = await obr.player.getMetadata(); if (metadata?.[STORAGE_KEY] && typeof metadata[STORAGE_KEY] === "object") sheet = mergeDefaults(metadata[STORAGE_KEY]); } } catch (err) { console.info("Usando armazenamento local", err); }
  fillForm(); validateMetadata(); setSaveState(obr ? "Ficha sincronizada" : "Salvo neste navegador");
}
function signed(n) { const v = Number(n) || 0; return v > 0 ? `+${esc(v)}` : esc(v); }
function renderLists() {
  const items = sheet.items || [], injuries = items.filter(x => x.type === "injury"), talents = items.filter(x => x.type === "talent"), inventory = items.filter(x => ["weapon", "armor", "gear"].includes(x.type));
  q("#injuriesList").innerHTML = injuries.length ? injuries.map(item => `<article class="entry injury-entry"><div class="entry-icon">✚</div><div class="entry-main"><h3>${esc(item.name)}</h3><p>${esc(item.description || "Sem descrição")}</p><div class="entry-meta">Penalidade ${esc(Math.abs(Number(item.effect || 0)))} dados · ${item.treated ? "tratado" : "não tratado"}${item.notes ? ` · ${esc(item.notes)}` : ""}</div></div><div class="entry-actions"><button class="icon-b