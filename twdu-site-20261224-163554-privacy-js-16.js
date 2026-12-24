as de NPC ficam bloqueadas neste perfil. Cópias antigas nos metadados Owlbear podem continuar acessíveis.");
    else setEmbedNotice("Dentro do Owlbear, não foi possível confirmar a função/perfil atual. NPCs permanecem bloqueados.");
    clearNpcMemory(); clearNpcEditorForNonGm(); wantedNpcMode = false; setNpcMode(false, false); syncNpcPortrait(null);
    q("#npcName").value = ""; q("#npcBackground").value = ""; q("#npcDescription").value = "";
    q("#npcSelect").replaceChildren(); q("#npcSkills").replaceChildren(); q("#npcIssues").replaceChildren(); q("#npcInventory").replaceChildren();
    await loadSheet();
    return;
  }
  restoreNpcEditorAfterGmCheck();
  q("#npcModeBtn").hidden = false;
  const sameGmSession = previousRole === "GM" && previousOwner === npcOwnerId;
  if (!sameGmSession) loadNpcBook();
  if (epoch !== roleEpoch) return;
  await loadSheet();
  if (sameGmSession && previousMode && hasGmAccess() && epoch === roleEpoch) setNpcMode(true);
}



// NPC fiches are stored in a separate, versioned namespace so survivor data remains untouched.
const NPC_STORAGE_KEY = "com.toqi.twdu-owlbear/npcs-v1"; // Legacy key; never removed or written again.
const NPC_STORAGE_PREFIX = "com.toqi.twdu-owlbear/npcs-v2/";
const NPC_LOCAL_MAX_CHARS = 3_500_000;
const NPC_LEVELS = { base: 4, trained: 5, expert: 8, master: 10 };
const NPC_SKILLS = [
  ["closeCombat", "Lutar"], ["force", "Forçar"], ["endure", "Suportar"],
  ["mobility", "Mobilidade"], ["rangedCombat", "Atirar"], ["stealth", "Furtividade"],
  ["scout", "Patrulhar"], ["survival", "Sobrevivência"], ["tech", "Tecnologia"],
  ["leadership", "Liderança"], ["manipulation", "Manipulação"], ["medicine", "Medicina"],
];
const NPC_ITEM_TYPES = { weapon: "Arma", armor: "Armadura", gear: "Equipamento", vehicle: "Veículo" };
let npcBook = { version: 1, selectedId: null, npcs: [] };
let npcSaveTimer = null, npcEditing = null, npcMode = false;
let currentRole = "UNKNOWN", roleEpoch = 0, npcOwnerId = null;
const explicitTestMode = () => window.__TWDU_TEST_MODE__ === true && ["GM", "PLAYER"].includes(window.__TWDU_TEST_ROLE__);
function hasGmAccess() { return currentRole === "STANDALONE" ? appEnvironment === "STANDALONE" && isTopLevelWindow() : currentRole === "GM" && Boolean(obr || explicitTestMode()); }
const npcCurrent = () => hasGmAccess() ? npcBook.npcs.find(n => n.id === npcBook.selectedId) || null : null;
function npcStorageKey() { return currentRole === "STANDALONE" ? `${NPC_STORAGE_PREFIX}standalone-v1` : `