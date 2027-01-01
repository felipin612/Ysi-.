// ¿Y SI...? · motor 2D · textos como capa HTML encima del lienzo (el navegador los captura en cada cuadro).
// Títulos y cifras en Anton; subtítulos "cine": se arman palabra por palabra, la que suena iluminada y la clave
// (marcada con *asteriscos* en la narración) en recuadro.
import { ease, prog, clamp } from './dibujo.js';

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const marcar = (txt, acento) => esc(txt).replace(/\*([^*]+)\*/g, `<span class="clave" style="color:${acento}">$1</span>`);

export function crearTextos(raiz, W, H) {
  raiz.innerHTML = `<div id="vineta"></div><div id="titulo"></div><div id="panel"></div><div id="subs"></div><div id="fuente"></div>`;
  const $ = (id) => raiz.querySelector('#' + id);
  const panel = $('panel');
  const tit = $('titulo'), subs = $('subs'), fuente = $('fuente');
  raiz.style.setProperty('--u', (W > H ? 0.84 : W / 1080).toFixed(4)); raiz.classList.toggle('ancho', W > H);
  let actual = null, grupos = [];
  return {
    escena(s, T, palabras, claves) {
      actual = s;
      const lineas = s.lineas || (s.texto ? [s.texto] : []);
      tit.innerHTML = lineas.map((l) => `<div>${marcar(l, T.accent)}</div>`).join('');
      tit.style.color = '#FFFFFF';
      const letras = Math.max(1, ...lineas.join(' ').replace(/\*/g, '').split(/\s+/).map((w) => w.length));
      tit.style.fontSize = `calc(var(--u) * ${Math.min(lineas.length > 2 ? 104 : 128, Math.floor((W > H ? 1900 : 900) / (letras * 0.5)))}px)`; // la palabra más larga siempre entra
      const tarj = (d, col) => `<div class="tarjeta" style="border-color:${col}"><div class="tt" style="color:${col}">${esc(d.titulo || '')}</div>${(d.puntos || []).map((q) => `<div class="tp">${esc(q)}</div>`).join('')}</div>`;
      panel.innerHTML = s.tipo === 'comparacion' ? tarj(s.a || {}, T.a3) + tarj(s.b || {}, T.a2) : s.tipo === 'numero' ? `<div class="cifra" style="color:${T.accent}"></div><div class="et">${esc(s.etiqueta || '')}</div>` : '';
      // 23/12: lista (hasta 4 ítems, uno por uno) y barras (hasta 3, crecen hasta su valor real; escala desde cero).
      const col = [T.accent, T.a2, T.a3, T.ok || '#38B26B'], cab = s.titulo ? `<div class="cab">${marcar(s.titulo, T.accent)}</div>` : '';
      if (s.tipo === 'lista') panel.innerHTML = cab + (s.items || []).slice(0, 4).map((q, i) => `<div class="fila"><span class="nro" style="background:${col[i % 4]}">${i + 1}</span><span>${esc(q)}</span></div>`).join('');
      if (s.tipo === 'barras') { const mx = Math.max(...s.datos.map((d) => Number(d.valor) || 0)) || 1; panel.innerHTML = cab + s.datos.map((d, i) => `<div class="fila"><div class="nb"><span>${esc(d.nombre)}</span><span>${esc(d.etiqueta_valor ?? Number(d.valor).toLocaleString('es-AR'))}</span></div><div class="riel"><div class="barra" data-v="${Math.max(0, Number(d.valor) || 0) / mx}" style="background:${col[i % 4]}"></div></div></div>`).join(''); }
      panel.className = { numero: 'num', lista: 'lis', barras: 'lis bar' }[s.tipo] || 'comp';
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
      [...panel.querySelectorAll('.tarjeta')].forEach((c, i) => { const q = ease.back(prog(tl, 0.1 + i * 0.35, 0.4)); c.style.transform = `translateY(${(1 - q) * 120}px) rotate(${i ? 2 : -2}deg) scale(${0.7 + 0.3 * q})`; c.style.opacity = clamp(q * 1.5); });
      const filas = [...panel.querySelectorAll('.fila')], paso = Math.max(0.3, (actual.dur || 4) * 0.6 / Math.max(1, filas.length));
      filas.forEach((c, i) => { const q = ease.back(prog(tl, 0.2 + i * paso, 0.35)); c.style.transform = `translateX(${(1 - q) * (i % 2 ? 260 : -260)}px) rotate(${i % 2 ? 0.8 : -0.8}deg)`; c.style.opacity = clamp(q * 1.5);
        const b = c.querySelector('.barra'); if (b) b.style.width = `${100 * Number(b.dataset.v) * ease.out(prog(tl, 0.35 + i * paso, 0.7))}%`; });
      const cif = panel.querySelector('.cifra');
      if (cif) { const v = Number(actual.valor || 0) * ease.out(prog(tl, 0.15, 0.9)); cif.textContent = (actual.prefijo || '') + v.toLocaleString('es-AR', { minimumFractionDigits: actual.decimales || 0, maximumFractionDigits: actual.decimales || 0 }) + (actual.sufijo || ''); }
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
