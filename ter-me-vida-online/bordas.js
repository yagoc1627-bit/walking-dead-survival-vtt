import { vivo, moldura, MOVIMENTOS } from "./vivo.js?v=8";
const TAU = Math.PI*2, s = Math.sin, c = Math.cos;
export const TIPOS = {
  "Oceano": [["#0a3d6b","#1f9fd6","#e6fbff"],["#06414a","#17b8a6","#eafffb"],["#141b52","#4a63e0","#dfe6ff"],["#2b3a42","#7b99a8","#fff"]],
  "Sakura": [["#8a3b5c","#ff9fc4","#fff0f6"],["#6b2a7a","#d59bff","#fff"],["#7a1a1a","#ff6a5c","#fff0d0"],["#245a7a","#9fdcff","#fff"]],
  "Sombras": [["#08060d","#3c2766","#b98cff"],["#0d0303","#5c1018","#ff4d4d"],["#030d0c","#10534c","#5cffe0"],["#0b0b0b","#4a4a4a","#fff"]],
  "Sangue": [["#3d0008","#b3001b","#ff6677"],["#1d002e","#7a12a8","#e58bff"],["#002433","#0086a8","#8ef0ff"],["#1c1400","#a87b00","#ffe066"]],
  "Vaga-lumes": [["#1d2b18","#4f6b32","#eaff6a"],["#101c30","#2c4a72","#7ff2ff"],["#2b1a10","#6b4424","#ffb347"],["#2a1029","#6b2c66","#ff8fe8"]],
  "Galáxia": [["#120a33","#5b3bd1","#ffd6fa"],["#031a2b","#0f7c9c","#d6fbff"],["#2b0618","#a3245f","#ffe3a8"],["#06210f","#1f8a4c","#eaffd0"]],
  "Ossos": [["#3a3128","#e8dcc0","#ff5a36"],["#242a2e","#cfd8dc","#41e0ff"],["#1f2616","#c9d6a3","#8cff3d"],["#1a1420","#d8ccea","#c45cff"]],
  "Veneno": [["#14300a","#57b81f","#d9ff4d"],["#240a30","#8e2fb8","#f0a8ff"],["#302400","#c9a400","#fff27a"],["#002a26","#00a891","#9dffef"]],
  "Selvagem": [["#2f6b25","#8fce45","#ffd1e8"],["#7a3f12","#e88a1c","#ffe08a"],["#24503f","#63c7a1","#fff"],["#4b1d52","#a94fb5","#ff6b6b"]],
  "Dragão": [["#7d0d0d","#e0391c","#ffc233"],["#123d24","#2f9e55","#c8ff4d"],["#10244f","#2d63c9","#7ff0ff"],["#17131c","#4a3d5c","#c05cff"]],
  "Cristais": [["#1c5f9e","#8fe0ff","#fff"],["#5b2394","#c98bff","#fff"],["#0f7a55","#6dffc1","#fff"],["#9e1c45","#ff7fa8","#fff"]],
  "Tempestade": [["#27235c","#8f7bff","#fff"],["#0b3b52","#21c7e8","#eaffff"],["#5c4a0a","#ffd426","#fffbe0"],["#520b1f","#ff2f64","#ffe0ea"]],
  "Abismo": [["#24103d","#6d35a8","#ff5ccd"],["#062e33","#10808a","#8dffd8"],["#2b0a0a","#8a1f2d","#ff9a3d"],["#111","#3b3b4f","#9dff3d"]],
  "Celestial": [["#a8791a","#ffe38a","#fff"],["#6f7f99","#e4eefc","#9fd0ff"],["#a3526f","#ffc4d8","#fff"],["#1d7a76","#a8fff0","#fff"]],
  "Arcano": [["#35146b","#d1278f","#5ef0ff"],["#0d3b6e","#2f8fff","#fff"],["#0d4a2c","#21c46b","#eaff8a"],["#6b2a05","#ff7a1a","#ffe6a0"]],
  "Infernal": [["#5a0500","#ff4a12","#ffd23f"],["#031d5a","#1676ff","#a8f4ff"],["#073d0c","#2ee63a","#eaffb0"],["#2c0546","#a21cff","#ffb8f5"]],
  "Espinhos de ferro": [["#3a3f48","#aab3c0","#ff3b4d"],["#5a3b12","#c9963f","#ffe9a8"],["#141414","#55555f","#b06bff"],["#6e2b17","#b8603a","#ffcf9e"]],
  "Engrenagens": [["#6b4a14","#d9a441","#fff0c0"],["#3d4650","#9fb0c2","#6ff"],["#5c2414","#c0603a","#ffd0a0"],["#1f3d34","#4f9c84","#d8ff9a"]],
};

