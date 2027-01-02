// ¿Y SI...? · motor 2D · dibujitos ANIMADOS propios para cuando la narración menciona algo que se mueve
// (pedido de Felipe 22/12: "si se menciona un diafragma contrayéndose y relajándose, que se muestre un dibujito
// del diafragma mientras se contrae y relaja"). Se piden en la escena con "dibujo": {"tipo": "diafragma", "en": 0.3, "x": 0, "y": 0, "tam": 1}.
// Todos son planos, con contorno de tinta, y se mueven con el tiempo local de la escena (determinista).
import * as THREE from 'three';
import { TINTA, ease, prog, circulo, elipse, trazo, poligono } from './dibujo.js';
import { ANIMADOS_B } from './animados_b.js';
import { ANIMADOS_C } from './animados_c.js';
import { ANIMADOS_D } from './animados_d.js';

const contorno = (pts, ancho, z) => trazo(pts.concat([pts[0]]), ancho, TINTA, z);
const arco = (cx, cy, rx, ry, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

// Diafragma: caja torácica en corte, dos pulmones y la cúpula del diafragma que baja (contrae) y sube (relaja).
function diafragma() {
  const g = new THREE.Group();
  const torso = poligono([[-190, -250], [190, -250], [215, 40], [150, 250], [-150, 250], [-215, 40]], '#FFE3C9', 0);
  g.add(contorno([[-190, -250], [190, -250], [215, 40], [150, 250], [-150, 250], [-215, 40]], 12, 0.02), torso);
  const pulI = poligono([...arco(-88, 70, 78, 150, 0, Math.PI * 2, 30)], '#FF9BB0', 0.1), pulD = poligono([...arco(88, 70, 78, 150, 0, Math.PI * 2, 30)], '#FF9BB0', 0.1);
  const pI = new THREE.Group(), pD = new THREE.Group();
  pI.add(pulI, contorno(arco(-88, 70, 78, 150, 0, Math.PI * 2, 30), 8, 0.11)); pD.add(pulD, contorno(arco(88, 70, 78, 150, 0, Math.PI * 2, 30), 8, 0.11));
  pI.position.set(0, 0, 0.1); pD.position.set(0, 0, 0.1);
  g.add(pI, pD);
  // Cúpula: semielipse con la base en y = -150 (se aplasta al contraerse).
  const cupula = new THREE.Group();
  const pts = arco(0, 0, 190, 120, 0, Math.PI, 30);
  cupula.add(poligono(pts, '#E5484D', 0.2), trazo(pts.concat([pts[0]]), 10, TINTA, 0.21));
  cupula.position.set(0, -150, 0.2); g.add(cupula);
  // Flechas de aire: entran al contraerse, salen al relajarse.
  const fl = new THREE.Group();
  for (const x of [-88, 88]) fl.add(poligono([[x - 26, 270], [x + 26, 270], [x, 220]], '#38B6FF', 0.3), trazo([[x, 330], [x, 268]], 14, '#38B6FF', 0.3));
  g.add(fl);
  const flechasAbajo = new THREE.Group(); g.add(flechasAbajo);
  return {
    g, ancho: 440,
    update(tl) {
      const c = 0.5 - 0.5 * Math.cos(tl * Math.PI * 2 / 2.6); // 0 relajado ↔ 1 contraído
      cupula.scale.y = 1 - 0.7 * c; cupula.position.y = -150 - 14 * c;
      for (const p of [pI, pD]) { p.scale.set(1 + 0.1 * c, 1 + 0.2 * c, 1); p.position.y = -0.2 * 150 * c * 0.4; }
      fl.position.y = (c - 0.5) * -40; fl.scale.y = c > 0.5 ? 1 : 0.8; fl.rotation.z = c > 0.5 ? 0 : Math.PI; fl.position.y += c > 0.5 ? 0 : 560;
    },
  };
}

// Corazón: late con dos golpes seguidos.
function corazon() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI * 2; pts.push([16 * Math.sin(t) ** 3 * 11, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 11]); }
  const cu = new THREE.Group(); cu.add(poligono(pts, '#E5484D', 0), trazo(pts.concat([pts[0]]), 12, TINTA, 0.01));
  const br = elipse(30, 20, '#FFFFFF', 0.02); br.position.set(-70, 90, 0.02); br.material.opacity = 0.5; cu.add(br);
  g.add(cu);
  return { g, ancho: 380, update(tl) { const f = tl % 1.0; const k = Math.max(Math.sin(Math.min(f / 0.16, 1) * Math.PI), 0.7 * Math.sin(Math.min(Math.max(f - 0.22, 0) / 0.16, 1) * Math.PI)); const s = 1 + 0.16 * k; cu.scale.set(s, s, 1); } };
}

// Disco de vinilo: gira y, cada 1,2 s, "salta" hacia atrás como un disco rayado; notas que salen y vuelven.
function disco() {
  const g = new THREE.Group(), v = new THREE.Group();
  v.add(circulo(206, TINTA, 0, 64), circulo(194, '#2A2638', 0.01, 64));
  for (const r of [165, 135, 108]) v.add(circulo(r + 3, '#4A4466', 0.02 + (200 - r) * 1e-4, 64), circulo(r - 2, '#2A2638', 0.0205 + (200 - r) * 1e-4, 64));
  for (const a of [0.5, 0.5 + Math.PI]) v.add(trazo(arco(0, 0, 150, 150, a, a + 0.75, 14), 16, '#8E88B0', 0.05));
  v.add(circulo(84, TINTA, 0.06, 40), circulo(74, '#FF5A8A', 0.07, 40), trazo([[-40, 28], [40, 28]], 10, '#FFFFFF', 0.08), circulo(15, '#FFFFFF', 0.09, 24));
  g.add(v);
  const notas = [0, 1, 2].map((k) => { const n = new THREE.Group(), c = ['#FFD23F', '#38B6FF', '#7CE38B'][k]; const cab = elipse(30, 22, c, 0.21), bor = elipse(37, 29, TINTA, 0.2); n.add(trazo([[24, 0], [24, 110], [62, 84]], 22, TINTA, 0.19), trazo([[24, 0], [24, 110], [62, 84]], 10, c, 0.205), bor, cab); g.add(n); return n; });
  return { g, ancho: 420, update(tl) {
    const T = 1.2, k = Math.floor(tl / T), f = (tl % T) / T; // avanza y salta al mismo surco
    v.rotation.z = -(k * 0.35 + (f < 0.86 ? f / 0.86 * 2.6 : 2.6 * (1 - ease.out((f - 0.86) / 0.14))));
    notas.forEach((n, i) => { const q = (tl / 1.6 + i / 3) % 1, a = 0.75 + i * 0.75; n.position.set(Math.cos(a) * (190 + 130 * q), Math.sin(a) * (190 + 130 * q), 0.2); const s = Math.sin(q * Math.PI); n.scale.set(s, s, 1); n.rotation.z = Math.sin(tl * 4 + i) * 0.2; });
  } };
}

// Boca que mastica e infla un globo de chicle hasta que explota y vuelve a empezar.
function chicle() {
  const g = new THREE.Group();
  const labio = elipse(150, 78, '#E5484D', 0.01), borde = elipse(161, 89, TINTA, 0), hueco = elipse(108, 40, '#5A1522', 0.02);
  const dientes = poligono([[-86, 20], [86, 20], [74, 2], [-74, 2]], '#FFFFFF', 0.03);
  const boca = new THREE.Group(); boca.add(borde, labio, hueco, dientes); boca.position.y = -120; g.add(boca);
  const globo = new THREE.Group(); const br = elipse(26, 40, '#FFFFFF', 0.12); br.position.set(-62, 66, 0.12); br.rotation.z = -0.6;
  globo.add(circulo(158, TINTA, 0.1, 56), circulo(147, '#FF8FB8', 0.11, 56), br); g.add(globo);
  const rayos = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; rayos.add(trazo([[Math.cos(a) * 120, Math.sin(a) * 120], [Math.cos(a) * 205, Math.sin(a) * 205]], 18, '#FF8FB8', 0.13)); } rayos.position.y = 30; g.add(rayos);
  return { g, ancho: 400, update(tl) {
    const T = 2.4, f = (tl % T) / T; const m = f < 0.3 ? Math.abs(Math.sin(f / 0.3 * Math.PI * 2)) : 0;
    boca.scale.set(1 - 0.12 * m, 0.72 + 0.4 * m, 1);
    const k = f < 0.3 ? 0 : f < 0.88 ? ease.out((f - 0.3) / 0.58) : 0; globo.visible = k > 0.02; globo.scale.set(Math.max(k, 0.01), Math.max(k, 0.01), 1); globo.position.y = -120 + 150 * k;
    const e = f >= 0.88 ? (f - 0.88) / 0.12 : -1; rayos.visible = e >= 0; if (e >= 0) rayos.scale.set(0.7 + 0.5 * e, 0.7 + 0.5 * e, 1);
  } };
}

// Reloj con las agujas desbocadas: el tiempo que "se pasa volando" (24/12, S054). Alitas que baten a los costados.
function reloj_volando() {
  const g = new THREE.Group(), c = new THREE.Group();
  const alas = [-1, 1].map((s) => { const a = new THREE.Group(); const p = [[0, -20], [70, 70], [170, 110], [150, 50], [190, 30], [140, -10], [160, -45], [60, -60]].map(([x, y]) => [x * s, y]); a.add(poligono(p, '#FFFFFF', 0), contorno(p, 11, 0.01)); a.position.set(s * 165, 20, -0.1); g.add(a); return a; });
  c.add(circulo(190, TINTA, 0.1, 64), circulo(176, '#FFD23F', 0.11, 64), circulo(146, '#FFFFFF', 0.12, 64));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = i % 3 ? 122 : 112; c.add(trazo([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * 134, Math.sin(a) * 134]], i % 3 ? 7 : 12, TINTA, 0.13)); }
  const m = new THREE.Group(), h = new THREE.Group(); m.add(trazo([[0, -18], [0, 108]], 12, '#E5484D', 0.15)); h.add(trazo([[0, -12], [0, 70]], 18, TINTA, 0.14)); c.add(h, m, circulo(16, TINTA, 0.16, 20)); g.add(c);
  return { g, ancho: 560, update(tl) { m.rotation.z = -tl * 14; h.rotation.z = -tl * 14 / 12 - 0.8; alas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 0.45 * Math.sin(tl * 16); }); g.position.y = 0; c.position.y = 14 * Math.sin(tl * 5); } };
}

