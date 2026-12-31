import { OBR, ESTADO } from "./anims.js?v=11";
import { buildCurve } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { PASSOS } from "./passos.js?v=11";
export const ROTA = "ter-me-vida-online/rota", OPCOES = "ter-me-vida-online/opcoes", FERRAMENTA = "ter-me-vida-online/trajeto";
const P = "/ter-me-vida-online", espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

export function criarFerramenta(canal) {
  let token = null, pts = [], linha = null;
  const limpar = async () => { if (linha) await OBR.scene.local.deleteItems([linha]); token = linha = null; pts = []; };
  const desenhar = async () => {
    if (linha) await OBR.scene.local.deleteItems([linha]);
    linha = null;
    if (pts.length < 2) return;
    const c = buildCurve().points(pts).tension(0).closed(false).fillOpacity(0).strokeColor("#ffd23f").strokeWidth(8).strokeDash([20,14]).disableHit(true).build();
    linha = c.id; await OBR.scene.local.addItems([c]);
  };
  const terminar = async () => {
    if (!token || pts.length < 2) return OBR.notification.show("Toque no token e depois em pelo menos um ponto.");
    const o = (await OBR.player.getMetadata())[OPCOES] || { estilo: "Andar", fim: "parar", vel: 2, lado: "", pausa: 0 };
    await OBR.scene.items.updateItems([token], (d) => { d[0].metadata = { [ROTA]: { ...o, pts, i: 1, passo: 1 } }; });
    await limpar(); await OBR.notification.show("Trajetória iniciada.");
  };
  OBR.tool.create({ id: FERRAMENTA, icons: [{ icon: P+"/icon.svg", label: "Trajetória" }] });
  OBR.tool.createMode({
    id: FERRAMENTA+"/modo",
    icons: [{ icon: P+"/icon.svg", label: "Marcar pontos (dois toques no fim)", filter: { activeTools: [FERRAMENTA] } }],
    onToolClick: async (_, e) => {
      if (!token) {
        if (e.target?.type !== "IMAGE") return void OBR.notification.show("Toque primeiro no token que vai andar.");
        token = e.target.id; pts = [e.target.position];
      } else {
        const u = pts[pts.length-1], q = e.pointerPosition;
        if (Math.hypot(q.x-u.x, q.y-u.y) > 20) pts.push(q);
      }
      await desenhar();
    },
    onToolDoubleClick: () => void terminar(),
    onDeactivate: () => void limpar(),
  });
}

// percorre um trecho da trajetória; só o mestre executa
export async function seguir(item, v, canal) {
  const dpi = await OBR.scene.grid.getDpi(), de = item.position, para = v.pts[v.i];
  const dx = para.x-de.x, dy = para.y-de.y, dur = Math.min(25000, Math.max(200, Math.hypot(dx,dy)/dpi/v.vel*1000));
  const passo = PASSOS[v.estilo] || PASSOS.Andar;
  const sx = v.lado === "espelhar" && Math.abs(dx) > 5 ? Math.abs(item.scale.x)*Math.sign(dx) : item.scale.x;
  const som = /galope|trote/.test(v.estilo) ? "galope" : v.estilo === "Carroça" ? "carroca" : null;
  let batida = 0;
  const base = v.lado === "girar" ? Math.atan2(dy,dx)*180/Math.PI + 90 : item.rotation;
  const [atualizar, parar] = await OBR.interaction.startItemInteraction(item);
  const inicio = performance.now();
  let poeira = 0;
  try {
    let ultimo = de;
    for (let p = 0; p < 1 && !ESTADO.pausa; ) {
      const agora = performance.now()-inicio; p = Math.min(1, agora/dur);
      const [alto, giro, ex, ey] = passo(agora/1000);
      const x = de.x+dx*p, y = de.y+dy*p;
      ultimo = { x, y };
      await atualizar((d) => {
        d.position = { x, y: y - alto*dpi }; d.rotation = base + giro;
        d.scale = { x: sx*ex, y: item.scale.y*ey };
      });
      if (/galope|Carroça|Correr/.test(v.estilo) && agora > poeira) {
        poeira = agora + 380;
        OBR.broadcast.sendMessage(canal, { tipo: 2, ang: 0, ms: 650, lado: dpi*1.6, x, y }, { destination: "ALL" });
      }
      if (som && agora > batida) {
        batida = agora + 480;
        OBR.broadcast.sendMessage(canal, { som }, { destination: "ALL" });
      }
      await espera(20);
    }
    if (ESTADO.pausa) { // congela onde está e mantém o destino
      await OBR.scene.items.updateItems([item.id], (d) => { d[0].position = ultimo; d[0].rotation = base; d[0].scale = { x: sx, y: item.scale.y }; });
      return;
    }
    let i = v.i + v.passo, sentido = v.passo, fim = false;
    if (i >= v.pts.length || i < 0) {
      if (v.fim === "voltar") { sentido = -v.passo; i = v.i + sentido; }
      else if (v.fim === "circular") i = 0;
      else fim = true;
    }
    // se o usuário mandou parar durante o trecho, não grava nada
    const atual = (await OBR.scene.items.getItems([item.id]))[0];
    if (atual?.metadata[ROTA]) await OBR.scene.items.updateItems([item.id], (d) => {
      d[0].position = para; d[0].rotation = base; d[0].scale = { x: sx, y: item.scale.y };
      if (fim) delete d[0].metadata[ROTA]; else d[0].metadata[ROTA] = { ...v, i, passo: sentido };
    });
  } finally { parar(); }
  if (v.pausa) await espera(v.pausa*1000);
}
