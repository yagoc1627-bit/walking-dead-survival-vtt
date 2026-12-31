const s = Math.sin, a = Math.abs, T = Math.PI*2;
// s = segundos. devolve [altura em quadrados, giro em graus, escalaX, escalaY]
export const PASSOS = {
  "Andar": (t) => [a(s(t*T))*.07, s(t*T)*4, 1, 1],
  "Correr": (t) => [a(s(t*T*1.6))*.18, s(t*T*1.6)*7, 1+.05*s(t*T*3.2), 1-.05*s(t*T*3.2)],
  "Cavalo (trote)": (t) => [a(s(t*T*1.4))**.7*.14, s(t*T*2.8)*3, 1, 1+.04*s(t*T*2.8)],
  "Cavalo (galope)": (t) => { const k = (t*2.1)%1, ar = k<.65 ? s(k/.65*Math.PI) : 0; return [ar*.3, s(k*T)*11, 1+.08*ar, 1-.06*ar]; },
  "Carroça": (t) => [a(s(t*23))*.025 + (s(t*5.3)>.93 ? .09 : 0), s(t*11)*1.3 + s(t*3.1)*1.5, 1, 1+.015*s(t*23)],
  "Barco": (t) => [s(t*2)*.07, s(t*1.4)*6, 1, 1],
  "Voar": (t) => [.35+s(t*4)*.15, s(t*2)*5, 1+.1*s(t*9), 1-.05*s(t*9)],
  "Rastejar": (t) => [0, s(t*5)*8, 1+.09*s(t*7), 1-.09*s(t*7)],
  "Furtivo": (t) => [a(s(t*3))*.03, s(t*3)*2, 1.05, .9],
  "Cambaleando": (t) => [a(s(t*4))*.05, s(t*2.6)*15 + s(t*5.7)*5, 1, 1],
  "Marcha": (t) => [a(s(t*T*1.8))**3*.12, 0, 1, 1],
  "Coelho": (t) => [a(s(t*5))*.4, s(t*5)*6, 1-.1*a(s(t*5)), 1+.14*a(s(t*5))],
};
