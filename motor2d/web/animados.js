// ¿Y SI...? · motor 2D · dibujitos ANIMADOS propios para cuando la narración menciona algo que se mueve
// (pedido de Felipe 22/12: "si se menciona un diafragma contrayéndose y relajándose, que se muestre un dibujito
// del diafragma mientras se contrae y relaja"). Se piden en la escena con "dibujo": {"tipo": "diafragma", "en": 0.3, "x": 0, "y": 0, "tam": 1}.
// Todos son planos, con contorno de tinta, y se mueven con el tiempo local de la escena (determinista).
import * as THREE from 'three';
import { TINTA, ease, prog, circulo, elipse, trazo, poligono } from './dibujo.js';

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

export const ANIMADOS = { diafragma, corazon, disco, chicle, reloj_volando, calendario_volando, enchufe, nube_cara, tostada, pie_arena, corte_arena, pozo_arena, reloj_ojo, unia_marca, dedo_teclea };
export const hayAnimado = (t) => !!ANIMADOS[t];
export function crearAnimado(tipo, { x = 0, y = 0, tam = 1, en = 0.3, z = 33, u = 1 } = {}) {
  const d = ANIMADOS[tipo]();
  const e = d.g; const raiz = new THREE.Group(); raiz.add(e); raiz.position.set(x, y, z);
  const esc = 0.85 * tam * u;
  return { g: raiz, update(tl) { const k = ease.back ? ease.back(prog(tl, en, 0.4)) : prog(tl, en, 0.4); const q = Math.max(0, k); raiz.visible = tl >= en; raiz.scale.set(esc * q, esc * q, 1); d.update(Math.max(0, tl - en)); } };
}
