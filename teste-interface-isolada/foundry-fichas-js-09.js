00);
  for (const field of ["weight", "bonus", "damage", "protection", "penalty", "effect"]) if (read(field)) item[field] = clamp(read(field).value, field === "bonus" || field === "effect" ? -20 : 0, field === "bonus" || field === "effect" ? 20 : 999);
  for (const field of ["equipped", "treated"]) if (read(field)) item[field] = read(field).checked;
  q("#editorDialog").close(); editing = null; renderLists(); scheduleSave();
}
function activateTab(name) { qa(".tab-button").forEach(b => { const active = b.dataset.tab === name; b.classList.toggle("active", active); b.setAttribute("aria-selected", String(active)); }); qa(".tab-pane").forEach(p => { const active = p.dataset.pane === name; p.hidden = !active; p.classList.toggle("active", active); }); }
function randomDie() { return 1 + Math.floor(Math.random() * 6); }
function rollDice(label, attrCount, skillCount) {
  if (clamp(sheet.health.value, 0, 3) === 0) { q("#rollResult").className = "roll-result live"; q("#rollResult").textContent = "Você está Quebrado e não pode fazer testes."; q("#rollDice").innerHTML = ""; q("#pushBtn").disabled = true; lastRoll = null; return; }
  const gearCount = clamp(q("#gearDice").value, 0, 12), situational = clamp(q("#bonusDice").value, 0, 12), stressCount = clamp(sheet.stress.value, 0, 10);
  // The original sums critical-injury effects and subtracts that value from the ordinary dice pool.
  const injuryModifier = sheet.items.filter(i => i.type === "injury" && !i.treated).reduce((sum, i) => sum + Number(i.effect || 0), 0);
  const ordinaryCount = Math.max(1, attrCount + skillCount + gearCount + situational - injuryModifier);
  const ordinaryKinds = [
    ...Array.from({ length: attrCount }, () => "base"),
    ...Array.from({ length: skillCount }, () => "skill"),
    ...Array.from({ length: gearCount + situational }, () => "gear"),
  ];
  while (ordinaryKinds.length < ordinaryCount) ordinaryKinds.push("skill");
  ordinaryKinds.length = ordinaryCount;
  const dice = ordinaryKinds.map(kind => ({ kind, value: randomDie(), locked: false }));
  for (let i = 0; i < stressCount; i++) { const value = randomDie(); dice.push({ kind: "stress", value, locked: value === 1 || value === 6 }); }
  dice.forEach(d => { if (d.kind !== "stress") d.locked = d.value === 6; });
  lastRoll = { label, dice, pushed: false }; renderRoll();
}
function successCount() { return lastRoll?.dice.filter(d => d.value === 6).length || 0; }
function renderRoll() {
  if (!lastRoll) return;
  const hits = successCount(), panic = lastRoll.dice.some(d => d.kind === "stress" && d.value === 1);
  q("#rollResult").className = "roll-result live"; q("#rollResult").innerHTML = `<strong>${hits} ${hits === 1 ? "sucesso" 