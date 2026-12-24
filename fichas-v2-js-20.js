, e => { e.preventDefault(); saveNpcEntry(); });
  q("#exportNpcsBtn").addEventListener("click", exportNpcBackup);
  q("#importNpcsBtn").addEventListener("click", () => q("#npcFileInput").click());
  q("#npcFileInput").addEventListener("change", e => importNpcBackup(e.target.files?.[0]));
}
async function initApp() {
  renderAbilities(); attachEvents(); attachNpcEvents();
  await connectOwlbear(); await refreshRoleAccess(); await loadSheet(); setNpcMode(false);
}
initApp();
