import { OBR, buildEffect, KEY, CORES } from "./dados.js";

const SKSL = `
uniform float2 size; uniform float time;
uniform float3 a; uniform float3 b; uniform float estilo; uniform float vel;
half4 main(float2 c) {
  float2 p = c / size * 2.0 - 1.0;
  float r = length(p), g = atan(p.y, p.x), t = time * vel, v;
  if (estilo < 0.5) {
    v = smoothstep(0.09, 0.0, abs(r - 0.88)) * (0.75 + 0.25 * sin(t * 4.0));
  } else if (estilo < 1.5) {
    float f = sin(g * 9.0 + t * 5.0) * 0.5 + sin(g * 17.0 - t * 7.0) * 0.5;
    v = smoothstep(0.11, 0.0, abs(r - 0.86 - f * 0.06));
  } else if (estilo < 2.5) {
    float s = step(0.0, sin(g * 16.0 + t * 2.0));
    float s2 = step(0.3, sin(g * 30.0 - t * 3.0));
    v = smoothstep(0.05, 0.02, abs(r - 0.89)) * s + smoothstep(0.03, 0.01, abs(r - 0.79)) * s2
      + smoothstep(0.015, 0.0, abs(r - 0.95));
  } else {
    float cauda = pow(fract((g - t * 2.5) / 6.28318 * 3.0), 3.0);
    v = smoothstep(0.1, 0.0, abs(r - 0.87)) * cauda + smoothstep(0.02, 0.0, abs(r - 0.87)) * 0.5;
  }
  v = clamp(v, 0.0, 1.0) * step(r, 1.0);
  float3 cor = mix(a, b, 0.5 + 0.5 * sin(g * 3.0 - t * 2.0));
  return half4(half3(cor * v), half(v));
}`;

const rgb = (h) => ({ x: parseInt(h.slice(1,3),16)/255, y: parseInt(h.slice(3,5),16)/255, z: parseInt(h.slice(5,7),16)/255 });
const ativos = new Map(); // token -> { id, chave }

async function sincronizar(items) {
  const quer = new Map(items.filter((i) => i.metadata[KEY]).map((i) => [i.id, i]));
  const apagar = [], criar = [];
  for (const [token, e] of ativos) {
    const i = quer.get(token);
    if (!i || JSON.stringify(i.metadata[KEY]) !== e.chave) { apagar.push(e.id); ativos.delete(token); }
  }
  for (const [token, i] of quer) {
    if (ativos.has(token)) continue;
    const m = i.metadata[KEY];
    const efeito = buildEffect().effectType("ATTACHMENT").attachedTo(token).position(i.position)
      .layer("ATTACHMENT").locked(true).disableHit(true).sksl(SKSL)
      .uniforms([
        { name: "a", value: rgb(CORES[m.cor][1]) }, { name: "b", value: rgb(CORES[m.cor][2]) },
        { name: "estilo", value: m.estilo }, { name: "vel", value: m.vel },
      ]).build();
    ativos.set(token, { id: efeito.id, chave: JSON.stringify(m) });
    criar.push(efeito);
  }
  if (apagar.length) await OBR.scene.local.deleteItems(apagar);
  if (criar.length) await OBR.scene.local.addItems(criar);
}

let fila = Promise.resolve();
const agendar = (items) => { fila = fila.then(() => sincronizar(items)).catch(console.error); };

OBR.onReady(async () => {
  const iniciar = async (pronta) => {
    if (pronta) agendar(await OBR.scene.items.getItems());
    else ativos.clear();
  };
  OBR.scene.onReadyChange(iniciar);
  OBR.scene.items.onChange(agendar);
  iniciar(await OBR.scene.isReady());
});
