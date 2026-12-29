// ¿Y SI...? · motor 2D · fondo por capas planas con paralaje (cielo, lejos, cerca, suelo, primer plano).
// El arte de "lejos" y "cerca" sale de Blender (motor2d/assets/fondos/<tema>/<escenario>/*.png, cámara ortográfica,
// colores planos). Si un PNG no existe, se dibuja un respaldo procedural con la misma paleta.
import * as THREE from 'three';
import { ESCENARIOS } from './escenarios.js';
import { rng, degrade, circulo, poligono, rect, plano, textura } from './dibujo.js';

export const PISO = (H) => -H * (H > 1500 ? 0.235 : 0.3); // línea del suelo (y) en el encuadre

async function capaArte(ruta, w, h, z) {
  if (!window.ASSETS?.has(ruta)) return null;
  const tx = await textura('/' + ruta);
  return tx ? plano(tx, w, h, z) : null;
}

function cordillera(r, ancho, base, alto, color, z, picos = 9, suave = false) {
  const pts = [[-ancho / 2, base - 400]];
  for (let i = 0; i <= picos * 2; i++) {
    const x = -ancho / 2 + ancho * i / (picos * 2);
    const y = base + (i % 2 ? alto * (0.55 + r() * 0.45) : alto * (suave ? 0.45 : 0.15) * r());
    pts.push([x, y]);
  }
  pts.push([ancho / 2, base - 400]);
  if (suave) { // lomas redondeadas: interpolar
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 2; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; for (let k = 0; k < 6; k++) { const u = k / 6, e = (1 - Math.cos(u * Math.PI)) / 2; out.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * e]); } }
    out.push(pts[pts.length - 2], pts[pts.length - 1]);
    return poligono(out, color, z);
  }
  return poligono(pts, color, z);
}