// Calendario al que se le vuelan las hojas, una tras otra (24/12, S054).
function calendario_volando() {
  const g = new THREE.Group();
  const caja = (x0, y0, x1, y1, col, z) => { const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; const k = new THREE.Group(); k.add(poligono(p, col, z), contorno(p, 11, z + 0.005)); return k; };
  const cuadros = (z) => { const k = new THREE.Group(); for (let f = 0; f < 3; f++) for (let q = 0; q < 4; q++) k.add(poligono([[-118 + q * 64, 40 - f * 66], [-74 + q * 64, 40 - f * 66], [-74 + q * 64, 0 - f * 66], [-118 + q * 64, 0 - f * 66]], (f * 4 + q) % 5 === 2 ? '#FF7A59' : '#BFD7EA', z)); return k; };
  g.add(caja(-160, -170, 160, 170, '#FFFFFF', 0), cuadros(0.01), caja(-160, 90, 160, 170, '#E5484D', 0.02));
  for (const x of [-85, 85]) g.add(trazo([[x, 140], [x, 205]], 20, TINTA, 0.9));
  const hojas = [0, 1, 2].map((i) => { const k = new THREE.Group(); k.add(caja(-150, -160, 150, 85, '#FFFFFF', 0.1 + i * 0.05), cuadros(0.11 + i * 0.05)); g.add(k); return k; });
  return { g, ancho: 420, update(tl) { hojas.forEach((k, i) => { const q = (tl / 1.5 + i / 3) % 1, e = q * q; k.position.set(230 * e, 330 * e, 0); k.rotation.z = -1.5 * e; const s = 1 - 0.75 * q; k.scale.set(s, s, 1); k.visible = q > 0.02; }); } };
}

// Enchufe argentino (tipo I) que es una cara: las dos ranuras inclinadas son ojos preocupados que parpadean y miran (25/12, S056).
function enchufe() {
  const g = new THREE.Group(), c = new THREE.Group();
  const cuadro = (r, k) => [[-r, -r + k], [-r + k, -r], [r - k, -r], [r, -r + k], [r, r - k], [r - k, r], [-r + k, r], [-r, r - k]];
  c.add(poligono(cuadro(215, 40), '#FFFFFF', 0), contorno(cuadro(215, 40), 13, 0.01), circulo(158, TINTA, 0.02, 64), circulo(147, '#E9EEF7', 0.03, 64));
  for (const [x, y] of [[-178, 178], [178, 178], [-178, -178], [178, -178]]) c.add(circulo(11, '#9AA3B5', 0.04, 20));
  const ojos = [-1, 1].map((q) => { const o = new THREE.Group(); o.add(trazo([[0, -40], [0, 40]], 30, TINTA, 0.05)); const b = circulo(8, '#FFFFFF', 0.06, 20); b.position.set(0, 14, 0.06); o.add(b); o.position.set(q * 62, 38, 0); o.rotation.z = q * 0.52; c.add(o); return o; });
  const boca = trazo([[0, -34], [0, 34]], 28, TINTA, 0.05); boca.position.y = -76; c.add(boca);
  const gota = new THREE.Group(); const pg = [[0, 46], [26, 0], [20, -24], [0, -34], [-20, -24], [-26, 0]]; gota.add(poligono(pg, '#38B6FF', 0.2), contorno(pg, 8, 0.21)); g.add(c, gota);
  return { g, ancho: 450, update(tl) {
    const f = tl % 1.9, cerrado = f > 1.72 ? 0.12 : 1; const mira = Math.sin(tl * 2.1) * 13;
    ojos.forEach((o, i) => { o.scale.y = cerrado; o.position.x = (i ? 62 : -62) + mira; });
    boca.scale.y = 0.8 + 0.35 * Math.abs(Math.sin(tl * 3.2)); boca.position.x = mira * 0.6; c.rotation.z = 0.05 * Math.sin(tl * 2.6);
    const q = (tl / 1.4) % 1; gota.position.set(182, 150 - 190 * q, 0.2); gota.scale.set(Math.sin(q * Math.PI), Math.sin(q * Math.PI), 1);
  } };
}

// Nube con cara: se infla, parpadea y sonríe (25/12, S056).
function nube_cara() {
  const g = new THREE.Group(), c = new THREE.Group();
  const bolas = [[-150, -20, 92], [-60, 50, 118], [70, 60, 128], [165, -10, 92], [0, -45, 110], [-85, -50, 88], [100, -50, 92]];
  for (const [x, y, r] of bolas) { const k = circulo(r + 12, TINTA, 0, 48); k.position.set(x, y, 0); c.add(k); }
  for (const [x, y, r] of bolas) { const k = circulo(r, '#FFFFFF', 0.01, 48); k.position.set(x, y, 0.01); c.add(k); }
  const ojos = [-58, 62].map((x) => { const o = elipse(17, 27, TINTA, 0.03); o.position.set(x, 40, 0.03); c.add(o); return o; });
  for (const x of [-104, 108]) { const m = elipse(28, 17, '#FFB3C7', 0.03); m.position.set(x, -4, 0.03); c.add(m); }
  c.add(trazo(arco(2, 2, 44, 34, Math.PI * 1.1, Math.PI * 1.9, 18), 12, TINTA, 0.04)); g.add(c);
  return { g, ancho: 520, update(tl) { const s = 1 + 0.03 * Math.sin(tl * 3); c.scale.set(s, 2 - s, 1); c.position.x = 16 * Math.sin(tl * 1.4); const b = tl % 2.1 > 1.95 ? 0.12 : 1; ojos.forEach((o) => { o.scale.y = 27 * b; }); } };
}

// Tostada con cara dorada que salta como recién hecha, con vapor (25/12, S056).
function tostada() {
  const g = new THREE.Group(), c = new THREE.Group();
  const pan = [[-150, -180], [150, -180], [160, 20], ...arco(95, 95, 105, 100, -0.4, Math.PI * 0.62, 14), ...arco(-95, 95, 105, 100, Math.PI * 0.38, Math.PI + 0.4, 14), [-160, 20]];
  const miga = pan.map(([x, y]) => [x * 0.84, y * 0.84 + 2]);
  c.add(poligono(pan, '#B9713A', 0), contorno(pan, 13, 0.01), poligono(miga, '#F6D08E', 0.02));
  const ojos = [-52, 52].map((x) => { const o = elipse(20, 25, '#8A4B22', 0.04); o.position.set(x, 40, 0.04); c.add(o); return o; });
  const boca = trazo(arco(0, -28, 58, 44, Math.PI * 1.08, Math.PI * 1.92, 18), 17, '#8A4B22', 0.04); c.add(boca);
  const vapor = [-70, 0, 70].map((x, i) => { const v = trazo([[0, 0], [16, 26], [-12, 54], [12, 84]], 12, '#FFFFFF', 0.3); v.position.x = x; g.add(v); return v; });
  g.add(c);
  return { g, ancho: 400, update(tl) {
    const f = (tl % 1.6) / 1.6, h = f < 0.45 ? Math.sin(f / 0.45 * Math.PI) : 0; c.position.y = 62 * h; const a = f >= 0.45 && f < 0.6 ? Math.sin((f - 0.45) / 0.15 * Math.PI) : 0; c.scale.set(1 + 0.08 * a, 1 - 0.1 * a, 1);
    const b = tl % 2.3 > 2.15 ? 0.12 : 1; ojos.forEach((o) => { o.scale.y = 25 * b; });
    vapor.forEach((v, i) => { const q = (tl / 1.3 + i / 3) % 1; v.position.y = 205 + 70 * q; const s = Math.sin(q * Math.PI); v.scale.set(s, s, 1); });
  } };
}

// Pie descalzo que salta sobre la arena hirviendo, con ondas de calor (26/12, S058).
function pie_arena() {
  const g = new THREE.Group(), pie = new THREE.Group();
  const piel = '#F2B48A';
  const suelo = [[-240, -120], ...arco(0, -120, 240, 46, Math.PI, 0, 24), [240, -210], [-240, -210]];
  g.add(poligono(suelo, '#FFC24B', 0), contorno(suelo, 12, 0.01));
  for (const [x, y] of [[-170, -150], [-80, -170], [20, -145], [110, -175], [185, -150]]) { const k = circulo(8, '#D98E2B', 0.02, 16); k.position.set(x, y, 0.02); g.add(k); }
  const forma = [[-70, 230], [-78, 60], [-104, 0], [-96, -52], [-40, -62], [70, -58], [168, -56], [190, -24], [160, 6], [92, 26], [40, 70], [34, 230]];
  pie.add(poligono(forma, piel, 0.1), contorno(forma, 13, 0.11));
  for (let i = 0; i < 4; i++) { const d = circulo(24 - i * 2, TINTA, 0.12, 24), q = circulo(17 - i * 2, piel, 0.13, 24); const x = 178 - i * 30, y = 2 + i * 9; d.position.set(x, y, 0.12); q.position.set(x, y, 0.13); pie.add(d, q); }
  const pant = [[-92, 240], [56, 240], [50, 160], [-86, 160]]; pie.add(poligono(pant, '#3D8BFF', 0.14), contorno(pant, 12, 0.15));
  const rojo = trazo([[-86, -50], [160, -44]], 20, '#E5484D', 0.12); pie.add(rojo); g.add(pie);
  const ondas = [-190, -60, 90, 215].map((x) => { const v = trazo([[0, 0], [18, 28], [-14, 58], [14, 90]], 15, '#FF5A3D', 0.3); v.position.x = x; g.add(v); return v; });
  return { g, ancho: 480, update(tl) {
    const f = (tl % 0.62) / 0.62, h = Math.sin(f * Math.PI); pie.position.y = -52 + 92 * h; pie.rotation.z = 0.12 * Math.sin(tl * 10.1); const a = f < 0.12 || f > 0.9 ? 1 : 0; pie.scale.set(1 + 0.05 * a, 1 - 0.07 * a, 1);
    ondas.forEach((v, i) => { const q = (tl / 1.0 + i / 4) % 1; v.position.y = -110 + 100 * q; const s = Math.sin(q * Math.PI); v.scale.set(s, s, 1); });
  } };
}

