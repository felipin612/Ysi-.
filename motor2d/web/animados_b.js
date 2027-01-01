// ¿Y SI...? · motor 2D · dibujos animados propios, 2.ª tanda (31/12/2026: S069 chocolate y granitos, S070 lenguaje del mate).
// Mismo contrato que animados.js: función -> { g, ancho, update(tl) }. Planos, con contorno de tinta y deterministas.
import * as THREE from 'three';
import { TINTA, ease, prog, circulo, elipse, trazo, poligono } from './dibujo.js';

const G = () => new THREE.Group();
const arco = (cx, cy, rx, ry, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const PI = Math.PI, sen = Math.sin;
const forma = (pts, color, z = 0, w = 12) => { const k = G(); k.add(poligono(pts, color, z), trazo(pts.concat([pts[0]]), w, TINTA, z + 0.005)); return k; };
const caja = (x0, y0, x1, y1, color, z = 0, w = 12) => forma([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], color, z, w);
const bola = (r, color, x = 0, y = 0, z = 0, b = 8) => { const k = G(); k.add(circulo(r + b, TINTA, 0, 36), circulo(r, color, 0.004, 36)); k.position.set(x, y, z); return k; };
const ova = (rx, ry, color, x = 0, y = 0, z = 0, b = 9) => { const k = G(); k.add(elipse(rx + b, ry + b, TINTA, 0), elipse(rx, ry, color, 0.004)); k.position.set(x, y, z); return k; };
const punto = (r, color, x, y, z) => { const c = circulo(r, color, z, 24); c.position.set(x, y, z); return c; };
const cruza = (g, o, x, y, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };

// Cara simple: ojos que parpadean y boca (feliz, triste, abierta, seria).
function cara(boca = 'feliz', e = 1, claro = false) {
  const k = G(), ojos = [-34, 34].map((x) => { const o = G(); o.add(circulo(17 * e, claro ? '#FFFFFF' : TINTA, 0, 24)); if (claro) o.add(circulo(9 * e, TINTA, 0.01, 20)); else { const b = circulo(5 * e, '#FFFFFF', 0.01, 12); b.position.set(5 * e, 6 * e, 0.01); o.add(b); } o.position.set(x * e, 0, 0); k.add(o); return o; });
  const col = claro ? '#FFFFFF' : TINTA; let ab = null;
  if (boca === 'feliz') k.add(trazo(arco(0, -34 * e, 30 * e, 24 * e, PI * 1.1, PI * 1.9, 12), 10 * e, col, 0.02));
  if (boca === 'triste') k.add(trazo(arco(0, -66 * e, 28 * e, 22 * e, PI * 0.12, PI * 0.88, 12), 10 * e, col, 0.02));
  if (boca === 'seria') k.add(trazo([[-24 * e, -50 * e], [24 * e, -50 * e]], 10 * e, col, 0.02));
  if (boca === 'abierta') { ab = G(); ab.add(elipse(27 * e, 24 * e, claro ? '#FFFFFF' : TINTA, 0), elipse(17 * e, 12 * e, '#E5607A', 0.01)); ab.position.set(0, -52 * e, 0.02); k.add(ab); }
  k.vive = (tl) => { const p = (tl % 2.4) > 2.27 ? 0.12 : 1; ojos.forEach((o) => { o.scale.y = p; }); if (ab) ab.scale.y = 0.55 + 0.45 * Math.abs(sen(tl * 9)); };
  return k;
}
// Tableta de chocolate de cols × filas, centrada. envuelta: papel de color en la mitad de abajo.
function tableta(cols = 3, filas = 4, l = 84, color = '#7A4322', luz = '#9A5A31', papel = null) {
  const k = G(), w = cols * l / 2, h = filas * l / 2; k.add(caja(-w, -h, w, h, color, 0, 14));
  for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) { const x = -w + i * l, y = -h + j * l; k.add(poligono([[x + 13, y + 13], [x + l - 13, y + 13], [x + l - 13, y + l - 13], [x + 13, y + l - 13]], luz, 0.01)); }
  if (papel) { const p = [[-w - 14, -h - 14], [w + 14, -h - 14], [w + 14, 6]]; for (let i = 0; i <= 6; i++) p.push([w + 14 - i * (2 * w + 28) / 6, i % 2 ? 34 : 4]); k.add(forma(p, papel, 0.03, 13)); }
  return k;
}
// Mate (calabaza) con virola, yerba y bombilla.
function mate({ nivel = '#6FA83A', color = '#B5703A', boca = null, bombilla = true } = {}) {
  const k = G(); if (bombilla) k.add(trazo([[30, 120], [120, 330], [178, 338]], 34, TINTA, -0.03), trazo([[30, 120], [120, 330], [178, 338]], 16, '#D6DEE6', -0.02));
  const c = [...arco(0, -40, 178, 178, PI * 0.80, PI * 2.20, 36)]; k.add(forma([[-120, 132], ...c.slice(0), [120, 132]], color, 0, 14)); k.add(trazo(arco(-18, -40, 128, 128, PI * 0.92, PI * 1.28, 12), 16, '#D99A62', 0.01));
  k.add(ova(128, 36, '#D6DEE6', 0, 132, 0.02, 11), ova(104, 25, nivel, 0, 134, 0.03, 5));
  if (boca) { const f = cara(boca, 1.25); cruza(k, f, 0, -10, 0.05); k.f = f; }
  return k;
}
const corazon = (e, color = '#FF4D6D') => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * PI * 2; p.push([16 * sen(t) ** 3 * e, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * e]); } return forma(p, color, 0, 9); };

