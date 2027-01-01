// ¿Y SI...? · motor 2D · escena ortográfica, capas con paralaje, cámara viva y renderAt(t) determinista.
// Uso desde Node (render.mjs): await cargar(storyboard, assets) → duración; await renderAt(t) por cuadro.
import * as THREE from 'three';
import { THEMES } from '/render/src/themes.js'; // paleta única del canal (no se duplican colores)
import { ease, prog, pulso, liberar, mix } from './dibujo.js';
import { crearFondo, PISO } from './fondo.js';
import { PersonajeBloques, crearPueblo, crearHuss } from './estilos/roblox.js';
import { crearMundo3D } from './estilos/bloques3d.js';
import { Personaje, resolverPose } from './personaje.js';
import { crearLuna, crearEfectos } from './efectos.js';
import { crearTextos } from './textos.js';
import { cargarIconos, crearIcono, hayIcono } from './iconos.js';
import { crearAnimado, hayAnimado } from './animados.js';

THREE.ColorManagement.enabled = false; // colores planos exactos (#hex = píxel)

let W, H, U = 1, renderer, scene, camara, textos, sb, linea = [], actual = -1, esc = null, ultimaPose = 'neutral', mundo3D = null;
const OBJETOS = { luna: crearLuna };
// Tipos de escena del SCHEMA que el motor sabe dibujar. Si un storyboard trae otro, render.mjs corta y produce.py usa Remotion.
const TIPOS = new Set(['gancho', 'titulo', 'pregunta', 'texto', 'personaje', 'escenario', 'numero', 'comparacion', 'planeta', 'cierre', 'lista', 'barras', undefined]);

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
  const faltan = [...new Set(storyboard.escenas.filter((x) => !TIPOS.has(x.tipo)).map((x) => x.tipo))];
  if (faltan.length) throw new Error('motor2d todavía no dibuja: ' + faltan.join(', '));
  // Más filas que esto taparían al personaje: se corta y produce.py usa Remotion (nunca se omite un dato en silencio).
  const largas = storyboard.escenas.filter((x) => (x.tipo === 'lista' && (x.items || []).length > 4) || (x.tipo === 'barras' && (x.datos || []).length > 3));
  if (largas.length) throw new Error('motor2d: lista admite hasta 4 ítems y barras hasta 3 datos');
  await cargarIconos();
  sb = storyboard; window.ASSETS = new Set(assets);
  [W, H] = sb.formato === '16:9' ? [1920, 1080] : [1080, 1920];
  U = W > H ? 0.72 : W / 1080; // 01/01 (C008): en 16:9 la escala sale del alto, no del ancho; si no, el personaje y los textos no entran
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  document.getElementById('lienzo').appendChild(renderer.domElement);
  scene = new THREE.Scene();
  camara = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000); camara.position.z = 500;
  const capa = document.getElementById('capa'); capa.style.width = W + 'px'; capa.style.height = H + 'px';
  if (sb.estilo_visual === 'cine' || sb.estilo_visual === 'roblox' || sb.estilo_visual === 'bloques3d') capa.classList.add('cine');
  textos = crearTextos(capa, W, H);
  if (sb.estilo_visual === 'bloques3d') { await document.fonts.load('80px Anton'); mundo3D = crearMundo3D({ W, H, sb, renderer }); } // C006: 3D real, solo este estilo
  const lead = sb.respiro ?? 0.15;
  let t0 = 0;
  linea = sb.escenas.map((s, i) => { const dur = Math.max(0.5, s.dur || 4); const pal = palabrasDe(s, dur, lead); const e = { s, i, t0, dur, lead, palabras: pal, claves: clavesDe(s, pal) }; t0 += dur; return e; });
  window.DURACION = t0;
  return { duracion: t0, W, H };
};

// Fondo limpio por defecto (Felipe 22/12: "no lo llenes de cosas atrás del personaje, de vez en cuando mete algo"):
// solo cielo y suelo; el escenario con objetos aparece cada 4.ª escena o si la escena lo pide con "escenario_marca": true.
function escenarioDe(s, i, T) {
  const real = s.escenario || sb.escenario || T.escenario;
  if (sb.fondo_cargado === true || s.escenario_marca || i % 4 === 0 || s.objeto) return real;
  return 'limpio';
}

