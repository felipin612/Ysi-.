// ¿Y SI...? · motor 2D · personaje del canal (stickman 2D con esqueleto).
// Esqueleto: cadera → columna → cuello → cabeza; hombros → codo → mano y cadera → rodilla → pie con IK de 2 huesos.
// Vida mínima siempre: respiración, parpadeo cada 2–4 s, peso que pasa de pierna a pierna y gestos mientras habla.
import * as THREE from 'three';
import { TINTA, rng, ease, clamp, prog, mix, circulo, elipse, trazo, retrazar, rectRedondo, poligono } from './dibujo.js';

const L = { torso: 165, brazo: 74, antebrazo: 72, muslo: 88, pierna: 86, cabeza: 74, cuello: 14, cadera: 176 };
const ANCHO = 17;
const HOMBRO = { x: 30, y: 12 }; // hombros a los costados del torso, un poco más abajo del cuello
const DOBLEZ_I = -1, DOBLEZ_D = 1; // sentido del codo (hacia afuera y abajo)
const AN = { pierna: 30, brazo: 34, torso: 86 }; // contorno de tinta
const FI = { pierna: 19, brazo: 22, torso: 74 }; // relleno de color // trazo de miembros a escala 1 (≈ 7 px de contorno equivalente a 1080 px)

// Poses: manos relativas al hombro, pies relativos a la cadera (x hacia la derecha de la pantalla, y hacia arriba).
export const POSES = {
  neutral:   { mi: [-38, -128], md: [38, -128], pi: [-34, -172], pd: [34, -172], incl: 0, cab: 0, agacha: 0, mirada: [0, 0], boca: 0, ojos: 1 },
  explica:   { mi: [-42, -122], md: [104, -26], pi: [-34, -172], pd: [36, -172], incl: -3, cab: 4, agacha: 0, mirada: [6, 0], boca: 0, ojos: 1 },
  'señala':  { mi: [-40, -120], md: [138, 52], pi: [-36, -172], pd: [40, -170], incl: -4, cab: -6, agacha: 0, mirada: [8, 4], boca: 0, ojos: 1 },
  piensa:    { mi: [-14, -70], md: [14, 52], pi: [-30, -172], pd: [36, -172], incl: 3, cab: 9, agacha: 0, mirada: [-5, 7], boca: 0, ojos: 1 },
  mira_arriba: { mi: [-40, -124], md: [100, 92], pi: [-34, -172], pd: [34, -172], incl: 4, cab: -4, agacha: 0, mirada: [2, 9], boca: 0.15, ojos: 1.05 },
  sorpresa:  { mi: [-112, 52], md: [112, 52], pi: [-40, -170], pd: [40, -170], incl: 0, cab: 0, agacha: 0, mirada: [0, 4], boca: 0.75, ojos: 1.3 },
  susto:     { mi: [-84, 96], md: [84, 96], pi: [-52, -160], pd: [52, -160], incl: 7, cab: -5, agacha: 16, mirada: [0, 6], boca: 1, ojos: 1.4 },
  festejo:   { mi: [-100, 128], md: [100, 128], pi: [-40, -170], pd: [40, -170], incl: 0, cab: 0, agacha: 0, mirada: [0, 2], boca: 0.6, ojos: 1 },
  duda:      { mi: [-100, -62], md: [100, -62], pi: [-36, -172], pd: [36, -172], incl: 0, cab: -11, agacha: 0, mirada: [-6, 0], boca: 0, ojos: 1 },
  sostiene:  { mi: [-62, -66], md: [62, -66], pi: [-34, -172], pd: [34, -172], incl: 0, cab: 6, agacha: 0, mirada: [0, -6], boca: 0, ojos: 1 },
  camina:    { mi: [-38, -128], md: [38, -128], pi: [-34, -172], pd: [34, -172], incl: -2, cab: 0, agacha: 0, mirada: [6, 0], boca: 0, ojos: 1, ciclo: 1 },
  triste_:   { mi: [-30, -134], md: [30, -134], pi: [-30, -172], pd: [30, -172], incl: 5, cab: 14, agacha: 8, mirada: [0, -7], boca: 0, ojos: 0.8 },
  corre:     { mi: [-38, -110], md: [38, -110], pi: [-34, -168], pd: [34, -168], incl: -9, cab: 0, agacha: 6, mirada: [8, 0], boca: 0.3, ojos: 1.1, ciclo: 2 },
};
const ALIAS = { triste: 'triste_', feliz: 'festejo', habla: 'explica', presenta: 'explica', pregunta: 'duda', asombro: 'sorpresa', miedo: 'susto', alegria: 'festejo' };
export const resolverPose = (n) => POSES[n] ? n : POSES[ALIAS[n]] ? ALIAS[n] : 'neutral';

