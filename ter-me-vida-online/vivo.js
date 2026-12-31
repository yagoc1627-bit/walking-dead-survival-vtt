const TAU = Math.PI*2;
const novo = (n) => Object.assign(document.createElement("canvas"), { width: n, height: n });
const base = novo(512), luz = novo(512), halo = novo(64);
const b = base.getContext("2d"), l = luz.getContext("2d"), h = halo.getContext("2d");

// efeito leve: sem recorte em fatias, sem leitura de pixels e sem sombra borrada a cada quadro
export function vivo(g, p, pintar) {
  const f = p*TAU, k = 1 + .012*Math.sin(f);
  b.clearRect(0,0,512,512); b.save(); pintar(b); b.restore();
  h.clearRect(0,0,64,64); h.drawImage(base,0,0,64,64); // reduzir e ampliar dá o brilho suave
  g.save(); g.translate(256,256);
  g.globalAlpha = .35 + .25*Math.sin(f); g.drawImage(halo,-273,-273,546,546);
  g.globalAlpha = 1; g.scale(k,k); g.drawImage(base,-256,-256);
  l.clearRect(0,0,512,512); l.drawImage(base,0,0);
  l.globalCompositeOperation = "source-in";
  const c = l.createConicGradient(f,256,256);
  [[0,"#fff0"],[.1,"#fff9"],[.2,"#fff0"],[1,"#fff0"]].forEach(([x,cor]) => c.addColorStop(x,cor));
  l.fillStyle = c; l.fillRect(0,0,512,512); l.globalCompositeOperation = "source-over";
  g.drawImage(luz,-256,-256); g.restore();
  g.save(); g.fillStyle = "#ffe9b0";
  for (let i=0;i<10;i++) {
    const q = (p + i*.618)%1, a = i*2.4 + q*.35, r = 210 + q*38;
    g.globalAlpha = Math.sin(q*Math.PI)*.85;
    g.beginPath(); g.arc(256+Math.cos(a)*r, 256+Math.sin(a)*r, 1.5 + (i%3), 0, TAU); g.fill();
  }
  g.restore();
}

export const moldura = (img, abertura) => (c) => {
  const k = 450/Math.max(img.width, img.height), w = img.width*k, h = img.height*k;
  c.drawImage(img, 256-w/2, 256-h/2, w, h);
  c.globalCompositeOperation = "destination-out";
  c.beginPath(); c.arc(256,256,abertura,0,TAU); c.fill();
};

// movimento gravado dentro do vídeo do token: [x, y, giro, escalaX, escalaY]
const s = Math.sin;
export const MOVIMENTOS = {
  "Flutuar": (f) => [0, -12*s(f), .025*s(f), 1, 1],
  "Respirar": (f) => [0, 0, 0, 1 - .015*s(f), 1 + .03*s(f)],
  "Pulsar": (f) => [0, 0, 0, 1 + .05*s(f*2), 1 + .05*s(f*2)],
  "Balançar": (f) => [0, 0, .12*s(f), 1, 1],
  "Tremer": (f) => [5*s(f*14), 3*s(f*11), 0, 1, 1],
};