// Corte de la arena: el sol pega arriba, la capa de arriba se pone roja y late; las flechas rebotan y abajo sigue azul (26/12, S058).
const CAPAS_ARENA = ['#E5484D', '#FF9A3D', '#FFD27A', '#A9D8E8', '#5AB4F0'];
function bloqueArena(g) {
  const w = 230, alto = 66, y0 = 40; const capas = CAPAS_ARENA.map((c, i) => { const y = y0 - i * alto; const m = poligono([[-w, y], [w, y], [w, y - alto], [-w, y - alto]], c, 0.02); g.add(m); return m; });
  g.add(contorno([[-w, y0], [w, y0], [w, y0 - alto * 5], [-w, y0 - alto * 5]], 13, 0.05));
  for (let i = 0; i < 26; i++) { const k = circulo(5 + (i % 3) * 2, '#8A5A2B', 0.04, 12); k.material.opacity = 0.45; k.position.set(-205 + (i * 97) % 410, y0 - 20 - (i * 61) % 295, 0.04); g.add(k); }
  return capas;
}
function corte_arena() {
  const g = new THREE.Group(); const capas = bloqueArena(g);
  const sol = new THREE.Group(); sol.add(circulo(70, TINTA, 0, 40), circulo(59, '#FFB020', 0.01, 40)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; sol.add(trazo([[Math.cos(a) * 86, Math.sin(a) * 86], [Math.cos(a) * 112, Math.sin(a) * 112]], 14, '#FFB020', 0.02)); } sol.position.set(0, 290, 0); g.add(sol);
  const fl = [-150, 0, 150].map((x) => { const k = new THREE.Group(); k.add(trazo([[0, 70], [0, 14]], 18, '#FFD23F', 0.3), poligono([[-28, 20], [28, 20], [0, -20]], '#FFD23F', 0.31)); k.position.x = x; g.add(k); return k; });
  return { g, ancho: 480, update(tl) {
    sol.rotation.z = tl * 0.5; const s = 1 + 0.05 * Math.sin(tl * 5); capas[0].scale.y = 1; capas[0].material.opacity = 0.78 + 0.22 * Math.sin(tl * 6); sol.scale.set(s, s, 1);
    fl.forEach((k, i) => { const q = (tl / 0.9 + i / 3) % 1; k.position.y = q < 0.6 ? 170 - 145 * (q / 0.6) : 25 + 60 * Math.sin((q - 0.6) / 0.4 * Math.PI / 2); const v = q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4; k.scale.set(v, v, 1); });
  } };
}

// Palita que cava: la capa caliente se abre y aparece la arena fresca con destellos (26/12, S058).
function pozo_arena() {
  const g = new THREE.Group(); bloqueArena(g);
  const pozo = new THREE.Group(); const hueco = [[-95, 6], [95, 6], [62, -150], [-62, -150]]; pozo.add(poligono(hueco, '#2B6FA8', 0.1), contorno(hueco, 11, 0.11)); const fondo = poligono([[-70, -112], [70, -112], [62, -150], [-62, -150]], '#8EE3FF', 0.12); pozo.add(fondo); pozo.position.y = 40; g.add(pozo);
  const pala = new THREE.Group(); const hoja = [[-46, 0], [46, 0], [40, -80], [0, -118], [-40, -80]]; pala.add(trazo([[0, 0], [0, 150]], 34, TINTA, 0.2), trazo([[0, 0], [0, 150]], 18, '#FFD23F', 0.21), poligono(hoja, '#E5484D', 0.22), contorno(hoja, 11, 0.23), trazo([[-38, 158], [38, 158]], 36, TINTA, 0.22), trazo([[-38, 158], [38, 158]], 20, '#FFD23F', 0.23)); g.add(pala);
  const chispas = [0, 1, 2].map((i) => { const c = new THREE.Group(); c.add(trazo([[0, -24], [0, 24]], 10, '#FFFFFF', 0.4), trazo([[-24, 0], [24, 0]], 10, '#FFFFFF', 0.4)); c.position.set([-40, 10, 45][i], [-70, -95, -60][i], 0.4); g.add(c); return c; });
  return { g, ancho: 480, update(tl) {
    const k = ease.out(prog(tl, 0.2, 1.5)); pozo.scale.set(Math.max(0.02, k), Math.max(0.02, k), 1); pala.position.set(110 + 30 * Math.sin(tl * 6), 130 + 50 * Math.sin(tl * 6), 0.2); pala.rotation.z = -0.5 + 0.22 * Math.sin(tl * 6);
    chispas.forEach((c, i) => { const q = Math.max(0, Math.sin(tl * 4 + i * 2)) * (tl > 1.2 ? 1 : 0); c.scale.set(q, q, 1); });
  } };
}

// Reloj que abre un ojo y te busca con la mirada (26/12, S059).
function reloj_ojo() {
  const g = new THREE.Group();
  g.add(circulo(206, TINTA, 0, 64), circulo(192, '#3D8BFF', 0.01, 64), circulo(160, TINTA, 0.02, 64), circulo(150, '#FFFFFF', 0.03, 64));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(trazo([[Math.cos(a) * 122, Math.sin(a) * 122], [Math.cos(a) * 138, Math.sin(a) * 138]], i % 3 ? 7 : 13, TINTA, 0.04)); }
  const agujas = new THREE.Group(); agujas.add(trazo([[0, 0], [0, 104]], 13, TINTA, 0.05), trazo([[0, 0], [0, 66]], 18, TINTA, 0.05)); g.add(agujas); // las doce
  const ojo = new THREE.Group(), forma = [...arco(0, -62, 128, 124, Math.PI * 0.84, Math.PI * 0.16, 20).map(([x, y]) => [x, y]), ...arco(0, 62, 128, 124, -Math.PI * 0.16, -Math.PI * 0.84, 20)];
  ojo.add(poligono(forma, '#FFFFFF', 0.1), contorno(forma, 14, 0.14)); const iris = new THREE.Group(); iris.add(circulo(44, TINTA, 0.11, 40), circulo(36, '#E5484D', 0.12, 40), circulo(17, TINTA, 0.125, 30)); const br = circulo(8, '#FFFFFF', 0.13, 20); br.position.set(12, 13, 0.13); iris.add(br); ojo.add(iris); g.add(ojo);
  return { g, ancho: 420, update(tl) { const k = ease.out(prog(tl, 0.35, 0.35)); const b = tl > 1 && tl % 1.7 < 0.12 ? 0.1 : 1; ojo.scale.set(1, Math.max(0.02, k * b), 1); ojo.visible = tl > 0.35; agujas.visible = tl < 0.45; iris.position.x = tl < 0.8 ? 0 : 34 * Math.sin((tl - 0.8) * 2.6); g.rotation.z = 0.04 * Math.sin(tl * 5); } };
}

// Uña con una marquita de lima que sube con el crecimiento, al lado de una regla (27/12, S061).
function unia_marca() {
  const g = new THREE.Group();
  const dedo = [...arco(0, 40, 128, 150, Math.PI, 0, 24), [128, -270], [-128, -270]];
  g.add(poligono(dedo, '#FFD0A8', 0), contorno(dedo, 13, 0.01), trazo(arco(0, -190, 70, 16, Math.PI, Math.PI * 2, 12), 8, '#D99A6C', 0.02));
  const unia = (alto) => [...arco(0, alto, 86, 40, Math.PI, 0, 18), [82, -70], ...arco(0, -70, 82, 46, 0, -Math.PI, 18)];
  const cr = new THREE.Group(); g.add(cr); // la uña se rehace al crecer
  const regla = new THREE.Group(); const R = [[176, -130], [250, -130], [250, 290], [176, 290]]; regla.add(poligono(R, '#FFD23F', 0.1), contorno(R, 11, 0.11));
  for (let i = 0; i < 10; i++) regla.add(trazo([[178, -110 + i * 42], [i % 2 ? 200 : 218, -110 + i * 42]], 8, TINTA, 0.12)); g.add(regla);
  const marca = new THREE.Group(); marca.add(trazo([[-58, 0], [58, 0]], 20, TINTA, 0.3), trazo([[-58, 0], [58, 0]], 9, '#E5484D', 0.31), trazo([[92, 0], [160, 0]], 8, '#E5484D', 0.31)); g.add(marca);
  const base = unia(150), n = new THREE.Group(); n.add(poligono(base, '#FF9FB0', 0.03), contorno(base, 11, 0.05)); const punta = [...arco(0, 150, 86, 40, Math.PI, 0, 18), ...arco(0, 128, 84, 26, 0, Math.PI, 18)]; n.add(poligono(punta, '#FFFFFF', 0.04)); const luna = elipse(48, 24, '#FFE3E8', 0.035); luna.position.set(0, -84, 0.035); n.add(luna); cr.add(n);
  return { g, ancho: 480, update(tl) { const k = (tl / 2.6) % 1, q = ease.inOut(Math.min(1, k * 1.15)); marca.position.y = -60 + 165 * q; n.scale.y = 1 + 0.12 * q; n.position.y = 70 * 0.12 * q; const a = k > 0.92 ? (1 - k) / 0.08 : Math.min(1, k * 10); marca.scale.set(Math.max(0.02, a), 1, 1); g.rotation.z = 0.03 * Math.sin(tl * 2); } };
}

