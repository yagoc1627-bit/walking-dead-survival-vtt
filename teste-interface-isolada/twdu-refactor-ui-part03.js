roup.hidden = Boolean(query) && !q(".inventory-entry:not([hidden])", group);
      });
    };
    inventorySearch.addEventListener("input", filterInventory);
    new MutationObserver(filterInventory).observe(inventoryList, { childList: true, subtree: true });
  }

  // Existing capacity and counters remain authoritative; these are presentation-only warnings.
  const healthControl = q('[name="health.value"]', workspace);
  const stressControl = q('[name="stress.value"]', workspace);
  const healthResource = healthControl?.closest(".resource");
  const stressResource = stressControl?.closest(".resource");
  const capacityLine = q("#encumbrance", workspace)?.closest(".capacity-line");
  const addNotice = (parent, className) => {
    if (!parent) return null;
    let note = q(`.${className}`, parent);
    if (!note) {
      note = document.createElement("small");
      note.className = className;
      note.hidden = true;
      parent.append(note);
    }
    return note;
  };
  const healthNote = addNotice(healthResource, "twdu-risk-health-note");
  const stressNote = addNotice(stressResource, "twdu-risk-stress-note");
  const loadNote = addNotice(capacityLine, "twdu-risk-load-note");

  function updateRiskIndicators() {
    const health = Number(healthControl?.value ?? 3);
    const stress = Number(stressControl?.value ?? 0);
    const healthStatus = healthControl?.selectedOptions?.[0]?.textContent?.trim() || "Saúde reduzida";
    if (healthResource) healthResource.classList.toggle("twdu-risk-health", health < 3);
    if (healthNote) {
      healthNote.hidden = health >= 3;
      const text = `Saúde reduzida: ${healthStatus}.`;
      if (healthNote.textContent !== text) healthNote.textContent = text;
    }
    if (stressResource) stressResource.classList.toggle("twdu-risk-stress", stress > 0);
    if (stressNote) {
      stressNote.hidden = stress <= 0;
      const text = `Estresse ativo: ${stress} dado${stress === 1 ? "" : "s"} de estresse.`;
      if (stressNote.textContent !== text) stressNote.textContent = text;
    }
    const capacityText = q("#encumbrance", workspace)?.textContent || "";
    const usedMatch = capacityText.match(/([\d]+(?:[.,][\d]+)?)\s+de\s+8\b/i);
    const equippedWeight = usedMatch ? Number(usedMatch[1].replace(",", ".")) : 0;
    const atOrAbove = equippedWeight >= 8;
    if (capacityLine) capacityLine.classList.toggle("twdu-risk-load", atOrAbove);
    if (loadNote) {
      loadNote.hidden = !atOrAbove;
      const text = "Capacidade exibida alcançada ou ultrapassada: 8 pontos de peso.";
      if (loadNote.textContent !== text) loadNote.textContent = text;
    }
  }
  ["input", "change"].forEach(type => workspace.addEventListener(type, event => {
    if (["health.value", "stress.value"].includes(event.target?.name)) updateRiskIndicators();
  }));

  // Persistent, non-focus-stealing roll banner mirrors the existing result and dice DOM.
  const banner = document.createElement("aside");
  banner.className = "twdu-roll-banner";
  banner.hidden = true;
  banner.setAttribute("aria-label", "Última rolagem");
  banner.setAttribute("aria-live", "polite");
  banner.innerHTML = `
    <div class="twdu-roll-banner-copy">
      <strong class="twdu-roll-banner-heading">Última rolagem</strong>
      <div class="twdu-roll-banner-result"></div>
      <div class="twdu-roll-banner-dice" aria-label="Dados da rolagem"></div>
      <p class="twdu-roll-banner-force-note">Forçar a rolagem aumenta o estresse em 1.</p>
    </div>
    <div class="twdu-roll-banner-actions">
      <button type="button" class="button" data-twdu-repeat disabled>Repetir</button>
      <button type="button" class="button primary" data-twdu-force disabled>Forçar (+1 estresse)</button>
    </div>`;
  document.body.append(banner);
  const bannerResult = q(".twdu-roll-banner-result", banner);
  const bannerDice = q(".twdu-roll-banner-dice", banner);
  const repeatButton = q("[data-twdu-repeat]", banner);
  const forceButton = q("[data-twdu-force]", banner