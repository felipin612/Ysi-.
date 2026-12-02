// Estilos visuales de ¿Y SI...?. La rotación es obligatoria (regla R03): nunca dos largos seguidos con el mismo tema.
// Todos comparten la firma de marca (¿? ámbar y tipografía Lexend) para que el canal se reconozca.
export const BRAND = {
  ambar: '#FFB020',
  indigo: '#14112B',
  crema: '#F6F1E7',
  cian: '#3DD6F5',
  coral: '#FF5A5F',
  verde: '#38D39F',
};

export const THEMES = {
  // Motion graphics 2D plano: fondos de color sólido, formas geométricas, mucho contraste.
  flat: {
    bg: '#1B1640', bg2: '#26205A', text: '#F6F1E7', muted: '#A9A3D9',
    accent: BRAND.ambar, a2: BRAND.cian, a3: BRAND.coral, ok: BRAND.verde,
    shapes: true, grain: false, ink: '#F6F1E7',
  },
  // Stickman sobre papel: fondo crema, trazo de tinta, toques de color.
  stickman: {
    bg: '#F6F1E7', bg2: '#ECE4D3', text: '#1D1A2B', muted: '#6E6880',
    accent: '#E08A00', a2: '#1E8FB0', a3: '#E0444A', ok: '#1F9E70',
    shapes: false, grain: true, ink: '#1D1A2B',
  },
  // Infografía de datos: fondo claro frío y gráficos protagonistas (finanzas, economía).
  infografia: {
    bg: '#EEF3F8', bg2: '#DCE6F0', text: '#0F1B2D', muted: '#5B6B80',
    accent: '#F29D00', a2: '#1769E0', a3: '#E5484D', ok: '#12A66A',
    shapes: true, grain: false, ink: '#0F1B2D',
  },
  // Cinemático oscuro: negro profundo, viñeta, luz cálida (historia, misterios, espacio).
  cine: {
    bg: '#07070C', bg2: '#141420', text: '#F2EDE4', muted: '#8E8A9C',
    accent: BRAND.ambar, a2: '#7AA7FF', a3: '#FF6B4A', ok: '#5AD1A0',
    shapes: false, grain: true, ink: '#F2EDE4', vignette: true,
  },
};

export const FONT = "'Lexend', sans-serif";
export const FONT_BODY = "'Inter', sans-serif";
