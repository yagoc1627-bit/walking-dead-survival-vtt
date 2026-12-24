) => npcCurrent()?.portrait || "");
  q("#survivorModeBtn").addEventListener("click", () => setNpcMode(false));
  q("#npcModeBtn").addEventListener("click", () => setNpcMode(true));
  q("#newNpcBtn").addEventListener("click", createNpc);
  q("#deleteNpcBtn").addEventListener("click", () => { if (!hasGmAccess()) return; const npc = npcCurrent(); if (!npc || !confirm(`Excluir a ficha de “${npc.name || "NPC sem nome"}”?`)) return; npcBook.npcs = npcBook.npcs.filter(n => n.id !== npc.id); npcBook.selectedId = npcBook.npcs[0]?.id || null; renderNpcBook(); scheduleNpcSave(); });
  q("#npcSelect").addEventListener("change", e => { if (!hasGmAccess()) return; npcBook.selectedId = e.target.value || null; renderNpcBook(); scheduleNpcSave(); });
  for (const [id, field] of [["npcName", "name"], ["npcBackground", "background"], ["npcDescription", "description"], ["npcHealth", "health"]]) {
    const el = q(`#${id}`); el.addEventListener("input", () => saveNpcField(field, el.value)); el.addEventListener("change", () => saveNpcField(field, el.value));
  }
  q("#npcSkills").addEventListener("change", e => { if (e.target.matches("[data-npc-skill]")) saveNpcField(`skill:${e.target.dataset.npcSkill}`, e.target.value); });
  q("#npcBonus").addEventListener("input", e => { e.target.value = clamp(e.target.value, -12, 12); });
  q("#npcSkills").addEventListener("click", e => { const btn = e.target.closest("[data-npc-roll-skill]"); if (btn) rollNpc(btn.dataset.npcRollSkill); });
  q("#npcIssues").addEventListener("click", handleNpcEntryClick); q("#npcInventory").addEventListener("click", handleNpcEntryClick);
  function handleNpcEntryClick(e) {
    if (!hasGmAccess()) return;
    const edit = e.target.closest("[data-npc-entry-edit]");
    if (edit) { const group = edit.dataset.npcEntryGroup, npc = npcCurrent(), list = group === "issue" ? npc?.issues : npc?.inventory, item = list?.find(x => x.id === edit.dataset.npcEntryEdit); if (item) openNpcEntryEditor(group, item.type, item.id); return; }
    const del = e.target.closest("[data-npc-entry-delete]");
    if (del) { const group = del.dataset.npcEntryGroup, npc = npcCurrent(), list = group === "issue" ? npc?.issues : npc?.inventory, item = list?.find(x => x.id === del.dataset.npcEntryDelete); if (item && confirm(`Excluir “${item.name}”?`)) { if (group === "issue") npc.issues = npc.issues.filter(x => x.id !== item.id); else npc.inventory = npc.inventory.filter(x => x.id !== item.id); renderNpcEntries(npc); scheduleNpcSave(); } return; }
    const weapon = e.target.closest("[data-npc-roll-weapon]");
    if (weapon) { const item = npcCurrent()?.inventory.find(x => x.id === weapon.dataset.npcRollWeapon); if (item) rollNpc(item.skill, item); }
  }
  document.addEventListener("click", e => { if (!hasGmAccess()) return; const add = e.target.closest("[data-npc-add]"); if (add) openNpcEntryEditor(add.dataset.npcAdd === "issue" ? "issue" : "inventory", add.dataset.npcAdd); });
  q("#saveNpcEntry").addEventListener("click"