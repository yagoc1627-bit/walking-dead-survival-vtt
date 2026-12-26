/* Preview-only target armor layer. Consumes typed combat results; never edits health or calls roll APIs. */
(() => {
  "use strict";
  if (window.__twduCombatArmorTargetInstalled) return;
  window.__twduCombatArmorTargetInstalled = true;
  const STALE = "[data-armor-protection], [data-armor-stale]";
  const PANEL = "[data-armor-protection]";
  let lastSequence = 0, lastDataFingerprint = "", pendingNewResult = false;
  function sequenceOf(id) {
    if (typeof id !== "string") return null;
    const m = id.match(/:(\d+)$/);
    return m ? Number(m[1]) : null;
  }
  function isEligible(d) {
    return !!d && (d.threat === "human" || d.threat === "counter") && d.hit === true && Number.isSafeInteger(d.grossDamage) && d.grossDamage >= 0 && sequenceOf(d.rollId) !== null;
  }
  function applyArmor(rawDamage, dice) {
    const sixes = dice.filter(v => v === 6).length;
    const reduction = Math.min(rawDamage, sixes);
    return { rawDamage, dice: [...dice], sixes, reduction, finalDamage: Math.max(0, rawDamage - reduction) };
  }
  function cryptoD6(count) {
    const out = [], buf = new Uint8Array(64);
    while (out.length < count) {
      crypto.getRandomValues(buf);
      for (const b of buf) { if (b >= 252) continue; out.push((b % 6) + 1); if (out.length === count) break; }
    }
    return out;
  }
  function clearOld() { document.querySelectorAll(STALE).forEach(el => el.remove()); }
  function status(text) {
    clearOld();
    const node = document.querySelector(".twdu-combat-outcome");
    if (!node) return;
    const p = document.createElement("p"); p.dataset.armorStale = ""; p.className = "twdu-armor-stale"; p.setAttribute("role", "status"); p.textContent = text; node.append(p);
  }
  function render(d) {
    clearOld();
    const node = document.querySelector(".twdu-combat-outcome");
    if (!node) return;
    const panel = document.createElement("section"); panel.className = "twdu-armor-target"; panel.dataset.armorProtection = ""; panel.dataset.rollId = d.rollId;
    panel.setAttribute("aria-label", "Proteção do alvo contra dano");
    const heading = document.createElement("strong"); heading.className = "twdu-armor-title"; heading.textContent = "Dano do ALVO humano (não é dano da sua ficha)";
    const note = document.createElement("p"); note.className = "twdu-armor-note"; note.textContent = `Dano bruto do ataque: ${d.grossDamage}. Escolha manualmente o alvo atingido e informe a armadura dele.`;
    const whoLabel = document.createElement("label"); whoLabel.className = "twdu-armor-field"; whoLabel.textContent = "Quem recebe este dano?";
    const who = document.createElement("input"); who.type = "text"; who.maxLength = 70; who.placeholder = "Nome/identificação do alvo"; who.autocomplete = "off"; whoLabel.append(who);
    const armorLabel = document.createElement("label"); armorLabel.className = "twdu-armor-field"; armorLabel.textContent = "Nível de armadura do alvo (0–20 d6)";
    const armor = document.createElement("input"); armor.type = "number"; armor.min = "0"; armor.max = "20"; armor.step = "1"; armor.value = "0"; armor.inputMode = "numeric"; armorLabel.append(armor);
    const button = document.createElement("button"); button.type = "button"; button.className = "twdu-armor-roll"; button.textContent = "Calcular dano final do alvo";
    const result = document.createElement("div"); result.className = "twdu-armor-result"; result.setAttribute("aria-live", "polite");
    const explain = document.createElement("p"); explain.className = "twdu-armor-safety"; explain.textContent = "Resultado apenas informativo: nenhuma saúde ou ficha será alterada. O dano é atribuído manualmente ao alvo acima.";
    panel.append(heading, note, whoLabel, armorLabel, button, result, explain); node.append(panel);
    button.addEventListener("click", () => {
      const target = who.value.trim();
      if (!target) { who.focus(); result.textContent = "Informe quem é o alvo atingido antes de calcular."; return; }
      const level = Number(armor.value);
      if (!Number.isInteger(level) || level < 0 || level > 20) { armor.focus(); result.textContent = "Informe armadura entre 0 e 20."; return; }
      let dice;
      try { dice = level === 0 ? [] : cryptoD6(level); }
      catch (_) { result.textContent = "Fonte segura de dados indisponível; nenhum resultado foi calculado."; return; }
      const r = applyArmor(d.grossDamage, dice);
      who.disabled = armor.disabled = button.disabled = true;
      button.textContent = level === 0 ? "Sem armadura · sem rolagem" : "Proteção calculada";
      const targetLine = document.createElement("strong"); targetLine.textContent = `Alvo: ${target}`;
      const raw = document.createElement("div"); raw.textContent = `Dano bruto: ${r.rawDamage}`;
      const diceLine = document.createElement("div"); diceLine.textContent = level === 0 ? "Armadura 0: nenhum dado rolado." : `Dados de armadura (${level}d6): ${r.dice.join(", ")}`;
      const red = document.createElement("div"); red.textContent = `Resultados 6: ${r.sixes} · redução aplicada: ${r.reduction}`;
      const final = document.createElement("strong"); final.className = "twdu-armor-final"; final.textContent = `DANO FINAL DO ALVO: ${r.finalDamage}`;
      result.replaceChildren(targetLine, raw, diceLine, red, final);
    });
  }
  document.addEventListener("twdu:combat-result", e => {
    const d = e.detail, seq = d && sequenceOf(d.rollId);
    if (!d || seq === null || !Number.isSafeInteger(seq) || seq <= lastSequence) return;
    lastSequence = seq;
    if (isEligible(d)) {
      const fingerprint = JSON.stringify([d.threat, d.hit, d.grossDamage]);
      if (!pendingNewResult && fingerprint === lastDataFingerprint && document.querySelector(PANEL)) return;
      lastDataFingerprint = fingerprint; pendingNewResult = false; render(d);
    } else {
      clearOld(); lastDataFingerprint = ""; pendingNewResult = false;
      if (d.threat === "walker") status("Resultado de caminhantes: a proteção humana não se aplica.");
      else status("Este resultado não registra acerto humano com dano. Proteção anterior invalidada.");
    }
  });
  document.addEventListener("click", e => {
    const force = e.target.closest?.("#pushBtn");
    if (force) {
      if (!force.disabled) { pendingNewResult = true; status("Forçar solicitado: resultado de proteção anterior invalidado. Aguarde o resultado recalculado; armadura não será rerrolada automaticamente."); }
      return;
    }
    const roll = e.target.closest?.("[data-roll-attribute], [data-roll-skill]");
    if (roll && !roll.disabled) { pendingNewResult = true; status("Nova rolagem solicitada: proteção anterior invalidada. Aguarde o resultado atual do ataque."); }
  }, true);
  if (window.__TWDU_COMBAT_TEST__) window.__TWDU_ARMOR_TEST_API__ = { isEligible, applyArmor, sequenceOf };
})();
