import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

// Personaje de palitos original de la marca ("Curio"): cabeza redonda con un signo de pregunta en la frente.
// Poses: neutral, piensa, sorpresa, señala, camina, triste, feliz.
export const Stickman = ({pose = 'neutral', color = '#1D1A2B', accent = '#E08A00', size = 420, flip = false}) => {
  const f = useCurrentFrame();
  const breathe = Math.sin(f / 12) * 2;
  const blink = f % 90 > 86 ? 0.15 : 1;
  const walk = Math.sin(f / 5);
  const s = size / 400;

  const arms = {
    neutral: [[-55, 60], [55, 60]],
    piensa: [[-55, 60], [18, -8]],
    sorpresa: [[-70, -50], [70, -50]],
    señala: [[-55, 60], [95, 0]],
    camina: [[-40 * walk, 60], [40 * walk, 60]],
    triste: [[-30, 75], [30, 75]],
    feliz: [[-75, -30], [75, -30]],
  }[pose] || [[-55, 60], [55, 60]];
  const legs = pose === 'camina' ? [[-35 * walk, 110], [35 * walk, 110]] : [[-35, 110], [35, 110]];
  const mouth = {sorpresa: 'o', triste: 'sad', feliz: 'happy'}[pose] || 'flat';

  return (
    <svg width={size} height={size * 1.3} viewBox="-200 -260 400 520" style={{transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible'}}>
      <g transform={`translate(0 ${breathe})`} stroke={color} strokeWidth={10 / s > 14 ? 14 : 10} strokeLinecap="round" fill="none">
        {/* cabeza */}
        <circle cx="0" cy="-150" r="62" fill="#FFFFFF" fillOpacity="0.0" />
        <circle cx="0" cy="-150" r="62" />
        {/* ojos */}
        <ellipse cx="-22" cy="-158" rx="6" ry={9 * blink} fill={color} stroke="none" />
        <ellipse cx="22" cy="-158" rx="6" ry={9 * blink} fill={color} stroke="none" />
        {/* boca */}
        {mouth === 'flat' && <path d="M -18 -125 L 18 -125" />}
        {mouth === 'o' && <circle cx="0" cy="-122" r="9" />}
        {mouth === 'sad' && <path d="M -18 -118 Q 0 -132 18 -118" />}
        {mouth === 'happy' && <path d="M -20 -130 Q 0 -110 20 -130" />}
        {/* marca: pequeño ? en la frente */}
        <text x="0" y="-180" fontSize="34" fontWeight="800" textAnchor="middle" fill={accent} stroke="none" fontFamily="Lexend">?</text>
        {/* cuerpo */}
        <path d="M 0 -88 L 0 40" />
        {/* brazos */}
        <path d={`M 0 -60 L ${arms[0][0]} ${arms[0][1] - 60 + 30}`} />
        <path d={`M 0 -60 L ${arms[1][0]} ${arms[1][1] - 60 + 30}`} />
        {pose === 'piensa' && <path d="M 18 -38 L 10 -112" />}
        {/* piernas */}
        <path d={`M 0 40 L ${legs[0][0]} ${legs[0][1] + 40}`} />
        <path d={`M 0 40 L ${legs[1][0]} ${legs[1][1] + 40}`} />
      </g>
      {pose === 'piensa' && (
        <g opacity={interpolate(f % 60, [0, 30, 60], [0.3, 1, 0.3])} fill={accent}>
          <circle cx="90" cy="-210" r="8" /><circle cx="115" cy="-235" r="12" /><circle cx="150" cy="-255" r="16" />
        </g>
      )}
    </svg>
  );
};
