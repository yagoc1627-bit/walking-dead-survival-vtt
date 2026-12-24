| Array.isArray(raw)) return base;
  base.id = npcCleanText(raw.id || base.id, 80);
  base.name = npcCleanText(raw.name, 80);
  base.background = npcCleanText(raw.background ?? raw.system?.background, 120);
  base.description = npcCleanText(raw.description ?? raw.system?.description, 2000);
  base.portrait = safePortrait(raw.portrait);
  base.health = clamp(raw.health?.value ?? raw.health ?? raw.system?.health?.value, 0, 3);
  const rawSkills = raw.skills || raw.system?.skills || {};
  for (const [key] of NPC_SKILLS) {
    const level = rawSkills[key]?.level ?? rawSkills[key] ?? "base";
    base.skills[key] = Object.hasOwn(NPC_LEVELS, level) ? level : "base";
  }
  const issueRows = Array.isArray(raw.issues) ? raw.issues : [];
  const itemRows = Array.isArray(raw.inventory) ? raw.inventory : Array.isArray(raw.items) ? raw.items.filter(i => ["weapon", "armor", "gear", "vehicle"].includes(i?.type)) : [];
  base.issues = issueRows.slice(0, 100).map(x => normalizeNpcEntry(x, "issue"));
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
      if (!legacy && obr) try { const metadata = await obr.player.getMetadata(); legacy = metadata?.[NPC_STORAGE_KEY] |