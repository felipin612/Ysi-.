// ¿Y SI...? · motor 2D · objetos protagonistas y efectos planos (grietas, romper en polígonos, destello,
// onda de choque, polvo, líneas de velocidad). Todo determinista: se calcula desde el tiempo, sin estado.
import * as THREE from 'three';
import { TINTA, rng, ease, prog, clamp, circulo, trazo, retrazar, poligono, malla, textura, texturaLienzo, rect, opacidad } from './dibujo.js';

// Recorta una polilínea a una fracción de su largo (grietas y flechas que "se dibujan").
export function cortar(pts, k) {
  if (k <= 0) return [];
  if (k >= 1) return pts;
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let resto = total * k; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (resto >= seg[i - 1]) { out.push(pts[i]); resto -= seg[i - 1]; continue; }
    const u = resto / seg[i - 1]; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]); break;
  }
  return out;
}

// Arte de la Luna: PNG de Blender (motor2d/assets/objetos/luna.png) o respaldo dibujado en un lienzo.
async function arteLuna() {
  const ruta = 'motor2d/assets/objetos/luna.png';
  if (window.ASSETS?.has(ruta)) { const tx = await textura('/' + ruta); if (tx) return tx; }
  return texturaLienzo(1024, 1024, (c, w) => {
    const R = w / 2; c.fillStyle = '#ECE6D6'; c.beginPath(); c.arc(R, R, R, 0, 7); c.fill();
    const r = rng('luna');
    for (let i = 0; i < 16; i++) { const a = r() * 7, d = r() * R * 0.8, rr = 28 + r() * 80; c.fillStyle = '#CFC6B2'; c.beginPath(); c.arc(R + Math.cos(a) * d, R + Math.sin(a) * d, rr, 0, 7); c.fill(); c.fillStyle = '#BDB39C'; c.beginPath(); c.arc(R + Math.cos(a) * d + rr * 0.18, R + Math.sin(a) * d + rr * 0.18, rr * 0.7, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(60,50,90,0.28)'; c.beginPath(); c.arc(R, R, R, -Math.PI / 2, Math.PI / 2); c.ellipse(R, R, R * 0.55, R, 0, Math.PI / 2, -Math.PI / 2, true); c.fill();
  });
}

export async function crearLuna({ r = 260, semilla = 'luna', piezas = 11 } = {}) {
  const g = new THREE.Group();
  const tx = await arteLuna(); tx.userData.compartida = true;
  const rnd = rng(semilla);
  const mapUV = (geo) => { const p = geo.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / (2 * r) + 0.5, p.getY(i) / (2 * r) + 0.5); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return geo; };
  const matTx = () => new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false });

  // Luna entera
  const entera = new THREE.Group();
  const borde = circulo(r + 9, TINTA, 0); const disco = new THREE.Mesh(mapUV(new THREE.CircleGeometry(r, 96)), matTx()); disco.position.z = 0.01;
  entera.add(borde, disco); g.add(entera);
  // Halo plano
  const halo = circulo(r * 1.35, '#FFF6D8', -0.5); halo.material.opacity = 0.16; g.add(halo);

  // Líneas de fractura (compartidas por las piezas vecinas): del centro al borde, en zigzag.
  const c0 = [(rnd() - 0.5) * r * 0.25, (rnd() - 0.5) * r * 0.25];
  const angs = Array.from({ length: piezas }, (_, i) => (i + 0.2 + rnd() * 0.6) / piezas * Math.PI * 2);
  const lineas = angs.map((a) => {
    const pts = [c0]; const n = 4;
    for (let k = 1; k < n; k++) { const d = r * k / n, j = (rnd() - 0.5) * r * 0.16; pts.push([Math.cos(a) * d - Math.sin(a) * j, Math.sin(a) * d + Math.cos(a) * j]); }
    pts.push([Math.cos(a) * r, Math.sin(a) * r]); return pts;
  });
  const grietas = lineas.map(() => { const m = trazo([[0, 0], [0, 1]], 8, TINTA, 0.2); m.visible = false; entera.add(m); return m; });
  const inicioGrieta = angs.map((_, i) => (i * 0.37) % 1 * 0.55);

  // Piezas
  const rotas = new THREE.Group(); rotas.visible = false; g.add(rotas);
  const piezasM = angs.map((a, i) => {
    const b = angs[(i + 1) % piezas] + (i + 1 === piezas ? Math.PI * 2 : 0);
    const arco = []; for (let k = 0; k <= 10; k++) { const u = a + (b - a) * k / 10; arco.push([Math.cos(u) * r, Math.sin(u) * r]); }
    const poly = [...lineas[i], ...arco.slice(1, -1), ...lineas[(i + 1) % piezas].slice().reverse()];
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    const local = poly.map(([x, y]) => [x - cx, y - cy]);
    const p = new THREE.Group();
    const geo = new THREE.ShapeGeometry(new THREE.Shape(local.map(([x, y]) => new THREE.Vector2(x, y))));
    const pp = geo.attributes.position, uv = []; for (let k = 0; k < pp.count; k++) uv.push((pp.getX(k) + cx) / (2 * r) + 0.5, (pp.getY(k) + cy) / (2 * r) + 0.5);
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const relleno = new THREE.Mesh(geo, matTx()); relleno.position.z = 0.01;
    p.add(trazo(local, 9, TINTA, 0, true), relleno);
    p.position.set(cx, cy, 0);
    const dir = Math.atan2(cy - c0[1], cx - c0[0]);
    p.userData = { cx, cy, dir, v: 520 + rnd() * 520, giro: (rnd() - 0.5) * 5 };
    rotas.add(p); return p;
  });
  // Rocas chicas que salen despedidas
  const rocas = Array.from({ length: 26 }, () => {
    const n = 5 + Math.floor(rnd() * 3), rr = 10 + rnd() * 22, pts = [];
    for (let k = 0; k < n; k++) { const u = k / n * Math.PI * 2; pts.push([Math.cos(u) * rr * (0.7 + rnd() * 0.5), Math.sin(u) * rr * (0.7 + rnd() * 0.5)]); }
    const m = new THREE.Group(); m.add(poligono(pts.map(([x, y]) => [x * 1.35, y * 1.35]), TINTA, 0.3), poligono(pts, '#D8CFBB', 0.31));
    m.userData = { dir: rnd() * Math.PI * 2, v: 300 + rnd() * 900, giro: (rnd() - 0.5) * 8 }; m.visible = false; rotas.add(m); return m;
  });

  return {
    g, r,
    // estado: { grietas: [desde, hasta] (segundos locales), estalla: segundo local, ausente: bool }
    update(t, est = {}) {
      g.visible = !est.ausente;
      halo.material.opacity = 0.16 + Math.sin(t * 1.4) * 0.04;
      const roto = est.estalla !== undefined && t >= est.estalla;
      entera.visible = !roto; rotas.visible = roto || !!est.rota;
      if (!roto && !est.rota) {
        const [d, h] = est.grietas || [1e9, 1e9];
        grietas.forEach((m, i) => {
          const k = est.grietasCompletas ? 1 : prog(t, d + inicioGrieta[i] * (h - d), (h - d) * 0.45);
          m.visible = k > 0; if (k > 0) retrazar(m, cortar(lineas[i], ease.out(k)), 8);
        });
        // temblor previo a romperse
        const tiembla = est.estalla !== undefined ? clamp(1 - (est.estalla - t) / 0.8) : 0;
        entera.position.set(Math.sin(t * 61) * 6 * tiembla, Math.cos(t * 53) * 6 * tiembla, 0);
      }
      if (rotas.visible) {
        const k = roto ? t - est.estalla : 0;
        piezasM.forEach((p) => { const u = p.userData, d = u.v * k * (1 - Math.min(0.5, k * 0.08)) + 40 * ease.out(clamp(k * 6)); p.position.set(u.cx + Math.cos(u.dir) * d, u.cy + Math.sin(u.dir) * d, 0); p.rotation.z = u.giro * k; });
        rocas.forEach((m) => { const u = m.userData; m.visible = roto; const d = u.v * k; m.position.set(c0[0] + Math.cos(u.dir) * d, c0[1] + Math.sin(u.dir) * d, 0.3); m.rotation.z = u.giro * k; });
        halo.visible = !roto;
      } else halo.visible = true;
    },
  };
}

