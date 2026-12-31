import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
export { OBR };
import { PASSOS } from "./passos.js?v=11";
export const KEY = "ter-me-vida-online/anim";
const s = Math.sin, c = Math.cos, PI = Math.PI;
const suave = (x) => x * x * (3 - 2 * x);
// trecho de p entre a e b, de 0 a 1
const t = (p, a, b) => suave(Math.min(1, Math.max(0, (p - a) / (b - a))));
// devolve [frente, lado, altura, giro, escalaX, escalaY]
const k = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const arco = (p, a, b) => s(k(p, a, b) * PI);
const volta = (x) => 1 + 2.7*(x-1)**3 + 1.7*(x-1)**2; // passa um pouco e assenta
const treme = (p, q) => s(p*q) * (1-p);
export const ANIMS = {
  "Investida": (p) => { const v = arco(p,0,.25), a = t(p,.25,.38), z = t(p,.58,1), imp = arco(p,.38,.6);
    return [-.35*v + 1.3*a*(1-z), treme(p,80)*imp*.15, arco(p,.6,1)*.25, -10*v+12*a*(1-z), 1+.3*arco(p,.25,.4)-.2*imp, 1-.15*arco(p,.25,.4)+.2*imp]; },
  "Golpe": (p) => { const a = t(p,0,.3), g = t(p,.3,.4), z = volta(k(p,.6,1));
    return [(-.25*a + .85*g)*(1-z), -.3*arco(p,.2,.5), .2*arco(p,0,.4), (-45*a + 120*g)*(1-z), 1+.2*arco(p,.3,.45), 1+.2*arco(p,.3,.45)]; },
  "Recuo (dano)": (p) => { const a = t(p,0,.1), z = volta(k(p,.4,1)); return [-.65*a*(1-z), treme(p,70)*.18, .3*arco(p,0,.35), -18*a*(1-z), 1-.2*arco(p,0,.2), 1+.15*arco(p,0,.2)]; },
  "Esquiva": (p) => { const a = t(p,.05,.3), z = t(p,.6,.95); return [-.2*arco(p,0,1), a*(1-z), .15*arco(p,.05,.3), 24*(arco(p,.05,.35)-arco(p,.6,.95)), 1-.15*arco(p,.1,.3), 1+.1*arco(p,.1,.3)]; },
  "Disparo": (p) => { const c1 = t(p,.3,.34), z = volta(k(p,.4,1)); return [-.35*c1*(1-z), treme(k(p,.32,1),50)*.05, 0, -10*c1*(1-z), 1-.12*arco(p,.3,.45), 1+.1*arco(p,.3,.45)]; },
  "Salto": (p) => { const h = arco(p,.2,.75), prep = arco(p,0,.2), imp = arco(p,.75,.95); return [t(p,.2,.75)-t(p,.8,1), 0, h*1.1, 8*s(k(p,.2,.75)*PI*2), 1+.25*(prep+imp)-.12*h, 1-.25*(prep+imp)+.18*h]; },
  "Caminhar": (p) => { const passo = Math.abs(s(p*PI*8)); return [.8*(t(p,0,.45)-t(p,.55,1)), 0, passo*.14, s(p*PI*8)*8, 1+.06*(1-passo), 1-.06*(1-passo)]; },
  "Tremer": (p) => [s(p*PI*26)*.09*arco(p,0,1), c(p*PI*20)*.06*arco(p,0,1), 0, s(p*PI*22)*5*arco(p,0,1), 1, 1],
  "Flutuar": (p) => [0, .08*s(p*PI*2), .35*(1-c(p*PI*2))/2, 6*s(p*PI*2), 1, 1],
  "Respirar": (p) => { const r = (1-c(p*PI*4))/2; return [0,0,r*.03,0,1-.03*r,1+.07*r]; },
  "Pulsar": (p) => { const e = 1 + .25*arco(p,0,.2) + .18*arco(p,.25,.45); return [0,0,0,0,e,e]; },
  "Girar": (p) => { const e = 1+.15*arco(p,0,1); return [0,0,arco(p,0,1)*.3,360*t(p,0,1),e,e]; },
  "Dançar": (p) => [0, s(p*PI*4)*.3, Math.abs(s(p*PI*8))*.18, s(p*PI*4)*24, 1+.08*s(p*PI*8), 1-.08*s(p*PI*8)],
  "Orbitar": (p) => [s(p*PI*2)*.6, (1-c(p*PI*2))*.6, .1*Math.abs(s(p*PI*4)), 12*s(p*PI*2), 1, 1],
  "Cair": (p) => { const q = k(p,0,.3)**2, z = t(p,.75,1), bate = arco(p,.3,.45); return [-.3*q*(1-z), 0, bate*.15, 90*q*(1-z), 1-.1*q*(1-z), 1-.1*q*(1-z)]; },
  "Fúria": (p) => { const e = 1+.3*arco(p,0,1); return [s(p*90)*.05, c(p*70)*.04, 0, s(p*60)*4, e, e]; },
  "Teleporte": (p) => { const some = t(p,0,.3)-t(p,.45,.75); return [1.2*(t(p,.35,.4)-t(p,.85,.95)), 0, 0, 360*some, Math.max(.05,1-some), 1+.5*arco(p,0,.3)]; },
  "Comemorar": (p) => { const h = Math.abs(s(p*PI*3)); return [0,0,h*.5*(1-p*.4),360*t(p,.66,.98),1+.15*(1-h)*(1-p),1-.15*(1-h)*(1-p)]; },
  "Serpentear": (p) => [t(p,0,.5)-t(p,.5,1), .3*s(p*PI*6)*arco(p,0,1), 0, 14*s(p*PI*6), 1, 1],
  "Espiral": (p) => [.8*arco(p,0,1)*c(p*PI*4), .8*arco(p,0,1)*s(p*PI*4), 0, 360*t(p,0,1), 1, 1],
  "Crescer": (p) => { const e = 1+.8*(t(p,0,.3)-t(p,.75,1)); return [0,0,0,0,e,e]; },
  "Encolher": (p) => { const e = 1-.55*(t(p,0,.3)-t(p,.75,1)); return [0,0,0,0,e,e]; },
};

