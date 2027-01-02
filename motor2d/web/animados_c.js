// ¿Y SI...? · motor 2D · dibujos animados propios, 3.ª tanda (01/01/2027: S071 ventanilla del avión, S072 billetes de algodón, L010 eclipse en 16:9).
// Mismo contrato que animados.js: función -> { g, ancho, update(tl) }. Planos, con contorno de tinta y deterministas.
import { TINTA, ease, prog, circulo, trazo, poligono, rectRedondo, rect } from './dibujo.js';
import { G, arco, forma, caja, bola, ova, punto, cruza, cara } from './animados_b.js';

const PI = Math.PI, sen = Math.sin, cos = Math.cos;
const en0 = (x) => Math.max(0.001, x);
const rr = (w, h, r, color, z = 0, b = 12) => { const k = G(); k.add(rectRedondo(w + b * 2, h + b * 2, r + b, TINTA, z), rectRedondo(w, h, r, color, z + 0.005)); return k; };
const nube = (e = 1, color = '#FFFFFF') => { const k = G(); for (const [x, y, r] of [[-60, 0, 34], [-16, 18, 46], [40, 8, 38], [76, -6, 24]]) k.add(punto(r * e, color, x * e, y * e, 0)); return k; };
// Flecha gruesa que apunta a la derecha, centrada.
const flecha = (l = 120, color = '#FF5A5F', w = 30) => { const k = G(); k.add(forma([[-l / 2, -w / 2], [l / 2 - 40, -w / 2], [l / 2 - 40, -w * 1.15], [l / 2, 0], [l / 2 - 40, w * 1.15], [l / 2 - 40, w / 2], [-l / 2, w / 2]], color, 0, 10)); return k; };

