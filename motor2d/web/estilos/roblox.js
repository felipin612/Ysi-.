// ¿Y SI...? · motor 2D · estilo "pueblo de bloques" (orden C005, skill skills/roblox-in-this-town).
// Se activa con "estilo_visual": "roblox" en el storyboard. Personajes, casas y árboles hechos de CAJAS propias dibujadas como
// polígonos planos: frente + tapa clara + costado oscuro (3 tonos fijos), cámara ortográfica, sin luces ni perspectiva.
// Diseño propio: no usa avatares, logos ni recursos de Roblox ni de otros creadores (regla 7).
import * as THREE from 'three';
import { TINTA, rng, ease, clamp, prog, mix, circulo, elipse, trazo, poligono, degrade } from '../dibujo.js';
import { PISO } from '../fondo.js';
import { POSES, resolverPose } from '../personaje.js';

const tono = (hex, k) => { const c = new THREE.Color(hex), b = new THREE.Color(k > 0 ? '#FFFFFF' : '#0B1030'); return '#' + c.lerp(b, Math.abs(k)).getHexString(); };

// Caja con el origen en el centro de su cara frontal. `prof` = cuánto se ve del costado (derecha) y de la tapa (arriba).
export function caja(w, h, color, { z = 0, prof = 22, borde = 5 } = {}) {
  const g = new THREE.Group(), x = w / 2, y = h / 2, px = prof, py = prof * 0.62;
  const sil = [[-x, -y], [x, -y], [x + px, -y + py], [x + px, y + py], [-x + px, y + py], [-x, y]];
  g.add(trazo(sil.concat([sil[0]]), borde * 2, TINTA, z - 0.02));
  g.add(poligono([[-x, -y], [x, -y], [x, y], [-x, y]], color, z));
  g.add(poligono([[-x, y], [x, y], [x + px, y + py], [-x + px, y + py]], tono(color, 0.35), z));
  g.add(poligono([[x, -y], [x + px, -y + py], [x + px, y + py], [x, y]], tono(color, -0.32), z));
  return g;
}

// Extremidad: caja que cuelga de su articulación (gira entera, como un juguete).
function miembro(w, h, color, punta, z) {
  const g = new THREE.Group(), c = caja(w, h, color, { z, prof: 16 }); c.position.y = -h / 2 + 8; g.add(c);
  if (punta) { const p = caja(w, 30, punta, { z: z + 0.03, prof: 16 }); p.position.y = -h + 8 + 15; g.add(p); }
  return g;
}

const M = { pierna: 118, torso: 142, brazo: 126, cabeza: 112 };
// Ángulo del brazo (radianes desde "colgando"; + hacia afuera) según la pose del motor.
const angulo = (m, lado) => clamp(Math.atan2(m[0] * lado, -m[1]), -0.5, Math.PI);

export class PersonajeBloques {
  constructor({ semilla = 'ysi', escala = 1, ropa, piel, pantalon } = {}) {
    const r = rng('bloques' + semilla), el = (a) => a[Math.floor(r() * a.length)];
    this.g = new THREE.Group(); this.c = new THREE.Group(); this.g.add(this.c);
    this.color = ropa || el(['#FF6B4A', '#3D8BFF', '#2FBF8F', '#9B6BFF', '#FFB020']);
    this.piel = piel || el(['#FFD9A8', '#E9B27C', '#B97A4E', '#8A5636']);
    const pant = pantalon || el(['#2C3A6B', '#3B3B4A', '#5A3E2B']);
    this.parpadeos = []; let tb = 1 + r() * 1.5; while (tb < 400) { this.parpadeos.push(tb); tb += 2.4 + r() * 2; }
    this.pI = miembro(56, M.pierna, pant, '#F4F4F8', 1); this.pD = miembro(56, M.pierna, pant, '#F4F4F8', 1.1);
    this.torso = caja(122, M.torso, this.color, { z: 2, prof: 26 });
    this.bI = miembro(42, M.brazo, this.color, this.piel, 1.5); this.bD = miembro(42, M.brazo, this.color, this.piel, 3);
    const mar = new THREE.Group(); mar.add(trazo([[-13, 14], [-13, 28], [0, 38], [13, 28], [13, 14], [0, 4], [0, -6]], 9, '#FFFFFF', 2.1)); const pt = circulo(5.5, '#FFFFFF', 2.1, 16); pt.position.set(0, -22, 2.1); mar.add(pt); this.torso.add(mar);
    this.cab = new THREE.Group(); this.cab.add(caja(M.cabeza + 14, M.cabeza, this.piel, { z: 5, prof: 28 }));
    const pelo = caja(M.cabeza + 26, 34, el(['#2A1B12', '#5A3216', '#151515', '#E0B04A']), { z: 5.1, prof: 30 }); pelo.position.y = M.cabeza / 2 + 4; this.cab.add(pelo);
    // Cara de calcomanía: dos ojos y una boca plana (el chiste del formato es que no se inmuta).
    this.ojos = [-27, 27].map((x) => { const o = elipse(8, 13, TINTA, 5.3); o.position.set(x, 4, 5.3); this.cab.add(o); return o; });
    this.cerrada = trazo([[-20, -26], [20, -26]], 7, TINTA, 5.3); this.abierta = elipse(1, 1, '#5A1522', 5.31); this.abierta.position.set(0, -27, 5.31);
    this.cab.add(this.cerrada, this.abierta); this.c.add(this.pI, this.pD, this.bI, this.torso, this.bD, this.cab);
    this.g.scale.set(escala, escala, 1); this.baseY = 0; this.poses = []; this.palabras = []; this.saltos = [];
  }

