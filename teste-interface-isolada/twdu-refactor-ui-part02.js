log = q("#editorDialog");
    if (dialog) qa("input,select,textarea,button", dialog).forEach(el => setControlLock(el, lock));
    toggle.hidden = isNpcMode();
    document.body.classList.toggle("twdu-edit-mode", editing);
    document.body.classList.toggle("twdu-game-mode", !editing);
    gameButton.setAttribute("aria-pressed", String(!editing));
    editButton.setAttribute("aria-pressed", String(editing));
  }

  function chooseMode(nextEditing) {
    editing = Boolean(nextEditing);
    if (!editing && !isNpcMode()) {
      const dialog = q("#editorDialog");
      if (dialog?.open) dialog.close(); // Drop an unfinished modal edit; never auto-save it.
    }
    explanation.textContent = editing
      ? "Modo Edição: alterações de identidade, atributos, itens e dados da ficha estão liberadas."
      : "Modo Jogo: identidade, atributos e registros protegidos; saúde, estresse, experiência e rolagens continuam disponíveis.";
    applyLocks();
  }
  toggle.addEventListener("click", event => {
    const button = event.target.closest("[data-twdu-mode]");
    if (button) chooseMode(button.dataset.twduMode === "edit");
  });
  chooseMode(false);

  // Keep edits blocked even for delegated handlers or controls created by a later render.
  function isProtectedTarget(target) {
    if (!(target instanceof Element)) return false;
    if (target.closest(".twdu-game-mode-toggle")) return false;
    const step = target.closest('[data-step]');
    if (step && !['health.value', 'stress.value', 'experience.value'].includes(step.dataset.step)) return true;
    return Boolean(target.closest(lockSelector) || target.closest(".portrait-picker") || target.closest("#dialogFields"));
  }
  document.addEventListener("click", event => {
    if (editing || isNpcMode() || !isProtectedTarget(event.target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    explanation.textContent = "Bloqueado no Modo Jogo. Ative Editar ficha para alterar esse registro.";
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      if (!editing) explanation.textContent = "Modo Jogo: identidade, atributos e registros protegidos; saúde, estresse, experiência e rolagens continuam disponíveis.";
    }, 2800);
  }, true);

  // Track the existing roll source only; repeating reuses that control and its original handler.
  document.addEventListener("click", event => {
    if (isNpcMode() || !(event.target instanceof Element)) return;
    const attr = event.target.closest("[data-roll-attribute]");
    const skill = event.target.closest("[data-roll-skill]");
    if (!attr && !skill) return;
    lastRollAction = attr
      ? { type: "attribute", key: attr.dataset.rollAttribute }
      : { type: "skill", key: skill.dataset.rollSkill };
    queueMicrotask(syncRollBanner);
  }, true);

  // A live search only hides rendered cards; it does not edit, sort, or serialize items.
  const inventoryPanel = q(".inventory-panel", workspace);
  const inventoryList = q("#inventoryList", workspace);
  let inventorySearch = null;
  if (inventoryPanel && inventoryList) {
    inventorySearch = document.createElement("input");
    inventorySearch.type = "search";
    inventorySearch.className = "twdu-inventory-search";
    inventorySearch.placeholder = "Buscar no inventário…";
    inventorySearch.setAttribute("aria-label", "Buscar itens do inventário");
    const head = q(".section-head", inventoryPanel);
    const addButton = q("[data-add]", head || inventoryPanel);
    if (head) head.insertBefore(inventorySearch, addButton || null);
    const fold = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
    const filterInventory = () => {
      const query = fold(inventorySearch.value);
      qa(".inventory-entry", inventoryList).forEach(card => {
        card.hidden = Boolean(query) && !fold(card.textContent).includes(query);
      });
      qa(".inventory-group", inventoryList).forEach(group => {
        g