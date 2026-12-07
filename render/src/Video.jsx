import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {SCENES, ESCENARIO_DEF} from './Scenes.jsx';
import {Fondo} from './Fondos.jsx';
import {THEMES, FONT} from './themes.js';
import {CapaStickers} from './Ilustraciones.jsx';
import {iconoBase} from './Iconos.jsx';

// Estilo de las ilustraciones según el tema del video (coherencia visual, orden de Felipe 07/12): se puede fijar con sb.estilo_ilustraciones.
const ESTILO_ILU = {flat: 'sticker', stickman: 'doodle', noche: 'brillo'};

const FPS = 30;
export const sceneFrames = (s) => Math.max(15, Math.round((s.dur || 4) * FPS));

// Subtítulos tipo karaoke: grupos de hasta 4 palabras y la palabra que suena resaltada.
// Con 'palabras' (tiempos reales medidos por Whisper) la sincronía es exacta; sin ellos se reparte por letras.
const grupos = (s, frames) => {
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
    if (cur.length >= 4 || /[.,;:?!]$/.test(w.w) || i === ws.length - 1) { out.push(cur); cur = []; }
  });
  return out.map((g, i) => ({words: g, from: g[0].a, to: i < out.length - 1 ? out[i + 1][0].a : g[g.length - 1].b + 12}));
};

const Captions = ({s, t, frames, lead}) => {
  const f = useCurrentFrame() - lead;
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const vertical = height > width;
  const speech = Math.max(1, frames - lead - Math.round((s.pausa ?? 0.35) * FPS));
  const g = grupos(s, speech).find((c) => f >= c.from && f < c.to);
  if (!g) return null;
  const pop = interpolate(f - g.from, [0, 4], [0.85, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (vertical ? 300 : 60) * u}}>
      <div style={{transform: `scale(${pop})`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '88%',
        fontFamily: FONT, fontWeight: 900, fontSize: (vertical ? 70 : 54) * u, lineHeight: 1.15, textTransform: 'uppercase'}}>
        {g.words.map((w, i) => {
          const on = f >= w.a && f < Math.max(w.b, w.a + 3);
          return <span key={i} style={{color: on ? t.accent : '#FFFFFF', WebkitTextStroke: `${8 * u}px ${t.ink}`, paintOrder: 'stroke fill',
            transform: on ? `scale(1.08) translateY(${-4 * u}px)` : undefined, display: 'inline-block', margin: `0 ${13 * u}px`}}>{w.w.replace(/[*]/g, '')}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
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

const SceneFrame = ({s, sb, t, d, i}) => {
  const f = useCurrentFrame();
  const Comp = SCENES[s.tipo] || SCENES.texto;
  const esc = s.escenario || (s.tipo === 'gancho' ? sb.escenario : null) || ESCENARIO_DEF[s.tipo] || sb.escenario || t.escenario;
  // Cámara: entrada con zoom y empuje lento durante la escena (nada queda quieto).
  const enter = i === 0 ? 1 : interpolate(f, [0, 8], [1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const push = interpolate(f, [0, d], [1, 1.05]);
  const pan = interpolate(f, [0, d], [0, i % 2 ? -18 : 18]);
  return (
    <AbsoluteFill style={{transform: `scale(${enter * push}) translateX(${pan}px)`}}>
      {s.fondo3d_src
        // Fondo 3D renderizado con Blender (pipeline/blender3d.py): reemplaza al fondo plano; el contenido va encima.
        ? <AbsoluteFill><OffthreadVideo src={staticFile(s.fondo3d_src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>
        : <Fondo t={t} escenario={esc} />}
      <Comp s={s} t={t} />
    </AbsoluteFill>
  );
};

export const Video = ({sb}) => {
  const t = THEMES[sb.tema] || THEMES.flat;
  const lead = Math.round((sb.respiro ?? 0.15) * FPS);
  let start = 0;
  const seqs = sb.escenas.map((s, i) => { const d = sceneFrames(s); const from = start; start += d; return {s, from, d, i}; });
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
          {sb.subtitulos !== false && <Captions s={s} t={t} frames={d} lead={lead} />}
        </Sequence>
      ))}
      {seqs.slice(1).map(({from, i}) => (
        <Sequence key={`w${i}`} from={from - 7} durationInFrames={14}>
          {/* Whoosh de transición: APAGADO por defecto desde el 06/12 (Felipe: "no queda bien, elimina los woosh"). Solo con "whoosh": true. */}
          {sb.sfx !== false && sb.whoosh === true && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />}
          {(sb.transiciones ?? 'barrido') === 'barrido' && i % 3 === 0 && <Wipe t={t} />}
        </Sequence>
      ))}
      {sb.sfx !== false && seqs.map(({from, i}) => (
        <Sequence key={`p${i}`} from={from + 6} durationInFrames={10}><Audio src={staticFile('sfx/pop.wav')} volume={0.22} /></Sequence>
      ))}
      {sb.musica && <Audio src={staticFile(sb.musica)} volume={sb.volumen_musica ?? 0.08} loop />}
    </AbsoluteFill>
  );
};

export const totalFrames = (sb) => sb.escenas.reduce((a, s) => a + sceneFrames(s), 0);