export async function crearFondo({ W, H, tema: T, escenario = 'campo', semilla = 'ysi', nombreTema = 'flat' }) {
  const r = rng(semilla + escenario);
  const AW = W * 1.6, piso = PISO(H);
  const capas = [];
  const mk = (p) => { const g = new THREE.Group(); capas.push({ g, p }); return g; };

  const cielo = mk(0);
  cielo.add(degrade(AW, H * 1.6, T.cielo[0], T.cielo[1], -100));
  const oscuro = ['noche', 'neon', 'rayosx', 'ocaso'].includes(T.nombre) || escenario === 'espacio';
  const estrellas = [];
  if (oscuro) {
    const capaE = mk(0.08);
    for (let i = 0; i < 110; i++) {
      const e = circulo(1.5 + r() * 3.2, i % 9 === 0 ? T.sol : '#FFFFFF', -95, 12);
      e.position.set((r() - 0.5) * AW, piso + r() * (H * 0.75 + 200), -95);
      e.userData.f = r() * 6; capaE.add(e); estrellas.push(e);
    }
  } else if (!['interior', 'oficina', 'laboratorio'].includes(escenario)) { /* 29/12: bajo techo no hay sol ni nubes delante de la pared */
    const sol = circulo(120, T.sol, -96); sol.position.set(W * 0.28, H * 0.3, -96); mk(0.06).add(sol);
    const nubes = mk(0.15);
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Group();
      [[0, 0, 60], [55, 12, 48], [-55, 8, 44], [20, 40, 46]].forEach(([x, y, rr]) => { const c = circulo(rr, '#FFFFFF', -94); c.position.set(x, y, -94); n.add(c); });
      n.position.set((r() - 0.5) * AW * 0.8, H * (0.12 + r() * 0.3), 0); n.scale.setScalar(0.7 + r() * 0.6); nubes.add(n);
    }
  }
  if (T.rejilla) { // vista "por dentro": rejilla de plano
    const rej = mk(0.05);
    for (let x = -AW / 2; x < AW / 2; x += 90) { const l = rect(2, H * 1.6, T.accent, -93); l.position.x = x; l.material.opacity = 0.12; rej.add(l); }
    for (let y = -H * 0.8; y < H * 0.8; y += 90) { const l = rect(AW, 2, T.accent, -93); l.position.y = y; l.material.opacity = 0.12; rej.add(l); }
  }

  const base = `motor2d/assets/fondos/${nombreTema}/${escenario}`;
  const lejos = mk(0.3);
  const artL = await capaArte(`${base}/lejos.png`, AW, AW * 0.5, -80);
  const limpio = escenario === 'limpio';
  const propio = !limpio && !artL && ESCENARIOS[escenario];
  const cerca = mk(0.55);
  if (limpio) { /* fondo limpio: solo cielo y suelo */ }
  else if (propio) propio({ lejos, cerca, W, H, piso, T, oscuro, AW, r });
  else if (artL) { artL.position.y = piso + AW * 0.25 - 40; lejos.add(artL); }
  else lejos.add(escenario === 'ciudad' ? ciudad(r, AW, piso + 60, T.lejos, -80) : cordillera(r, AW, piso + 120, 330, T.lejos, -80, 7));
  const artC = await capaArte(`${base}/cerca.png`, AW, AW * 0.5, -70);
  if (limpio || propio) { /* sin capa cercana */ } else if (artC) { artC.position.y = piso + AW * 0.25 - 60; cerca.add(artC); }
  else cerca.add(escenario === 'ciudad' ? ciudad(r, AW, piso, T.cerca, -70, true) : cordillera(r, AW, piso + 30, 170, T.cerca, -70, 5, true));

  const suelo = mk(0.8);
  const s1 = rect(AW, H, T.suelo, -60); s1.position.y = piso - H / 2; suelo.add(s1);
  const s2 = rect(AW, 18, T.suelo2, -59); s2.position.y = piso - 9; suelo.add(s2);
  const cubierto = ['interior', 'oficina', 'laboratorio'].includes(escenario);
  if (cubierto) for (let i = 0; i < 6; i++) { const l = rect(AW, 7, T.suelo2, -59); l.position.y = piso - 60 - i * i * 16; suelo.add(l); }
  else for (let i = 0; i < 14; i++) { const p = circulo(10 + r() * 22, T.suelo2, -59); p.scale.y = 0.35; p.position.set((r() - 0.5) * AW, piso - 60 - r() * H * 0.25, -59); suelo.add(p); }

  const frente = mk(1.25);
  if (!cubierto && escenario === 'campo') for (let i = 0; i < 7; i++) {
    const x = (r() - 0.5) * AW, y = piso - H * 0.16 - r() * 120;
    const mata = new THREE.Group();
    for (let k = -2; k <= 2; k++) mata.add(poligono([[k * 16 - 9, 0], [k * 16 + 9, 0], [k * 22, 60 + r() * 50]], T.suelo2, 60));
    mata.position.set(x, y, 0); frente.add(mata);
  }

  return {
    capas,
    update(t) { for (const e of estrellas) e.material.opacity = 0.55 + 0.45 * Math.sin(t * 2.2 + e.userData.f); },
  };
}

function ciudad(r, ancho, base, color, z, ventanas = false) {
  const g = new THREE.Group();
  let x = -ancho / 2;
  while (x < ancho / 2) {
    const w = 100 + r() * 130, h = 300 + r() * (ventanas ? 330 : 620);
    const b = rect(w, h, color, z); b.position.set(x + w / 2, base + h / 2, z); g.add(b);
    if (ventanas) for (let yy = base + 30; yy < base + h - 30; yy += 46) for (let xx = x + 16; xx < x + w - 22; xx += 34) {
      if (r() < 0.55) { const v = rect(14, 20, '#FFFFFF', z + 0.5); v.material.opacity = 0.35; v.position.set(xx + 7, yy, z + 0.5); g.add(v); }
    }
    x += w + 8;
  }
  return g;
}
