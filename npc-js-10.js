function saveNpcEntry() {
  if (!npcEditing) return;
  const root = q("#npcDialogFields"), read = name => root.querySelector(`[name="${name}"]`);
  const name = npcCleanText(read("name")?.value.trim(), 100); if (!name) { read("name")?.focus(); return; }
  const group = npcEditing.group, type = group === "issue" ? "issue" : read("type")?.value || npcEditing.type;
  const npc = npcCurrent(); if (!npc) return;
  const list = group === "issue" ? npc.issues : npc.inventory;
  let item = npcEditing.id ? list.find(x => x.id === npcEditing.id) : null;
  if (!item) { if (list.length >= 100) { alert("Este registro chegou ao limite de 100 itens."); return; } item = { id: npcId(), type }; list.push(item); }
  item.type = type; item.name = name; item.description = npcCleanText(read("description")?.value, 2000);
  if (read("secret")) item.secret = read("secret").checked;
  for (const key of ["bonus", "damage", "weight", "protection", "agility", "hull", "armor", "maneuverability"]) if (read(key)) item[key] = clamp(read(key).value, key === "bonus" || key === "maneuverability" ? -20 : 0, key === "bonus" || key === "maneuverability" ? 20 : 999);
  if (read("skill")) item.skill = read("skill").value;
  q("#npcEditorDialog").close(); npcEditing = null; renderNpcEntries(npc); renderNpcBook(); scheduleNpcSave();
}
function exportNpcBackup() {
  const blob = new Blob([JSON.stringify({ format: "twdu-owlbear-npcs", version: 1, selectedId: npcBook.selectedId, npcs: npcBook.npcs }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = "npcs-twdu-backup.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importNpcBackup(file) {
  if (!file) return;
  try {
    if (file.size > 2_000_000) throw new Error("Arquivo grande demais");
    const parsed = JSON.parse(await file.text());
    if (parsed?.format !== "twdu-owlbear-npcs" && !Array.isArray(parsed?.npcs)) throw new Error("Formato de backup de NPCs inválido");
    if (!confirm("Substituir a coleção atual de NPCs por este backup? A ficha de sobrevivente será preservada.")) return;
    npcBook = normalizeNpcBook(parsed); renderNpcBook(); scheduleNpcSave();
  } catch (err) { console.warn("Importação de NPCs recusada", err); alert("Não consegui ler esse backup de NPCs. Escolha um JSON válido exportado pela extensão."); }
  finally { q("#npcFileInput").value = ""; }
}
function attachNpcEvents() {
  q("#survivorModeBtn").addEventListener("click", () => setNpcMode(false));
  q("#npcModeBtn").addEventListener("click", () => setNpcMode(true));
  q("#newNpcBtn").addEventListener("click", createNpc);
  q("#deleteNpcBtn").addEventListener("click", () => { const npc = npcCurrent(); if (!npc || !confirm(`Excluir a ficha de “${npc.name || "NPC sem nome"}”?`)) return; npcBook.npcs = npcBook.npcs.filter(n => n.id !== npc.id); npcBook.selectedId = npcBook.npcs[0]?.id || null; renderNpcBook(); scheduleNpcSave(); });
  q("#npcSelect").addEventListener("change", e => { npcBook.selectedId = e.target.value || null; renderNpcBook(); scheduleNpcSave(); });
  for (const [id, field] of [["npcName", "name"], ["npcBackground", "background"], ["npcDescription", "description"], ["npcHealth", "health"]]) {
    const el = q(`#${id}`); el.addEventListener("input", () => saveNpcField(field, el.value)); el.addEventListener("change", () => saveNpcField(field, el.value));
  }
  q("#npcSkills").addEventListener("change", e => { if (e.target.matches("[data-npc-skill]")) saveNpcField(`skill:${e.target.dataset.npcSkill}`, e.target.value); });
  q("#npcBonus").addEventListener("input", e => { e.target.value = clamp(e.target.value, -12, 12); });
  q("#npcSkills").addEventListener("click", e => { const btn = e.target.closest("[data-npc-roll-skill]"); if (btn) rollNpc(btn.dataset.npcRollSkill); });
  q("#npcIssues").addEventListener("click", handleNpcEntryClick); q("#npcInventory").addEventListener("click", handleNpcEntryClick);
  function handleNpcEntryClick(e) {
    const edit = e.target.closest("[data-npc-entry-edit]");
    if (edit) { const group = edit.dataset.npcEntryGroup, npc = npcCurrent(), list = group === "issue" ? npc?.issues : npc?.inventory, item = list?.find(x => x.id === edit.dataset.npcEntryEdit); if (item) openNpcEntryEditor(group, item.type, item.id); return; }
    const del = e.target.closest("[data-npc-entry-delete]");
    if (del) { const group = del.dataset.npcEntryGroup, npc = npcCurrent(), list = group === "issue" ? npc?.issues : npc?.inventory, item = list?.find(x => x.id === del.dataset.npcEntryDelete); if (item && confirm(`Excluir “${item.name}”?`)) { if (group === "issue") npc.issues = npc.issues.filter(x => x.id !== item.id); else npc.inventory = npc.inventory.filter(x => x.id !== item.id); renderNpcEntries(npc); scheduleNpcSave(); } return; }
    const weapon = e.target.closest("[data-npc-roll-weapon]");
    if (weapon) { const item = npcCurrent()?.inventory.find(x => x.id === weapon.dataset.npcRollWeapon); if (item) rollNpc(item.skill, item); }
  }
  document.addEventListener("click", e => { const add = e.target.closest("[data-npc-add]"); if (add) openNpcEntryEditor(add.dataset.npcAdd === "issue" ? "issue" : "inventory", add.dataset.npcAdd); });
  q("#saveNpcEntry").addEventListener("click", e => { e.preventDefault(); saveNpcEntry(); });
  q("#exportNpcsBtn").addEventListener("click", exportNpcBackup);
  q("#importNpcsBtn").addEventListener("click", () => q("#npcFileInput").click());
  q("#npcFileInput").addEventListener("change", e => importNpcBackup(e.target.files?.[0]));
}
