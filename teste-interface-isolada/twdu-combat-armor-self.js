/* Apply received damage only to the active survivor's own health control. No Owlbear writes except existing sheet persistence. */
(() => {
  "use strict";
  const install = () => {
    const workspace = document.querySelector("#survivorWorkspace");
    if (!workspace || workspace.dataset.twduReceivedDamageReady === "true") return;
    const healthControl = () => workspace.querySelector('[name="health.value"]') || document.querySelector("#health");
    const healthResource = () => healthControl()?.closest(".resource") || workspace.querySelector(".resource.health");
    const resource = healthResource();
    if (!resource || !healthControl()) return;
    workspace.dataset.twduReceivedDamageReady = "true";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "twdu-received-damage-open";
    button.textContent = "Receber dano";
    button.setAttribute("aria-haspopup", "dialog");
    // Health is a <label>; keep the action outside it to avoid nested interactive controls.
    resource.after(button);

    const dialog = document.createElement("dialog");
    dialog.className = "twdu-received-damage-dialog";
    dialog.setAttribute("aria-labelledby", "twdu-rd-title");
    dialog.innerHTML = `
      <form method="dialog" class="twdu-rd-card" novalidate>
        <p class="twdu-rd-eyebrow">ESTADO DO SOBREVIVENTE</p>
        <h2 id="twdu-rd-title">Receber dano</h2>
        <p class="twdu-rd-intro">Registre o dano recebido. Cada 6 na armadura absorve 1 ponto.</p>
        <label>Dano bruto recebido <input id="twdu-rd-raw" type="number" min="0" max="99" step="1" inputmode="numeric" value="1" required></label>
        <label>Nível da armadura <input id="twdu-rd-armor" type="number" min="0" max="20" step="1" inputmode="numeric" value="0" required></label>
        <p class="twdu-rd-hint" id="twdu-rd-armor-hint">Informe manualmente a armadura usada neste golpe.</p>
        <button class="twdu-rd-roll" type="button">Rolar proteção</button>
        <section class="twdu-rd-result" aria-live="polite" hidden>
          <h3>Resultado da proteção</h3>
          <p class="twdu-rd-rolls"></p>
          <p class="twdu-rd-math"></p>
          <p class="twdu-rd-health"></p>
          <p class="twdu-rd-rule" hidden></p>
        </section>
        <p class="twdu-rd-error" role="alert" hidden></p>
        <div class="twdu-rd-actions">
          <button class="twdu-rd-cancel" type="button">Cancelar</button>
          <button class="twdu-rd-apply" type="button" disabled>Aplicar dano à minha saúde</button>
        </div>
      </form>`;
    document.body.append(dialog);

    const rawInput = dialog.querySelector("#twdu-rd-raw");
    const armorInput = dialog.querySelector("#twdu-rd-armor");
    const hint = dialog.querySelector("#twdu-rd-armor-hint");
    const rollButton = dialog.querySelector(".twdu-rd-roll");
    const applyButton = dialog.querySelector(".twdu-rd-apply");
    const resultBox = dialog.querySelector(".twdu-rd-result");
    const ruleNotice = dialog.querySelector(".twdu-rd-rule");
    const errorBox = dialog.querySelector(".twdu-rd-error");
    let preview = null;
    let applied = false;
    let applying = false;

    // Only infer a level when the sheet contains exactly one clearly equipped armor item.
    const equippedArmorSuggestion = () => {
      try {
        if (typeof sheet === "undefined" || !sheet || !Array.isArray(sheet.items)) return { kind: "unknown" };
        const worn = sheet.items.filter(item => item?.type === "armor" && item.equipped === true);
        if (worn.length > 1) return { kind: "multiple" };
        if (worn.length === 0) return { kind: "none" };
        const protection = Number(worn[0].protection);
        return Number.isSafeInteger(protection) && protection >= 0 && protection <= 20
          ? { kind: "one", protection }
          : { kind: "manual" };
      } catch (_) { return { kind: "unknown" }; }
    };
    const healthValue = () => {
      const control = healthControl();
      const value = Number(control?.value ?? (typeof sheet !== "undefined" ? sheet?.health?.value : NaN));
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    };
    const secureD6 = () => {
      if (!globalThis.crypto?.getRandomValues) throw new Error("Fonte segura de aleatoriedade indisponível; não foi possível rolar.");
      const words = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / 6) * 6;
      let n;
      do { globalThis.crypto.getRandomValues(words); n = words[0]; } while (n >= limit);
      return (n % 6) + 1;
    };
    const readInt = (input, max) => {
      const text = input.value.trim();
      if (!/^\d+$/.test(text)) return null;
      const n = Number(text);
      return Number.isSafeInteger(n) && n <= max ? n : null;
    };
    const showError = message => { errorBox.textContent = message; errorBox.hidden = false; };
    const reset = () => {
      preview = null; applied = false; applying = false; applyButton.disabled = true;
      rawInput.disabled = false; armorInput.disabled = false; rollButton.disabled = false;
      resultBox.hidden = true; ruleNotice.hidden = true; ruleNotice.textContent = "";
      errorBox.hidden = true; errorBox.textContent = "";
    };
    button.addEventListener("click", () => {
      reset();
      const suggestion = equippedArmorSuggestion();
      if (suggestion.kind === "one") {
        armorInput.value = String(suggestion.protection);
        hint.textContent = `Sugestão pela única armadura equipada: nível ${suggestion.protection}. Confira se é a proteção usada contra este golpe.`;
      } else if (suggestion.kind === "multiple") {
        armorInput.value = "0";
        hint.textContent = "Há várias armaduras marcadas como equipadas. Não vou somar proteções: informe manualmente o nível aplicável a este golpe.";
      } else if (suggestion.kind === "none") {
        armorInput.value = "0";
        hint.textContent = "Nenhuma armadura equipada na ficha: nível sugerido 0. Ajuste manualmente se outra proteção se aplicar.";
      } else {
        armorInput.value = "0";
        hint.textContent = "Nível manual: não foi possível verificar uma única armadura equipada com proteção válida.";
      }
      dialog.showModal();
      rawInput.focus();
    });
    dialog.querySelector(".twdu-rd-cancel").addEventListener("click", () => dialog.close());
    rollButton.addEventListener("click", () => {
      errorBox.hidden = true;
      const raw = readInt(rawInput, 99);
      const armor = readInt(armorInput, 20);
      const before = healthValue();
      if (raw === null || armor === null) { showError("Informe inteiros entre 0–99 para dano e 0–20 para armadura."); return; }
      if (before === null) { showError("Não consegui ler a saúde atual da ficha com segurança."); return; }
      const dice = [];
      try { for (let i = 0; i < armor; i++) dice.push(secureD6()); }
      catch (error) { showError(error.message || "Falha na rolagem segura."); return; }
      const absorbed = dice.filter(value => value === 6).length;
      const finalDamage = Math.max(0, raw - absorbed);
      const after = Math.max(0, before - finalDamage);
      const entersBroken = before > 0 && after === 0 && finalDamage > 0;
      const alreadyBrokenHit = before === 0 && finalDamage > 0;
      preview = { raw, armor, dice, absorbed, finalDamage, before, after, entersBroken, alreadyBrokenHit };
      dialog.querySelector(".twdu-rd-rolls").textContent = armor === 0
        ? "Armadura nível 0: nenhum dado rolado."
        : `Dados (${dice.length}d6): ${dice.join(" · ")} — absorções (6): ${absorbed}.`;
      dialog.querySelector(".twdu-rd-math").textContent = `Dano final: max(0, ${raw} − ${absorbed}) = ${finalDamage}.`;
      dialog.querySelector(".twdu-rd-health").textContent = `Saúde: ${before} antes → ${after} depois.`;
      if (entersBroken) {
        ruleNotice.textContent = "Ao ficar Quebrado: lembre-se de receber +1 Estresse e sofrer um ferimento crítico conforme a regra. Este fluxo não altera Estresse nem cria o ferimento automaticamente.";
        ruleNotice.hidden = false;
      } else if (alreadyBrokenHit) {
        ruleNotice.textContent = "Você já estava Quebrado e sofreu dano efetivo: a regra exige outro ferimento crítico. Este fluxo não cria ferimentos automaticamente.";
        ruleNotice.hidden = false;
      }
      resultBox.hidden = false;
      rawInput.disabled = true; armorInput.disabled = true; rollButton.disabled = true;
      applyButton.disabled = false;
    });
    applyButton.addEventListener("click", async () => {
      if (!preview || applied || applying || applyButton.disabled) return;
      errorBox.hidden = true;
      const control = healthControl();
      const current = healthValue();
      if (!control || current === null || current !== preview.before) {
        showError("A saúde mudou desde a prévia. Cancele e calcule novamente para não sobrescrever outra alteração.");
        applyButton.disabled = true;
        return;
      }
      if (typeof sheet === "undefined" || !sheet?.health || typeof readFormField !== "function" || typeof persist !== "function") {
        showError("A ficha não expõe com segurança seu modelo e salvamento; nenhuma saúde foi alterada.");
        applyButton.disabled = true;
        return;
      }
      applying = true;
      applyButton.disabled = true;
      const setHealthViaExistingEvents = value => {
        control.value = String(value);
        control.dispatchEvent(new Event("input", { bubbles: true }));
        control.dispatchEvent(new Event("change", { bubbles: true }));
      };
      try {
        // Existing document listeners synchronously update sheet.health and debounce persist().
        setHealthViaExistingEvents(preview.after);
        if (Number(sheet.health.value) !== preview.after) throw new Error("O modelo da ficha não confirmou a saúde nova.");
        // Replace the pending debounce with an awaited save so success is not reported prematurely.
        if (typeof saveTimer !== "undefined" && saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
        await persist();
        const saveState = document.querySelector("#saveState")?.textContent?.trim() || "";
        const hasOwlbear = typeof obr !== "undefined" && Boolean(obr);
        const saved = hasOwlbear ? saveState === "Salvo no Owlbear" : saveState === "Salvo neste navegador";
        if (Number(sheet.health.value) !== preview.after || !saved) {
          throw new Error(hasOwlbear
            ? "A ficha não confirmou o salvamento no Owlbear. A saúde será restaurada; confira a conexão antes de tentar novamente."
            : "A ficha não confirmou o salvamento local. A saúde será restaurada; confira o armazenamento.");
        }
        applied = true;
        dialog.querySelector(".twdu-rd-health").textContent = `Dano salvo. Saúde: ${preview.before} antes → ${preview.after} depois.`;
      } catch (error) {
        try {
          setHealthViaExistingEvents(preview.before);
          if (typeof saveTimer !== "undefined" && saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
          await persist();
        } catch (_) { /* keep the original failure visible; persistence rollback could not be confirmed */ }
        showError(error?.message || "Falha ao confirmar a alteração da ficha.");
        applyButton.disabled = true;
      } finally { applying = false; }
    });
    dialog.addEventListener("close", reset);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install, { once: true });
  else install();
})();