// Tres dedos que teclean por turnos, con rayitas de golpe (27/12, S061).
function dedo_teclea() {
  const g = new THREE.Group(); const mesa = [[-250, -210], [250, -210], [250, -270], [-250, -270]]; g.add(poligono(mesa, '#8A5A3B', 0), contorno(mesa, 12, 0.01));
  const dedos = [-155, 0, 155].map((x) => {
    const d = new THREE.Group(), f = [...arco(0, 0, 58, 62, 0, -Math.PI, 18), [-58, 250], [58, 250]]; d.add(poligono(f, '#FFD0A8', 0.1), contorno(f, 12, 0.11));
    const u = [...arco(0, -4, 36, 38, 0, -Math.PI, 14), ...arco(0, 62, 36, 20, Math.PI, 0, 14)]; d.add(poligono(u, '#FF9FB0', 0.12), contorno(u, 8, 0.13), trazo([[-34, 130], [34, 130]], 7, '#D99A6C', 0.12)); d.position.x = x; g.add(d);
    const r = new THREE.Group(); for (const a of [-0.9, 0.9]) r.add(trazo([[Math.sin(a) * 74, 6], [Math.sin(a) * 112, 40]], 12, '#FFB020', 0.2)); r.position.set(x, -200, 0.2); g.add(r); return { d, r };
  });
  return { g, ancho: 500, update(tl) { dedos.forEach(({ d, r }, i) => { const f = ((tl / 0.72) + i / 3) % 1, alto = Math.sin(Math.min(1, f / 0.7) * Math.PI); d.position.y = -146 + 95 * alto; const v = f > 0.7 && f < 0.95 ? 1 : 0; r.visible = !!v; }); } };
}

// ---- 28/12 · S063 (doce uvas) y S064 (ventilador) ----
const caja4 = (x0, y0, x1, y1, col, z, borde = 11) => { const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; const k = new THREE.Group(); k.add(poligono(p, col, z), contorno(p, borde, z + 0.005)); return k; };
function uva(r, col = '#8E4FD6') { const k = new THREE.Group(); const b = circulo(r * 0.26, '#FFFFFF', 0.02, 16); b.position.set(-r * 0.32, r * 0.36, 0.02); b.material.opacity = 0.8; k.add(circulo(r + 8, TINTA, 0, 36), circulo(r, col, 0.01, 36), b); return k; }

// Racimo de doce uvas: laten y se van de a una, como con las campanadas; después vuelve entero.
function racimo_uvas() {
  const g = new THREE.Group();
  g.add(trazo([[0, 130], [-6, 185], [26, 230]], 26, TINTA, 0), trazo([[0, 130], [-6, 185], [26, 230]], 13, '#8A5A2B', 0.01));
  const hoja = [[6, 170], [60, 226], [140, 226], [186, 176], [140, 138], [62, 134]]; g.add(poligono(hoja, '#4FBF5B', 0.02), contorno(hoja, 11, 0.03), trazo([[20, 172], [150, 182]], 8, '#2E8B3D', 0.04));
  const pos = [[-126, 96], [-42, 108], [42, 108], [126, 96], [-84, 28], [0, 34], [84, 28], [-42, -44], [42, -44], [-78, -104], [78, -104], [0, -116]];
  const us = pos.map(([x, y], i) => { const u = uva(46); u.position.set(x, y, 0.1 + i * 0.03); g.add(u); return { u, x, y }; });
  return { g, ancho: 440, update(tl) {
    const T = 4.6, f = tl % T; g.rotation.z = 0.05 * Math.sin(tl * 2.2);
    us.forEach(({ u, x, y }, i) => { const t = f - 0.9 - i * 0.26; let s = 1 + 0.04 * Math.sin(tl * 5 + i); u.position.set(x, y, 0.1 + i * 0.03); if (t > 0 && f < T - 0.35) { const q = Math.min(1, t / 0.34); u.position.y = y + 210 * Math.sin(q * Math.PI * 0.75) ; s = 1 - q; } else if (f >= T - 0.35) s = (f - T + 0.35) / 0.35; u.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); });
  } };
}

// Torre con reloj en las doce y campana que se balancea, con ondas de sonido.
function campanario() {
  const g = new THREE.Group();
  g.add(caja4(-120, -260, 120, 60, '#E9C48E', 0)); const techo = [[-150, 200], [150, 200], [0, 300]]; g.add(poligono(techo, '#C0392B', 0.2), contorno(techo, 12, 0.21));
  g.add(caja4(-140, 50, 140, 84, '#C98F55', 0.1), caja4(-122, 84, -92, 200, '#E9C48E', 0.1), caja4(92, 84, 122, 200, '#E9C48E', 0.1));
  g.add(circulo(94, TINTA, 0.12, 48), circulo(82, '#FFFFFF', 0.13, 48)); const rel = new THREE.Group();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rel.add(trazo([[Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a) * 73, Math.sin(a) * 73]], i % 3 ? 5 : 9, TINTA, 0.14)); }
  const m = new THREE.Group(); m.add(trazo([[0, 0], [0, 58]], 9, '#E5484D', 0.16)); rel.add(m, trazo([[0, 0], [0, 38]], 13, TINTA, 0.15), circulo(10, TINTA, 0.17, 16)); g.children.slice(-2).forEach((c) => { c.position.y = -70; }); rel.position.set(0, -70, 0); g.add(rel);
  const c = new THREE.Group(); const cp = [[-20, 0], [20, 0], [34, -52], [56, -86], [-56, -86], [-34, -52]]; const bad = circulo(13, TINTA, 0.29, 20); bad.position.set(0, -96, 0.29); c.add(bad, poligono(cp, '#FFC93C', 0.3), contorno(cp, 11, 0.31)); c.position.set(0, 196, 0.3); g.add(c);
  const ondas = [-1, 1].flatMap((s) => [0, 1].map((k) => { const o = trazo(arco(0, 0, 60 + k * 44, 60 + k * 44, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6, 12), 13, '#FFC93C', 0.4); o.position.set(s * 96, 140, 0.4); g.add(o); return { o, k }; }));
  return { g, ancho: 380, update(tl) { c.rotation.z = 0.42 * Math.sin(tl * 6.2); m.rotation.z = Math.max(0, 0.5 - tl * 0.7); const f = (tl * 6.2 / Math.PI) % 1; ondas.forEach(({ o, k }) => { const v = Math.max(0, Math.sin(Math.min(1, Math.max(0, f * 1.4 - k * 0.3)) * Math.PI)); o.scale.set(0.9 + 0.1 * v, 0.9 + 0.1 * v, 1); o.material.opacity = v; }); } };
}

// Dos copas de champán que chocan y salpican burbujas.
function brindis() {
  const g = new THREE.Group();
  const copa = (s) => { const c = new THREE.Group(); const v = [[-52, 170], [52, 170], [40, 20], [0, -26], [-40, 20]], l = [[-47, 110], [47, 110], [36, 24], [0, -14], [-36, 24]]; c.add(trazo([[0, -26], [0, -150]], 25, TINTA, 0), trazo([[0, -26], [0, -150]], 9, '#D8F1FF', 0.01), trazo([[-52, -156], [52, -156]], 26, TINTA, 0), trazo([[-52, -156], [52, -156]], 10, '#D8F1FF', 0.01), poligono(v, '#E8F7FF', 0.02), poligono(l, '#FFD23F', 0.03), contorno(v, 12, 0.05)); const bs = [0, 1, 2, 3].map((i) => { const b = circulo(7, '#FFFFFF', 0.04, 14); c.add(b); return { b, i }; }); g.add(c); return { c, s, bs }; };
  const cs = [copa(-1), copa(1)]; cs[1].c.position.z = 0.1;
  const ch = [0, 1, 2, 3, 4].map((i) => { const k = circulo(13, i % 2 ? '#FFD23F' : '#FFFFFF', 0.4, 18); g.add(k); return k; });
  return { g, ancho: 420, update(tl) {
    const T = 1.5, f = (tl % T) / T, j = f < 0.35 ? ease.inOut(f / 0.35) : 1 - ease.inOut((f - 0.35) / 0.65);
    cs.forEach(({ c, s, bs }) => { c.position.x = s * (134 - 62 * j); c.rotation.z = -s * -0.05 + s * 0.24 * j; bs.forEach(({ b, i }) => { const q = (tl / 1.1 + i / 4) % 1; b.position.set((i - 1.5) * 15, 14 + 88 * q, 0.04); }); });
    const q = f > 0.33 ? (f - 0.33) / 0.67 : 0; ch.forEach((k, i) => { const a = Math.PI * (0.2 + 0.15 * i); k.position.set(Math.cos(a) * 190 * q, 170 + Math.sin(a) * 150 * q - 120 * q * q, 0.4); const s = q > 0 ? 1 - q : 0.001; k.scale.set(s, s, 1); });
  } };
}

// Diario viejo que entra girando y muestra a tres señores de galera comiendo uvas. Sin titulares falsos: solo rayitas.
function diario_viejo() {
  const g = new THREE.Group(), d = new THREE.Group();
  d.add(caja4(-190, -250, 190, 250, '#F4E7CF', 0, 13)); d.add(poligono([[-160, 170], [160, 170], [160, 222], [-160, 222]], '#2A1C10', 0.02), poligono([[-60, 186], [60, 186], [60, 206], [-60, 206]], '#F4E7CF', 0.03));
  d.add(caja4(-160, -80, 160, 145, '#E2CC9E', 0.02, 8)); for (let i = 0; i < 5; i++) for (const x of [-160, 12]) d.add(trazo([[x + 6, -112 - i * 27], [x + (i === 4 ? 90 : 142), -112 - i * 27]], 10, '#A08A63', 0.03));
  const sr = [-100, 0, 100].map((x, i) => { const s = new THREE.Group(); s.add(poligono([[-44, -76], [44, -76], [30, -14], [-30, -14]], '#2C3E50', 0.05), circulo(37, TINTA, 0.06, 30), circulo(29, '#F2C7A5', 0.07, 30), caja4(-26, 26, 26, 78, '#2A1C10', 0.08, 5), trazo([[-42, 27], [42, 27]], 13, '#2A1C10', 0.09), trazo([[-15, -8], [0, -3], [15, -8]], 9, '#5A3A22', 0.1)); for (const q of [-11, 11]) { const o = circulo(4, TINTA, 0.1, 12); o.position.set(q, 9, 0.1); s.add(o); } const u = uva(12); u.position.z = 0.12; s.add(u); s.position.set(x, 0, 0); d.add(s); return { s, u, i }; });
  g.add(d);
  return { g, ancho: 420, update(tl) { const k = ease.out(prog(tl, 0, 0.55)); d.rotation.z = -0.06 + (1 - k) * 7; d.scale.set(0.2 + 0.8 * k, 0.2 + 0.8 * k, 1); sr.forEach(({ s, u, i }) => { const f = (tl / 0.9 + i / 3) % 1; s.position.y = 4 * Math.sin(tl * 6 + i * 2); u.position.set(26 * (1 - f), -50 + 38 * f, 0.12); const e = f > 0.85 ? (1 - f) / 0.15 : 1; u.scale.set(e, e, 1); }); } };
}