async function construir(e) {
  const { s, i } = e;
  const T = THEMES[s.tema || sb.tema] || THEMES.flat;
  const nombreTema = T.nombre || 'flat';
  const raiz = new THREE.Group(); scene.add(raiz);
  const bloques = sb.estilo_visual === 'roblox'; // C005: pueblo de bloques propio
  const fondo = bloques ? crearPueblo({ W, H, semilla: sb.id || 'ysi', noche: s.escenario === 'pueblo_noche' }) : await crearFondo({ W, H, tema: T, escenario: escenarioDe(s, i, T), semilla: (sb.id || 'ysi') + i, nombreTema });
  const capas = [...fondo.capas];
  const mundo = new THREE.Group(); capas.push({ g: mundo, p: 1 });
  capas.forEach((c) => raiz.add(c.g));
  const piso = PISO(H);

  let obj = null;
  if (s.objeto && OBJETOS[s.objeto.tipo]) { // objeto protagonista animado
    obj = await OBJETOS[s.objeto.tipo]({ r: s.objeto.r || 260, semilla: (sb.id || 'ysi') + s.objeto.tipo });
    obj.g.position.set(s.objeto.x ?? 0, s.objeto.y ?? H * 0.18, -40);
    mundo.add(obj.g);
  }
  let pj = null;
  if (s.personaje !== false) {
    pj = new (bloques ? PersonajeBloques : Personaje)({ semilla: sb.semilla_personaje ?? sb.id ?? 'ysi', ...(bloques ? s.vecino || sb.protagonista || {} : {}), escala: (s.personaje_escala ?? (['lista', 'barras'].includes(s.tipo) ? ((s.items || []).length > 3 ? 1.08 : 1.2) : s.texto || s.lineas || ['comparacion', 'numero'].includes(s.tipo) ? 1.45 : 1.85)) * U, peinado: sb.peinado, anteojos: sb.anteojos, tono: sb.tono });
    const x = s.personaje_x ?? (bloques && s.huss && !(s.iconos || []).length ? 0 : (i % 2 ? 1 : -1) * W * (bloques ? 0.13 : W > H ? 0.2 : 0.17));
    pj.g.position.set(x, 0, 20); pj.baseY = piso + 6;
    pj.programar({ pose: s.pose || 'neutral', poses: s.poses || [], palabras: e.palabras.map((p) => ({ ...p, t0: p.t0 + e.lead, t1: p.t1 + e.lead })), saltos: s.saltos || [], previa: ultimaPose });
    mundo.add(pj.g);
  }
  // Dibujos: stickers (en el cuadro que fijó ritmo.py) + iconos/objeto. Sin personaje, el primero es el protagonista, enorme.
  const lista = [], vistos = new Set();
  const suma = (n, en, anim, grande) => { if (n && hayIcono(n) && !vistos.has(n)) { vistos.add(n); lista.push({ n, en, anim, grande }); } };
  for (const k of s.stickers || []) suma(k.n || k, k.a != null ? k.a / 30 : k.t ?? 0.3, k.anim, k.grande);
  if (typeof s.objeto === 'string') suma(s.objeto, 0.15);
  suma(s.objeto_grande, 0.1);
  if (s.tipo === 'comparacion') { suma(s.a?.icono, 0.25); suma(s.b?.icono, 0.6); }
  (s.iconos || []).forEach((n, k) => suma(n, 0.2 + k * 0.35));
  const dibujos = [], lado = pj ? -Math.sign(pj.g.position.x || 1) : 0, u = U, ancho = W > H;
  const anims = ['pop', 'cae', 'gira', 'desliza', 'sello'];
  const conAnimado = s.dibujo && hayAnimado(s.dibujo.tipo); // el dibujo animado ES el dibujito de la escena: sin sticker repetido detrás (visto en S052 v1)
  const maxDib = s.dibujos_max ?? (ancho ? (conAnimado ? 1 : 2) : conAnimado ? 0 : sb.dibujos_max ?? 1);
  for (let k = 0; k < Math.min(lista.length, maxDib); k++) {
    const q = lista[k], anim = q.anim || anims[(i + k) % anims.length];
    if (ancho && pj) { // 16:9: el protagonista grande al lado del personaje y el segundo dibujo, más chico, hacia el borde
      const chico = k > 0 || conAnimado, tam = chico ? 190 : q.grande ? 430 : 370;
      dibujos.push(await crearIcono({ ...q, anim, x: lado * W * (chico ? 0.355 : 0.2), y: piso + (chico ? 210 : 75 + tam / 2), tam, z: 30 + k, fase: k * 2 }));
    } else if (!pj && k === 0) {
      dibujos.push(await crearIcono({ ...q, en: Math.min(q.en, 0.3), anim: 'pop', x: 0, y: piso + 430 * u, tam: 640 * u, z: 32, flota: 1.3 }));
      for (let c = 0; c < 4; c++) dibujos.push(await crearIcono({ n: q.n, en: Math.min(q.en, 0.3) + 0.35 + c * 0.22, x: [-0.36, 0.36, -0.33, 0.35][c] * W, y: piso + [640, 700, 170, 210][c] * u, tam: [190, 160, 210, 180][c] * u, z: 31, fase: c * 1.7, flota: 2 }));
    } else dibujos.push(await crearIcono({ ...q, anim, x: lado * W * (k % 2 ? 0.29 : 0.23), y: piso + (s.texto || s.lineas ? [330, 640, 150] : [430, 860, 190])[k] * u, tam: (s.texto || s.lineas ? [350, 240, 200] : [430, 330, 240])[k] * u, z: 30 + k, fase: k * 2 }));
  }
  // Dibujo animado de lo que se menciona (diafragma, corazón…): ocupa el lugar del dibujito, al lado del personaje.
  if (conAnimado) {
    const a = crearAnimado(s.dibujo.tipo, { x: s.dibujo.x ?? (pj ? -Math.sign(pj.g.position.x || 1) * W * (ancho ? 0.2 : 0.22) : 0), y: s.dibujo.y ?? piso + (ancho ? 305 : 430 * u), tam: s.dibujo.tam ?? 1, en: s.dibujo.en ?? 0.3, u: ancho ? 1 : u });
    dibujos.push(a);
  }
  if (pj && s.pose === 'camina') pj.camina = dibujos.length ? [pj.g.position.x * 1.25, pj.g.position.x * 0.75] : [pj.g.position.x, -pj.g.position.x]; // con dibujos al lado no los cruza
  dibujos.forEach((d) => mundo.add(d.g));
  const efectos = crearEfectos(s.efectos || [], { W, H, T }); mundo.add(efectos.g);
  if (bloques && s.huss && pj) { const hu = crearHuss(s.huss, pj); mundo.add(hu.g); dibujos.push(hu); }
  textos.escena(s, T, e.palabras, e.claves);
  const ultima = (s.poses && s.poses.length) ? s.poses[s.poses.length - 1].pose : s.pose;
  ultimaPose = resolverPose(ultima || 'neutral');
  return { raiz, capas, fondo, obj, pj, efectos, dibujos, T };
}

