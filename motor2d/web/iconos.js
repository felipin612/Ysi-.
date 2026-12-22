// ¿Y SI...? · motor 2D · dibujos propios (los mismos nombres que usan el storyboard e ilustraciones.py) como objetos planos.
// SVG → lienzo → textura, con contorno blanco tipo sticker para que se lean sobre cualquier fondo. Deterministas.
import * as THREE from 'three';
import { plano, clamp, ease, prog } from './dibujo.js';

let SVG = {};
const cache = new Map();
export async function cargarIconos() { SVG = await (await fetch('/motor2d/web/dibujos/iconos.json')).json(); }
export const hayIcono = (n) => !!SVG[n];

async function texturaIcono(n) {
  if (cache.has(n)) return cache.get(n);
  const img = new Image();
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(SVG[n]);
  await img.decode();
  const T = 640, M = 48, c = document.createElement('canvas'); c.width = c.height = T;
  const x = c.getContext('2d');
  // borde: silueta repetida en círculo (tinta afuera, blanco adentro)
  const sil = (color, r) => {
    const s = document.createElement('canvas'); s.width = s.height = T; const g = s.getContext('2d');
    g.drawImage(img, M, M, T - 2 * M, T - 2 * M); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; x.drawImage(s, Math.cos(a) * r, Math.sin(a) * r); }
  };
  sil('#151515', 23); sil('#FFFFFF', 15);
  x.drawImage(img, M, M, T - 2 * M, T - 2 * M);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.NoColorSpace; tx.userData = { compartida: true };
  cache.set(n, tx); return tx;
}

// Un dibujo: {n, x, y, tam, en (s), anim}. Entra con rebote, después flota.
export async function crearIcono({ n, x = 0, y = 0, tam = 260, en = 0, fase = 0, anim = 'pop', z = 30, flota = 1 }) {
  const m = plano(await texturaIcono(n), tam, tam, z);
  const g = new THREE.Group(); g.add(m);
  return {
    g,
    update(t) {
      const k = prog(t, en, 0.4), e = ease.back(k);
      g.visible = k > 0;
      let dx = 0, dy = 0, r = 0, s = Math.max(0.01, e);
      if (anim === 'cae') { dy = (1 - ease.out(k)) * 700; s = 1; r = (1 - k) * 0.6; }
      if (anim === 'desliza') { dx = (1 - ease.out(k)) * (x >= 0 ? 700 : -700); s = 1; }
      if (anim === 'gira') r = (1 - ease.out(k)) * 3;
      if (anim === 'sello') s = 1 + (1 - clamp(k * 1.4)) * 1.4;
      const q = t * 1.7 + fase;
      g.position.set(x + dx, y + dy + Math.sin(q) * 14 * flota, 0);
      g.rotation.z = r + Math.sin(q * 0.8 + 1) * 0.07 * flota;
      const lat = 1 + Math.sin(q * 1.9) * 0.025 * flota;
      g.scale.set(s * lat, s * (2 - lat), 1);
    },
  };
}
