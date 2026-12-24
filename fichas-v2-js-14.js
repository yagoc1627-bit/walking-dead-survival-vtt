| null; } catch {}
      if (!hasGmAccess()) return;
      npcBook = normalizeNpcBook(legacy);
      if (legacy) localStorage.setItem(npcStorageKey(), JSON.stringify(npcBook));
    }
  } catch (err) { console.warn("Coleção NPC local indisponível; dados de origem preservados", err); }
  if (hasGmAccess()) renderNpcBook();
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
    for (const [level, display] of [["base", "Base"], ["trained", "Treinado"], ["expert", "Perito"], ["master", "Mestre"]]) {
      const option = document.createElement("option"); option.value = level; option.textContent = `${display} · ${NPC_LEVELS[level]}d6`; select.append(option);
    }
    select.value = npc.skills[key]; levelLabel.append(select); card.append(roll, levelLabel); root.append(card);
  }
}
function renderNpcEntries(npc) {
  const issues = q("#npcIssues"); issues.replaceChildren();
  if (!npc.issues.length) issues.append(makeNode("p", "empty-note", "Nenhuma questão cadastrada."));
  for (const item of npc.issues) issues.append(npcEntryCard(item, "issue"));
  const inventory = q("#npcInventory"); inventory.replaceChildren();
  if (!npc.inventory.length) inventory.append(makeNode("p", "empty-note", "Inventário vazio."));
  for (const item of npc.inventory) inventory.a