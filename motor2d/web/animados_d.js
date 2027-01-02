// ¿Y SI...? · motor 2D · dibujos animados propios, 4.ª tanda (02/01/2027: S073 flechita del surtidor, S074 la otra fila, L011 memoria).
// Mismo contrato que animados.js: función -> { g, ancho, update(tl) }. Planos, con contorno de tinta y deterministas.
import { TINTA, ease, prog, circulo, trazo, poligono, rectRedondo, rect, opacidad } from './dibujo.js';
import { G, arco, forma, caja, bola, ova, punto, cruza, cara } from './animados_b.js';
import { rr, flecha, nube } from './animados_c.js';

const PI = Math.PI, sen = Math.sin, cos = Math.cos, abs = Math.abs;
const en0 = (x) => Math.max(0.001, x);
const ver = (o, q) => { o.visible = q > 0.01; opacidad(o, Math.max(0, Math.min(1, q))); };
const entra = (o, tl, t0, d = 0.3, e = 1) => o.scale.setScalar(en0(e * ease.back(prog(tl, t0, d))));

// ---- piezas comunes ----
function auto(color = '#FF5A5F', { boca = null, e = 1 } = {}) { // mira a la derecha
  const k = G(), r = []; k.add(forma([[-186, -44], [-190, 18], [-120, 40], [-66, 104], [66, 104], [118, 40], [184, 20], [188, -44]], color, 0, 13), forma([[-92, 42], [-54, 88], [-8, 88], [-8, 42]], '#BFE6FF', 0.02, 8), forma([[10, 42], [10, 88], [56, 88], [92, 42]], '#BFE6FF', 0.02, 8), punto(13, '#FFD23F', 168, 0, 0.03));
  for (const x of [-106, 106]) { const w = G(); w.add(circulo(44, TINTA, 0, 32), circulo(23, '#D6DEE6', 0.01, 24), rect(8, 40, TINTA, 0.02)); cruza(k, w, x, -48, 0.04); r.push(w); }
  if (boca) { k.f = cara(boca, 0.62); cruza(k, k.f, 130, 8, 0.05); }
  k.scale.setScalar(e); k.rueda = (a) => r.forEach((w) => { w.rotation.z = -a; }); return k;
}
function surtidor(e = 1, color = '#E5484D') {
  const k = G(); k.add(rr(128, 210, 18, color, 0, 12), rr(88, 62, 10, '#F4F7FB', 0.02, 8), caja(-84, -128, 84, -104, '#5B6078', 0.01, 11)); k.children[1].position.y = 54;
  k.add(trazo([[70, 60], [112, 50], [112, -50], [92, -74], [84, -30]], 26, TINTA, -0.02), trazo([[70, 60], [112, 50], [112, -50], [92, -74], [84, -30]], 11, '#8A93AD', -0.01)); k.scale.setScalar(e); return k;
}
const lluvia = (g, n = 12, w = 260, h = 260) => { const r = [...Array(n)].map((_, i) => { const o = trazo([[0, 0], [-9, -36]], 9, '#7CCBFF', 0.5); g.add(o); return [o, -w + ((i * 137) % (2 * w)), (i * 0.37) % 1]; }); return (tl) => r.forEach(([o, x, f]) => { const q = (tl * 1.5 + f) % 1; o.position.set(x - 40 * q, h - 2 * h * q, 0.5); }); };
function hoja(w = 250, h = 320, n = 5) { const k = G(); k.add(caja(-w / 2, -h / 2, w / 2, h / 2, '#FFFFFF', 0, 12)); k.li = []; for (let i = 0; i < n; i++) { const o = G(), l = w - 64 - (i % 3 === 2 ? 60 : 0); const t = trazo([[0, 0], [l, 0]], 11, '#8A93AD', 0); o.add(t); cruza(k, o, -w / 2 + 32, h / 2 - 50 - i * 44, 0.02); k.li.push(o); } return k; }
function lapiz() { const k = G(); k.add(forma([[0, 0], [34, 50], [-10, 62]], '#F4D9B0', 0, 9), forma([[34, 50], [-10, 62], [30, 190], [74, 178]], '#FFD23F', 0, 11), forma([[30, 190], [74, 178], [82, 206], [38, 218]], '#FF8FA3', 0.01, 10), punto(7, TINTA, 4, 8, 0.02)); return k; }
function gente(color = '#3FA9E0', boca = 'seria', e = 1) { const k = G(); k.add(forma([[-46, -120], [-54, -20], [-30, 14], [30, 14], [54, -20], [46, -120]], color, 0, 11), bola(50, '#F2C79B', 0, 62, 0.02, 10)); k.f = cara(boca, 0.62); cruza(k, k.f, 0, 72, 0.05); k.scale.setScalar(e); return k; }
function caja_super(color = '#4CB963') { const k = G(); k.add(caja(-70, -70, 70, 26, color, 0, 12), caja(-84, 26, 84, 46, '#F4F7FB', 0.01, 10), rr(52, 40, 6, '#2B2F3F', 0.02, 8)); k.children[2].position.set(0, 82, 0.02); return k; }
const signo = (s, color = '#FF5A5F', e = 1) => { const k = G(), pts = s === 'si' ? [[-42, 0], [-10, -34], [52, 44]] : null; if (pts) k.add(trazo(pts, 44, TINTA, 0), trazo(pts, 24, color, 0.01)); else for (const p of [[[-38, -38], [38, 38]], [[-38, 38], [38, -38]]]) k.add(trazo(p, 44, TINTA, 0)); if (!pts) for (const p of [[[-38, -38], [38, 38]], [[-38, 38], [38, -38]]]) k.add(trazo(p, 24, color, 0.01)); k.scale.setScalar(e); return k; };
const interroga = (color = '#FFD23F', e = 1) => { const k = G(), p = [...arco(0, 34, 36, 36, PI, -PI * 0.28, 16), [4, -6], [0, -30]]; k.add(trazo(p, 42, TINTA, 0), trazo(p, 22, color, 0.01), punto(23, TINTA, 0, -72, 0), punto(13, color, 0, -72, 0.01)); k.scale.setScalar(e); return k; };

