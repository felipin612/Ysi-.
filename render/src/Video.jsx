import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background, SCENES} from './Scenes.jsx';
import {THEMES, FONT} from './themes.js';

const FPS = 30;
export const sceneFrames = (s) => Math.max(15, Math.round((s.dur || 4) * FPS));

// Subtítulos por frases cortas (máx. ~5 palabras); el tiempo se reparte en proporción a las letras.
const chunkCaptions = (text, frames) => {
  const words = String(text || '').replace(/\*/g, '').split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const chunks = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 5 || /[.,;:?!]$/.test(w)) { chunks.push(cur.join(' ')); cur = []; }
  }
  if (cur.length) chunks.push(cur.join(' '));
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let acc = 0;
  return chunks.map((c) => {
    const from = Math.round((acc / total) * frames);
    acc += c.length;
    return {from, to: Math.round((acc / total) * frames), text: c};
  });
};

const Captions = ({s, t, frames, lead}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const vertical = height > width;
  const speech = Math.max(1, frames - lead - Math.round((s.pausa ?? 0.35) * FPS));
  const cur = chunkCaptions(s.narracion, speech).find((c) => f - lead >= c.from && f - lead < c.to);
  if (!cur) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (vertical ? 330 : 70) * u}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: (vertical ? 62 : 46) * u, color: '#FFFFFF', background: 'rgba(10,8,25,0.72)',
        padding: `${10 * u}px ${26 * u}px`, borderRadius: 16 * u, textAlign: 'center', maxWidth: '86%', lineHeight: 1.2}}>
        {cur.text}
      </div>
    </AbsoluteFill>
  );
};

// Barrido de color entre escenas (6 frames), firma de transición de la marca.
const Wipe = ({t}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 6, 12], [-100, 0, 100]);
  return <AbsoluteFill style={{background: t.accent, transform: `translateX(${x}%)`}} />;
};

export const Video = ({sb}) => {
  const f = useCurrentFrame();
  const t = THEMES[sb.tema] || THEMES.flat;
  const lead = Math.round((sb.respiro ?? 0.15) * FPS);
  let start = 0;
  const seqs = sb.escenas.map((s, i) => {
    const d = sceneFrames(s);
    const from = start;
    start += d;
    return {s, from, d, i};
  });
  const total = start;
  const zoom = interpolate(f, [0, total], [1, 1.04]);
  return (
    <AbsoluteFill style={{background: t.bg}}>
      <Background t={t} />
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {seqs.map(({s, from, d, i}) => {
          const Comp = SCENES[s.tipo] || SCENES.texto;
          return (
            <Sequence key={i} from={from} durationInFrames={d} name={`${s.id || i}-${s.tipo}`}>
              <Comp s={s} t={t} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {seqs.map(({s, from, d, i}) => (
        <Sequence key={`a${i}`} from={from} durationInFrames={d}>
          {s.audio && <Sequence from={lead}><Audio src={staticFile(s.audio)} /></Sequence>}
          {sb.subtitulos !== false && <Captions s={s} t={t} frames={d} lead={lead} />}
        </Sequence>
      ))}
      {seqs.slice(1).map(({from, i}) => (
        <Sequence key={`w${i}`} from={from - 6} durationInFrames={12}>
          {sb.sfx !== false && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />}
          {(sb.transiciones ?? 'barrido') === 'barrido' && i % 3 === 0 && <Wipe t={t} />}
        </Sequence>
      ))}
      {sb.musica && <Audio src={staticFile(sb.musica)} volume={sb.volumen_musica ?? 0.08} loop />}
    </AbsoluteFill>
  );
};

export const totalFrames = (sb) => sb.escenas.reduce((a, s) => a + sceneFrames(s), 0);