const ENCUADRES = [{ z: 1, x: 0, y: 0 }, { z: 1.1, x: -36, y: 30 }, { z: 1.05, x: 40, y: -20 }, { z: 1.14, x: 10, y: 50 }];

function camaraViva(e, tl) {
  const s = e.s, k = tl / e.dur;
  const a = s.camara || ENCUADRES[e.i % ENCUADRES.length];
  const b = s.camara?.hacia || { z: a.z * 1.035, x: a.x + 12, y: a.y };
  const u = s.camara?.hacia ? ease.inOut(k) : k;
  const c = { z: mix(a.z, b.z ?? a.z, u), x: mix(a.x || 0, b.x ?? a.x ?? 0, u), y: mix(a.y || 0, b.y ?? a.y ?? 0, u), rot: 0, sx: 0, sy: 0 };
  // Acentos de ritmo.py (misma fuente de tiempos que los SFX): impacto del gancho y cambios de encuadre.
  const ac = s.acentos || []; let ne = 0, te = 0;
  for (const q of ac) if (q.tipo === 'encuadre' && tl >= q.f / 30) { ne++; te = q.f / 30; }
  if (ne && !s.camara) { const v = [{ z: 1.1, x: 34, y: -26 }, { z: 1.03, x: -30, y: 14 }, { z: 1.13, x: 0, y: 30 }][(ne - 1 + e.i) % 3], kk = ease.out(prog(tl, te, 0.22)); c.z = mix(c.z, v.z, kk); c.x = mix(c.x, v.x, kk); c.y = mix(c.y, v.y, kk); }
  if (ac.some((q) => q.tipo === 'impacto')) { const q = prog(tl, 0, 0.4); c.z += 0.2 * (1 - ease.out(q)); if (q < 1) { c.sx += Math.sin(tl * 90) * 14 * (1 - q); c.sy += Math.cos(tl * 77) * 12 * (1 - q); } }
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
  if (mundo3D) {
    if (idx !== actual) { textos.escena(e.s, THEMES[e.s.tema || sb.tema] || THEMES.flat, e.palabras, e.claves); actual = idx; }
    mundo3D.render(e, t - e.t0, t); textos.update(t - e.t0, t - e.t0 - e.lead);
    return idx;
  }
  if (idx !== actual) {
    if (esc) { scene.remove(esc.raiz); liberar(esc.raiz); }
    if (idx !== actual + 1) ultimaPose = 'neutral';
    esc = await construir(e); actual = idx;
  }
  const tl = t - e.t0;
  const c = camaraViva(e, tl);
  if (H > W) c.y = Math.min(c.y, 0) - 0.235 * H * (c.z - 1) / c.z; // vertical: el piso queda fijo, los pies nunca tapan los subtítulos
  for (const { g, p } of esc.capas) {
    const zp = 1 + (c.z - 1) * p;
    g.scale.set(zp, zp, 1); g.rotation.z = c.rot * p;
    g.position.set((-c.x * zp + c.sx) * p, (-c.y * zp + c.sy) * p, 0);
  }
  esc.fondo.update(t);
  if (esc.obj) esc.obj.update(tl, e.s.objeto);
  if (esc.pj) { esc.pj.update(tl); if (esc.pj.camina) esc.pj.g.position.x = mix(...esc.pj.camina, tl / e.dur); }
  esc.dibujos.forEach((d) => d.update(tl));
  esc.efectos.update(tl);
  textos.update(tl, tl - e.lead);
  renderer.render(scene, camara);
  return idx;
};

window.MOTOR_LISTO = true;