// os mesmos passos também tocam parados, pela roda
for (const [nome, passo] of Object.entries(PASSOS)) if (!ANIMS[nome]) ANIMS[nome] = (p) => {
  const [alto, giro, x, y] = passo(p*2), forca = Math.min(1, p*8, (1-p)*8);
  return [0, 0, alto*forca, giro*forca*2.5, 1+(x-1)*forca, 1+(y-1)*forca];
};

export const ESTADO = { pausa: false }, PAUSA = "ter-me-vida-online/pausa";
export const CANAL = "ter-me-vida-online/fx";
// [momento, tipo, distância à frente em quadrados, tamanho, duração em ms]
const FX = {
  "Investida": [[.36,1,1.3,2.4,450], [.25,2,0,2,600]],
  "Golpe": [[.32,0,.6,3,380], [.4,1,1.2,1.8,350]],
  "Recuo (dano)": [[.02,1,0,2.4,450]],
  "Esquiva": [[.1,2,0,2.2,600]],
  "Disparo": [[.3,3,2,4,300]],
  "Salto": [[.2,2,0,2,500], [.74,2,1,3,700]],
  "Cair": [[.3,2,-.3,2.8,800]],
  "Fúria": [[0,4,0,2.6,1500]],
  "Teleporte": [[.1,5,0,2.6,600], [.5,5,1.2,2.6,600]],
  "Comemorar": [[.3,5,0,3,900]],
  "Pulsar": [[.1,5,0,2.4,900]],
};

export const EFEITOS = { "Corte":[0,3], "Impacto":[1,2.4], "Poeira":[2,2.6], "Tiro":[3,4], "Aura de fogo":[4,2.6], "Brilho":[5,2.8], "Cura":[6,2.6], "Raio":[7,3], "Gelo":[8,2.8], "Explosão":[9,3.4], "Escudo":[10,2.4], "Veneno":[11,2.6], "Trevas":[12,3] };

// junta vários movimentos e efeitos no mesmo token
export async function tocar(item, nomes, graus, ms) {
  const movs = nomes.filter((n) => ANIMS[n]), dpi = await OBR.scene.grid.getDpi(), r = graus*PI/180;
  const enviar = (quando, tipo, frente, tam, dura) => setTimeout(() => OBR.broadcast.sendMessage(CANAL, {
    tipo, ang: r, ms: dura, lado: tam*dpi,
    x: item.position.x + frente*c(r)*dpi, y: item.position.y + frente*s(r)*dpi,
  }, { destination: "ALL" }), quando*ms);
  for (const n of nomes) {
    if (EFEITOS[n]) enviar(0, EFEITOS[n][0], 0, EFEITOS[n][1], Math.max(700, ms*.7));
    else for (const fx of FX[n] || []) enviar(...fx);
  }
  const espera = (x) => new Promise((ok) => setTimeout(ok, x));
  if (!movs.length) return espera(ms);
  const [atualizar, parar] = await OBR.interaction.startItemInteraction(item);
  const inicio = performance.now();
  try {
    for (let p = 0; p < 1 && !ESTADO.pausa; ) {
      p = Math.min(1, (performance.now() - inicio) / ms);
      let frente = 0, lado = 0, alto = 0, giro = 0, ex = 1, ey = 1;
      if (p < 1) for (const n of movs) {
        const [f, l, h, g, x, y] = ANIMS[n](p);
        frente += f; lado += l; alto += h; ex *= x; ey *= y;
        giro += ["Girar","Cair","Teleporte","Comemorar","Espiral"].includes(n) ? g : g*.4;
      }
      await atualizar((d) => {
        d.position = { x: item.position.x + (frente*c(r) - lado*s(r))*dpi, y: item.position.y + (frente*s(r) + lado*c(r) - alto)*dpi };
        d.rotation = item.rotation + giro;
        d.scale = { x: item.scale.x*ex, y: item.scale.y*ey };
      });
      await espera(20);
    }
  } finally { parar(); }
}
