import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {SCENES, ESCENARIO_DEF} from './Scenes.jsx';
import {Fondo} from './Fondos.jsx';
import {THEMES, FONT} from './themes.js';
import {CapaStickers} from './Ilustraciones.jsx';
import {iconoBase} from './Iconos.jsx';

// Estilo de las ilustraciones según el tema del video (coherencia visual, orden de Felipe 07/12): se puede fijar con sb.estilo_ilustraciones.
const ESTILO_ILU = {flat: 'sticker', stickman: 'doodle', noche: 'brillo', neon: 'brillo', rayosx: 'brillo', archivo: 'doodle', ocaso: 'brillo'};

const FPS = 30;
export const sceneFrames = (s) => Math.max(15, Math.round((s.dur || 4) * FPS));

// Subtítulos tipo karaoke: grupos de hasta 4 palabras y la palabra que suena resaltada.
// Con 'palabras' (tiempos reales medidos por Whisper) la sincronía es exacta; sin ellos se reparte por letras.
const grupos = (s, frames, maxw = 4) => {
  let ws = (s.palabras || []).map((p) => ({w: p.w, a: Math.round(p.t0 * FPS), b: Math.round(p.t1 * FPS)}));
  if (!ws.length) {
    const words = String(s.narracion || '').replace(/\*/g, '').split(/\s+/).filter(Boolean);
    const total = words.reduce((a, w) => a + w.length + 1, 0) || 1;
    let acc = 0;
    ws = words.map((w) => { const a = Math.round((acc / total) * frames); acc += w.length + 1; return {w, a, b: Math.round((acc / total) * frames)}; });
  }
  const out = [];
  let cur = [];
  ws.forEach((w, i) => {
    cur.push(w);
    if (cur.length >= maxw || /[.,;:?!]$/.test(w.w) || i === ws.length - 1) { out.push(cur); cur = []; }
  });
  return out.map((g, i) => ({words: g, from: g[0].a, to: i < out.length - 1 ? out[i + 1][0].a : g[g.length - 1].b + 12}));
};

