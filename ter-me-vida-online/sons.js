let ctx = null;
export const ligar = () => { ctx = ctx || new AudioContext(); return ctx.resume(); };
export const desligar = () => { ctx?.close(); ctx = null; };
function ruido(quando, dur, freq, fimFreq, vol) {
  const t = ctx.currentTime + quando, n = Math.ceil(ctx.sampleRate*dur), buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0); for (let i=0;i<n;i++) d[i] = Math.random()*2-1;
  const o = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.buffer = buf; f.type = "lowpass"; f.frequency.setValueAtTime(freq,t); f.frequency.exponentialRampToValueAtTime(fimFreq,t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(f).connect(g).connect(ctx.destination); o.start(t);
}
function nota(quando, freq, dur) {
  const t = ctx.currentTime + quando, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq; g.gain.setValueAtTime(.15,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+dur);
}
export function tocarSom(nome) {
  if (!ctx) return;
  if (nome === "galope") [0,.11,.21].forEach((q) => ruido(q,.07,700,120,.6));
  else if (nome === "carroca") { ruido(0,.4,250,90,.45); ruido(.18,.05,1800,500,.15); }
  else if (nome === 0) ruido(0,.25,7000,900,.35);              // corte
  else if (nome === 1) ruido(0,.3,900,60,.8);                  // impacto
  else if (nome === 3) ruido(0,.18,5000,200,.7);               // tiro
  else if (nome === 4) ruido(0,1,1200,200,.3);                 // fogo
  else if (nome === 7) { ruido(0,.12,9000,2000,.6); ruido(.08,.9,600,50,.7); }
  else if (nome === 9) ruido(0,1.2,2000,40,.9);                // explosão
  else if ([5,6,8,10].includes(nome)) [660,880,1320].forEach((n,i) => nota(i*.09, n, .6));
  else if (nome === 11 || nome === 12) [180,140,110].forEach((n,i) => nota(i*.15, n, .5));
}