function mezclarPose(a, b, k) {
  const o = {};
  for (const key of Object.keys(a)) {
    const va = a[key], vb = b[key] ?? va;
    o[key] = Array.isArray(va) ? [mix(va[0], vb[0], k), mix(va[1], vb[1], k)] : mix(va, vb ?? 0, k);
  }
  o.ciclo = k > 0.5 ? (b.ciclo || 0) : (a.ciclo || 0);
  return o;
}

// IK de 2 huesos: codo/rodilla a partir del origen, el objetivo y el sentido del doblez.
function ik(ax, ay, tx, ty, l1, l2, doblez) {
  let dx = tx - ax, dy = ty - ay; let d = Math.hypot(dx, dy);
  const max = (l1 + l2) * 0.96; // nunca el brazo clavado y recto: queda un codo leve
  if (d > max) { tx = ax + dx / d * max; ty = ay + dy / d * max; dx = tx - ax; dy = ty - ay; d = max; }
  d = Math.max(d, 1e-3);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const base = Math.atan2(dy, dx) + a * doblez;
  return [[ax + Math.cos(base) * l1, ay + Math.sin(base) * l1], [tx, ty]];
}

export class Personaje {
  // opts: semilla (variación por video), escala, color de acento (accesorio)
  constructor({ semilla = 'ysi', escala = 1, peinado, anteojos, tono, accesorio, halo = '#FFFFFF' } = {}) {
    const r = rng(String(semilla));
    this.s = escala;
    this.g = new THREE.Group();
    const PIELES = ['#F6E1C8', '#F2C7A5', '#E3B58F', '#C98E66', '#A8704C'];
    const ROPA = ['#FF5A5F', '#3D8BFF', '#38D39F', '#FFB020', '#9B6BFF', '#FF8A3D'];
    this.piel = tono || PIELES[Math.floor(r() * PIELES.length)];
    this.color = accesorio || ROPA[Math.floor(r() * ROPA.length)];
    this.peinado = peinado || ['ninguno', 'mechon', 'gorra', 'rulos', 'flequillo'][Math.floor(r() * 5)];
    this.anteojos = anteojos ?? r() < 0.3;
    this.parpadeos = []; let tb = 0.8 + r() * 1.5; while (tb < 400) { this.parpadeos.push(tb); tb += 2 + r() * 2; }
    this.poses = [{ en: -1, pose: 'neutral' }];
    this.palabras = [];
    this.saltos = [];

    // Cuerpo A COLOR como los personajes originales del canal (Stickman.jsx): remera de color, brazos y manos de piel,
    // pantalón oscuro y zapatillas, todo con contorno de tinta. (Pedido de Felipe 22/12.)
    const PANT = '#2C3A6B', ZAP = '#F4F4F8';
    this.m = {
      piernaI: trazo([[0, 0], [0, 1]], AN.pierna, TINTA, 1), piernaD: trazo([[0, 0], [0, 1]], AN.pierna, TINTA, 1),
      torso: trazo([[0, 0], [0, 1]], AN.torso, TINTA, 2),
      brazoI: trazo([[0, 0], [0, 1]], AN.brazo, TINTA, 4), brazoD: trazo([[0, 0], [0, 1]], AN.brazo, TINTA, 4),
      manoI: circulo(20, TINTA, 4.1, 24), manoD: circulo(20, TINTA, 4.1, 24),
      pieI: elipse(25, 14, TINTA, 1.1), pieD: elipse(25, 14, TINTA, 1.1),
    };
    this.f = {
      piernaI: trazo([[0, 0], [0, 1]], FI.pierna, PANT, 1.05), piernaD: trazo([[0, 0], [0, 1]], FI.pierna, PANT, 1.05),
      torso: trazo([[0, 0], [0, 1]], FI.torso, this.color, 2.05),
      brazoI: trazo([[0, 0], [0, 1]], FI.brazo, this.piel, 4.05), brazoD: trazo([[0, 0], [0, 1]], FI.brazo, this.piel, 4.05),
      manoI: circulo(15, this.piel, 4.15, 24), manoD: circulo(15, this.piel, 4.15, 24),
      pieI: elipse(19.5, 9, ZAP, 1.15), pieD: elipse(19.5, 9, ZAP, 1.15),
    };
    for (const k of Object.keys(this.m)) this.g.add(this.m[k]);
    for (const k of Object.keys(this.f)) this.g.add(this.f[k]);
    // Contorno claro detrás de todo el cuerpo (C001: se ve sobre fondos oscuros).
    this.h = {};
    for (const k of ['piernaI', 'piernaD', 'torso', 'brazoI', 'brazoD']) this.h[k] = trazo([[0, 0], [0, 1]], AN[k.startsWith('pierna') ? 'pierna' : k.startsWith('brazo') ? 'brazo' : 'torso'] + 14, halo, 0.5);
    this.h.manoI = circulo(23, halo, 0.5, 24); this.h.manoD = circulo(23, halo, 0.5, 24);
    this.h.pieI = elipse(33, 21, halo, 0.5); this.h.pieD = elipse(33, 21, halo, 0.5);
    for (const k of Object.keys(this.h)) this.g.add(this.h[k]);
    // Marca "?" del canal en la remera.
    this.marca = new THREE.Group();
    this.marca.add(trazo([[-13, 14], [-13, 28], [0, 38], [13, 28], [13, 14], [0, 4], [0, -6]], 9, '#FFFFFF', 2.1), circulo(5.5, '#FFFFFF', 2.1, 16));
    this.marca.children[1].position.set(0, -22, 2.1);
    this.g.add(this.marca);

    // Cabeza
    const R = L.cabeza;
    this.cab = new THREE.Group();
    this.cab.add(circulo(R + 16, halo, 0.5), circulo(R + 8, TINTA, 5), circulo(R, this.piel, 5.01));
    this.mejillas = [elipse(13, 9, '#FF8F8F', 5.02), elipse(13, 9, '#FF8F8F', 5.02)];
    this.mejillas[0].position.set(-44, -16, 5.02); this.mejillas[1].position.set(44, -16, 5.02);
    this.mejillas.forEach((m) => { m.material.opacity = 0.75; this.cab.add(m); });
    this.ojos = [elipse(10, 15, TINTA, 5.03), elipse(10, 15, TINTA, 5.03)];
    this.brillos = [circulo(4, '#FFFFFF', 5.04, 16), circulo(4, '#FFFFFF', 5.04, 16)];
    this.ojos.forEach((o) => this.cab.add(o)); this.brillos.forEach((b) => this.cab.add(b));
    this.bocaAbierta = new THREE.Group();
    this.bocaAbierta.add(elipse(1, 1, TINTA, 5.05), elipse(0.78, 0.74, '#7A1F2B', 5.06));
    const lengua = elipse(0.5, 0.3, '#FF7A8A', 5.07); lengua.position.y = -0.38; this.bocaAbierta.add(lengua);
    this.bocaCerrada = trazo([[-14, 2], [0, -5], [14, 2]], 6, TINTA, 5.05);
    this.cab.add(this.bocaAbierta, this.bocaCerrada);
    this.bocaAbierta.position.set(0, -30, 0); this.bocaCerrada.position.set(0, -30, 0);
    this.cejas = [trazo([[-12, 0], [12, 3]], 6, TINTA, 5.05), trazo([[-12, 3], [12, 0]], 6, TINTA, 5.05)];
    this.cejas.forEach((c) => this.cab.add(c));
    this._peinado(R);
    if (this.anteojos) {
      for (const x of [-27, 27]) { const a = trazo(Array.from({ length: 25 }, (_, i) => [x + Math.cos(i / 24 * Math.PI * 2) * 21, 8 + Math.sin(i / 24 * Math.PI * 2) * 21]), 5, TINTA, 5.08); this.cab.add(a); }
      this.cab.add(trazo([[-6, 12], [6, 12]], 5, TINTA, 5.08));
    }
    this.g.add(this.cab);
    this.g.scale.set(escala, escala, 1);
  }

