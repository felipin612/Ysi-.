// ¿Y SI...? · estilo "pueblo de bloques" en 3D REAL (orden C006, correo de Felipe 26/12: "completamente en 3D").
// Se activa con "estilo_visual": "bloques3d". Three.js en perspectiva, sol con sombras suaves, plástico mate y cámara que siempre se mueve.
// Diseño propio: cajas redondeadas de cabeza grande con un "?" en el pecho. No usa avatares, logos ni recursos de Roblox (regla 7).
//
// Escena del storyboard (todo es dato, sirve para cualquier historia del pueblo):
//   "cam":  [[x,y,z], [x,y,z]]   posición al empezar y al terminar el plano      "mira": [[x,y,z], [x,y,z]]      "fov": 45
//   "actores": [{"p": "prota|panadero|directora|chofer|vecino1..", "en": [x,z], "hasta": [x,z], "y": 0, "rot": grados (0 = mira a +z), "pose": "…", "pose2": {"en": s, "pose": "…"}, "cabeza": grados}]
//   "noche": true · "ojo": {"abre": segundo} | "abierto" | "cerrado" · "ojo_mira": [x, y] · "respira": true (la torre late) · "apagon": segundo
//   "gato": {"despierta": segundo} · "colectivo": {"en": [x,z], "hasta": [x,z]} · "huss": [segundo del grupo]
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, ease, prog, mix, pulso } from '../dibujo.js';

