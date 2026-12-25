ckup.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  bindPortraitInput("npcPortraitInput", value => { const npc = npcCurrent(); if (npc && hasGmAccess()) { npc.portrait = value; scheduleNpcSave(); } }, hasGmAccess, "npcPortraitImage", "npcPortraitRemove", "npcPortraitEmpty", () => npcCurrent()?.portrait || "");
  q("#survivorModeBtn").addEventListener("click", () => setNpcMode(false));
  q("#npcModeBtn").addEventListener("click", () => setNpcMode(true));
  q("#newNpcBtn").addEventListener("click", createNpc);
  q("#deleteNpcBtn").addEventListener("click", () => { if (!hasGmAccess()) return; const npc = npcCurrent(); if (!npc || !confirm(`Excluir a ficha de “${npc.name || "NPC sem nome"}”?`)) return; npcBook.npcs = npcBook.npcs.filter(n => n.id !== npc.id); npcBook.selectedId = npcBook.npcs[0]?.id || null; renderNpcBook(); scheduleNpcSave(); });
  q("#npcSelect").addEventListener("change", e => { if (!hasGmAccess()) return; npcBook.selectedId = e.target.value || null; renderNpcBook(); scheduleNpcSave(); });
  for (const [id, field] of [["npcName", "name"], ["npcBackground", "background"], ["npcDescription", "description"], ["npcHealth", "health"]]) {
    const el = q(`#${id}`); el.addEventListener("input", () => saveNpcField(field, el.value)); el.addEventListener("change", () => saveNpcField(field, el.value));
  }
  q("#npcSkills").addEventListener("change", e => { if (e.target.matches("[data-npc-skill]")) saveNpcField(`skill:${e.target.dataset.npcSkill}`, e.target.value); });
  q("#npcBonus").addEventListener("input", e => { e.target.value = clamp(e.target.value, -12, 12); });
  q("#npcSkills").addEventListener("click", e => { const btn = e.target.closest("[data-npc-roll-skill]"); if (btn) rollNpc(btn.dataset.npcRollSkill); });
  q("#npcIssues").addEventListener("click", handleNpcEntryClick); q("#npcInventory").addEventListen