  _peinado(R) {
    const p = this.peinado;
    if (p === 'mechon') { this.cab.add(trazo([[-6, R - 4], [2, R + 26], [14, R + 10]], 9, TINTA, 5.09)); }
    if (p === 'rulos') { for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 + i * 0.32; const c = circulo(17, TINTA, 4.99, 24); c.position.set(Math.cos(a) * (R + 2), Math.sin(a) * (R + 2), 4.99); this.cab.add(c); } }
    if (p === 'flequillo') {
      const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * (0.08 + 0.84 * i / 20); pts.push([Math.cos(a) * (R + 8), Math.sin(a) * (R + 8)]); }
      pts.push([-R * 0.55, R * 0.35], [-R * 0.1, R * 0.55], [R * 0.35, R * 0.4], [R * 0.7, R * 0.45]);
      this.cab.add(poligono(pts, TINTA, 5.09));
    }
    if (p === 'gorra') {
      const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; pts.push([Math.cos(a) * (R + 6), R * 0.28 + Math.sin(a) * (R * 0.82)]); }
      const borde = poligono(pts.map(([x, y]) => [x * 1.08, (y - R * 0.28) * 1.1 + R * 0.24]), TINTA, 5.09);
      const copa = poligono(pts, this.color, 5.1);
      const visera = rectRedondo(R * 1.25, 20, 10, TINTA, 5.11); visera.position.set(R * 0.62, R * 0.3, 5.11);
      this.cab.add(borde, copa, visera);
    }
  }

  // Programación de la escena (tiempos locales de la escena, en segundos).
  programar({ pose = 'neutral', poses = [], palabras = [], saltos = [], previa = 'neutral' } = {}) {
    this.poses = [{ en: -1, pose: resolverPose(previa) }, { en: 0, pose: resolverPose(pose) }, ...poses.map((p) => ({ en: p.en, pose: resolverPose(p.pose) }))].sort((a, b) => a.en - b.en);
    this.palabras = palabras; this.saltos = saltos;
  }

  _pose(t) {
    let i = 0; while (i + 1 < this.poses.length && this.poses[i + 1].en <= t) i++;
    const act = POSES[this.poses[i].pose];
    const ant = i > 0 ? POSES[this.poses[i - 1].pose] : act;
    const k = i > 0 ? ease.back(prog(t, this.poses[i].en, 0.38)) : 1; // anticipación + exceso + asentamiento
    return mezclarPose(ant, act, k);
  }

  _habla(t) {
    for (const p of this.palabras) {
      if (t >= p.t0 && t <= p.t1 + 0.02) { const fase = (t - p.t0) / 0.13; return 0.3 + 0.7 * Math.abs(Math.sin(fase * Math.PI)); }
    }
    return 0;
  }
  hablando(t) { return this.palabras.some((p) => t >= p.t0 - 0.1 && t <= p.t1 + 0.25); }

  update(t) {
    const P = this._pose(t);
    const s = this.hablando(t) ? 1 : 0;
    // Salto con squash & stretch.
    let dy = 0, sx = 1, sy = 1;
    for (const j of this.saltos) {
      const k = t - j.en, alto = j.alto ?? 140, dur = j.dur ?? 0.6;
      if (k > -0.14 && k < 0) { const q = Math.sin((k + 0.14) / 0.14 * Math.PI) ; sy *= 1 - 0.14 * q; sx *= 1 + 0.1 * q; }
      if (k >= 0 && k <= dur) { const u = k / dur; dy += alto * 4 * u * (1 - u); sy *= 1 + 0.12 * Math.sin(u * Math.PI); sx *= 1 - 0.06 * Math.sin(u * Math.PI); }
      if (k > dur && k < dur + 0.18) { const q = Math.sin((k - dur) / 0.18 * Math.PI); sy *= 1 - 0.12 * q; sx *= 1 + 0.08 * q; }
    }
    const resp = Math.sin(t * 2.3) * 3;
    const peso = Math.sin(t * 0.95) * 7 * (P.ciclo ? 0 : 1);
    const hip = [peso, L.cadera - P.agacha + (P.ciclo ? Math.abs(Math.sin(t * 5 * P.ciclo)) * 8 : 0)];
    const incl = (P.incl + Math.sin(t * 1.1) * 1.5) * Math.PI / 180;
    const cuello = [hip[0] + Math.sin(incl) * L.torso, hip[1] + Math.cos(incl) * L.torso + resp];
    const hom = cuello;
    // Brazos (gesto suave mientras habla).
    const gesto = s * Math.sin(t * 5.2) * 10;
    let mi = [hom[0] + P.mi[0], hom[1] + P.mi[1] + s * Math.sin(t * 4.1 + 1) * 6];
    let md = [hom[0] + P.md[0] + gesto * 0.5, hom[1] + P.md[1] + gesto];
    let pi = [hip[0] + P.pi[0] - peso, hip[1] + P.pi[1]], pd = [hip[0] + P.pd[0] - peso, hip[1] + P.pd[1]];
    if (P.ciclo) { // caminar / correr en el lugar (el escenario se mueve)
      const f = t * (P.ciclo === 2 ? 9 : 5.5), a = P.ciclo === 2 ? 58 : 38;
      pi = [hip[0] - 10 + Math.sin(f) * a, pi[1] + Math.max(0, Math.cos(f)) * 26];
      pd = [hip[0] + 10 - Math.sin(f) * a, pd[1] + Math.max(0, -Math.cos(f)) * 26];
      mi = [hom[0] - 30 - Math.sin(f) * a * 0.8, mi[1]]; md = [hom[0] + 30 + Math.sin(f) * a * 0.8, md[1]];
    }
    // Hombros a los costados del torso (antes los brazos nacían del centro del cuello y se veían mal formados, 26/12).
    const hI = [hom[0] - HOMBRO.x * Math.cos(incl), hom[1] - HOMBRO.y - HOMBRO.x * Math.sin(incl) * -1];
    const hD = [hom[0] + HOMBRO.x * Math.cos(incl), hom[1] - HOMBRO.y + HOMBRO.x * Math.sin(incl) * -1];
    const [codoI] = ik(hI[0], hI[1], mi[0], mi[1], L.brazo, L.antebrazo, DOBLEZ_I);
    const [codoD] = ik(hD[0], hD[1], md[0], md[1], L.brazo, L.antebrazo, DOBLEZ_D);
    const [rodI] = ik(hip[0], hip[1], pi[0], pi[1], L.muslo, L.pierna, -1);
    const [rodD] = ik(hip[0], hip[1], pd[0], pd[1], L.muslo, L.pierna, 1);
    const pts = { brazoI: [hI, codoI, mi], brazoD: [hD, codoD, md], piernaI: [hip, rodI, pi], piernaD: [hip, rodD, pd], torso: [hip, cuello] };
    for (const [k, v] of Object.entries(pts)) {
      const tipo = k.startsWith('pierna') ? 'pierna' : k.startsWith('brazo') ? 'brazo' : 'torso';
      retrazar(this.m[k], v, AN[tipo]); retrazar(this.f[k], v, FI[tipo]); retrazar(this.h[k], v, AN[tipo] + 14);
    }
    this.h.manoI.position.set(mi[0], mi[1], 0.5); this.h.manoD.position.set(md[0], md[1], 0.5);
    this.h.pieI.position.set(pi[0] - 8, pi[1] - 4, 0.5); this.h.pieD.position.set(pd[0] + 8, pd[1] - 4, 0.5);
    this.mano = [md[0], md[1]];
    this.m.manoI.position.set(mi[0], mi[1], 4.1); this.m.manoD.position.set(md[0], md[1], 4.1);
    this.f.manoI.position.set(mi[0], mi[1], 4.15); this.f.manoD.position.set(md[0], md[1], 4.15);
    this.m.pieI.position.set(pi[0] - 8, pi[1] - 4, 1.1); this.m.pieD.position.set(pd[0] + 8, pd[1] - 4, 1.1);
    this.f.pieI.position.set(pi[0] - 8, pi[1] - 3, 1.15); this.f.pieD.position.set(pd[0] + 8, pd[1] - 3, 1.15);
    this.marca.position.set((hip[0] + cuello[0]) / 2, (hip[1] + cuello[1]) / 2 + 8, 0);
    this.marca.rotation.z = -incl;

    // Cabeza: asiente al hablar, inclinación de la pose.
    const cabA = (P.cab + s * Math.sin(t * 3.4) * 3) * Math.PI / 180 - incl * 0.5;
    this.cab.position.set(cuello[0] + Math.sin(incl) * (L.cabeza + L.cuello), cuello[1] + L.cuello + L.cabeza - 6 + s * Math.abs(Math.sin(t * 3.4)) * 3, 0);
    this.cab.rotation.z = -cabA;
    // Ojos: parpadeo y mirada.
    const parp = this.parpadeos.some((b) => t >= b && t <= b + 0.12);
    const oy = parp ? 0.12 : P.ojos;
    [-27, 27].forEach((x, i) => {
      this.ojos[i].position.set(x + P.mirada[0], 8 + P.mirada[1], 5.03); this.ojos[i].scale.set(10 * Math.min(1.2, P.ojos), 15 * oy, 1);
      this.brillos[i].position.set(x + P.mirada[0] + 3, 14 + P.mirada[1], 5.04); this.brillos[i].visible = !parp;
      this.cejas[i].position.set(x, 34 + (P.ojos - 1) * 22, 5.05); this.cejas[i].rotation.z = (i ? -1 : 1) * (P.cab < -8 ? 0.25 : 0) + (P.ojos > 1.2 ? (i ? 0.2 : -0.2) : 0);
    });
    // Boca: lip-sync con los tiempos reales de cada palabra; si no habla, la boca de la pose.
    const ab = Math.max(this._habla(t), P.boca);
    this.bocaAbierta.visible = ab > 0.08; this.bocaCerrada.visible = !this.bocaAbierta.visible;
    this.bocaAbierta.scale.set(13 + ab * 9, 4 + ab * 17, 1);

    this.g.position.y = (this.baseY ?? 0) + dy * this.s;
    this.g.scale.set(this.s * sx, this.s * sy, 1);
  }
}
