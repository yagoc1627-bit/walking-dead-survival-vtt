x.id === del.dataset.npcEntryDelete); if (item && confirm(`Excluir “${item.name}”?`)) { if (group === "issue") npc.issues = npc.issues.filter(x => x.id !== item.id); else npc.inventory = npc.inventory.filter(x => x.id !== item.id); renderNpcEntries(npc); scheduleNpcSave(); } return; }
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
  await connectOwlbear(); await refreshRoleAccess(); setNpcMode(false);
}
if (window.__TWDU_TEST_MODE__ === true) window.__TWDU_TEST_REFRESH_ROLE__ = refreshRoleAccess;
initApp();
