// ¿Y SI...? · motor 2D · escenarios de interior por capas (planos, 2 tonos, sin luces). Devuelven grupos para lejos/cerca.
import * as THREE from 'three';
import { rect, rectRedondo, circulo, poligono, trazo, elipse, TINTA } from './dibujo.js';

const c3 = (hex) => new THREE.Color(hex);
export const tono = (hex, k) => '#' + (k >= 0 ? c3(hex).lerp(c3('#FFFFFF'), k) : c3(hex).lerp(c3('#0A0818'), -k)).getHexString();
const pon = (m, x, y) => { m.position.x = x; m.position.y = y; return m; };
const caja = (w, h, r, col, x, y, z, b = 7) => { const g = new THREE.Group(); g.add(pon(rectRedondo(w + b * 2, h + b * 2, r + b, TINTA, z), x, y), pon(rectRedondo(w, h, r, col, z + 0.01), x, y)); return g; };

// Pared + piso comunes
function sala(lejos, { AW, H, piso, pared, zocalo }) {
  lejos.add(pon(rect(AW * 1.2, H * 1.5, pared, -90), 0, piso + H * 0.75));
  for (let x = -AW * 0.6; x < AW * 0.6; x += 130) lejos.add(pon(rect(44, H * 1.5, tono(pared, 0.05), -89.9), x, piso + H * 0.75));
  lejos.add(pon(rect(AW * 1.2, 46, zocalo, -89), 0, piso + 20));
}
const ventana = (g, x, y, T, noche, z = -86) => {
  g.add(caja(330, 420, 18, tono(T.cerca, 0.45), x, y, z, 8), pon(rect(290, 380, noche ? '#16245C' : '#8ED6FF', z + 0.1), x, y));
  if (noche) { g.add(pon(circulo(46, '#FFE9A8', z + 0.2), x + 60, y + 95), pon(circulo(40, '#16245C', z + 0.3), x + 80, y + 108)); [[-90, 120], [-50, 30], [-100, -40], [90, -20], [20, 150]].forEach(([a, b]) => g.add(pon(circulo(5, '#FFFFFF', z + 0.2), x + a, y + b))); }
  else { g.add(pon(circulo(52, T.sol, z + 0.2), x + 60, y + 90), pon(elipse(80, 34, '#FFFFFF', z + 0.3), x - 60, y + 20)); }
  g.add(pon(rect(290, 12, tono(T.cerca, 0.45), z + 0.4), x, y), pon(rect(12, 380, tono(T.cerca, 0.45), z + 0.4), x, y));
};

