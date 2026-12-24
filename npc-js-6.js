function attachEvents() {
  document.addEventListener("input", e => { const el = e.target; if (el.matches("[name]") && !el.closest("#dialogFields")) { readFormField(el); scheduleSave(); } if (el.matches("#gearDice,#bonusDice")) el.value = clamp(el.value, 0, 12); });
  document.addEventListener("change", e => { if (e.target.matches("[name]") && !e.target.closest("#dialogFields")) { readFormField(e.target); scheduleSave(); } });
  q("#abilities").addEventListener("click", e => {
    const attr = e.target.closest("[data-roll-attribute]"), skill = e.target.closest("[data-roll-skill]");
    if (attr) { const a = ATTRS.find(x => x.key === attr.dataset.rollAttribute); rollDice(`Atributo: ${a.label}`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), 0); }
    else if (skill) { const a = ATTRS.find(x => x.key === skill.dataset.attribute); rollDice(`${SKILL_LABELS[skill.dataset.rollSkill]} (${a.label})`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), clamp(getPath(sheet, `skills.${skill.dataset.rollSkill}.value`), 0, 12)); }
  });
  document.addEventListener("click", e => {
    const tab = e.target.closest("[data-tab]"); if (tab) activateTab(tab.dataset.tab);
    const step = e.target.closest("[data-step]"); if (step) { const input = q(`[name="${step.dataset.step}"]`); if (input) { input.value = clamp(Number(input.value) + Number(step.dataset.delta), Number(input.min || 0), Number(input.max || 99)); readFormField(input); scheduleSave(); } }
    const add = e.target.closest("[data-add]"); if (add) openEditor(add.dataset.add === "item" ? "item" : add.dataset.add);
    const edit = e.target.closest("[data-edit]"); if (edit) { const [kind, id] = edit.dataset.edit.split(":"); openEditor(kind, id); }
    const remove = e.target.closest("[data-remove]"); if (remove && confirm("Excluir este registro da ficha?")) { sheet.items = sheet.items.filter(i => i.id !== remove.dataset.remove); renderLists(); scheduleSave(); }
    const equip = e.target.closest("[data-toggle-equip]"); if (equip) { const item = sheet.items.find(i => i.id === equip.dataset.toggleEquip); if (item) { item.equipped = !item.equipped; renderLists(); scheduleSave(); } }
  });
  q("#pushBtn").addEventListener("click", doForce);
  q("#saveEntry").addEventListener("click", e => { e.preventDefault(); saveEditor(); });
  q("#exportBtn").addEventListener("click", () => { const blob = new Blob([JSON.stringify({ format: "twdu-owlbear-sheet", version: 2, sheet }, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${(sheet.name || "sobrevivente").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}-twdu.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  q("#importBtn").addEventListener("click", () => q("#fileInput").click());
  q("#fileInput").addEventListener("change", async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try { if (file.size > 2_000_000) throw new Error("Arquivo grande demais"); const parsed = JSON.parse(await file.text()), data = parsed.sheet || parsed; if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Formato inválido"); sheet = mergeDefaults(data); fillForm(); validateMetadata(); scheduleSave(); }
    catch (err) { console.warn("Importação recusada", err); alert("Não consegui ler essa ficha. Escolha um JSON válido exportado por esta extensão."); }
    e.target.value = "";
  });
  q("#newBtn").addEventListener("click", () => { if (!confirm("Criar uma ficha nova e substituir a atual? Exporte antes se quiser guardar uma cópia.")) return; sheet = defaults(); fillForm(); lastRoll = null; q("#rollResult").className = "roll-result empty"; q("#rollResult").textContent = "Escolha um atributo ou perícia para testar."; q("#rollDice").innerHTML = ""; q("#rollHistory").innerHTML = ""; q("#pushBtn").disabled = true; activateTab("main"); scheduleSave(); });
}
async function connectOwlbear() {
  if (!window.parent || window.parent === window) { q("#embedNotice").hidden = false; q("#embedNotice").textContent = "Modo navegador: salvamento local ativo. Dentro do Owlbear, a ficha sincroniza com os metadados do jogador atual."; return; }
  try { const { default: SDK } = await import("https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm"); if (!SDK.isAvailable) throw new Error("SDK indisponível"); await new Promise(resolve => SDK.onReady(resolve)); obr = SDK; q("#embedNotice").hidden = false; q("#embedNotice").textContent = "Owlbear Rodeo conectado. A ficha e os metadados do personagem são salvos no jogador atual."; }
  catch (err) { console.info("Owlbear SDK não detectado; usando armazenamento local", err); q("#embedNotice").hidden = false; q("#embedNotice").textContent = "Modo navegador: a ficha fica salva neste navegador. No Owlbear, usa os metadados do jogador atual."; }
}



// NPC fiches are stored in a separate, versioned namespace so survivor data remains untouched.
const NPC_STORAGE_KEY = "com.toqi.twdu-owlbear/npcs-v1";
const NPC_LEVELS = { base: 4, trained: 5, expert: 8, master: 10 };
const NPC_SKILLS = [
  ["closeCombat", "Lutar"], ["force", "Forçar"], ["endure", "Suportar"],
  ["mobility", "Mobilidade"], ["rangedCombat", "Atirar"], ["stealth", "Furtividade"],
  ["scout", "Patrulhar"], ["survival", "Sobrevivência"], ["tech", "Tecnologia"],
  ["leadership", "Liderança"], ["manipulation", "Manipulação"], ["medicine", "Medicina"],
];
const NPC_ITEM_TYPES = { weapon: "Arma", armor: "Armadura", gear: "Equipamento", vehicle: "Veículo" };
let npcBook = { version: 1, selectedId: null, npcs: [] };
let npcSaveTimer = null, npcEditing = null, npcMode = false;
const npcCurrent = () => npcBook.npcs.find(n => n.id === npcBook.selectedId) || null;