function forma(g, pts, cor) {
  g.beginPath(); pts.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
  g.closePath(); g.fillStyle = cor; g.fill(); g.lineWidth = 2; g.strokeStyle = "#0009"; g.stroke();
}
const pt = (r, a) => [256 + c(a)*r, 256 + s(a)*r];
const bola = (g, r, a, raio, cor) => { g.beginPath(); g.arc(...pt(r,a), raio, 0, TAU); g.fillStyle = cor; g.fill(); };
const anel = (g, r, w, cor) => { g.beginPath(); g.arc(256,256,r,0,TAU); g.lineWidth = w; g.strokeStyle = cor; g.stroke(); };
// ponta/chama/folha saindo do ângulo a
const ponta = (g, a, r0, r1, larg, cor, curva=0) => forma(g, [pt(r0,a-larg), pt((r0+r1)/2,a-larg*.5+curva*.5), pt(r1,a+curva), pt((r0+r1)/2,a+larg*.5+curva*.5), pt(r0,a+larg)], cor);
const n = (q, fn) => { for (let i=0;i<q;i++) fn(i*TAU/q, i); };

export function desenhar(g, tipo, [a,b,d], p) {
  const f = p*TAU;
  g.lineJoin = "round";
  const metal = g.createLinearGradient(60,60,452,452);
  [[0,b],[.3,a],[.5,d],[.65,a],[1,b]].forEach(([o,k])=>metal.addColorStop(o,k));
  g.shadowColor="#000b"; g.shadowBlur=14; anel(g,196,30,metal); g.shadowBlur=0;
  anel(g,182,6,"#000a"); anel(g,184,2,d); anel(g,210,4,"#000a"); anel(g,207,1.5,d);
  g.beginPath(); g.arc(256,256,197,f,f+.9); g.lineWidth=8; g.strokeStyle="#ffffff55"; g.lineCap="round"; g.stroke();
  if (tipo === "Oceano") {
    for (let l=0;l<3;l++) { g.beginPath();
      for (let i=0;i<=160;i++) { const x=i/160*TAU; g.lineTo(...pt(196+l*14+s(x*(8+l)+(l%2?-f:f)*2)*9, x)); }
      g.lineWidth=11-l*3; g.strokeStyle=[a,b,d][l]; g.stroke(); }
    n(20,(x,i)=>bola(g,215+((p+i*.31)%1)*30, x, 5*(1-(p+i*.31)%1), d));
  } else if (tipo === "Sakura") {
    n(14,(x,i)=>{ const [cx,cy]=pt(208,x); g.save(); g.translate(cx,cy); g.rotate(s(f+i)*.5);
      for(let k=0;k<5;k++){ g.rotate(TAU/5); g.beginPath(); g.ellipse(0,-11,7,12,0,0,TAU); g.fillStyle=i%2?b:d; g.fill(); }
      g.beginPath(); g.arc(0,0,4,0,TAU); g.fillStyle=a; g.fill(); g.restore(); });
    n(18,(x,i)=>{ const q=(p+i*.23)%1; g.globalAlpha=1-q; bola(g,215+q*36, x+q*.4, 5, b); g.globalAlpha=1; });
  } else if (tipo === "Sombras") {
    g.shadowColor=b; g.shadowBlur=18;
    n(26,(x,i)=>ponta(g,x,195,232+18*s(f+i*2.1),.14,i%2?a:b,.22*s(f+i)));
    g.shadowBlur=0; n(5,(x,i)=>{ if (s(f*2+i*1.9)>-.6) { bola(g,210,x-.06,4,d); bola(g,210,x+.06,4,d); } });
  } else if (tipo === "Sangue") {
    n(22,(x,i)=>{ const q=(p+i*.37)%1, L=212+(i%4)*7+q*14; ponta(g,x,195,L,.09,a); bola(g,L-4,x,5*(1-q*.5),b); });
    anel(g,196,14,b); anel(g,192,3,d);
  } else if (tipo === "Vaga-lumes") {
    n(36,(x,i)=>ponta(g,x,200,230+(i%3)*8,.08,i%2?a:b,.05*s(f+i)));
    g.shadowColor=d; g.shadowBlur=18;
    n(14,(x,i)=>{ g.globalAlpha=.3+.7*s(f*2+i*1.7)**2; bola(g,222+s(f+i)*18, x+s(f+i*3)*.15, 4.5, d); });
    g.globalAlpha=1; g.shadowBlur=0;
  } else if (tipo === "Galáxia") {
    for(let k=0;k<3;k++) for(let j=0;j<40;j++) { g.globalAlpha=1-j/40; bola(g,190+j*.9+k*4, k*TAU/3+f/3+j*.04, 9-j*.18, k%2?a:b); }
    g.shadowColor=d; g.shadowBlur=10;
    n(40,(x,i)=>{ g.globalAlpha=Math.abs(s(f+i*2.4)); bola(g,188+(i*17)%52, x+f/40, 1.5+(i%3), d); });
    g.globalAlpha=1; g.shadowBlur=0;
  } else if (tipo === "Ossos") {
    n(20,(x)=>{ ponta(g,x,196,240,.035,b); bola(g,238,x-.03,6,b); bola(g,238,x+.03,6,b); });
    n(4,(x)=>{ const y=x+Math.PI/4; bola(g,212,y,22,b); bola(g,218,y-.04,5,"#000"); bola(g,218,y+.04,5,"#000"); bola(g,218,y-.04,2+s(f*2),d); bola(g,218,y+.04,2+s(f*2),d); });
  } else if (tipo === "Veneno") {
    n(18,(x,i)=>ponta(g,x,198,226+10*s(f+i),.11,a,.06));
    n(28,(x,i)=>{ const q=(p+i*.29)%1; bola(g,196+q*38, x+s(f+i)*.04, 3+9*s(q*Math.PI), i%2?b:d); });
    anel(g,196,10,b);
  } else if (tipo === "Selvagem") {
    for (let v=0; v<3; v++) {
      g.beginPath();
      for (let i=0;i<=200;i++) { const x=i/200*TAU; g.lineTo(...pt(198+s(x*7+v*2.1+f)*17, x)); }
      g.lineWidth = 8-v*2; g.strokeStyle = v===1 ? b : a; g.stroke();
    }
    n(22, (x,i) => ponta(g, x, 205, 236+s(f*2+i)*5, .07, i%2?a:b, s(f+i*1.7)*.14));
    n(7, (x,i) => { n(5, (y) => bola(g, 214, x+c(y+f)*.028, 5+s(y+f)*1, d)); bola(g,214,x,4,"#fc3"); });
  } else if (tipo === "Dragão") {
    n(30, (x,i) => ponta(g, x, 210, 232+14*(1+s(f*3+i*2.3)), .09, i%2?b:d, .08*s(f*2+i)));
    for (let l=0;l<3;l++) n(34, (x) => { g.beginPath(); g.arc(...pt(186+l*13, x+l*.09), 14, 0, TAU);
      g.fillStyle = l%2?a:b; g.fill(); g.lineWidth=2; g.strokeStyle="#0008"; g.stroke(); });
    for (const m of [-1,1]) ponta(g, -Math.PI/2+m*.55, 205, 254, .14, "#e9dcc0", m*.22);
    n(16, (x,i) => bola(g, 222+((p+i*.37)%1)*30, x+i, 4*(1-(p+i*.37)%1), d));
  } else if (tipo === "Cristais") {
    n(24, (x,i) => ponta(g, x, 190, 228+(i%3)*10, .09, i%2?b:a));
    n(12, (x,i) => bola(g, 236, x+f/12, 2+3*Math.abs(s(f+i)), d));
  } else if (tipo === "Tempestade") {
    for (let k=0;k<3;k++) { g.beginPath();
      for (let i=0;i<=60;i++) { const x=i/60*TAU; g.lineTo(...pt(205+k*9+s(i%60*12.9+k*5+Math.floor(p*9)*7.3)*16, x)); }
      g.shadowColor=b; g.shadowBlur=16; g.lineWidth=4-k; g.strokeStyle=k?b:d; g.stroke(); }
    g.shadowBlur=0;
  } else if (tipo === "Abismo") {
    n(12, (x,i) => { for (let j=0;j<12;j++) bola(g, 200+j*4.3, x+s(f+i+j*.35)*j*.022, 13-j, j%3?a:b); });
    n(6, (x,i) => { bola(g,197,x,10,d); bola(g,197,x+s(f+i)*.01,4,"#000"); });
  } else if (tipo === "Celestial") {
    n(16, (x,i) => ponta(g, x+f/16, 208, 236+12*s(f*2+i%2*3.14), .04, d));
    for (const m of [-1,1]) for (let j=0;j<8;j++) ponta(g, (m<0?Math.PI:0)-m*(j*.13-.4), 200, 254-j*4, .08, j%2?b:"#fff", -m*(.15+.06*s(f)));
  } else if (tipo === "Arcano") {
    g.font="24px serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillStyle=d; g.shadowColor=b; g.shadowBlur=12;
    n(16, (x,i) => g.fillText("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ"[i], ...pt(197, x+f/16)));
    n(3, (x) => { for (let j=0;j<14;j++) bola(g, 230, x-f/3-j*.045, 8-j*.55, b); });
    g.shadowBlur=0;
  } else if (tipo === "Infernal") {
    for (let l=0;l<3;l++) n(28, (x,i) => ponta(g, x+l*.11, 192, 250-l*18+s(f*(2+l)+i*2.7)*10, .12, [a,b,d][l], .14*s(f*2+i)));
  } else if (tipo === "Espinhos de ferro") {
    n(18, (x,i) => ponta(g, x, 205, 236+(i%2)*16, .1, b, .09));
    n(18, (x,i) => { bola(g,196,x+.17,7,b); bola(g,196,x+.17,3,i%3?"#222":d); });
    g.globalAlpha=.4+.5*s(f)**2; anel(g,182,6,d); g.globalAlpha=1;
  } else {
    n(8, (x,i) => { const giro = (i%2?-1:1)*f/10;
      const [cx,cy] = pt(218,x);
      forma(g, Array.from({length:40},(_,k) => { const y=k/40*TAU+giro, r=(k%4<2)?32:24; return [cx+c(y)*r, cy+s(y)*r]; }), i%2?a:b);
      bola(g,218,x,9,d); });
    anel(g,190,14,b);
  }
}
export function quadro(g, img, tipo, cores, p, aj={z:1,x:0,y:0}, propria=null) {
  g.clearRect(0,0,512,512);
  g.save();
  const mov = MOVIMENTOS[aj.mov];
  if (mov) {
    const [x,y,giro,ex,ey] = mov(p*TAU);
    g.translate(256+x, 256+y); g.rotate(giro); g.scale(.9*ex, .9*ey); g.translate(-256,-256);
  }
  if (img) {
    const k = Math.max(372/img.width, 372/img.height) * aj.z;
    g.save(); g.beginPath(); g.arc(256,256,186,0,TAU); g.clip();
    g.drawImage(img, 256-img.width*k/2+aj.x, 256-img.height*k/2+aj.y, img.width*k, img.height*k); g.restore();
  }
  vivo(g, p, propria ? moldura(propria, aj.furo) : (c) => desenhar(c, tipo, cores, p));
  g.restore();
}
