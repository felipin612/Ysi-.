import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {FONT, FONT_BODY} from './themes.js';
import {Stickman} from './Stickman.jsx';
import {Icono, IconosFlotantes} from './Iconos.jsx';
import {Miniatura} from './Miniatura.jsx';

// ---------- utilidades ----------
const useIn = (delay = 0, damping = 13) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, mass: 0.7}});
};
export const useUnit = () => {
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  return {u: (Math.min(width, height) / 1080) * (vertical ? 1.22 : 1), vertical, width, height};
};
const Rise = ({delay = 0, children, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 50}px) scale(${0.9 + p * 0.1})`, ...style}}>{children}</div>;
};
const Pop = ({delay = 0, children, style}) => {
  const p = useIn(delay, 9);
  return <div style={{transform: `scale(${p})`, ...style}}>{children}</div>;
};
// *palabra* = color de acento.
export const Rich = ({text, accent}) => String(text ?? '').split(/(\*[^*]+\*)/g).map((p, i) =>
  p.startsWith('*') && p.endsWith('*') ? <span key={i} style={{color: accent}}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>);

// Tarjeta blanca con sombra plana: el texto siempre se lee sobre fondos ilustrados.
const Card = ({children, t, u, style}) => (
  <div style={{background: t.card, borderRadius: 34 * u, padding: `${38 * u}px ${48 * u}px`, boxShadow: `0 ${12 * u}px 0 rgba(20,17,43,0.18)`,
    border: `${5 * u}px solid ${t.ink}`, ...style}}>{children}</div>
);
const Etiqueta = ({children, t, u, color}) => (
  <div style={{display: 'inline-block', background: color || t.accent, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 38 * u,
    padding: `${10 * u}px ${28 * u}px`, borderRadius: 100, border: `${4 * u}px solid ${t.ink}`, transform: 'rotate(-2deg)'}}>{children}</div>
);
// 16/12 (Felipe: "que el personaje vaya variando, no sea siempre el mismo"): sin ropa/tono/peinado/forma explícitos,
// cada video elige su propio protagonista a partir de su id (s._semilla, que pone Video.jsx) y cada personaje secundario
// (i > 0) sale distinto. `voz` (palabras + lead) hace que mueva la boca y gesticule mientras suena la narración;
// "habla_personaje": false en la escena lo apaga.
const personajeProps = (s, t, i = 0) => {
  const k = (s._semilla || 0) + i * 7;
  return {
    pose: s.pose || 'neutral', color: s.color || t.ropa[(s.ropa ?? (k + i)) % t.ropa.length], piel: s.piel || t.piel[(s.tono ?? (k >> 1)) % t.piel.length],
    pelo: s.pelo || t.pelo[(s.peinado ?? (k >> 2)) % t.pelo.length], forma: s.forma ?? ((k >> 3) % 6), anteojos: s.anteojos ?? ((k >> 4) % 4 === 1),
    objeto: s.objeto, expresion: s.expresion, ink: t.ink, accent: t.accent,
    voz: s.habla_personaje !== false && s.palabras ? {palabras: s.palabras, lead: s._lead || 0} : null,
  };
};

// ---------- GANCHO (primeros 5 s) ----------
// El primer cuadro ya está completo (sirve de miniatura: Buffer usa thumbnailOffset 0); después se mueve.
const Gancho = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, vertical} = useUnit();
  const shake = f < 10 && !s.acentos ? Math.sin(f * 2.2) * (10 - f) * 0.8 : 0;
  // Gancho vivo desde el cuadro 1 (el cuadro 0 queda en escala 1 = portada limpia): zoom lento más fuerte + golpe de zoom a ~1,4 s y ~3 s
  // (interrupción de patrón, orden de Felipe 04/12).
  const punch = (a) => interpolate(f, [a, a + 3, a + 9], [0, 0.06, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // Con la edición dinámica (s.acentos, 12/12) la cámara de Video.jsx hace el impacto y los golpes: acá solo un empuje
  // suave, porque el zoom de 1,14 + golpes cortaba el texto del gancho en 16:9 a los ~3 s.
  const zoom = s.acentos ? interpolate(f, [0, 150], [1, 1.03]) : interpolate(f, [0, 150], [1, 1.14]) + punch(42) + punch(90);
  const plain = String(s.texto || '').replace(/\*/g, '');
  const longest = Math.max(...plain.split(/\s+/).map((w) => w.length), 1);
  const {width} = useVideoConfig();
  const boxW = vertical ? width * 0.88 : width * 0.5;
  // Tamaño que garantiza que ninguna palabra se corte y que el texto entre en ~3 líneas.
  const fit = boxW / (Math.max(longest, Math.ceil(plain.length / 3)) * 0.66);
  const big = Math.min(vertical ? 104 : 128, fit / u);
  return (
    <AbsoluteFill style={{transform: `scale(${zoom}) translateX(${shake}px)`}}>
      <IconosFlotantes lista={s.iconos || []} u={u} quieto={f === 0} />
      <AbsoluteFill style={{flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', padding: `${80 * u}px ${90 * u}px`, gap: 30 * u}}>
        <div style={{flex: vertical ? 'none' : 1.25, textAlign: vertical ? 'center' : 'left', maxWidth: '100%'}}>
          {s.etiqueta && <div style={{marginBottom: 24 * u}}><Etiqueta t={t} u={u} color={t.a3}>{s.etiqueta}</Etiqueta></div>}
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: big * u, lineHeight: 0.98, color: '#fff', textTransform: 'uppercase',
            WebkitTextStroke: `${10 * u}px ${t.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${10 * u}px 0 ${t.ink}`}}>
            <Rich text={s.texto} accent={t.accent} />
          </div>
        </div>
        <div style={{flex: vertical ? 'none' : 1, display: 'flex', justifyContent: 'center', position: 'relative'}}>
          {s.numero
            ? <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 250 * u, WebkitTextStroke: `${10 * u}px ${t.ink}`, paintOrder: 'stroke fill'}}>{s.numero}</div>
            : <Stickman {...personajeProps({pose: 'sorpresa', ...s}, t)} size={(vertical ? 600 : 560) * u} />}
          {s.objeto_grande && <div style={{position: 'absolute', right: 0, top: 0, transform: `rotate(${Math.sin(f / 8) * 8}deg)`}}><Icono nombre={s.objeto_grande} size={220 * u} /></div>}
          <div style={{position: 'absolute', left: vertical ? 40 * u : -20 * u, top: -60 * u, fontFamily: FONT, fontWeight: 900, fontSize: 170 * u, color: t.accent,
            WebkitTextStroke: `${8 * u}px ${t.ink}`, paintOrder: 'stroke fill', transform: `rotate(${-12 + Math.sin(f / 10) * 6}deg)`}}>¿?</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Titulo = ({s, t}) => {
  const {u, vertical} = useUnit();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 90 * u, textAlign: 'center'}}>
      <Pop><div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 170 * u, lineHeight: 1, WebkitTextStroke: `${8 * u}px ${t.ink}`, paintOrder: 'stroke fill'}}>¿?</div></Pop>
      <Rise delay={6}><Card t={t} u={u} style={{marginTop: 26 * u, maxWidth: 1500 * u}}>
        <div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: (vertical ? 80 : 86) * u, lineHeight: 1.08}}><Rich text={s.texto} accent={t.accent} /></div>
        {s.sub && <div style={{fontFamily: FONT_BODY, color: t.cmuted, fontSize: 40 * u, marginTop: 16 * u}}>{s.sub}</div>}
      </Card></Rise>
      <IconosFlotantes lista={s.iconos || []} u={u} />
    </AbsoluteFill>
  );
};

const Texto = ({s, t}) => {
  const {u, vertical} = useUnit();
  const lines = s.lineas || [s.texto];
  const conPj = s.pose || s.personaje !== false;
  return (
    <AbsoluteFill style={{flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: 40 * u, padding: `${80 * u}px ${110 * u}px`}}>
      <Rise style={{flex: 1.4}}><Card t={t} u={u}>
        {lines.map((l, i) => (
          <Rise key={i} delay={6 + i * 9}>
            <div style={{fontFamily: FONT, fontWeight: i === 0 ? 800 : 600, color: i === 0 ? t.ink : t.cmuted, fontSize: (i === 0 ? 76 : 54) * u, lineHeight: 1.14, marginBottom: 14 * u}}>
              <Rich text={l} accent={t.accent} />
            </div>
          </Rise>
        ))}
      </Card></Rise>
      {conPj && <Rise delay={4} style={{flex: vertical ? 'none' : 0.8, display: 'flex', justifyContent: 'center'}}>
        <Stickman {...personajeProps({pose: 'explica', ...s}, t, 1)} size={(vertical ? 420 : 470) * u} />
      </Rise>}
      <IconosFlotantes lista={s.iconos || []} u={u} />
    </AbsoluteFill>
  );
};

const Numero = ({s, t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, width, vertical} = useUnit();
  const target = Number(s.valor);
  const p = interpolate(f, [0, fps * 1.2], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const dec = s.decimales ?? (Number.isInteger(target) ? 0 : 1);
  const fmt = (x) => x.toLocaleString('es-AR', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  const suf = s.sufijo || '';
  const sufAparte = suf.trim().length > 3;
  const main = `${s.prefijo || ''}${fmt(target)}${sufAparte ? '' : suf}`;
  const size = Math.min(220 * u, (width * 0.78) / (main.length * 0.62));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 70 * u}}>
      <Pop><div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: size, lineHeight: 1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
        WebkitTextStroke: `${9 * u}px ${t.ink}`, paintOrder: 'stroke fill',
        // Tema neon (13/12): la cifra brilla (halo cian + magenta) en vez de la sombra dura.
        textShadow: t.nombre === 'neon' ? `0 0 ${18 * u}px ${t.accent}, 0 0 ${46 * u}px ${t.a2}` : `0 ${10 * u}px 0 ${t.ink}`}}>
        {s.prefijo || ''}{fmt(target * p)}{sufAparte ? '' : suf}
      </div></Pop>
      {sufAparte && <div style={{fontFamily: FONT, fontWeight: 900, color: '#fff', fontSize: Math.min(100 * u, size * 0.55), lineHeight: 1.05, marginTop: 6 * u,
        WebkitTextStroke: `${7 * u}px ${t.ink}`, paintOrder: 'stroke fill'}}>{suf.trim()}</div>}
      <Rise delay={12}><Card t={t} u={u} style={{marginTop: 30 * u, maxWidth: 1400 * u, padding: `${22 * u}px ${36 * u}px`}}>
        <div style={{fontFamily: FONT, fontWeight: 700, color: t.ink, fontSize: 52 * u}}><Rich text={s.etiqueta} accent={t.a2} /></div>
        {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.cmuted, fontSize: 24 * u, marginTop: 10 * u}}>Fuente: {s.fuente}</div>}
      </Card></Rise>
      {s.personaje !== false && <div style={{position: 'absolute', right: 40 * u, bottom: 120 * u}}><Rise delay={16}>
        <Stickman {...personajeProps({pose: 'señala', ...s, flip: true}, t, 4)} size={300 * u} flip /></Rise></div>}
      <IconosFlotantes lista={s.iconos || []} u={u} />
    </AbsoluteFill>
  );
};

const Barras = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, vertical} = useUnit();
  const max = Math.max(...s.datos.map((d) => d.valor));
  const colors = [t.accent, t.a2, t.a3, t.ok, '#9B6BFF'];
  // 26/12: en vertical la tarjeta sube y baja de alto; antes tapaba los subtítulos (S057).
  const H = (vertical ? 680 : 440) * u;
  return (
    <AbsoluteFill style={{padding: `${80 * u}px ${110 * u}px ${(vertical ? 370 : 170) * u}px`, justifyContent: 'center'}}>
      <Card t={t} u={u}>
        <div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: 58 * u, marginBottom: 30 * u}}><Rich text={s.titulo} accent={t.accent} /></div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 36 * u, height: H}}>
          {s.datos.map((d, i) => {
            const p = spring({frame: f - 8 - i * 7, fps: 30, config: {damping: 14}});
            return (
              <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
                <div style={{fontFamily: FONT, fontWeight: 900, color: t.ink, fontSize: 44 * u, opacity: p, marginBottom: 10 * u}}>{d.etiqueta_valor || d.valor.toLocaleString('es-AR')}</div>
                <div style={{width: '100%', height: (d.valor / max) * (H - 150 * u) * p, background: colors[i % colors.length], borderRadius: `${16 * u}px ${16 * u}px 0 0`,
                  border: `${4 * u}px solid ${t.ink}`, borderBottom: 'none'}} />
                <div style={{fontFamily: FONT_BODY, fontWeight: 700, color: t.cmuted, fontSize: 32 * u, marginTop: 12 * u, textAlign: 'center'}}>{d.nombre}</div>
              </div>
            );
          })}
        </div>
        {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.cmuted, fontSize: 24 * u, marginTop: 18 * u}}>Fuente: {s.fuente}</div>}
      </Card>
    </AbsoluteFill>
  );
};

const Linea = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, width, vertical} = useUnit();
  const W = width - 340 * u, H = (vertical ? 640 : 400) * u;
  const vals = s.datos.map((d) => d.valor);
  const min = Math.min(0, ...vals), max = Math.max(...vals);
  const pts = s.datos.map((d, i) => [(i / (s.datos.length - 1)) * W, H - ((d.valor - min) / (max - min || 1)) * H]);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const draw = interpolate(f, [8, 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill style={{padding: `${80 * u}px ${110 * u}px ${170 * u}px`, justifyContent: 'center'}}>
      <Card t={t} u={u}>
        <div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: 58 * u, marginBottom: 30 * u}}><Rich text={s.titulo} accent={t.accent} /></div>
        <svg width={W} height={H + 60 * u} style={{overflow: 'visible'}}>
          <line x1="0" y1={H} x2={W} y2={H} stroke={t.cmuted} strokeWidth={3 * u} />
          <path d={path} stroke={t.a3} strokeWidth={10 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - draw} />
          {pts.map((p, i) => (i / (pts.length - 1) <= draw + 0.001) && (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={13 * u} fill={t.accent} stroke={t.ink} strokeWidth={4 * u} />
              <text x={p[0]} y={H + 46 * u} fill={t.cmuted} fontSize={28 * u} textAnchor="middle" fontFamily="Inter" fontWeight="700">{s.datos[i].nombre}</text>
              <text x={p[0]} y={p[1] - 26 * u} fill={t.ink} fontSize={34 * u} textAnchor="middle" fontWeight="800" fontFamily="Lexend">{s.datos[i].etiqueta_valor || s.datos[i].valor}</text>
            </g>
          ))}
        </svg>
        {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.cmuted, fontSize: 24 * u, marginTop: 12 * u}}>Fuente: {s.fuente}</div>}
      </Card>
    </AbsoluteFill>
  );
};

const Comparacion = ({s, t}) => {
  const {u, vertical} = useUnit();
  const col = (c, i, color) => (
    <Rise delay={6 + i * 10} style={{flex: 1}}>
      <div style={{background: '#fff', border: `${5 * u}px solid ${t.ink}`, borderRadius: 30 * u, overflow: 'hidden', boxShadow: `0 ${10 * u}px 0 rgba(20,17,43,0.18)`}}>
        <div style={{background: color, padding: `${18 * u}px ${30 * u}px`, display: 'flex', alignItems: 'center', gap: 18 * u}}>
          {c.icono && <Icono nombre={c.icono} size={70 * u} />}
          <div style={{fontFamily: FONT, fontWeight: 900, color: '#fff', fontSize: 54 * u}}>{c.titulo}</div>
        </div>
        <div style={{padding: `${22 * u}px ${30 * u}px`}}>
          {c.puntos.map((p, k) => <Rise key={k} delay={14 + i * 10 + k * 6}><div style={{fontFamily: FONT_BODY, fontWeight: 600, color: t.ink, fontSize: 38 * u, marginBottom: 12 * u}}>• {p}</div></Rise>)}
        </div>
      </div>
    </Rise>
  );
  return (
    <AbsoluteFill style={{padding: `${70 * u}px ${100 * u}px ${150 * u}px`, justifyContent: 'center'}}>
      {s.titulo && <Rise><div style={{textAlign: 'center', marginBottom: 30 * u}}><Etiqueta t={t} u={u}>{String(s.titulo).replace(/\*/g, '')}</Etiqueta></div></Rise>}
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 40 * u, alignItems: 'stretch'}}>
        {col(s.a, 0, t.a2)}{col(s.b, 1, t.a3)}
      </div>
    </AbsoluteFill>
  );
};

const Lista = ({s, t}) => {
  const {u, vertical} = useUnit();
  const {fps} = useVideoConfig();
  const step = Math.max(10, Math.floor(((s.dur || 6) * fps * 0.65) / s.items.length));
  const iconos = s.iconos_items || [];
  return (
    <AbsoluteFill style={{flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: 30 * u, padding: `${80 * u}px ${110 * u}px ${150 * u}px`}}>
      <Card t={t} u={u} style={{flex: 1.5}}>
        {s.titulo && <div style={{fontFamily: FONT, fontWeight: 900, color: t.ink, fontSize: 58 * u, marginBottom: 26 * u}}><Rich text={s.titulo} accent={t.accent} /></div>}
        {s.items.map((it, i) => (
          <Rise key={i} delay={8 + i * step}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24 * u, marginBottom: 20 * u}}>
              {iconos[i] ? <Icono nombre={iconos[i]} size={76 * u} /> :
                <div style={{minWidth: 70 * u, height: 70 * u, borderRadius: '50%', background: [t.accent, t.a2, t.a3, t.ok][i % 4], color: '#fff', fontFamily: FONT, fontWeight: 900,
                  fontSize: 40 * u, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `${4 * u}px solid ${t.ink}`}}>{i + 1}</div>}
              <div style={{fontFamily: FONT, fontWeight: 700, color: t.ink, fontSize: 46 * u}}><Rich text={it} accent={t.a2} /></div>
            </div>
          </Rise>
        ))}
      </Card>
      {!vertical && <Rise delay={4} style={{flex: 0.7, display: 'flex', justifyContent: 'center'}}><Stickman {...personajeProps({pose: 'señala', flip: true, ...s}, t, 2)} size={430 * u} flip /></Rise>}
    </AbsoluteFill>
  );
};

const LineaTiempo = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, vertical} = useUnit();
  const n = s.hitos.length;
  const prog = interpolate(f, [0, 25 + n * 18], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{padding: `${90 * u}px ${100 * u}px ${170 * u}px`, justifyContent: 'center'}}>
      <Card t={t} u={u}>
        {s.titulo && <div style={{fontFamily: FONT, fontWeight: 900, color: t.ink, fontSize: 56 * u, marginBottom: 50 * u}}><Rich text={s.titulo} accent={t.accent} /></div>}
        <div style={{position: 'relative', display: 'flex', flexDirection: vertical ? 'column' : 'row', justifyContent: 'space-between', gap: 30 * u}}>
          <div style={{position: 'absolute', background: t.ink, borderRadius: 10, ...(vertical ? {left: 18 * u, top: 0, width: 8 * u, height: `${prog * 100}%`} : {top: 16 * u, left: 0, height: 8 * u, width: `${prog * 100}%`})}} />
          {s.hitos.map((h, i) => (
            <Rise key={i} delay={14 + i * 18} style={{flex: 1, position: 'relative', paddingLeft: vertical ? 70 * u : 0, paddingTop: vertical ? 0 : 66 * u}}>
              <div style={{position: 'absolute', left: vertical ? 2 * u : 0, top: vertical ? 4 * u : 0, width: 40 * u, height: 40 * u, borderRadius: '50%', background: [t.accent, t.a2, t.a3, t.ok][i % 4], border: `${5 * u}px solid ${t.ink}`}} />
              <div style={{fontFamily: FONT, fontWeight: 900, color: t.ink, fontSize: 50 * u}}>{h.fecha}</div>
              <div style={{fontFamily: FONT_BODY, fontWeight: 600, color: t.cmuted, fontSize: 32 * u, marginTop: 8 * u, maxWidth: 420 * u}}>{h.texto}</div>
            </Rise>
          ))}
        </div>
      </Card>
    </AbsoluteFill>
  );
};

const Iconos = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, width, vertical} = useUnit();
  const total = s.total || 100, marcados = s.marcados || 1, cols = s.columnas || 10;
  // La grilla tiene que entrar en el ancho real (márgenes 90u + borde y relleno de la tarjeta 53u por lado):
  // en vertical (u = 1,22) 10 columnas de 70u se salían del cuadro (S015, 07/12).
  const libre = width - 2 * 90 * u - 2 * 53 * u;
  const size = Math.min(Math.min(70, 900 / cols) * u, libre / (cols + 0.3 * (cols - 1)));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: `${80 * u}px ${90 * u}px ${(vertical ? 300 : 170) * u}px`}}>
      <Card t={t} u={u} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '100%', boxSizing: 'border-box'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, color: t.ink, fontSize: 58 * u, marginBottom: 34 * u, textAlign: 'center'}}><Rich text={s.titulo} accent={t.a3} /></div>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: size * 0.3}}>
          {Array.from({length: total}).map((_, i) => {
            const on = i < marcados && f > 18 + i * 2;
            const vis = interpolate(f, [i * 0.6, i * 0.6 + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (<svg key={i} width={size} height={size} viewBox="0 0 40 40" style={{opacity: vis, transform: on ? 'scale(1.12)' : undefined}}>
              <circle cx="20" cy="11" r="8" fill={on ? t.a3 : '#C9CBD8'} /><path d="M6 38 Q6 22 20 22 Q34 22 34 38 Z" fill={on ? t.a3 : '#C9CBD8'} /></svg>);
          })}
        </div>
        {s.fuente && <div style={{fontFamily: FONT_BODY, color: t.cmuted, fontSize: 24 * u, marginTop: 24 * u, maxWidth: cols * size * 1.3, textAlign: 'center'}}>Fuente: {s.fuente}</div>}
      </Card>
    </AbsoluteFill>
  );
};

// Personaje solo con globo de diálogo (stickman a color sobre el escenario).
const Personaje = ({s, t}) => {
  const {u, vertical} = useUnit();
  const bubble = useIn(8, 10);
  return (
    <AbsoluteFill style={{flexDirection: vertical ? 'column-reverse' : 'row', justifyContent: 'center', alignItems: 'center', gap: 30 * u,
      padding: `${60 * u}px ${80 * u}px`, paddingBottom: vertical ? 380 * u : 150 * u}}>
      <Rise><Stickman {...personajeProps(s, t)} size={(vertical ? 560 : 560) * u} flip={s.flip} /></Rise>
      {s.globo && (
        <div style={{transform: `scale(${bubble})`, transformOrigin: vertical ? 'bottom center' : 'left center', position: 'relative'}}>
          <Card t={t} u={u} style={{maxWidth: (vertical ? 860 : 820) * u, borderRadius: 46 * u}}>
            <div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: 56 * u, lineHeight: 1.18}}><Rich text={s.globo} accent={t.accent} /></div>
          </Card>
        </div>
      )}
      <IconosFlotantes lista={s.iconos || []} u={u} modo={s.modo_iconos || 'flotar'} />
    </AbsoluteFill>
  );
};

// Diálogo entre dos personajes: { a: {pose, ropa, voz}, b: {...}, habla: "a"|"b", globo }
const Dialogo = ({s, t}) => {
  const {u, vertical} = useUnit();
  const bubble = useIn(6, 10);
  const habla = s.habla || 'a';
  const hablan = {palabras: s.palabras, _lead: s._lead, _semilla: s._semilla, habla_personaje: s.habla_personaje};
  const A = {pose: habla === 'a' ? 'explica' : 'neutral', ...(s.a || {}), ...(habla === 'a' ? hablan : {_semilla: s._semilla})};
  const B = {pose: habla === 'b' ? 'explica' : 'neutral', ...(s.b || {}), ...(habla === 'b' ? hablan : {_semilla: s._semilla})};
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (vertical ? 360 : 110) * u}}>
      {s.globo && (
        <div style={{position: 'absolute', top: (vertical ? 260 : 90) * u, left: habla === 'a' ? 120 * u : undefined, right: habla === 'b' ? 120 * u : undefined,
          transform: `scale(${bubble})`, transformOrigin: habla === 'a' ? 'bottom left' : 'bottom right'}}>
          <Card t={t} u={u} style={{maxWidth: 860 * u, borderRadius: 46 * u}}>
            <div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: 54 * u, lineHeight: 1.18}}><Rich text={s.globo} accent={t.accent} /></div>
          </Card>
        </div>
      )}
      <div style={{display: 'flex', gap: (vertical ? 20 : 260) * u, alignItems: 'flex-end'}}>
        <div style={{transform: `scale(${habla === 'a' ? 1.04 : 0.96})`}}><Stickman {...personajeProps(A, t)} size={(vertical ? 420 : 470) * u} /></div>
        <div style={{transform: `scale(${habla === 'b' ? 1.04 : 0.96})`}}><Stickman {...personajeProps(B, t, 3)} size={(vertical ? 420 : 470) * u} flip /></div>
      </div>
    </AbsoluteFill>
  );
};

// Escenario vivo: el personaje actúa en el fondo ilustrado (camina, corre) con íconos; el texto lo cuentan los subtítulos.
const Escenario = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, width, vertical} = useUnit();
  const {fps} = useVideoConfig();
  const moving = ['camina', 'corre'].includes(s.pose);
  const x = moving ? interpolate(f, [0, (s.dur || 4) * fps], [-0.25, 0.25]) * width : 0;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (vertical ? 380 : 90) * u}}>
      {s.texto && <Rise style={{position: 'absolute', top: (vertical ? 240 : 80) * u}}><Etiqueta t={t} u={u}>{String(s.texto).replace(/\*/g, '')}</Etiqueta></Rise>}
      <div style={{transform: `translateX(${x}px)`}}><Stickman {...personajeProps({pose: 'camina', ...s}, t)} size={(vertical ? 560 : 520) * u} flip={s.flip} /></div>
      <IconosFlotantes lista={s.iconos || []} u={u} modo={s.modo_iconos || 'flotar'} />
    </AbsoluteFill>
  );
};

const Cita = ({s, t}) => {
  const {u} = useUnit();
  return (
    <AbsoluteFill style={{justifyContent: 'center', padding: `${90 * u}px ${150 * u}px ${170 * u}px`}}>
      <Card t={t} u={u}>
        <div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 170 * u, lineHeight: 0.6}}>“</div>
        <Rise delay={6}><div style={{fontFamily: FONT, fontWeight: 700, fontStyle: 'italic', color: t.ink, fontSize: 58 * u, lineHeight: 1.25}}>{s.texto}</div></Rise>
        <Rise delay={18}><div style={{fontFamily: FONT_BODY, color: t.cmuted, fontSize: 34 * u, marginTop: 26 * u}}>— {s.autor}</div></Rise>
      </Card>
    </AbsoluteFill>
  );
};

const Planeta = ({s, t}) => {
  const f = useCurrentFrame();
  const {u} = useUnit();
  const R = 240 * u;
  const ang = (f / (s.velocidad || 60)) * Math.PI;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{position: 'absolute', width: R * 3.2, height: R * 3.2, borderRadius: '50%', border: `${4 * u}px dashed rgba(255,255,255,0.5)`}} />
      <div style={{width: R, height: R, borderRadius: '50%', background: s.color || '#3DB2FF', border: `${6 * u}px solid ${t.ink}`, position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: '15%', top: '20%', width: '40%', height: '30%', borderRadius: '50%', background: '#5DD48A'}} />
        <div style={{position: 'absolute', right: '10%', bottom: '15%', width: '35%', height: '28%', borderRadius: '50%', background: '#5DD48A'}} />
      </div>
      {s.luna !== false && <div style={{position: 'absolute', width: R * 0.3, height: R * 0.3, borderRadius: '50%', background: '#E8E4D8', border: `${5 * u}px solid ${t.ink}`,
        transform: `translate(${Math.cos(ang) * R * 1.6}px, ${Math.sin(ang) * R * 1.6}px)`}} />}
      {s.texto && <div style={{position: 'absolute', bottom: 160 * u}}><Card t={t} u={u}><div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: 54 * u, textAlign: 'center'}}><Rich text={s.texto} accent={t.accent} /></div></Card></div>}
    </AbsoluteFill>
  );
};

const Pregunta = ({s, t}) => {
  const f = useCurrentFrame();
  const {u, vertical} = useUnit();
  const pulse = 1 + Math.sin(f / 8) * 0.02;
  return (
    <AbsoluteFill style={{flexDirection: vertical ? 'column' : 'row', justifyContent: 'center', alignItems: 'center', padding: 90 * u, gap: 30 * u}}>
      <div style={{flex: 1.3, textAlign: vertical ? 'center' : 'left'}}>
        <Rise><Etiqueta t={t} u={u}>{s.etiqueta || 'LA PREGUNTA'}</Etiqueta></Rise>
        <Rise delay={6}><div style={{transform: `scale(${pulse})`, transformOrigin: vertical ? 'center' : 'left', marginTop: 26 * u, fontFamily: FONT, fontWeight: 900, color: '#fff',
          fontSize: 84 * u, lineHeight: 1.06, WebkitTextStroke: `${9 * u}px ${t.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${8 * u}px 0 ${t.ink}`}}><Rich text={s.texto} accent={t.accent} /></div></Rise>
      </div>
      <Rise delay={3} style={{flex: vertical ? 'none' : 0.8, display: 'flex', justifyContent: 'center'}}><Stickman {...personajeProps({pose: 'piensa', ...s}, t)} size={(vertical ? 440 : 480) * u} /></Rise>
      <IconosFlotantes lista={s.iconos || ['pregunta']} u={u} />
    </AbsoluteFill>
  );
};

const Cierre = ({s, t}) => {
  const {u} = useUnit();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 100 * u}}>
      <Pop><div style={{fontFamily: FONT, fontWeight: 900, color: t.accent, fontSize: 150 * u, WebkitTextStroke: `${9 * u}px ${t.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${10 * u}px 0 ${t.ink}`}}>¿Y SI...?</div></Pop>
      <Rise delay={8}><Card t={t} u={u} style={{marginTop: 20 * u}}>
        <div style={{fontFamily: FONT, fontWeight: 800, color: t.ink, fontSize: 48 * u}}>Preguntas que te hacen pensar</div>
        {s.texto && <div style={{fontFamily: FONT_BODY, fontWeight: 600, color: t.cmuted, fontSize: 38 * u, marginTop: 14 * u}}><Rich text={s.texto} accent={t.accent} /></div>}
      </Card></Rise>
      <Rise delay={14}><Stickman {...personajeProps({pose: 'feliz'}, t)} size={330 * u} /></Rise>
    </AbsoluteFill>
  );
};

// Miniatura/portada (imagen fija): diseño propio en render/src/Miniatura.jsx (estándar de miniaturas, orden de Felipe 10/12).

// Escena 3D (Blender): el clip de fondo es el protagonista; encima solo un cartel opcional.
const Escena3D = ({s, t}) => {
  const {u, vertical} = useUnit();
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {s.texto && <Rise style={{position: 'absolute', top: (vertical ? 240 : 80) * u}}><Etiqueta t={t} u={u}>{String(s.texto).replace(/\*/g, '')}</Etiqueta></Rise>}
    </AbsoluteFill>
  );
};

export const SCENES = {
  escena3d: Escena3D,
  gancho: Gancho, miniatura: Miniatura, titulo: Titulo, texto: Texto, numero: Numero, barras: Barras, linea: Linea, comparacion: Comparacion,
  lista: Lista, linea_tiempo: LineaTiempo, iconos: Iconos, personaje: Personaje, dialogo: Dialogo, escenario: Escenario, cita: Cita,
  planeta: Planeta, pregunta: Pregunta, cierre: Cierre,
};
// Escenario por defecto según el tipo (si el guion no lo indica).
export const ESCENARIO_DEF = {planeta: 'espacio', cita: 'interior', barras: 'abstracto', linea: 'abstracto', iconos: 'abstracto', lista: 'interior', comparacion: 'abstracto', numero: 'abstracto', linea_tiempo: 'antiguo'};