// ---- Edición dinámica (orden de Felipe 12/12 20:56 ART) ----
// Los tiempos de cámara y SFX salen de s.acentos (pipeline/ritmo.py). Sin acentos (piezas viejas o "ritmo": false)
// todo vuelve al comportamiento anterior.
const norm = (w) => String(w || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const clavesDe = (s) => {
  const k = new Set();
  (String([s.narracion, s.texto, ...(s.lineas || [])].filter(Boolean).join(' ')).match(/\*([^*]+)\*/g) || []).forEach((g) => g.replace(/\*/g, '').split(/\s+/).forEach((w) => norm(w) && k.add(norm(w))));
  (s.acentos || []).forEach((a) => a.tipo === 'golpe' && a.w && k.add(norm(a.w)));
  return k;
};

// Subtítulos dinámicos: las palabras APARECEN cuando se dicen (pop de escala), la que suena se ilumina, y las
// palabras clave salen en un "resaltador" de color que se pinta de izquierda a derecha, más grandes e inclinadas,
// con 3 rayitas de énfasis dibujadas a mano. Shorts: 3 palabras por pantalla; largos: 4.
const Captions = ({s, t, frames, lead}) => {
  const f = useCurrentFrame() - lead;
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const vertical = height > width;
  const dinamico = !!s.acentos;
  const speech = Math.max(1, frames - lead - Math.round((s.pausa ?? 0.35) * FPS));
  const gs = grupos(s, speech, dinamico && vertical ? 3 : 4);
  const gi = gs.findIndex((c) => f >= c.from && f < c.to);
  if (gi < 0) return null;
  const g = gs[gi];
  const keys = dinamico ? clavesDe(s) : new Set();
  const pop = interpolate(f - g.from, [0, 4], [0.85, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  const tilt = dinamico ? (gi % 2 ? 1.5 : -1.5) : 0;
  const fs = (vertical ? (dinamico ? 76 : 70) : 54) * u;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (vertical ? 300 : 60) * u}}>
      <div style={{transform: `scale(${pop}) rotate(${tilt}deg)`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', maxWidth: '88%',
        fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.2, textTransform: 'uppercase'}}>
        {g.words.map((w, i) => {
          const on = f >= w.a && f < Math.max(w.b, w.a + 3);
          const txt = w.w.replace(/[*]/g, '');
          if (!dinamico) {
            return <span key={i} style={{color: on ? t.accent : '#FFFFFF', WebkitTextStroke: `${8 * u}px ${t.ink}`, paintOrder: 'stroke fill',
              transform: on ? `scale(1.08) translateY(${-4 * u}px)` : undefined, display: 'inline-block', margin: `0 ${13 * u}px`}}>{txt}</span>;
          }
          const lf = f - w.a + 2;                     // aparece 2 cuadros antes de que suene
          const vis = lf >= 0;
          const ent = vis ? interpolate(lf, [0, 4], [0.55, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.2))}) : 0.55;
          const clave = keys.has(norm(w.w));
          if (clave) {
            const pinta = interpolate(lf, [0, 6], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
            const raya = interpolate(lf, [3, 9], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <span key={i} style={{position: 'relative', display: 'inline-block', margin: `${4 * u}px ${26 * u}px`, opacity: vis ? 1 : 0,
                fontSize: '1.18em', transform: `scale(${ent}) rotate(-3deg)`, color: t.ink}}>
                <span style={{position: 'absolute', left: -12 * u, right: -12 * u, top: 2 * u, bottom: 0, background: t.accent,
                  borderRadius: 10 * u, transform: 'skewX(-8deg)', clipPath: `inset(0 ${100 - pinta}% 0 0)`, boxShadow: `0 ${7 * u}px 0 ${t.ink}`}} />
                <span style={{position: 'relative'}}>{txt}</span>
                <svg width={46 * u} height={46 * u} viewBox="0 0 40 40" style={{position: 'absolute', right: -40 * u, top: -34 * u, overflow: 'visible'}}>
                  {['M8 30 L2 16', 'M18 26 L18 8', 'M28 30 L36 18'].map((dd, k) => (
                    <path key={k} d={dd} stroke={t.accent} strokeWidth={5} strokeLinecap="round" fill="none" pathLength={1}
                      strokeDasharray={1} strokeDashoffset={raya} />
                  ))}
                </svg>
              </span>
            );
          }
          return <span key={i} style={{color: on ? t.accent : '#FFFFFF', WebkitTextStroke: `${8 * u}px ${t.ink}`, paintOrder: 'stroke fill', opacity: vis ? 1 : 0,
            transform: `scale(${ent * (on ? 1.06 : 1)}) translateY(${(on ? -5 : 0) * u}px)`, display: 'inline-block', margin: `0 ${18 * u}px`}}>{txt}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---- Estilo "cine" (orden de Felipe 14/12 21:16 ART: tomar el estilo de @proyecto_atom, estudiado cuadro por cuadro
// en research/r014_estilo_atom.md). Versión PROPIA de sus recursos de estilo, sin copiar personajes, escenas ni textos:
// subtítulos chicos en minúscula normal, que se ARMAN palabra por palabra (las dichas quedan,
// la que suena brilla) y la palabra clave en un recuadro fino; el dibujo ocupa toda la pantalla debajo.
const CaptionsCine = ({s, t, frames, lead}) => {
  const f = useCurrentFrame() - lead;
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const vertical = height > width;
  const speech = Math.max(1, frames - lead - Math.round((s.pausa ?? 0.35) * FPS));
  const gs = grupos(s, speech, vertical ? 6 : 8);
  const gi = gs.findIndex((c) => f >= c.from && f < c.to);
  if (gi < 0) return null;
  const g = gs[gi];
  const keys = clavesDe(s);
  return (
    // Abajo del centro (no arriba como la referencia): arriba nuestras escenas tienen títulos y tarjetas y se pisarían.
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (vertical ? 330 : 70) * u}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '78%', fontFamily: FONT, fontWeight: 700,
        fontSize: (vertical ? 50 : 40) * u, lineHeight: 1.3, color: '#FFFFFF', textShadow: `0 ${2 * u}px ${10 * u}px rgba(0,0,0,0.75)`}}>
        {g.words.map((w, i) => {
          const lf = f - w.a + 1;
          if (lf < 0) return null;                       // la frase se arma: cada palabra aparece cuando se dice
          const on = f >= w.a && f < Math.max(w.b, w.a + 3);
          const txt = w.w.replace(/[*]/g, '');
          const ent = interpolate(lf, [0, 4], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
          const clave = keys.has(norm(w.w));
          return (
            <span key={i} style={{display: 'inline-block', margin: `${3 * u}px ${8 * u}px`, opacity: (on || clave ? 1 : 0.82) * ent,
              transform: `translateY(${(1 - ent) * 10 * u}px)`, position: 'relative', fontWeight: clave ? 800 : 700}}>
              {clave && <span style={{position: 'absolute', left: -7 * u, right: -7 * u, top: 1 * u, bottom: -1 * u, borderRadius: 6 * u,
                border: `${2.5 * u}px solid ${t.accent}`, background: 'rgba(255,255,255,0.10)', opacity: ent}} />}
              <span style={{position: 'relative'}}>{txt}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Gradación "cine": viñeta, sombra arriba (lectura de los subtítulos) y un halo de luz suave.
const GradoCine = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.30) 100%)'}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 70% 30%, ${t.sol}33 0%, rgba(0,0,0,0) 40%)`, mixBlendMode: 'screen'}} />
  </AbsoluteFill>
);

// Rejilla de plano (tema rayosx): escenas "por dentro" sobre fondo azul de plano con líneas finas.
const Rejilla = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.35,
    backgroundImage: `linear-gradient(${t.a2}66 3px, transparent 3px), linear-gradient(90deg, ${t.a2}66 3px, transparent 3px)`,
    backgroundSize: '90px 90px'}} />
);

// Papel de archivo (tema archivo): textura cálida para los momentos históricos.
const Papel = () => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply',
    background: 'radial-gradient(ellipse at 50% 50%, rgba(255,240,210,0) 40%, rgba(120,80,40,0.35) 100%), repeating-linear-gradient(17deg, rgba(110,80,50,0.05) 0 3px, rgba(0,0,0,0) 3px 9px)'}} />
);

