/* Camada aditiva da prévia: apenas apresentação, sem alterar tabs/modelo/rolagens. */
(() => {
  const applyUserLayout = () => {
    const workspace = document.querySelector("#survivorWorkspace");
    if (!workspace) return;

    workspace.classList.add("twdu-user-layout");

    /* A aba Perícias duplicava as perícias já presentes nos cartões de atributos. */
    const bottomTabs = document.querySelector("body.twdu-player-ui .twdu-bottom-tabs");
    if (bottomTabs) {
      bottomTabs.classList.add("twdu-user-layout-tabs");
      bottomTabs.querySelector('[data-player-view="skills"]')?.remove();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyUserLayout, { once: true });
  } else {
    applyUserLayout();
  }
})();
