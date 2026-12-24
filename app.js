const ATTRS = [
  { key: "str", label: "Força", skills: [["closeCombat", "Lutar"], ["force", "Forçar"], ["endure", "Suportar"]] },
  { key: "agl", label: "Agilidade", skills: [["mobility", "Mobilidade"], ["rangedCombat", "Atirar"], ["stealth", "Furtividade"]] },
  { key: "wit", label: "Astúcia", skills: [["scout", "Patrulhar"], ["survival", "Sobrevivência"], ["tech", "Tecnologia"]] },
  { key: "emp", label: "Empatia", skills: [["leadership", "Liderança"], ["manipulation", "Manipulação"], ["medicine", "Medicina"]] },
];
const STORAGE_KEY = "com.toqi.twdu-owlbear/sheet";
const defaults = () => ({
  name: "", archetype: "", pcAnchor: "", description: "", drive: "", driveUsed: false,
  health: { value: 3 }, stress: { value: 0 }, experience: { value: 0 }, notes: { value: "" },
  attributes: { str: { value: 0 }, agl: { value: 0 }, wit: { value: 0 }, emp: { value: 0 } },
  skills: Object.fromEntries(ATTRS.flatMap(a => a.skills.map(([key]) => [key, { value: 0 }])))
});
let sheet = defaults();
let obr = null;
let lastRoll = null;
let saveTimer;
const q = (s, root = document) => root.querySelector(s);
const clamp = (v, min = 0, max = 99) => Math.max(min, Math.min(max, Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : min));
const getPath = (obj, path) => path.split(".").reduce((o, k) => o?.[k], obj);
const setPath = (obj, path, value) => { const bits = path.split("."); const key = bits.pop(); let node = obj; for (const bit of bits) node = node[bit] ||= {}; node[key] = value; };
const escapeHtml = text => String(text ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function renderAbilities() {
  q("#abilities").innerHTML = ATTRS.map(a => `
    <section class="attribute-card">
      <div class="attribute-head"><button class="roll-name" data-roll-attribute="${a.key}">${a.label}</button><input aria-label="Atributo: ${a.label}" type="number" min="0" max="12" name="attributes.${a.key}.value" value="${clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12)}"></div>
      <div class="skill-list">${a.skills.map(([key, label]) => `<div class="skill-row"><button class="roll-name" data-roll-skill="${key}" data-attribute="${a.key}">${label}</button><input aria-label="Perícia: ${label}" type="number" min="0" max="12" name="skills.${key}.value" value="${clamp(getPath(sheet, `skills.${key}.value`), 0, 12)}"></div>`).join("")}</div>
    </section>`).join("");
}
function fillForm() {
  document.querySelectorAll("[name]").forEach(el => {
    const value = getPath(sheet, el.name);
    if (el.type === "checkbox") el.checked = Boolean(value);
    else if (value !== undefined) el.value = value;
  });
  renderAbilities();
}
function readFormField(el) {
  let value = el.type === "checkbox" ? el.checked : el.type === "number" ? clamp(el.value, Number(el.min || 0), Number(el.max || 999)) : el.value;
  if (el.type === "number") el.value = value;
  setPath(sheet, el.name, value);
}
function setSaveState(text, cls = "") { const node = q("#saveState"); node.textContent = text; node.className = `save-state ${cls}`; }
async function persist() {
  try {
    const serialized = JSON.stringify(sheet);
    localStorage.setItem(STORAGE_KEY, serialized);
    if (obr) await obr.player.setMetadata({ [STORAGE_KEY]: sheet });
    setSaveState(obr ? "Salvo no Owlbear" : "Salvo neste navegador");
  } catch (err) {
    console.warn("Falha ao salvar ficha", err);
    setSaveState("Falha ao salvar", "error");
  }
}
function scheduleSave() { setSaveState("Salvando…", "saving"); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); }
async function loadSheet() {
  try {
    const local = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (local && typeof local === "object") sheet = mergeDefaults(local);
  } catch { /* arquivo local inválido: usa ficha limpa */ }
  try {
    if (obr) {
      const metadata = await obr.player.getMetadata();
      const stored = metadata?.[STORAGE_KEY];
      if (stored && typeof stored === "object") sheet = mergeDefaults(stored);
    }
  } catch (err) { console.warn("Armazenamento Owlbear indisponível; usando armazenamento local", err); }
  fillForm();
  setSaveState(obr ? "Ficha sincronizada" : "Salvo neste navegador");
}
function mergeDefaults(raw) {
  const base = defaults();
  for (const key of ["name", "archetype", "pcAnchor", "description", "drive", "driveUsed"]) if (raw[key] !== undefined) base[key] = raw[key];
  for (const key of ["health", "stress", "experience", "notes", "attributes", "skills"]) {
    if (raw[key] && typeof raw[key] === "object") {
      for (const sub of Object.keys(base[key])) {
        if (raw[key][sub] !== undefined) {
          if (base[key][sub] && typeof base[key][sub] === "object" && !Array.isArray(base[key][sub])) base[key][sub] = { ...base[key][sub], ...raw[key][sub] };
          else base[key][sub] = raw[key][sub];
        }
      }
    }
  }
  return base;
}
function randomDie() { return 1 + Math.floor(Math.random() * 6); }
function rollDice(label, type, attrCount, skillCount) {
  if (clamp(sheet.health.value, 0, 3) === 0) {
    q("#rollResult").className = "roll-result live";
    q("#rollResult").innerHTML = "Você está <b>Acabado</b> e não pode rolar testes.";
    q("#rollDice").innerHTML = "";
    q("#pushBtn").disabled = true;
    lastRoll = null;
    return;
  }
  const gearCount = clamp(q("#gearDice").value, 0, 12);
  const situational = clamp(q("#bonusDice").value, 0, 12);
  const stressCount = clamp(sheet.stress.value, 0, 10);
  const dice = [];
  for (let i = 0; i < attrCount; i++) dice.push({ kind: "base", value: randomDie(), active: true, locked: null });
  for (let i = 0; i < skillCount; i++) dice.push({ kind: "skill", value: randomDie(), active: true, locked: null });
  for (let i = 0; i < gearCount + situational; i++) dice.push({ kind: "gear", value: randomDie(), active: true, locked: null });
  for (let i = 0; i < stressCount; i++) dice.push({ kind: "stress", value: randomDie(), active: true, locked: null });
  dice.forEach(d => d.locked = d.kind === "skill" ? d.value === 6 : d.value === 1 || d.value === 6);
  lastRoll = { label, type, dice, pushed: false, attrCount, skillCount };
  renderRoll();
}
function successCount() { return lastRoll?.dice.filter(d => d.active && d.value === 6 && d.kind !== "stress").length || 0; }
function renderRoll() {
  if (!lastRoll) return;
  const hits = successCount();
  const panic = lastRoll.dice.some(d => d.active && d.kind === "stress" && d.value === 1);
  q("#rollResult").className = "roll-result live";
  q("#rollResult").innerHTML = `<strong>${hits} ${hits === 1 ? "sucesso" : "sucessos"}</strong><br>${escapeHtml(lastRoll.label)}${panic ? ' <span class="panic">· 1 em dado de estresse: risco de pânico</span>' : ""}`;
  q("#rollDice").innerHTML = lastRoll.dice.map(d => `<span class="die ${d.kind} ${d.value === 6 && d.kind !== "stress" ? "success" : ""} ${d.kind === "stress" && d.value === 1 ? "bane" : ""} ${d.active ? "" : "inactive"}" title="${d.kind === "stress" ? "Estresse" : d.kind === "base" ? "Atributo" : d.kind === "skill" ? "Perícia" : "Equipamento"}${d.active ? "" : " (não contado após forçar)"}">${d.value}</span>`).join("");
  q("#pushBtn").disabled = lastRoll.pushed || !lastRoll.dice.some(d => d.active && !d.locked);
  q("#pushHint").textContent = lastRoll.pushed ? "Você já forçou esta rolagem." : "Ao forçar, o estresse aumenta em 1.";
  const entry = document.createElement("div");
  entry.className = "history-item";
  entry.innerHTML = `<span>${escapeHtml(lastRoll.label)}${lastRoll.pushed ? " (forçada)" : ""}</span><b>${hits} ${hits === 1 ? "sucesso" : "sucessos"}${panic ? " · pânico?" : ""}</b>`;
  const history = q("#rollHistory");
  if (!history.firstChild || history.firstChild.dataset.key !== `${lastRoll.label}|${lastRoll.pushed}|${lastRoll.dice.map(d => d.value).join("")}`) {
    entry.dataset.key = `${lastRoll.label}|${lastRoll.pushed}|${lastRoll.dice.map(d => d.value).join("")}`;
    history.prepend(entry);
    while (history.children.length > 8) history.lastChild.remove();
  }
}
function doForce() {
  if (!lastRoll || lastRoll.pushed) return;
  const rerolls = lastRoll.dice.filter(d => d.active && !d.locked);
  lastRoll.rerolls = rerolls;
  lastRoll.pushed = true;
  rerolls.forEach(d => { d.active = false; });
  sheet.stress.value = Math.min(10, clamp(sheet.stress.value, 0, 10) + 1);
  const stressInput = q('[name="stress.value"]'); if (stressInput) stressInput.value = sheet.stress.value;
  for (const d of rerolls) { d.value = randomDie(); d.active = true; d.locked = d.kind === "skill" ? d.value === 6 : d.value === 1 || d.value === 6; }
  lastRoll.dice.push({ kind: "stress", value: randomDie(), active: true, locked: true });
  scheduleSave(); renderRoll();
}
function attachEvents() {
  document.addEventListener("input", e => {
    if (e.target.matches("[name]")) { readFormField(e.target); scheduleSave(); }
    if (e.target.matches("#gearDice,#bonusDice")) e.target.value = clamp(e.target.value, 0, 12);
  });
  document.addEventListener("change", e => { if (e.target.matches("[name]")) { readFormField(e.target); scheduleSave(); } });
  q("#abilities").addEventListener("click", e => {
    const attribute = e.target.closest("[data-roll-attribute]");
    const skill = e.target.closest("[data-roll-skill]");
    if (attribute) rollDice(`Atributo: ${ATTRS.find(a => a.key === attribute.dataset.rollAttribute).label}`, "attribute", clamp(getPath(sheet, `attributes.${attribute.dataset.rollAttribute}.value`), 0, 12), 0);
    else if (skill) {
      const a = ATTRS.find(x => x.key === skill.dataset.attribute);
      rollDice(`${skill.textContent.trim()} (${a.label})`, "skill", clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), clamp(getPath(sheet, `skills.${skill.dataset.rollSkill}.value`), 0, 12));
    }
  });
  document.addEventListener("click", e => {
    const step = e.target.closest("[data-step]");
    if (step) { const input = q(`[name="${step.dataset.step}"]`); if (input) { input.value = clamp(Number(input.value) + Number(step.dataset.delta), Number(input.min || 0), Number(input.max || 99)); readFormField(input); scheduleSave(); } }
  });
  q("#pushBtn").addEventListener("click", doForce);
  q("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ format: "twdu-owlbear-sheet", version: 1, sheet }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${(sheet.name || "sobrevivente").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}-twdu.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  q("#importBtn").addEventListener("click", () => q("#fileInput").click());
  q("#fileInput").addEventListener("change", async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try { const parsed = JSON.parse(await file.text()); const data = parsed.sheet || parsed; if (!data || typeof data !== "object") throw new Error("Formato inválido"); sheet = mergeDefaults(data); fillForm(); scheduleSave(); }
    catch { alert("Não consegui ler essa ficha. Escolha um JSON exportado por esta extensão."); }
    e.target.value = "";
  });
  q("#newBtn").addEventListener("click", () => {
    if (!confirm("Criar uma ficha nova e substituir a atual? Exporte antes se quiser guardar uma cópia.")) return;
    sheet = defaults(); fillForm(); lastRoll = null; q("#rollResult").className = "roll-result empty"; q("#rollResult").textContent = "Escolha um atributo ou perícia para testar."; q("#rollDice").innerHTML = ""; q("#rollHistory").innerHTML = ""; q("#pushBtn").disabled = true; scheduleSave();
  });
}
async function connectOwlbear() {
  if (!window.parent || window.parent === window) return;
  try {
    const { default: SDK } = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm");
    if (!SDK.isAvailable) throw new Error("SDK carregado fora do Owlbear Rodeo");
    await SDK.onReady();
    obr = SDK;
    q("#embedNotice").hidden = false;
    q("#embedNotice").textContent = "Owlbear Rodeo conectado. A ficha fica nos metadados do seu jogador no Owlbear.";
  } catch (err) {
    console.info("Owlbear SDK não detectado; funcionando como página independente.", err);
    q("#embedNotice").hidden = false;
    q("#embedNotice").textContent = "Modo navegador: a ficha fica salva neste navegador. No Owlbear, ela usa metadados do jogador atual.";
  }
}
(async function init() {
  renderAbilities(); attachEvents(); await connectOwlbear(); await loadSheet();
})();