// Cajón que se desborda de uvas.
function cajon_uvas() {
  const g = new THREE.Group(); const pos = [[-150, 0], [-90, 10], [-30, 4], [30, 10], [90, 4], [150, 0], [-120, 62], [-60, 70], [0, 72], [60, 70], [120, 62], [-80, 124], [-25, 132], [35, 132], [85, 124]];
  pos.forEach(([x, y], i) => { const u = uva(38, i % 3 ? '#8E4FD6' : '#A96BEB'); u.position.set(x, y, i * 0.02); g.add(u); });
  for (const y of [-30, -108, -186]) g.add(caja4(-215, y - 33, 215, y + 33, '#D99A55', 0.5)); for (const x of [-196, 196]) g.add(caja4(x - 24, -224, x + 24, 8, '#B9713A', 0.6));
  const caen = [0, 1, 2, 3].map((i) => { const u = uva(36); g.add(u); return { u, i }; });
  return { g, ancho: 480, update(tl) { caen.forEach(({ u, i }) => { const q = (tl / 1.25 + i / 4) % 1, s = i % 2 ? 1 : -1; u.position.set(s * (70 + 190 * q), 150 + 150 * Math.sin(q * Math.PI * 0.55) - 480 * q * q, 0.8); u.rotation.z = -s * q * 5; const e = Math.min(1, q * 6, (1 - q) * 6); u.scale.set(Math.max(0.001, e), Math.max(0.001, e), 1); }); } };
}

// Ventilador de pie con cara: aspas que giran y viento. calor=true: el aire sale rojo y la cara transpira.
function ventiladorBase(calor) {
  const g = new THREE.Group(), cab = new THREE.Group(), as = new THREE.Group();
  g.add(trazo([[0, -120], [0, -236]], 40, TINTA, 0), trazo([[0, -120], [0, -236]], 20, '#9AA3B5', 0.01), caja4(-105, -270, 105, -226, calor ? '#E5484D' : '#3D8BFF', 0.02));
  cab.add(circulo(186, TINTA, 0.1, 64), circulo(172, calor ? '#FFE3D0' : '#E9F6FF', 0.11, 64)); const pa = [[0, 0], [-58, 50], [-62, 118], [-14, 156], [40, 134], [46, 66]];
  for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.add(poligono(pa, calor ? '#FF7A3D' : '#38B6FF', 0.12), contorno(pa, 9, 0.125)); a.rotation.z = i * Math.PI / 2; as.add(a); } cab.add(as);
  for (const r of [160, 112]) { const k = trazo(arco(0, 0, r, r, 0, Math.PI * 2, 48), 5, TINTA, 0.14); k.material.opacity = 0.45; cab.add(k); }
  cab.add(circulo(70, TINTA, 0.15, 40), circulo(59, '#FFD23F', 0.16, 40)); const ojos = [-22, 22].map((x) => { const o = elipse(8, 12, TINTA, 0.17); o.position.set(x, 12, 0.17); cab.add(o); return o; }); cab.add(trazo(calor ? arco(0, -34, 24, 14, 0.2, Math.PI - 0.2, 12) : arco(0, -8, 26, 20, Math.PI * 1.12, Math.PI * 1.88, 12), 8, TINTA, 0.17)); g.add(cab);
  const v = [0, 1, 2, 3, 4].map((i) => { const pts = Array.from({ length: 13 }, (_, k) => [k * 14 - 84, 15 * Math.sin(k * 1.05)]); const o = new THREE.Group(); o.add(trazo(pts, 24, TINTA, 0.3), trazo(pts, 13, calor ? '#FF4B2B' : '#FFFFFF', 0.31)); g.add(o); return { o, i }; });
  return { g, ancho: 470, update(tl) { as.rotation.z = -tl * 17; cab.rotation.z = 0.07 * Math.sin(tl * 2.4) + (calor ? 0.02 * Math.sin(tl * 40) : 0); const b = tl % 2.2 > 2.05 ? 0.12 : 1; ojos.forEach((o) => { o.scale.y = 12 * b; }); v.forEach(({ o, i }) => { const q = (tl / 0.95 + i / 5) % 1, a = -0.9 + i * 0.45 + Math.PI * (i % 2); o.position.set(Math.cos(a) * (150 + 130 * q), Math.sin(a) * (120 + 90 * q), 0.3); const s = Math.sin(q * Math.PI) * 0.8; o.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); }); } };
}
const ventilador = () => ventiladorBase(false), ventilador_calor = () => ventiladorBase(true);

// Termómetro clavado: el viento pasa y la columna no se mueve.
function termometro_quieto() {
  const g = new THREE.Group(); const tubo = [...arco(0, 210, 48, 48, 0, Math.PI, 18), [-48, -150], [48, -150]]; const bul = (r, c, z) => { const k = circulo(r, c, z, 44); k.position.set(0, -190, z); return k; };
  g.add(contorno(tubo, 24, 0), bul(98, TINTA, 0.01), poligono(tubo, '#FFFFFF', 0.02), bul(85, '#FFFFFF', 0.02), bul(66, '#E5484D', 0.03), poligono([[-20, -180], [20, -180], [20, 90], [-20, 90]], '#E5484D', 0.03)); for (let i = 0; i < 8; i++) g.add(trazo([[62, -90 + i * 42], [i % 2 ? 84 : 104, -90 + i * 42]], 10, TINTA, 0.03));
  const marca = new THREE.Group(); marca.add(poligono([[-64, 90], [-112, 120], [-112, 60]], '#FFD23F', 0.1), contorno([[-64, 90], [-112, 120], [-112, 60]], 9, 0.11)); g.add(marca);
  const v = [0, 1, 2].map((i) => { const pts = Array.from({ length: 15 }, (_, k) => [k * 15 - 105, 14 * Math.sin(k)]); const o = new THREE.Group(); o.add(trazo(pts, 22, TINTA, 0.3), trazo(pts, 12, '#8EE3FF', 0.31)); g.add(o); return { o, i }; });
  return { g, ancho: 400, update(tl) { marca.position.x = -8 * Math.abs(Math.sin(tl * 5)); v.forEach(({ o, i }) => { const q = (tl / 1.1 + i / 3) % 1; o.position.set(-250 + 500 * q, 170 - i * 125, 0.3); const s = Math.sin(q * Math.PI); o.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); }); } };
}

// Piel en corte: las gotas de sudor salen del poro y el viento las seca llevándose el calor (flechas rojas).
function piel_sudor() {
  const g = new THREE.Group(); g.add(caja4(-235, -250, 235, -150, '#D9707F', 0), caja4(-235, -155, 235, -20, '#FFC9A3', 0.02)); for (const x of [-140, 0, 140]) g.add(trazo([[x, -205], [x - 16, -160], [x + 14, -110], [x, -24]], 22, TINTA, 0.05), trazo([[x, -205], [x - 16, -160], [x + 14, -110], [x, -24]], 11, '#38B6FF', 0.06));
  const go = [-140, 0, 140].map((x, i) => { const k = new THREE.Group(); const p = [[0, 52], [30, 4], [24, -24], [0, -34], [-24, -24], [-30, 4]]; k.add(poligono(p, '#38B6FF', 0.1), contorno(p, 9, 0.11)); g.add(k); return { k, x, i }; });
  const fl = [-140, 0, 140].map((x, i) => { const k = new THREE.Group(); k.add(trazo([[0, 0], [0, 78]], 30, TINTA, 0.2), poligono([[-42, 70], [42, 70], [0, 126]], TINTA, 0.2), trazo([[0, 4], [0, 74]], 15, '#FF5A3D', 0.21), poligono([[-25, 78], [25, 78], [0, 110]], '#FF5A3D', 0.21)); g.add(k); return { k, x, i }; });
  const v = [0, 1].map((i) => { const pts = Array.from({ length: 19 }, (_, k) => [k * 15 - 135, 15 * Math.sin(k * 0.9)]); const o = trazo(pts, 15, '#FFFFFF', 0.3); g.add(o); return { o, i }; });
  return { g, ancho: 480, update(tl) { go.forEach(({ k, x, i }) => { const f = (tl / 1.5 + i / 3) % 1, s = f < 0.4 ? ease.out(f / 0.4) : Math.max(0.001, 1 - (f - 0.4) / 0.35); k.position.set(x + (f > 0.4 ? (f - 0.4) * 60 : 0), 14, 0.1); k.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); }); fl.forEach(({ k, x, i }) => { const f = (tl / 1.5 + i / 3) % 1, q = f > 0.45 ? (f - 0.45) / 0.55 : 0; k.position.set(x, 50 + 130 * q, 0.2); const s = Math.sin(q * Math.PI); k.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); }); v.forEach(({ o, i }) => { const q = (tl / 0.9 + i / 2) % 1; o.position.set(-180 + 360 * q, 96 + i * 100, 0.3); o.material.opacity = 0.9 * Math.sin(q * Math.PI); }); } };
}