// Efectos de pantalla. Devuelven un objeto con update(t) y viven en la capa de efectos (z alto).
export function crearEfectos(lista = [], { W, H, T }) {
  const g = new THREE.Group();
  const fx = lista.map((e) => {
    if (e.tipo === 'destello') { const m = rect(W * 2, H * 2, '#FFFFFF', 90); m.material.opacity = 0; g.add(m); return (t) => { m.material.opacity = 0.95 * Math.max(0, 1 - Math.max(0, t - e.en) / (e.dur || 0.35)) * (t >= e.en ? 1 : 0); }; }
    if (e.tipo === 'onda') {
      const m = trazo([[0, 0], [0, 1]], 18, e.color || '#FFFFFF', 85); g.add(m);
      return (t) => { const k = (t - e.en) / (e.dur || 0.9); m.visible = k > 0 && k < 1; if (!m.visible) return; const R = 60 + ease.out(k) * (e.radio || 900); retrazar(m, Array.from({ length: 73 }, (_, i) => [e.x + Math.cos(i / 72 * Math.PI * 2) * R, e.y + Math.sin(i / 72 * Math.PI * 2) * R]), 26 * (1 - k) + 2); m.material.opacity = 1 - k; };
    }
    if (e.tipo === 'polvo') {
      const r = rng('polvo' + e.en); const bolas = Array.from({ length: 14 }, () => { const c = circulo(30 + r() * 50, e.color || '#F3E9D2', 80); c.userData = { a: r() * Math.PI * 2, v: 120 + r() * 260 }; g.add(c); return c; });
      return (t) => { const k = (t - e.en) / (e.dur || 1.6); bolas.forEach((c) => { c.visible = k > 0 && k < 1; if (!c.visible) return; const d = c.userData.v * (t - e.en); c.position.set(e.x + Math.cos(c.userData.a) * d, e.y + Math.sin(c.userData.a) * d, 80); c.scale.setScalar(0.6 + k * 1.2); c.material.opacity = 0.7 * (1 - k); }); };
    }
    if (e.tipo === 'velocidad') {
      const r = rng('vel' + e.en); const ls = Array.from({ length: 22 }, () => { const m = rect(1, 6, '#FFFFFF', 84); m.userData = { a: r() * Math.PI * 2, d: 0.55 + r() * 0.5, f: r() }; g.add(m); return m; });
      return (t) => { const on = t >= e.en && t <= e.en + (e.dur || 0.6); ls.forEach((m) => { m.visible = on; if (!on) return; const u = m.userData, k = ((t - e.en) * 3 + u.f) % 1, d = (u.d + k * 0.4) * Math.max(W, H) * 0.6; m.position.set(Math.cos(u.a) * d, Math.sin(u.a) * d, 84); m.rotation.z = u.a; m.scale.set(180 * (1 - k), 6, 1); m.material.opacity = 0.75; }); };
    }
    return () => {};
  });
  return { g, update: (t) => fx.forEach((f) => f(t)) };
}
