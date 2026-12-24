ed", "Treinado"], ["expert", "Perito"], ["master", "Mestre"]]) {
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
  if (item.type === "armor") meta = `Proteção ${item.protection} · Penalidade de agilidade ${item.agility}`;
  if (item.type === "gear") meta = `Peso ${item.weight} · Bônus ${item.bonus >= 0 ? "+" : ""}${item.bonus}`;
  if (item.type === "vehicle") meta = `Casco ${item.hull} · Armadura ${item.armor} · Manobrabilidade ${item.maneuverability} · Dano ${item.damage}`;
  if (item.type === "issue" && item.secret) meta = "Marcada como questão secreta";
  if (meta) main.append(makeNode("div", "entry-meta", meta));
  const actions = makeNode("div", "entry-actions");
  if (item.type === "weapon") { const roll = makeNode("button", "icon-button", "🎲"); roll.type = "button"; roll.title = "Rolar ataque"; roll.setAttribute("aria-label", `Rolar com ${item.name}`); roll.dataset.npcRollWeapon = item.id; ac