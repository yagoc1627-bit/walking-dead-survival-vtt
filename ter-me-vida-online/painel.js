import { OBR, KEY, ANIMS, tocar } from "./anims.js?v=8";
import { buildImageUpload } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { TIPOS, quadro } from "./bordas.js?v=8";
import { MOLDURAS } from "./molduras.js?v=8";
const $ = (id) => document.getElementById(id), avisar = (t) => ($("aviso").textContent = t);
const cv = $("cv"), g = cv.getContext("2d"), DUR = 3000;
let img = null, nome = "Token", gravando = 0, propria = null;

for (const t of Object.keys(TIPOS)) $("tipo").add(new Option(t, t));
const cores = () => {
  $("cor").length = 0;
  [0,1,2,3].forEach((i) => $("cor").add(new Option(i,i)));
};
cores();
const pintar = (p) => quadro(g, img, $("tipo").value, TIPOS[$("tipo").value][$("cor").value], p, { z:+$("z").value, x:+$("x").value, y:+$("y").value, furo:+$("furo").value, mov:$("mov").value }, propria);
(function loop(agora) { pintar(((gravando ? agora - gravando : agora) / DUR) % 1); requestAnimationFrame(loop); })(0);

const marcarSel = (lista, i) => [...lista.children].forEach((e,j) => e.setAttribute("aria-pressed", i===j));
function galeria() {
  $("galeria").replaceChildren();
  Object.entries(TIPOS).forEach(([t, lista]) => lista.forEach((cor, c) => {
    const b = document.createElement("button"), m = document.createElement("canvas");
    m.width = m.height = 128;
    const x = m.getContext("2d"); x.scale(.25,.25); quadro(x, null, t, cor, .2);
    b.append(m, `${t} ${c+1}`);
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      $("tipo").value = t; $("cor").value = c; propria = null;
      for (const o of $("galeria").children) o.setAttribute("aria-pressed", o === b);
      cv.scrollIntoView({ block: "center" });
    };
    $("galeria").append(b);
  }));
}
galeria();

function incluir(im, nome) {
  const b = document.createElement("button"), m = new Image();
  m.src = im.src; m.style.width = "100%"; b.append(m, nome);
  b.onclick = () => { propria = im; cv.scrollIntoView({ block: "center" }); };
  $("minhas").append(b); return b;
}
for (let i = 1; i <= 6; i++) {
  const im = new Image();
  im.onload = () => incluir(im, "Minha " + i);
  im.src = MOLDURAS[i - 1];
}
$("nova").onchange = (e) => {
  const file = e.target.files[0]; if (!file) return;
  const im = new Image();
  im.onload = () => incluir(im, file.name).click();
  im.onerror = () => avisar("Não consegui abrir essa moldura.");
  im.src = URL.createObjectURL(file);
};

$("arq").onchange = async (e) => {
  const file = e.target.files[0]; if (!file) return;
  try { img = await createImageBitmap(file); nome = file.name.replace(/\.[^.]+$/, ""); avisar("Imagem carregada."); }
  catch { avisar("Não consegui abrir esse arquivo. Use PNG, JPG ou WebP."); }
};

const exportar = async (baixar) => {
  if (!img) return avisar("Envie uma imagem primeiro.");
  const tipo = ["video/webm;codecs=vp9","video/webm;codecs=vp8"].find((t) => window.MediaRecorder?.isTypeSupported(t));
  if (!tipo) return avisar("Este navegador não grava WebM. Use Chrome ou Edge no computador.");
  $("salvar").disabled = $("baixar").disabled = true; avisar("Gravando a borda, deixe este painel aberto…");
  try {
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 4_000_000 });
    const partes = [];
    rec.ondataavailable = (e) => partes.push(e.data);
    const fim = new Promise((r) => (rec.onstop = r));
    gravando = performance.now(); rec.start();
    setTimeout(() => rec.stop(), DUR); await fim; gravando = 0;
    const file = new File(partes, `${nome}-borda.webm`, { type: "video/webm" });
    if (baixar) {
      const l = document.createElement("a"); l.href = URL.createObjectURL(file); l.download = file.name; l.click();
      avisar("Arquivo gerado."); $("salvar").disabled = $("baixar").disabled = false; return;
    }
    const upload = buildImageUpload(file).name(nome)
      .grid({ dpi: $("mov").value ? 378 : 420, offset: { x: 256, y: 256 } }).build();
    await OBR.assets.uploadImages([upload], "CHARACTER");
    avisar("Enviado. Confirme a pasta na janela do Owlbear.");
  } catch (e) { gravando = 0; avisar("Não foi possível salvar: " + (e?.message || e?.error?.message || "erro")); }
  $("salvar").disabled = $("baixar").disabled = false;
};
$("salvar").onclick = () => exportar(false);
$("baixar").onclick = () => exportar(true);

async function selecionados() {
  const ids = await OBR.player.getSelection();
  if (!ids?.length) { avisar("Selecione um token no mapa primeiro."); return []; }
  return OBR.scene.items.getItems(ids);
}
const marcar = (itens, v) => OBR.scene.items.updateItems(itens, (d) => {
  for (const i of d) { if (v) i.metadata[KEY] = v; else delete i.metadata[KEY]; }
});

for (const n of Object.keys(ANIMS)) {
  const b = document.createElement("button"); b.textContent = n;
  b.onclick = async () => {
    const itens = await selecionados(); if (!itens.length) return;
    const graus = Number($("dir").value), ms = Number($("ms").value);
    if ($("modo").value) { await marcar(itens, { nome: n, graus, ms }); avisar(n + " permanente. O mestre precisa estar na sala."); }
    else for (const i of itens) tocar(i, n, graus, ms);
  };
  $("anim").append(b);
}
$("parar").onclick = async () => { const i = await selecionados(); if (i.length) { await marcar(i, null); avisar("Animação parada."); } };
