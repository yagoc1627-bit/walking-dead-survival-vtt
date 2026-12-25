.replaceChildren();
  q("#npcDialogEyebrow").textContent = "";
  q("#npcDialogTitle").textContent = "Registro de NPC";
  npcEditing = null;
}
async function refreshRoleAccess() {
  const epoch = ++roleEpoch, previousRole = currentRole, previousOwner = npcOwnerId, previousMode = wantedNpcMode || npcMode;
  hideNpcEditorForRoleCheck();
  currentRole = "UNKNOWN"; npcOwnerId = null;
  setNpcMode(false, false); q("#npcModeBtn").hidden = true;
  let nextRole = "UNKNOWN", nextOwner = null;
  try {
    if (obr) {
      nextRole = await obr.player.getRole();
      if (nextRole === "GM") nextOwner = String(obr.player.id || await obr.player.getId() || "");
      if (nextRole === "GM" && !nextOwner) throw new Error("ID do mestre indisponível");
    } else if (explicitTestMode()) {
      nextRole = window.__TWDU_TEST_ROLE__;
      if (nextRole === "GM") nextOwner = "explicit-test-gm";
      if (window.__TWDU_TEST_ROLE_WAIT__) await window.__TWDU_TEST_ROLE_WAIT__;
    }
  } catch (err) { console.warn("Perfil Owlbear não confirmado; NPCs bloqueados", err); nextRole = "UNKNOWN"; nextOwner = null; }
  if (epoch !== roleEpoch) return;
  currentRole = ["GM", "PLAYER"].includes(nextRole) ? nextRole : "UNKNOWN"; npcOwnerId = nextOwner;
  if (!hasGmAccess()) {
    clearNpcMemory(); clearNpcEditorForNonGm(); wantedNpcMode = false; setNpcMode(false, false); syncNpcPortrait(null);
    q("#npcName").value = ""; q("#npcBackground").value = ""; q("#npcDescription").value = "";
    q("#npcSelect").replaceChildren(); q("#npcSkills").replaceChildren(); q("#npcIssues").replaceChildren(); q("#npcInventory").replaceChildren();
    return;
  }
  restoreNpcEditorAfterGmCheck();
  q("#npcModeBtn").hidden = false;
  const sameGmSession = previousRole === "GM" && previousOwner === npcOwnerId;
  if (!sameGmSession) await loadNpcBook();
  if (sameGmSession && previousMode && hasGmAccess()) setNpcMode(true);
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
const NPC_ITEM_TYPES = { weapon: "Arma", armor: "Armadura", gear: "Equipam