// ---- S071: ventanilla del avión ----
function ventanilla({ w = 250, h = 350, agujero = true, r = 13 } = {}) {
  const k = G(); k.add(rr(w + 90, h + 90, 130, '#D9DEE8', 0, 13), rr(w, h, 100, '#7CCBFF', 0.02, 12));
  const n1 = nube(0.8), n2 = nube(0.55); cruza(k, n1, -30, 60, 0.03); cruza(k, n2, 50, -60, 0.03); k.add(trazo([[-w * 0.28, h * 0.30], [-w * 0.10, h * 0.38]], 15, '#FFFFFF', 0.05));
  let ag = null; if (agujero) { ag = G(); ag.add(circulo(r + 9, TINTA, 0, 28), circulo(r, '#0B2A57', 0.005, 28)); cruza(k, ag, 0, -h * 0.36, 0.06); }
  return { k, n1, n2, ag, nubes(tl) { n1.position.x = -46 + 34 * sen(tl * 0.8); n2.position.x = 46 - 30 * sen(tl * 0.9); } };
}
function ventanilla_agujero() {
  const g = G(), v = ventanilla({ r: 19 }); g.add(v.k); const a = G(); a.add(trazo(arco(0, 0, 52, 52, 0, PI * 2, 36), 22, TINTA, 0), trazo(arco(0, 0, 52, 52, 0, PI * 2, 36), 12, '#FFD23F', 0.01)); cruza(g, a, 0, -126, 0.1);
  const f = flecha(150, '#FF5A5F', 34); cruza(g, f, 0, 0, 0.2); f.rotation.z = PI * 0.78;
  return { g, ancho: 380, update(tl) { v.nubes(tl); const q = ease.back(prog(tl, 0.35, 0.35)); a.scale.setScalar(en0(q * (1 + 0.1 * sen(tl * 7)))); const d = 14 * sen(tl * 8); f.position.set(128 + d, -236 - d, 0.2); f.scale.setScalar(en0(ease.back(prog(tl, 0.6, 0.3)))); } };
}
function avion_vuela() {
  const g = G(), ns = [[-150, 150, 0.9], [170, 60, 0.7], [-60, -190, 1]].map(([x, y, e]) => { const n = nube(e); cruza(g, n, x, y, -0.05); return { n, x }; });
  const a = G(); a.add(forma([[-30, 0], [-120, 130], [-62, 130], [64, 10]], '#9FB2CC', -0.02, 12), forma([[-205, 20], [-250, 128], [-196, 128], [-138, 34]], '#FF8A3D', -0.01, 12), forma([...arco(150, 0, 92, 56, -PI / 2, PI / 2, 16), [-170, 52], [-226, 30], [-150, -56]], '#F4F7FB', 0, 13));
  a.add(forma([[10, -14], [-70, -150], [-8, -150], [104, -20]], '#C3D0E3', 0.03, 12), poligono([[184, 8], [224, 8], [206, 36], [180, 36]], '#0B2A57', 0.03)); for (let i = 0; i < 5; i++) a.add(punto(13, '#0B2A57', -112 + i * 54, 20, 0.02));
  cruza(g, a, 0, 0, 0.1);
  return { g, ancho: 480, update(tl) { a.position.y = 14 * sen(tl * 3); a.rotation.z = 0.08 + 0.03 * sen(tl * 2.2); ns.forEach(({ n, x }, i) => { n.position.x = x - ((tl * (150 + 50 * i) + 260) % 520) + 260; n.scale.setScalar(1); }); } };
}
function lupa_agujero() {
  const g = G(), v = ventanilla({ r: 8, w: 220, h: 310 }); g.add(v.k); const l = G(); l.add(trazo([[62, -62], [142, -142]], 50, TINTA, 0), trazo([[66, -66], [140, -140]], 30, '#FF8A3D', 0.01), circulo(98, TINTA, 0.02, 48), circulo(82, '#BFE6FF', 0.03, 48), circulo(37, TINTA, 0.04, 36), circulo(28, '#0B2A57', 0.05, 36), trazo(arco(0, 0, 62, 62, PI * 0.62, PI * 0.88, 10), 11, '#FFFFFF', 0.05)); cruza(g, l, 150, 90, 0.2);
  return { g, ancho: 400, update(tl) { v.nubes(tl); const q = ease.inOut(prog(tl, 0.3, 0.8)); l.position.set(170 - 170 * q + 8 * sen(tl * 3), 130 - 242 * q + 8 * cos(tl * 2.6), 0.2); } };
}
// Las tres capas vistas de tres cuartos (planas, separadas).
const capa = (color, { agujero = false, boca = null, w = 150, h = 330 } = {}) => { const k = G(); k.add(rr(w, h, 62, color, 0, 12), trazo([[-w * 0.24, h * 0.30], [-w * 0.24, h * 0.16]], 13, '#FFFFFF', 0.02)); if (agujero) k.add(punto(20, TINTA, 0, -h * 0.36, 0.03), punto(12, '#FFFFFF', 0, -h * 0.36, 0.035)); if (boca) { k.f = cara(boca, 0.9); cruza(k, k.f, 0, 34, 0.04); } return k; };
function tres_capas() {
  const g = G(), c = [capa('#FFC07A', { boca: 'seria' }), capa('#8BE0B0', { agujero: true, boca: 'feliz' }), capa('#7CCBFF', { boca: 'seria' })]; c.forEach((k, i) => cruza(g, k, 0, 0, i * 0.1));
  return { g, ancho: 540, update(tl) { const q = ease.back(prog(tl, 0.75, 0.5)); c.forEach((k, i) => { k.position.x = (i - 1) * (22 + 160 * q); k.position.y = 8 * sen(tl * 3 + i * 1.3); k.f.vive(tl + i * 0.5); }); } };
}
function capa_nariz() {
  const g = G(), c = capa('#FFC07A', { w: 170, h: 380 }); cruza(g, c, 90, 0, 0); const r = [[[-40, 60], [40, 110]], [[-20, 10], [52, 46]], [[-44, -50], [18, -18]]].map((p) => { const t = trazo(p, 10, '#B5703A', 0.05); c.add(t); return t; });
  const h = G(); h.add(bola(128, '#F2C7A5', 0, 0, 0, 12), forma([...arco(0, 10, 132, 130, PI * 0.15, PI * 1.05, 20)], '#5A3A22', 0.01, 11), ova(40, 30, '#F2A98A', 118, -6, 0.03, 9), circulo(16, TINTA, 0.03, 20)); h.children[3].position.set(62, 34, 0.03); h.add(trazo([[34, -62], [84, -58]], 11, TINTA, 0.03)); cruza(g, h, -170, 0, 0.1);
  return { g, ancho: 500, update(tl) { const k = Math.abs(sen(tl * 2.6)); h.position.x = -178 + 30 * k; c.position.x = 90 + (k > 0.94 ? 8 : 0); r.forEach((t, i) => { t.visible = tl > 0.6 + i * 0.5; }); } };
}
function capa_fuerte() {
  const g = G(), c = capa('#7CCBFF', { w: 190, h: 330, boca: 'seria' }); cruza(g, c, 0, -10, 0.1);
  const br = [-1, 1].map((s) => { const b = G(); b.add(trazo([[0, 0], [s * 96, -20], [s * 92, 106]], 62, TINTA, 0), trazo([[0, 0], [s * 96, -20], [s * 92, 106]], 38, '#7CCBFF', 0.01), bola(34, '#FFFFFF', s * 92, 122, 0.02, 10), bola(30, '#9AD8FF', s * 88, 6, 0.02, 9)); cruza(g, b, s * 104, 10, 0.05); return { b, s }; });
  const ci = trazo([[-92, 104], [92, 104]], 30, '#E5484D', 0.03); c.add(ci);
  return { g, ancho: 480, update(tl) { c.f.vive(tl); const k = 0.5 + 0.5 * sen(tl * 5); br.forEach(({ b, s }) => { b.rotation.z = s * 0.08 * k; b.scale.setScalar(1 + 0.05 * k); }); c.scale.x = 1 + 0.03 * k; } };
}
function flechas_presion() {
  const g = G(), c = capa('#7CCBFF', { w: 90, h: 400 }); cruza(g, c, 20, 0, 0.1); const a = [130, 0, -130].map((y) => { const f = flecha(190, '#FF5A5F', 52); cruza(g, f, -150, y, 0.2); return f; }); const b = flecha(104, '#38B6FF', 28); b.rotation.z = PI; cruza(g, b, 180, 0, 0.2);
  return { g, ancho: 500, update(tl) { a.forEach((f, i) => { f.position.x = -160 + 22 * Math.abs(sen(tl * 5 + i)); }); b.position.x = 184 - 10 * Math.abs(sen(tl * 5)); c.position.x = 20 + 4 * sen(tl * 22); } };
}
function globo_avion() {
  const g = G(), b = G(); b.add(ova(215, 168, '#FF6B6B', 0, 0, 0, 13), forma([[-20, -166], [20, -166], [34, -204], [-34, -204]], '#E5484D', 0.01, 11), trazo(arco(-10, 20, 170, 122, PI * 0.62, PI * 0.86, 12), 18, '#FFFFFF', 0.02)); for (let i = 0; i < 4; i++) b.add(cruza(G(), rr(44, 62, 20, '#BFE6FF', 0, 8), -114 + i * 76, 8, 0.03));
  const caras = [0, 1, 2, 3].map((i) => { const k = G(); k.add(circulo(20, ['#F2C7A5', '#C98E5F', '#F2C7A5', '#8A5A3A'][i], 0, 24), punto(3.5, TINTA, -7, 3, 0.01), punto(3.5, TINTA, 7, 3, 0.01), punto(5, TINTA, 0, -8, 0.01)); cruza(b, k, -114 + i * 76, -4, 0.06); return k; });
  for (const s of [-1, 1]) b.add(forma([[s * 120, -30], [s * 300, -88], [s * 300, -58], [s * 150, 24]], '#F4F7FB', -0.05, 12)); g.add(b); const c = G(); for (let i = 0; i < 9; i++) c.add(punto(5, TINTA, sen(i) * 8, -i * 14, 0)); cruza(g, c, 0, -210, -0.1);
  return { g, ancho: 540, update(tl) { const k = 1 + 0.06 * sen(tl * 4); b.scale.set(k, 2 - k, 1); b.position.y = 12 * sen(tl * 2.4); c.position.y = -208 + b.position.y; caras.forEach((h, i) => { h.position.y = -4 + 4 * sen(tl * 6 + i); }); } };
}
function capa_descansa() {
  const g = G(), ha = G(); ha.add(trazo(arco(0, 120, 250, 190, PI * 1.08, PI * 1.92, 24), 26, TINTA, 0), trazo(arco(0, 120, 250, 190, PI * 1.08, PI * 1.92, 24), 13, '#FFD23F', 0.01)); for (const s of [-1, 1]) ha.add(rr(26, 380, 8, '#9A6A3C', -0.02, 10).translateX(s * 252).translateY(-20)); g.add(ha);
  const c = capa('#8BE0B0', { agujero: true, w: 150, h: 330, boca: 'feliz' }); c.rotation.z = PI / 2 - 0.06; c.f.rotation.z = -PI / 2; cruza(g, c, 0, 28, 0.1); const zs = [0, 1, 2].map((i) => { const z = G(); z.add(trazo([[-20, 20], [20, 20], [-20, -20], [20, -20]], 24, TINTA, 0), trazo([[-20, 20], [20, 20], [-20, -20], [20, -20]], 11, '#FFFFFF', 0.01)); g.add(z); return z; });
  return { g, ancho: 560, update(tl) { const s = sen(tl * 2); c.position.y = 30 + 6 * s; c.rotation.z = PI / 2 - 0.06 + 0.04 * s; zs.forEach((z, i) => { const q = (tl * 0.6 + i / 3) % 1; z.position.set(60 + 90 * q, 130 + 130 * q, 0.2); z.scale.setScalar(en0(sen(q * PI) * (0.6 + q * 0.6))); }); } };
}
function capa_guardia() {
  const g = G(), af = capa('#7CCBFF', { w: 150, h: 340 }); cruza(g, af, 130, 0, 0); const gr = [[[0, 40], [-34, 90], [-20, 140]], [[0, 40], [44, 74], [64, 120]], [[0, 40], [30, -20], [14, -92]], [[0, 40], [-44, 0], [-60, -60]]].map((p) => { const t = trazo(p, 9, TINTA, 0.06); af.add(t); return t; });
  const c = capa('#8BE0B0', { agujero: true, boca: 'abierta', w: 160, h: 340 }); cruza(g, c, -110, 0, 0.2); const ca = G(); ca.add(forma([[-92, 0], [92, 0], [70, 54], [0, 78], [-70, 54]], '#3A6FD8', 0, 11), rect(200, 20, TINTA, 0.01), punto(16, '#FFD23F', 0, 34, 0.02)); cruza(c, ca, 0, 166, 0.1);
  const m = G(); m.add(trazo([[0, 0], [110, 30]], 54, TINTA, 0), trazo([[0, 0], [110, 30]], 32, '#8BE0B0', 0.01), bola(34, '#FFFFFF', 122, 34, 0.02, 10)); cruza(c, m, 64, -20, 0.15);
  return { g, ancho: 520, update(tl) { c.f.vive(tl); gr.forEach((t, i) => { t.visible = tl > 0.9 + i * 0.13; }); const k = tl > 0.9 ? Math.exp(-(tl - 0.9) * 3) : 0; af.position.x = 130 + 14 * k * sen(tl * 60); af.rotation.z = tl > 1.4 ? -0.05 : 0; const q = ease.back(prog(tl, 1.5, 0.35)); c.position.x = -130 + 50 * q; m.scale.set(en0(q), en0(q), 1); } };
}
function foto_ventanilla() {
  const g = G(), t = G(); t.add(rr(250, 420, 34, '#2B2F3F', 0, 12), rr(214, 340, 12, '#7CCBFF', 0.02, 4)); const n = nube(0.8); cruza(t, n, 0, 30, 0.04); t.add(punto(34, '#FFD23F', 56, 104, 0.035), punto(17, '#FFFFFF', 0, -188, 0.03)); const vaho = rectRedondo(214, 340, 12, '#F2F6FA', 0.06); t.add(vaho); const go = [[-60, 60], [30, 110], [60, -40], [-30, -90]].map(([x, y]) => { const o = ova(9, 14, '#BFE6FF', x, y, 0.07, 4); t.add(o); return { o, y }; }); g.add(t);
  const ok = G(); ok.add(circulo(62, TINTA, 0, 36), circulo(50, '#2FB36B', 0.01, 36), trazo([[-24, -2], [-6, -22], [28, 22]], 17, '#FFFFFF', 0.02)); cruza(g, ok, 130, -170, 0.3);
  return { g, ancho: 340, update(tl) { n.position.x = 24 * sen(tl); const q = prog(tl, 0.8, 1.1); vaho.material.opacity = 0.92 * (1 - q); go.forEach(({ o, y }, i) => { o.position.y = y - 90 * q; o.scale.setScalar(en0(1 - q)); }); ok.scale.setScalar(en0(ease.back(prog(tl, 1.9, 0.35)))); t.rotation.z = 0.04 * sen(tl * 2.4); } };
}

