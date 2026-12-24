async function initApp() {
  renderAbilities(); attachEvents(); attachNpcEvents();
  await connectOwlbear(); await loadSheet(); await loadNpcBook(); setNpcMode(false);
}
initApp();
