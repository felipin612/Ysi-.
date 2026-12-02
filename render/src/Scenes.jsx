import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {FONT, FONT_BODY} from './themes.js';
import {Stickman} from './Stickman.jsx';

// ---------- utilidades ----------
const useIn = (delay = 0, damping = 14) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, mass: 0.7}});
};
const useUnit = () => {
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  return {u: (Math.min(width, height) / 1080) * (vertical ? 1.22 : 1), vertical, width, height};
};
const Rise = ({delay = 0, children, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 40}px)`, ...style}}>{children}</div>;
};
// Resalta palabras entre *asteriscos* con el color de acento.
const Rich = ({text, accent}) => {
  const parts = String(text).split(/(\*[^*]+\*)/g);
  return parts.map((p, i) =>
    p.startsWith('*') && p.endsWith('*')
      ? <span key={i} style={{color: accent}}>{p.slice(1, -1)}</span>
      : <span key={i}>{p}</span>
  );
};

// ---------- fondo con movimiento sutil ----------
export const Background = ({t}) => {
  const f = useCurrentFrame();
  const {u} = useUnit();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 20%, ${t.bg2} 0%, ${t.bg} 65%)`}}>
      {t.shapes && (
        <>
          <div style={{position: 'absolute', width: 520 * u, height: 520 * u, borderRadius: '50%', border: `${3 * u}px solid ${t.accent}22`,
            left: -120 * u + Math.sin(f / 90) * 30, top: -160 * u + Math.cos(f / 110) * 20}} />
          <div style={{position: 'absolute', width: 260 * u, height: 260 * u, borderRadius: 40 * u, background: `${t.a2}14`,
            right: -60 * u, bottom: 80 * u + Math.sin(f / 70) * 25, transform: `rotate(${f / 6}deg)`}} />
        </>
      )}
      {t.grain && <AbsoluteFill style={{opacity: 0.06, backgroundImage: 'repeating-radial-gradient(circle at 17% 32%, #000 0 1px, transparent 1px 3px)'}} />}
      {t.vignette && <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)'}} />}
    </AbsoluteFill>
  );
};

// ---------- tipos de escena ----------
const Titulo = ({s, t}) => {
  const {u, vertical} = useUnit();
  const q = useIn(0, 10);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 90 * u, textAlign: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 210 * u, lineHeight: 1,
        transform: `scale(${0.6 + q * 0.4}) rotate(${(1 - q) * -20}deg)`, opacity: q}}>¿?</div>
      <Rise delay={8}>
        <div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: (vertical ? 92 : 96) * u, lineHeight: 1.08, marginTop: 30 * u, maxWidth: 1500 * u}}>
          <Rich text={s.texto} accent={t.accent} />
        </div>
      </Rise>
      {s.sub && <Rise delay={18}><div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 44 * u, marginTop: 26 * u}}>{s.sub}</div></Rise>}
    </AbsoluteFill>
  );
};

