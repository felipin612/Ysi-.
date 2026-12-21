// ¿Y SI...? · motor 2D · primitivas planas (sin luces, sin perspectiva).
// Unidades del mundo = píxeles del video; origen en el centro; y hacia arriba.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

export const TINTA = '#151515';

// Azar con semilla: el video tiene que ser determinista (misma entrada = mismo video).
export function rng(semilla) {
  let a = (typeof semilla === 'string' ? [...semilla].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) : semilla) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Curvas de animación (anticipación, exceso y asentamiento).
export const ease = {
  lin: (x) => x,
  out: (x) => 1 - Math.pow(1 - x, 3),
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  back: (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  elastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t, t0, dur) => clamp((t - t0) / Math.max(1e-6, dur));
export const mix = (a, b, k) => a + (b - a) * k;
// Pulso: sube rápido y se apaga (golpes de zoom, destellos).
export const pulso = (t, t0, sube = 0.06, baja = 0.45) => (t < t0 ? 0 : t < t0 + sube ? (t - t0) / sube : Math.max(0, 1 - (t - t0 - sube) / baja));

export function material(color, opacidad = 1) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: opacidad, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
}

export function malla(geom, color, z = 0, opacidad = 1) {
  const m = new THREE.Mesh(geom, material(color, opacidad));
  m.position.z = z;
  return m;
}

export const circulo = (r, color, z = 0, seg = 64) => malla(new THREE.CircleGeometry(r, seg), color, z);
export function elipse(rx, ry, color, z = 0) { const m = circulo(1, color, z); m.scale.set(rx, ry, 1); return m; }
export function rect(w, h, color, z = 0) { return malla(new THREE.PlaneGeometry(w, h), color, z); }

export function rectRedondo(w, h, r, color, z = 0) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return malla(new THREE.ShapeGeometry(s, 12), color, z);
}

export function poligono(puntos, color, z = 0) {
  const s = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
  return malla(new THREE.ShapeGeometry(s), color, z);
}

// Trazo grueso con puntas y uniones redondeadas (contornos, miembros del personaje, grietas).
export function geomTrazo(puntos, ancho, cerrado = false) {
  const pts = puntos.map(([x, y]) => new THREE.Vector2(x, y));
  if (cerrado && pts.length) pts.push(pts[0].clone());
  const estilo = SVGLoader.getStrokeStyle(ancho, '#000', 'round', 'round', 4);
  return SVGLoader.pointsToStroke(pts, estilo, 12, 0.001) || new THREE.BufferGeometry();
}
export function trazo(puntos, ancho, color = TINTA, z = 0, cerrado = false) {
  return malla(geomTrazo(puntos, ancho, cerrado), color, z);
}
// Actualiza un trazo ya creado (se rehace la geometría; es barato con pocos puntos).
export function retrazar(m, puntos, ancho, cerrado = false) {
  m.geometry.dispose();
  m.geometry = puntos.length >= 2 ? geomTrazo(puntos, ancho, cerrado) : new THREE.BufferGeometry();
}

// Círculo con contorno de tinta (el contorno es un círculo más grande detrás).
export function circuloConBorde(r, color, borde = 7, z = 0) {
  const g = new THREE.Group();
  g.add(circulo(r + borde, TINTA, z), circulo(r, color, z + 0.01));
  return g;
}

// Degradé vertical plano (cielo). Sin luz: solo color por vértice.
export function degrade(w, h, arriba, abajo, z = 0) {
  const geo = new THREE.PlaneGeometry(w, h, 1, 8);
  const ca = new THREE.Color(arriba), cb = new THREE.Color(abajo), col = [];
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const k = (pos.getY(i) + h / 2) / h; const c = cb.clone().lerp(ca, k); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false }));
  m.position.z = z;
  return m;
}

// Textura desde un PNG (arte de Blender) o desde un lienzo 2D (respaldo procedural).
const cargador = new THREE.TextureLoader();
export function textura(url) {
  return new Promise((ok) => cargador.load(url, (tx) => { tx.colorSpace = THREE.NoColorSpace; ok(tx); }, undefined, () => ok(null)));
}
export function texturaLienzo(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.NoColorSpace;
  return tx;
}
export function plano(tx, w, h, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false }));
  m.position.z = z;
  return m;
}

export function liberar(obj) {
  obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map && !o.material.map.userData.compartida) o.material.map.dispose(); o.material.dispose(); } });
}

export function opacidad(obj, a) {
  obj.traverse((o) => { if (o.material) { if (o.userData.a0 === undefined) o.userData.a0 = o.material.opacity; o.material.opacity = o.userData.a0 * a; } });
}