// Silla vacía a la que se le vuela la remera colgada: el ventilador trabaja para nadie.
function silla_sola() {
  const g = new THREE.Group(); const m = (p) => g.add(trazo(p, 36, TINTA, 0), trazo(p, 17, '#C98A3B', 0.01)); m([[-90, 230], [-90, -240]]); m([[110, -20], [110, -240]]); m([[-90, 215], [-60, 215]]); g.add(caja4(-120, -40, 140, 8, '#E5A95A', 0.02), caja4(-112, 90, -66, 235, '#E5A95A', 0.02));
  const ojos = new THREE.Group(); const zz = [0, 1, 2].map((i) => { const k = new THREE.Group(); const p = [[-26, 26], [26, 26], [-26, -26], [26, -26]]; k.add(trazo(p, 24, TINTA, 0.3), trazo(p, 11, '#FFFFFF', 0.31)); g.add(k); return { k, i }; }); g.add(ojos);
  const v = [0, 1, 2].map((i) => { const pts = Array.from({ length: 15 }, (_, k) => [k * 15 - 105, 14 * Math.sin(k)]); const o = new THREE.Group(); o.add(trazo(pts, 22, TINTA, 0.2), trazo(pts, 12, '#8EE3FF', 0.21)); g.add(o); return { o, i }; });
  return { g, ancho: 420, update(tl) { g.rotation.z = 0.025 * Math.sin(tl * 7); zz.forEach(({ k, i }) => { const q = (tl / 2 + i / 3) % 1; k.position.set(20 + 130 * q, 70 + 190 * q, 0.3); const s = (0.5 + 0.7 * q) * Math.min(1, (1 - q) * 5); k.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); }); v.forEach(({ o, i }) => { const q = (tl / 1.0 + i / 3) % 1; o.position.set(230 - 460 * q, 150 - i * 110, 0.2); const s = Math.sin(q * Math.PI); o.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); }); } };
}

// Cara simple (ojos que parpadean y boca) para los objetos con vida.
const cara = (y, tam = 1, boca = 'feliz') => {
  const k = new THREE.Group(); const oj = [-1, 1].map((s) => { const o = new THREE.Group(); o.add(elipse(20 * tam, 26 * tam, TINTA, 0.5), circulo(7 * tam, '#FFFFFF', 0.51, 14)); o.children[1].position.set(6 * tam, 9 * tam, 0.51); o.position.set(s * 46 * tam, y, 0.5); k.add(o); return o; });
  if (boca === 'susto') { const b = elipse(18 * tam, 24 * tam, TINTA, 0.5); b.position.set(0, y - 58 * tam, 0.5); k.add(b); } else k.add(trazo(arco(0, y - 38 * tam, 28 * tam, 22 * tam, Math.PI * 1.1, Math.PI * 1.9, 12), 10 * tam, TINTA, 0.5));
  return { k, parpadeo(tl) { const f = tl % 2.3; const s = f > 2.15 ? 0.12 : 1; oj.forEach((o) => { o.scale.y = s; }); } };
};

// La hoja de Año Nuevo se muda: calendario con patitas y valija, caminando.
function mes_mudanza() {
  const g = new THREE.Group(), cu = new THREE.Group();
  cu.add(caja4(-130, -120, 130, 190, '#FFFFFF', 0.1), caja4(-130, 110, 130, 190, '#E5484D', 0.12)); for (const x of [-70, 70]) cu.add(trazo([[x, 165], [x, 225]], 26, TINTA, 0.14), trazo([[x, 170], [x, 220]], 11, '#C9CED6', 0.15));
  const c = cara(30); cu.add(c.k);
  const pata = [-1, 1].map((s) => { const p = new THREE.Group(); p.add(trazo([[0, 0], [0, -92], [34, -92]], 30, TINTA, 0), trazo([[0, 0], [0, -90], [30, -90]], 13, '#FFD23F', 0.01)); p.position.set(s * 52, -118, 0); g.add(p); return { p, s }; });
  const v = new THREE.Group(); v.add(trazo([[-34, 4], [-34, 40], [34, 40], [34, 4]], 16, TINTA, 0.3), caja4(-88, -106, 88, 6, '#B9713A', 0.31), caja4(-52, -106, -30, 6, '#7A4520', 0.33, 6), caja4(30, -106, 52, 6, '#7A4520', 0.33, 6)); v.position.set(196, -40, 0.3); g.add(cu, v);
  return { g, ancho: 520, update(tl) { const f = tl * 7; pata.forEach(({ p, s }) => { p.rotation.z = 0.5 * Math.sin(f) * s; }); cu.position.y = 9 * Math.abs(Math.sin(f)); cu.rotation.z = 0.04 * Math.sin(f); v.rotation.z = 0.16 * Math.sin(f + 0.6); v.position.y = -40 + 8 * Math.abs(Math.sin(f)); c.parpadeo(tl); } };
}

// Casco de legionario con penacho que flamea y ojos que miran a los lados.
function casco_romano() {
  const g = new THREE.Group(); const pen = [...Array(9)].map((_, i) => { const a = Math.PI * (0.12 + 0.76 * i / 8); const o = new THREE.Group(); o.add(trazo([[0, 0], [0, 92]], 62, TINTA, 0), trazo([[0, 4], [0, 88]], 42, i % 2 ? '#E5484D' : '#C22F35', 0.01)); o.position.set(Math.cos(a) * 168, 40 + Math.sin(a) * 168, i * 0.002); g.add(o); return { o, a, i }; });
  const cas = [...arco(0, 40, 180, 180, 0, Math.PI, 30), [-180, -60], [180, -60]]; g.add(poligono(cas, '#E9B949', 0.1), contorno(cas, 14, 0.11), caja4(-180, -70, 180, -14, '#C98F2C', 0.13));
  const hueco = [[-120, -76], [120, -76], [104, -210], [-104, -210]]; g.add(poligono(hueco, '#F2C7A5', 0.05), contorno(hueco, 12, 0.06));
  for (const s of [-1, 1]) { const m = [[s * 178, -70], [s * 104, -70], [s * 66, -214], [s * 118, -240], [s * 164, -190]]; g.add(poligono(m, '#E9B949', 0.2), contorno(m, 12, 0.21)); }
  const oj = [-1, 1].map((s) => { const o = new THREE.Group(); o.add(elipse(26, 24, '#FFFFFF', 0.15), circulo(12, TINTA, 0.16, 18)); o.position.set(s * 42, -108, 0.15); g.add(o); return o; }); const bo = trazo([[-26, -172], [26, -172]], 11, TINTA, 0.16); g.add(bo);
  return { g, ancho: 480, update(tl) { pen.forEach(({ o, a, i }) => { o.rotation.z = a - Math.PI / 2 + 0.13 * Math.sin(tl * 6 - i * 0.7); }); oj.forEach((o) => { o.children[1].position.x = 10 * Math.sin(tl * 2.4); }); g.rotation.z = 0.03 * Math.sin(tl * 2.4); } };
}

// Casa con fuego en el techo y las ventanas (exagerado, cartoon).
function casa_fuego() {
  const g = new THREE.Group(); const te = [[-210, 40], [210, 40], [0, 200]];
  const llama = (x, y, e, i) => { const k = new THREE.Group(); const p = [[-58, 0], [-70, 60], [-34, 110], [-20, 70], [4, 180], [34, 84], [50, 116], [70, 56], [56, 0]]; const q = p.map(([a, b]) => [a * 0.55, b * 0.55]); k.add(poligono(p, '#FF6B2C', 0), contorno(p, 12, 0.01), poligono(q, '#FFD23F', 0.02)); k.position.set(x, y, 0.3); g.add(k); return { k, e, i }; };
  g.add(caja4(-160, -240, 160, 44, '#FFE3B0', 0), poligono(te, '#C0392B', 0.1), contorno(te, 14, 0.11), caja4(-44, -240, 44, -90, '#8A5A2B', 0.12), caja4(-132, -70, -60, 6, '#2A2638', 0.12), caja4(60, -70, 132, 6, '#2A2638', 0.12));
  const L = [llama(-96, 96, 0.9, 0), llama(20, 150, 1.15, 1), llama(120, 84, 0.8, 2), llama(-96, -66, 0.5, 3), llama(96, -66, 0.5, 4)];
  return { g, ancho: 460, update(tl) { L.forEach(({ k, e, i }) => { k.scale.set(e * (1 + 0.1 * Math.sin(tl * 13 + i * 2)), e * (1 + 0.22 * Math.sin(tl * 11 + i * 1.7)), 1); }); } };
}

const GRANO = [[0, 215], [-74, 178], [-138, 92], [-166, -20], [-140, -128], [-76, -196], [0, -216], [76, -196], [140, -128], [166, -20], [138, 92], [74, 178]];
const suave = (p, n = 5) => { const c = new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)), true); return c.getPoints(p.length * n).slice(0, -1).map((v) => [v.x, v.y]); };
const nubePts = (r, bultos, amp, n = 72) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; const q = r * (1 + amp * Math.abs(Math.sin(a * bultos / 2))); return [Math.cos(a) * q, Math.sin(a) * q]; });
const pocho = (r) => { const k = new THREE.Group(); const p = nubePts(r, 7, 0.32); k.add(poligono(p, '#FFF6DC', 0), contorno(p, 12, 0.02)); for (const [a, q] of [[0.5, 0.45], [2.3, 0.5], [4.1, 0.42]]) k.add(trazo(arco(Math.cos(a) * r * q, Math.sin(a) * r * q, r * 0.3, r * 0.26, a - 1.1, a + 1.1, 12), 11, '#E8C77A', 0.03)); return k; };

// Grano de maíz cortado al medio: cáscara gruesa, almidón y la gota de agua que tiembla adentro.
function grano_corte() {
  const g = new THREE.Group(); const p = suave(GRANO), q = p.map(([x, y]) => [x * 0.8, y * 0.82]); g.add(poligono(p, '#E39A1E', 0), contorno(p, 14, 0.01), poligono(q, '#FFF1C2', 0.02), contorno(q, 7, 0.03));
  const go = new THREE.Group(); const d = suave([[0, 92], [34, 22], [44, -22], [0, -58], [-44, -22], [-34, 22]]); go.add(poligono(d, '#38B6FF', 0.1), contorno(d, 11, 0.11)); const br = elipse(9, 16, '#FFFFFF', 0.12); br.position.set(-16, -8, 0.12); go.add(br); g.add(go);
  return { g, ancho: 400, update(tl) { go.scale.set(1 + 0.07 * Math.sin(tl * 5), 1 - 0.07 * Math.sin(tl * 5), 1); go.position.set(5 * Math.sin(tl * 2.2), -20 + 8 * Math.sin(tl * 3), 0.1); g.rotation.z = 0.04 * Math.sin(tl * 1.8); } };
}

