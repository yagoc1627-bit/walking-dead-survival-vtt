 (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}
function npcSaveState(text, cls = "") { setSaveState(text, cls); }
function scheduleNpcSave() {
  if (!hasGmAccess()) return;
  npcSaveState("Salvando NPCs…", "saving");
  clearTimeout(npcSaveTimer);
  npcSaveTimer = setTimeout(persistNpcBook, 250);
}
async function persistNpcBook() {
  if (!hasGmAccess()) return;
  const encoded = JSON.stringify(npcBook);
  if (encoded.length > NPC_LOCAL_MAX_CHARS) { npcSaveState("Coleção grande demais; nada foi sobrescrito", "error"); return; }
  try { localStorage.setItem(npcStorageKey(), encoded); npcSaveState("NPCs salvos neste navegador"); }
  catch (err) { console.warn("Armazenamento local dos NPCs indisponível", err); npcSaveState("Falha ao salvar NPCs", "error"); }
}
async function loadNpcBook() {
  if (!hasGmAccess()) return;
  try {
    const scopedRaw = localStorage.getItem(npcStorageKey());
    if (scopedRaw) npcBook = normalizeNpcBook(JSON.parse(scopedRaw));
    else {
      // One-way copy only: keep both legacy sources intact as recovery copies.
      let legacy = null;
      try { const localLegacy = localStorage.getItem(NPC_STORAGE_KEY); if (localLegacy) legacy = JSON.parse(localLegacy); } catch {}
      if (!legacy && obr) try { const metadata = await obr.player.getMetadata(); legacy = metadata?.[NPC_STORAGE_KEY] || null; } catch {}
      if (!hasGmAccess()) return;
      npcBook = normalizeNpcBook(legacy);
      if (legacy) localStorage.setItem(npcStorageKey(), JSON.stringify(npcBook));
    }
  } catch (err) { console.warn("Coleção NPC local indisponível; dados de origem preservados", err); }
  if (hasGmAccess()) renderNpcBook();
}
function renderNpcBook() {
  if (!hasGmAccess()) { clearNpcMemory(); return; }
  const select = q("#npcSelect"), selectValue = npcBook.selectedId;
  select.replaceChildren();
  for (const npc of npcBook.npcs) {
    const option = document.createElement("option"); option.value = npc.id; option.textContent = npc.name || "NPC sem nome"; select.append(option);
  }
  if (selectValue && npcBook.npcs.some(n => n.id === selectValue)) select.value = selectValue;
  const npc = npcCurrent();
  q("#npcEmptyNote").hidden = Boolean(npc);
  q("#npcEditorWorkspace").hidden = !npc;
  q("#deleteNpcBtn").disabled = !npc;
  if (!npc) {
    syncNpcPortrait(null);
    for (const id of ["npcName", "npcBackground", "npcDescription"]) q(`#${id}`).value = "";
    q("#npcSkills").replaceChildren(); q("#npcIssues").replaceChildren(); q("#npcInventory").replaceChildren();
    q("#npcHealth").value = "3"; q("#npcBonus").value = "0";
    return;
  }
  q("#npcName").value