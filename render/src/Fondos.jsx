import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

// Fondos ilustrados flat vector con parallax suave. Escenarios: ciudad, campo, espacio, interior, laboratorio,
// antiguo, oficina, abstracto. Se dibujan en un lienzo 1920x1080 y se escalan para cubrir 16:9 o 9:16.
const Nube = ({x, y, s = 1, c = '#FFFFFF'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <ellipse cx="0" cy="0" rx="90" ry="38" /><ellipse cx="-50" cy="10" rx="60" ry="30" /><ellipse cx="55" cy="12" rx="65" ry="28" />
  </g>
);

const Cielo = ({t, id}) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.cielo[0]} /><stop offset="1" stopColor={t.cielo[1]} /></linearGradient></defs>
    <rect x="-200" y="-200" width="2320" height="1480" fill={`url(#${id})`} />
  </>
);

const Ciudad = ({t, f}) => (
  <>
    <Cielo t={t} id="cc" />
    <circle cx={1560} cy={210} r={110} fill={t.sol} opacity="0.95" />
    <Nube x={(200 + f * 0.6) % 2300 - 200} y={170} s={1.1} />
    <Nube x={(1100 + f * 0.35) % 2300 - 200} y={280} s={0.8} />
    <g transform={`translate(${-(f * 0.15) % 240} 0)`} fill={t.lejos}>
      {Array.from({length: 13}).map((_, i) => <rect key={i} x={i * 180 - 60} y={560 - (i * 73 % 5) * 50} width="150" height="700" rx="6" />)}
    </g>
    <g transform={`translate(${-(f * 0.4) % 300} 0)`}>
      {Array.from({length: 10}).map((_, i) => {
        const h = 300 + (i * 97 % 4) * 70;
        return (
          <g key={i}>
            <rect x={i * 260 - 80} y={1000 - h} width="200" height={h} rx="8" fill={t.cerca} />
            {Array.from({length: Math.floor(h / 90)}).map((__, k) => (
              <g key={k}><rect x={i * 260 - 50} y={1030 - h + k * 80} width="44" height="40" rx="4" fill="#FFE08A" opacity={(i + k) % 3 ? 0.85 : 0.35} />
                <rect x={i * 260 + 30} y={1030 - h + k * 80} width="44" height="40" rx="4" fill="#FFE08A" opacity={(i * k) % 4 ? 0.35 : 0.85} /></g>
            ))}
          </g>
        );
      })}
    </g>
    <rect x="-200" y="960" width="2320" height="400" fill={t.suelo2} />
    <rect x="-200" y="990" width="2320" height="30" fill="#FFFFFF" opacity="0.25" />
  </>
);

