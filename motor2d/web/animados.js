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

export const ANIMADOS = { diafragma, corazon };
export const hayAnimado = (t) => !!ANIMADOS[t];
export function crearAnimado(tipo, { x = 0, y = 0, tam = 1, en = 0.3, z = 33, u = 1 } = {}) {
  const d = ANIMADOS[tipo]();
  const e = d.g; const raiz = new THREE.Group(); raiz.add(e); raiz.position.set(x, y, z);
  const esc = 0.85 * tam * u;
  return { g: raiz, update(tl) { const k = ease.back ? ease.back(prog(tl, en, 0.4)) : prog(tl, en, 0.4); const q = Math.max(0, k); raiz.visible = tl >= en; raiz.scale.set(esc * q, esc * q, 1); d.update(Math.max(0, tl - en)); } };
}