// Lo mismo, pero el agua ya es vapor: burbujas que chocan contra la cáscara y flechas que empujan hacia afuera.
function grano_vapor() {
  const g = new THREE.Group(), cu = new THREE.Group(); const p = suave(GRANO), q = p.map(([x, y]) => [x * 0.8, y * 0.82]); cu.add(poligono(p, '#E0661E', 0), contorno(p, 14, 0.01), poligono(q, '#FFE0A8', 0.02), contorno(q, 7, 0.03)); g.add(cu);
  const b = [...Array(9)].map((_, i) => { const o = new THREE.Group(); const r = 15 + (i * 7) % 16; o.add(circulo(r + 6, TINTA, 0.1, 24), circulo(r, '#BFE9FF', 0.11, 24)); cu.add(o); return { o, i }; });
  const fl = [0.35, 1.3, 1.85, 2.8, 3.9, 5.5].map((a) => { const o = new THREE.Group(); o.add(trazo([[0, 0], [54, 0]], 28, TINTA, 0.2), poligono([[46, 36], [46, -36], [98, 0]], TINTA, 0.2), trazo([[3, 0], [52, 0]], 13, '#FF3B30', 0.21), poligono([[53, 21], [53, -21], [84, 0]], '#FF3B30', 0.21)); o.rotation.z = a; g.add(o); return { o, a }; });
  return { g, ancho: 560, update(tl) { b.forEach(({ o, i }) => { const a = i * 2.4 + tl * (1.6 + (i % 3) * 0.7), r = 26 + 66 * Math.abs(Math.sin(tl * 2.3 + i)); o.position.set(Math.cos(a) * r, Math.sin(a) * r * 1.25, 0.1); }); const s = 1 + 0.035 * Math.sin(tl * 30); cu.scale.set(s, s, 1); cu.position.x = 4 * Math.sin(tl * 41); fl.forEach(({ o, a }) => { const d = 1 + 0.12 * Math.abs(Math.sin(tl * 5)); o.position.set(Math.cos(a) * 178 * d, Math.sin(a) * 214 * d, 0.2); }); } };
}

// El grano se infla en pochoclo: tiembla, estalla y queda la nube blanca con un pedacito de cáscara.
function pochoclo_infla() {
  const g = new THREE.Group(); const gr = new THREE.Group(); const p = suave(GRANO).map(([x, y]) => [x * 0.62, y * 0.62]); gr.add(poligono(p, '#F2AE2E', 0), contorno(p, 13, 0.01)); const po = pocho(170); const casca = poligono(suave(GRANO).map(([x, y]) => [x * 0.24, y * 0.16 - 60]), '#D98A17', 0.05); po.add(casca); const c = cara(26, 1); po.add(c.k); g.add(gr, po);
  const ray = [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 + 0.2; const o = trazo([[Math.cos(a) * 236, Math.sin(a) * 236], [Math.cos(a) * 292, Math.sin(a) * 292]], 18, '#FFD23F', 0.4); g.add(o); return o; });
  return { g, ancho: 520, update(tl) { const t0 = 0.75; const k = prog(tl, t0, 0.32); gr.visible = k < 0.25; gr.position.x = 7 * Math.sin(tl * 50) * Math.min(1, tl / t0); const s = Math.max(0.001, ease.back(k)); po.visible = k > 0; po.scale.set(s * (1 + 0.02 * Math.sin(tl * 5)), s, 1); po.rotation.z = 0.05 * Math.sin(tl * 3); const r = prog(tl, t0, 0.5); ray.forEach((o) => { o.scale.set(0.7 + 0.45 * r, 0.7 + 0.45 * r, 1); o.material.opacity = r > 0 ? 1 - r : 0; }); c.parpadeo(tl); } };
}

// La pata de almidón se aplasta contra la olla y lo lanza: salto con más de una vuelta.
function pata_salta() {
  const g = new THREE.Group(); g.add(caja4(-250, -262, 250, -226, '#5B6472', 0)); const t = new THREE.Group(); const po = pocho(98); po.position.y = 200; const pata = new THREE.Group(); pata.add(trazo([[0, 0], [0, 170]], 74, TINTA, -0.02), trazo([[0, 6], [0, 170]], 48, '#E9B949', -0.01)); t.add(pata, po); g.add(t); const c = cara(14, 0.75, 'susto'); po.add(c.k);
  const im = [-1, 1].map((s) => { const o = trazo([[s * 78, -206], [s * 146, -170]], 16, '#FFD23F', 0.3); g.add(o); return o; });
  return { g, ancho: 520, update(tl) { const T = 1.5, f = (tl % T) / T; let y = 0, sq = 1, rot = 0; if (f < 0.26) sq = 1 - 0.42 * ease.out(f / 0.26); else if (f < 0.86) { const q = (f - 0.26) / 0.6; y = 150 * 4 * q * (1 - q); sq = 1 + 0.12 * (1 - q); rot = -Math.PI * 2 * q; } else sq = 1 - 0.2 * Math.sin((f - 0.86) / 0.14 * Math.PI);
    pata.scale.set(1 + (1 - sq) * 0.9, Math.max(0.2, sq * 1.2 - 0.2), 1); po.position.y = 40 + 160 * Math.max(0.2, sq * 1.2 - 0.2); const cy = 130; t.rotation.z = rot; t.position.set(Math.sin(rot) * cy, -226 + y + cy - Math.cos(rot) * cy, 0.1); im.forEach((o) => { o.material.opacity = f > 0.24 && f < 0.42 ? 1 - (f - 0.24) / 0.18 : 0; }); } };
}

// El vapor se escapa de golpe por la grieta y hace sonar el pop: chorro, nubecitas y ondas de sonido.
function vapor_pop() {
  const g = new THREE.Group(); const p = suave(GRANO).map(([x, y]) => [x * 0.86, y * 0.8 - 70]); g.add(poligono(p, '#F2AE2E', 0), contorno(p, 14, 0.01)); const gri = [[-46, 104], [-18, 62], [8, 88], [26, 48], [50, 98]]; g.add(poligono(gri.concat([[40, 122], [-36, 122]]), '#FFF6DC', 0.05), trazo(gri, 12, TINTA, 0.06)); const c = cara(-60, 1, 'susto'); g.add(c.k);
  const nb = [...Array(6)].map((_, i) => { const o = new THREE.Group(); const q = nubePts(44, 6, 0.25, 48); o.add(poligono(q, '#FFFFFF', 0.2), contorno(q, 10, 0.21)); g.add(o); return { o, i }; });
  const on = [-1, 1].flatMap((s) => [0, 1, 2].map((k) => { const o = trazo(arco(s * 60, 150, 90 + k * 46, 90 + k * 46, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55, 14), 15, '#FFD23F', 0.3); g.add(o); return { o, k }; }));
  return { g, ancho: 560, update(tl) { nb.forEach(({ o, i }) => { const f = (tl / 1.1 + i / 6) % 1; o.position.set((i % 2 ? 1 : -1) * 46 * f * (1 + (i % 3) * 0.4), 96 + 210 * f, 0.2); const s = Math.max(0.001, (0.45 + 0.75 * f) * Math.min(1, (1 - f) * 4)); o.scale.set(s, s, 1); }); on.forEach(({ o, k }) => { const f = (tl * 1.5) % 1; o.material.opacity = Math.max(0, Math.sin(Math.min(1, Math.max(0, f * 1.6 - k * 0.22)) * Math.PI)); }); g.position.y = 0; c.parpadeo(tl); } };
}

// Pochoclo gimnasta: da vueltas en el aire con vincha roja y estelas de giro.
function pochoclo_gira() {
  const g = new THREE.Group(), t = new THREE.Group(); const po = pocho(150); t.add(po); const vin = [[-132, 74], [132, 74], [138, 112], [-138, 112]]; t.add(poligono(vin, '#E5484D', 0.2), contorno(vin, 11, 0.21)); const c = cara(20, 1); t.add(c.k); t.add(trazo([[-26, -146], [-30, -214]], 50, TINTA, -0.02), trazo([[-26, -146], [-30, -208]], 28, '#FFF1C2', -0.01)); g.add(t);
  const es = [0, 1, 2].map((i) => { const a = i * Math.PI * 2 / 3; const o = trazo(arco(0, 0, 250, 250, a, a + 1.25, 18), 18, '#FFD23F', 0.3); g.add(o); return o; });
  return { g, ancho: 560, update(tl) { const T = 1.6, f = (tl % T) / T; const q = ease.inOut(f); t.rotation.z = -Math.PI * 2 * 1.36 * q * (f < 1 ? 1 : 0); t.position.y = 70 * Math.sin(f * Math.PI) - 30; es.forEach((o) => { o.rotation.z = t.rotation.z * 0.8; o.material.opacity = Math.sin(f * Math.PI); o.position.y = t.position.y; }); } };
}

// 30/12 (S068): birome y su tapa. Tapa parada con el agujerito que brilla.
const flechaA = (col, largo = 90) => { const o = new THREE.Group(); o.add(trazo([[0, 0], [largo, 0]], 30, TINTA, 0.2), poligono([[largo - 8, 40], [largo - 8, -40], [largo + 52, 0]], TINTA, 0.2), trazo([[3, 0], [largo, 0]], 15, col, 0.21), poligono([[largo, 24], [largo, -24], [largo + 36, 0]], col, 0.21)); return o; };
const tapaB = (e = 1, agujero = true) => { const k = new THREE.Group(); const c = [...arco(0, 130 * e, 74 * e, 74 * e, 0, Math.PI, 20), [-74 * e, -200 * e], [74 * e, -200 * e]]; const cl = [[74, 120], [128, 120], [134, 100], [134, -110], [118, -130], [100, -110], [100, 76], [74, 76]].map(([x, y]) => [x * e, y * e]);
  k.add(poligono(cl, '#1F4FD0', -0.02), contorno(cl, 12, -0.01), poligono(c, '#2F6BFF', 0), contorno(c, 13, 0.01), trazo([[-44 * e, 60 * e], [-44 * e, -150 * e]], 15 * e, '#8FB2FF', 0.02)); if (agujero) { const h = elipse(30 * e, 22 * e, TINTA, 0.05); h.position.set(0, 150 * e, 0.05); k.add(h); } return k; };
