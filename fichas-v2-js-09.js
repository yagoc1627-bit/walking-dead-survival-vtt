stRoll) return;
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
function attachEvents() {
  bindPortraitInput("pcPortraitInput", value => { sheet.portrait = value; scheduleSave(); }, () => true, "pcPortraitImage", "pcPortraitRemove", "pcPortraitEmpty", () => sheet.portrait);
  document.addEventListener("input", e => { const el = e.target; if (el.matches("[name]") && !el.closest("#dialogFields")) { readFormField(el); scheduleSave(); } if (el.matches("#gearDice,#bonusDice")) el.value = clamp(el.value, 0, 12); });
  document.addEventListener("change", e => { if (e.target.matches("[name]") && !e.target.closest("#dialogFields")) { readFormField(e.target); scheduleSave(); } });
  q("#abilities").addEventListener("click", e => {
    const attr = e.target.closest("[data-roll-attribute]"), skill = e.target.closest("[data-roll-skill]");
    if (attr) {