const TAU = Math.PI*2;
const novo = () => Object.assign(document.createElement("canvas"), { width: 512, height: 512 });
const base = novo(), onda = novo(), b = base.getContext("2d"), o = onda.getContext("2d");

// pinta a moldura e dá vida a ela: ondulação, reflexo de luz, brilho e faíscas (em laço perfeito)
export function vivo(g, p, pintar) {
  const f = p*TAU;
  b.clearRect(0,0,512,512); b.save(); pintar(b); b.restore();
  o.clearRect(0,0,512,512);
  for (let i=0;i<60;i++) {
    const a = i*TAU/60, k = 1 + .022*Math.sin(a*3 - f) + .01*Math.sin(a*7 + f*2);
    o.save(); o.translate(256,256); o.beginPath(); o.moveTo(0,0); o.arc(0,0,380,a,a+TAU/60+.006); o.closePath(); o.clip();
    o.scale(k,k); o.drawImage(base,-256,-256); o.restore();
  }
  o.save(); o.globalCompositeOperation = "source-atop";
  const luz = o.createConicGradient(f,256,256);
  [[0,"#fff0"],[.08,"#fffb"],[.16,"#fff0"],[.5,"#fff0"],[.58,"#fff6"],[.66,"#fff0"],[1,"#fff0"]].forEach(([x,c])=>luz.addColorStop(x,c));
  o.fillStyle = luz; o.fillRect(0,0,512,512); o.restore();
  const d = o.getImageData(256, 60, 1, 1).data;
  const cor = d[3] > 100 ? `rgb(${d[0]},${d[1]},${d[2]})` : "#ffd27a";
  g.save(); g.shadowColor = cor; g.shadowBlur = 14 + 12*Math.sin(f)**2; g.drawImage(onda,0,0); g.restore();
  g.save(); g.shadowColor = cor; g.shadowBlur = 10; g.fillStyle = "#fff";
  for (let i=0;i<14;i++) {
    const q = (p + i*.618)%1, a = i*2.4 + q*.5, r = 205 + q*45;
    g.globalAlpha = Math.sin(q*Math.PI);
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