// ---- S072: billetes de algodón (billete inventado, sin diseño real) ----
function billete({ w = 380, h = 196, color = '#58C48A', osc = '#2E8F5E', boca = 'feliz' } = {}) {
  const k = G(); k.add(caja(-w / 2, -h / 2, w / 2, h / 2, color, 0, 13), trazo([[-w / 2 + 24, -h / 2 + 24], [w / 2 - 24, -h / 2 + 24], [w / 2 - 24, h / 2 - 24], [-w / 2 + 24, h / 2 - 24]], 7, osc, 0.01, true), ova(70, 74, '#D8F5E3', 0, 0, 0.02, 8));
  for (const s of [-1, 1]) k.add(punto(24, osc, s * (w / 2 - 62), 0, 0.02), punto(13, color, s * (w / 2 - 62), 0, 0.025)); k.f = cara(boca, 0.95); cruza(k, k.f, 0, 18, 0.04); return k;
}
const copo = (e = 1) => { const k = G(); for (const [x, y, r] of [[-34, -4, 36], [32, -2, 36], [0, 32, 38], [0, -18, 36]]) k.add(punto((r + 9) * e, TINTA, x * e, y * e, 0)); for (const [x, y, r] of [[-34, -4, 36], [32, -2, 36], [0, 32, 38], [0, -18, 36]]) k.add(punto(r * e, '#FFFFFF', x * e, y * e, 0.01)); return k; };
function billete_remera() {
  const g = G(), r = G(); r.add(forma([[-110, 170], [-44, 170], [0, 128], [44, 170], [110, 170], [218, 92], [160, 14], [118, 46], [118, -210], [-118, -210], [-118, 46], [-160, 14], [-218, 92]], '#58C48A', 0, 15), trazo([[-88, -180], [88, -180]], 8, '#2E8F5E', 0.02), ova(74, 80, '#D8F5E3', 0, -30, 0.02, 9)); const f = cara('feliz', 1.1); cruza(r, f, 0, -10, 0.05); for (const s of [-1, 1]) for (const y of [70, -140]) r.add(punto(16, '#2E8F5E', s * 88, y, 0.02)); g.add(r);
  const p = G(); p.add(trazo([[-120, 0], [-40, 46], [0, 22]], 20, TINTA, 0), trazo([[0, 22], [40, 46], [120, 0]], 20, TINTA, 0), trazo(arco(0, 52, 26, 26, -PI * 0.5, PI, 14), 18, TINTA, 0)); cruza(g, p, 0, 176, -0.1);
  return { g, ancho: 460, update(tl) { f.vive(tl); g.rotation.z = 0.07 * sen(tl * 3); const k = 1 + 0.03 * sen(tl * 6); r.scale.set(k, 2 - k, 1); } };
}
function billete_dudoso() {
  const g = G(), b = billete({ boca: 'seria', w: 400, h: 210 }); g.add(b); const q = [0, 1, 2].map((i) => { const k = G(); k.add(trazo([...arco(0, 24, 26, 26, PI, -PI * 0.35, 14), [0, -12]], 28, TINTA, 0), trazo([...arco(0, 24, 26, 26, PI, -PI * 0.35, 14), [0, -12]], 14, '#FFD23F', 0.01), punto(15, TINTA, 0, -42, 0), punto(8, '#FFD23F', 0, -42, 0.01)); cruza(g, k, (i - 1) * 130, 190 + (i === 1 ? 40 : 0), 0.2); return k; });
  return { g, ancho: 440, update(tl) { b.f.vive(tl); b.rotation.z = 0.08 * sen(tl * 4); q.forEach((k, i) => { k.scale.setScalar(en0(ease.back(prog(tl, 0.25 + i * 0.25, 0.3)))); k.rotation.z = 0.2 * sen(tl * 4 + i); }); } };
}
function flor_algodon() {
  const g = G(); g.add(trazo([[0, -240], [10, -120], [0, 0]], 34, TINTA, 0), trazo([[0, -240], [10, -120], [0, 0]], 17, '#7A5A34', 0.01), forma([[6, -150], [90, -120], [134, -170], [70, -196]], '#3FA45B', 0.02, 11), forma([[2, -110], [-86, -84], [-130, -136], [-60, -156]], '#3FA45B', 0.02, 11));
  const c = copo(1.9); cruza(g, c, 0, 90, 0.1); const f = cara('feliz', 1.2); cruza(c, f, 0, 14, 0.05); for (const s of [-1, 0, 1]) g.add(forma([[s * 60 - 26, 10], [s * 60 + 26, 10], [s * 92, 78]], '#9A6A3C', 0.2, 10));
  const pel = [0, 1, 2, 3].map(() => { const k = copo(0.34); g.add(k); return k; });
  return { g, ancho: 380, update(tl) { f.vive(tl); c.scale.setScalar(1 + 0.04 * sen(tl * 5)); g.rotation.z = 0.05 * sen(tl * 2.4); pel.forEach((k, i) => { const q = (tl * 0.45 + i / 4) % 1; k.position.set((i % 2 ? 1 : -1) * (110 + 110 * q), 110 + 150 * q + 14 * sen(tl * 5 + i), 0.3); k.scale.setScalar(en0(sen(q * PI))); }); } };
}
function billete_hilo() {
  const g = G(), b = billete({ color: '#8FC7F2', osc: '#3F86C4' }); cruza(g, b, 40, 60, 0.1); const ov = G(); ov.add(bola(82, '#FFFFFF', 0, 0, 0, 12)); for (let i = -2; i <= 2; i++) ov.add(trazo(arco(i * 26, 0, 30, 76, PI * 0.6, PI * 1.4, 12), 7, '#C5CEDA', 0.02)); cruza(g, ov, -140, -170, 0.2);
  const h = [0, 1, 2].map((i) => { const t = trazo([[-64, -150 - i * 12], [60, -190 + i * 30], [90 + i * 30, -40]], 9, '#FFFFFF', 0.05); g.add(t); return t; }); const ag = G(); ag.add(trazo([[0, 0], [90, 130]], 24, TINTA, 0), trazo([[0, 0], [90, 130]], 11, '#D6DEE6', 0.01)); cruza(g, ag, 150, -60, 0.3);
  return { g, ancho: 480, update(tl) { b.f.vive(tl); ov.rotation.z = -tl * 2.4; ag.position.set(130 + 26 * sen(tl * 7), -70 + 40 * Math.abs(cos(tl * 7)), 0.3); b.rotation.z = 0.04 * sen(tl * 3); h.forEach((t, i) => { t.position.y = 5 * sen(tl * 8 + i); }); } };
}
function sobras_euro() {
  const g = G(); const ca = G(); ca.add(forma([[-190, 40], [190, 40], [160, -190], [-160, -190]], '#C98E5F', 0.2, 14), trazo([[-176, -40], [176, -40]], 10, '#9A6A3C', 0.22)); cruza(g, ca, 0, -50, 0.2); const cs = ['#FF6B6B', '#FFFFFF', '#FFD23F', '#8BE0B0', '#FFFFFF'].map((c, i) => { const k = G(); if (c === '#FFFFFF') k.add(copo(0.8)); else k.add(forma([[-44, -20], [-20, 36], [30, 40], [48, -10], [4, -38]], c, 0, 10)); cruza(g, k, -130 + i * 65, 6, 0.1); return k; });
  const b = billete({ color: '#B9A3F2', osc: '#6E56C8', w: 320, h: 170 }); cruza(g, b, 0, 0, 0.15);
  return { g, ancho: 440, update(tl) { b.f.vive(tl); const q = ease.back(prog(tl, 0.9, 0.5)); b.position.y = -60 + 226 * q; b.rotation.z = 0.1 * sen(tl * 3) * q; cs.forEach((k, i) => { k.position.y = 6 + 12 * sen(tl * 5 + i * 1.4); k.rotation.z = 0.2 * sen(tl * 3 + i); }); } };
}
function lavarropas() {
  const g = G(), m = G(); m.add(rr(400, 460, 34, '#F4F7FB', 0, 14), rect(400, 10, TINTA, 0.02)); m.children[1].position.y = 140; m.add(punto(24, '#38B6FF', -140, 186, 0.03), rr(150, 40, 10, '#2B2F3F', 0.03, 6).translateX(60).translateY(186)); m.add(circulo(162, TINTA, 0.03, 56), circulo(148, '#C5CEDA', 0.035, 56), circulo(122, TINTA, 0.04, 56), circulo(112, '#4FA9E8', 0.045, 56)); m.children.slice(4).forEach((o) => { o.position.y = -46; }); g.add(m);
  const d = G(); cruza(m, d, 0, -46, 0.06); const b = billete({ w: 150, h: 78 }); b.scale.setScalar(0.9); cruza(d, b, 0, 44, 0.01); d.add(forma([[-50, -30], [50, -24], [44, -84], [6, -58], [-4, -58], [-40, -88]], '#3A6FD8', 0.02, 9)); const bu = [0, 1, 2, 3, 4, 5].map((i) => { const o = G(); o.add(circulo(19, TINTA, 0, 24), circulo(13, '#E8F6FF', 0.01, 24)); g.add(o); return o; });
  return { g, ancho: 440, update(tl) { d.rotation.z = -tl * 5; m.position.x = 5 * sen(tl * 45); m.rotation.z = 0.012 * sen(tl * 38); bu.forEach((o, i) => { const q = (tl * 0.6 + i / 6) % 1; o.position.set(-160 + i * 64 + 16 * sen(tl * 4 + i), 220 + 130 * q, 0.2); o.scale.setScalar(en0(sen(q * PI))); }); } };
}
function billetes_soga() {
  const g = G(); g.add(trazo([[-330, 190], [0, 166], [330, 190]], 16, TINTA, 0), trazo([[-330, 190], [0, 166], [330, 190]], 7, '#F4E7CF', 0.01)); const bs = [[-150, '#B9A3F2', '#6E56C8', 'feliz'], [150, '#58C48A', '#2E8F5E', 'abierta']].map(([x, c, o, f], i) => { const k = G(), b = billete({ w: 250, h: 300, color: c, osc: o, boca: f }); b.position.y = -160; k.add(b); for (const s of [-1, 1]) k.add(rr(20, 62, 6, '#E0A860', 0.1, 7).translateX(s * 88)); cruza(g, k, x, 172, 0.1); return { k, b, i }; });
  const go = [0, 1, 2, 3].map(() => { const o = ova(11, 18, '#8FDCFF', 0, 0, 0, 7); g.add(o); return o; });
  return { g, ancho: 560, update(tl) { bs.forEach(({ k, b, i }) => { k.rotation.z = 0.1 * sen(tl * 2.6 + i); b.f.vive(tl + i); }); go.forEach((o, i) => { const q = (tl * 0.9 + i / 4) % 1; o.position.set(-210 + i * 138, -150 - 150 * q * q, 0.05); o.scale.setScalar(q > 0.94 ? 0.001 : 1); }); } };
}
function papel_deshecho() {
  const g = G(), ps = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = -90 + i * 90, y = 110 - j * 90, o = 12 * ((i + j) % 2 ? 1 : -1); const k = forma([[-45, -45 + o], [45, -45 - o], [45 + o, 45], [-45 + o, 45]], '#FFFFFF', 0, 8); for (let l = 0; l < 2; l++) k.add(trazo([[-26, 14 - l * 26], [24, 14 - l * 26]], 7, '#AEB9CC', 0.02)); cruza(g, k, x, y, 0.1); ps.push({ k, x, y, a: (i - 1) * 1.1 + (j - 1) * 0.5 }); }
  const ch = ova(210, 34, '#8FDCFF', 0, -210, 0, 11); g.add(ch); const go = [0, 1, 2].map(() => { const o = ova(13, 21, '#8FDCFF', 0, 0, 0, 7); g.add(o); return o; });
  return { g, ancho: 440, update(tl) { const q = ease.inOut(prog(tl, 0.9, 1.3)); ps.forEach(({ k, x, y, a }, i) => { k.position.set(x * (1 + 0.5 * q), y - (y + 180) * q * (0.75 + 0.05 * (i % 4)), 0.1); k.rotation.z = a * q; k.scale.y = 1 - 0.35 * q; }); ch.scale.x = 0.4 + 0.6 * prog(tl, 0.3, 1.4); go.forEach((o, i) => { const u = (tl * 1.6 + i / 3) % 1; o.position.set(-100 + i * 100, 260 - 220 * u, 0.3); o.scale.setScalar(tl > 1.6 ? 0.001 : 1); }); } };
}
function billete_dobla() {
  const g = G(), a = G(), b = G(), m1 = billete({ w: 420, h: 230, boca: 'abierta' }); // dos mitades que se abren y cierran como un libro
  a.add(forma([[-210, -115], [0, -115], [0, 115], [-210, 115]], '#58C48A', 0, 13), punto(30, '#2E8F5E', -120, 0, 0.02), punto(16, '#58C48A', -120, 0, 0.025)); b.add(forma([[0, -115], [210, -115], [210, 115], [0, 115]], '#58C48A', 0, 13), punto(30, '#2E8F5E', 120, 0, 0.02), punto(16, '#58C48A', 120, 0, 0.025)); cruza(g, a, 0, 0, 0); cruza(g, b, 0, 0, 0.1); cruza(g, m1, 0, 0, 0.3);
  const ar = [-1, 1].map((s) => { const k = trazo(arco(0, 150, 150, 70, s > 0 ? PI * 0.1 : PI * 0.58, s > 0 ? PI * 0.42 : PI * 0.9, 12), 15, '#FFD23F', 0.2); g.add(k); return k; });
  return { g, ancho: 460, update(tl) { const k = cos(tl * 7); a.scale.x = b.scale.x = 0.4 + 0.6 * Math.abs(k); m1.scale.x = Math.abs(k); m1.visible = Math.abs(k) > 0.45; m1.f.vive(tl); a.rotation.z = -0.12 * (1 - Math.abs(k)); b.rotation.z = 0.12 * (1 - Math.abs(k)); ar.forEach((o, i) => { o.visible = (Math.floor(tl * 4) + i) % 2 === 0; }); } };
}
function plancha_billete() {
  const g = G(), b = billete({ w: 440, h: 210, color: '#B9A3F2', osc: '#6E56C8', boca: 'abierta' }); cruza(g, b, 0, -120, 0); const cinta = [0, 1, 2, 3, 4].map((i) => { const k = rr(26, 30, 5, '#E8EDF5', 0, 5); cruza(b, k, 150, -72 + i * 36, 0.06); return k; });
  const p = G(); p.add(forma([[-160, 0], [170, 0], [120, 96], [-90, 120], [-160, 60]], '#FF5A5F', 0, 14), forma([[-176, -26], [196, -26], [176, 2], [-176, 2]], '#D6DEE6', 0.02, 11), trazo([[-96, 124], [-70, 176], [70, 166], [92, 104]], 46, TINTA, -0.02), trazo([[-96, 124], [-70, 176], [70, 166], [92, 104]], 24, '#2B2F3F', -0.01)); const f = cara('seria', 1); cruza(p, f, 0, 66, 0.05); cruza(g, p, 0, 60, 0.3);
  const hu = [0, 1, 2].map((i) => { const o = trazo([[0, 0], [16, 26], [-12, 54], [6, 84]], 15, '#FFFFFF', 0.4); g.add(o); return o; });
  return { g, ancho: 480, update(tl) { b.f.vive(tl); f.vive(tl); p.position.set(70 * sen(tl * 3), 66 + 8 * Math.abs(sen(tl * 6)), 0.3); cinta.forEach((k, i) => { const q = prog(tl, 0.7 + i * 0.2, 0.3); k.rotation.z = 0.5 * q * (i % 2 ? 1 : -1); k.position.x = 150 + 12 * q * (i % 2 ? 1 : -1); k.scale.y = 1 - 0.4 * q; }); hu.forEach((o, i) => { const q = (tl * 0.9 + i / 3) % 1; o.position.set(-210 + i * 200, 120 + 110 * q, 0.4); o.material.opacity = 0.9 * (1 - q); }); } };
}

