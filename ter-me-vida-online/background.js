import { OBR, KEY, ANIMS, tocar, CANAL } from "./anims.js?v=8";
import { mostrar } from "./efeitos.js?v=8";
// só o mestre reproduz as animações permanentes, para não duplicar
OBR.onReady(() => {
  OBR.broadcast.onMessage(CANAL, (e) => mostrar(e.data).catch(console.error));
  const ocupados = new Set();
  setInterval(async () => {
    try {
      if (!(await OBR.scene.isReady()) || (await OBR.player.getRole()) !== "GM") return;
      for (const item of await OBR.scene.items.getItems((i) => i.metadata[KEY])) {
        const m = item.metadata[KEY];
        if (ocupados.has(item.id) || !ANIMS[m.nome]) continue;
        ocupados.add(item.id);
        (async () => {
          // repete sem intervalo enquanto continuar marcado
          for (let atual = item; atual?.metadata[KEY]; [atual] = await OBR.scene.items.getItems([item.id])) {
            const v = atual.metadata[KEY];
            if (!ANIMS[v.nome]) break;
            await tocar(atual, v.nome, v.graus, v.ms);
          }
        })().catch(console.error).finally(() => ocupados.delete(item.id));
      }
    } catch (e) { console.error(e); }
  }, 250);
});