// Cámara viva: encuadres que cambian (zoom/desplazamiento) en los acentos "encuadre", golpe de zoom con sacudida
// corta en cada palabra clave ("golpe") e impacto de entrada en el gancho. Tope de zoom 1,14 (más se ve amateur y corta lo de arriba).
// Encuadres con desplazamiento hacia abajo (y > 0) y origen alto: lo de arriba (etiquetas, títulos) no se corta.
const ENCUADRES = [{z: 1, x: 0, y: 0}, {z: 1.07, x: -1.2, y: 0.6}, {z: 1.03, x: 1.2, y: 0.4}, {z: 1.08, x: 1.0, y: 0.8}, {z: 1.04, x: -1.0, y: 0.3}];
const camara = (f, s, i, d) => {
  const ac = s.acentos || [];
  let z = interpolate(f, [0, d], [1, 1.04]);
  let x = 0, y = 0, rot = 0, flash = 0;
  // encuadres: transición rápida (5 cuadros) entre presets
  const encs = ac.filter((a) => a.tipo === 'encuadre');
  let prev = ENCUADRES[i % ENCUADRES.length], cur = prev, lf = 99;
  encs.forEach((a, k) => { if (f >= a.f) { prev = cur; cur = ENCUADRES[(i + k + 1) % ENCUADRES.length]; lf = f - a.f; } });
  const m = interpolate(lf, [0, 5], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  z *= prev.z + (cur.z - prev.z) * m; x += prev.x + (cur.x - prev.x) * m; y += prev.y + (cur.y - prev.y) * m;
  // golpes: punch-in + sacudida de 4 cuadros
  ac.filter((a) => a.tipo === 'golpe' && f >= a.f).forEach((a) => {
    const g = f - a.f;
    z += g < 3 ? 0.08 * (g / 3) : 0.025 + 0.055 * Math.exp(-(g - 3) / 5);
    if (g < 4) { x += (g % 2 ? -0.45 : 0.45) * (4 - g) / 4; rot += (g % 2 ? 0.5 : -0.5) * (4 - g) / 4; }
  });
  // impacto del gancho: entra desde 1,2 con rebote, sacudida de 8 cuadros y destello blanco
  if (ac.some((a) => a.tipo === 'impacto')) {
    z *= interpolate(f, [0, 8], [1.2, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
    if (f < 8) { x += Math.sin(f * 2.7) * 0.9 * (8 - f) / 8; y += Math.cos(f * 3.1) * 0.7 * (8 - f) / 8; }
    flash = interpolate(f, [0, 4], [0.55, 0], {extrapolateRight: 'clamp'});
  }
  return {z: Math.min(z, i === 0 && f < 8 ? 1.2 : 1.14), x, y, rot, flash};
};

// Transición: barrido de color con el ¿? de marca (cada 3 escenas) o zoom rápido (el resto).
const Wipe = ({t}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7, 14], [-110, 0, 110]);
  return (
    <AbsoluteFill style={{background: t.accent, transform: `translateX(${x}%) skewX(-8deg)`, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 260, color: '#fff'}}>¿?</div>
    </AbsoluteFill>
  );
};

const SceneFrame = ({s, sb, t: tv, d, i}) => {
  const f = useCurrentFrame();
  const t = (s.tema && THEMES[s.tema]) || tv;   // tema por escena (p. ej. rayosx para "por dentro", archivo para historia)
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const Comp = SCENES[s.tipo] || SCENES.texto;
  // Con tema por escena (estilo cine) manda el escenario del tema: la vista "por dentro" o el archivo cambian todo el fondo.
  const esc = (s.tema && THEMES[s.tema] ? t.escenario : null) || s.escenario || (s.tipo === 'gancho' ? sb.escenario : null) || ESCENARIO_DEF[s.tipo] || sb.escenario || t.escenario;
  // Cámara: entrada con zoom y empuje lento durante la escena (nada queda quieto).
  const enter = i === 0 ? 1 : interpolate(f, [0, 8], [1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const push = interpolate(f, [0, d], [1, 1.05]);
  const pan = interpolate(f, [0, d], [0, i % 2 ? -18 : 18]);
  const c = s.acentos ? camara(f, s, i, d) : null;
  const fondo = s.fondo3d_src
    // Fondo 3D renderizado con Blender (pipeline/blender3d.py): reemplaza al fondo plano; el contenido va encima.
    ? <AbsoluteFill><OffthreadVideo src={staticFile(s.fondo3d_src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>
    : <AbsoluteFill><Fondo t={t} escenario={esc} />{t.rejilla && <Rejilla t={t} />}{t.papel && <Papel />}</AbsoluteFill>;
  if (!c) {
    return (
      <AbsoluteFill style={{transform: `scale(${enter * push}) translateX(${pan}px)`}}>
        {fondo}
        <Comp s={s} t={t} />
      </AbsoluteFill>
    );
  }
  // Cámara con PARALAJE: el fondo recibe el movimiento completo y el contenido (textos, personaje, tarjetas) una
  // fracción (60 % en 9:16, 35 % en 16:9), así nada de lo importante se corta en los bordes y se siente profundidad.
  const k = vertical ? 0.6 : 0.35;
  const tfF = `scale(${c.z}) translate(${c.x}%, ${c.y}%) rotate(${c.rot}deg)`;
  const tfC = `scale(${1 + (c.z - 1) * k}) translate(${c.x * k}%, ${c.y * k}%) rotate(${c.rot * k}deg)`;
  return (
    <AbsoluteFill style={{transform: `scale(${enter}) translateX(${pan}px)`}}>
      <AbsoluteFill style={{transform: tfF, transformOrigin: '50% 40%'}}>{fondo}</AbsoluteFill>
      <AbsoluteFill style={{transform: tfC, transformOrigin: '50% 40%'}}><Comp s={s} t={t} /></AbsoluteFill>
      {c.flash > 0 && <AbsoluteFill style={{background: '#FFFFFF', opacity: c.flash}} />}
    </AbsoluteFill>
  );
};

export const Video = ({sb}) => {
  const t = THEMES[sb.tema] || THEMES.flat;
  const lead = Math.round((sb.respiro ?? 0.15) * FPS);
  let start = 0;
  // 16/12: semilla del protagonista (varía por video) y lead para el lip-sync del personaje.
  const semilla = String(sb.semilla_personaje ?? sb.id ?? '').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 0);
  const seqs = sb.escenas.map((s0, i) => { const s = {_semilla: semilla, _lead: lead, ...s0}; const d = sceneFrames(s); const from = start; start += d; return {s, from, d, i}; });
  return (
    <AbsoluteFill style={{background: t.bg}}>
      {seqs.map(({s, from, d, i}) => (
        <Sequence key={i} from={from} durationInFrames={d} name={`${s.id || i}-${s.tipo}`}>
          <SceneFrame s={s} sb={sb} t={t} d={d} i={i} />
        </Sequence>
      ))}
      {seqs.map(({s, from, d, i}) => (
        <Sequence key={`a${i}`} from={from} durationInFrames={d}>
          {s.audio && <Sequence from={lead}><Audio src={staticFile(s.audio)} /></Sequence>}
          {sb.ilustraciones !== false && <CapaStickers s={s} i={i} lead={lead} d={d} estilo={sb.estilo_ilustraciones || ESTILO_ILU[sb.tema] || 'sticker'} resolver={iconoBase} />}
          {sb.estilo_visual === 'cine' && <GradoCine t={(s.tema && THEMES[s.tema]) || t} />}
          {sb.subtitulos !== false && (sb.estilo_visual === 'cine'
            ? <CaptionsCine s={s} t={(s.tema && THEMES[s.tema]) || t} frames={d} lead={lead} />
            : <Captions s={s} t={t} frames={d} lead={lead} />)}
        </Sequence>
      ))}
      {seqs.slice(1).map(({from, i}) => (
        <Sequence key={`w${i}`} from={from - 7} durationInFrames={14}>
          {/* Whoosh de transición: APAGADO por defecto desde el 06/12 (Felipe: "no queda bien, elimina los woosh"). Solo con "whoosh": true. */}
          {sb.sfx !== false && sb.whoosh === true && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />}
          {(sb.transiciones ?? (sb.estilo_visual === 'cine' ? 'corte' : 'barrido')) === 'barrido' && i % 3 === 0 && <Wipe t={t} />}
        </Sequence>
      ))}
      {/* Pop de entrada de escena: APAGADO desde el 16/12 (Felipe: "que cada vez que aparezcan los recursos visuales no haya un sonidito que aturda"). Solo con "pop_escena": true (piezas viejas). */}
      {sb.sfx !== false && sb.pop_escena === true && seqs.map(({from, i}) => (
        <Sequence key={`p${i}`} from={from + 6} durationInFrames={10}><Audio src={staticFile('sfx/pop.wav')} volume={0.22} /></Sequence>
      ))}
      {sb.musica && <Audio src={staticFile(sb.musica)} volume={sb.volumen_musica ?? 0.08} loop />}
    </AbsoluteFill>
  );
};

export const totalFrames = (sb) => sb.escenas.reduce((a, s) => a + sceneFrames(s), 0);
