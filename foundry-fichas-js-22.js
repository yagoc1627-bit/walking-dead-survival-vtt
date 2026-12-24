ata-npc-roll-weapon]");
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
initApp();
