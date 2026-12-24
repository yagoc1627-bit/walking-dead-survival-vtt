const ATTRS = [
  { key: "str", label: "Força", skills: [["closeCombat", "Lutar"], ["force", "Forçar"], ["endure", "Suportar"]] },
  { key: "agl", label: "Agilidade", skills: [["mobility", "Mobilidade"], ["rangedCombat", "Atirar"], ["stealth", "Furtividade"]] },
  { key: "wit", label: "Astúcia", skills: [["scout", "Patrulhar"], ["survival", "Sobrevivência"], ["tech", "Tecnologia"]] },
  { key: "emp", label: "Empatia", skills: [["leadership", "Liderança"], ["manipulation", "Manipulação"], ["medicine", "Medicina"]] },
];
const SKILL_LABELS = Object.fromEntries(ATTRS.flatMap(a => a.skills));
const STORAGE_KEY = "com.toqi.twdu-owlbear/sheet", META_KEY = "com.toqi.twdu-owlbear/foundry-metadata", MAX_ITEMS = 100;
const PHOTO_MAX_INPUT = 12_000_000, PHOTO_MAX_DATA_URL = 48_000, PHOTO_MAX_EDGE = 320;
const SHEET_METADATA_MAX_CHARS = 180_000;
const PORTRAIT_RE = /^data:image[/]jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
const safePortrait = value => typeof value === "string" && value.length <= PHOTO_MAX_DATA_URL && PORTRAIT_RE.test(value) ? value : "";
const defaults = () => ({
  name: "", archetype: "", pcAnchor: "", npcAnchor: "", portrait: "", description: "", drive: "", driveUsed: false,
  health: { value: 3, max: 3, label: "HEALTH" }, stress: { value: 0, max: 10, label: "STRESS" }, experience: { value: 0, label: "EXPERIENCE" },
  notes: { value: "" }, flags: { value: "" }, foundryMetadata: { value: "{}" },
  attributes: Object.fromEntries(ATTRS.map(a => [a.key, { value: 0 }])),
  skills: Object.fromEntries(ATTRS.flatMap(a => a.skills.map(([key]) => [key, { value: 0 }]))), items: [],
});
let sheet = defaults(), obr = null, lastRoll = null, saveTimer = null, editing = null, wantedNpcMode = false;
let appEnvironment = "UNKNOWN", owlPlayerId = null, sheetContextEpoch = 0, sheetLoadEpoch = 0;
const isTopLevelWindow = () => { try { return window.top === window; } catch { return false; } };
function setEmbedNotice(text) { const node = q("#embedNotice"); if (node) { node.textContent = text; node.hidden = false; } }
function setNpcPrivacyWarning(text) { const node = q("#npcWorkspace .npc-manager .muted.small"); if (node) node.textContent = text; }
const q = (s, root = document) => root.querySelector(s), qa = (s, root = document) => [...root.querySelectorAll(s)];
const clamp = (v, min = 0, max = 99) => Math.max(min, Math.min(max, Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : min));
const getPath = (obj, path) => path.split(".").reduce((o, k) => o?.[k], obj);
const setPath = (obj, path, value) => { const bits = path.split("."), key = bits.pop(); let node = obj; for (con