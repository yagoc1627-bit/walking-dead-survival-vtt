ry(x, "issue"));
  base.inventory = itemRows.slice(0, 100).map(x => normalizeNpcEntry(x, x?.type));
  return base;
}
function normalizeNpcBook(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { version: 1, selectedId: null, npcs: [] };
  const rows = Array.isArray(raw.npcs) ? raw.npcs.slice(0, 100).map(normalizeNpc) : [];
  const selectedId = rows.some(n => n.id === raw.selectedId) ? raw.selectedId : (rows[0]?.id || null);
  return { version: 1, selectedId, npcs: rows };
}
function makeNode(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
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
function persistNpcBook() {
  if (!hasGmAccess()) return;
  const profile = currentRole, owner = npcOwnerId, key = npcStorageKey(), encoded = JSON.stringify(npcBook);
  if (encoded.length > NPC_LOCAL_MAX_CHARS) { npcSaveState("Coleção grande demais; nada foi sobrescrito", "error"); return; }
  if (!hasGmAccess() || profile !== currentRole || owner !== npcOwnerId || key !== npcStorageKey()) return;
  try { localStorage.setItem(key, encoded); if (hasGmAccess() && profile === currentRole && owner === npcOwnerId) npcSaveState("NPCs salvos neste navegador"); }
  catch (err) { console.warn("Armazenamento local dos NPCs indisponível", err); if (hasGmAccess() && profile === currentRole && owner === npcOwnerId) npcSaveState("Falha ao salvar NPCs", "error"); }
}
function loadNpcBook() {
  if (!hasGmAccess()) return;
  const profile = currentRole, owner = npcOwnerId, key = npcStorageKey();
  npcBook = { version: 1, selectedId: null, npcs: [] };
  try {
    const scopedRaw = localStorage.getItem(key);
    if (scopedRaw) npcBook = normalizeNpcBook(JSON.parse(scopedRaw));
    // Do not guess ownership of legacy v1 localStorage or Owlbear metadata. Preserve both untouched for recovery.
  } catch (err) { console.warn("Coleção NPC local indisponível; origens antigas preservadas", err); }
  if (hasGmAccess() && profile === currentRole && owner === npcOwnerId && key === npcStorageKey()) renderNpcBook();
}
function renderNpcBook() {
  if (!hasGmAccess()) { clearNpcMemory(); return; }
  const select = q("#npcSelect"