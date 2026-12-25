/* Supplemental player presentation layer; the original sheet model and persistence stay untouched. */
function setupPlayerPresentation() {
  if (!document.querySelector("#survivorWorkspace") || document.querySelector(".twdu-bottom-tabs")) return;
  document.body.classList.add("twdu-player-ui", "twdu-view-character");

  const brandTitle = document.querySelector(".brand h1");
  if (brandTitle) brandTitle.textContent = "Registro de sobrevivente";
  const brandSmall = document.querySelector(".brand small");
  if (brandSmall) brandSmall.textContent = "MODO SOBREVIVENTE · TWDU";

  const nav = document.createElement("nav");
  nav.className = "twdu-bottom-tabs";
  nav.setAttribute("aria-label", "Seções da ficha do jogador");
  nav.setAttribute("role", "tablist");
  const views = [
    ["character", "♙", "Personagem"],
    ["skills", "⌁", "Perícias"],
    ["equipment", "▣", "Habilidades / equipamento"],
  ];
  nav.innerHTML = views.map(([key, icon, label], index) => `<button type="button" role="tab" data-player-view="${key}" aria-selected="${index === 0}" aria-label="${label}"><span class="tab-icon" aria-hidden="true">${icon}</span><span>${label}</span></button>`).join("");
  document.body.append(nav);

  const fullscreen = document.createElement("button");
  fullscreen.type = "button";
  fullscreen.id = "openFullScreenBtn";
  fullscreen.className = "button ghost twdu-open-fullscreen";
  fullscreen.textContent = "Criar / abrir ficha";
  fullscreen.setAttribute("aria-label", "Criar ou abrir ficha em tela cheia");
  if (new URLSearchParams(location.search).get('ficha') === 'tela-cheia') fullscreen.hidden = true;
  const tools = document.querySelector(".topbar .tools");
  if (tools) tools.insertBefore(fullscreen, tools.firstChild);

  const nameInput = document.querySelector('#survivorWorkspace [name="name"]');
  const title = document.querySelector(".identity-copy h2");
  if (nameInput && title) {
    const updateName = () => { title.textContent = nameInput.value.trim() || "Quem ainda está de pé?"; };
    nameInput.addEventListener("input", updateName);
    updateName();
  }

  /* Reuse the existing TWDU name input and model fields; only their presentation changes. */
  const workspace = document.querySelector("#survivorWorkspace");
  const identity = workspace?.querySelector(".identity");
  const identityFields = identity?.querySelector(".identity-fields");
  const nameField = identityFields?.querySelector('[name="name"]')?.closest("label");
  const identityCopy = identity?.querySelector(".identity-copy");
  if (nameField && identityCopy) {
    nameField.classList.add("twdu-name-field");
    nameField.querySelector("input")?.setAttribute("aria-label", "Nome do personagem");
    const description = identityCopy.querySelector("p");
    identityCopy.insertBefore(nameField, description || null);
  }
  identity?.querySelector(".identity-title")?.classList.add("twdu-identity-row");
  identityFields?.classList.add("twdu-identity-details");
  const attributesHeading = document.querySelector(".ability-panel .section-head");
  const attributesEyebrow = attributesHeading?.querySelector(".eyebrow");
  const attributesTitle = attributesHeading?.querySelector("h2");
  if (attributesEyebrow) attributesEyebrow.textContent = "THE WALKING DEAD UNIVERSE";
  if (attributesTitle) attributesTitle.textContent = "ATRIBUTOS";
  const abilities = workspace?.querySelector("#abilities");
  const decorateAttributes = () => {
    abilities?.querySelectorAll(".attribute-card .score").forEach(score => {
      const input = score.querySelector('input[name^="attributes."]');
      if (!input || score.querySelector(".twdu-attr-stepper")) return;
      const key = input.name.split(".")[1];
      const stepper = document.createElement("span");
      stepper.className = "twdu-attr-stepper";
      stepper.innerHTML = `<button type="button" data-step="${input.name}" data-delta="-1" aria-label="Diminuir ${key}">−</button><button type="button" data-step="${input.name}" data-