  programar({ pose = 'neutral', poses = [], palabras = [], saltos = [], previa = 'neutral' }) {
    this.poses = [{ en: -1, pose: resolverPose(previa) }, { en: 0, pose: resolverPose(pose) }, ...poses.map((p) => ({ en: p.en, pose: resolverPose(p.pose) }))];
    this.palabras = palabras; this.saltos = saltos;
  }

  update(t) {
    let i = 0; for (let k = 0; k < this.poses.length; k++) if (t >= this.poses[k].en) i = k;
    const a = POSES[this.poses[Math.max(0, i - 1)].pose], b = POSES[this.poses[i].pose], q = ease.out(prog(t, this.poses[i].en, 0.22));
    const m2 = (x, y) => [mix(x[0], y[0], q), mix(x[1], y[1], q)];
    let bi = angulo(m2(a.mi, b.mi), -1), bd = angulo(m2(a.md, b.md), 1);
    const ciclo = (b.ciclo || 0) * q, paso = Math.sin(t * (ciclo > 1 ? 15 : 9));
    const pi = -0.5 * paso * Math.min(ciclo, 1), pd = -pi;
    if (ciclo) { bi = 0.7 * paso; bd = 0.7 * paso; }
    const hab = this.palabras.some((p) => t >= p.t0 && t <= p.t1), h = this.huss || 0;
    const resp = Math.sin(t * 2.4) * 2.5;
    let salto = 0; for (const s of this.saltos) { const d = s.dur || 0.5, k = (t - s.en) / d; if (k > 0 && k < 1) salto = (s.alto || 90) * 4 * k * (1 - k); }
    const tr = Math.abs(paso) * 8 * Math.min(ciclo, 1);
    this.g.position.y = this.baseY + (salto + tr) * this.g.scale.y;
    const base = M.pierna - 8;
    this.pI.position.set(-32, base, 0); this.pD.position.set(32, base, 0); this.pI.rotation.z = pi; this.pD.rotation.z = pd;
    this.torso.position.set(0, base + M.torso / 2, 0); this.torso.scale.set(1 + 0.09 * h, 1 + 0.05 * h, 1);
    const hom = base + M.torso - 14 + resp;
    this.bI.position.set(-84, hom, 0); this.bD.position.set(84 + 6, hom, 0); this.bI.rotation.z = -bi - 0.12 * h; this.bD.rotation.z = bd + 0.12 * h;
    this.cab.position.set(6, base + M.torso + M.cabeza / 2 + 6 + resp + 14 * h, 0);
    this.cab.rotation.z = THREE.MathUtils.degToRad(mix(a.cab, b.cab, q) * 0.7) + (hab ? 0.02 * Math.sin(t * 11) : 0);
    const cerr = this.parpadeos.some((p) => t > p && t < p + 0.12), ab = mix(a.ojos, b.ojos, q);
    const mir = m2(a.mirada, b.mirada); this.ojos.forEach((o, k) => { o.scale.y = 13 * (cerr ? 0.12 : ab); o.scale.x = 8 * Math.min(ab, 1.2); o.position.x = (k ? 27 : -27) + mir[0] * 0.8; o.position.y = 4 + mir[1] * 0.6; });
    const boca = Math.max(hab ? 0.35 + 0.3 * Math.abs(Math.sin(t * 17)) : 0, mix(a.boca, b.boca, q) * 0.7, h * 0.9);
    this.abierta.visible = boca > 0.12; this.cerrada.visible = !this.abierta.visible; this.abierta.scale.set(17, 17 * boca + 2, 1);
  }
}

// Respiración "huss": el pecho y la cabeza se inflan al compás y sale una nubecita de aire. s.huss = [segundos de cada golpe].
export function crearHuss(golpes, pj) {
  const g = new THREE.Group();
  const nubes = golpes.map(() => { const n = new THREE.Group(); for (const [x, y, r] of [[0, 0, 30], [34, 10, 24], [60, -4, 17]]) { const o = circulo(r + 6, TINTA, 40, 24), c = circulo(r, '#FFFFFF', 40.1, 24); o.position.set(x, y, 40); c.position.set(x, y, 40.1); n.add(o, c); } g.add(n); return n; });
  return { g, update(tl) {
    let h = 0; const s = pj.g.scale.x;
    golpes.forEach((t0, i) => { const k = (tl - t0) / 0.42, n = nubes[i]; n.visible = k > 0.05 && k < 1; if (k > 0 && k < 1) h = Math.max(h, Math.sin(Math.min(1, k * 1.2) * Math.PI)); if (n.visible) { n.position.set(pj.g.position.x + (90 + 130 * k) * s, pj.g.position.y + 335 * s + 30 * k, 0); const e = s * (0.6 + 0.6 * k) * (k > 0.7 ? (1 - k) / 0.3 : 1); n.scale.set(e, e, 1); } });
    pj.huss = Math.max(0, h);
  } };
}

