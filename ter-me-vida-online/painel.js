import { OBR, KEY, ANIMS, EFEITOS, CANAL, PAUSA, tocar } from "./anims.js?v=11";
import { PASSOS } from "./passos.js?v=11";
import { ROTA, OPCOES, FERRAMENTA } from "./rota.js?v=11";
import { ligar, desligar, tocarSom } from "./sons.js?v=11";
const $ = (id) => document.getElementById(id), avisar = (t) => ($("aviso").textContent = t);
const VIDA = "ter-me-vida-online/vida", escolhidas = new Set();
let lista = Object.keys(ANIMS), pagina = 0;

function desenhar() {
  const total = Math.ceil(lista.length / 8), tocarBt = document.createElement("button");
  tocarBt.id = "tocar"; tocarBt.textContent = "Tocar";
  tocarBt.onclick = async () => {
    if (!escolhidas.size) return avisar("Marque pelo menos uma animação.");
    for (const i of await selecionados()) tocar(i, [...escolhidas], +$("dir").value, +$("ms").value);
  };
  $("roda").replaceChildren(tocarBt, ...lista.slice(pagina*8, pagina*8+8).map((n, i) => {
    const b = document.createElement("button"), a = i*Math.PI/4 - Math.PI/2;
    b.textContent = n; b.style.left = 112 + Math.cos(a)*84 + "px"; b.style.top = 112 + Math.sin(a)*84 + "px";
    b.setAttribute("aria-pressed", escolhidas.has(n));
    b.onclick = () => { escolhidas.has(n) ? escolhidas.delete(n) : escolhidas.add(n); desenhar(); };
    return b;
  }));
  $("pag").textContent = `${pagina+1}/${total}`;
  $("lista").textContent = [...escolhidas].join(" + ");
  $("ant").onclick = () => { pagina = (pagina+total-1) % total; desenhar(); };
  $("prox").onclick = () => { pagina = (pagina+1) % total; desenhar(); };
}
$("am").onclick = () => { lista = Object.keys(ANIMS); pagina = 0; desenhar(); };
$("ae").onclick = () => { lista = Object.keys(EFEITOS); pagina = 0; desenhar(); };
desenhar();

async function selecionados() {
  const ids = await OBR.player.getSelection();
  if (!ids?.length) { avisar("Selecione um token no mapa primeiro."); return []; }
  return OBR.scene.items.getItems(ids);
}
async function marcar(chave, valor, texto) {
  const itens = await selecionados(); if (!itens.length) return;
  await OBR.scene.items.updateItems(itens, (d) => {
    for (const i of d) {
      delete i.metadata[KEY]; delete i.metadata[VIDA]; delete i.metadata[ROTA];
      if (chave) i.metadata[chave] = chave === VIDA ? { ...valor, cx: i.position.x, cy: i.position.y } : valor;
    }
  });
  avisar(texto);
}
$("fixo").onclick = () => escolhidas.size
  ? marcar(KEY, { nomes: [...escolhidas], graus: +$("dir").value, ms: +$("ms").value }, "Permanente. O mestre precisa estar na sala.")
  : avisar("Marque pelo menos uma animação.");
$("parar").onclick = () => marcar(null, null, "Animações paradas.");
for (const modo of ["passear", "patrulha", "parado"])
  $(modo).onclick = () => marcar(VIDA, { modo, raio: +$("raio").value, graus: +$("dir").value }, "Cidade viva ligada. O mestre precisa estar na sala.");
for (const n of Object.keys(PASSOS)) $("estilo").add(new Option(n, n));
const salvar = () => OBR.player.setMetadata({ [OPCOES]: { estilo: $("estilo").value, fim: $("fim").value, vel: +$("vel").value, lado: $("lado").value, pausa: +$("pausa").value } });
$("trajeto").onclick = async () => { await salvar(); await OBR.tool.activateTool(FERRAMENTA); avisar("No mapa: toque no token, toque nos pontos e dê dois toques no último."); };
OBR.onReady(() => { for (const id of ["estilo","fim","vel","lado","pausa"]) $(id).onchange = salvar; });

$("pausar").onclick = async () => {
  if ((await OBR.player.getRole()) !== "GM") return avisar("Só o mestre pode pausar a cena.");
  const pausa = !(await OBR.scene.getMetadata())[PAUSA];
  await OBR.scene.setMetadata({ [PAUSA]: pausa });
  avisar(pausa ? "Cena pausada." : "Cena retomada.");
};
let comSom = false;
$("som").onclick = async () => {
  comSom = !comSom; if (comSom) await ligar(); else desligar();
  $("som").setAttribute("aria-pressed", comSom); $("som").textContent = comSom ? "Som ligado" : "Ligar som";
};
OBR.onReady(() => OBR.broadcast.onMessage(CANAL, (e) => tocarSom(e.data.som ?? e.data.tipo)));

const CHAVE = "tmvo-predef";
let prontas = [
  { nome: "Ataque de fogo", nomes: ["Investida","Explosão"], graus: 0, ms: 1600 },
  { nome: "Golpe de raio", nomes: ["Golpe","Raio"], graus: 0, ms: 1600 },
  { nome: "Cura", nomes: ["Flutuar","Cura"], graus: 0, ms: 2600 },
];
try { prontas = JSON.parse(localStorage.getItem(CHAVE)) || prontas; } catch {}
function listar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(prontas)); } catch {}
  $("predef").replaceChildren(...prontas.map((pr, i) => {
    const linha = document.createElement("div"), usar = document.createElement("button"), apagar = document.createElement("button");
    linha.className = "l"; usar.textContent = pr.nome; apagar.textContent = "✕"; apagar.style.flex = "0 0 36px";
    apagar.ariaLabel = "Apagar " + pr.nome;
    usar.onclick = async () => { for (const t of await selecionados()) tocar(t, pr.nomes, pr.graus, pr.ms); };
    apagar.onclick = () => { prontas.splice(i, 1); listar(); };
    linha.append(usar, apagar); return linha;
  }));
}
$("guardar").onclick = () => {
  if (!escolhidas.size) return avisar("Marque as animações na roda antes de salvar.");
  prontas.push({ nome: $("nome").value.trim() || [...escolhidas].join(" + "), nomes: [...escolhidas], graus: +$("dir").value, ms: +$("ms").value });
  $("nome").value = ""; listar();
};
listar();
