f (hasGmAccess() && profile === currentRole && owner === npcOwnerId) npcSaveState("Falha ao salvar NPCs", "error"); }
}
function loadNpcBook() {
  if (!hasGmAccess()) return;
  const profile = currentRole, owner = npcOwnerId, key = npcStorageKey();
  npcBook = { version: 1, selectedId: null, npcs: [] };
  try {
    const scopedRaw = localStorage.getItem(key);
    if (scopedRaw) npcBook = normalizeNpcBook(JSON.parse(scopedRaw));
    // Do not guess ownership of legacy v1 localStorage or Owlbear metadata. Preserve both untouched for recovery.
  } catch (err) { console.warn("Coleção NPC local indisponível; origens antigas preservadas", err); }
  if (hasGmAccess() && profile === currentRole && owner === npcOwnerId && key === npcStorageKey()) renderNpcBook();
}
function renderNpcBook() {
  if (!hasGmAccess()) { clearNpcMemory(); return; }
  const select = q("#npcSelect"), selectValue = npcBook.selectedId;
  select.replaceChildren();
  for (const npc of npcBook.npcs) {
    const option = document.createElement("option"); option.value = npc.id; option.textContent = npc.name || "NPC sem nome"; select.append(option);
  }
  if (selectValue && npcBook.npcs.some(n => n.id === selectValue)) select.value = selectValue;
  const npc = npcCurrent();
  q("#npcEmptyNote").hidden = Boolean(npc);
  q("#npcEditorWorkspace").hidden = !npc;
  q("#deleteNpcBtn").disabled = !npc;
  if (!npc) {
    syncNpcPortrait(null);
    for (const id of ["npcName", "npcBackground", "npcDescription"]) q(`#${id}`).value = "";
    q("#npcSkills").replaceChildren(); q("#npcIssues").replaceChildren(); q("#npcInventory").replaceChildren();
    q("#npcHealth").value = "3"; q("#npcBonus").value = "0";
    return;
  }
  q("#npcName").value = npc.name; q("#npcBackground").value = npc.background;
  q("#npcDescription").value = npc.description; q("#npcHealth").value = String(npc.health); syncNpcPortrait(npc);
  if (!document.activeElement?.matches("#npcBonus")) q("#npcBonus").value = "0";
  renderNpcSkills(npc); renderNpcEntries(npc);
}
function renderNpcSkills(npc) {
  const root = q("#npcSkills"); root.replaceChildren();
  for (const [key, label] of NPC_SKILLS) {
    const card = makeNode("div", "npc-skill-card");
    const roll = makeNode("button", "roll-name npc-roll-name", label); roll.type = "button"; roll.dataset.npcRollSkill = key;
    const levelLabel = makeNode("label", "npc-level-label", "Nível");
    const select = document.createElement("select"); select.setAttribute("aria-label", `Nível: ${label}`); select.dataset.npcSkill = key;
    for (const [level, display] of [["base", "Base"], ["train