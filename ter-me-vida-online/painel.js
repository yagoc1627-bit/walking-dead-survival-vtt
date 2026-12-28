import { OBR, KEY, ANIMS, tocar } from "./anims.js?v=4";
import { buildImageUpload } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { TIPOS, quadro } from "./bordas.js?v=4";
const $ = (id) => document.getElementById(id), avisar = (t) => ($("aviso").textContent = t);
const cv = $("cv"), g = cv.getContext("2d"), DUR = 3000;
let img = null, nome = "Token", gravando = 0;

for (const t of Object.keys(TIPOS)) $("tipo").add(new Option(t, t));
const cores = () => {
  $("cor").length = 0;
  [0,1,2,3].forEach((i) => $("cor").add(new Option(i,i)));
};
cores();
const pintar = (p) => quadro(g, img, $("tipo").value, TIPOS[$("tipo").value][$("cor").value], p, { z:+$("z").value, x:+$("x").value, y:+$("y").value });
(function loop(agora) { pintar(((gravando ? agora - gravando : agora) / DUR) % 1); requestAnimationFrame(loop); })(0);

const marcarSel = (lista, i) => [...lista.children].forEach((e,j) => e.setAttribute("aria-pressed", i===j));
function galeria() {
  $("galeria").replaceChildren(); $("cores").replaceChildren();
  const c = +$("cor").value;
  Object.keys(TIPOS).forEach((t,i) => {
    const b = document.createElement("button"), m = document.createElement("canvas");
    m.width = m.height = 128;
    const x = m.getContext("2d"); x.scale(.25,.25); quadro(x, null, t, TIPOS[t][c], .2);
    b.append(m, t); b.onclick = () => { $("tipo").value = t; galeria(); };
    b.setAttribute("aria-pressed", t === $("tipo").value); $("galeria").append(b);
  });
  TIPOS[$("tipo").value].forEach(([a,b2], i) => {
    const b = document.createElement("button"); b.ariaLabel = "Cor " + (i+1);
    b.style.background = `linear-gradient(135deg,${a},${b2})`;
    b.onclick = () => { $("cor").value = i; galeria(); }; $("cores").append(b);
  });
  marcarSel($("cores"), c);
}
galeria();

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
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 2_500_000 });
    const partes = [];
    rec.ondataavailable = (e) => partes.push(e.data);
    const fim = new Promise((r) => (rec.onstop = r));
    gravando = performance.now(); rec.start();
    setTimeout(() => rec.stop(), DUR); await fim; gravando = 0;
    const file = new File(partes, `${nome}-${$("tipo").value}.webm`, { type: "video/webm" });
    if (baixar) {
      const l = document.createElement("a"); l.href = URL.createObjectURL(file); l.download = file.name; l.click();
      avisar("Arquivo gerado."); $("salvar").disabled = $("baixar").disabled = false; return;
    }
    const upload = buildImageUpload(file).name(`${nome} (${$("tipo").value})`)
      .grid({ dpi: 420, offset: { x: 256, y: 256 } }).build();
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
