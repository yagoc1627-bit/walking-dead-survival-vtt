import { OBR, KEY, CANAL, ESTADO, PAUSA, tocar } from "./anims.js?v=11";
import { ROTA, criarFerramenta, seguir } from "./rota.js?v=11";
import { mostrar } from "./efeitos.js?v=11";
const VIDA = "ter-me-vida-online/vida", P = "/ter-me-vida-online";
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ler = async (id) => (await OBR.scene.items.getItems([id]))[0];
const ida = new Map();

async function andar(item, v) {
  const dpi = await OBR.scene.grid.getDpi();
  if (v.modo === "parado") {
    await espera(Math.random()*3000);
    const atual = await ler(item.id);
    if (atual?.metadata[VIDA]) await tocar(atual, [["Respirar","Balançar","Flutuar"][Math.random()*2|0]], 0, 2600);
    return;
  }
  let x, y;
  if (v.modo === "patrulha") {
    const vai = !ida.get(item.id); ida.set(item.id, vai);
    const a = v.graus*Math.PI/180, d = vai ? v.raio*dpi : 0;
    x = v.cx + Math.cos(a)*d; y = v.cy + Math.sin(a)*d;
  } else {
    const a = Math.random()*2*Math.PI, d = Math.sqrt(Math.random())*v.raio*dpi;
    x = v.cx + Math.cos(a)*d; y = v.cy + Math.sin(a)*d;
  }
  const de = item.position, dur = Math.min(12000, Math.max(800, Math.hypot(x-de.x, y-de.y)/dpi*900));
  const [atualizar, parar] = await OBR.interaction.startItemInteraction(item);
  const inicio = performance.now();
  try {
    for (let p = 0; p < 1 && !ESTADO.pausa; ) {
      p = Math.min(1, (performance.now()-inicio)/dur);
      const passo = p < 1 ? Math.sin((performance.now()-inicio)/110) : 0;
      await atualizar((d) => {
        d.position = { x: de.x+(x-de.x)*p, y: de.y+(y-de.y)*p - Math.abs(passo)*dpi*.07 };
        d.rotation = item.rotation + passo*5;
      });
      await espera(40);
      if (dur > 25000) break;
    }
    const fim = ESTADO.pausa ? (await ler(item.id))?.position : { x, y };
    if (!ESTADO.pausa && (await ler(item.id))?.metadata[VIDA]) await OBR.scene.items.updateItems([item.id], (d) => { d[0].position = fim; });
  } finally { parar(); }
  await espera(500 + Math.random()*3500);
}

OBR.onReady(() => {
  criarFerramenta(CANAL);
  OBR.broadcast.onMessage(CANAL, (e) => { if (e.data.tipo !== undefined) mostrar(e.data).catch(console.error); });
  OBR.contextMenu.create({
    id: "ter-me-vida-online/roda",
    icons: [{ icon: P+"/icon.svg", label: "Roda de animação", filter: { every: [{ key: "type", value: "IMAGE" }] } }],
    embed: { url: P+"/index.html?v=11", height: 420 },
  });
  const vigiar = () => OBR.scene.onMetadataChange((m) => (ESTADO.pausa = !!m[PAUSA]));
  vigiar();
  const ocupados = new Set();
  setInterval(async () => {
    try {
      if (!(await OBR.scene.isReady()) || (await OBR.player.getRole()) !== "GM") return;
      ESTADO.pausa = !!(await OBR.scene.getMetadata())[PAUSA];
      if (ESTADO.pausa) return;
      for (const item of await OBR.scene.items.getItems((i) => i.metadata[KEY] || i.metadata[VIDA] || i.metadata[ROTA])) {
        if (ocupados.has(item.id)) continue;
        ocupados.add(item.id);
        const v = item.metadata[VIDA], m = item.metadata[KEY], t = item.metadata[ROTA];
        (t ? seguir(item, t, CANAL) : v ? andar(item, v) : tocar(item, m.nomes || [m.nome], m.graus, m.ms))
          .catch(console.error).finally(() => ocupados.delete(item.id));
      }
    } catch (e) { console.error(e); }
  }, 100);
});
