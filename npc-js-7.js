const npcCleanText = (v, max = 2000) => String(v ?? "").slice(0, max);
const npcId = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
function defaultNpc() {
  return { id: npcId(), name: "Novo NPC", background: "", description: "", health: 3, skills: Object.fromEntries(NPC_SKILLS.map(([k]) => [k, "base"])), issues: [], inventory: [] };
}
function normalizeNpcEntry(raw, kind) {
  const id = npcCleanText(raw?.id || npcId(), 80);
  const type = kind === "issue" ? "issue" : (NPC_ITEM_TYPES[raw?.type] ? raw.type : kind);
  return {
    id, type, name: npcCleanText(raw?.name || (type === "issue" ? "Nova questão" : `Novo ${NPC_ITEM_TYPES[type]?.toLowerCase() || "item"}`), 100),
    description: npcCleanText(raw?.description, 2000), secret: Boolean(raw?.secret),
    bonus: clamp(raw?.bonus, -20, 20), damage: clamp(raw?.damage, 0, 99), weight: clamp(raw?.weight, 0, 999),
    skill: NPC_SKILLS.some(([key]) => key === raw?.skill) ? raw.skill : "closeCombat",
    protection: clamp(raw?.protection, 0, 99), agility: clamp(raw?.agility, 0, 99),
    hull: clamp(raw?.hull, 0, 99), armor: clamp(raw?.armor, 0, 99), maneuverability: clamp(raw?.maneuverability, -20, 20),
  };
}
function normalizeNpc(raw) {
  const base = defaultNpc();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  base.id = npcCleanText(raw.id || base.id, 80);
  base.name = npcCleanText(raw.name, 80);
  base.background = npcCleanText(raw.background ?? raw.system?.background, 120);
  base.description = npcCleanText(raw.description ?? raw.system?.description, 2000);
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
  npcSaveState("Salvando NPCs…", "saving");
  clearTimeout(npcSaveTimer);
  npcSaveTimer = setTimeout(persistNpcBook, 250);
}
async function persistNpcBook() {
  let localSaved = false, owlSaved = false;
  try { localStorage.setItem(NPC_STORAGE_KEY, JSON.stringify(npcBook)); localSaved = true; }
  catch (err) { console.info("Armazenamento local dos NPCs indisponível", err); }
  if (obr) {
    try { owlSaved = await updateOwlMetadata(metadata => { metadata[NPC_STORAGE_KEY] = npcBook; }); }
    catch (err) { console.warn("Falha ao sincronizar fichas de NPC", err); }
  }
  if (owlSaved) npcSaveState("NPCs salvos no Owlbear");
  else if (localSaved) npcSaveState("NPCs salvos neste navegador");
  else npcSaveState("Falha ao salvar NPCs", "error");
}
async function loadNpcBook() {
  try {
    const local = JSON.parse(localStorage.getItem(NPC_STORAGE_KEY) || "null");
    if (local) npcBook = normalizeNpcBook(local);
  } catch (err) { console.info("Usando coleção de NPCs vazia", err); }
  if (obr) {
    try {
      const metadata = await obr.player.getMetadata();
      if (metadata?.[NPC_STORAGE_KEY]) npcBook = normalizeNpcBook(metadata[NPC_STORAGE_KEY]);
    } catch (err) { console.info("Usando coleção local de NPCs", err); }
  }
  renderNpcBook();
}
function renderNpcBook() {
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
    for (const id of ["npcName", "npcBackground", "npcDescription"]) q(`#${id}`).value = "";
    q("#npcSkills").replaceChildren(); q("#npcIssues").replaceChildren(); q("#npcInventory").replaceChildren();
    q("#npcHealth").value = "3"; q("#npcBonus").value = "0";
    return;
  }
  q("#npcName").value = npc.name; q("#npcBackground").value = npc.background;
  q("#npcDescription").value = npc.description; q("#npcHealth").value = String(npc.health);
  if (!document.activeElement?.matches("#npcBonus")) q("#npcBonus").value = "0";
  renderNpcSkills(npc); renderNpcEntries(npc);
}