const Texto = ({s, t}) => {
  const {u, vertical} = useUnit();
  const lines = s.lineas || [s.texto];
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: vertical ? 'center' : 'flex-start', padding: `${90 * u}px ${140 * u}px`, textAlign: vertical ? 'center' : 'left'}}>
      {lines.map((l, i) => (
        <Rise key={i} delay={i * 10}>
          <div style={{fontFamily: FONT, fontWeight: i === 0 ? 800 : 600, color: i === 0 ? t.text : t.muted,
            fontSize: (i === 0 ? 84 : 58) * u, lineHeight: 1.15, marginBottom: 22 * u, maxWidth: 1500 * u}}>
            <Rich text={l} accent={t.accent} />
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
  );
};

const Numero = ({s, t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, width} = useUnit();
  const target = Number(s.valor);
  const p = interpolate(f, [0, fps * 1.2], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const dec = s.decimales ?? (Number.isInteger(target) ? 0 : 1);
  const fmt = (x) => x.toLocaleString('es-AR', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  const suf = s.sufijo || '';
  const sufAparte = suf.trim().length > 3;            // "días", "billones" van en una segunda línea
  const main = `${s.prefijo || ''}${fmt(target)}${sufAparte ? '' : suf}`;
  // El tamaño se calcula con el valor FINAL para que nunca desborde mientras cuenta.
  const size = Math.min(230 * u, (width * 0.84) / (main.length * 0.62));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 70 * u}}>
      <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: size, lineHeight: 1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
        {s.prefijo || ''}{fmt(target * p)}{sufAparte ? '' : suf}
      </div>
      {sufAparte && <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: Math.min(110 * u, size * 0.55), lineHeight: 1.05, marginTop: 6 * u}}>{suf.trim()}</div>}
      <Rise delay={14}><div style={{fontFamily: FONT, fontWeight: 600, color: t.text, fontSize: 60 * u, marginTop: 30 * u, maxWidth: 1400 * u}}><Rich text={s.etiqueta} accent={t.a2} /></div></Rise>
      {s.fuente && <Rise delay={24}><div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 28 * u, marginTop: 30 * u}}>Fuente: {s.fuente}</div></Rise>}
    </AbsoluteFill>
  );
};

const Barras = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, vertical} = useUnit();
  const max = Math.max(...s.datos.map((d) => d.valor));
  const colors = [t.accent, t.a2, t.a3, t.ok, t.muted];
  const H = (vertical ? 900 : 520) * u;
  return (
    <AbsoluteFill style={{padding: `${90 * u}px ${130 * u}px ${170 * u}px`, justifyContent: 'center'}}>
      <Rise><div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 62 * u, marginBottom: 50 * u}}><Rich text={s.titulo} accent={t.accent} /></div></Rise>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 40 * u, height: H}}>
        {s.datos.map((d, i) => {
          const p = spring({frame: f - 10 - i * 7, fps: 30, config: {damping: 16}});
          return (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
              <div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 46 * u, opacity: p, marginBottom: 12 * u}}>{d.etiqueta_valor || d.valor.toLocaleString('es-AR')}</div>
              <div style={{width: '100%', height: (d.valor / max) * (H - 160 * u) * p, background: colors[i % colors.length], borderRadius: `${16 * u}px ${16 * u}px 0 0`}} />
              <div style={{fontFamily: FONT_BODY, fontWeight: 600, color: t.muted, fontSize: 34 * u, marginTop: 16 * u, textAlign: 'center'}}>{d.nombre}</div>
            </div>
          );
        })}
      </div>
      {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 26 * u, marginTop: 30 * u}}>Fuente: {s.fuente}</div>}
    </AbsoluteFill>
  );
};

const Linea = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, width, height, vertical} = useUnit();
  const W = width - 260 * u, H = (vertical ? 800 : 520) * u;
  const vals = s.datos.map((d) => d.valor);
  const min = Math.min(0, ...vals), max = Math.max(...vals);
  const pts = s.datos.map((d, i) => [(i / (s.datos.length - 1)) * W, H - ((d.valor - min) / (max - min || 1)) * H]);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const draw = interpolate(f, [8, 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill style={{padding: `${110 * u}px ${130 * u}px`, justifyContent: 'center'}}>
      <Rise><div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 62 * u, marginBottom: 40 * u}}><Rich text={s.titulo} accent={t.accent} /></div></Rise>
      <svg width={W} height={H + 60 * u} style={{overflow: 'visible'}}>
        <line x1="0" y1={H} x2={W} y2={H} stroke={t.muted} strokeWidth={2 * u} />
        <path d={path} stroke={t.accent} strokeWidth={9 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - draw} />
        {pts.map((p, i) => (i / (pts.length - 1) <= draw + 0.001) && (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={11 * u} fill={t.accent} />
            <text x={p[0]} y={H + 48 * u} fill={t.muted} fontSize={30 * u} textAnchor="middle" fontFamily="Inter">{s.datos[i].nombre}</text>
            <text x={p[0]} y={p[1] - 24 * u} fill={t.text} fontSize={34 * u} textAnchor="middle" fontWeight="700" fontFamily="Lexend">{s.datos[i].etiqueta_valor || s.datos[i].valor}</text>
          </g>
        ))}
      </svg>
      {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 26 * u, marginTop: 20 * u}}>Fuente: {s.fuente}</div>}
    </AbsoluteFill>
  );
};