const Campo = ({t, f}) => (
  <>
    <Cielo t={t} id="cp" />
    <circle cx={360} cy={230} r={120} fill={t.sol} />
    <Nube x={(900 + f * 0.5) % 2300 - 200} y={200} />
    <Nube x={(1600 + f * 0.3) % 2300 - 200} y={320} s={0.7} />
    <path d={`M -200 700 Q 300 ${520 + Math.sin(f / 90) * 6} 800 690 T 2120 660 V 1300 H -200 Z`} fill={t.lejos} />
    <path d="M -200 820 Q 400 700 1000 830 T 2120 800 V 1300 H -200 Z" fill={t.suelo} />
    <path d="M -200 950 Q 600 880 1200 960 T 2120 940 V 1300 H -200 Z" fill={t.suelo2} />
    {[[180, 780], [1500, 770], [1760, 800]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin((f + i * 30) / 40) * 2})`}>
        <rect x="-12" y="0" width="24" height="90" fill="#8B5A2B" /><circle cx="0" cy="-20" r="60" fill="#38B26B" /><circle cx="-36" cy="6" r="36" fill="#2E9A5B" />
      </g>
    ))}
  </>
);

const Espacio = ({t, f}) => (
  <>
    <Cielo t={t} id="ce" />
    {Array.from({length: 70}).map((_, i) => (
      <circle key={i} cx={(i * 263) % 1920} cy={(i * 137) % 1080} r={1.5 + (i % 3)} fill="#FFFFFF" opacity={0.35 + 0.65 * Math.abs(Math.sin((f + i * 11) / 25))} />
    ))}
    <g transform={`translate(1580 260) rotate(${f / 5})`}><circle r="120" fill="#9B6BFF" /><ellipse rx="190" ry="40" fill="none" stroke="#FFD23F" strokeWidth="12" /></g>
    <circle cx={260} cy={880} r={300} fill="#3DB2FF" /><path d="M120 760 C200 720 260 800 220 860 C180 900 120 880 120 760Z M300 900 C380 880 420 960 360 1010 C300 1010 280 960 300 900Z" fill="#5DD48A" />
    <g transform={`translate(${(f * 2.2) % 2400 - 300} ${300 + Math.sin(f / 30) * 20}) rotate(25)`}>
      <path d="M0 -40 C24 -20 26 20 14 40 L-14 40 C-26 20 -24 -20 0 -40Z" fill="#F6F1E7" /><path d="M-10 40 L0 70 L10 40Z" fill="#FF8A00" />
    </g>
  </>
);

const Interior = ({t, f}) => (
  <>
    <rect x="-200" y="-200" width="2320" height="1480" fill={t.bg} />
    <rect x="-200" y="-200" width="2320" height="900" fill={t.bg2} opacity="0.45" />
    <g transform="translate(1320 160)">
      <rect width="420" height="320" rx="16" fill="#FFFFFF" /><rect x="18" y="18" width="384" height="284" rx="8" fill={t.cielo ? t.cielo[0] : '#7CC8FF'} />
      <Nube x={(120 + f * 0.4) % 420} y={110} s={0.6} /><rect x="202" y="18" width="16" height="284" fill="#FFFFFF" />
    </g>
    <g transform="translate(180 260)"><rect width="360" height="20" rx="6" fill="#8B5A2B" /><rect x="20" y="-90" width="60" height="90" rx="6" fill="#FF5A5F" /><rect x="90" y="-110" width="50" height="110" rx="6" fill="#3D8BFF" /><rect x="150" y="-80" width="70" height="80" rx="6" fill="#FFB020" /><circle cx="290" cy="-40" r="40" fill="#38B26B" /></g>
    <rect x="-200" y="860" width="2320" height="500" fill="#C9A27A" /><rect x="-200" y="860" width="2320" height="18" fill="#A9835E" />
    <g transform="translate(1700 620)"><rect x="-12" y="0" width="24" height="240" fill="#8B5A2B" /><path d="M-90 0 H90 L60 -110 H-60 Z" fill="#FFD23F" /></g>
  </>
);

const Laboratorio = ({t, f}) => (
  <>
    <rect x="-200" y="-200" width="2320" height="1480" fill="#E6F2FF" />
    {Array.from({length: 9}).map((_, i) => <rect key={i} x={i * 240 - 100} y={-200} width="4" height="1100" fill="#D2E4F7" />)}
    <rect x="-200" y="760" width="2320" height="40" fill="#9AA3B5" /><rect x="-200" y="800" width="2320" height="600" fill="#C4CCDA" />
    {[[260, '#38D39F'], [420, '#FF5A5F'], [1500, '#9B6BFF'], [1660, '#3DB2FF']].map(([x, c], i) => (
      <g key={i} transform={`translate(${x} 760)`}>
        <path d="M-20 -150 H20 V-90 L60 0 H-60 L-20 -90 Z" fill="#FFFFFF" stroke="#7C8598" strokeWidth="5" />
        <path d="M-46 -30 H46 L60 0 H-60 Z" fill={c} />
        <circle cx={-10 + Math.sin((f + i * 10) / 8) * 6} cy={-50 - ((f * 1.5 + i * 20) % 80)} r="7" fill={c} opacity="0.7" />
      </g>
    ))}
  </>
);

const Antiguo = ({t, f}) => (
  <>
    <Cielo t={t} id="ca" />
    <circle cx={1500} cy={260} r={130} fill={t.sol} />
    <path d="M -200 760 Q 500 700 1100 770 T 2120 740 V 1300 H -200 Z" fill="#E9C98B" />
    <g transform="translate(420 380)" fill="#F3E3C3">
      <path d="M-40 0 L520 0 L240 -120 Z" fill="#E7D2A8" /><rect x="-40" y="0" width="560" height="40" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-20 + i * 100} y="40" width="40" height="340" fill={i % 2 ? '#F3E3C3' : '#EAD7B2'} />)}
      <rect x="-60" y="380" width="600" height="40" />
    </g>
    <path d="M -200 950 Q 700 900 1300 960 T 2120 940 V 1300 H -200 Z" fill="#D9B676" />
  </>
);

const Abstracto = ({t, f}) => (
  <>
    <rect x="-200" y="-200" width="2320" height="1480" fill={t.bg} />
    <circle cx={300 + Math.sin(f / 50) * 30} cy={260} r={260} fill={t.a2} opacity="0.18" />
    <circle cx={1640} cy={820 + Math.cos(f / 60) * 30} r={320} fill={t.accent} opacity="0.18" />
    <rect x={1400} y={120} width="220" height="220" rx="40" fill={t.a3} opacity="0.16" transform={`rotate(${f / 4} 1510 230)`} />
    {Array.from({length: 24}).map((_, i) => (
      <circle key={i} cx={(i * 211 + f * (0.3 + (i % 4) * 0.1)) % 2000 - 40} cy={(i * 167) % 1080} r={6 + (i % 4) * 3} fill={[t.accent, t.a2, t.a3, t.ok][i % 4]} opacity="0.35" />
    ))}
  </>
);

const ESC = {ciudad: Ciudad, campo: Campo, espacio: Espacio, interior: Interior, oficina: Interior, laboratorio: Laboratorio, antiguo: Antiguo, abstracto: Abstracto};
export const ESCENARIOS = Object.keys(ESC);

export const Fondo = ({t, escenario, intensidad = 1}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const E = ESC[escenario] || ESC[t.escenario] || Abstracto;
  // Cubre todo el cuadro: en vertical se agranda y se centra (se ve la parte central del escenario).
  const scale = Math.max(width / 1920, height / 1080);
  const dx = (width - 1920 * scale) / 2;
  const dy = (height - 1080 * scale) / 2;
  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${dx} ${dy}) scale(${scale})`} opacity={intensidad}><E t={t} f={f} /></g>
      </svg>
    </AbsoluteFill>
  );
};