// ---- S073: la flechita del surtidor ----
function flecha_surtidor() {
  const g = G(); g.add(rr(430, 250, 60, '#20243A', 0, 14)); const s = surtidor(0.72); cruza(g, s, -70, 0, 0.1); const f = flecha(150, '#FFD23F', 44); cruza(g, f, 118, 0, 0.2); const ll = lluvia(g, 9, 250, 230);
  return { g, ancho: 480, update(tl) { ll(tl); f.scale.setScalar(en0(ease.back(prog(tl, 0.45, 0.35)) * (1 + 0.09 * sen(tl * 7)))); f.position.x = 118 + 10 * sen(tl * 7); } };
}
function tablero_flecha() {
  const g = G(); g.add(forma([...arco(0, -60, 260, 220, 0, PI, 30)], '#20243A', 0, 14)); g.add(trazo(arco(0, -40, 176, 150, PI * 0.12, PI * 0.88, 30), 13, '#F4F7FB', 0.02)); for (let i = 0; i <= 4; i++) { const a = PI * (0.88 - 0.19 * i); g.add(trazo([[cos(a) * 176, -40 + sen(a) * 150], [cos(a) * 138, -40 + sen(a) * 117]], 13, i ? '#F4F7FB' : '#FF5A5F', 0.03)); }
  const ag = G(); ag.add(trazo([[0, 0], [0, 108]], 16, '#FF5A5F', 0)); cruza(g, ag, 0, -40, 0.05); g.add(punto(20, '#FF5A5F', 0, -40, 0.06)); const s = surtidor(0.26); cruza(g, s, 96, 2, 0.05); const f = flecha(46, '#FFD23F', 16); cruza(g, f, 152, 2, 0.07); const a = G(); a.add(trazo(arco(0, 0, 78, 62, 0, PI * 2, 36), 20, TINTA, 0), trazo(arco(0, 0, 78, 62, 0, PI * 2, 36), 11, '#FFD23F', 0.01)); cruza(g, a, 118, 0, 0.1);
  return { g, ancho: 540, update(tl) { ag.rotation.z = 0.75 - 0.5 * ease.inOut(prog(tl, 0.1, 0.9)) + 0.03 * sen(tl * 9); const q = ease.back(prog(tl, 0.6, 0.35)); a.scale.setScalar(en0(q * (1 + 0.08 * sen(tl * 7)))); } };
}
function auto_tapa() {
  const g = G(), a = auto('#3FA9E0'); cruza(g, a, 0, 0, 0); const t = G(); t.add(rr(40, 40, 8, '#F4F7FB', 0, 9), punto(8, TINTA, 0, 0, 0.02)); cruza(g, t, -138, 2, 0.1); const f = flecha(140, '#FFD23F', 40); g.add(f); f.rotation.z = -PI / 2;
  return { g, ancho: 440, update(tl) { a.position.y = 3 * sen(tl * 12); t.position.y = 2 + a.position.y; f.position.set(-138, 150 + 16 * sen(tl * 7), 0.2); entra(f, tl, 0.4); t.scale.x = en0(1 - 0.55 * ease.inOut(prog(tl, 1.1, 0.4))); } };
}
function auto_lluvia() {
  const g = G(), a = auto('#FF8A3D', { e: 0.95 }), n = nube(1.9, '#8A93AD'), n2 = nube(1.5, '#B4B9C9'); cruza(g, n, -60, 220, 0.3); cruza(g, n2, 130, 240, 0.25); cruza(g, a, 0, -60, 0.1); const ll = lluvia(g, 14, 250, 210);
  return { g, ancho: 500, update(tl) { ll(tl); a.rueda(tl * 9); a.position.set(-240 * (1 - ease.out(prog(tl, 0, 0.9))), -60 + 3 * sen(tl * 16), 0.1); n.position.x = -60 + 14 * sen(tl); } };
}
function surtidor_lejos() { // la tapa queda del otro lado: la manguera no llega
  const g = G(), s = surtidor(0.95), a = auto('#FF8A3D', { e: 0.82 }); cruza(g, s, -210, -4, 0); cruza(g, a, 90, -30, 0.1); const t = G(); t.add(rr(34, 34, 8, '#F4F7FB', 0, 8), punto(7, TINTA, 0, 0, 0.02)); cruza(g, t, 200, -24, 0.2); const x = signo('no', '#FF5A5F', 0.9); cruza(g, x, 90, 150, 0.3); const f = flecha(110, '#FFD23F', 32); cruza(g, f, 200, 70, 0.3); f.rotation.z = -PI / 2;
  return { g, ancho: 560, update(tl) { a.position.y = -30 + 2 * sen(tl * 14); f.position.y = 76 + 12 * sen(tl * 7); entra(f, tl, 0.4); entra(x, tl, 0.9, 0.3, 0.9); x.rotation.z = 0.12 * sen(tl * 8); } };
}
function nube_empapa() {
  const g = G(), p = gente('#FF8A3D', 'triste', 1.15), n = nube(2.2, '#8A93AD'); cruza(g, p, 0, -90, 0.1); cruza(g, n, -10, 170, 0.3); const ch = ova(130, 22, '#7CCBFF', 0, -236, 0, 8); g.add(ch); const ll = lluvia(g, 14, 120, 200);
  return { g, ancho: 380, update(tl) { ll(tl); p.f.vive(tl); p.position.x = 5 * sen(tl * 30); ch.scale.x = 0.5 + 0.5 * prog(tl, 0, 1.6); n.position.x = -10 + 10 * sen(tl * 2); } };
}
function memo_escribe() {
  const g = G(), h = hoja(290, 360, 6), l = lapiz(); cruza(g, h, 0, 0, 0); g.add(l); const go = [0, 1, 2].map((i) => { const o = bola(11, '#7CCBFF', 0, 0, 0.3, 6); g.add(o); return o; });
  return { g, ancho: 420, update(tl) { const q = (tl * 1.7) % 7, k = Math.min(5, Math.floor(q)), f = Math.min(1, q - Math.floor(q)); h.li.forEach((o, i) => { o.scale.x = en0(i < k ? 1 : i === k ? f : 0); }); l.position.set(-113 + 226 * f, 130 - k * 44 + 6 * sen(tl * 30), 0.2); go.forEach((o, i) => { const c = (tl * 0.9 + i / 3) % 1; o.position.set(-120 + i * 130, 210 - 420 * c, 0.3); }); } };
}
function memo_dibujo() { // auto visto de arriba con la tapita abierta, versión propia
  const g = G(); g.add(caja(-170, -210, 170, 210, '#FFF6DC', 0, 13)); const a = G(); a.add(rr(150, 270, 58, '#9FD3F5', 0, 11), rr(104, 54, 16, '#F4F7FB', 0.02, 8), rr(104, 40, 14, '#F4F7FB', 0.02, 8)); a.children[1].position.y = 56; a.children[2].position.y = -78; cruza(g, a, 0, 0, 0.05); const t = forma([[0, 0], [66, 20], [66, -16], [0, -36]], '#FFD23F', 0, 10); cruza(g, t, 84, -66, 0.1); const f = flecha(110, '#FF5A5F', 32); g.add(f); f.rotation.z = PI;
  return { g, ancho: 430, update(tl) { t.scale.x = en0(ease.back(prog(tl, 0.5, 0.4))); f.position.set(232 + 12 * sen(tl * 7), -68, 0.3); entra(f, tl, 0.8); g.rotation.z = 0.02 * sen(tl * 2); } };
}
function memo_buzon() {
  const g = G(), h = hoja(170, 210, 3), b = G(); cruza(g, h, 0, 0, 0.1); b.add(caja(-170, -150, 170, 10, '#5B6078', 0, 14), caja(-100, -30, 100, -10, TINTA, 0.01, 6)); cruza(g, b, 0, -60, 0.2); const q1 = interroga('#FFD23F', 0.9); cruza(g, q1, 150, 130, 0.3);
  return { g, ancho: 440, update(tl) { const q = ease.inOut(prog(tl, 0.35, 0.6)); h.position.y = 190 - 230 * q; h.rotation.z = 0.12 * (1 - q); entra(q1, tl, 1.5, 0.3, 0.9); q1.rotation.z = 0.15 * sen(tl * 5); } };
}
function auto_estrena() {
  const g = G(), a = auto('#4CB963', { boca: 'feliz' }); cruza(g, a, 0, -40, 0.1); const c = G(); c.add(rr(150, 96, 20, '#20243A', 0, 11)); const s = surtidor(0.25, '#E5484D'), f = flecha(58, '#FFD23F', 20); cruza(c, s, -30, 0, 0.05); cruza(c, f, 32, 0, 0.06); cruza(g, c, 0, 150, 0.2);
  const pap = [...Array(10)].map((_, i) => { const o = rect(20, 12, ['#FF5A5F', '#FFD23F', '#3FA9E0', '#FFFFFF'][i % 4], 0.3); g.add(o); return o; });
  return { g, ancho: 440, update(tl) { a.f.vive(tl); a.rueda(tl * 5); a.position.y = -40 + 4 * sen(tl * 13); entra(c, tl, 0.45); pap.forEach((o, i) => { const q = (tl * 0.6 + i / 10) % 1; o.position.set(-220 + i * 48, 240 - 420 * q, 0.3); o.rotation.z = tl * 5 + i; }); } };
}
function medalla_vacia() {
  const g = G(), v = G(); v.add(rr(330, 330, 20, '#8A5A34', 0, 14), rr(260, 260, 8, '#F4E7CF', 0.01, 8)); g.add(v); const m = G(); m.add(forma([[-64, 150], [-20, 150], [14, 40], [-30, 40]], '#3FA9E0', 0, 10), forma([[64, 150], [20, 150], [-14, 40], [30, 40]], '#FF5A5F', 0.01, 10), bola(68, '#FFD23F', 0, -10, 0.02, 11)); cruza(g, m, 0, -20, 0.1); const t = trazo([[-60, -70], [60, 60]], 10, '#C9B48E', 0.05); const q0 = interroga('#FF5A5F', 1.3); cruza(g, q0, 0, 14, 0.2); g.add(t); t.visible = false;
  return { g, ancho: 420, update(tl) { const q = prog(tl, 0.7, 0.35); m.position.y = -20 - 420 * q * q; m.rotation.z = 0.7 * q; ver(m, 1 - q); entra(q0, tl, 1.05, 0.3, 1.3); v.rotation.z = 0.03 * sen(tl * 3); } };
}
function microfono_podcast() {
  const g = G(); g.add(trazo([[0, -60], [0, -190]], 34, TINTA, 0), trazo([[0, -60], [0, -190]], 15, '#8A93AD', 0.01), caja(-90, -214, 90, -186, '#5B6078', 0.02, 11), trazo(arco(0, 40, 116, 120, PI, PI * 2, 24), 32, TINTA, 0), trazo(arco(0, 40, 116, 120, PI, PI * 2, 24), 14, '#8A93AD', 0.01), rr(140, 230, 70, '#FF5A5F', 0.05, 13)); g.children[5].position.y = 66; for (let i = 0; i < 3; i++) g.add(trazo([[-44, 130 - i * 34], [44, 130 - i * 34]], 10, '#20243A', 0.08)); const f = cara('abierta', 0.8); cruza(g, f, 0, 30, 0.1);
  const on = [0, 1, 2].flatMap((i) => [1, -1].map((s) => { const o = trazo(arco(0, 0, 60, 84, -0.75, 0.75, 12), 15, '#FFD23F', 0.02); o.scale.x = s; g.add(o); return [o, s, i]; }));
  return { g, ancho: 480, update(tl) { f.vive(tl); on.forEach(([o, s, i]) => { const q = (tl * 1.1 + i / 3) % 1; o.position.set(s * (80 + 90 * q), 66, 0.02); o.scale.set(s * (0.7 + 0.5 * q), 0.7 + 0.5 * q, 1); o.material.opacity = 1 - q; }); } };
}