export const ANIMADOS_C = { ventanilla_agujero, avion_vuela, lupa_agujero, tres_capas, capa_nariz, capa_fuerte, flechas_presion, globo_avion, capa_descansa, capa_guardia, foto_ventanilla, billete_remera, billete_dudoso, flor_algodon, billete_hilo, sobras_euro, lavarropas, billetes_soga, papel_deshecho, billete_dobla, plancha_billete };

// ---- L010: la Luna delante del Sol (16:9) ----
const sol = (r = 150) => { const k = G(), ray = G(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; ray.add(trazo([[cos(a) * (r + 24), sen(a) * (r + 24)], [cos(a) * (r + 62), sen(a) * (r + 62)]], 34, TINTA, 0), trazo([[cos(a) * (r + 24), sen(a) * (r + 24)], [cos(a) * (r + 62), sen(a) * (r + 62)]], 18, '#FF9F1C', 0.01)); } k.add(ray, bola(r, '#FFD23F', 0, 0, 0.02, 12)); k.ray = ray; return k; };
const luna = (r = 130, boca = null, color = '#D9DCE6') => { const k = G(); k.add(bola(r, color, 0, 0, 0, 12)); for (const [x, y, q] of [[-0.45, 0.42, 0.17], [0.5, 0.5, 0.11], [0.42, -0.5, 0.19], [-0.5, -0.45, 0.12]]) k.add(punto(r * q, '#B4B9C9', x * r, y * r, 0.02)); if (boca) { k.f = cara(boca, r / 105); cruza(k, k.f, 0, r * 0.1, 0.05); } return k; };
const tierra = (r = 130, boca = null) => { const k = G(), t = G(); k.add(bola(r, '#3FA9E0', 0, 0, 0, 12)); for (const p of [[[-0.7, 0.3], [-0.3, 0.62], [-0.02, 0.4], [-0.2, 0.05], [-0.42, -0.3], [-0.55, 0]], [[0.15, 0.1], [0.5, 0.35], [0.75, 0.05], [0.5, -0.4], [0.3, -0.62], [0.16, -0.2]]]) t.add(poligono(p.map(([x, y]) => [x * r, y * r]), '#4CB963', 0.02)); k.add(t); k.t = t; if (boca) { k.f = cara(boca, r / 110); cruza(k, k.f, 0, 0, 0.06); } return k; };
function luna_tapa_sol() {
  const g = G(), s = sol(140), l = luna(132, 'seria', '#5B6078'); g.add(s); cruza(g, l, 330, 60, 0.3);
  return { g, ancho: 460, update(tl) { s.ray.rotation.z = tl * 0.35; l.f.vive(tl); const q = ease.inOut(prog(tl, 0.15, 1.1)); l.position.set(330 * (1 - q), 70 * (1 - q), 0.3); l.rotation.z = q > 0.98 ? 0.03 * sen(tl * 2) : 0; } };
}
function luna_lejos() { // más lejos = más chica: queda el anillo
  const g = G(), s = sol(150), l = luna(146, 'feliz', '#5B6078'); g.add(s); cruza(g, l, 0, 0, 0.3);
  return { g, ancho: 460, update(tl) { s.ray.rotation.z = tl * 0.35; l.f.vive(tl); const q = ease.inOut(prog(tl, 0.9, 1.4)); l.scale.setScalar(1.12 - 0.26 * q); } };
}
function luna_cayendo() {
  const g = G(), t = tierra(120, 'abierta'), l = luna(64, 'abierta'); cruza(g, t, -110, -110, 0); cruza(g, l, 0, 0, 0.3); const li = [0, 1, 2].map((i) => { const o = trazo([[40 + i * 26, 84 - i * 26], [112 + i * 26, 156 - i * 26]], 13, '#FFFFFF', 0.1); l.add(o); return o; });
  return { g, ancho: 460, update(tl) { t.f.vive(tl); l.f.vive(tl + 1); const q = (tl % 3.2) / 3.2, e = q * q; l.position.set(200 - 200 * e, 210 - 210 * e, 0.3); t.position.x = -110 + (q > 0.86 ? 7 * sen(tl * 70) : 0); li.forEach((o, i) => { o.visible = Math.floor(tl * 8 + i) % 2 === 0; }); } };
}
function luna_orbita() { // cae, pero siempre le erra
  const g = G(), t = tierra(92, 'feliz'), l = luna(46); g.add(trazo(arco(0, 0, 214, 150, 0, PI * 2, 60), 7, '#FFFFFF', -0.1)); cruza(g, t, 0, 0, 0); g.add(l); const f = flecha(96, '#FF5A5F', 22); g.add(f);
  return { g, ancho: 480, update(tl) { t.f.vive(tl); const a = tl * 1.5; l.position.set(cos(a) * 214, sen(a) * 150, sen(a) > 0 ? -0.05 : 0.3); f.position.set(cos(a + 0.34) * 232, sen(a + 0.34) * 166, 0.2); f.rotation.z = Math.atan2(cos(a + 0.34) * 150, -sen(a + 0.34) * 214); } };
}
function punto_l1() {
  const g = G(), s = sol(84), t = tierra(58), l = luna(30, null); cruza(g, s, -210, 0, 0); cruza(g, t, 230, 0, 0); g.add(trazo([[-110, 0], [170, 0]], 7, '#FFFFFF', -0.1)); cruza(g, l, 120, 0, 0.2); const a = G(); a.add(trazo(arco(0, 0, 56, 56, 0, PI * 2, 36), 20, TINTA, 0), trazo(arco(0, 0, 56, 56, 0, PI * 2, 36), 10, '#FF5A5F', 0.01)); cruza(g, a, 120, 0, 0.1);
  return { g, ancho: 560, update(tl) { s.ray.rotation.z = tl * 0.4; a.scale.setScalar(1 + 0.13 * sen(tl * 6)); l.position.y = 5 * sen(tl * 3); const q = ease.back(prog(tl, 0.5, 0.5)); l.position.x = 190 - 70 * q; } };
}
function lunar_sol() { const g = G(), s = sol(155), l = luna(36, null, '#5B6078'); g.add(s); const f = cara('feliz', 1.7); cruza(s, f, 0, 30, 0.06); cruza(g, l, 74, -62, 0.3); return { g, ancho: 460, update(tl) { s.ray.rotation.z = tl * 0.35; f.vive(tl); l.scale.setScalar(en0(ease.back(prog(tl, 0.7, 0.3)))); } }; }
function sombra_tierra() { // la sombra queda fija y la Tierra gira por debajo
  const g = G(), t = tierra(205); g.add(t); const s = G(); s.add(circulo(52, '#151515', 0, 36), circulo(36, '#000000', 0.01, 36)); s.children[0].material.opacity = 0.5; cruza(g, s, 0, 30, 0.2); const a = G(); a.add(trazo([[0, 0], [0, 34]], 15, TINTA, 0), bola(20, '#FF5A5F', 0, 40, 0.01, 6)); g.add(a);
  const fl = trazo(arco(0, 0, 250, 250, PI * 0.14, PI * 0.36, 14), 16, '#FFD23F', 0.1), pf = forma([[-26, -18], [26, 0], [-18, 26]], '#FFD23F', 0.1, 7); pf.position.set(cos(PI * 0.13) * 250, sen(PI * 0.13) * 250, 0.1); pf.rotation.z = -PI * 0.42; g.add(fl, pf);
  return { g, ancho: 520, update(tl) { const q = (tl * 0.28) % 1, x = -190 + 380 * q; t.t.position.x = 26 * sen(q * PI * 2 - PI / 2); t.t.scale.x = 1 - 0.12 * Math.abs(sen(q * PI)); a.position.set(x, 30 - 34 * (x / 190) ** 2, 0.15); a.scale.setScalar(en0(sen(q * PI))); s.scale.setScalar(1 + 0.04 * sen(tl * 5)); } };
}
function tierra_fria() {
  const g = G(), t = tierra(165, 'triste'); g.add(t); const b = G(); b.add(trazo(arco(0, 30, 176, 120, PI * 1.08, PI * 1.92, 20), 62, TINTA, 0), trazo(arco(0, 30, 176, 120, PI * 1.08, PI * 1.92, 20), 38, '#FF5A5F', 0.01), forma([[70, -90], [126, -66], [146, -196], [86, -206]], '#FF5A5F', 0.02, 11)); cruza(t, b, 0, -30, 0.1);
  const c = [...Array(7)].map(() => { const k = G(); for (let i = 0; i < 3; i++) { const a = i * PI / 3; k.add(trazo([[-20 * cos(a), -20 * sen(a)], [20 * cos(a), 20 * sen(a)]], 8, '#FFFFFF', 0)); } g.add(k); return k; });
  return { g, ancho: 460, update(tl) { t.f.vive(tl); t.position.x = 5 * sen(tl * 40); c.forEach((k, i) => { const q = (tl * 0.32 + i / 7) % 1; k.position.set(-240 + i * 80 + 16 * sen(tl * 2 + i), 250 - 480 * q, 0.3); k.rotation.z = tl + i; }); } };
}
function marea_luna() {
  const g = G(), l = luna(70, 'feliz'); cruza(g, l, 110, 170, 0); const m = [0, 1].map((i) => { const k = forma([[-250, -230], [-250, 0], ...Array.from({ length: 21 }, (_, j) => [-250 + j * 25, 26 * sen(j * 0.9 + i * 1.6)]), [250, 0], [250, -230]], i ? '#3FA9E0' : '#2A7FB8', i * 0.1, 11); g.add(k); return k; }); const c = G(); c.add(caja(-50, 0, 50, 70, '#F4E7CF', 0, 10), forma([[-70, 70], [70, 70], [0, 130]], '#E5484D', 0.01, 10), rect(30, 44, '#7A4322', 0.02)); c.children[2].position.y = 24; cruza(g, c, -150, -40, 0.05);
  return { g, ancho: 500, update(tl) { l.f.vive(tl); const q = 0.5 - 0.5 * cos(tl * 1.5); m.forEach((k, i) => { k.position.set(12 * sen(tl * 2 + i * 2), -70 + 74 * q - i * 26, i * 0.1); }); c.position.y = -60 + 42 * q; c.rotation.z = 0.12 * sen(tl * 2.4) * q; } };
}
function concorde_sombra() {
  const g = G(); const so = ova(150, 44, '#2B2745', 0, -170, 0, 0); g.add(so); const a = G(); a.add(forma([[-230, -10], [-250, 78], [-196, 84], [-120, 18]], '#FF5A5F', 0, 12), forma([[250, -26], [150, 12], [-180, 24], [-236, 0], [-170, -24], [140, -26]], '#F4F7FB', 0.01, 13), forma([[70, -20], [-150, -96], [-190, -84], [-150, -18]], '#C3D0E3', 0.02, 12)); for (let i = 0; i < 6; i++) a.add(punto(7, '#0B2A57', -96 + i * 38, 4, 0.03)); cruza(g, a, 0, 60, 0.2); const li = [0, 1, 2].map((i) => { const o = trazo([[0, 0], [110, 0]], 12, '#FFFFFF', 0.1); g.add(o); return o; });
  return { g, ancho: 540, update(tl) { a.position.y = 60 + 12 * sen(tl * 3); a.rotation.z = 0.06 + 0.02 * sen(tl * 2); so.position.x = 12 * sen(tl * 1.6); li.forEach((o, i) => { const q = (tl * 1.8 + i / 3) % 1; o.position.set(160 - 520 * q, [170, -30, -96][i], 0.1); o.material.opacity = sen(q * PI); }); } };
}
Object.assign(ANIMADOS_C, { luna_tapa_sol, luna_lejos, luna_cayendo, luna_orbita, punto_l1, lunar_sol, sombra_tierra, tierra_fria, marea_luna, concorde_sombra });
export { rr, flecha, nube };