export const ESCENARIOS = {
  interior({ lejos, cerca, W, H, piso, T, oscuro, AW, r }) {
    const pared = tono(T.cerca, oscuro ? -0.05 : 0.35);
    sala(lejos, { AW, H, piso, pared, zocalo: tono(T.cerca, -0.35) });
    ventana(lejos, -W * 0.27, piso + 640, T, oscuro);
    lejos.add(caja(190, 240, 8, tono(T.a2, 0.2), W * 0.33, piso + 760, -85), pon(poligono([[-80, -100], [-20, 10], [20, -40], [80, -100]], tono(T.a2, -0.4), -84.8), W * 0.33, piso + 750), pon(circulo(24, T.accent, -84.8), W * 0.36, piso + 820));
    // sillón y lámpara
    cerca.add(caja(620, 230, 50, T.a3, W * 0.1, piso + 175, -70), caja(560, 90, 34, tono(T.a3, 0.18), W * 0.1, piso + 105, -69.8), caja(90, 170, 36, tono(T.a3, -0.18), W * 0.1 - 320, piso + 110, -69.6), caja(90, 170, 36, tono(T.a3, -0.18), W * 0.1 + 320, piso + 110, -69.6));
    cerca.add(pon(rect(16, 560, TINTA, -71), -W * 0.42, piso + 280), pon(elipse(80, 18, TINTA, -71), -W * 0.42, piso + 6), pon(poligono([[-118, -78], [118, -78], [70, 78], [-70, 78]], TINTA, -70.5), -W * 0.42, piso + 580), pon(poligono([[-105, -70], [105, -70], [63, 70], [-63, 70]], T.sol, -70.4), -W * 0.42, piso + 580));
  },
  laboratorio({ lejos, cerca, W, H, piso, T, oscuro, AW, r }) {
    if (!T.rejilla) sala(lejos, { AW, H, piso, pared: tono(T.cerca, oscuro ? 0.05 : 0.4), zocalo: tono(T.cerca, -0.35) });
    const cols = [T.accent, T.a3, T.ok, T.a2];
    [[piso + 560, 0], [piso + 830, 2]].forEach(([y, d]) => {
      lejos.add(caja(W * 0.94, 22, 6, tono(T.lejos, 0.35), 0, y, -85, 6));
      for (let i = 0; i < 6; i++) {
        const x = -W * 0.4 + i * W * 0.16, col = cols[(i + d) % 4], alto = 95 + ((i * 37 + d * 20) % 50);
        if (i % 2) lejos.add(caja(56, alto, 16, tono(col, 0.55), x, y + 18 + alto / 2, -84, 5), pon(rectRedondo(56, alto * 0.55, 14, col, -83.9), x, y + 18 + alto * 0.275));
        else lejos.add(pon(poligono([[-62, -6], [62, -6], [22, 80], [22, 126], [-22, 126], [-22, 80]], TINTA, -84), x, y + 18), pon(poligono([[-51, 1], [51, 1], [15, 78], [15, 119], [-15, 119], [-15, 78]], tono(col, 0.6), -83.9), x, y + 18), pon(poligono([[-51, 1], [51, 1], [29, 46], [-29, 46]], col, -83.8), x, y + 18));
      }
    });
    cerca.add(caja(AW * 0.9, 34, 10, tono(T.lejos, 0.5), 0, piso + 200, -70), pon(rect(AW * 0.86, 190, tono(T.lejos, 0.12), -71), 0, piso + 95));
    for (let i = -3; i <= 3; i++) cerca.add(caja(170, 120, 10, tono(T.lejos, 0.25), i * 230, piso + 95, -70.5, 5), pon(rect(60, 12, TINTA, -70.3), i * 230, piso + 125));
  },
  antiguo({ lejos, cerca, W, H, piso, T, AW }) {
    const col = tono(T.lejos, 0.35), som = tono(T.lejos, 0.05);
    lejos.add(caja(AW, 60, 6, col, 0, piso + 900, -84), pon(poligono([[-W * 0.62, 0], [W * 0.62, 0], [0, 250]], TINTA, -84.2), 0, piso + 926), pon(poligono([[-W * 0.58, 8], [W * 0.58, 8], [0, 238]], tono(T.lejos, 0.22), -84.1), 0, piso + 926));
    for (let i = -3; i <= 3; i++) { const x = i * 250; lejos.add(caja(104, 850, 6, col, x, piso + 440, -83, 6), pon(rect(26, 850, som, -82.9), x + 34, piso + 440), pon(rect(10, 850, som, -82.9), x - 14, piso + 440), caja(150, 34, 8, col, x, piso + 850, -82.5, 6), caja(150, 40, 8, col, x, piso + 26, -82.5, 6)); }
    for (let k = 0; k < 3; k++) cerca.add(caja(AW, 34, 4, tono(T.cerca, 0.3 - k * 0.12), 0, piso + 70 - k * 34, -70 + k, 4));
  },
  espacio({ lejos, cerca, W, H, piso, T, r }) {
    const p = new THREE.Group(); p.add(circulo(158, TINTA, -84), circulo(150, T.a2, -83.9), pon(elipse(118, 24, tono(T.a2, 0.25), -83.8), -10, 40), pon(elipse(100, 20, tono(T.a2, -0.25), -83.8), 12, -50));
    const an = Array.from({ length: 41 }, (_, i) => [Math.cos(i / 40 * Math.PI * 2) * 240, Math.sin(i / 40 * Math.PI * 2) * 52]);
    p.add(trazo(an.slice(20), 22, T.sol, -83.5)); p.position.set(-W * 0.24, piso + 830, 0); p.rotation.z = 0.25; lejos.add(p);
    lejos.add(pon(circulo(56, TINTA, -84), W * 0.33, piso + 560), pon(circulo(49, T.a3, -83.9), W * 0.33, piso + 560), pon(circulo(11, tono(T.a3, -0.3), -83.8), W * 0.31, piso + 575));
    for (let i = 0; i < 6; i++) { const x = -W * 0.65 + i * W * 0.26, rr = 90 + r() * 90; cerca.add(pon(elipse(rr * 1.3, rr * 0.55, tono(T.cerca, 0.12), -70), x, piso), pon(elipse(rr * 0.3, rr * 0.1, tono(T.cerca, -0.3), -69.9), x, piso + rr * 0.28)); }
  },
};
// Playa de día: mar con olas, orilla mojada, arena y sombrilla (26/12, S058). La arena tapa el suelo del tema.
ESCENARIOS.playa = ({ lejos, cerca, W, H, piso, AW }) => {
  lejos.add(pon(rect(AW * 1.2, 330, '#2FA4D9', -85), 0, piso + 130), pon(rect(AW * 1.2, 10, '#1D7FB0', -84.9), 0, piso + 295));
  for (let f = 0; f < 3; f++) for (let i = -4; i <= 4; i++) lejos.add(pon(trazo([[-46, 0], [-16, 14], [16, 14], [46, 0]], 9, '#BFEBFF', -84.5), i * 230 + (f % 2) * 110, piso + 235 - f * 66));
  cerca.add(pon(rect(AW * 1.3, 40, '#FFFFFF', -58.5), 0, piso + 22), pon(rect(AW * 1.3, 46, '#D9A45B', -58.4), 0, piso - 4), pon(rect(AW * 1.3, H, '#F6CF87', -58.3), 0, piso - 20 - H / 2));
  for (let i = 0; i < 26; i++) cerca.add(pon(elipse(13, 5, '#DDAA5C', -58.2), -AW * 0.5 + (i * 223) % AW, piso - 60 - (i * 131) % 420));
  const som = new THREE.Group(), x = 0, y = 560; // sombrilla chica y lejana: no compite con el dibujo de la escena
  som.add(pon(rect(26, 600, TINTA, -57.9), x, y - 290), pon(rect(12, 600, '#FFFFFF', -57.8), x, y - 290));
  const gajo = (a0, a1, col) => poligono([[0, 0], ...Array.from({ length: 9 }, (_, k) => { const a = a0 + (a1 - a0) * k / 8; return [Math.cos(a) * 210, Math.sin(a) * 170]; })], col, -57.6);
  som.add(pon(poligono([[-224, -10], ...Array.from({ length: 25 }, (_, k) => { const a = Math.PI * (1 - k / 24); return [Math.cos(a) * 224, Math.sin(a) * 184]; }), [224, -10]], TINTA, -57.7), x, y));
  for (let k = 0; k < 6; k++) som.add(pon(gajo(Math.PI * k / 6, Math.PI * (k + 1) / 6, k % 2 ? '#FFFFFF' : '#E5484D'), x, y));
  som.scale.set(0.42, 0.42, 1); som.position.set(0, piso - 16, 0); cerca.add(som);
};
// Desierto de día: dunas, cactus y arena (26/12, S058).
ESCENARIOS.desierto = ({ lejos, cerca, W, H, piso, AW }) => {
  const duna = (cx, w, h, col, z) => poligono([[cx - w, piso - 30], ...Array.from({ length: 21 }, (_, k) => { const u = k / 20; return [cx - w + 2 * w * u, piso - 10 + h * Math.sin(Math.PI * u) ** 1.6]; }), [cx + w, piso - 30]], col, z);
  lejos.add(duna(-W * 0.4, 620, 330, '#E8A355', -85), duna(W * 0.45, 700, 260, '#EDB064', -84.8)); cerca.add(duna(0, 760, 130, '#F2BE73', -70));
  cerca.add(pon(rect(AW * 1.3, H, '#F6CF87', -58.3), 0, piso + 6 - H / 2));
  for (let i = 0; i < 26; i++) cerca.add(pon(elipse(13, 5, '#DDAA5C', -58.2), -AW * 0.5 + (i * 223) % AW, piso - 60 - (i * 131) % 420));
  const brazo = [[[0, 0], [0, 250]], [[0, 90], [-66, 90], [-66, 170]], [[0, 130], [62, 130], [62, 205]]];
  for (const [an, col, z] of [[64, TINTA, -57.9], [46, '#3FA45B', -57.8]]) for (const b of brazo) cerca.add(pon(trazo(b, an, col, z), 0, piso - 6));
};
ESCENARIOS.oficina = ESCENARIOS.interior;
