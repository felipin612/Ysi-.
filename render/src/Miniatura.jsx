import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {FONT} from './themes.js';
import {Stickman} from './Stickman.jsx';
import {Icono} from './Iconos.jsx';

// ---------------------------------------------------------------------------------------------
// MINIATURAS / PORTADAS · estándar obligatorio (orden de Felipe, correo 10/12 18:00 ART).
// 3 reglas: (1) UNA SOLA IDEA: un protagonista visual claro, nada de relleno; flecha solo si dirige la mirada.
//           (2) POCAS PALABRAS: 2–3 palabras enormes, gruesas, que complementan el título (no lo repiten).
//           (3) ELEMENTO QUE DESTACA: protagonista grande, contraste fuerte con un fondo simple, color estratégico.
// Sin plantilla única: 6 composiciones × 10 paletas × tema del video. El diseño sale de meta.miniatura:
//   composicion: heroe | personaje | numero | versus | flecha | zoom | titular | centro | reaccion | diagonal | archivo (19/12)
//   patron (fondo): rayos | puntos | cuadricula | ondas | liso (por semilla si falta) · giro (titular) · sello (archivo: texto del sello rojo)
//   protagonista (o objeto_grande): ícono principal · objeto_b: 2.º ícono (solo versus) · numero: cifra (composición numero)
//   paleta: espacio | historia | dinero | naturaleza | cuerpo | tecnologia | argentina | misterio | alerta | sol
//   fondo: "liso" (por defecto, degradé simple con halo detrás del protagonista) | "escenario" (deja ver el escenario del tema, atenuado)
//   pose: emoción del personaje (personaje: protagonista; heroe/zoom: personaje chico que reacciona, opcional)
//   imagen: "portadas/S062" (27/12, C006): arte propio SIN texto a cuadro completo, render/public/<imagen>_v.jpg (9:16) y _h.jpg (16:9); reemplaza fondo y protagonista
//   lado: "derecha" (protagonista a la derecha, por defecto) | "izquierda"; separador (versus): "vs" | "flecha"
// Control automático: pipeline/miniatura_check.py (reglas + vista en celular). Detalle: research/r010_miniaturas.md
// ---------------------------------------------------------------------------------------------