// ---- S069 ----
function chocolate_cara() {
  const g = G(), t = tableta(3, 4, 104); g.add(t); const f = cara('feliz', 1.35, true); cruza(t, f, 0, 46, 0.05);
  const a = G(); a.add(trazo(arco(0, 0, 112, 30, 0, PI * 2, 40), 34, TINTA, 0), trazo(arco(0, 0, 112, 30, 0, PI * 2, 40), 17, '#FFD23F', 0.01)); cruza(g, a, 0, 268, 0.1);
  return { g, ancho: 420, update(tl) { f.vive(tl); a.position.y = 266 + 12 * sen(tl * 4); const q = ease.inOut(prog(tl, 1.3, 0.5)); a.rotation.z = 0.05 * sen(tl * 3) - 0.42 * q; a.position.x = 62 * q; t.rotation.z = 0.04 * sen(tl * 2.4); } };
}
function cara_granito() {
  const g = G(); g.add(bola(200, '#F2C7A5', 0, 0, 0, 13)); const pelo = [...arco(0, 0, 208, 208, PI * 0.08, PI * 0.92, 24), [-120, 118], [-40, 150], [50, 122], [130, 148]]; g.add(forma(pelo, '#5A3A22', 0.02, 12));
  const f = cara('seria', 1.5); cruza(g, f, 0, 34, 0.05);
  const gr = [[-118, -58], [112, -36], [-62, -128], [78, -122], [4, 88]].map(([x, y], i) => { const b = G(); b.add(circulo(25, '#E5607A', 0, 24), circulo(17, '#FF8FA0', 0.01, 24), punto(6, '#FFF3D6', 0, 3, 0.02)); cruza(g, b, x, y, 0.06); return { b, i }; });
  return { g, ancho: 430, update(tl) { f.vive(tl); gr.forEach(({ b, i }) => { const q = ease.back(prog(tl, 0.35 + i * 0.32, 0.3)); b.scale.setScalar(Math.max(0.001, q * (1 + 0.06 * sen(tl * 7 + i)))); }); g.rotation.z = 0.03 * sen(tl * 3); } };
}
function sello_inocente() {
  const g = G(); const h = caja(-190, -250, 190, 250, '#F4E7CF', 0, 13); g.add(h); const c = tableta(3, 2, 74); cruza(g, c, 0, 120, 0.02); for (let i = 0; i < 4; i++) g.add(trazo([[-145, -20 - i * 44], [i === 3 ? 20 : 145, -20 - i * 44]], 11, '#A08A63', 0.02));
  const s = G(); s.add(trazo(arco(0, 0, 118, 118, 0, PI * 2, 48), 20, '#1F9E5A', 0), trazo(arco(0, 0, 90, 90, 0, PI * 2, 48), 7, '#1F9E5A', 0), trazo([[-46, -4], [-12, -42], [54, 42]], 32, '#1F9E5A', 0.01)); cruza(g, s, 40, -110, 0.2);
  return { g, ancho: 430, update(tl) { const q = prog(tl, 0.7, 0.22); s.visible = tl > 0.7; const e = 2.4 - 1.4 * ease.out(q); s.scale.set(e, e, 1); s.rotation.z = 0.22; const k = tl > 0.92 ? Math.exp(-(tl - 0.92) * 7) * sen((tl - 0.92) * 40) : 0; g.position.y = 12 * k; g.rotation.z = -0.03 + 0.02 * k; } };
}
function dos_barras() {
  const g = G(), a = tableta(2, 4, 82, '#7A4322', '#9A5A31', '#E5484D'), b = tableta(2, 4, 82, '#C99A5B', '#DDB67C', '#38B6FF'); cruza(g, a, -132, 0, 0); cruza(g, b, 132, 0, 0);
  const ig = G(); ig.add(circulo(58, TINTA, 0, 36), circulo(47, '#FFD23F', 0.01, 36), trazo([[-22, 13], [22, 13]], 14, TINTA, 0.02), trazo([[-22, -13], [22, -13]], 14, TINTA, 0.02)); cruza(g, ig, 0, 10, 0.2);
  const go = [0, 1, 2, 3].map((i) => { const o = ova(12, 17, '#FFE9A8', 0, 0, 0.1, 6); g.add(o); return { o, i }; });
  return { g, ancho: 480, update(tl) { a.rotation.z = 0.05 + 0.03 * sen(tl * 3); b.rotation.z = -0.05 - 0.03 * sen(tl * 3); const s = ease.back(prog(tl, 0.6, 0.35)) * (1 + 0.07 * sen(tl * 7)); ig.scale.setScalar(Math.max(0.001, s)); go.forEach(({ o, i }) => { const f = (tl * 0.8 + i / 4) % 1; o.position.set((i < 2 ? -132 : 132) + (i % 2 ? 48 : -48), -190 - 110 * f, 0.1); o.scale.setScalar(Math.max(0.001, sen(f * PI))); }); } };
}
function dos_mojados() {
  const g = G(); const nu = G(); for (const [x, y, r] of [[-120, 0, 66], [-40, 34, 88], [58, 26, 80], [132, -4, 60]]) nu.add(punto(r + 11, TINTA, x, y, 0)); for (const [x, y, r] of [[-120, 0, 66], [-40, 34, 88], [58, 26, 80], [132, -4, 60]]) nu.add(punto(r, '#AEB9CC', x, y, 0.01)); cruza(g, nu, 0, 232, 0);
  const fs = [[-118, '#38B6FF', 'triste'], [118, '#FF9F45', 'triste']].map(([x, c, b]) => { const p = G(); p.add(forma([[-68, -190], [68, -190], [54, -40], [-54, -40]], c, 0, 12), bola(74, '#F2C7A5', 0, 22, 0.02, 11)); const h = trazo(arco(0, 26, 72, 72, PI * 0.1, PI * 0.9, 14), 28, '#3B2A1E', 0.03); p.add(h); for (const q of [-44, 0, 44]) p.add(trazo([[q, 74], [q * 1.1, 34]], 15, '#3B2A1E', 0.03)); const f = cara(b, 0.8); cruza(p, f, 0, 16, 0.05); cruza(g, p, x, 0, 0.1); return { p, f }; });
  const ll = [...Array(18)].map((_, i) => { const o = trazo([[0, 0], [-8, -34]], 11, '#38B6FF', 0.3); g.add(o); return { o, i }; });
  return { g, ancho: 460, update(tl) { nu.position.x = 8 * sen(tl * 2); fs.forEach(({ p, f }, i) => { f.vive(tl + i); p.position.x = (i ? 118 : -118) + 3 * sen(tl * 26 + i); }); ll.forEach(({ o, i }) => { const f = (tl * 1.5 + (i * 7 % 18) / 18) % 1; o.position.set(-200 + (i * 71) % 400, 190 - 400 * f, 0.3); o.material.opacity = f > 0.9 ? (1 - f) * 10 : 0.9; }); } };
}
function billete_chocolate() {
  const g = G(); const m = tableta(3, 3, 84); cruza(g, m, 0, 96, 0); const f = cara('feliz', 1.1, true); cruza(m, f, 0, 26, 0.05);
  const bs = [0, 1, 2, 3, 4].map((i) => { const b = G(); b.add(caja(-92, -48, 92, 48, '#5CC98A', 0, 11), trazo(arco(0, 0, 25, 25, 0, PI * 2, 24), 9, '#0C5234', 0.02), trazo([[-66, 0], [-48, 0]], 10, '#0C5234', 0.02), trazo([[48, 0], [66, 0]], 10, '#0C5234', 0.02)); g.add(b); return { b, i }; });
  g.add(caja(-170, -276, 170, -176, '#F4E7CF', 0.6, 13)); for (let i = 0; i < 2; i++) g.add(trazo([[-130, -210 - i * 34], [i ? 40 : 130, -210 - i * 34]], 11, '#A08A63', 0.62));
  return { g, ancho: 450, update(tl) { f.vive(tl); m.position.y = 96 + 7 * sen(tl * 5); bs.forEach(({ b, i }) => { const q = (tl * 0.7 + i / 5) % 1; b.position.set((i % 2 ? 1 : -1) * 150 * sen(q * PI), 60 - 270 * q, 0.3 + i * 0.03); b.rotation.z = (i % 2 ? 1 : -1) * 0.5 * sen(q * PI * 2); const e = Math.min(1, q * 5, (1 - q) * 6); b.scale.setScalar(Math.max(0.001, e)); }); } };
}
function choco_gomitas() {
  const g = G(), a = tableta(2, 3, 78, '#7A4322', '#9A5A31', '#E5484D'), b = G(); b.add(forma([[-120, 20], [120, 20], [84, -110], [-84, -110]], '#E8F7FF', 0.2, 13)); const cs = ['#FF4D6D', '#FFD23F', '#38B6FF', '#5CC98A', '#A96BEB', '#FF9F45'];
  for (let i = 0; i < 11; i++) { const j = ova(32, 21, cs[i % 6], -88 + (i % 5) * 44 + (i > 4 ? 14 : 0), 26 + Math.floor(i / 5) * 34, 0.05 + i * 0.01, 8); j.rotation.z = (i * 1.7) % 3; b.add(j); }
  g.add(a, b); const fl = [0, PI].map((r) => { const o = G(); const ar = arco(0, 0, 215, 215, PI * 0.3, PI * 0.7, 14); o.add(trazo(ar, 34, TINTA, 0), trazo(ar, 17, '#FFD23F', 0.01)); const p = ar[0]; o.add(forma([[p[0] - 32, p[1] + 38], [p[0] + 42, p[1] + 8], [p[0] + 14, p[1] - 48]], '#FFD23F', 0.02, 10)); o.rotation.z = r; g.add(o); return o; });
  return { g, ancho: 470, update(tl) { const q = ease.inOut(prog(tl, 2.0, 0.8)), t = PI * (1 - q); a.position.set(140 * Math.cos(t), 90 * sen(t), 0.1); b.position.set(-140 * Math.cos(t), -90 * sen(t) + 10, 0.2); a.rotation.z = 0.06 * sen(tl * 3); b.rotation.z = -0.05 * sen(tl * 3); fl.forEach((o) => { const v = Math.max(0.001, ease.out(prog(tl, 1.5, 0.3))); o.scale.set(v, v, 1); }); } };
}
function lupa_foto() {
  const g = G(); g.add(caja(-200, -240, 200, 240, '#FFFFFF', 0, 13), caja(-168, -150, 168, 206, '#BFE3FF', 0.02, 8)); g.add(bola(118, '#F2C7A5', 0, 22, 0.04, 10)); const f = cara('seria', 1); cruza(g, f, 0, 50, 0.06); const ps = [[-70, -12], [66, 4], [-30, -62], [44, -56]]; ps.forEach(([x, y]) => g.add(punto(15, '#E5607A', x, y, 0.07)));
  const n = ps.map(([x], i) => { const o = trazo([[-128 + i * 44, -178], [-128 + i * 44, -216]], 15, '#E5484D', 0.05); g.add(o); return o; });
  const l = G(); l.add(trazo([[66, -66], [158, -158]], 52, TINTA, 0), trazo([[70, -70], [156, -156]], 30, '#FF9F45', 0.01), trazo(arco(0, 0, 82, 82, 0, PI * 2, 48), 36, TINTA, 0.02), trazo(arco(0, 0, 82, 82, 0, PI * 2, 48), 16, '#D6DEE6', 0.03)); const v = circulo(74, '#D8F1FF', 0.01, 40); v.material.opacity = 0.35; l.add(v); l.position.z = 0.4; g.add(l);
  return { g, ancho: 450, update(tl) { f.vive(tl); const u = Math.min(3, tl * 1.1), i = Math.min(2, Math.floor(u)), q = ease.inOut(Math.min(1, (u - i) * 1.5)); l.position.x = ps[i][0] + (ps[i + 1][0] - ps[i][0]) * q; l.position.y = ps[i][1] + (ps[i + 1][1] - ps[i][1]) * q; n.forEach((o, k) => { o.visible = tl > 0.3 + k * 0.85; }); } };
}
function barras_granos() {
  const g = G(); g.add(trazo([[-230, -70], [230, -70]], 16, TINTA, 0.3)); const a = G(), b = G(); a.add(caja(-62, -34, 62, 0, '#5CC98A', 0, 12)); b.add(caja(-62, 0, 62, 236, '#E5484D', 0, 12)); cruza(g, a, -120, -70, 0.1); cruza(g, b, 120, -70, 0.1);
  const go = G(); [['#FF4D6D', -34, 0], ['#FFD23F', 30, 6], ['#38B6FF', -2, 36]].forEach(([c, x, y], i) => { const j = ova(30, 20, c, x, y, i * 0.01, 8); j.rotation.z = i; go.add(j); }); cruza(g, go, -120, -6, 0.2); const ch = tableta(2, 2, 52); cruza(g, ch, 120, -160, 0.2); go.position.y = -178;
  const ps = [0, 1, 2, 3, 4].map((i) => { const p = G(); p.add(circulo(27, TINTA, 0, 24), circulo(19, '#FF8FA0', 0.01, 24), punto(7, '#FFF3D6', 0, 3, 0.02)); cruza(g, p, 120, -40 + i * 44, 0.3); return { p, i }; });
  return { g, ancho: 500, update(tl) { a.scale.y = Math.max(0.001, ease.out(prog(tl, 0.35, 0.4))); const q = ease.out(prog(tl, 2.0, 1.0)); b.scale.y = Math.max(0.001, q); ps.forEach(({ p, i }) => { const e = i === 4 ? 0.8 : 1; p.scale.setScalar(Math.max(0.001, e * ease.back(prog(tl, 2.15 + i * 0.18, 0.25)) * (1 + 0.05 * sen(tl * 8 + i)))); }); } };
}
function balanza_juicio() {
  const g = G(); g.add(caja(-110, -262, 110, -216, '#C98F55', 0, 12), trazo([[0, -220], [0, 190]], 42, TINTA, 0), trazo([[0, -220], [0, 190]], 22, '#E9B949', 0.01), bola(26, '#E9B949', 0, 200, 0.3, 9)); const br = G(); br.add(trazo([[-190, 0], [190, 0]], 40, TINTA, 0), trazo([[-190, 0], [190, 0]], 20, '#E9B949', 0.01)); cruza(g, br, 0, 188, 0.2);
  const pl = [-1, 1].map((s) => { const p = G(); p.add(trazo([[0, 0], [-76, -150]], 9, TINTA, 0), trazo([[0, 0], [76, -150]], 9, TINTA, 0), forma([...arco(0, -150, 92, 52, PI, PI * 2, 16)], '#E9B949', 0.05, 11)); g.add(p); return { p, s }; });
  cruza(pl[0].p, tableta(2, 2, 54), 0, -100, 0.02); const ad = G(); for (const s of [1, -1]) { const h = Array.from({ length: 21 }, (_, i) => [s * 30 * sen(i / 20 * PI * 2), -62 + i * 6.6]); ad.add(trazo(h, 24, TINTA, 0), trazo(h, 12, s > 0 ? '#38B6FF' : '#FF4D6D', 0.01)); } cruza(pl[1].p, ad, 0, -76, 0.02);
  return { g, ancho: 520, update(tl) { const r = -0.26 * ease.inOut(prog(tl, 0.7, 0.9)) + 0.035 * sen(tl * 3.4); br.rotation.z = r; pl.forEach(({ p, s }) => { p.position.set(s * 190 * Math.cos(r), 188 + s * 190 * sen(r), 0.1); p.rotation.z = 0.04 * sen(tl * 3); }); } };
}
function chocolate_preso() {
  const g = G(), t = tableta(3, 4, 92); g.add(t); const f = cara('triste', 1.25, true); cruza(t, f, 0, 40, 0.05); const r = G(); for (let i = 0; i < 4; i++) { const x = -195 + i * 130; r.add(trazo([[x, -250], [x, 250]], 36, TINTA, 0), trazo([[x, -250], [x, 250]], 17, '#9AA3B5', 0.01)); } for (const y of [-250, 250]) r.add(trazo([[-216, y], [216, y]], 50, TINTA, 0.02), trazo([[-216, y], [216, y]], 28, '#9AA3B5', 0.03)); r.position.z = 0.3; g.add(r);
  return { g, ancho: 470, update(tl) { f.vive(tl); const q = ease.out(prog(tl, 0.35, 0.3)); r.position.y = 520 * (1 - q); r.visible = tl > 0.35; t.position.x = 9 * sen(tl * 2.2); const k = tl > 0.65 ? Math.exp(-(tl - 0.65) * 6) * sen((tl - 0.65) * 38) : 0; g.position.y = 10 * k; } };
}

