function rollDice(label, attrCount, skillCount) {
  if (clamp(sheet.health.value, 0, 3) === 0) { q("#rollResult").className = "roll-result live"; q("#rollResult").textContent = "Você está Quebrado e não pode fazer testes."; q("#rollDice").innerHTML = ""; q("#pushBtn").disabled = true; lastRoll = null; return; }
  const gearCount = clamp(q("#gearDice").value, 0, 12), situational = clamp(q("#bonusDice").value, 0, 12), stressCount = clamp(sheet.stress.value, 0, 10);
  const injuryPenalty = sheet.items.filter(i => i.type === "injury" && !i.treated).reduce((sum, i) => sum + Math.abs(Number(i.effect || 0)), 0), dice = [];
  for (let i = 0; i < attrCount; i++) dice.push({ kind: "base", value: randomDie(), locked: false });
  for (let i = 0; i < skillCount; i++) dice.push({ kind: "skill", value: randomDie(), locked: false });
  for (let i = 0; i < gearCount + situational; i++) dice.push({ kind: "gear", value: randomDie(), locked: false });
  for (let i = 0; i < stressCount; i++) dice.push({ kind: "stress", value: randomDie(), locked: true });
  for (let i = 0; i < injuryPenalty; i++) { const d = [...dice].reverse().find(x => x.kind !== "stress" && !x.penalty); if (!d) break; d.penalty = true; d.locked = true; }
  dice.forEach(d => { if (!d.penalty && d.kind !== "stress") d.locked = d.value === 6; });
  lastRoll = { label, dice, pushed: false }; renderRoll();
}
function successCount() { return lastRoll?.dice.filter(d => d.value === 6).length || 0; }
function renderRoll() {
  if (!lastRoll) return;
  const hits = successCount(), panic = lastRoll.dice.some(d => d.kind === "stress" && d.value === 1);
  q("#rollResult").className = "roll-result live"; q("#rollResult").innerHTML = `<strong>${hits} ${hits === 1 ? "sucesso" : "sucessos"}</strong><br>${esc(lastRoll.label)}${panic ? ' <span class="panic">· PÂNICO: não é possível forçar</span>' : ""}`;
  q("#rollDice").innerHTML = lastRoll.dice.map(d => `<span class="die ${d.kind} ${d.value === 6 ? "success" : ""} ${d.kind === "stress" && d.value === 1 ? "bane" : ""} ${d.penalty ? "penalty-die" : ""}" title="${d.kind === "stress" ? "Estresse" : d.kind === "base" ? "Atributo" : d.kind === "skill" ? "Perícia" : "Equipamento"}${d.penalty ? " · penalidade de ferimento" : ""}">${d.value}</span>`).join("");
  q("#pushBtn").disabled = panic || lastRoll.pushed || !lastRoll.dice.some(d => !d.locked);
  q("#pushHint").textContent = panic ? "Pânico impede forçar esta rolagem." : lastRoll.pushed ? "Você já forçou esta rolagem." : "Ao forçar, o estresse sobe em 1. Todos os dados ds podem repetir 1–5; 6 fica travado.";
  const history = q("#rollHistory"), key = `${lastRoll.label}|${lastRoll.pushed}|${lastRoll.dice.map(d => d.value).join("")}`;
  if (history.firstChild?.dataset.key !== key) { const entry = document.createElement("div"); entry.className = "history-item"; entry.dataset.key = key; entry.innerHTML = `<span>${esc(lastRoll.label)}${lastRoll.pushed ? " (forçada)" : ""}</span><b>${hits} ${hits === 1 ? "sucesso" : "sucessos"}${panic ? " · pânico?" : ""}</b>`; history.prepend(entry); while (history.children.length > 8) history.lastChild.remove(); }
}
function doForce() {
  if (!lastRoll || lastRoll.pushed || lastRoll.dice.some(d => d.kind === "stress" && d.value === 1)) return;
  const rerolls = lastRoll.dice.filter(d => !d.locked); lastRoll.pushed = true;
  sheet.stress.value = Math.min(10, clamp(sheet.stress.value, 0, 10) + 1); const input = q('[name="stress.value"]'); if (input) input.value = sheet.stress.value;
  rerolls.forEach(d => { d.value = randomDie(); d.locked = d.value === 6; });
  lastRoll.dice.push({ kind: "stress", value: randomDie(), locked: true }); scheduleSave(); renderRoll();
}
