ento", vehicle: "Veículo" };
let npcBook = { version: 1, selectedId: null, npcs: [] };
let npcSaveTimer = null, npcEditing = null, npcMode = false;
let currentRole = "UNKNOWN", roleEpoch = 0, npcOwnerId = null;
const explicitTestMode = () => window.__TWDU_TEST_MODE__ === true && ["GM", "PLAYER"].includes(window.__TWDU_TEST_ROLE__);
function hasGmAccess() { return currentRole === "GM" && Boolean(obr || explicitTestMode()); }
const npcCurrent = () => hasGmAccess() ? npcBook.npcs.find(n => n.id === npcBook.selectedId) || null : null;
function npcStorageKey() { return `${NPC_STORAGE_PREFIX}${encodeURIComponent(npcOwnerId || "test-gm")}`; }
function clearNpcMemory() { clearTimeout(npcSaveTimer); npcBook = { version: 1, selectedId: null, npcs: [] }; npcEditing = null; }
const npcCleanText = (v, max = 2000) => String(v ?? "").slice(0, max);
const npcId = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
function defaultNpc() {
  return { id: npcId(), name: "Novo NPC", background: "", description: "", portrait: "", health: 3, skills: Object.fromEntries(NPC_SKILLS.map(([k]) => [k, "base"])), issues: [], inventory: [] };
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
  base.portrait = safePortrait(raw.portrait);
  base.health = clamp(raw.health?.value ?? raw.health ?? raw.system?.health?.value, 0, 3);
  const rawSkills = raw.skills || raw.system?.skills || {};
  for (const [key] of NPC_SKILLS) {
    const level = rawSkills[key]?.level ?? rawSkills[key] ?? "base";
    base.skill