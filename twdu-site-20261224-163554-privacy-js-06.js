pdate[META_KEY] = extra;
      owlSaved = await updateOwlMetadata(update, contextEpoch, playerId);
    } catch (err) { console.warn("Falha ao sincronizar metadados Owlbear", err); }
  }
  if (contextEpoch !== sheetContextEpoch) return;
  if (owlSaved) setSaveState("Salvo no Owlbear");
  else if (localSaved) setSaveState("Salvo neste navegador");
  else if (obr && !playerId) setSaveState("ID do jogador indisponível; ficha não sincronizada", "error");
  else { setSaveState("Falha ao salvar", "error"); }
}
function scheduleSave() { setSaveState("Salvando…", "saving"); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); }
async function loadSheet() {
  const loadEpoch = ++sheetLoadEpoch, contextEpoch = sheetContextEpoch;
  let key = null, playerId = null;
  if (appEnvironment === "STANDALONE") key = STORAGE_KEY;
  else if (obr) {
    try { playerId = String(obr.player.id || await obr.player.getId() || ""); } catch { playerId = ""; }
    if (loadEpoch !== sheetLoadEpoch || contextEpoch !== sheetContextEpoch) return;
    owlPlayerId = playerId || null;
    key = playerId ? STORAGE_KEY + "/player/" + encodeURIComponent(playerId) : null;
  }
  sheetLocalKey = key;
  sheet = defaults();
  if (key) {
    try { const local = JSON.parse(localStorage.getItem(key) || "null"); if (local && typeof local === "object") sheet = mergeDefaults(local); } catch { /* usa ficha nova */ }
  }
  if (obr && playerId) {
    try {
      const metadata = await obr.player.getMetadata();
      if (loadEpoch !== sheetLoadEpoch || contextEpoch !== sheetContextEpoch || playerId !== owlPlayerId) return;
      if (metadata?.[STORAGE_KEY] && typeof metadata[STORAGE_KEY] === "object") sheet = mergeDefaults(metadata[STORAGE_KEY]);
    } catch (err) { console.info("Usando armazenamento local", err); }
  }
  if (loadEpoch !== sheetLoadEpoch || contextEpoch !== sheetContextEpoch) return;
  fillForm(); validateMetadata();
  setSaveState(appEnvironment === "STANDALONE" ? "Salvo neste navegador" : obr ? (playerId ? "Ficha sincronizada" : "ID do jogador indisponível; ficha local desativada") : "Salvo neste navegador");
}
function signed(n) { const v = Number(n) || 0; return v > 0 ? `+${esc(v)}` : esc(v); }
function renderLists() {
  const items = sheet.items || [], injuries = items.filter(x => x.type === "injury"), talents = items.filter(x => x.type === "talent"), inventory = items.filter(x => ["weapon", "armor", "gear"].includes(x.type));
  q("#injuriesList").innerHTML = injuries.length ? in