// ---- S070 ----
function mate_frio() {
  const g = G(), m = mate({ color: '#7FB4D9', nivel: '#CFEFFF', boca: 'triste' }); g.add(m); for (const [x, l] of [[-104, 74], [-56, 104], [-4, 70], [50, 98], [102, 64]]) g.add(forma([[x - 21, 116], [x + 21, 116], [x, 116 - l * 0.8]], '#E8F7FF', 0.06, 8));
  const cp = [...Array(7)].map((_, i) => { const o = G(); for (let k = 0; k < 3; k++) { const a = k * PI / 3; o.add(trazo([[-24 * Math.cos(a), -24 * sen(a)], [24 * Math.cos(a), 24 * sen(a)]], 9, '#E8F7FF', 0)); } g.add(o); return { o, i }; });
  return { g, ancho: 470, update(tl) { m.f.vive(tl); m.position.x = 5 * sen(tl * 44) * (sen(tl * 2.2) > -0.3 ? 1 : 0.2); cp.forEach(({ o, i }) => { const f = (tl * 0.33 + i / 7) % 1; o.position.set(-240 + (i * 83) % 480 + 14 * sen(tl * 2 + i), 330 - 600 * f, -0.4); o.rotation.z = tl + i; o.scale.setScalar(Math.min(1, f * 6, (1 - f) * 6) + 0.001); }); } };
}
function globo(e = 1) { const p = [...arco(0, 0, 150 * e, 96 * e, -PI * 0.62, PI * 1.22, 34), [-150 * e, -150 * e]]; return forma(p, '#FFFFFF', 0, 12); }
function mate_habla() {
  const g = G(), m = mate({ boca: 'abierta' }); m.scale.setScalar(0.86); m.position.set(-40, -60, 0); g.add(m); const b = G(); b.add(globo()); cruza(g, b, 130, 270, 0.4); const ics = [corazon(3.6), trazo([[-46, 0], [46, 0]], 26, '#E5484D', 0), (() => { const k = G(); k.add(trazo(arco(0, 18, 30, 30, -0.4, PI * 1.05, 14), 19, TINTA, 0), trazo([[26, 6], [0, -20], [0, -34]], 19, TINTA, 0), punto(12, TINTA, 0, -62, 0)); return k; })()]; ics.forEach((o) => { o.position.z = 0.05; b.add(o); });
  return { g, ancho: 500, update(tl) { m.f.vive(tl); m.rotation.z = 0.05 * sen(tl * 5); const n = Math.floor(tl / 0.95) % 3; ics.forEach((o, i) => { o.visible = i === n; }); const q = (tl % 0.95) / 0.95; b.scale.setScalar(0.9 + 0.1 * ease.back(Math.min(1, q * 4))); } };
}
function mate_lavado() {
  const g = G(), m = mate({ nivel: '#DCE8C4', boca: 'seria' }); g.add(m); const ps = [0, 1, 2, 3].map((i) => { const o = trazo([[-20, 0], [20, 0]], 11, '#8A6A2B', 0.08); g.add(o); return { o, i }; });
  const v = G(); v.add(trazo([[0, -70], [0, 0]], 46, TINTA, 0), trazo([[0, -70], [0, 0]], 25, '#F2C7A5', 0.03)); for (const a of [-0.6, -0.2, 0.2, 0.6]) { const p = [[sen(a) * 28, 24], [sen(a) * 92, 24 + Math.cos(a) * 72]]; v.add(trazo(p, 38, TINTA, 0), trazo(p, 20, '#F2C7A5', 0.03)); } v.add(circulo(52, TINTA, 0.01, 30), circulo(42, '#F2C7A5', 0.03, 30)); cruza(g, v, -196, 176, 0.3);
  return { g, ancho: 500, update(tl) { m.f.vive(tl); ps.forEach(({ o, i }) => { o.position.set(66 * Math.cos(tl * 0.9 + i * 1.6), 136 + 13 * sen(tl * 0.9 + i * 1.6), 0.08); o.rotation.z = tl * 0.8 + i; }); v.rotation.z = 0.38 * sen(tl * 9); } };
}
function mate_espuma() {
  const g = G(), m = mate({ boca: 'feliz' }); g.add(m); for (const [x, y, r] of [[-86, 146, 30], [-40, 160, 37], [12, 154, 32], [62, 160, 36], [98, 144, 26]]) g.add(bola(r, '#FFF6D6', x, y, 0.08, 8)); const cs = [...Array(6)].map((_, i) => { const o = corazon(2.6 + (i % 3) * 0.7, i % 2 ? '#FF4D6D' : '#FF8FA0'); g.add(o); return { o, i }; });
  return { g, ancho: 460, update(tl) { m.f.vive(tl); m.scale.set(1 + 0.02 * sen(tl * 7), 1 - 0.02 * sen(tl * 7), 1); cs.forEach(({ o, i }) => { const f = (tl * 0.45 + i / 6) % 1; o.position.set(-150 + (i * 97) % 300 + 22 * sen(tl * 3 + i), 170 + 250 * f, 0.3); o.scale.setScalar(Math.max(0.001, Math.min(1, f * 5, (1 - f) * 4))); }); } };
}
function mate_dulce() {
  const g = G(), m = mate({ nivel: '#FFF6D6', boca: 'feliz', bombilla: false }); g.add(m); const c = G(); c.add(trazo([[70, 26], [230, 96]], 40, TINTA, 0), trazo([[70, 26], [230, 96]], 20, '#D6DEE6', 0.01), ova(86, 44, '#D6DEE6', 0, 0, 0.02, 11), ova(64, 30, '#FFFFFF', 0, 10, 0.04, 5)); cruza(g, c, 20, 300, 0.4); const az = [...Array(14)].map((_, i) => { const o = G(); o.add(poligono([[-11, -11], [11, -11], [11, 11], [-11, 11]], TINTA, 0), poligono([[-6, -6], [6, -6], [6, 6], [-6, 6]], '#FFFFFF', 0.01)); g.add(o); return { o, i }; });
  const an = G(); an.add(trazo(arco(0, 0, 46, 46, 0, PI * 2, 36), 30, TINTA, 0), trazo(arco(0, 0, 46, 46, 0, PI * 2, 36), 14, '#FFD23F', 0.01), forma([[-26, 72], [26, 72], [36, 92], [0, 46], [-36, 92]].slice(0, 0).concat([[0, 48], [34, 84], [18, 106], [-18, 106], [-34, 84]]), '#BFE9FF', 0.02, 9)); cruza(g, an, -196, 190, 0.4);
  return { g, ancho: 520, update(tl) { m.f.vive(tl); c.rotation.z = -0.32 + 0.08 * sen(tl * 5); az.forEach(({ o, i }) => { const f = (tl * 1.3 + i / 14) % 1; o.position.set(-50 + ((i * 37) % 60) * (1 - 0.3 * f), 284 - 140 * f, 0.3); o.rotation.z = i + tl * 4; o.scale.setScalar(f > 0.9 ? (1 - f) * 10 + 0.001 : 1); }); an.scale.setScalar(Math.max(0.001, ease.back(prog(tl, 0.8, 0.35)) * (1 + 0.05 * sen(tl * 6)))); } };
}
function hojaDiario(foto) {
  const d = G(); d.add(caja(-200, -262, 200, 262, '#F4E7CF', 0, 13), poligono([[-168, 176], [168, 176], [168, 230], [-168, 230]], '#2A1C10', 0.02), poligono([[-74, 194], [74, 194], [74, 213], [-74, 213]], '#F4E7CF', 0.03), caja(-168, -92, 168, 152, '#E2CC9E', 0.02, 8)); for (let i = 0; i < 5; i++) for (const x of [-162, 16]) d.add(trazo([[x, -124 - i * 27], [x + (i === 4 ? 80 : 140), -124 - i * 27]], 10, '#A08A63', 0.03)); cruza(d, foto, 0, 6, 0.06); return d;
}
function diario_mate() {
  const g = G(), m = mate({}); m.scale.setScalar(0.42); const d = hojaDiario(m); g.add(d);
  return { g, ancho: 440, update(tl) { const k = ease.out(prog(tl, 0, 0.55)); d.rotation.z = -0.06 + (1 - k) * 7 + 0.015 * sen(tl * 2); d.scale.set(0.2 + 0.8 * k, 0.2 + 0.8 * k, 1); m.rotation.z = 0.06 * sen(tl * 4); } };
}
function diario_risa() {
  const g = G(), k = G(); k.add(bola(92, '#FFD23F', 0, 0, 0, 10)); for (const s of [-1, 1]) k.add(trazo(arco(s * 36, 20, 20, 18, PI * 0.1, PI * 0.9, 10), 12, TINTA, 0.05)); const b = forma([[-54, -10], [54, -10], ...arco(0, -10, 54, 54, 0, -PI, 16)], '#7A1F2B', 0.05, 9); k.add(b); const la = [-1, 1].map((s) => { const o = ova(11, 17, '#38B6FF', s * 80, 6, 0.1, 5); k.add(o); return { o, s }; }); const d = hojaDiario(k); g.add(d);
  const ja = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const a = 0.45 - i * 0.45; const o = trazo([[s * 232, 90 * (1 - i) * 1.3], [s * (232 + 52 * Math.cos(a)), 90 * (1 - i) * 1.3 + 52 * sen(a)]], 17, '#FFD23F', 0.3); g.add(o); return { o, i }; }));
  return { g, ancho: 560, update(tl) { const r = Math.abs(sen(tl * 11)); k.position.y = 6 + 9 * r; k.rotation.z = 0.12 * sen(tl * 5.5); b.scale.y = 0.8 + 0.25 * r; d.rotation.z = 0.025 * sen(tl * 11); la.forEach(({ o, s }) => { const f = (tl * 1.4 + (s > 0 ? 0.5 : 0)) % 1; o.position.set(s * (74 + 44 * f), 10 - 70 * f, 0.1); o.scale.setScalar(Math.max(0.001, 1 - f)); }); ja.forEach(({ o, i }) => { o.material.opacity = 0.35 + 0.65 * Math.abs(sen(tl * 9 + i)); }); } };
}
function almanaque_mate() {
  const hoja = () => { const c = G(); c.add(caja(-160, -220, 160, 200, '#FFFDF5', 0, 13), caja(-160, 132, 160, 200, '#1F9E5A', 0.02, 12), trazo([[0, 144], [0, 188]], 17, '#FFFFFF', 0.04), trazo([[-22, 166], [22, 166]], 17, '#FFFFFF', 0.04)); const m = mate({}); m.scale.setScalar(0.4); cruza(c, m, -8, 20, 0.05); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) c.add(punto(9, '#A08A63', -108 + j * 54, -106 - i * 40, 0.03)); for (const x of [-84, 84]) c.add(trazo([[x, 180], [x, 228]], 26, TINTA, 0.06), trazo([[x, 180], [x, 228]], 11, '#9AA3B5', 0.07)); return c; };
  const g = G(), hs = [0, 1, 2].map((i) => { const h = hoja(); h.position.z = 0.5 - i * 0.2; g.add(h); return { h, i }; });
  return { g, ancho: 480, update(tl) { hs.forEach(({ h, i }) => { const q = ease.back(prog(tl, 0.5 + i * 0.45, 0.4)) * (i ? 1 : 0), s = i === 1 ? 1 : -1; h.visible = !i || tl > 0.5 + i * 0.45; h.position.x = s * 88 * q; h.position.y = -14 * q; h.rotation.z = -s * 0.16 * q + 0.02 * sen(tl * 3 + i); }); } };
}
function libro_mate() {
  const g = G(); g.add(forma([[-232, -150], [0, -186], [232, -150], [232, 130], [0, 94], [-232, 130]], '#8A2D1C', 0, 14)); for (const s of [-1, 1]) { g.add(forma([[0, -160], [s * 212, -126], [s * 212, 146], [0, 112]], '#F4E7CF', 0.02, 9)); for (let i = 0; i < 5; i++) g.add(trazo([[s * 34, 66 - i * 44], [s * 178, 88 - i * 44]], 10, '#A08A63', 0.03)); }
  const m = mate({ boca: 'feliz' }); m.scale.setScalar(0.62); m.position.z = 0.2; g.add(m); const l = G(); l.add(trazo(arco(-42, 0, 33, 33, 0, PI * 2, 26), 13, TINTA, 0), trazo(arco(42, 0, 33, 33, 0, PI * 2, 26), 13, TINTA, 0), trazo([[-10, 4], [10, 4]], 12, TINTA, 0)); cruza(m, l, 0, -10, 0.1); const es = [-1, 1].map((s) => { const o = forma([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? 17 : 40; return [Math.cos(a) * r, sen(a) * r]; }), '#FFD23F', 0, 9); cruza(g, o, s * 190, 240, 0.2); return o; });
  return { g, ancho: 520, update(tl) { m.f.vive(tl); const q = ease.back(prog(tl, 0.4, 0.5)); m.position.y = -40 + 170 * q + 6 * sen(tl * 4); m.scale.setScalar(Math.max(0.001, 0.62 * Math.min(1.1, q))); es.forEach((o, i) => { o.rotation.z = tl * (i ? -1 : 1); o.scale.setScalar(Math.max(0.001, ease.back(prog(tl, 0.8 + i * 0.15, 0.3)))); }); } };
}
function mate_ronda() {
  const g = G(); const ce = [[-170, -110], [170, -110], [0, 190]].map(([x, y]) => { const t = G(); t.add(caja(-70, -122, 70, 122, '#2C3E50', 0, 13), poligono([[-56, -92], [56, -92], [56, 96], [-56, 96]], '#D8F7E0', 0.02)); const m = mate({}); m.scale.setScalar(0.25); cruza(t, m, -6, -6, 0.05); cruza(g, t, x, y, 0.1); return { t, m, x, y }; });
  const v = [0, 1, 2].map((i) => { const b = G(); b.add(circulo(34, TINTA, 0, 26), circulo(25, '#25C06D', 0.01, 26), trazo([[-10, 0], [10, 0]], 9, '#FFFFFF', 0.02), trazo([[2, 10], [12, 0], [2, -10]], 9, '#FFFFFF', 0.02)); g.add(b); return { b, i }; });
  return { g, ancho: 520, update(tl) { v.forEach(({ b, i }) => { const q = (tl * 0.75 + i / 3) % 1; const a = ce[i], c = ce[(i + 1) % 3]; const e = ease.inOut(q); b.position.set(a.x + (c.x - a.x) * e, a.y + (c.y - a.y) * e, 0.4); b.rotation.z = Math.atan2(c.y - a.y, c.x - a.x); b.scale.setScalar(Math.max(0.001, Math.min(1, q * 6, (1 - q) * 6))); }); ce.forEach(({ t, m }, i) => { const p = (tl * 0.75 + (i + 2) % 3 / 3) % 1; const s = 1 + 0.08 * Math.max(0, 1 - p * 5); t.scale.setScalar(s); m.rotation.z = 0.1 * sen(tl * 6 + i); }); } };
}
function pava_mate() {
  const g = G(); const m = mate({ boca: 'abierta', bombilla: false }); m.scale.setScalar(0.66); m.position.set(-120, -130, 0); g.add(m); const p = G(); p.add(trazo(arco(0, 60, 92, 108, 0.1, PI - 0.1, 20), 44, TINTA, -0.02), trazo(arco(0, 60, 92, 108, 0.1, PI - 0.1, 20), 22, '#5A3A22', -0.01), forma([[-86, -20], [-196, 82], [-164, 100], [-74, 54]], '#9AA3B5', 0, 12), forma([[-96, 76], [96, 76], [132, -84], [-132, -84]], '#C5CEDA', 0.02, 13), bola(18, TINTA, 0, 96, 0.03, 4)); const f = cara('feliz', 0.95); cruza(p, f, 6, 10, 0.06); cruza(g, p, 118, 150, 0.2);
  const ch = [...Array(9)].map((_, i) => { const o = G(); o.add(circulo(17, TINTA, 0, 18), circulo(11, '#8FDCFF', 0.01, 18)); g.add(o); return { o, i }; }); const c = G(); for (let k = 0; k < 3; k++) { const a = k * PI / 3; c.add(trazo([[-40 * Math.cos(a), -40 * sen(a)], [40 * Math.cos(a), 40 * sen(a)]], 26, TINTA, 0), trazo([[-40 * Math.cos(a), -40 * sen(a)], [40 * Math.cos(a), 40 * sen(a)]], 11, '#8FDCFF', 0.01)); } cruza(g, c, 210, -90, 0.3);
  return { g, ancho: 540, update(tl) { m.f.vive(tl); f.vive(tl + 1); p.rotation.z = 0.36 + 0.03 * sen(tl * 5); ch.forEach(({ o, i }) => { const q = (tl * 1.5 + i / 9) % 1; o.position.set(-92 - 24 * q, 146 - 176 * q * (0.6 + 0.4 * q), 0.15); o.scale.setScalar(q > 0.9 ? 0.001 : 1); }); c.rotation.z = tl * 0.8; c.scale.setScalar(1 + 0.08 * sen(tl * 5)); } };
}

export const ANIMADOS_B = { chocolate_cara, cara_granito, sello_inocente, dos_barras, dos_mojados, billete_chocolate, choco_gomitas, lupa_foto, barras_granos, balanza_juicio, chocolate_preso, mate_frio, mate_habla, mate_lavado, mate_espuma, mate_dulce, diario_mate, diario_risa, almanaque_mate, libro_mate, mate_ronda, pava_mate };

export { G, arco, forma, caja, bola, ova, punto, cruza, cara, corazon };
