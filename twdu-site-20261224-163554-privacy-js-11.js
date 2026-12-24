duce((sum, i) => sum + Number(i.effect || 0), 0);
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
  q("#rollResult").className = "roll-result live"; q("#rollResult").innerHTML = `<strong>${hits} ${hits === 1 ? "sucesso" : "sucessos"}</strong><br>${esc(lastRoll.label)}${panic ? ' <span class="panic">· PÂNICO: não é possível forçar</span>' : ""}`;
  q("#rollDice").innerHTML = lastRoll.dice.map(d => `<span class="die ${d.kind} ${d.value === 6 ? "success" : ""} ${d.kind === "stress" && d.value === 1 ? "bane" : ""} ${d.penalty ? "penalty-die" : ""}" title="${d.kind === "stress" ? "Estresse" : d.kind === "base" ? "Atributo" : d.kind === "skill" ? "Perícia" : "Equipamento"}${d.penalty ? " · penalidade de ferimento" : ""}">${d.value}</span>`).join("");
  q("#pushBtn").disabled = panic || lastRoll.pushed || !lastRoll.dice.some(d => !d.locked);
  q("#pushHint").textContent = panic ? "Pânico impede forçar esta rolagem." : lastRoll.pushed ? "Você já forçou esta rolagem." : "Ao forçar, o estresse sobe em 1. Dados comuns repetem 1–5; dados de estresse repetem 2–5.";
  const history = q("#rollHistory"), key = `${lastRoll.label}|${lastRoll.pushed}|${lastRoll.dice.map(d => d.value).join("")}`;
  if (history.firstChild?.dataset.key !== key) { const entry = document.createElement("div"); entry.className = "history-item"; entry.dataset.key = key; entry.innerHTML = `<span>${esc(lastRoll.label)}${lastRoll.pushed ? " (forçada)" : ""}</span><b>${hits} ${hits === 1 ? "sucesso" : "sucessos"}${panic ? 