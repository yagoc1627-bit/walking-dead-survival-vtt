ocument.querySelector("#survivorModeBtn")?.addEventListener("click", () => setTimeout(() => showMode(false), 0));

  fullscreen.addEventListener("click", async () => {
    try {
      if (!obr?.modal?.open) throw new Error("Owlbear modal API indisponível");
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; await persist(); }
      const url = new URL(window.location.href);
      url.hash = "";
      url.searchParams.set("ficha", "tela-cheia");
      await obr.modal.open({ id: "twdu-player-sheet-fullscreen", url: url.toString(), fullScreen: true });
    } catch (error) {
      console.warn("Não foi possível abrir a ficha em tela cheia", error);
      const notice = document.querySelector("#embedNotice");
      if (notice) { notice.hidden = false; notice.textContent = "Tela cheia disponível quando esta ficha for aberta dentro do Owlbear Rodeo."; }
    }
  });
}
setupPlayerPresentation();