function birome_tapa() {
  const g = new THREE.Group(), k = tapaB(1.05); g.add(k); const an = new THREE.Group(); an.add(trazo(arco(0, 0, 58, 46, 0, Math.PI * 2, 40), 15, '#FFD23F', 0.3)); an.position.set(0, 158, 0.3); g.add(an);
  const fl = flechaA('#FFD23F'); fl.position.set(-268, 158, 0.3); g.add(fl);
  return { g, ancho: 480, update(tl) { const s = 1 + 0.16 * Math.sin(tl * 6); an.scale.set(s, s, 1); fl.position.x = -268 + 20 * Math.sin(tl * 6); g.rotation.z = 0.05 * Math.sin(tl * 2); } };
}
// Tapa mordida: marcas de dientes y pedacitos; se sacude como si la masticaran.
function tapa_mordida() {
  const g = new THREE.Group(), k = tapaB(1); for (const [x, y] of [[-52, 40], [-52, -50], [40, 10], [40, -90]]) k.add(trazo(arco(x, y, 26, 18, 0.4, Math.PI - 0.4, 10), 11, '#14307E', 0.06), trazo(arco(x, y - 34, 26, 18, Math.PI + 0.4, Math.PI * 2 - 0.4, 10), 11, '#14307E', 0.06)); g.add(k);
  return { g, ancho: 420, update(tl) { const f = (tl * 1.6) % 1; k.rotation.z = -0.35 + 0.1 * Math.sin(f * Math.PI * 2); const s = 1 - 0.05 * Math.max(0, Math.sin(f * Math.PI * 2)); k.scale.set(s, 1, 1); } };
}
// Tubo de aire en corte con la tapa trabada: con agujero pasan burbujas, sin agujero rebotan.
const tuboAire = (pasa) => () => {
  const g = new THREE.Group(); const t = [[-150, 330], [150, 330], [150, -330], [-150, -330]]; g.add(poligono(t, '#FFD9CF', 0)); for (const s of [-1, 1]) { g.add(trazo([[s * 156, 330], [s * 156, -330]], 52, TINTA, 0.02), trazo([[s * 156, 330], [s * 156, -330]], 32, '#FF8FA0', 0.03)); for (let i = 0; i < 6; i++) g.add(trazo([[s * 170, 270 - i * 108], [s * 142, 270 - i * 108]], 12, '#E5607A', 0.04)); }
  const k = tapaB(0.92, false); k.scale.x = 1.12; k.position.set(-14, -10, 0.1); g.add(k); if (pasa) { const h = [[-20, 210], [20, 210], [20, -190], [-20, -190]].map(([x, y]) => [x - 14, y - 10]); g.add(poligono(h, '#DDF4FF', 0.2), contorno(h, 9, 0.21)); }
  const b = [...Array(8)].map((_, i) => { const o = new THREE.Group(); o.add(circulo(20, TINTA, 0, 20), circulo(14, '#38B6FF', 0.01, 20)); g.add(o); return { o, i }; });
  const x = new THREE.Group(); if (!pasa) { x.add(trazo([[-62, 62], [62, -62]], 44, TINTA, 0.4), trazo([[62, 62], [-62, -62]], 44, TINTA, 0.4), trazo([[-62, 62], [62, -62]], 24, '#FF3B30', 0.41), trazo([[62, 62], [-62, -62]], 24, '#FF3B30', 0.41)); x.position.set(-14, -60, 0.4); g.add(x); }
  return { g, ancho: 460, update(tl) { b.forEach(({ o, i }) => { const f = (tl * (pasa ? 0.55 : 0.8) + i / 8) % 1; if (pasa) { const y = 320 - 640 * f; const d = Math.min(1, Math.abs(y - 0) / 215); const q = y < 210 && y > -210 ? 0 : Math.min(1, (Math.abs(y) - 210) / 90); o.position.set(-14 + (i % 2 ? 1 : -1) * 70 * q, y, 0.3); o.scale.setScalar(0.62 + 0.38 * q * d); } else { const q = Math.sin(f * Math.PI); o.position.set(((i % 4) - 1.5) * 64, 322 - 92 * q, 0.3); } }); const s = 1 + 0.08 * Math.sin(tl * 7); x.scale.set(s, s, 1); } };
};
const aire_tapado = tuboAire(false), aire_pasa = tuboAire(true);
// Birome transparente acostada en diagonal: el agujero del costado y, en corte, el aire que entra y la tinta que baja.
const cuerpoB = () => { const k = new THREE.Group(); const c = [[-62, 330], [62, 330], [62, -190], [26, -290], [-26, -290], [-62, -190]]; const p = [[-26, -290], [26, -290], [9, -352], [-9, -352]]; k.add(poligono(c, '#E9F6FF', 0), contorno(c, 13, 0.01), poligono(p, '#E9B949', 0.02), contorno(p, 10, 0.03), poligono([[-62, 330], [62, 330], [62, 366], [-62, 366]], '#2F6BFF', 0.02), contorno([[-62, 330], [62, 330], [62, 366], [-62, 366]], 11, 0.03)); return k; };
function birome_costado() {
  const g = new THREE.Group(), k = cuerpoB(); k.add(trazo([[-6, 300], [-6, -280]], 34, TINTA, 0.04), trazo([[-6, 296], [-6, -276]], 20, '#2F6BFF', 0.05)); const h = circulo(17, TINTA, 0.1, 24); h.position.set(34, 40, 0.1); k.add(h); const an = trazo(arco(0, 0, 40, 40, 0, Math.PI * 2, 40), 14, '#FFD23F', 0.3); an.position.set(34, 40, 0.3); k.add(an); const fl = flechaA('#FFD23F', 80); fl.rotation.z = Math.PI; fl.position.set(236, 40, 0.3); k.add(fl); g.add(k); k.rotation.z = -0.22;
  return { g, ancho: 480, update(tl) { const s = 1 + 0.2 * Math.sin(tl * 6); an.scale.set(s, s, 1); fl.position.x = 236 + 18 * Math.sin(tl * 6); } };
}
function birome_tinta() {
  const g = new THREE.Group(), k = cuerpoB(); k.add(poligono([[-24, 300], [24, 300], [24, -280], [-24, -280]], '#FFFFFF', 0.04), contorno([[-24, 300], [24, 300], [24, -280], [-24, -280]], 9, 0.05)); const ti = new THREE.Group(); ti.add(poligono([[-19, 0], [19, 0], [19, -470], [-19, -470]], '#2F6BFF', 0.06)); k.add(ti); const go = [...Array(3)].map((_, i) => { const o = circulo(9, '#2F6BFF', 0.2, 16); k.add(o); return { o, i }; });
  const h = circulo(15, TINTA, 0.1, 24); h.position.set(44, 90, 0.1); k.add(h); const a = [0, 1, 2].map((i) => { const o = new THREE.Group(); o.add(circulo(18, TINTA, 0.3, 20), circulo(12, '#38B6FF', 0.31, 20)); k.add(o); return { o, i }; }); const f1 = flechaA('#38B6FF', 70); f1.rotation.z = Math.PI; f1.position.set(250, 90, 0.25); k.add(f1); const f2 = flechaA('#2F6BFF', 90); f2.rotation.z = -Math.PI / 2; f2.position.set(-150, 60, 0.25); k.add(f2); g.add(k);
  return { g, ancho: 500, update(tl) { ti.position.y = 190 - 50 * Math.min(1, tl / 4); a.forEach(({ o, i }) => { const f = (tl * 0.7 + i / 3) % 1; o.position.set(46 - 4 * f, 90 + 190 * f, 0.3); o.scale.setScalar(Math.max(0.001, Math.sin(f * Math.PI)) * 0.8); }); f1.position.x = 250 + 14 * Math.sin(tl * 6); f2.position.y = 60 + 16 * Math.sin(tl * 6); go.forEach(({ o, i }) => { const f = (tl * 0.9 + i / 3) % 1; o.position.set(0, -356 - 46 * f, 0.2); o.scale.setScalar(Math.max(0.001, 1 - f)); }); } };
}

export const ANIMADOS = { diafragma, corazon, disco, chicle, reloj_volando, calendario_volando, enchufe, nube_cara, tostada, pie_arena, corte_arena, pozo_arena, reloj_ojo, unia_marca, dedo_teclea, racimo_uvas, campanario, brindis, diario_viejo, cajon_uvas, ventilador, ventilador_calor, termometro_quieto, piel_sudor, silla_sola, mes_mudanza, casco_romano, casa_fuego, grano_corte, grano_vapor, pochoclo_infla, pata_salta, vapor_pop, pochoclo_gira, birome_tapa, tapa_mordida, aire_tapado, aire_pasa, birome_costado, birome_tinta, ...ANIMADOS_B, ...ANIMADOS_C, ...ANIMADOS_D };
export const hayAnimado = (t) => !!ANIMADOS[t];
export function crearAnimado(tipo, { x = 0, y = 0, tam = 1, en = 0.3, z = 33, u = 1 } = {}) {
  const d = ANIMADOS[tipo]();
  const e = d.g; const raiz = new THREE.Group(); raiz.add(e); raiz.position.set(x, y, z);
  const esc = 0.85 * tam * u;
  return { g: raiz, update(tl) { const k = ease.back ? ease.back(prog(tl, en, 0.4)) : prog(tl, en, 0.4); const q = Math.max(0, k); raiz.visible = tl >= en; raiz.scale.set(esc * q, esc * q, 1); d.update(Math.max(0, tl - en)); } };
}
