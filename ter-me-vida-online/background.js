import { OBR, KEY, ANIMS, tocar } from "./anims.js?v=4";
// só o mestre reproduz as animações permanentes, para não duplicar
OBR.onReady(() => {
  const ocupados = new Set();
  setInterval(async () => {
    try {
      if (!(await OBR.scene.isReady()) || (await OBR.player.getRole()) !== "GM") return;
      for (const item of await OBR.scene.items.getItems((i) => i.metadata[KEY])) {
        const m = item.metadata[KEY];
        if (ocupados.has(item.id) || !ANIMS[m.nome]) continue;
        ocupados.add(item.id);
        tocar(item, m.nome, m.graus, m.ms).finally(() => ocupados.delete(item.id));
      }
    } catch (e) { console.error(e); }
  }, 250);
});
