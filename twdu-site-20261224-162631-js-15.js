Environment === "EMBEDDED") {
      nextRole = await obr.player.getRole();
      if (["GM", "PLAYER"].includes(nextRole)) nextOwner = String(obr.player.id || await obr.player.getId() || "");
      if (nextRole === "GM" && !nextOwner) throw new Error("ID do mestre indisponível");
    } else if (explicitTestMode()) {
      nextRole = window.__TWDU_TEST_ROLE__;
      if (nextRole === "GM") nextOwner = "explicit-test-gm";
      if (nextRole === "PLAYER") nextOwner = "explicit-test-player";
      if (window.__TWDU_TEST_ROLE_WAIT__) await window.__TWDU_TEST_ROLE_WAIT__;
    }
  } catch (err) { console.warn("Perfil Owlbear não confirmado; NPCs bloqueados", err); nextRole = "UNKNOWN"; nextOwner = null; }
  if (epoch !== roleEpoch) return;
  currentRole = ["GM", "PLAYER"].includes(nextRole) ? nextRole : "UNKNOWN"; npcOwnerId = nextOwner;
  if (!hasGmAccess()) {
    if (currentRole === "PLAYER" && !nextOwner) setEmbedNotice("Perfil Owlbear de jogador reconhecido, mas ID ausente: a ficha não será carregada nem salva em armazenamento local compartilhado; NPCs seguem bloqueados.");
    else if (currentRole === "PLAYER") setEmbedNotice("Owlbear conectado como jogador. Fichas de NPC ficam bloqueadas neste perfil. Cópias antigas nos metadados Owlbear podem continuar acessíveis.");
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
  ["closeCombat", "Lutar"], ["force", "Forçar"], ["endure",