import { OBR } from "./anims.js?v=11";
import { buildEffect } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";

const SKSL = `
uniform float2 size; uniform float p; uniform float tipo; uniform float ang;
float h(float n) { return fract(sin(n*91.3)*4375.5); }
half4 main(float2 co) {
  float2 q = co/size*2.0 - 1.0;
  float c = cos(ang), s = sin(ang);
  q = float2(q.x*c + q.y*s, -q.x*s + q.y*c);
  float r = length(q), g = atan(q.y, q.x), fim = 1.0 - p, v = 0.0;
  float3 cor = float3(1.0);
  if (tipo < 0.5) {          // corte em meia-lua
    float cab = -1.8 + p*4.2;
    float rastro = smoothstep(cab-1.8, cab, g) * step(g, cab);
    v = rastro * smoothstep(0.17*rastro, 0.0, abs(r-0.66)) * min(1.0, fim*2.0);
    cor = mix(float3(0.5,0.8,1.0), float3(1.0), v);
  } else if (tipo < 1.5) {   // impacto
    float anel = smoothstep(0.09*fim, 0.0, abs(r - p*0.85));
    float raios = pow(abs(cos(g*6.0)), 24.0) * smoothstep(0.15, 0.0, abs(r - 0.2 - p*0.6));
    float clarao = smoothstep(0.4, 0.0, r) * max(0.0, 1.0 - p*4.0);
    v = (anel + raios + clarao) * fim;
    cor = float3(1.0, 0.82, 0.4);
  } else if (tipo < 2.5) {   // poeira
    for (int i = 0; i < 12; i++) {
      float n = float(i), a = n*0.5236 + h(n)*0.4;
      float2 pos = float2(cos(a), sin(a)*0.55) * (0.2 + p*(0.45 + 0.25*h(n+3.0))) + float2(0.0, 0.3);
      v = max(v, smoothstep(0.08 + p*0.13, 0.0, length(q-pos)));
    }
    v *= fim*0.8; cor = float3(0.72, 0.62, 0.48);
  } else if (tipo < 3.5) {   // disparo
    float ponta = -0.8 + p*2.6;
    float linha = smoothstep(0.035, 0.0, abs(q.y)) * smoothstep(ponta-0.7, ponta, q.x) * step(q.x, ponta);
    float boca = smoothstep(0.3, 0.0, length(q - float2(-0.6, 0.0))) * max(0.0, 1.0 - p*3.0);
    v = linha + boca; cor = float3(1.0, 0.85, 0.35);
  } else if (tipo < 4.5) {   // aura
    float onda = sin(g*11.0 + p*30.0)*0.05 + sin(g*7.0 - p*22.0)*0.04;
    v = smoothstep(0.2, 0.0, abs(r - 0.62 - onda)) * sin(p*3.14159);
    cor = mix(float3(1.0,0.15,0.0), float3(1.0,0.85,0.2), v);
  } else if (tipo > 5.5 && tipo < 6.5) {   // cura
    for (int i = 0; i < 10; i++) {
      float n = float(i), k = fract(p*1.3 + h(n));
      float2 d = q - float2((h(n+2.0)-0.5)*1.2, 0.6 - k*1.2);
      float cruz = max(step(abs(d.x),0.025)*step(abs(d.y),0.08), step(abs(d.y),0.025)*step(abs(d.x),0.08));
      v += cruz*sin(k*3.14159);
    }
    v += smoothstep(0.1,0.0,abs(r-0.6))*0.4; v *= sin(p*3.14159); cor = float3(0.45,1.0,0.55);
  } else if (tipo > 6.5 && tipo < 7.5) {   // raio
    float t = floor(p*8.0);
    float x = sin(q.y*9.0+t*4.0)*0.09 + sin(q.y*23.0+t*7.0)*0.05;
    v = (smoothstep(0.08,0.0,abs(q.x-x))*step(q.y,0.15) + smoothstep(0.45,0.0,length(q))*0.7)*fim;
    cor = mix(float3(0.45,0.55,1.0), float3(1.0), v);
  } else if (tipo > 7.5 && tipo < 8.5) {   // gelo
    float pontas = pow(abs(cos(g*8.0)),6.0)*0.3 + 0.45;
    v = smoothstep(0.08,0.0,r - pontas*min(1.0,p*3.0))*smoothstep(0.2,0.55,r)*min(1.0,fim*2.0)*0.85;
    cor = mix(float3(0.3,0.7,1.0), float3(1.0), smoothstep(0.35,0.75,r));
  } else if (tipo > 8.5 && tipo < 9.5) {   // explosão
    float borda = p*0.8 + sin(g*9.0+p*8.0)*0.06 + sin(g*5.0)*0.07;
    v = smoothstep(0.12,0.0,r-borda)*fim;
    cor = mix(float3(1.0,0.95,0.6), float3(0.9,0.2,0.0), clamp(r/max(borda,0.01)+p*0.4,0.0,1.0));
  } else if (tipo > 9.5 && tipo < 10.5) {  // escudo
    v = (smoothstep(0.06,0.0,abs(r-0.72)) + smoothstep(0.72,0.3,r)*0.12 + step(r,0.72)*smoothstep(0.93,1.0,sin(q.x*14.0)*sin(q.y*14.0))*0.5)*sin(p*3.14159);
    cor = float3(0.35,0.8,1.0);
  } else if (tipo > 10.5 && tipo < 11.5) { // veneno
    for (int i = 0; i < 16; i++) {
      float n = float(i), k = fract(p*1.5 + h(n));
      float2 d = q - float2((h(n+5.0)-0.5)*1.1, 0.55 - k);
      v = max(v, smoothstep(0.025,0.0,abs(length(d)-0.03-0.05*h(n+9.0)))*(1.0-k));
    }
    v *= sin(p*3.14159); cor = float3(0.6,1.0,0.15);
  } else if (tipo > 11.5) {                // trevas
    float onda = sin(g*6.0 - p*14.0 + r*9.0)*0.5+0.5;
    v = smoothstep(0.85,0.2,r)*(0.35+0.65*onda)*sin(p*3.14159);
    cor = float3(0.22,0.05,0.32);
  } else {                   // brilho
    for (int i = 0; i < 14; i++) {
      float n = float(i), a = h(n)*6.283;
      float2 d = q - float2(cos(a), sin(a)) * (0.25 + p*0.6*h(n+7.0));
      v += smoothstep(0.012, 0.0, abs(d.x*d.y)) * smoothstep(0.13, 0.0, length(d));
    }
    v *= sin(p*3.14159); cor = float3(0.75, 0.9, 1.0);
  }
  v = clamp(v, 0.0, 1.0) * smoothstep(1.0, 0.9, r);
  return half4(half3(cor*v), half(v));
}`;

export async function mostrar({ tipo, x, y, lado, ang, ms }) {
  const item = buildEffect().effectType("STANDALONE").width(lado).height(lado)
    .position({ x: x - lado/2, y: y - lado/2 }).layer("ATTACHMENT").locked(true).disableHit(true)
    .sksl(SKSL).uniforms([{ name: "p", value: 0 }, { name: "tipo", value: tipo }, { name: "ang", value: ang }]).build();
  await OBR.scene.local.addItems([item]);
  const inicio = performance.now();
  try {
    for (let p = 0; p < 1; ) {
      p = Math.min(1, (performance.now() - inicio) / ms);
      await OBR.scene.local.updateItems([item.id], (d) => { for (const i of d) i.uniforms[0].value = p; });
      await new Promise((r) => setTimeout(r, 16));
    }
  } finally { await OBR.scene.local.deleteItems([item.id]); }
}
