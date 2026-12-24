const ATTRS = [
  { key: "str", label: "Força", skills: [["closeCombat", "Lutar"], ["force", "Forçar"], ["endure", "Suportar"]] },
  { key: "agl", label: "Agilidade", skills: [["mobility", "Mobilidade"], ["rangedCombat", "Atirar"], ["stealth", "Furtividade"]] },
  { key: "wit", label: "Astúcia", skills: [["scout", "Patrulhar"], ["survival", "Sobrevivência"], ["tech", "Tecnologia"]] },
  { key: "emp", label: "Empatia", skills: [["leadership", "Liderança"], ["manipulation", "Manipulação"], ["medicine", "Medicina"]] },
];
const SKILL_LABELS = Object.fromEntries(ATTRS.flatMap(a => a.skills));
const STORAGE_KEY = "com.toqi.twdu-owlbear/sheet", META_KEY = "com.toqi.twdu-owlbear/foundry-metadata", MAX_ITEMS = 100;
const defaults = () => ({
  name: "", archetype: "", pcAnchor: "", npcAnchor: "", description: "", drive: "", driveUsed: false,
  health: { value: 3, max: 3, label: "HEALTH" }, stress: { value: 0, max: 10, label: "STRESS" }, experience: { value: 0, label: "EXPERIENCE" },
  notes: { value: "" }, flags: { value: "" }, foundryMetadata: { value: "{}" },
  attributes: Object.fromEntries(ATTRS.map(a => [a.key, { value: 0 }])),
  skills: Object.fromEntries(ATTRS.flatMap(a => a.skills.map(([key]) => [key, { value: 0 }]))), items: [],
});
let sheet = defaults(), obr = null, lastRoll = null, saveTimer = null, editing = null;
const q = (s, root = document) => root.querySelector(s), qa = (s, root = document) => [...root.querySelectorAll(s)];
const clamp = (v, min = 0, max = 99) => Math.max(min, Math.min(max, Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : min));
const getPath = (obj, path) => path.split(".").reduce((o, k) => o?.[k], obj);
const setPath = (obj, path, value) => { const bits = path.split("."), key = bits.pop(); let node = obj; for (const bit of bits) node = node[bit] ||= {}; node[key] = value; };
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => `i${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const asText = (v, max = 2000) => String(v ?? "").slice(0, max);
function normalizeItem(raw) {
  const system = raw?.system && typeof raw.system === "object" ? raw.system : raw || {};
  const type0 = raw?.type || raw?.kind || "gear";
  const type = ({ criticalInjury: "injury", critical: "injury", weapon: "weapon", armor: "armor", gear: "gear", talent: "talent", injury: "injury" })[type0] || "gear";
  return { id: asText(raw?.id || raw?._id || uid(), 80), type, name: asText(raw?.name || (type === "injury" ? "Ferimento crítico" : type === "talent" ? "Novo talento" : "Novo item"), 100),
    description: asText(raw?.description ?? system.description, 2000), weight: clamp(raw?.weight ?? system.weight, 0, 999), bonus: clamp(raw?.bonus ?? system.bonus, -20, 20),
    damage: clamp(raw?.damage ?? system.damage, 0, 99), skill: asText(raw?.skill ?? system.skill, 40), equipped: Boolean(raw?.equipped ?? system.isEquipped),
    protection: clamp(raw?.protection ?? system.protection, 0, 99), penalty: clamp(raw?.penalty ?? system.agility, 0, 99), effect: clamp(raw?.effect ?? system.effect, -20, 20),
    treated: Boolean(raw?.treated ?? system.treated), notes: asText(raw?.notes ?? system.notes, 1000), system: system !== raw ? { ...system } : undefined };
}
function mergeDefaults(raw) {
  const base = defaults(); if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  Object.assign(base, raw);
  for (const field of ["health", "stress", "experience", "notes", "flags", "foundryMetadata"]) base[field] = { ...defaults()[field], ...(raw[field] && typeof raw[field] === "object" ? raw[field] : {}) };
  base.health.value = clamp(base.health.value, 0, 3); base.stress.value = clamp(base.stress.value, 0, 10); base.experience.value = clamp(base.experience.value, 0, 999);
  for (const field of ["name", "archetype", "pcAnchor", "npcAnchor", "description", "drive"]) base[field] = asText(base[field], field === "description" ? 2000 : field === "drive" ? 180 : 160);
  base.driveUsed = Boolean(base.driveUsed); base.notes.value = asText(base.notes.value, 6000); base.flags.value = asText(base.flags.value, 500); base.foundryMetadata.value = asText(base.foundryMetadata.value ?? "{}", 8000);
  for (const a of ATTRS) { base.attributes[a.key] = { ...(raw.attributes?.[a.key] || {}), value: clamp(raw.attributes?.[a.key]?.value, 0, 12) }; for (const [key] of a.skills) base.skills[key] = { ...(raw.skills?.[key] || {}), value: clamp(raw.skills?.[key]?.value, 0, 12) }; }
  base.items = Array.isArray(raw.items) ? raw.items.slice(0, MAX_ITEMS).map(normalizeItem) : []; return base;
}
function renderAbilities() {
  q("#abilities").innerHTML = ATTRS.map(a => `<section class="attribute-card"><div class="attribute-head"><button class="roll-name" data-roll-attribute="${a.key}" type="button">${a.label}</button><label class="score"><span>Atributo</span><input aria-label="Atributo: ${a.label}" type="number" min="0" max="12" name="attributes.${a.key}.value" value="${clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12)}"></label></div><div class="skill-list">${a.skills.map(([key, label]) => `<div class="skill-row"><button class="roll-name" type="button" data-roll-skill="${key}" data-attribute="${a.key}">${label}</button><input aria-label="Perícia: ${label}" title="${label}" type="number" min="0" max="12" name="skills.${key}.value" value="${clamp(getPath(sheet, `skills.${key}.value`), 0, 12)}"></div>`).join("")}</div></section>`).join("");
}
function fillForm() { qa("[name]").forEach(el => { const value = getPath(sheet, el.name); if (el.type === "checkbox") el.checked = Boolean(value); else if (value !== undefined) el.value = value; }); renderAbilities(); renderLists(); }