const RAD = Math.PI / 180;
const mats = new Map();
const mat = (color, extra) => { if (extra) return new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...extra }); if (!mats.has(color)) mats.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.62 })); return mats.get(color); };
export function bloque(w, h, d, color, r = 0.08, m = null) {
  const o = new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), m || mat(color));
  o.castShadow = true; o.receiveShadow = true; return o;
}
const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const cartel = (txt, w, h, fondo, tinta = '#FFFFFF') => { const m = new THREE.MeshStandardMaterial({ map: lienzo(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = fondo; g.fillRect(0, 0, W, H); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${H * 0.72}px Anton`; g.fillText(txt, W / 2, H * 0.54, W * 0.92); }), roughness: 0.7 }); const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.25), [mat(fondo), mat(fondo), mat(fondo), mat(fondo), m, mat(fondo)]); o.castShadow = true; return o; };

const ELENCO = {
  prota: { ropa: '#FF6B4A', piel: '#F2C08E', pantalon: '#2C3A6B', pelo: '#2A1B12', gorra: '#FFD23F' },
  panadero: { ropa: '#FFFFFF', piel: '#E9B27C', pantalon: '#5B6BB0', pelo: '#5A3216', cocinero: true },
  directora: { ropa: '#9B6BFF', piel: '#FFD9A8', pantalon: '#4A2F6B', pelo: '#8A8A96', rodete: true, anteojos: true },
  chofer: { ropa: '#3D8BFF', piel: '#B97A4E', pantalon: '#26304F', pelo: '#151515', visera: '#26304F' },
  vecino1: { ropa: '#2FBF8F', piel: '#8A5636', pantalon: '#5A3E2B', pelo: '#151515' },
  vecino2: { ropa: '#FFB020', piel: '#FFD9A8', pantalon: '#3B3B4A', pelo: '#C8743C' },
  vecino3: { ropa: '#FF8FB8', piel: '#E9B27C', pantalon: '#2C3A6B', pelo: '#5A3216', rodete: true },
  vecino4: { ropa: '#6EC8FF', piel: '#B97A4E', pantalon: '#5A3E2B', pelo: '#2A1B12' },
};
// brazos: [adelante°, costado°] izquierdo y derecho (0,0 = colgando). boca 0–1, ojos 0–1.4, cab = cabeza hacia arriba (°).
const POSE = {
  neutral: { i: [0, 6], d: [0, 6] }, camina: { i: [0, 6], d: [0, 6], ciclo: 1 }, corre: { i: [0, 10], d: [0, 10], ciclo: 1.9, boca: 0.4 },
  tapa_ojos: { i: [148, -24], d: [148, -24], tapa: true }, camina_tapado: { i: [148, -24], d: [148, -24], ciclo: 1, tapa: true },
  festejo: { i: [172, 24], d: [172, 24], boca: 0.7, salta: 1 }, susto: { i: [60, 70], d: [60, 70], boca: 1, ojos: 1.35 },
  bosteza: { i: [0, 8], d: [122, -26], boca: 1, ojos: 0.12, cab: 14 }, llora: { i: [128, -22], d: [128, -22], boca: 0.35, ojos: 0.35, cab: -10, lagrimas: true },
  mira_arriba: { i: [0, 10], d: [0, 10], cab: 34, boca: 0.3, ojos: 1.15 }, duda: { i: [30, 40], d: [30, 40], cab: 3 }, 'señala': { i: [0, 6], d: [96, 8] },
  explica: { i: [48, 24], d: [48, 24] }, escondido: { i: [70, -20], d: [70, -20], ojos: 1.2 },
};

class Muneco {
  constructor(id) {
    const c = ELENCO[id] || ELENCO.vecino1, g = this.g = new THREE.Group(); this.c = new THREE.Group(); g.add(this.c); this.r = rng('b3d' + id);
    const piel = c.piel;
    const pierna = (x) => { const p = new THREE.Group(); p.add(en(bloque(0.86, 1.5, 0.9, c.pantalon, 0.1), 0, -0.72, 0), en(bloque(0.92, 0.42, 1.16, '#F4F4F8', 0.12), 0, -1.56, 0.1)); p.position.set(x, 1.78, 0); return p; };
    this.pI = pierna(-0.48); this.pD = pierna(0.48);
    this.torso = en(bloque(1.96, 1.9, 1.02, c.ropa, 0.16), 0, 2.7, 0);
    const pecho = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: lienzo(128, 128, (q) => { q.fillStyle = c.ropa; q.fillRect(0, 0, 128, 128); q.fillStyle = c.cocinero ? '#D8574A' : '#FFFFFF'; q.font = '112px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('?', 64, 72); }), roughness: 0.62 })); pecho.position.set(0, 0.08, 0.515); this.torso.add(pecho);
    const brazo = (x) => { const b = new THREE.Group(); b.add(en(bloque(0.72, 1.42, 0.8, c.ropa, 0.14), 0, -0.58, 0), en(bloque(0.68, 0.52, 0.76, piel, 0.16), 0, -1.42, 0)); b.position.set(x, 3.44, 0); return b; };
    this.bI = brazo(-1.36); this.bD = brazo(1.36);
    const h = this.cab = new THREE.Group(); h.position.set(0, 3.72, 0);
    h.add(en(bloque(1.78, 1.66, 1.62, piel, 0.3), 0, 0.84, 0));
    h.add(en(bloque(1.92, 0.52, 1.76, c.pelo, 0.2), 0, 1.6, -0.04), en(bloque(1.9, 0.95, 0.34, c.pelo, 0.12), 0, 1.12, -0.8));
    if (c.gorra) h.add(en(bloque(1.98, 0.6, 1.82, c.gorra, 0.24), 0, 1.68, 0), en(bloque(1.6, 0.16, 0.86, c.gorra, 0.07), 0, 1.46, 1.16));
    if (c.visera) h.add(en(bloque(1.98, 0.44, 1.82, c.visera, 0.16), 0, 1.78, 0), en(bloque(1.7, 0.13, 0.6, '#151515', 0.05), 0, 1.56, 1.06));
    if (c.rodete) h.add(en(bloque(0.82, 0.76, 0.82, c.pelo, 0.3), 0, 2.16, -0.2));
    if (c.cocinero) h.add(en(bloque(1.7, 0.5, 1.6, '#FFFFFF', 0.12), 0, 1.86, 0), en(bloque(2.05, 0.86, 1.95, '#FFFFFF', 0.4), 0, 2.42, 0));
    const tinta = mat('#1D1A2B'), cara = 0.825;
    this.ojos = [-0.4, 0.4].map((x) => { const o = new THREE.Group(); const b = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), tinta), br = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); b.scale.y = 1.4; br.position.set(0.055, 0.1, 0.005); o.add(b, br); o.position.set(x, 0.96, cara); h.add(o); return o; });
    if (c.anteojos) for (const x of [-0.4, 0.4]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 8, 28), mat('#FFD23F')); a.position.set(x, 0.96, cara + 0.03); h.add(a); }
    this.linea = en(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.08), tinta), 0, 0.42, cara); this.boca = en(new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshStandardMaterial({ color: '#7A1F2E', roughness: 0.9 })), 0, 0.42, cara + 0.002); h.add(this.linea, this.boca);
    this.lagr = [-0.4, 0.4].map((x) => { const l = en(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), mat('#5CC8FF')), x, 0.7, cara + 0.06); h.add(l); return l; });
    this.c.add(this.pI, this.pD, this.torso, this.bI, this.bD, h);
    this.fase = this.r() * 6; this.parp = []; let t = 0.8 + this.r(); while (t < 90) { this.parp.push(t); t += 2 + this.r() * 2.2; }
  }

  update(a, tl, dur, t, habla, huss) {
    const p = POSE[a.pose2 && tl >= a.pose2.en ? a.pose2.pose : a.pose] || POSE.neutral, k = tl / dur, ini = a.en || [0, 0], fin = a.hasta || ini;
    const x = mix(ini[0], fin[0], k), z = mix(ini[1], fin[1], k), y0 = Array.isArray(a.y) ? mix(a.y[0], a.y[1], k) : a.y || 0;
    const rot = a.rot != null ? a.rot * RAD : a.hasta ? Math.atan2(fin[0] - ini[0], fin[1] - ini[1]) : 0;
    const ci = p.ciclo || 0, s = Math.sin(t * 8.5 * Math.max(ci, 1) + this.fase), res = Math.sin(t * 2.3 + this.fase) * 0.025;
    const salto = p.salta ? Math.abs(Math.sin(t * 6 + this.fase)) * 0.75 : ci ? Math.abs(s) * 0.12 : 0;
    this.g.position.set(x, y0 + salto, z); this.g.rotation.y = rot; this.g.scale.setScalar(a.tam || 1);
    const pa = ci ? s * 0.62 * Math.min(ci, 1.5) : 0; this.pI.rotation.x = pa; this.pD.rotation.x = -pa;
    const br = (o, v, signo, bal) => { o.rotation.set(-v[0] * RAD + bal, 0, signo * v[1] * RAD); };
    const q = p.salta ? Math.sin(t * 12 + this.fase) * 0.14 : habla ? Math.sin(t * 7) * 0.06 : 0;
    br(this.bI, p.i, -1, (p.tapa ? 0 : -pa) + q); br(this.bD, p.d, 1, (p.tapa ? 0 : pa) - q);
    this.torso.scale.set(1 + 0.08 * huss, 1 + res + 0.05 * huss, 1 + 0.16 * huss);
    this.cab.position.y = 3.72 + res * 2 + 0.16 * huss; this.cab.rotation.x = -((a.cabeza ?? p.cab ?? 0) * RAD) - 0.12 * huss + (habla ? Math.sin(t * 9) * 0.03 : 0); this.cab.rotation.y = (a.gira || 0) * RAD + (habla ? Math.sin(t * 2.1) * 0.06 : 0); this.cab.rotation.z = Math.sin(t * 1.7 + this.fase) * 0.025 + (a.pose === 'duda' ? 0.16 : 0);
    const cerr = this.parp.some((b) => t % 90 > b && t % 90 < b + 0.12), oj = cerr ? 0.1 : p.ojos ?? 1; this.ojos.forEach((o) => { o.scale.set(Math.min(1.2, Math.max(oj, 0.9)), oj, 1); });
    const b = Math.max(habla ? 0.3 + 0.45 * Math.abs(Math.sin(t * 16)) : 0, p.boca || 0, huss * 0.8); this.boca.visible = b > 0.14; this.linea.visible = !this.boca.visible; this.boca.scale.set(0.85 + b * 0.25, b * 1.15, 1);
    this.lagr.forEach((l, i) => { l.visible = !!p.lagrimas; const f = (t * 1.5 + i * 0.5) % 1; l.position.y = 0.76 - f * 0.9; l.scale.set(1 - f * 0.3, 1.4 - f * 0.4, 1); });
  }
}

const LUZ = { dia: { arr: '#3FA9F5', ab: '#D9F3FF', sol: 3.1, solc: '#FFF0D0', hemi: 1.75, niebla: '#CDEBFA' }, noche: { arr: '#0B1238', ab: '#3A3F86', sol: 1.15, solc: '#A9B8FF', hemi: 0.85, niebla: '#272C66' } };

export function crearMundo3D({ W, H, sb, renderer }) {
  THREE.ColorManagement.enabled = true; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, W / H, 0.1, 400), r = rng('pueblo3d' + (sb.semilla_pueblo || 'ysi'));
  const hemi = new THREE.HemisphereLight('#DFF3FF', '#7FA06A', 1.5), sol = new THREE.DirectionalLight('#FFF0D0', 3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 30, bottom: -26, near: 1, far: 140 }); S.add(hemi, sol, sol.target);
  const cielos = {}; for (const k of ['dia', 'noche']) cielos[k] = lienzo(8, 512, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, LUZ[k].arr); d.addColorStop(0.72, LUZ[k].ab); d.addColorStop(1, LUZ[k].ab); g.fillStyle = d; g.fillRect(0, 0, w, h); });
  S.fog = new THREE.Fog('#CDEBFA', 60, 150);
  const caja = (w, h, d, c, x, y, z, rr = 0.08, m) => { const b = en(bloque(w, h, d, c, rr, m), x, y, z); S.add(b); return b; };

  // Suelo, plaza de baldosas y calles
  const pasto = caja(260, 1, 260, '#6CC36C', 0, -0.52, 0, 0); pasto.castShadow = false;
  caja(17, 0.12, 74, '#D9D3C4', 0, 0.02, 4, 0).castShadow = false; for (let i = 0; i < 9; i++) for (let j = 0; j < 36; j++) if ((i + j) % 2) { const b = caja(1.84, 0.05, 1.98, '#C7BFAC', -7.6 + i * 1.9, 0.085, -30 + j * 2.05, 0); b.castShadow = false; }
  // Casas a los dos lados. Cada ventana tiene su propio material para el apagón.
  const ventanas = [], pal = ['#FFD98A', '#F79E86', '#9FDCB0', '#B8B2F5', '#FFF1CF', '#8FD0F2'];
  const ventana = (g, x, y, z, w = 1.5, h = 1.5) => { const m = new THREE.MeshStandardMaterial({ color: '#BDEBFF', roughness: 0.25, emissive: '#FFC94D', emissiveIntensity: 0 }); const marco = en(bloque(w + 0.4, h + 0.4, 0.22, '#FFFFFF', 0.05), x, y, z), v = en(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), m), x, y, z + 0.02); g.add(marco, v, en(bloque(0.1, h, 0.36, '#FFFFFF', 0), x, y, z + 0.02)); ventanas.push({ m, k: r() }); };
  const casa = (x, z, giro, col, techo, alto = 7, txt) => {
    const g = new THREE.Group(), w = 9; g.add(en(bloque(w, alto, 8, col, 0.12), 0, alto / 2, 0));
    for (let i = 0; i < 4; i++) g.add(en(bloque(w + 1 - i * 2.3, 0.95, 8.8 - i * 0.5, techo, 0.1), 0, alto + 0.4 + i * 0.9, 0));
    g.add(en(bloque(1.9, 3.3, 0.3, '#7A4A2A', 0.08), txt ? 2.7 : 0, 1.65, 4.02), en(bloque(0.25, 0.25, 0.3, '#FFD23F', 0.1), (txt ? 2.7 : 0) + 0.6, 1.6, 4.2));
    if (txt) { g.add(en(cartel(txt, 6.4, 1.5, txt === 'PAN' ? '#D8574A' : '#3D5BD8'), 0, 5.2, 4.25)); if (txt === 'PAN') { g.add(en(bloque(4.6, 1.7, 1.5, '#9A6238', 0.1), -1.7, 0.85, 4.9), en(bloque(5, 0.24, 1.9, '#FFF1CF', 0.08), -1.7, 1.8, 4.9)); for (let i = 0; i < 6; i++) g.add(en(bloque(0.86, 0.72, 4.98 / 6 + 0.9, i % 2 ? '#FFFFFF' : '#D8574A', 0.04), -4.0 + i * 0.86, 4.1, 4.7)); } else ventana(g, -1.8, 2.4, 4.02, 3, 1.8); } else { ventana(g, -2.9, 2.4, 4.02); ventana(g, 2.9, 2.4, 4.02); ventana(g, -2, 5.2, 4.02); ventana(g, 2, 5.2, 4.02); }
    g.position.set(x, 0, z); g.rotation.y = giro * RAD; S.add(g); return g;
  };
  const LUGARES = [[-15, -20, 90], [-15, 14, 90], [-15, 25.5, 90], [15, -20, -90], [15, 14, -90], [15, 25.5, -90], [-30, -34, 40], [30, -34, -40], [-34, -12, 90], [34, -10, -90], [-15, -31, 60], [15, -31, -60], [-32, 14, 90], [32, 16, -90]];
  LUGARES.forEach(([x, z, g], i) => casa(x, z, g, pal[i % pal.length], ['#C8503C', '#5B6BB0', '#8A5A3C'][i % 3], 6.6 + r() * 2.4));
  casa(-15, -3, 90, '#FFE9C2', '#C8503C', 7, 'PAN'); casa(15, -3, -90, '#FFFFFF', '#3D5BD8', 8, 'ESCUELA');
  // Árboles y faroles
  const arbol = (x, z, e = 1) => { const g = new THREE.Group(); g.add(en(bloque(0.9, 3, 0.9, '#7A4E2D', 0.1), 0, 1.5, 0), en(bloque(4, 2.6, 4, '#3FA95B', 0.4), 0, 4, 0), en(bloque(2.7, 1.9, 2.7, '#5CC76E', 0.4), 0.1, 5.9, 0)); g.position.set(x, 0, z); g.scale.setScalar(e); g.rotation.y = r() * 0.6; S.add(g); };
  for (const [x, z] of [[-9.6, -11.5], [9.6, -11.5], [-9.6, 6], [9.6, 6], [-9.6, 19.6], [9.6, 19.6], [-22, -26], [22, -26], [-24, 6], [24, 4], [-24, 30], [24, 32], [-8, 36], [9, 38]]) arbol(x, z, 0.85 + r() * 0.35);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const l = caja(24, 9 + r() * 13, 24, i % 2 ? '#7CC97F' : '#8FD19A', Math.cos(a) * 108, 2, Math.sin(a) * 108, 1); l.castShadow = false; }
  const focos = []; for (const [x, z] of [[-8.2, -7], [8.2, -7], [-8.2, 10], [8.2, 10]]) { caja(0.34, 4.8, 0.34, '#3B3B4A', x, 2.4, z, 0.05); const m = new THREE.MeshStandardMaterial({ color: '#FFF1CF', emissive: '#FFC94D', emissiveIntensity: 0 }); caja(0.95, 0.95, 0.95, '', x, 5.1, z, 0.2, m); focos.push(m); }

  // Torre del reloj: vive en su propio grupo para poder respirar.
  const torre = new THREE.Group(); torre.position.set(0, 0, -30); S.add(torre);
  torre.add(en(bloque(11.5, 1.6, 11.5, '#8E8AA8', 0.2), 0, 0.8, 0), en(bloque(9, 20, 9, '#C9A98A', 0.15), 0, 11, 0), en(bloque(12, 11.4, 10.4, '#E8CFA9', 0.25), 0, 25.6, 0));
  for (let i = 0; i < 6; i++) torre.add(en(bloque(9.3, 0.35, 9.3, '#A98768', 0.05), 0, 3.5 + i * 2.9, 0)); for (let i = 0; i < 5; i++) torre.add(en(bloque(13.6 - i * 2.7, 1.6, 12 - i * 2.3, '#5B4FA8', 0.15), 0, 32 + i * 1.5, 0));
  torre.add(en(bloque(3, 5, 0.4, '#5A3216', 0.1), 0, 4.1, 4.55), en(bloque(13, 0.6, 5, '#8E8AA8', 0.1), 0, 19.6, 7)); for (let i = 0; i < 7; i++) torre.add(en(bloque(0.3, 1.5, 0.3, '#5B4FA8', 0.05), -6 + i * 2, 20.6, 9.2)); torre.add(en(bloque(12.6, 0.3, 0.4, '#5B4FA8', 0.05), 0, 21.4, 9.2));
  const reloj = new THREE.Group(); reloj.position.set(0, 25.8, 5.25); torre.add(reloj);
  const disco = (R, c, z, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 64), m || mat(c)); o.rotation.x = Math.PI / 2; o.position.z = z; o.castShadow = true; o.receiveShadow = true; return o; };
  const esfera = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.5, emissive: '#FFE7A8', emissiveIntensity: 0 }); reloj.add(disco(5, '#5B4FA8', 0), disco(4.5, '', 0.12, esfera));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = en(bloque(i % 3 ? 0.2 : 0.38, i % 3 ? 0.6 : 0.95, 0.2, '#1D1A2B', 0.04), Math.sin(a) * 3.85, Math.cos(a) * 3.85, 0.32); b.rotation.z = -a; reloj.add(b); }
  const agujas = new THREE.Group(); const ag = (l, w, a) => { const q = new THREE.Group(); q.add(en(bloque(w, l, 0.18, '#1D1A2B', 0.05), 0, l / 2, 0)); q.rotation.z = -a; q.position.z = 0.45; return q; }; agujas.add(ag(3.2, 0.26, 0), ag(2.1, 0.36, 0.02)); reloj.add(agujas);
  // Ojo: globo blanco con iris; los párpados son dos medias esferas que giran.
  const ojo = new THREE.Group(); ojo.position.z = 0.35; reloj.add(ojo); const globo = new THREE.Mesh(new THREE.SphereGeometry(3.1, 48, 32), mat('#FFFFFF', { roughness: 0.25 })); globo.scale.z = 0.5; ojo.add(globo);
  // Iris: casquetes sobre la misma esfera del globo, así nunca atraviesan el ojo ni los párpados al mirar de costado.
  const aplasta = new THREE.Group(); aplasta.scale.z = 0.5; ojo.add(aplasta); const iris = new THREE.Group(); aplasta.add(iris);
  const casq = (R, ang, c, em) => { const o = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 16, 0, Math.PI * 2, 0, ang), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, emissive: em || '#000000', emissiveIntensity: em ? 0.45 : 0 })); o.rotation.x = Math.PI / 2; return o; };
  iris.add(casq(3.115, 0.52, '#1D1A2B'), casq(3.13, 0.46, '#E5484D', '#E5484D')); const pupila = casq(3.145, 0.23, '#120A14'); iris.add(pupila); const brillo = casq(3.16, 0.085, '#FFFFFF', '#FFFFFF'); const bg = new THREE.Group(); bg.add(brillo); bg.rotation.set(-0.17, 0.17, 0); iris.add(bg);
  const parpado = (arriba) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(3.28, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(arriba ? '#7B6BD0' : '#6A5BC0', { side: THREE.DoubleSide })); m.castShadow = true; if (!arriba) m.rotation.x = Math.PI; g.add(m); g.scale.z = 0.54; ojo.add(g); return { g, m }; }; const pArr = parpado(true), pAb = parpado(false);
  const pest = new THREE.Group(); for (let i = -3; i <= 3; i++) { const b = en(bloque(0.17, 0.8, 0.17, '#1D1A2B', 0.04), i * 0.72, -0.35 + Math.abs(i) * 0.1, 1.9 - Math.abs(i) * 0.12); b.rotation.z = i * 0.16; pest.add(b); } ojo.add(pest);
  // Colectivo, gato, luna, estrellas, nubes y escalera de la torre
  const bus = new THREE.Group(); bus.add(en(bloque(4.6, 3.6, 10, '#FFB020', 0.35), 0, 2.7, 0), en(bloque(4.7, 0.5, 10.1, '#D8574A', 0.1), 0, 1.75, 0), en(bloque(3.9, 1.7, 0.3, '#BDEBFF', 0.08), 0, 3.4, 5), en(cartel('MAMÁ', 3, 0.7, '#1D1A2B', '#FFD23F'), 0, 4.75, 4.95)); for (const z of [-3, 0, 3]) for (const x of [-2.33, 2.33]) bus.add(en(bloque(0.12, 1.4, 2.2, '#BDEBFF', 0.05), x, 3.4, z)); const ruedas = []; for (const x of [-2.1, 2.1]) for (const z of [-3.2, 3.2]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.6, 20), mat('#26242F')); q.rotation.z = Math.PI / 2; q.position.set(x, 0.95, z); q.castShadow = true; bus.add(q); ruedas.push(q); } for (const x of [-1.6, 1.6]) bus.add(en(bloque(0.7, 0.5, 0.2, '#FFF6C8', 0.1), x, 1.5, 5.02)); S.add(bus);
  const gato = new THREE.Group(); gato.add(en(bloque(1.9, 0.95, 1.1, '#F28C38', 0.3), 0, 0.48, 0)); const gc = new THREE.Group(); gc.add(bloque(1.15, 1, 1, '#F28C38', 0.24), en(bloque(0.3, 0.42, 0.2, '#F28C38', 0.06), -0.36, 0.62, 0), en(bloque(0.3, 0.42, 0.2, '#F28C38', 0.06), 0.36, 0.62, 0), en(bloque(0.2, 0.14, 0.1, '#FF8FB8', 0.04), 0, -0.1, 0.52)); const go = [-0.26, 0.26].map((x) => { const o = en(new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), mat('#1D1A2B')), x, 0.12, 0.512); gc.add(o); return o; }); const cola = en(bloque(0.28, 1.5, 0.28, '#D96F1F', 0.12), -1, 0.9, -0.2); gato.add(gc, cola); gato.position.set(-9.6, 1.92, -1.2); gato.rotation.y = 90 * RAD; S.add(gato);
  const luna = en(new THREE.Mesh(new THREE.SphereGeometry(6, 32, 24), new THREE.MeshBasicMaterial({ color: '#FFF6D8', fog: false })), 34, 62, -120); S.add(luna);
  const est = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) { const a = r() * Math.PI * 2, e = 0.06 + r() * 1.3; est.set([Math.cos(a) * Math.cos(e) * 190, Math.sin(e) * 190, Math.sin(a) * Math.cos(e) * 190], i * 3); } const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(est, 3)); const estrellas = new THREE.Points(eg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 1.1, fog: false })); S.add(estrellas);
  const nubes = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(), m = mat('#FFFFFF', { roughness: 1 }); for (let j = 0; j < 3; j++) { const b = en(bloque(9 - j * 2.2, 3, 5, '', 0.9, m), (j - 1) * 3.6, j === 1 ? 1.3 : 0, 0); b.castShadow = false; g.add(b); } g.position.set(-80 + i * 20, 38 + r() * 16, -70 + r() * 30); S.add(g); nubes.push({ g, x: g.position.x, m }); }
  const EX = 160; const esc = new THREE.Group(); esc.position.set(EX, 0, 0); S.add(esc); // interior de la torre, lejos del pueblo
  esc.add(en(bloque(22, 60, 1, '#8C6F8F', 0), 0, 26, -7), en(bloque(1, 60, 26, '#7B6180', 0), -10, 26, 4)); for (let i = 0; i < 26; i++) esc.add(en(bloque(1.7, 0.6, 5, i % 2 ? '#C9A98A' : '#B8967A', 0.08), -9 + i * 1.5, 0.3 + i * 0.95, -3.6)); for (let i = 0; i < 5; i++) { esc.add(en(bloque(1.5, 2.6, 0.4, '#FFE7A8', 0.1, mat('#FFE7A8', { emissive: '#FFC94D', emissiveIntensity: 1.1 })), -5 + i * 6, 7 + i * 3.8, -6.4)); }

  const gente = {}; const uso = (id) => { if (!gente[id]) { gente[id] = new Muneco(id); S.add(gente[id].g); } return gente[id]; };
  const punto = new THREE.PointLight('#FFE0BD', 0, 60, 1.6); S.add(punto);
  const vec = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

  return { render(e, tl, t) {
    const s = e.s, k = Math.min(1, tl / e.dur), L = LUZ[s.noche ? 'noche' : 'dia'], huss = Math.max(0, ...(s.huss || []).flatMap((h) => [0.2, 0.4, 0.6, 1.17, 1.4, 1.6].map((d) => pulso(tl, h + d, 0.05, 0.14))));
    S.background = cielos[s.noche ? 'noche' : 'dia']; S.fog.color.set(L.niebla); hemi.intensity = L.hemi; hemi.color.set(s.noche ? '#8E9BFF' : '#DFF3FF'); hemi.groundColor.set(s.noche ? '#2A2A55' : '#8FB07A'); sol.intensity = L.sol; sol.color.set(L.solc); luna.visible = estrellas.visible = !!s.noche; nubes.forEach((n) => { n.g.position.x = n.x + t * 0.9; n.m.color.set(s.noche ? '#4A4F96' : '#FFFFFF'); });
    // Cámara: siempre se mueve; golpe en la palabra clave y sacudida en el gancho, en el huss y cuando se abre el ojo.
    const cs = s.cam || [[0, 6, 20], [0, 5, 16]], ms = s.mira || [[0, 4, 0], [0, 4, 0]], q = s.suave === false ? k : mix(k, ease.inOut(k), 0.5), c = vec(cs[0], cs[1] || cs[0], q), m = vec(ms[0], ms[1] || ms[0], q);
    let fov = Array.isArray(s.fov) ? mix(s.fov[0], s.fov[1], q) : s.fov || 45; for (const i of e.claves) fov *= 1 - 0.055 * pulso(tl, e.palabras[i].t0 + e.lead, 0.07, 0.5);
    const abre = s.ojo && s.ojo.abre != null ? s.ojo.abre : null, temblor = huss * 0.09 + (abre != null ? 0.55 * pulso(tl, abre, 0.05, 0.6) : 0) + ((s.acentos || []).some((a) => a.tipo === 'impacto') ? 0.22 * Math.max(0, 1 - tl / 0.4) : 0);
    cam.fov = fov; cam.position.set(c[0] + Math.sin(t * 1.1) * 0.07 + Math.sin(tl * 83) * temblor, c[1] + Math.sin(t * 0.9 + 1) * 0.06 + Math.cos(tl * 71) * temblor, c[2]); cam.lookAt(m[0], m[1], m[2]); cam.rotation.z += (s.inclina || 0) * RAD; cam.updateProjectionMatrix();
    const foco = s.foco || m; sol.target.position.set(foco[0], 0, foco[2]); sol.position.set(foco[0] + (s.noche ? 20 : -18), 46, foco[2] + 28);
    // Elenco
    const hablando = e.palabras.some((p) => tl - e.lead >= p.t0 && tl - e.lead <= p.t1); for (const id in gente) gente[id].g.visible = false;
    (s.actores || []).forEach((a) => { const o = uso(a.p); o.g.visible = true; o.update(a, tl, e.dur, t, a.p === 'prota' && a.habla !== false && hablando, a.p === 'prota' ? huss : 0); });
    // Reloj con ojo
    const conOjo = !!s.ojo, ab = s.ojo === 'abierto' ? 1 : abre != null ? ease.out(prog(tl, abre, 0.28)) : 0, parp = ab === 1 && tl % 1.9 > 1.75 ? 0.15 : 1, A = ab * parp; ojo.visible = conOjo; agujas.visible = !conOjo;
    pArr.m.rotation.x = -A * 1.05; pAb.m.rotation.x = Math.PI + A * 0.85; /* gira dentro del espacio aplastado: el párpado nunca corta el globo */ pest.visible = A < 0.04; const om = s.ojo_mira || [Math.sin(t * 1.6) * 0.75, -0.15]; iris.rotation.set(-om[1] * 0.42, om[0] * 0.42, 0); pupila.scale.set(1, 1, 1); { const q = 1 - 0.35 * (abre != null ? pulso(tl, abre + 0.2, 0.1, 0.8) : 0); pupila.scale.set(q, 1, q); }
    const la = s.respira ? 0.5 - 0.5 * Math.cos(tl * 3.4) : 0; torre.scale.set(1 + 0.045 * la + 0.05 * huss, 1 + 0.02 * la + 0.02 * huss, 1 + 0.045 * la + 0.05 * huss);
    // Luces del pueblo y apagón ventana por ventana
    const prende = (kk) => (!s.noche ? 0 : s.apagado ? 0 : s.apagon != null ? (tl > s.apagon + kk * e.dur * 0.55 ? 0 : 1) : 1); ventanas.forEach((v) => { const p = prende(v.k); v.m.emissiveIntensity = p * 1.5; v.m.color.set(s.noche ? (p ? '#FFD87A' : '#262A52') : '#BDEBFF'); }); focos.forEach((f, i) => { f.emissiveIntensity = prende(0.2 + i * 0.2) * 1.6; });
    esfera.emissiveIntensity = s.noche ? 0.75 : 0; punto.intensity = s.noche ? (s.luz_int ?? 170) : 0; const pl = s.luz || [c[0] * 0.4 + m[0] * 0.6 + 4, m[1] + 6, c[2] * 0.4 + m[2] * 0.6 + 3]; punto.position.set(pl[0], pl[1], pl[2]);
    // Gato y colectivo
    const d = s.gato && s.gato.despierta != null ? ease.back(prog(tl, s.gato.despierta, 0.35)) : 0; gc.position.set(0.55, 0.62 + 0.75 * d, 0.32); gc.rotation.z = (1 - d) * -0.35; go.forEach((o) => { o.scale.y = 0.14 + 1.05 * Math.max(0, d); }); cola.rotation.z = 1.1 * (1 - d) + Math.sin(t * 5) * 0.2 * d; gato.scale.y = 1 + (d > 0 ? 0 : 0.04 * Math.sin(t * 3)); gato.visible = !s.sin_gato;
    bus.visible = !!s.colectivo; if (s.colectivo) { const b0 = s.colectivo.en, b1 = s.colectivo.hasta || b0; bus.position.set(mix(b0[0], b1[0], k), Math.abs(Math.sin(t * 9)) * 0.08, mix(b0[1], b1[1], k)); bus.rotation.y = (s.colectivo.rot || 0) * RAD; bus.rotation.z = Math.sin(t * 6) * 0.012; ruedas.forEach((w) => { w.rotation.x = t * 6; }); }
    renderer.render(S, cam);
  } };
}
