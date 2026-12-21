// ¿Y SI...? · motor 2D · escena ortográfica, capas con paralaje, cámara viva y renderAt(t) determinista.
// Uso desde Node (render.mjs): await cargar(storyboard, assets) → duración; await renderAt(t) por cuadro.
import * as THREE from 'three';
import { THEMES } from '/render/src/themes.js'; // paleta única del canal (no se duplican colores)
import { ease, prog, pulso, liberar, mix } from './dibujo.js';
import { crearFondo, PISO } from './fondo.js';
import { Personaje, resolverPose } from './personaje.js';
import { crearLuna, crearEfectos } from './efectos.js';
import { crearTextos } from './textos.js';

THREE.ColorManagement.enabled = false; // colores planos exactos (#hex = píxel)

let W, H, renderer, scene, camara, textos, sb, linea = [], actual = -1, esc = null, ultimaPose = 'neutral';
const OBJETOS = { luna: crearLuna };

const norm = (w) => String(w).toLowerCase().replace(/[*¿?¡!.,;:"'()«»]/g, '');

// Tiempos de cada palabra: los reales (Whisper/ElevenLabs) o, sin voz, repartidos por letras.
function palabrasDe(s, dur, lead) {
  if (Array.isArray(s.palabras) && s.palabras.length) return s.palabras;
  const ws = String(s.narracion || '').split(/\s+/).filter(Boolean);
  const total = ws.reduce((a, w) => a + w.length + 1, 0) || 1, disp = Math.max(0.5, dur - lead - 0.25);
  let acc = 0;
  return ws.map((w) => { const t0 = acc / total * disp; acc += w.length + 1; return { w: w.replace(/\*/g, ''), t0, t1: acc / total * disp - 0.04 }; });
}
function clavesDe(s, palabras) {
  const toks = String(s.narracion || '').split(/\s+/).filter(Boolean);
  const set = new Set(); let j = 0;
  toks.forEach((tk) => {
    const n = norm(tk); let k = j;
    while (k < palabras.length && norm(palabras[k].w) !== n) k++;
    if (k < palabras.length) { if (tk.includes('*')) set.add(k); j = k + 1; }
  });
  return set;
}

window.cargar = async (storyboard, assets = []) => {
  sb = storyboard; window.ASSETS = new Set(assets);
  [W, H] = sb.formato === '16:9' ? [1920, 1080] : [1080, 1920];
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  document.getElementById('lienzo').appendChild(renderer.domElement);
  scene = new THREE.Scene();
  camara = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000); camara.position.z = 500;
  const capa = document.getElementById('capa'); capa.style.width = W + 'px'; capa.style.height = H + 'px';
  if (sb.estilo_visual === 'cine') capa.classList.add('cine');
  textos = crearTextos(capa, W, H);
  const lead = sb.respiro ?? 0.15;
  let t0 = 0;
  linea = sb.escenas.map((s, i) => { const dur = Math.max(0.5, s.dur || 4); const pal = palabrasDe(s, dur, lead); const e = { s, i, t0, dur, lead, palabras: pal, claves: clavesDe(s, pal) }; t0 += dur; return e; });
  window.DURACION = t0;
  return { duracion: t0, W, H };
};

async function construir(e) {
  const { s, i } = e;
  const T = THEMES[s.tema || sb.tema] || THEMES.flat;
  const nombreTema = T.nombre || 'flat';
  const raiz = new THREE.Group(); scene.add(raiz);
  const fondo = await crearFondo({ W, H, tema: T, escenario: s.escenario || sb.escenario || T.escenario, semilla: (sb.id || 'ysi') + i, nombreTema });
  const capas = [...fondo.capas];
  const mundo = new THREE.Group(); capas.push({ g: mundo, p: 1 });
  capas.forEach((c) => raiz.add(c.g));
  const piso = PISO(H);

  let obj = null;
  if (s.objeto && OBJETOS[s.objeto.tipo]) {
    obj = await OBJETOS[s.objeto.tipo]({ r: s.objeto.r || 260, semilla: (sb.id || 'ysi') + s.objeto.tipo });
    obj.g.position.set(s.objeto.x ?? 0, s.objeto.y ?? H * 0.18, -40);
    mundo.add(obj.g);
  }
  let pj = null;
  if (s.personaje !== false) {
    pj = new Personaje({ semilla: sb.semilla_personaje ?? sb.id ?? 'ysi', escala: (s.personaje_escala ?? 1.2) * (W / 1080), peinado: sb.peinado, anteojos: sb.anteojos, tono: sb.tono });
    const x = s.personaje_x ?? (i % 2 ? -1 : 1) * W * 0.14;
    pj.g.position.set(x, 0, 20); pj.baseY = piso + 6;
    pj.programar({ pose: s.pose || 'neutral', poses: s.poses || [], palabras: e.palabras.map((p) => ({ ...p, t0: p.t0 + e.lead, t1: p.t1 + e.lead })), saltos: s.saltos || [], previa: ultimaPose });
    mundo.add(pj.g);
  }
  const efectos = crearEfectos(s.efectos || [], { W, H, T }); mundo.add(efectos.g);
  textos.escena(s, T, e.palabras, e.claves);
  const ultima = (s.poses && s.poses.length) ? s.poses[s.poses.length - 1].pose : s.pose;
  ultimaPose = resolverPose(ultima || 'neutral');
  return { raiz, capas, fondo, obj, pj, efectos, T };
}

const ENCUADRES = [{ z: 1, x: 0, y: 0 }, { z: 1.1, x: -36, y: 30 }, { z: 1.05, x: 40, y: -20 }, { z: 1.14, x: 10, y: 50 }];

function camaraViva(e, tl) {
  const s = e.s, k = tl / e.dur;
  const a = s.camara || ENCUADRES[e.i % ENCUADRES.length];
  const b = s.camara?.hacia || { z: a.z * 1.035, x: a.x + 12, y: a.y };
  const u = s.camara?.hacia ? ease.inOut(k) : k;
  const c = { z: mix(a.z, b.z ?? a.z, u), x: mix(a.x || 0, b.x ?? a.x ?? 0, u), y: mix(a.y || 0, b.y ?? a.y ?? 0, u), rot: 0, sx: 0, sy: 0 };
  // Golpe de zoom en cada palabra clave (*asteriscos*) y sacudidas.
  for (const idx of e.claves) c.z += 0.07 * pulso(tl, e.palabras[idx].t0 + e.lead);
  for (const f of (s.efectos || []).filter((x) => x.tipo === 'sacudida')) {
    const q = tl - f.en, dur = f.dur || 0.5;
    if (q >= 0 && q <= dur) { const amp = (f.fuerza || 18) * (1 - q / dur); c.sx += Math.sin(q * 71) * amp; c.sy += Math.cos(q * 59) * amp; c.rot += Math.sin(q * 43) * amp * 0.0012; }
  }
  return c;
}

window.renderAt = async (t) => {
  let idx = linea.findIndex((e) => t >= e.t0 && t < e.t0 + e.dur);
  if (idx < 0) idx = linea.length - 1;
  const e = linea[idx];
  if (idx !== actual) {
    if (esc) { scene.remove(esc.raiz); liberar(esc.raiz); }
    if (idx !== actual + 1) ultimaPose = 'neutral';
    esc = await construir(e); actual = idx;
  }
  const tl = t - e.t0;
  const c = camaraViva(e, tl);
  for (const { g, p } of esc.capas) {
    const zp = 1 + (c.z - 1) * p;
    g.scale.set(zp, zp, 1); g.rotation.z = c.rot * p;
    g.position.set((-c.x * zp + c.sx) * p, (-c.y * zp + c.sy) * p, 0);
  }
  esc.fondo.update(t);
  if (esc.obj) esc.obj.update(tl, e.s.objeto);
  if (esc.pj) esc.pj.update(tl);
  esc.efectos.update(tl);
  textos.update(tl, tl - e.lead);
  renderer.render(scene, camara);
  return idx;
};

window.MOTOR_LISTO = true;
