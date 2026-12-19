import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Icono} from './Iconos.jsx';

// Personaje stickman a color, estilo flat vector (original de la marca). "Curio" es el protagonista:
// cabeza grande, cuerpo de palito grueso con remera de color, expresiones y poses.
// Props: pose, color (remera), piel, pelo, objeto (ícono en la mano), expresion, size, flip, quieto,
// forma (peinado: 0 corto, 1 rulos, 2 largo, 3 pelado, 4 gorra, 5 rodete), anteojos, voz ({palabras, lead}).
// 16/12 (Felipe): "que parezca que está hablando moviendo la boca, y que se vaya moviendo corporalmente (brazos, piernas)":
// con `voz` la boca se abre y cierra mientras suena cada palabra (tiempos reales de Whisper) y los brazos gesticulan.

// Apertura de la boca (0..1) en el cuadro f según los tiempos de las palabras (segundos desde que arranca el audio).
const FPS_ST = 30;
const apertura = (voz, f) => {
  if (!voz || !voz.palabras || !voz.palabras.length) return {abre: 0, hablando: 0};
  const t = (f - (voz.lead || 0)) / FPS_ST;
  let abre = 0, hablando = 0;
  for (const p of voz.palabras) {
    if (t >= p.t0 - 0.03 && t <= p.t1 + 0.03) {
      const k = (t - p.t0) / Math.max(0.08, p.t1 - p.t0);
      const sil = Math.max(1, Math.round(String(p.w || '').length / 3));   // ~1 apertura por sílaba
      abre = 0.25 + 0.75 * Math.abs(Math.sin(k * Math.PI * sil));
    }
    if (t >= p.t0 - 0.2 && t <= p.t1 + 0.35) hablando = 1;
  }
  return {abre, hablando};
};
const POSES = {
  neutral: {a: [[-38, 70], [38, 70]], l: [[-26, 118], [26, 118]]},
  piensa: {a: [[-38, 70], [22, 0]], l: [[-26, 118], [26, 118]]},
  sorpresa: {a: [[-70, -36], [70, -36]], l: [[-34, 118], [34, 118]]},
  señala: {a: [[-38, 70], [96, 6]], l: [[-26, 118], [26, 118]]},
  camina: {a: null, l: null},
  triste: {a: [[-20, 82], [20, 82]], l: [[-18, 120], [18, 120]]},
  feliz: {a: [[-76, -20], [76, -20]], l: [[-30, 118], [30, 118]]},
  explica: {a: [[-62, 30], [80, -10]], l: [[-26, 118], [26, 118]]},
  sostiene: {a: [[-46, 20], [46, 20]], l: [[-26, 118], [26, 118]]},
  corre: {a: null, l: null},
};

