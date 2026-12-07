import {ILU} from './Ilustraciones.jsx';
import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Biblioteca de íconos flat vector originales (viewBox 0 0 100 100). Colores planos con una sombra de un tono.
const I = {
  dinero: () => (<g><rect x="8" y="26" width="84" height="48" rx="6" fill="#38B26B" /><rect x="14" y="32" width="72" height="36" rx="4" fill="#5DD48A" /><circle cx="50" cy="50" r="12" fill="#2E8F55" /><text x="50" y="57" fontSize="20" fontWeight="900" textAnchor="middle" fill="#E9FFF1" fontFamily="Lexend">$</text></g>),
  moneda: () => (<g><circle cx="50" cy="52" r="38" fill="#E0A100" /><circle cx="50" cy="48" r="38" fill="#FFC83D" /><circle cx="50" cy="48" r="28" fill="#FFD966" /><text x="50" y="60" fontSize="34" fontWeight="900" textAnchor="middle" fill="#C98A00" fontFamily="Lexend">$</text></g>),
  bombilla: () => (<g><circle cx="50" cy="40" r="28" fill="#FFD23F" /><circle cx="42" cy="32" r="8" fill="#FFF3B8" /><rect x="38" y="64" width="24" height="10" rx="3" fill="#9AA3B5" /><rect x="40" y="76" width="20" height="8" rx="3" fill="#7C8598" /></g>),
  cerebro: () => (<g><path d="M30 70 C10 66 10 40 24 34 C22 18 44 12 50 22 C56 12 78 18 76 34 C90 40 90 66 70 70 C66 82 34 82 30 70Z" fill="#FF8FB1" /><path d="M50 24 V76 M34 40 C42 44 42 52 34 56 M66 40 C58 44 58 52 66 56" stroke="#E0628A" strokeWidth="4" fill="none" strokeLinecap="round" /></g>),
  reloj: () => (<g><circle cx="50" cy="52" r="36" fill="#3D8BFF" /><circle cx="50" cy="52" r="28" fill="#FFFFFF" /><path d="M50 52 V32 M50 52 L64 60" stroke="#1D1A2B" strokeWidth="5" strokeLinecap="round" /><rect x="42" y="8" width="16" height="8" rx="3" fill="#3D8BFF" /></g>),
  globo: () => (<g><circle cx="50" cy="50" r="38" fill="#3DB2FF" /><path d="M28 30 C40 26 44 38 36 44 C30 48 34 58 26 62 C18 52 18 38 28 30Z M58 22 C70 24 80 36 78 48 C70 46 66 54 58 52 C52 44 62 38 56 30Z M56 64 C64 60 70 66 66 76 C58 80 52 72 56 64Z" fill="#5DD48A" /></g>),
  casa: () => (<g><path d="M14 48 L50 16 L86 48 Z" fill="#FF5A5F" /><rect x="22" y="46" width="56" height="40" fill="#FFE2B8" /><rect x="42" y="60" width="16" height="26" fill="#A0522D" /><rect x="28" y="54" width="10" height="10" fill="#7CC8FF" /><rect x="62" y="54" width="10" height="10" fill="#7CC8FF" /></g>),
  auto: () => (<g><path d="M10 62 L18 44 Q22 36 32 36 L66 36 Q74 36 80 44 L90 62 Z" fill="#FF5A5F" /><rect x="8" y="58" width="84" height="16" rx="6" fill="#E0444A" /><rect x="28" y="42" width="18" height="12" rx="2" fill="#CDEBFF" /><rect x="52" y="42" width="18" height="12" rx="2" fill="#CDEBFF" /><circle cx="28" cy="76" r="9" fill="#1D1A2B" /><circle cx="72" cy="76" r="9" fill="#1D1A2B" /></g>),
  pan: () => (<g><path d="M14 60 C14 34 86 34 86 60 L80 76 L20 76 Z" fill="#E0A458" /><path d="M30 48 L36 58 M48 44 L52 56 M64 46 L66 58" stroke="#B9783A" strokeWidth="4" strokeLinecap="round" /></g>),
  corazon: () => (<path d="M50 84 C20 64 10 46 16 32 C22 18 42 16 50 32 C58 16 78 18 84 32 C90 46 80 64 50 84Z" fill="#FF5A5F" />),
  rayo: () => (<path d="M56 8 L22 56 L46 56 L38 92 L78 40 L54 40 Z" fill="#FFD23F" stroke="#E0A100" strokeWidth="3" strokeLinejoin="round" />),
  libro: () => (<g><rect x="14" y="20" width="72" height="60" rx="4" fill="#3D8BFF" /><rect x="20" y="20" width="60" height="54" fill="#FFFFFF" /><path d="M50 20 V74" stroke="#CFD6E6" strokeWidth="3" /><path d="M26 34 H44 M26 44 H44 M56 34 H74 M56 44 H74" stroke="#B6C0D6" strokeWidth="3" /></g>),
  cohete: () => (<g><path d="M50 8 C66 22 68 48 62 70 L38 70 C32 48 34 22 50 8Z" fill="#F6F1E7" /><circle cx="50" cy="38" r="8" fill="#3D8BFF" /><path d="M38 56 L24 74 L38 70 Z M62 56 L76 74 L62 70 Z" fill="#FF5A5F" /><path d="M42 72 L50 94 L58 72 Z" fill="#FF8A00" /></g>),
  lupa: () => (<g><circle cx="42" cy="42" r="26" fill="#CDEBFF" stroke="#3D8BFF" strokeWidth="8" /><path d="M62 62 L86 86" stroke="#1D1A2B" strokeWidth="12" strokeLinecap="round" /></g>),
  grafico: () => (<g><rect x="10" y="14" width="80" height="72" rx="8" fill="#FFFFFF" /><rect x="20" y="54" width="12" height="22" fill="#3D8BFF" /><rect x="38" y="42" width="12" height="34" fill="#38D39F" /><rect x="56" y="30" width="12" height="46" fill="#FFB020" /><path d="M20 44 L44 32 L60 36 L80 20" stroke="#FF5A5F" strokeWidth="4" fill="none" /></g>),
  baja: () => (<g><rect x="10" y="14" width="80" height="72" rx="8" fill="#FFFFFF" /><path d="M20 26 L42 44 L56 38 L80 70" stroke="#FF5A5F" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M66 70 H82 V54" stroke="#FF5A5F" strokeWidth="7" fill="none" strokeLinecap="round" /></g>),
  sube: () => (<g><rect x="10" y="14" width="80" height="72" rx="8" fill="#FFFFFF" /><path d="M20 72 L42 54 L56 60 L80 28" stroke="#22B573" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M66 28 H82 V44" stroke="#22B573" strokeWidth="7" fill="none" strokeLinecap="round" /></g>),
  estrella: () => (<path d="M50 8 L61 36 L92 38 L68 58 L76 88 L50 72 L24 88 L32 58 L8 38 L39 36 Z" fill="#FFD23F" stroke="#E0A100" strokeWidth="3" strokeLinejoin="round" />),
  fuego: () => (<g><path d="M50 90 C24 88 18 62 30 46 C32 58 40 60 40 52 C40 36 50 26 50 10 C66 24 82 44 78 64 C76 80 66 90 50 90Z" fill="#FF8A00" /><path d="M50 88 C38 86 36 72 44 64 C46 72 52 72 52 64 C60 70 64 84 50 88Z" fill="#FFD23F" /></g>),
  gota: () => (<path d="M50 10 C64 32 78 48 78 64 C78 80 66 90 50 90 C34 90 22 80 22 64 C22 48 36 32 50 10Z" fill="#3DB2FF" />),
  arbol: () => (<g><rect x="44" y="56" width="12" height="34" fill="#8B5A2B" /><circle cx="50" cy="40" r="28" fill="#38B26B" /><circle cx="36" cy="50" r="16" fill="#2E9A5B" /><circle cx="64" cy="50" r="16" fill="#2E9A5B" /></g>),
  telefono: () => (<g><rect x="28" y="8" width="44" height="84" rx="8" fill="#1D1A2B" /><rect x="32" y="16" width="36" height="62" rx="3" fill="#7CC8FF" /><circle cx="50" cy="85" r="3" fill="#6E6890" /></g>),
  check: () => (<g><circle cx="50" cy="50" r="40" fill="#22B573" /><path d="M30 50 L44 64 L72 36" stroke="#FFFFFF" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>),
  cruz: () => (<g><circle cx="50" cy="50" r="40" fill="#FF5A5F" /><path d="M34 34 L66 66 M66 34 L34 66" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" /></g>),
  pregunta: () => (<g><circle cx="50" cy="50" r="40" fill="#FFB020" /><text x="50" y="68" fontSize="54" fontWeight="900" textAnchor="middle" fill="#FFFFFF" fontFamily="Lexend">?</text></g>),
  alerta: () => (<g><path d="M50 10 L92 86 L8 86 Z" fill="#FFD23F" stroke="#E0A100" strokeWidth="4" strokeLinejoin="round" /><rect x="46" y="36" width="8" height="28" rx="3" fill="#1D1A2B" /><circle cx="50" cy="74" r="5" fill="#1D1A2B" /></g>),
  escudo: () => (<path d="M50 8 L84 20 V48 C84 70 68 84 50 92 C32 84 16 70 16 48 V20 Z" fill="#3D8BFF" stroke="#2A63C2" strokeWidth="4" />),
  llave: () => (<g><circle cx="32" cy="50" r="18" fill="none" stroke="#FFB020" strokeWidth="10" /><path d="M48 50 H90 M76 50 V64 M86 50 V60" stroke="#FFB020" strokeWidth="10" strokeLinecap="round" /></g>),
  trofeo: () => (<g><path d="M28 14 H72 V36 C72 54 60 62 50 62 C40 62 28 54 28 36 Z" fill="#FFC83D" /><path d="M28 22 H14 C14 40 24 44 30 44 M72 22 H86 C86 40 76 44 70 44" stroke="#FFC83D" strokeWidth="6" fill="none" /><rect x="44" y="62" width="12" height="14" fill="#E0A100" /><rect x="30" y="76" width="40" height="10" rx="3" fill="#8B5A2B" /></g>),
  ojo: () => (<g><path d="M8 50 C26 22 74 22 92 50 C74 78 26 78 8 50Z" fill="#FFFFFF" stroke="#1D1A2B" strokeWidth="4" /><circle cx="50" cy="50" r="16" fill="#3D8BFF" /><circle cx="50" cy="50" r="7" fill="#1D1A2B" /><circle cx="55" cy="45" r="4" fill="#FFFFFF" /></g>),
  planeta: () => (<g><circle cx="50" cy="50" r="30" fill="#9B6BFF" /><ellipse cx="50" cy="52" rx="46" ry="12" fill="none" stroke="#FFD23F" strokeWidth="6" /><circle cx="40" cy="40" r="6" fill="#B79BFF" /></g>),
  luna: () => (<g><circle cx="50" cy="50" r="36" fill="#E8E4D8" /><circle cx="38" cy="40" r="7" fill="#CFC9B8" /><circle cx="60" cy="60" r="9" fill="#CFC9B8" /><circle cx="62" cy="34" r="4" fill="#CFC9B8" /></g>),
  sol: () => (<g>{Array.from({length: 8}).map((_, i) => <rect key={i} x="47" y="4" width="6" height="16" rx="3" fill="#FFB020" transform={`rotate(${i * 45} 50 50)`} />)}<circle cx="50" cy="50" r="26" fill="#FFD23F" /></g>),
  personas: () => (<g><circle cx="30" cy="34" r="12" fill="#FF8A3D" /><path d="M12 84 C12 60 48 60 48 84Z" fill="#FF8A3D" /><circle cx="70" cy="34" r="12" fill="#3D8BFF" /><path d="M52 84 C52 60 88 60 88 84Z" fill="#3D8BFF" /></g>),
  balanza: () => (<g><path d="M50 14 V80 M24 30 H76" stroke="#1D1A2B" strokeWidth="5" strokeLinecap="round" /><path d="M24 30 L12 56 H36 Z M76 30 L64 56 H88 Z" fill="#FFB020" /><rect x="34" y="80" width="32" height="8" rx="3" fill="#1D1A2B" /></g>),
  bandera: () => (<g><path d="M22 10 V92" stroke="#6E6890" strokeWidth="6" strokeLinecap="round" /><path d="M25 14 H80 L68 30 L80 46 H25 Z" fill="#FF5A5F" /></g>),
  calendario: () => (<g><rect x="12" y="18" width="76" height="70" rx="8" fill="#FFFFFF" stroke="#1D1A2B" strokeWidth="4" /><rect x="12" y="18" width="76" height="18" rx="6" fill="#FF5A5F" /><text x="50" y="76" fontSize="32" fontWeight="900" textAnchor="middle" fill="#1D1A2B" fontFamily="Lexend">31</text></g>),
  fabrica: () => (<g><path d="M10 88 V46 L30 58 V46 L50 58 V46 L70 58 V22 H84 V88 Z" fill="#9AA3B5" /><rect x="22" y="68" width="12" height="10" fill="#FFD23F" /><rect x="44" y="68" width="12" height="10" fill="#FFD23F" /><rect x="66" y="68" width="12" height="10" fill="#FFD23F" /></g>),
  ciencia: () => (<g><path d="M40 10 H60 M44 10 V40 L18 84 Q16 90 22 90 H78 Q84 90 82 84 L56 40 V10" fill="#CDEBFF" stroke="#1D1A2B" strokeWidth="4" strokeLinejoin="round" /><path d="M26 72 H74 L80 86 H20 Z" fill="#38D39F" /><circle cx="44" cy="62" r="4" fill="#38D39F" /><circle cx="56" cy="54" r="3" fill="#38D39F" /></g>),
};
export const ICONOS = [...Object.keys(I), ...Object.keys(ILU)];
export const iconoBase = (n) => I[n];

export const Icono = ({nombre, size = 120, style}) => {
  const C = I[nombre] || ILU[nombre] || I.pregunta;
  return <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', ...style}}><C /></svg>;
};

// Íconos que aparecen con rebote y flotan alrededor del contenido.
// modo: 'flotar' (alrededor), 'lluvia' (caen), 'fila' (en línea abajo).
export const IconosFlotantes = ({lista = [], modo = 'flotar', u = 1, quieto = false}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  if (!lista.length) return null;
  const pos = [[0.1, 0.18], [0.86, 0.2], [0.08, 0.72], [0.88, 0.7], [0.5, 0.1], [0.22, 0.45], [0.78, 0.45]];
  return (
    <>
      {lista.slice(0, 7).map((n, i) => {
        const p = quieto ? 1 : spring({frame: f - 4 - i * 5, fps, config: {damping: 9, mass: 0.6}});
        let x, y, rot;
        if (modo === 'lluvia') {
          const sp = 7 + (i % 3) * 2;
          x = ((i * 0.37 + 0.08) % 0.9) * width;
          y = (((f * sp + i * 260) % (height + 300)) - 200);
          rot = Math.sin((f + i * 20) / 12) * 20;
        } else if (modo === 'fila') {
          x = width * (0.5 + (i - (lista.length - 1) / 2) * 0.14) - 60 * u;
          y = height * 0.74 + Math.sin((f + i * 9) / 10) * 8;
          rot = 0;
        } else {
          x = pos[i][0] * width - 70 * u;
          y = pos[i][1] * height + Math.sin((f + i * 15) / 14) * 14;
          rot = Math.sin((f + i * 30) / 25) * 10;
        }
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${p}) rotate(${rot}deg)`,
            filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.12))'}}>
            <Icono nombre={n} size={140 * u} />
          </div>
        );
      })}
    </>
  );
};