const Comparacion = ({s, t}) => {
  const {u, vertical} = useUnit();
  const col = (c, i, color) => (
    <Rise delay={8 + i * 12} style={{flex: 1}}>
      <div style={{background: `${color}1F`, border: `${4 * u}px solid ${color}`, borderRadius: 32 * u, padding: 50 * u, height: '100%'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, color, fontSize: 64 * u, marginBottom: 24 * u}}>{c.titulo}</div>
        {c.puntos.map((p, k) => <div key={k} style={{fontFamily: FONT_BODY, fontWeight: 500, color: t.text, fontSize: 40 * u, marginBottom: 16 * u}}>• {p}</div>)}
      </div>
    </Rise>
  );
  return (
    <AbsoluteFill style={{padding: 100 * u, justifyContent: 'center'}}>
      {s.titulo && <Rise><div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 60 * u, marginBottom: 40 * u, textAlign: 'center'}}><Rich text={s.titulo} accent={t.accent} /></div></Rise>}
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 50 * u, alignItems: 'stretch'}}>
        {col(s.a, 0, t.a2)}
        {col(s.b, 1, t.a3)}
      </div>
    </AbsoluteFill>
  );
};

const Lista = ({s, t}) => {
  const {u} = useUnit();
  const {fps} = useVideoConfig();
  const step = Math.max(10, Math.floor(((s.dur || 6) * fps * 0.7) / s.items.length));
  return (
    <AbsoluteFill style={{padding: `${100 * u}px ${150 * u}px`, justifyContent: 'center'}}>
      {s.titulo && <Rise><div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 64 * u, marginBottom: 46 * u}}><Rich text={s.titulo} accent={t.accent} /></div></Rise>}
      {s.items.map((it, i) => (
        <Rise key={i} delay={10 + i * step}>
          <div style={{display: 'flex', alignItems: 'center', gap: 30 * u, marginBottom: 28 * u}}>
            <div style={{minWidth: 76 * u, height: 76 * u, borderRadius: '50%', background: t.accent, color: t.bg, fontFamily: FONT, fontWeight: 900, fontSize: 42 * u, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div style={{fontFamily: FONT, fontWeight: 600, color: t.text, fontSize: 50 * u}}><Rich text={it} accent={t.a2} /></div>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
  );
};

const LineaTiempo = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, vertical} = useUnit();
  const n = s.hitos.length;
  const prog = interpolate(f, [0, 25 + n * 18], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{padding: 110 * u, justifyContent: 'center'}}>
      {s.titulo && <Rise><div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 60 * u, marginBottom: 70 * u}}><Rich text={s.titulo} accent={t.accent} /></div></Rise>}
      <div style={{position: 'relative', display: 'flex', flexDirection: vertical ? 'column' : 'row', justifyContent: 'space-between', gap: 30 * u}}>
        <div style={{position: 'absolute', background: t.muted, ...(vertical ? {left: 18 * u, top: 0, width: 6 * u, height: `${prog * 100}%`} : {top: 18 * u, left: 0, height: 6 * u, width: `${prog * 100}%`})}} />
        {s.hitos.map((h, i) => (
          <Rise key={i} delay={15 + i * 18} style={{flex: 1, position: 'relative', paddingLeft: vertical ? 70 * u : 0, paddingTop: vertical ? 0 : 70 * u}}>
            <div style={{position: 'absolute', left: vertical ? 4 * u : 0, top: vertical ? 6 * u : 4 * u, width: 34 * u, height: 34 * u, borderRadius: '50%', background: t.accent}} />
            <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 54 * u}}>{h.fecha}</div>
            <div style={{fontFamily: FONT_BODY, fontWeight: 500, color: t.text, fontSize: 36 * u, marginTop: 10 * u, maxWidth: 420 * u}}>{h.texto}</div>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// "1 de cada N": cuadrícula de personas con una fracción resaltada.
const Iconos = ({s, t}) => {
  const f = useCurrentFrame();
  const {u} = useUnit();
  const total = s.total || 100, marcados = s.marcados || 1, cols = s.columnas || 10;
  const size = Math.min(70, 900 / cols) * u;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 90 * u}}>
      <Rise><div style={{fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 62 * u, marginBottom: 50 * u, textAlign: 'center'}}><Rich text={s.titulo} accent={t.accent} /></div></Rise>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: size * 0.3}}>
        {Array.from({length: total}).map((_, i) => {
          const on = i < marcados && f > 20 + i * 2;
          const vis = interpolate(f, [i * 0.6, i * 0.6 + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <svg key={i} width={size} height={size} viewBox="0 0 40 40" style={{opacity: vis}}>
              <circle cx="20" cy="11" r="8" fill={on ? t.accent : `${t.muted}88`} />
              <path d="M6 38 Q6 22 20 22 Q34 22 34 38 Z" fill={on ? t.accent : `${t.muted}88`} />
            </svg>
          );
        })}
      </div>
      {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 26 * u, marginTop: 36 * u}}>Fuente: {s.fuente}</div>}
    </AbsoluteFill>
  );
};