export const PALETAS = {
  espacio: {bg: '#141A5C', bg2: '#3B2D96', halo: '#FFB020', acento: '#FFD23F'},
  historia: {bg: '#6E2410', bg2: '#C2571A', halo: '#FFD58A', acento: '#FFD23F'},
  dinero: {bg: '#0C5234', bg2: '#1F9E5A', halo: '#FFF06A', acento: '#FFE45C'},
  naturaleza: {bg: '#0B5F66', bg2: '#16A3A8', halo: '#FFF4B0', acento: '#FFB020'},
  cuerpo: {bg: '#9E0F3A', bg2: '#E83F6F', halo: '#FFE0EA', acento: '#FFE45C'},
  tecnologia: {bg: '#08264A', bg2: '#1565C0', halo: '#3DD6F5', acento: '#3DD6F5'},
  argentina: {bg: '#1F6FB8', bg2: '#74ACDF', halo: '#FFFFFF', acento: '#FFD23F'},
  misterio: {bg: '#240C47', bg2: '#5B2A9E', halo: '#FF5A5F', acento: '#FF6B6B'},
  alerta: {bg: '#A8231A', bg2: '#FF6B3D', halo: '#FFE45C', acento: '#FFE45C'},
  sol: {bg: '#F2A100', bg2: '#FFD23F', halo: '#FFFFFF', acento: '#E0444A'},
};
// Paleta automática según el protagonista (si el guion no la fija): identidad propia por temática.
const PAL_DE = {
  espacio: ['planeta', 'estrella', 'luna', 'cohete', 'telescopio', 'sol'],
  historia: ['escudo', 'espada', 'casco', 'corona', 'castillo', 'piramide', 'pergamino', 'mapa_antiguo', 'columna', 'canon', 'barco', 'bandera'],
  dinero: ['dinero', 'moneda', 'billetes', 'bolsa_dinero', 'banco', 'calculadora', 'alcancia', 'tarjeta', 'precio', 'grafico', 'sube', 'baja'],
  naturaleza: ['arbol', 'gota', 'pulpo', 'pez', 'tiburon', 'medusa', 'langosta', 'cangrejo', 'caracol', 'almeja', 'flamenco', 'pajaro', 'gato', 'perro', 'dinosaurio', 'volcan', 'nube', 'hielo'],
  cuerpo: ['corazon', 'cerebro', 'ojo', 'adn', 'bacteria', 'pildora', 'zzz', 'cama'],
  tecnologia: ['telefono', 'bombilla', 'rayo', 'atomo', 'molecula', 'microscopio', 'iman', 'ciencia', 'avion', 'fabrica', 'termometro'],
  argentina: ['mate', 'termo', 'yerba', 'parrilla', 'bife', 'chorizo', 'empanada', 'alfajor', 'bandera_arg', 'mapa_arg', 'sol_mayo', 'pelota'],
  misterio: ['pregunta', 'lupa', 'huella', 'llave', 'reloj_arena', 'vela', 'rata_topo'],
  alerta: ['fuego', 'alerta', 'exclamacion', 'cruz'],
};
export const paletaDe = (s) => {
  if (s.paleta && PALETAS[s.paleta]) return s.paleta;
  const p = s.protagonista || s.objeto_grande;
  for (const [k, l] of Object.entries(PAL_DE)) if (l.includes(p)) return k;
  const h = [...String(s.texto || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
  return Object.keys(PALETAS)[h % 10];
};

// *palabra* = color de acento.
const Rich = ({text, accent}) => String(text ?? '').split(/(\*[^*]+\*)/g).map((p, i) =>
  p.startsWith('*') && p.endsWith('*') ? <span key={i} style={{color: accent}}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>);

// Tamaño de letra que llena la caja sin cortar palabras (máx. 3 líneas). Mismo cálculo que usa miniatura_check.py.
export const tamTexto = (texto, boxW, max) => {
  const plain = String(texto || '').replace(/\*/g, '').toUpperCase();
  const words = plain.split(/\s+/).filter(Boolean);
  const longest = Math.max(...words.map((w) => w.length), 1);
  const perLine = Math.max(longest, Math.ceil(plain.length / Math.min(3, Math.max(1, words.length))));
  return Math.min(max, boxW / (perLine * 0.68));
};

const Titular = ({s, p, ink, w, max, align, color = '#fff', acento}) => {
  const fs = tamTexto(s.texto, w, max);
  return (
    <div style={{width: w, textAlign: align}}>
      {s.etiqueta && <div style={{display: 'inline-block', marginBottom: fs * 0.18, background: p.acento, color: ink, fontFamily: FONT, fontWeight: 900,
        fontSize: Math.max(44, fs * 0.3), padding: `${fs * 0.05}px ${fs * 0.2}px`, borderRadius: 14, border: `6px solid ${ink}`, transform: 'rotate(-2deg)'}}>{s.etiqueta}</div>}
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 0.95, color, textTransform: 'uppercase', letterSpacing: -1,
        WebkitTextStroke: `${Math.max(12, fs * 0.09)}px ${ink}`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.07}px 0 ${ink}`}}>
        <Rich text={s.texto} accent={acento || p.acento} />
      </div>
    </div>
  );
};

// Ancho y tope de letra del titular por composición (16:9). miniatura_check.py usa la misma tabla (CAJA_TEXTO).
export const CAJA = {versus: [0.9, 230], titular: [0.92, 300], reaccion: [0.92, 250], centro: [0.86, 210], diagonal: [0.66, 210], archivo: [0.46, 220]};

// Protagonista: ícono enorme con contorno blanco y sombra dura (se despega del fondo).
const Prota = ({nombre, size, rot = 0, ink}) => (
  <div style={{filter: `drop-shadow(0 0 ${size * 0.025}px #fff) drop-shadow(0 0 ${size * 0.02}px #fff) drop-shadow(${size * 0.03}px ${size * 0.04}px 0 ${ink}99)`,
    transform: `rotate(${rot}deg)`}}>
    <Icono nombre={nombre} size={size} />
  </div>
);

// 19/12 (correo de Felipe "MINIATURAS": el feed se ve repetitivo): el fondo ya no es siempre rayos. patron: rayos | puntos | cuadricula |
// ondas | liso | papel (archivo, sepia). Sin patrón explícito se elige por semilla, así dos piezas seguidas casi nunca coinciden.
export const PATRONES = ['rayos', 'puntos', 'cuadricula', 'ondas', 'liso'];
const Patron = ({tipo, cx, cy}) => {
  if (tipo === 'liso') return null;
  if (tipo === 'puntos') return <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.16}}>
    <defs><pattern id="pt" width="64" height="64" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="9" fill="#fff" /><circle cx="48" cy="48" r="9" fill="#fff" /></pattern></defs>
    <rect width="100%" height="100%" fill="url(#pt)" /></svg>;
  if (tipo === 'cuadricula') return <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.12}}>
    <defs><pattern id="cg" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M90 0 L0 0 0 90" fill="none" stroke="#fff" strokeWidth="4" /></pattern></defs>
    <rect width="100%" height="100%" fill="url(#cg)" /></svg>;
  if (tipo === 'ondas') return <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, opacity: 0.14}}>
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M-5 ${i * 13} Q 25 ${i * 13 - 8} 50 ${i * 13} T 105 ${i * 13}`} stroke="#fff" strokeWidth="2.2" fill="none" />)}</svg>;
  if (tipo === 'papel') return <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(90,60,20,0.07) 0 3px, transparent 3px 46px)'}} />;
  return <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.13}} viewBox="0 0 100 100" preserveAspectRatio="none">
    {Array.from({length: 12}).map((_, i) => {
      const a1 = (i * 30) * Math.PI / 180, a2 = (i * 30 + 12) * Math.PI / 180;
      return <path key={i} d={`M${cx} ${cy} L${cx + Math.cos(a1) * 160} ${cy + Math.sin(a1) * 160} L${cx + Math.cos(a2) * 160} ${cy + Math.sin(a2) * 160} Z`} fill="#fff" />;
    })}
  </svg>;
};

const Fondo = ({p, cx, cy, escenario, split, patron = 'rayos', solido}) => (
  <AbsoluteFill>
    {split
      ? <AbsoluteFill style={{background: `linear-gradient(105deg, ${p.bg} 0 50%, ${PALETAS[split].bg} 50% 100%)`}} />
      : solido ? <AbsoluteFill style={{background: solido}} />
      : <AbsoluteFill style={{background: escenario
          ? `radial-gradient(circle at ${cx}% ${cy}%, ${p.halo}cc 0%, ${p.bg2}88 30%, ${p.bg}dd 75%)`
          : `radial-gradient(circle at ${cx}% ${cy}%, ${p.halo} 0%, ${p.bg2} 26%, ${p.bg} 72%)`}} />}
    {!split && <Patron tipo={patron} cx={cx} cy={cy} />}
    {/* viñeta: oscurece bordes para que el centro de interés destaque */}
    <AbsoluteFill style={{boxShadow: 'inset 0 0 220px 40px rgba(0,0,0,0.35)'}} />
  </AbsoluteFill>
);

const Flecha = ({x1, y1, x2, y2, color, ink, w}) => {
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25, my = (y1 + y2) / 2 + Math.abs(x2 - x1) * 0.3;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const h = w * 2.6;
  const p1 = [x2 - Math.cos(ang - 0.5) * h, y2 - Math.sin(ang - 0.5) * h], p2 = [x2 - Math.cos(ang + 0.5) * h, y2 - Math.sin(ang + 0.5) * h];
  const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  return (
    <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width="100%" height="100%">
      <path d={d} stroke={ink} strokeWidth={w + 14} fill="none" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={`M${x2} ${y2} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} Z`} fill={color} stroke={ink} strokeWidth={10} strokeLinejoin="round" />
    </svg>
  );
};

export const Miniatura = ({s, t}) => {
  const {width: W, height: H} = useVideoConfig();
  const V = H > W;
  const comp = s.composicion || (s.numero ? 'numero' : s.objeto_b ? 'versus' : s.pose && !(s.protagonista || s.objeto_grande) ? 'personaje' : 'heroe');
  const izq = s.lado === 'izquierda';
  const pal = paletaDe(s);
  const p = PALETAS[pal];
  const ink = t.ink || '#14112B';
  const prota = s.protagonista || s.objeto_grande || 'pregunta';
  // 16/12 (Felipe: personajes que varían y expresiones que llaman la atención): sin tono/peinado/forma explícitos, el
  // personaje de la portada sale distinto en cada pieza (semilla = idea/texto de la miniatura).
  const sem = String(s.idea || s.texto || '').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 0);
  const pj = {pose: s.pose || 'sorpresa', color: s.color || p.acento, piel: t.piel?.[(s.tono ?? (sem >> 1)) % (t.piel?.length || 1)] || '#F2C7A5',
    pelo: t.pelo?.[(s.peinado ?? (sem >> 2)) % (t.pelo?.length || 1)] || '#2B1E16', forma: s.forma ?? ((sem >> 3) % 6), anteojos: s.anteojos ?? ((sem >> 4) % 4 === 1),
    expresion: s.expresion, ink, accent: p.acento, quieto: true};
  // Posición del protagonista (en % del cuadro) para el halo y la composición.
  const cx = V ? 50 : (izq ? 30 : 70), cy = V ? 64 : 52;
  const caja = CAJA[comp] || [0.48, 230];
  const textW = V ? W * 0.9 : W * caja[0];
  const textMax = V ? 210 : caja[1];
  // Patrón de fondo: explícito o por semilla (cambia de una pieza a otra).
  const patron = s.patron || (comp === 'archivo' ? 'papel' : PATRONES[(sem >> 5) % PATRONES.length]);
  let textoPropio = false; // true cuando la composición dibuja su propio titular (cinta, banda)
  let textoArriba = false;
  const textPos = V
    ? {left: W * 0.05, top: H * 0.07}
    : comp === 'versus' || comp === 'titular' || comp === 'reaccion' ? {left: W * (1 - caja[0]) / 2, top: H * 0.04}
    : comp === 'archivo' ? {left: izq ? W * 0.04 : W * 0.5, top: H * 0.5, transform: 'translateY(-50%)'}
    : {left: izq ? W * 0.49 : W * 0.04, top: H * 0.5, transform: 'translateY(-50%)'};
  const base = V ? W : H; // lado corto: escala de los elementos
  const capa = (style, children) => <div style={{position: 'absolute', ...style}}>{children}</div>;
  let cuerpo = null;

  if (comp === 'titular') {
    // Texto gigante arriba a todo el ancho; el protagonista asoma enorme desde abajo, centrado. Sin personaje.
    textoArriba = true;
    const sz = V ? W * 0.9 : H * 0.8;
    cuerpo = capa({left: (W - sz) / 2, top: V ? H * 0.55 : H * 0.52}, <Prota nombre={prota} size={sz} rot={s.giro ?? 0} ink={ink} />);
  } else if (comp === 'centro') {
    // Protagonista en el centro con halo; el titular va en una cinta inclinada que cruza el cuadro abajo.
    textoPropio = true;
    const sz = V ? W * 0.85 : H * 0.7;
    const fs = tamTexto(s.texto, (V ? W * 0.78 : W * caja[0]), V ? 170 : caja[1]); // 26/12: en vertical la cinta cortaba el texto (S057)
    cuerpo = <>
      {capa({left: (W - sz) / 2, top: V ? H * 0.22 : H * 0.03}, <Prota nombre={prota} size={sz} rot={0} ink={ink} />)}
      {capa({left: -W * 0.05, right: -W * 0.05, top: V ? H * 0.66 : H * 0.68, transform: `rotate(${izq ? 3 : -3}deg)`, background: ['misterio', 'sol'].includes(pal) ? '#FFD23F' : p.acento, /* 31/12: el acento rojo no se leía sobre cinta coral (S069) */
        borderTop: `12px solid ${ink}`, borderBottom: `12px solid ${ink}`, padding: `${fs * 0.12}px 0`, textAlign: 'center'},
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 0.95, color: ink, textTransform: 'uppercase', letterSpacing: -1, maxWidth: W * 0.84, margin: '0 auto'}}>
          <Rich text={s.texto} accent="#D7263D" /></div>)}
      {s.etiqueta && capa({left: W * 0.04, top: H * 0.05, transform: 'rotate(-4deg)', background: '#fff', color: ink, fontFamily: FONT, fontWeight: 900,
        fontSize: base * 0.07, padding: `${base * 0.01}px ${base * 0.03}px`, borderRadius: 16, border: `8px solid ${ink}`}, s.etiqueta)}
    </>;
  } else if (comp === 'reaccion') {
    // Primer plano: la cara del personaje enorme abajo al centro reacciona; el texto arriba a todo el ancho.
    textoArriba = true;
    const S = V ? W * 1.9 : H * 1.75, k = S / 400;
    const hx = V ? W * 0.5 : W * (izq ? 0.36 : 0.5), hy = V ? H * 0.74 : H * 0.8;
    cuerpo = <>
      {capa({left: hx - S / 2, top: hy - 120 * k}, <div style={{filter: `drop-shadow(0 0 12px #fff) drop-shadow(16px 20px 0 ${ink}88)`}}>
        <Stickman {...pj} size={S} flip={izq} /></div>)}
      {(s.protagonista || s.objeto_grande) && capa(V ? {right: W * 0.03, top: H * 0.4} : {[izq ? 'left' : 'right']: W * 0.08, top: H * 0.5},
        <Prota nombre={prota} size={base * 0.4} rot={izq ? 10 : -10} ink={ink} />)}
    </>;
  } else if (comp === 'diagonal') {
    // Banda diagonal de color que parte el cuadro; el titular va sobre la banda y el protagonista enorme detrás, en una esquina.
    textoPropio = true;
    const sz = V ? W * 0.95 : H * 0.95;
    const fs = tamTexto(s.texto, (V ? W * 0.86 : W * caja[0]), V ? 170 : caja[1]);
    cuerpo = <>
      {capa(V ? {left: W * 0.02, top: H * 0.04} : {[izq ? 'right' : 'left']: -H * 0.12, top: -H * 0.12}, <Prota nombre={prota} size={sz} rot={izq ? 12 : -12} ink={ink} />)}
      {capa({left: '50%', top: V ? '68%' : '66%', width: W * 1.4, transform: `translate(-50%,-50%) rotate(${izq ? 9 : -9}deg)`, background: ink,
        padding: `${fs * 0.16}px 0`, textAlign: 'center', boxShadow: `0 0 0 14px ${p.acento}`},
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 0.95, color: '#fff', textTransform: 'uppercase', letterSpacing: -1,
          ...(V ? {width: W * 0.88, margin: '0 auto'} : {})}}>
          <Rich text={s.texto} accent={p.acento} /></div>)}
      {s.etiqueta && capa({[izq ? 'left' : 'right']: W * 0.04, bottom: H * 0.05, background: p.acento, color: ink, fontFamily: FONT, fontWeight: 900,
        fontSize: base * 0.07, padding: `${base * 0.008}px ${base * 0.03}px`, borderRadius: 14, border: `8px solid ${ink}`, transform: 'rotate(-3deg)'}, s.etiqueta)}
    </>;
  } else if (comp === 'archivo') {
    // Documento de archivo: papel sepia, foto tipo polaroid inclinada con el protagonista y sello rojo. Para historia.
    const fw = V ? W * 0.8 : H * 0.78;
    const tinta = '#3B2412';
    cuerpo = <>
      {capa(V ? {left: (W - fw) / 2, top: H * 0.42} : {[izq ? 'right' : 'left']: W * 0.05, top: H * 0.1},
        <div style={{width: fw, padding: fw * 0.05, paddingBottom: fw * 0.16, background: '#FBF7EE', transform: `rotate(${izq ? 4 : -4}deg)`,
          boxShadow: `18px 22px 0 rgba(59,36,18,0.35)`, border: `4px solid ${tinta}`}}>
          <div style={{width: '100%', height: fw * 0.9, background: `radial-gradient(circle, ${p.halo} 0%, ${p.bg2} 45%, ${p.bg} 100%)`, display: 'flex',
            alignItems: 'center', justifyContent: 'center', filter: 'sepia(0.35) contrast(1.1)'}}><Prota nombre={prota} size={fw * 0.78} ink={ink} /></div>
        </div>)}
      {s.sello && capa(V ? {right: W * 0.05, top: H * 0.38} : {[izq ? 'right' : 'left']: W * (0.05 + 0) + fw * 0.04, top: H * 0.72},
        <div style={{border: `10px solid #C0392B`, color: '#C0392B', borderRadius: 18, fontFamily: FONT, fontWeight: 900, fontSize: base * 0.075,
          padding: `${base * 0.005}px ${base * 0.025}px`, transform: 'rotate(-14deg)', opacity: 0.9, textTransform: 'uppercase', background: 'rgba(251,247,238,0.6)'}}>{s.sello}</div>)}
    </>;
  } else if (comp === 'versus') {
    const b = s.objeto_b || 'pregunta';
    const sz = V ? W * 0.62 : H * 0.62;
    const y = V ? null : H * 0.33;
    cuerpo = V ? <>
      {capa({left: W * 0.02, top: H * 0.36}, <Prota nombre={prota} size={sz} rot={-6} ink={ink} />)}
      {capa({right: W * 0.02, top: H * 0.62}, <Prota nombre={b} size={sz} rot={6} ink={ink} />)}
    </> : <>
      {capa({left: W * 0.08, top: y}, <Prota nombre={prota} size={sz} rot={-6} ink={ink} />)}
      {capa({right: W * 0.08, top: y}, <Prota nombre={b} size={sz} rot={6} ink={ink} />)}
    </>;
    const sep = s.separador === 'flecha' ? '→' : 'VS';
    cuerpo = <>{cuerpo}{capa({left: '50%', top: V ? '60%' : '64%', transform: 'translate(-50%,-50%) rotate(-6deg)'},
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: base * 0.2, color: p.acento, WebkitTextStroke: `16px ${ink}`, paintOrder: 'stroke fill'}}>{sep}</div>)}</>;
  } else if (comp === 'numero') {
    const num = String(s.numero || '?');
    const fs = Math.min(base * 0.62, (V ? W * 0.92 : W * 0.5) / (num.length * 0.62));
    cuerpo = <>
      {capa(V ? {left: 0, right: 0, top: H * 0.42, textAlign: 'center'} : {[izq ? 'left' : 'right']: W * 0.03, top: H * 0.5, transform: 'translateY(-50%)'},
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 0.9, color: p.acento, WebkitTextStroke: `${fs * 0.06}px ${ink}`, paintOrder: 'stroke fill',
          textShadow: `0 ${fs * 0.05}px 0 ${ink}`, letterSpacing: -fs * 0.03}}>{num}</div>)}
      {(s.protagonista || s.objeto_grande) && capa(V ? {right: W * 0.04, top: H * 0.74} : {[izq ? 'left' : 'right']: W * 0.36, bottom: H * 0.04},
        <Prota nombre={prota} size={base * (V ? 0.36 : 0.32)} rot={10} ink={ink} />)}
    </>;
  } else if (comp === 'personaje') {
    const sz = V ? W * 0.95 : H * 0.98;
    cuerpo = <>
      {capa(V ? {left: W * 0.02, top: H * 0.38} : {[izq ? 'left' : 'right']: W * 0.08, top: H * 0.04},
        <div style={{filter: `drop-shadow(0 0 10px #fff) drop-shadow(14px 18px 0 ${ink}88)`}}><Stickman {...pj} size={sz} flip={izq} /></div>)}
      {(s.protagonista || s.objeto_grande) && capa(V ? {right: W * 0.02, top: H * 0.5} : {[izq ? 'left' : 'right']: W * 0.005, top: H * 0.06},
        <Prota nombre={prota} size={base * 0.42} rot={-8} ink={ink} />)}
    </>;
  } else if (comp === 'zoom') {
    const sz = V ? W * 1.25 : H * 1.35;
    cuerpo = <>
      {capa(V ? {left: W * -0.12, top: H * 0.38} : {[izq ? 'left' : 'right']: -H * 0.32, top: -H * 0.1}, <Prota nombre={prota} size={sz} rot={izq ? 10 : -10} ink={ink} />)}
      {s.pose && capa(V ? {left: W * 0.02, bottom: H * 0.02} : {[izq ? 'right' : 'left']: W * 0.02, bottom: -H * 0.02},
        <Stickman {...pj} size={base * 0.4} flip={izq} />)}
    </>;
  } else {
    // heroe (por defecto) y flecha: protagonista grande con halo; en "flecha" una flecha lleva la mirada del texto al protagonista.
    const sz = comp === 'flecha' ? (V ? W * 0.7 : H * 0.66) : (V ? W * 0.86 : H * 0.8);
    const left = V ? (W - sz) / 2 : (izq ? W * 0.3 - sz / 2 : W * 0.7 - sz / 2);
    const top = V ? H * 0.64 - sz / 2 : H * 0.52 - sz / 2;
    cuerpo = <>
      {capa({left, top}, <Prota nombre={prota} size={sz} rot={izq ? 6 : -6} ink={ink} />)}
      {comp === 'flecha' && <>
        {capa({left: left + sz * 0.02, top: top + sz * 0.02, width: sz * 0.96, height: sz * 0.96, borderRadius: '50%', border: `${base * 0.018}px solid ${p.acento}`,
          boxShadow: `0 0 0 10px ${ink}`}, null)}
        <Flecha ink={ink} color={p.acento} w={base * 0.03}
          x1={V ? W * 0.5 : (izq ? W * 0.62 : W * 0.36)} y1={V ? H * 0.34 : H * 0.86}
          x2={V ? left + sz * 0.5 : (izq ? left + sz * 0.9 : left + sz * 0.1)} y2={V ? top - sz * 0.02 : top + sz * 0.86} />
      </>}
      {s.pose && comp !== 'flecha' && capa(V ? {left: W * 0.0, bottom: H * 0.0} : {[izq ? 'left' : 'right']: W * 0.0, bottom: -H * 0.03},
        <Stickman {...pj} size={base * 0.42} flip={!izq} />)}
    </>;
  }

  if (s.imagen) {
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: p.bg}}>
        <Img src={staticFile(`${s.imagen}_${V ? 'v' : 'h'}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
        <AbsoluteFill style={{background: V ? 'linear-gradient(180deg, rgba(10,6,30,0.55) 0%, transparent 32%)' : `linear-gradient(${izq ? 270 : 90}deg, rgba(10,6,30,0.6) 0%, transparent 55%)`}} />
        {capa(V ? {left: W * 0.05, top: H * 0.06} : {[izq ? 'right' : 'left']: W * 0.04, top: H * 0.5, transform: 'translateY(-50%)'}, <Titular s={s} p={p} ink={ink} w={V ? W * 0.9 : W * 0.46} max={V ? 230 : 230} align={V ? 'center' : 'left'} />)}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo p={p} cx={comp === 'titular' || comp === 'centro' || comp === 'reaccion' ? 50 : cx} cy={comp === 'titular' || comp === 'reaccion' ? 90 : cy}
        escenario={s.fondo === 'escenario'} patron={patron} solido={comp === 'archivo' ? 'radial-gradient(circle at 50% 45%, #F3E6C8 0%, #E2CC9E 70%, #C9AE7A 100%)' : null}
        split={comp === 'versus' ? (s.paleta_b && PALETAS[s.paleta_b] ? s.paleta_b : (pal === 'misterio' ? 'alerta' : 'misterio')) : null} />
      {cuerpo}
      {!textoPropio && capa(textPos, <Titular s={s} p={p} ink={comp === 'archivo' ? '#3B2412' : ink} w={textW} max={textMax}
        align={V || comp === 'versus' || textoArriba ? 'center' : 'left'} color={comp === 'archivo' ? '#FBF7EE' : '#fff'} acento={comp === 'archivo' ? '#E2483A' : null} />)}
    </AbsoluteFill>
  );
};
