 = npc.name; q("#npcBackground").value = npc.background;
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
  for (const item of npc.inventory) inventory.append(npcEntryCard(item, "inventory"));
}
function npcEntryCard(item, group) {
  const article = makeNode("article", `entry npc-entry ${item.type === "issue" ? "injury-entry" : "inventory-entry"}`);
  article.dataset.npcEntryId = item.id; article.dataset.npcEntryGroup = group;
  article.append(makeNode("div", "entry-icon", item.type === "issue" ? "✦" : (item.type === "weapon" ? "⚔" : item.type === "armor" ? "▣" : item.type === "vehicle" ? "▰" : "◇")));
  const main = makeNode("div", "entry-main");
  const title = makeNode("h3", "", item.name || "Sem nome");
  if (item.type === "issue" && item.secret) title.append(makeNode("span", "npc-secret-badge", " Secreta"));
  main.append(title, makeNode("p", "", item.description || "Sem descrição"));
  let meta = "";
  if (item.type === "weapon") meta = `Bônus ${item.bonus >= 0 ? "+" : ""}${item.bonus} · Dano ${item.damage} · Peso ${item.weight} · ${NPC_SKILLS.find(([k]) => k === item.skill)?.[1] || item.skill}`;
  if (item.type === 