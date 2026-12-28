import { OBR, KEY, CORES, ESTILOS } from "./dados.js";
const $ = (id) => document.getElementById(id);
const avisar = (t) => ($("aviso").textContent = t);

async function selecionados() {
  const ids = await OBR.player.getSelection();
  if (!ids?.length) { avisar("Selecione um token no mapa primeiro."); return []; }
  return OBR.scene.items.getItems(ids);
}

async function borda(valor) {
  const itens = await selecionados();
  if (!itens.length) return;
  await OBR.scene.items.updateItems(itens, (d) => {
    for (const i of d) { if (valor) i.metadata[KEY] = valor; else delete i.metadata[KEY]; }
  });
  avisar(valor ? "Borda aplicada." : "Borda removida.");
}

ESTILOS.forEach((nome, estilo) => {
  const h = document.createElement("h2"); h.textContent = nome;
  const g = document.createElement("div"); g.className = "g";
  CORES.forEach(([n, a, b], cor) => {
    const o = document.createElement("button");
    o.className = "o e" + estilo; o.title = o.ariaLabel = `${nome}: ${n}`;
    o.style.setProperty("--a", a); o.style.setProperty("--b", b);
    o.onclick = () => borda({ cor, estilo, vel: Number($("vel").value) });
    g.append(o);
  });
  $("bordas").append(h, g);
});

// cada animação recebe p (0 a 1) e devolve [dx, dy, giro, escala], em quadrados e graus
const s = Math.sin, PI = Math.PI;
const ANIMS = {
  "Tremer (dano)": (p) => [s(p*PI*16)*0.15*(1-p), 0, 0, 1],
  "Flutuar": (p) => [0, -(s(p*PI*4)**2)*0.3, 0, 1],
  "Pulsar": (p) => [0, 0, 0, 1 + 0.2*s(p*PI*3)**2],
  "Girar": (p) => [0, 0, 360*p, 1],
  "Investida": (p) => [s(p*PI)**3*0.8, 0, 0, 1],
  "Pular": (p) => [0, -Math.abs(s(p*PI*3))*0.5*(1-p*0.5), 0, 1],
  "Dançar": (p) => [s(p*PI*4)*0.2, 0, s(p*PI*4)*20, 1],
  "Cair": (p) => [0, 0, 90*Math.min(1, s(p*PI)*2), 1],
};

const ocupados = new Set();
async function animar(f) {
  const dpi = await OBR.scene.grid.getDpi();
  for (const item of await selecionados()) {
    if (ocupados.has(item.id)) continue;
    ocupados.add(item.id);
    const [atualizar, parar] = await OBR.interaction.startItemInteraction(item);
    const aplicar = ([x, y, g, e]) => atualizar((d) => {
      d.position = { x: item.position.x + x*dpi, y: item.position.y + y*dpi };
      d.rotation = item.rotation + g;
      d.scale = { x: item.scale.x*e, y: item.scale.y*e };
    });
    const inicio = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - inicio) / 1600);
      aplicar(p < 1 ? f(p) : [0, 0, 0, 1]);
      if (p === 1) { clearInterval(timer); parar(); ocupados.delete(item.id); }
    }, 50);
  }
}

for (const [nome, f] of Object.entries(ANIMS)) {
  const b = document.createElement("button");
  b.className = "b"; b.textContent = nome; b.onclick = () => animar(f);
  $("anim").append(b);
}
$("tirar").onclick = () => borda(null);
OBR.onReady(() => {});
