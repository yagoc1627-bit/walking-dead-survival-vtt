er("click", handleNpcEntryClick);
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
  q("#saveNpcEntry").addEventListener("click", e => { e.preventDefault(); saveNpcEntry(); });
  q("#exportNpcsBtn").addEventListener("click", exportNpcBackup);
  q("#importNpcsBtn").addEventListener("click", () => q("#npcFileInput").click());
  q("#npcFileInput").addEventListener("change", e => importNpcBackup(e.target.files?.[0]));
}
async function initApp() {
  renderAbilities(); attachEvents(); attachNpcEvents();
  await connectOwlbear(); await refreshRoleAccess(); await loadSheet(); setNpcMode(false);
}
if (window.__TWDU_TEST_MODE__ === true) window.__TWDU_TEST_REFRESH_ROLE__ = refreshRoleAccess;
initApp();