export const Stickman = ({pose = 'neutral', color = '#3D8BFF', piel = '#F2C7A5', pelo = '#2B1E16', objeto, expresion,
  size = 420, flip = false, ink = '#1D1A2B', accent = '#FFB020', quieto = false, forma = 0, anteojos = false, voz = null}) => {
  const f0 = useCurrentFrame();
  const f = quieto ? 0 : f0;
  const {abre, hablando} = quieto ? {abre: 0, hablando: 0} : apertura(voz, f0);
  const s = size / 400;
  const breathe = Math.sin(f / 12) * 3;
  const blink = f % 96 > 92 ? 0.12 : 1;
  const w = Math.sin(f / (pose === 'corre' ? 3 : 5));
  let {a, l} = POSES[pose] || POSES.neutral;
  if (pose === 'camina' || pose === 'corre') {
    const k = pose === 'corre' ? 1.4 : 1;
    a = [[-40 * w * k, 66], [40 * w * k, 66]];
    l = [[-34 * w * k, 116], [34 * w * k, 116]];
  }
  // Gestos al hablar: brazos que acompañan, peso que pasa de una pierna a la otra y cabeza que asiente.
  if (hablando && pose !== 'camina' && pose !== 'corre') {
    a = [[a[0][0] + Math.sin(f / 9) * 8, a[0][1] + Math.cos(f / 11) * 10], [a[1][0] + Math.sin(f / 6) * 16, a[1][1] - Math.abs(Math.sin(f / 7)) * 22]];
    l = [[l[0][0] + Math.sin(f / 23) * 6, l[0][1]], [l[1][0] + Math.sin(f / 23) * 6, l[1][1]]];
  }
  const nod = hablando ? Math.sin(f / 8) * 3 : 0;
  const jump = pose === 'feliz' && !quieto ? Math.abs(Math.sin(f / 7)) * -18 : 0;
  const expr = expresion || ({sorpresa: 'sorpresa', triste: 'triste', feliz: 'feliz', piensa: 'piensa'}[pose] || 'sonrisa');
  const hand = a[1];
  const shoulder = [0, -52];
  const W = 16;
  return (
    <svg width={size} height={size * 1.3} viewBox="-200 -270 400 520" style={{transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible'}}>
      <ellipse cx="0" cy={244} rx={70} ry={12} fill="rgba(0,0,0,0.14)" />
      <g transform={`translate(0 ${breathe + jump})`} strokeLinecap="round" strokeLinejoin="round">
        {/* piernas */}
        <g stroke={ink} strokeWidth={W} fill="none">
          <path d={`M -10 80 L ${l[0][0]} ${l[0][1] + 110}`} />
          <path d={`M 10 80 L ${l[1][0]} ${l[1][1] + 110}`} />
        </g>
        <ellipse cx={l[0][0] - 8} cy={l[0][1] + 114} rx="20" ry="10" fill={ink} />
        <ellipse cx={l[1][0] + 8} cy={l[1][1] + 114} rx="20" ry="10" fill={ink} />
        {/* torso (remera) */}
        <path d="M -42 -60 Q 0 -76 42 -60 L 36 88 Q 0 98 -36 88 Z" fill={color} />
        <path d="M -42 -60 Q 0 -76 42 -60 L 40 -30 Q 0 -40 -40 -30 Z" fill="rgba(255,255,255,0.18)" />
        {/* brazos */}
        <g stroke={piel} strokeWidth={W} fill="none">
          <path d={`M -34 ${shoulder[1]} L ${a[0][0]} ${a[0][1] - 40}`} />
          <path d={`M 34 ${shoulder[1]} L ${hand[0]} ${hand[1] - 40}`} />
        </g>
        <circle cx={a[0][0]} cy={a[0][1] - 40} r="12" fill={piel} />
        <circle cx={hand[0]} cy={hand[1] - 40} r="12" fill={piel} />
        {pose === 'piensa' && <path d={`M ${hand[0]} ${hand[1] - 40} L 14 -118`} stroke={piel} strokeWidth={W} strokeLinecap="round" />}
        {objeto && <g transform={`translate(${hand[0] - 40} ${hand[1] - 130})`}><Icono nombre={objeto} size={80} /></g>}
        {/* cabeza (asiente al hablar) */}
        <g transform={`rotate(${nod} 0 -100)`}>
        {forma === 2 && <path d="M -74 -170 Q -92 -60 -60 -40 L -50 -120 Z M 74 -170 Q 92 -60 60 -40 L 50 -120 Z" fill={pelo} />}
        <circle cx="0" cy="-150" r="70" fill={piel} />
        {(forma === 0 || forma === 2) && <path d="M -70 -160 Q -66 -232 0 -228 Q 66 -232 70 -160 Q 50 -196 0 -192 Q -50 -196 -70 -160Z" fill={pelo} />}
        {forma === 1 && <g fill={pelo}>{[-56, -34, -11, 12, 35, 56].map((x, k) => <circle key={k} cx={x} cy={-196 - (k % 2) * 10 + Math.abs(x) * 0.22} r="24" />)}</g>}
        {forma === 3 && <path d="M -70 -150 Q -72 -176 -62 -184 L -58 -150 Z M 70 -150 Q 72 -176 62 -184 L 58 -150 Z" fill={pelo} />}
        {forma === 4 && <g><path d="M -72 -168 Q -66 -236 0 -234 Q 66 -236 72 -168 Z" fill={accent} /><path d="M 40 -172 Q 110 -176 118 -160 L 56 -160 Z" fill={accent} /><path d="M -72 -168 L 72 -168" stroke={ink} strokeWidth="5" /></g>}
        {forma === 5 && <g fill={pelo}><path d="M -70 -160 Q -66 -232 0 -228 Q 66 -232 70 -160 Q 50 -196 0 -192 Q -50 -196 -70 -160Z" /><circle cx="0" cy="-238" r="26" /></g>}
        <circle cx="-30" cy="-118" r="11" fill="#FF9AA2" opacity="0.6" />
        <circle cx="30" cy="-118" r="11" fill="#FF9AA2" opacity="0.6" />
        {/* ojos */}
        <ellipse cx="-24" cy="-152" rx="8" ry={11 * blink} fill={ink} />
        <ellipse cx="24" cy="-152" rx="8" ry={11 * blink} fill={ink} />
        {expr === 'sorpresa' && <><ellipse cx="-24" cy="-152" rx="12" ry={15 * blink} fill="#fff" /><circle cx="-24" cy="-150" r="7" fill={ink} /><ellipse cx="24" cy="-152" rx="12" ry={15 * blink} fill="#fff" /><circle cx="24" cy="-150" r="7" fill={ink} /></>}
        {expr === 'cansado' && <g><path d="M -36 -160 L -12 -160 L -12 -150 Q -24 -146 -36 -150 Z M 12 -160 L 36 -160 L 36 -150 Q 24 -146 12 -150 Z" fill={piel} />
          <path d="M -36 -158 L -12 -158 M 12 -158 L 36 -158" stroke={ink} strokeWidth="5" /><path d="M -34 -136 Q -24 -130 -14 -136 M 14 -136 Q 24 -130 34 -136" stroke="#8A6BB5" strokeWidth="5" fill="none" opacity="0.8" /></g>}
        {/* cejas */}
        {expr === 'triste' && <path d="M -36 -176 L -14 -168 M 36 -176 L 14 -168" stroke={ink} strokeWidth="6" />}
        {expr === 'piensa' && <path d="M -36 -172 L -14 -176 M 14 -180 L 36 -174" stroke={ink} strokeWidth="6" />}
        {expr === 'sorpresa' && <path d="M -36 -182 Q -24 -192 -12 -182 M 12 -182 Q 24 -192 36 -182" stroke={ink} strokeWidth="6" fill="none" />}
        {/* boca: hablando se abre según la sílaba (lip-sync); si no, la expresión */}
        {anteojos && <g stroke={ink} strokeWidth="5" fill="rgba(255,255,255,0.25)"><circle cx="-24" cy="-152" r="19" /><circle cx="24" cy="-152" r="19" /><path d="M -5 -152 L 5 -152" /></g>}
        {abre > 0 && <g><ellipse cx="0" cy="-112" rx={13 + abre * 4} ry={3 + abre * 13} fill={ink} /><ellipse cx="0" cy={-106 + (1 - abre) * 4} rx={7 + abre * 2} ry={1 + abre * 4} fill="#FF7A8A" /></g>}
        {!abre && expr === 'sonrisa' && <path d="M -20 -118 Q 0 -102 20 -118" stroke={ink} strokeWidth="6" fill="none" />}
        {!abre && expr === 'feliz' && <path d="M -24 -122 Q 0 -90 24 -122 Z" fill={ink} />}
        {!abre && expr === 'sorpresa' && <ellipse cx="0" cy="-112" rx="12" ry="15" fill={ink} />}
        {!abre && expr === 'triste' && <path d="M -18 -108 Q 0 -122 18 -108" stroke={ink} strokeWidth="6" fill="none" />}
        {!abre && expr === 'piensa' && <path d="M -14 -114 L 16 -118" stroke={ink} strokeWidth="6" />}
        {!abre && expr === 'cansado' && <path d="M -16 -112 Q 0 -118 16 -110" stroke={ink} strokeWidth="6" fill="none" />}
        </g>
        {/* marca: ? en la remera */}
        <text x="0" y="22" fontSize="56" fontWeight="900" textAnchor="middle" fill={accent} fontFamily="Lexend" opacity="0.95">?</text>
      </g>
      {pose === 'piensa' && !quieto && (
        <g opacity={interpolate(f % 60, [0, 30, 60], [0.35, 1, 0.35])} fill="#FFFFFF" stroke={ink} strokeWidth="3">
          <circle cx="92" cy="-226" r="8" /><circle cx="118" cy="-250" r="12" /><circle cx="156" cy="-268" r="18" />
        </g>
      )}
      {pose === 'sorpresa' && (
        <g stroke={accent} strokeWidth="8" strokeLinecap="round" opacity={quieto ? 1 : 0.6 + Math.sin(f / 4) * 0.4}>
          <path d="M -104 -230 L -128 -254 M 104 -230 L 128 -254 M 0 -244 L 0 -272" />
        </g>
      )}
    </svg>
  );
};