// ---- S074: la otra fila ----
function filas_carrera() {
  const g = G(), cj = [-140, 140].map((x, i) => { const c = caja_super(i ? '#4CB963' : '#FF5A5F'); cruza(g, c, x, 190, 0); c.scale.setScalar(0.8); return c; }); const a = ['#3FA9E0', '#FF8A3D', '#A06CD5'].map((c, i) => { const p = gente(c, 'triste', 0.72); cruza(g, p, -140, 70 - i * 118, 0.1 + i * 0.05); return p; }); const b = ['#FFD23F', '#4CB963', '#FF8FA3', '#3FA9E0'].map((c) => { const p = gente(c, 'feliz', 0.72); g.add(p); return p; });
  return { g, ancho: 520, update(tl) { a.forEach((p, i) => { p.f.vive(tl + i); p.position.x = -140 + 3 * sen(tl * 24 + i); }); b.forEach((p, i) => { p.f.vive(tl + i * 0.6); const q = (tl * 0.42 + i / 4) % 1; p.position.set(140, -220 + 330 * q + 7 * abs(sen(tl * 11 + i)), 0.9 - 0.6 * q); ver(p, Math.min(1, Math.min(q * 8, (1 - q) * 6))); }); cj[1].position.y = 190 + 3 * sen(tl * 20); } };
}
function carrito_maldito() {
  const g = G(), c = G(); c.add(forma([[-120, 70], [140, 70], [104, -50], [-92, -50]], '#D6DEE6', 0, 13)); for (let i = 1; i < 5; i++) c.add(trazo([[-120 + i * 52, 64], [-92 + i * 40, -46]], 8, TINTA, 0.01)); c.add(trazo([[-120, 70], [-176, 104], [-204, 104]], 22, TINTA, 0.02), trazo([[-92, -50], [-70, -96], [100, -96]], 15, TINTA, 0)); const r = [-60, 84].map((x) => { const w = bola(21, '#8A93AD', x, -124, 0.03, 9); c.add(w); return w; }); const f = cara('triste', 1); cruza(c, f, 10, 26, 0.1); cruza(g, c, 0, -40, 0.1);
  const n = nube(1.5, '#8A6BC8'); cruza(g, n, 10, 180, 0.3); const ry = [[-30, 130], [70, 130]].map(([x, y]) => { const k = forma([[0, 0], [30, 0], [14, -32], [36, -32], [-8, -92], [6, -46], [-16, -46]], '#FFD23F', 0, 8); cruza(g, k, x, y, 0.25); return k; });
  return { g, ancho: 440, update(tl) { f.vive(tl); c.rotation.z = 0.05 * sen(tl * 14); c.position.x = 6 * sen(tl * 9); n.position.x = 10 + 12 * sen(tl * 2); ry.forEach((k, i) => { k.visible = Math.floor(tl * 4 + i) % 2 === 0; }); } };
}
function tres_cajas() {
  const g = G(), cs = ['#FF5A5F', '#FFD23F', '#4CB963'].map((c, i) => { const k = caja_super(c); cruza(g, k, -190 + i * 190, 60, 0); k.scale.setScalar(0.95); return k; }); const p = gente('#3FA9E0', 'seria', 0.95); g.add(p); const a = G(); a.add(trazo(arco(0, 0, 104, 110, 0, PI * 2, 40), 24, TINTA, 0), trazo(arco(0, 0, 104, 110, 0, PI * 2, 40), 13, '#FFFFFF', 0.01)); cruza(g, a, 0, 60, 0.2);
  return { g, ancho: 590, update(tl) { p.f.vive(tl); const q = tl < 1.5 ? 190 * sen(tl * 4.2) : 0; p.position.set(q * (tl < 1.5 ? 1 : 0), -150 + 6 * abs(sen(tl * 10)), 0.3); entra(a, tl, 1.5); cs.forEach((k, i) => { k.position.y = 60 + 5 * sen(tl * 4 + i); }); } };
}
function ruleta_tercio() {
  const g = G(), r = G(); r.add(circulo(206, TINTA, 0, 60)); ['#4CB963', '#FF5A5F', '#FF8A3D'].forEach((c, i) => { const a0 = PI / 2 - PI / 3 + i * PI * 2 / 3; r.add(poligono([[0, 0], ...arco(0, 0, 192, 192, a0, a0 + PI * 2 / 3, 26)], c, 0.01), trazo([[0, 0], [cos(a0) * 192, sen(a0) * 192]], 12, TINTA, 0.02)); }); const si = signo('si', '#FFFFFF', 0.95); cruza(r, si, 0, 116, 0.05); const sg = [si, ...[PI * 7 / 6, -PI / 6].map((a) => { const x = signo('no', '#FFFFFF', 0.85); cruza(r, x, cos(a) * 112, sen(a) * 112, 0.05); return x; })]; r.add(bola(26, '#FFFFFF', 0, 0, 0.06, 9)); g.add(r); const pu = forma([[-34, 250], [34, 250], [0, 180]], '#FFD23F', 0.2, 12); g.add(pu);
  return { g, ancho: 440, update(tl) { const q = ease.out(prog(tl, 0.05, 1.9)); r.rotation.z = -(PI * 6 + PI * 2 / 3) * q; sg.forEach((o) => { o.rotation.z = -r.rotation.z; }); pu.rotation.z = tl < 1.9 ? 0.05 * sen(tl * 40) : 0; } };
}
function podio_filas() { // dos ganan, la tuya no
  const g = G(), pz = [[-180, '#4CB963', 'feliz', 250], [0, '#3FA9E0', 'triste', 90], [180, '#FF8A3D', 'feliz', 210]].map(([x, c, b, h]) => { const k = G(), base = caja(-74, 0, 74, h, c, 0, 12), p = gente(c, b, 0.72); k.add(base); cruza(k, p, 0, h + 92, 0.1); cruza(g, k, x, -230, 0); return { k, p, base, h }; });
  return { g, ancho: 570, update(tl) { pz.forEach(({ p, base, h }, i) => { p.f.vive(tl + i); const q = en0(ease.out(prog(tl, 0.1, i === 1 ? 0.5 : 1))); base.scale.y = q; p.position.y = h * q + 92 + (i === 1 ? 0 : 12 * abs(sen(tl * 7 + i))); }); } };
}
function ojos_ruta() {
  const g = G(), ruta = forma([[-250, -220], [250, -220], [46, 60], [-46, 60]], '#4A4F63', 0, 12); g.add(ruta); const ry = [0, 1, 2, 3].map(() => { const o = rect(16, 60, '#FFFFFF', 0.05); g.add(o); return o; }); const oj = [-96, 96].map((x) => { const k = G(); k.add(ova(84, 92, '#FFFFFF', 0, 0, 0, 13)); k.p = punto(36, TINTA, 0, 0, 0.05); k.p.add(punto(11, '#FFFFFF', 12, 12, 0.01)); k.add(k.p); cruza(g, k, x, 130, 0.2); return k; });
  return { g, ancho: 520, update(tl) { ry.forEach((o, i) => { const q = (tl * 0.9 + i / 4) % 1, e = q * q; o.position.set(0, 50 - 260 * e, 0.05); o.scale.set(0.3 + 1.1 * e, 0.2 + 1.1 * e, 1); }); const d = sen(tl * 3.4); oj.forEach((k, i) => { k.p.position.set(36 * d, -18, 0.05); k.scale.y = (tl % 2.4) > 2.28 ? 0.1 : 1; k.position.y = 130 + 5 * sen(tl * 3 + i); }); } };
}
function tele_transito() {
  const g = G(); g.add(rr(440, 300, 26, '#2B2F3F', 0, 14), rr(390, 250, 10, '#8FD0F5', 0.01, 6), rect(390, 130, '#5B6078', 0.03)); g.children[2].position.y = -60; const ra = [0, 1, 2, 3].map(() => { const o = rect(50, 10, '#FFFFFF', 0.04); g.add(o); return o; }); const a = auto('#FF5A5F', { e: 0.36 }), b = auto('#FFD23F', { e: 0.36 }); g.add(a, b); const pa = forma([[-80, -240], [80, -240], [46, -166], [-46, -166]], '#2B2F3F', -0.05, 12); g.add(pa); const ca = [-150, 0, 150].map((x, i) => { const k = bola(44, ['#8A5A34', '#20243A', '#C98A3D'][i], x, -250, 0.3, 10); g.add(k); return k; });
  return { g, ancho: 500, update(tl) { ra.forEach((o, i) => { o.position.set(190 - ((tl * 200 + i * 98) % 390), -60, 0.04); ver(o, abs(o.position.x) > 165 ? 0 : 1); }); a.rueda(tl * 9); b.rueda(tl * 9); a.position.set(-60 + 50 * sen(tl * 1.6), -14, 0.05); b.position.set(70 - 40 * sen(tl * 1.2), -92, 0.06); ca.forEach((k, i) => { k.position.y = -250 + 5 * sen(tl * 5 + i * 2); }); } };
}
function carriles(g) { const k = G(); k.add(caja(-280, -130, 280, 130, '#4A4F63', 0, 12)); const r = [...Array(6)].map(() => { const o = rect(56, 11, '#FFFFFF', 0.02); k.add(o); return o; }); k.va = (tl, v = 170) => r.forEach((o, i) => { const x = 280 - ((tl * v + i * 100) % 600); o.position.set(x, 0, 0.02); o.visible = abs(x) < 245; }); g.add(k); return k; }
function dedo_carril() {
  const g = G(), c = carriles(g), a = auto('#3FA9E0', { boca: 'triste', e: 0.58 }), b = auto('#FFD23F', { e: 0.58 }); cruza(g, a, -90, -66, 0.3); cruza(g, b, 0, 68, 0.1); const f = flecha(140, '#FF5A5F', 42); g.add(f); const li = [0, 1, 2].map((i) => { const o = trazo([[0, 0], [70, 0]], 11, '#FFFFFF', 0.1); g.add(o); return o; });
  return { g, ancho: 600, update(tl) { c.va(tl); a.f.vive(tl); a.rueda(tl * 7); b.rueda(tl * 14); const x = -60 + 130 * ease.inOut(prog(tl, 0.2, 1.6)) + 8 * sen(tl * 5); b.position.x = x; f.position.set(x + 20 + 14 * sen(tl * 8), 176, 0.2); li.forEach((o, i) => { o.position.set(x - 190 - ((tl * 200 + i * 40) % 60), 40 + i * 28, 0.1); o.visible = o.position.x > -270; }); } };
}
function auto_tortuga() {
  const g = G(), t = G(), ca = G(); ca.add(forma([...arco(0, 0, 170, 130, 0, PI, 26)], '#4CB963', 0, 14)); for (const [x, y] of [[-76, 52], [0, 82], [76, 52]]) ca.add(punto(25, '#2F8F48', x, y, 0.02)); const pa = [-96, 84].map((x) => { const o = ova(36, 30, '#8FD694', x, -18, -0.02, 10); t.add(o); return o; }); const h = G(); h.add(bola(62, '#8FD694', 0, 0, 0, 12)); h.f = cara('feliz', 0.72); cruza(h, h.f, 6, 14, 0.05); cruza(t, h, 210, 54, 0.05); t.add(ca); const r = [-96, 84].map((x) => { const w = G(); w.add(circulo(40, TINTA, 0, 32), circulo(21, '#D6DEE6', 0.01, 24), rect(7, 36, TINTA, 0.02)); cruza(t, w, x, -40, 0.06); return w; }); cruza(g, t, -30, -10, 0.1); g.add(trazo([[-280, -96], [280, -96]], 15, TINTA, 0));
  return { g, ancho: 580, update(tl) { h.f.vive(tl); r.forEach((w) => { w.rotation.z = -tl * 1.6; }); t.position.set(-70 + 24 * tl, -10 + 4 * sen(tl * 4), 0.1); h.position.x = 206 + 10 * sen(tl * 3); pa.forEach((o, i) => { o.position.y = -18 + 5 * sen(tl * 4 + i * 2); }); } };
}
function autos_pasan() {
  const g = G(), c = carriles(g), yo = auto('#3FA9E0', { boca: 'feliz', e: 0.5 }); cruza(g, yo, 0, -66, 0.3); const ot = ['#FFD23F', '#FF5A5F', '#4CB963'].map((k) => { const a = auto(k, { e: 0.4 }); g.add(a); return a; });
  return { g, ancho: 600, update(tl) { c.va(tl); yo.f.vive(tl); yo.rueda(tl * 9); ot.forEach((a, i) => { a.rueda(tl * 8); const x = tl < 1.5 ? 420 - 620 * prog(tl, 0.05 + i * 0.16, 0.85) : i ? -900 : -300 + 130 * (tl - 1.5); a.position.set(x, 66, 0.1); a.visible = abs(x) < 215; }); } };
}
function auto_fantasma() {
  const g = G(), c = carriles(g), yo = auto('#3FA9E0', { e: 0.56 }); cruza(g, yo, 110, -64, 0.3); const a = auto('#F4F7FB', { boca: 'triste', e: 0.56 }); g.add(a); const o = [0, 1, 2].map((i) => { const k = nube(0.5, '#F4F7FB'); g.add(k); return k; });
  return { g, ancho: 600, update(tl) { c.va(tl); yo.rueda(tl * 9); a.f.vive(tl); const q = prog(tl, 0.3, 1.7); a.position.set(90 - 240 * q, 66 + 8 * sen(tl * 5), 0.2); ver(a, 1 - 0.78 * q); o.forEach((k, i) => { const z = prog(tl, 0.9 + i * 0.35, 0.9); k.position.set(a.position.x - 40 + i * 50, 120 + 70 * z, 0.35); ver(k, z > 0 && z < 1 ? 0.8 * sen(z * PI) : 0); }); } };
}
function fila_unica() {
  const g = G(), cs = ['#FF5A5F', '#FFD23F', '#4CB963'].map((c, i) => { const k = caja_super(c); cruza(g, k, -190 + i * 190, 180, 0); k.scale.setScalar(0.78); return k; }); const ca = [[190, -210], [-190, -210], [-190, -70], [60, -70], [0, 20]]; const lu = []; for (let i = 0; i < 4; i++) { const [a, b] = [ca[i], ca[i + 1]], n = 24; for (let j = 0; j < n; j++) lu.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } g.add(trazo([[-256, -140], [130, -140]], 15, '#FFD23F', 0.02)); const ps = ['#3FA9E0', '#FF8A3D', '#A06CD5', '#FF8FA3', '#4CB963', '#FFD23F'].map((c) => { const p = gente(c, 'feliz', 0.46); g.add(p); return p; });
  return { g, ancho: 580, update(tl) { ps.forEach((p, i) => { p.f.vive(tl + i); const q = (tl * 0.14 + i / 6) % 1, k = Math.floor(tl * 0.14 + i / 6) + i; let x, y; if (q < 0.8) { [x, y] = lu[Math.min(95, Math.floor(q / 0.8 * 95))]; } else { const z = (q - 0.8) / 0.2; x = 0 + (-190 + (k % 3) * 190) * z; y = 20 + 70 * z; } p.position.set(x, y + 5 * abs(sen(tl * 10 + i)), 0.9 - (y + 220) / 600); ver(p, Math.min(1, (1 - q) * 14, q * 14)); }); cs.forEach((k, i) => { k.position.y = 180 + 3 * sen(tl * 6 + i); }); } };
}
export const ANIMADOS_D = { flecha_surtidor, tablero_flecha, auto_tapa, auto_lluvia, surtidor_lejos, nube_empapa, memo_escribe, memo_dibujo, memo_buzon, auto_estrena, medalla_vacia, microfono_podcast, filas_carrera, carrito_maldito, tres_cajas, ruleta_tercio, podio_filas, ojos_ruta, tele_transito, dedo_carril, auto_tortuga, autos_pasan, auto_fantasma, fila_unica };

