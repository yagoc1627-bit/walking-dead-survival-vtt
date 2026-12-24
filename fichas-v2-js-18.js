p(el => [el.name, el.type === "checkbox" ? el.checked : el.value]));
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
  const url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = "npcs-twdu-backup.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importNpcBackup(file) {
  if (!hasGmAccess() || !file) return;
  try {
    if (file.size > 2_000_000) throw new Error("Arquivo grande demais");
    const parsed = JSON.parse(await file.text());
    if (!hasGmAccess()) return;
    if (parsed?.format !== "twdu-owlbear-npcs" && !Array.isArray(parsed?.npcs)) throw new Error("Formato de backup de NPCs inválido");
    if (!confirm("Substituir a coleção atual de NPCs por este backup? A ficha de sobrevivente será preservada.")) return;
    npcBook = normalizeNpcBook(parsed); renderNpcBook(); scheduleNpcSave();
  } catch (err) { console.warn("Importação de NPCs recusada", err); alert("Não consegui ler esse backup de NPCs. Escolha um JSON válido exportado pela extensão."); }
  finally { q("#npcFileInput").value = ""; }
}
function attachNpcEvents() {
  bindPortraitInput("npcPortraitInput", value => { const npc = npcCurrent(); if (npc && hasGmAccess()) { npc.portrait = value; scheduleNpcSave(); } }, hasGmAccess, "npcPortraitImage", "npcPortraitRemove", "npcPortraitEmpty", (