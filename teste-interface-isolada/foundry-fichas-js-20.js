    weapon: () => { addNum("Bônus", "bonus", -20, 20); addNum("Dano", "damage", 0, 99); addNum("Peso", "weight", 0, 999); root.append(npcDialogField("Perícia da arma", "skill", base.skill, "select", { choices: NPC_SKILLS })); },
      armor: () => { addNum("Proteção", "protection", 0, 99); addNum("Penalidade de agilidade", "agility", 0, 99); },
      gear: () => { addNum("Peso", "weight", 0, 999); addNum("Bônus", "bonus", -20, 20); },
      vehicle: () => { addNum("Casco", "hull", 0, 99); addNum("Armadura", "armor", 0, 99); addNum("Manobrabilidade", "maneuverability", -20, 20); addNum("Dano", "damage", 0, 99); },
    };
    typeFields[base.type]?.();
    root.querySelector('[name="type"]')?.addEventListener("change", () => {
      const fields = Object.fromEntries([...root.querySelectorAll("input,select,textarea")].map(el => [el.name, el.type === "checkbox" ? el.checked : el.value]));
      openNpcEntryEditor(group, fields.type, id, fields);
    });
  }
  q("#npcEditorDialog").showModal();
}
function saveNpcEntry() {
  if (!hasGmAccess() || !npcEditing) return;
  const root = q("#npcDialogFields"), read = name => root.querySelector(`[name="${name}"]`);
  const name = npcCleanText(read("name")?.value.trim(), 100); if (!name) { read("name")?.focus(); return; }
  const group = npcEditing.group, type = group === "issue" ? "issue" : read("type")?.value || npcEditing.type;
  const npc = npcCurrent(); if (!npc) return;
  const list = group === "issue" ? npc.issues : npc.inventory;
  let item = npcEditing.id ? list.find(x => x.id === npcEditing.id) : null;
  if (!item) { if (list.length >= 100) { alert("Este registro chegou ao limite de 100 itens."); return; } item = { id: npcId(), type }; list.push(item); }
  item.type = type; item.name = name; item.description = npcCleanText(read("description")?.value, 2000);
  if (read("secret")) item.secret = read("secret").checked;
  for (const key of ["bonus", "damage", "weight", "protection", "agility", "hull", "armor", "maneuverability"]) if (read(key)) item[key] = clamp(read(key).value, key === "bonus" || key === "maneuverability" ? -20 : 0, key === "bonus" || key === "maneuverability" ? 20 : 999);
  if (read("skill")) item.skill = read("skill").value;
  q("#npcEditorDialog").close(); npcEditing = null; renderNpcEntries(npc); renderNpcBook(); scheduleNpcSave();
}
function exportNpcBackup() {
  if (!hasGmAccess()) return;
  const blob = new Blob([JSON.stringify({ format: "twdu-owlbear-npcs", version: 1, selectedId: npcBook.selectedId, npcs: npcBook.npcs }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = "npcs-twdu-ba