// ¿Y SI...? · motor 2D · textos como capa HTML encima del lienzo (el navegador los captura en cada cuadro).
// Títulos y cifras en Anton; subtítulos "cine": se arman palabra por palabra, la que suena iluminada y la clave
// (marcada con *asteriscos* en la narración) en recuadro.
import { ease, prog, clamp } from './dibujo.js';

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const marcar = (txt, acento) => esc(txt).replace(/\*([^*]+)\*/g, `<span class="clave" style="color:${acento}">$1</span>`);

export function crearTextos(raiz, W, H) {
  raiz.innerHTML = `<div id="vineta"></div><div id="titulo"></div><div id="subs"></div><div id="fuente"></div>`;
  const $ = (id) => raiz.querySelector('#' + id);
  const tit = $('titulo'), subs = $('subs'), fuente = $('fuente');
  raiz.style.setProperty('--u', (W / 1080).toFixed(4));
  let actual = null, grupos = [];
  return {
    escena(s, T, palabras, claves) {
      actual = s;
      const lineas = s.lineas || (s.texto ? [s.texto] : []);
      tit.innerHTML = lineas.map((l) => `<div>${marcar(l, T.accent)}</div>`).join('');
      tit.style.color = '#FFFFFF';
      fuente.textContent = s.fuente ? `Fuente: ${s.fuente}` : '';
      // grupos de hasta 4 palabras (cortes en pausas y puntuación)
      grupos = []; let g = [];
      palabras.forEach((p, i) => {
        g.push({ ...p, clave: claves.has(i) });
        const fin = /[.,;:!?]$/.test(p.w) || g.length >= 4 || (palabras[i + 1] && palabras[i + 1].t0 - p.t1 > 0.3);
        if (fin) { grupos.push(g); g = []; }
      });
      if (g.length) grupos.push(g);
      this.T = T;
    },
    update(tl, tv) { // tl: tiempo local de la escena; tv: tiempo de voz (tl - respiro)
      if (!actual) return;
      const k = ease.back(prog(tl, 0.05, 0.35));
      tit.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * k})`; tit.style.opacity = clamp(k * 1.5);
      let gi = grupos.findIndex((g) => tv >= g[0].t0 - 0.05 && tv <= g[g.length - 1].t1 + 0.35);
      if (gi < 0) { subs.innerHTML = ''; return; }
      subs.innerHTML = grupos[gi].filter((p) => tv >= p.t0 - 0.03).map((p) => {
        const suena = tv >= p.t0 && tv <= p.t1 + 0.05;
        const w = esc(p.w.replace(/\*/g, ''));
        if (p.clave) return `<span class="sub clave-sub" style="background:${this.T.accent}">${w}</span>`;
        return `<span class="sub${suena ? ' suena' : ''}">${w}</span>`;
      }).join(' ');
    },
  };
}