function casa(r, pal) {
  const g = new THREE.Group(), w = 230 + r() * 90, h = 190 + r() * 130, col = pal[Math.floor(r() * pal.length)];
  const c = caja(w, h, col, { z: -60, prof: 60 }); c.position.y = h / 2; g.add(c);
  const te = caja(w + 40, 38, ['#C8503C', '#5B6BB0', '#7A5A3C'][Math.floor(r() * 3)], { z: -59.5, prof: 66 }); te.position.y = h + 14; g.add(te);
  const pu = caja(54, 96, '#6B4226', { z: -59, prof: 6 }); pu.position.set(-w * 0.22, 48, 0); g.add(pu);
  for (const [x, y] of [[w * 0.2, h * 0.38], [-w * 0.22, h * 0.76], [w * 0.2, h * 0.76]]) if (y > 110 || x > 0) { const v = caja(52, 48, '#BDEBFF', { z: -59, prof: 6 }); v.position.set(x, y, 0); g.add(v); }
  return g;
}
function arbol(r) {
  const g = new THREE.Group(), t = caja(30, 90, '#7A4E2D', { z: -50, prof: 12 }); t.position.y = 45; g.add(t);
  const v = ['#3FA95B', '#59C36A', '#2F8F5B'][Math.floor(r() * 3)]; const a = caja(130, 96, v, { z: -49.5, prof: 34 }), b = caja(84, 62, v, { z: -49, prof: 28 }); a.position.y = 132; b.position.y = 212; g.add(a, b); return g;
}

// Pueblo: cielo plano, lomas de bloques, fila de casas, árboles y calle de baldosas; 3 capas con paralaje.
export function crearPueblo({ W, H, semilla = 'ysi', noche = false }) {
  const r = rng('pueblo' + semilla), AW = W * 1.6, piso = PISO(H), capas = [], u = W / 1080;
  const mk = (p) => { const g = new THREE.Group(); capas.push({ g, p }); return g; };
  mk(0).add(degrade(AW, H * 1.6, noche ? '#1B2350' : '#6EC8FF', noche ? '#4A4F96' : '#D3F1FF', -100));
  const aire = mk(0.12), nubes = [];
  for (let i = 0; i < 4; i++) { const n = caja(150 + r() * 120, 46, noche ? '#5A62A8' : '#FFFFFF', { z: -95, prof: 20, borde: 0.01 }); n.position.set((r() - 0.5) * AW * 0.9, H * (0.1 + r() * 0.32), 0); aire.add(n); nubes.push({ n, x: n.position.x, v: 8 + r() * 14 }); }
  const lejos = mk(0.35); for (let i = 0; i < 9; i++) { const h = 120 + r() * 220, b = caja(AW / 8, h, noche ? '#2F5A6B' : '#8FD19A', { z: -90, prof: 40, borde: 0.01 }); b.position.set(-AW / 2 + AW * i / 8, piso + h / 2, 0); lejos.add(b); }
  const casas = mk(0.6), pal = ['#FFE1A8', '#F7B7A3', '#BFE3C0', '#C9C6F2', '#FFF3D6'];
  for (let i = 0; i < 4; i++) { const c = casa(r, pal); c.scale.setScalar(1.25 * u); c.position.set((-1.5 + i) * W * 0.5 + (r() - 0.5) * 60, piso + 10, 0); casas.add(c); }
  const suelo = mk(1); suelo.add(poligono([[-AW, piso + 26], [AW, piso + 26], [AW, -H], [-AW, -H]], noche ? '#3C7A55' : '#6CC36C', -45));
  for (const x of [-0.52, 0.55]) { const a = arbol(r); a.scale.setScalar(1.3 * u); a.position.set(W * x, piso + 18, 0); suelo.add(a); }
  suelo.add(poligono([[-AW, piso - 22], [AW, piso - 22], [AW, piso - 190], [-AW, piso - 190]], noche ? '#6A6F8C' : '#C9CCD8', -44));
  for (let i = -6; i <= 6; i++) suelo.add(trazo([[i * 190, piso - 22], [i * 190 - 60, piso - 190]], 5, noche ? '#565B78' : '#AEB3C4', -43.5));
  return { capas, update(t) { nubes.forEach((q) => { q.n.position.x = q.x + q.v * t; }); } };
}