// ---- L011: por qué tu memoria te miente (16:9) ----
function cabeza_recuerdo() { // dentro de la cabeza, un recuerdo que cambia de forma
  const g = G(), c = G(); c.add(forma([...arco(0, 30, 190, 180, -PI * 0.18, PI * 1.12, 34), [-150, -120], [-90, -220], [80, -220], [96, -140], [176, -130], [214, -40]], '#F2C79B', 0, 14)); g.add(c); const n = G(); n.add(bola(112, '#FFF6DC', 0, 0, 0, 11)); cruza(g, n, -10, 66, 0.1);
  const fs = [caja(-40, -40, 40, 40, '#3FA9E0', 0, 10), bola(46, '#FF5A5F', 0, 0, 0, 10), forma([[0, 56], [52, -36], [-52, -36]], '#FFD23F', 0, 10)]; fs.forEach((f) => cruza(n, f, 0, 0, 0.1));
  return { g, ancho: 440, update(tl) { const q = tl * 0.9, k = Math.floor(q) % 3, r = q % 1; fs.forEach((f, i) => { f.visible = i === k; f.scale.setScalar(en0(ease.back(Math.min(1, r * 3.5)))); f.rotation.z = 0.2 * sen(tl * 3); }); c.rotation.z = 0.02 * sen(tl * 2); n.scale.setScalar(1 + 0.03 * sen(tl * 6)); } };
}
function vidrio_roto() {
  const g = G(), P = [[[-170, -190], [-30, -190], [-10, 10], [-170, -40]], [[-30, -190], [170, -190], [170, -60], [-10, 10]], [[170, -60], [170, 190], [40, 190], [-10, 10]], [[40, 190], [-170, 190], [-170, 60], [-10, 10]], [[-170, 60], [-170, -40], [-10, 10]]]; const ps = P.map((p) => { const k = forma(p, '#BFE6FF', 0, 8); g.add(k); return [k, p.reduce((a, [x]) => a + x, 0) / p.length, p.reduce((a, [, y]) => a + y, 0) / p.length]; }); const m = trazo([[-190, -210], [190, -210], [190, 210], [-190, 210]], 30, TINTA, 0.1, true), m2 = trazo([[-190, -210], [190, -210], [190, 210], [-190, 210]], 14, '#8A5A34', 0.11, true); g.add(m, m2);
  return { g, ancho: 440, update(tl) { const q = tl < 0.5 ? 0 : ease.out(prog(tl, 0.5, 0.35)), cae = Math.max(0, tl - 1.3); ps.forEach(([k, x, y], i) => { k.position.set(x * 0.13 * q, y * 0.13 * q - (i < 3 ? 4 * sen(tl * 3 + i) * q : 0) - (i === 2 ? Math.min(46, 60 * cae * cae) : 0), 0); k.rotation.z = q * 0.07 * (i % 2 ? 1 : -1); }); g.position.x = tl > 0.5 && tl < 0.8 ? 9 * sen(tl * 90) : 0; } };
}
const estrella = (r, c, n = 9) => forma(Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n, q = i % 2 ? r * 0.55 : r; return [cos(a) * q, sen(a) * q]; }), c, 0, 12);
function choque_autos() {
  const g = G(), a = auto('#FF5A5F', { e: 0.8 }), b = auto('#3FA9E0', { e: 0.8 }); g.add(a, b); const s = estrella(110, '#FFD23F'); cruza(g, s, 0, 70, 0.4); const ch = [...Array(6)].map((_, i) => { const o = forma([[0, 0], [22, 8], [6, 26]], '#BFE6FF', 0.45, 6); g.add(o); return o; });
  return { g, ancho: 620, update(tl) { const q = Math.min(1, tl / 0.45), h = tl > 0.45 ? 24 * Math.exp(-(tl - 0.45) * 4) : 0; a.position.set(-420 + 272 * q - h, -40, 0.1); b.position.set(420 - 272 * q + h, -40, 0.1); b.scale.x = -0.8; a.rotation.z = -h * 0.005; b.rotation.z = h * 0.005; a.rueda(tl < 0.45 ? tl * 14 : 6.3); b.rueda(tl < 0.45 ? tl * 14 : 6.3); s.scale.setScalar(en0(ease.back(prog(tl, 0.42, 0.2)) * (1 + 0.05 * sen(tl * 9)))); s.rotation.z = 0.1 * sen(tl * 4); ch.forEach((o, i) => { const t = tl - 0.45; o.visible = t > 0 && t < 1.2; if (o.visible) { o.position.set((i - 2.5) * 130 * t, 70 + 260 * t - 420 * t * t + i * 8, 0.45); o.rotation.z = t * 8 + i; } }); } };
}
function choque_suave() {
  const g = G(), a = auto('#FF5A5F', { e: 0.8 }), b = auto('#3FA9E0', { e: 0.8 }); g.add(a, b); const on = [0, 1].map((i) => { const k = trazo(arco(0, 0, 34 + i * 26, 34 + i * 26, PI * 0.25, PI * 0.75, 12), 14, '#FFD23F', 0.3); cruza(g, k, 0, 30, 0.3); return k; });
  return { g, ancho: 620, update(tl) { const q = ease.out(prog(tl, 0, 1.3)), h = 5 * sen(tl * 5) * (tl > 1.3 ? Math.exp(-(tl - 1.3) * 2) : 0); a.position.set(-270 + 112 * q - h, -40, 0.1); b.position.set(270 - 112 * q + h, -40, 0.1); b.scale.x = -0.8; a.rueda(3 * q); b.rueda(3 * q); on.forEach((k, i) => ver(k, tl > 1.25 ? 1 - prog(tl, 1.9 + i * 0.3, 1.2) * 0.5 : 0)); } };
}
function tele_cohete() { // sobrio: la tele y una estela que se pierde en el cielo
  const g = G(); g.add(rr(430, 330, 46, '#8A5A34', 0, 14), rr(300, 250, 40, '#7FB6DB', 0.01, 10)); g.children[1].position.x = -42; for (const y of [70, 0]) g.add(punto(24, '#F4E7CF', 168, y, 0.02)); g.add(trazo([[-40, 176], [-120, 270]], 13, TINTA, -0.01), trazo([[0, 176], [70, 270]], 13, TINTA, -0.01), caja(-130, -214, -90, -174, '#5E3A1F', -0.01, 10), caja(90, -214, 130, -174, '#5E3A1F', -0.01, 10));
  const e = [...Array(12)].map((_, i) => { const o = circulo(13 + i * 0.9, '#FFFFFF', 0.03, 20); g.add(o); return o; }); const l = [0, 1, 2].map((i) => { const o = rect(280, 5, '#FFFFFF', 0.05); o.material.opacity = 0.22; g.add(o); return o; });
  return { g, ancho: 480, update(tl) { e.forEach((o, i) => { const q = prog(tl, 0.1 + i * 0.1, 0.3); o.position.set(-120 + i * 13 + 5 * sen(i), -100 + i * 17, 0.03); o.scale.setScalar(en0(q)); o.material.opacity = 0.9 - 0.03 * i; }); l.forEach((o, i) => { o.position.set(-42, 110 - ((tl * 70 + i * 74) % 222), 0.05); }); } };
}
function hoja_escribe() { const g = G(), h = hoja(290, 360, 6), l = lapiz(); g.add(h, l); return { g, ancho: 400, update(tl) { const q = (tl * 1.5) % 7.5, k = Math.min(5, Math.floor(q)), f = Math.min(1, q - Math.floor(q)); h.li.forEach((o, i) => { o.scale.x = en0(i < k || q >= 6 ? 1 : i === k ? f : 0); }); if (q < 6) l.position.set(-113 + 226 * f, 130 - k * 44 + 6 * sen(tl * 30), 0.2); else l.position.set(150, -130, 0.2); } }; }
function disco_repite() {
  const g = G(), d = G(); d.add(circulo(206, TINTA, 0, 64), circulo(194, '#2B2F3F', 0.01, 64)); for (const r of [160, 130, 100]) d.add(trazo(arco(0, 0, r, r, 0.3, PI * 1.9, 40), 5, '#5B6078', 0.02)); d.add(circulo(70, '#FF5A5F', 0.03, 40), circulo(13, TINTA, 0.05, 20)); const x = signo('no', '#FFFFFF', 0.42); cruza(d, x, 0, 38, 0.06); g.add(d); const b = G(); b.add(trazo([[0, 0], [-40, -150], [-120, -200]], 34, TINTA, 0), trazo([[0, 0], [-40, -150], [-120, -200]], 17, '#D6DEE6', 0.01), bola(30, '#8A93AD', 0, 0, 0.02, 10)); cruza(g, b, 236, 190, 0.2);
  return { g, ancho: 540, update(tl) { const c = tl % 1.1; d.rotation.z = -(c < 0.85 ? c * 2.4 : 2.04 - 2.04 * ((c - 0.85) / 0.25)); b.rotation.z = c > 0.85 ? 0.06 * sen((c - 0.85) * 25) : 0; } };
}
function pez_crece() {
  const g = G(), p = G(); p.add(forma([[-120, 0], [-210, 84], [-196, 0], [-210, -84]], '#FF8A3D', 0, 12), ova(140, 84, '#FF8A3D', 0, 0, 0.01, 12), forma([[-30, 74], [20, 132], [56, 62]], '#FFB36B', 0, 10), bola(24, '#FFFFFF', 76, 24, 0.03, 8), punto(11, TINTA, 82, 24, 0.05), trazo([[100, -30], [128, -24]], 10, TINTA, 0.04)); g.add(p); const l = trazo([[-210, -190], [210, -190]], 13, '#FFFFFF', 0.1), e = [-210, 210].map((x) => { const o = rect(13, 52, '#FFFFFF', 0.1); o.position.set(x, -190, 0.1); g.add(o); return o; }); g.add(l);
  return { g, ancho: 480, update(tl) { const k = Math.min(3, Math.floor(tl / 0.75)), q = ease.back(Math.min(1, (tl - k * 0.75) / 0.3)), a = [0.24, 0.45, 0.7, 1.05], s = k ? a[k - 1] + (a[k] - a[k - 1]) * q : a[0] * q; p.scale.setScalar(en0(s)); p.rotation.z = 0.08 * sen(tl * 8); l.scale.x = en0(s); e[0].position.x = -210 * s; e[1].position.x = 210 * s; } };
}
function nene_perdido() {
  const g = G(), lo = [-200, 200].map((x, i) => { const k = G(); k.add(caja(-110, -170, 110, 150, i ? '#A06CD5' : '#3FA9E0', 0, 12), caja(-74, -170, 74, 60, '#FFF6DC', 0.01, 10)); for (let j = 0; j < 5; j++) k.add(rect(44, 46, j % 2 ? '#FFFFFF' : '#FF5A5F', 0.03)); for (let j = 0; j < 5; j++) k.children[2 + j].position.set(-88 + j * 44, 104, 0.03); cruza(g, k, x, 20, 0); return k; }); g.add(caja(-330, -190, 330, -160, '#D6DEE6', 0.02, 11)); const n = gente('#FFD23F', 'triste', 0.62); g.add(n); const q0 = interroga('#FF5A5F', 0.6); g.add(q0);
  return { g, ancho: 640, update(tl) { n.f.vive(tl); const x = 70 * sen(tl * 1.6); n.position.set(x, -86 + 5 * abs(sen(tl * 9)), 0.3); n.scale.x = 0.62 * (cos(tl * 1.6) > 0 ? 1 : -1); q0.position.set(x, 62 + 6 * sen(tl * 5), 0.35); entra(q0, tl, 0.5, 0.3, 0.6); } };
}
function rompecabezas() {
  const g = G(), pz = [[-1, 1, '#3FA9E0'], [1, 1, '#FFD23F'], [-1, -1, '#4CB963'], [1, -1, '#FF5A5F']].map(([sx, sy, c], i) => { const k = G(); k.add(caja(-86, -86, 86, 86, c, 0, 12)); if (i === 0) k.add(punto(37, TINTA, 98, 0, 0.02), punto(26, c, 96, 0, 0.03)); if (i === 1) k.add(punto(37, TINTA, 0, -98, 0.02), punto(26, c, 0, -96, 0.03)); if (i === 3) k.add(punto(37, TINTA, -98, 0, 0.02), punto(26, c, -96, 0, 0.03)); if (i === 2) k.add(punto(37, TINTA, 0, 98, 0.02), punto(26, c, 0, 96, 0.03)); g.add(k); return [k, sx, sy]; });
  return { g, ancho: 460, update(tl) { pz.forEach(([k, sx, sy], i) => { const u = i === 3; const q = u ? 0.35 + 0.1 * sen(tl * 3) : ease.out(prog(tl, 0.15 + i * 0.25, 0.5)); k.position.set(sx * (92 + 130 * (1 - q)), sy * (92 + 90 * (1 - q)), 0.1 * i); k.rotation.z = (1 - q) * 0.6 * sx + (u ? 0.1 * sen(tl * 4) : 0); }); } };
}
function tres_cuadros() { // tres versiones casi iguales de un dibujo inventado
  const g = G(), ks = [0, 1, 2].map((i) => { const k = G(); k.add(rr(170, 220, 8, '#FFD23F', 0, 11), rr(134, 184, 4, '#FFF6DC', 0.01, 6)); const c = G(); c.add(bola(44, '#3FA9E0', 0, -6, 0, 9), forma([[-50, 26], [50, 26], [34, 66], [-34, 66]], '#FF5A5F', 0.02, 8)); const f = cara('feliz', 0.5); cruza(c, f, 0, 4, 0.05); if (i === 1) c.add(trazo([[-58, 26], [58, 26]], 16, TINTA, 0.06)); if (i === 2) c.add(punto(13, '#FFFFFF', 0, 78, 0.06)); cruza(k, c, 0, 0, 0.1); cruza(g, k, -210 + i * 210, 0, 0); return k; }); const q0 = interroga('#FF5A5F', 0.7); g.add(q0);
  return { g, ancho: 640, update(tl) { ks.forEach((k, i) => { k.rotation.z = 0.03 * sen(tl * 2.4 + i); k.position.y = 6 * sen(tl * 3 + i * 1.3); }); const i = Math.floor(tl / 0.6) % 3; q0.position.set(-210 + i * 210, 176 + 6 * sen(tl * 8), 0.3); } };
}
function olla_recuerdo() {
  const g = G(), o = G(); o.add(forma([[-170, 60], [-160, -110], [-120, -150], [120, -150], [160, -110], [170, 60]], '#5B6078', 0, 14), caja(-192, 54, 192, 88, '#8A93AD', 0.02, 12)); for (const x of [-214, 214]) o.add(ova(34, 18, '#8A93AD', x, 0, -0.02, 11)); const f = cara('feliz', 1); cruza(o, f, 0, -20, 0.05); cruza(g, o, 0, -60, 0.2); const cu = G(); cu.add(trazo([[0, 0], [40, 190]], 34, TINTA, 0), trazo([[0, 0], [40, 190]], 16, '#C98A3D', 0.01)); cruza(g, cu, 40, 30, 0.1);
  const it = [[caja(-34, -28, 34, 28, '#FFFFFF', 0, 9)], [bola(28, '#FF5A5F', 0, 0, 0, 9)], [forma([[0, 34], [34, -24], [-34, -24]], '#FFD23F', 0, 9)], [bola(24, '#4CB963', 0, 0, 0, 9)]].map(([k]) => { g.add(k); return k; }); const va = [0, 1].map(() => { const k = nube(0.5, '#FFFFFF'); g.add(k); return k; });
  return { g, ancho: 500, update(tl) { f.vive(tl); cu.position.x = 40 + 50 * sen(tl * 4); cu.rotation.z = 0.15 * cos(tl * 4); o.position.y = -60 + 3 * abs(sen(tl * 12)); it.forEach((k, i) => { const q = (tl * 0.55 + i / 4) % 1; k.position.set(-120 + i * 62, 250 - 250 * q * q, 0.15); k.rotation.z = q * 5; ver(k, Math.min(1, q * 8, (1 - q) * 10)); }); va.forEach((k, i) => { const q = (tl * 0.5 + i / 2) % 1; k.position.set(-90 + i * 190, 60 + 190 * q, 0.05); ver(k, 0.7 * sen(q * PI)); }); } };
}
function rata_recuerdo() {
  const g = G(), r = G(); const co = trazo([[-130, -40], [-210, -60], [-236, 10], [-200, 50]], 22, TINTA, 0), c2 = trazo([[-130, -40], [-210, -60], [-236, 10], [-200, 50]], 10, '#FF8FA3', 0.01); r.add(co, c2, ova(140, 92, '#B4B9C9', -20, -20, 0.02, 12), bola(34, '#FF8FA3', 84, 84, 0.02, 12), forma([...arco(120, 10, 76, 70, PI * 0.35, PI * 1.6, 20), [224, -18]], '#C9CEDB', 0.04, 12), punto(12, TINTA, 142, 28, 0.06), bola(13, '#FF5A5F', 226, -14, 0.06, 7)); for (const x of [-80, 40]) r.add(ova(30, 14, '#FF8FA3', x, -112, 0.03, 9)); cruza(g, r, -20, -60, 0.1); const n = G(); n.add(bola(76, '#FFFFFF', 0, 0, 0.02, 10), bola(17, '#FFFFFF', -40, -104, 0.01, 8)); const ry = forma([[0, 50], [26, 50], [10, 12], [34, 12], [-14, -54], [0, -8], [-26, -8]], '#FFD23F', 0, 8); cruza(n, ry, 0, 0, 0.1); cruza(g, n, 150, 190, 0.1);
  return { g, ancho: 540, update(tl) { r.position.y = -60 + 4 * abs(sen(tl * 8)); r.rotation.z = 0.02 * sen(tl * 5); entra(n, tl, 0.3); ry.scale.setScalar(1 + 0.12 * sen(tl * 9)); } };
}
function cemento_huella() {
  const g = G(); g.add(forma([[-270, -120], [270, -120], [220, 90], [-220, 90]], '#B4B9C9', 0, 14)); const h = G(); h.add(ova(44, 70, '#8A93AD', 0, 0, 0, 8), ova(33, 27, '#8A93AD', 0, -104, 0, 8)); cruza(g, h, -60, 20, 0.05); h.rotation.z = -0.25; const p = G(); p.add(trazo([[0, 0], [0, 150]], 28, TINTA, 0), trazo([[0, 0], [0, 150]], 13, '#C98A3D', 0.01), forma([[-80, 0], [80, 0], [60, -40], [-60, -40]], '#FFD23F', 0.02, 11)); g.add(p); const go = [0, 1, 2].map((i) => { const k = bola(10, '#7CCBFF', 0, 0, 0.2, 6); g.add(k); return k; });
  return { g, ancho: 580, update(tl) { const x = 120 + 80 * sen(tl * 2.2); p.position.set(x, 70, 0.3); p.rotation.z = -0.25 + 0.12 * cos(tl * 2.2); h.scale.setScalar(1 - 0.16 * prog(tl, 1, 2)); go.forEach((k, i) => { const q = (tl * 0.8 + i / 3) % 1; k.position.set(-170 + i * 120, 250 - 220 * q, 0.2); ver(k, 1 - q * 0.6); }); } };
}
Object.assign(ANIMADOS_D, { cabeza_recuerdo, vidrio_roto, choque_autos, choque_suave, tele_cohete, hoja_escribe, disco_repite, pez_crece, nene_perdido, rompecabezas, tres_cuadros, olla_recuerdo, rata_recuerdo, cemento_huella });