const Personaje = ({s, t}) => {
  const {u, vertical} = useUnit();
  const bubble = useIn(10);
  return (
    <AbsoluteFill style={{flexDirection: vertical ? 'column-reverse' : 'row', justifyContent: 'center', alignItems: 'center', gap: 40 * u, padding: 80 * u, paddingBottom: vertical ? 420 : 80 * u}}>
      <Rise><Stickman pose={s.pose} color={t.ink} accent={t.accent} size={(vertical ? 560 : 620) * u} flip={s.flip} /></Rise>
      {s.globo && (
        <div style={{opacity: bubble, transform: `scale(${0.8 + bubble * 0.2})`, background: t.bg2, border: `${5 * u}px solid ${t.ink}`, borderRadius: 40 * u,
          padding: `${40 * u}px ${50 * u}px`, maxWidth: (vertical ? 900 : 860) * u, fontFamily: FONT, fontWeight: 700, color: t.text, fontSize: 54 * u, lineHeight: 1.2}}>
          <Rich text={s.globo} accent={t.accent} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const Cita = ({s, t}) => {
  const {u} = useUnit();
  return (
    <AbsoluteFill style={{justifyContent: 'center', padding: `${100 * u}px ${170 * u}px`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 200 * u, lineHeight: 0.6}}>“</div>
      <Rise delay={6}><div style={{fontFamily: FONT, fontWeight: 600, fontStyle: 'italic', color: t.text, fontSize: 64 * u, lineHeight: 1.25}}>{s.texto}</div></Rise>
      <Rise delay={20}><div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 38 * u, marginTop: 36 * u}}>— {s.autor}</div></Rise>
    </AbsoluteFill>
  );
};

// Planeta/órbita para ciencia y espacio.
const Planeta = ({s, t}) => {
  const f = useCurrentFrame();
  const {u} = useUnit();
  const R = 230 * u;
  const ang = (f / (s.velocidad || 60)) * Math.PI;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{position: 'absolute', width: R * 3.2, height: R * 3.2, borderRadius: '50%', border: `${2 * u}px dashed ${t.muted}66`}} />
      <div style={{width: R, height: R, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, ${s.color || t.a2}, ${t.bg} 120%)`, boxShadow: `0 0 ${90 * u}px ${s.color || t.a2}55`}} />
      {s.luna !== false && <div style={{position: 'absolute', width: R * 0.27, height: R * 0.27, borderRadius: '50%', background: '#cfcabd',
        transform: `translate(${Math.cos(ang) * R * 1.6}px, ${Math.sin(ang) * R * 1.6}px)`}} />}
      {s.texto && <div style={{position: 'absolute', bottom: 120 * u, fontFamily: FONT, fontWeight: 800, color: t.text, fontSize: 62 * u, textAlign: 'center', padding: `0 ${80 * u}px`}}><Rich text={s.texto} accent={t.accent} /></div>}
    </AbsoluteFill>
  );
};

const Pregunta = ({s, t}) => {
  const f = useCurrentFrame();
  const {u} = useUnit();
  const pulse = 1 + Math.sin(f / 8) * 0.02;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 100 * u, textAlign: 'center'}}>
      <Rise><div style={{display: 'inline-block', background: t.accent, color: t.bg, fontFamily: FONT, fontWeight: 900, fontSize: 40 * u, padding: `${12 * u}px ${30 * u}px`, borderRadius: 100, marginBottom: 40 * u}}>{s.etiqueta || 'LA PREGUNTA'}</div></Rise>
      <Rise delay={8}><div style={{transform: `scale(${pulse})`, fontFamily: FONT, fontWeight: 900, color: t.text, fontSize: 88 * u, lineHeight: 1.1, maxWidth: 1500 * u}}><Rich text={s.texto} accent={t.accent} /></div></Rise>
    </AbsoluteFill>
  );
};

const Cierre = ({s, t}) => {
  const {u} = useUnit();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 100 * u}}>
      <Rise><div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 150 * u}}>¿Y SI...?</div></Rise>
      <Rise delay={10}><div style={{fontFamily: FONT, fontWeight: 600, color: t.text, fontSize: 52 * u, marginTop: 20 * u}}>Preguntas que te hacen pensar</div></Rise>
      {s.texto && <Rise delay={22}><div style={{fontFamily: FONT_BODY, color: t.muted, fontSize: 42 * u, marginTop: 50 * u, maxWidth: 1300 * u}}><Rich text={s.texto} accent={t.accent} /></div></Rise>}
    </AbsoluteFill>
  );
};

// Miniatura 16:9: máximo 4 palabras gigantes, un elemento visual y el ¿? de marca. Se renderiza como imagen fija.
const Miniatura = ({s, t}) => {
  const {u} = useUnit();
  return (
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: `0 ${90 * u}px`, gap: 40 * u}}>
      <div style={{flex: 1.25}}>
        <div style={{fontFamily: FONT, fontWeight: 900, color: t.text, fontSize: (s.texto.length > 18 ? 130 : 160) * u, lineHeight: 0.98, textTransform: 'uppercase',
          textShadow: `0 ${8 * u}px 0 rgba(0,0,0,0.25)`}}><Rich text={s.texto} accent={t.accent} /></div>
        {s.etiqueta && <div style={{display: 'inline-block', marginTop: 34 * u, background: t.a3, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 56 * u,
          padding: `${8 * u}px ${28 * u}px`, borderRadius: 14 * u, transform: 'rotate(-2deg)'}}>{s.etiqueta}</div>}
      </div>
      <div style={{flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative'}}>
        {s.numero ? <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: (String(s.numero).length > 3 ? 210 : 280) * u, lineHeight: 1}}>{s.numero}</div>
          : s.planeta ? <div style={{width: 560 * u, height: 560 * u, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, ${s.planeta}, ${t.bg} 120%)`, boxShadow: `0 0 ${120 * u}px ${s.planeta}66`}} />
          : <Stickman pose={s.pose || 'sorpresa'} color={t.ink} accent={t.accent} size={620 * u} />}
        <div style={{position: 'absolute', right: 0, top: -200 * u, fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 150 * u, opacity: 0.9, transform: 'rotate(12deg)'}}>¿?</div>
      </div>
    </AbsoluteFill>
  );
};

export const SCENES = {
  miniatura: Miniatura,
  titulo: Titulo, texto: Texto, numero: Numero, barras: Barras, linea: Linea, comparacion: Comparacion,
  lista: Lista, linea_tiempo: LineaTiempo, iconos: Iconos, personaje: Personaje, cita: Cita,
  planeta: Planeta, pregunta: Pregunta, cierre: Cierre,
};
