// Estilos visuales de ¿Y SI...?. Orden de Felipe (03/12): flat motion, vector plano, stickman a color.
// Rotación obligatoria entre estos 3 temas (R03). Todos comparten la firma de marca (¿? ámbar, Lexend).
export const BRAND = {
  ambar: '#FFB020', indigo: '#14112B', crema: '#F6F1E7', cian: '#3DD6F5', coral: '#FF5A5F', verde: '#38D39F',
};

const base = {
  cmuted: '#5E6280',
  piel: ['#F2C7A5', '#D9A07A', '#A8704C', '#7A4B32'],
  ropa: ['#FF5A5F', '#3D8BFF', '#38D39F', '#FFB020', '#9B6BFF', '#FF8A3D'],
  pelo: ['#2B1E16', '#5A3A22', '#C98A3B', '#1D1A2B'],
};

export const THEMES = {
  // Flat vector de día: cielo celeste, colores saturados, tarjetas blancas.
  flat: {
    ...base, nombre: 'flat', escenario: 'ciudad',
    cielo: ['#7CC8FF', '#CDEBFF'], suelo: '#6BCB77', suelo2: '#4FAF5C', lejos: '#9DB8E8', cerca: '#5F7FD1',
    bg: '#CDEBFF', bg2: '#7CC8FF', text: '#14112B', muted: '#4B4F6B', card: '#FFFFFF',
    accent: '#FF8A00', a2: '#3D8BFF', a3: '#FF5A5F', ok: '#22B573', ink: '#1D1A2B', sol: '#FFD23F',
  },
  // Stickman a color sobre fondos pastel cálidos.
  stickman: {
    ...base, nombre: 'stickman', escenario: 'campo',
    cielo: ['#FFD9A8', '#FFF1DD'], suelo: '#9ED36A', suelo2: '#7DBA4C', lejos: '#F4B183', cerca: '#E58E5A',
    bg: '#FFF1DD', bg2: '#FFD9A8', text: '#1D1A2B', muted: '#5E5470', card: '#FFFFFF',
    accent: '#E8590C', a2: '#2F80ED', a3: '#E0444A', ok: '#1F9E70', ink: '#1D1A2B', sol: '#FFB020',
  },
  // Flat vector de noche: azul profundo (nunca negro), luces cálidas. Para espacio, historia y misterio.
  noche: {
    ...base, nombre: 'noche', escenario: 'espacio',
    cielo: ['#1B2A6B', '#3A4FA8'], suelo: '#2E3A7A', suelo2: '#242E63', lejos: '#3F4E9C', cerca: '#2A3577',
    bg: '#22306E', bg2: '#3A4FA8', text: '#FFFFFF', muted: '#C6CDF2', card: '#FFFFFF',
    accent: '#FFB020', a2: '#3DD6F5', a3: '#FF6B6B', ok: '#5AD1A0', ink: '#14112B', sol: '#FFE08A',
  },
  // Neón de datos (13/12: Felipe pidió tomar como referencia el estilo de @proyecto_atom; versión PROPIA inspirada
  // en su idea de "datos en neón", sin copiar dibujos, textos ni paleta): ciudad de noche violeta profundo (nunca
  // negro), acentos cian y magenta. Para dinero, comparaciones y cifras (numero/barras/linea).
  neon: {
    ...base, nombre: 'neon', escenario: 'ciudad',
    cielo: ['#160E3A', '#2B1A66'], suelo: '#1F1650', suelo2: '#180F40', lejos: '#3A2A85', cerca: '#2A1C68',
    bg: '#1A1145', bg2: '#2B1A66', text: '#FFFFFF', muted: '#CFC6FF', card: '#FFFFFF',
    accent: '#2EF2FF', a2: '#FF3DCB', a3: '#FFE14D', ok: '#4DFF9A', ink: '#120A33', sol: '#FF3DCB',
  },
};
// Compatibilidad con guiones anteriores.
THEMES.infografia = THEMES.flat;
THEMES.cine = THEMES.noche;

export const FONT = "'Lexend', sans-serif";
export const FONT_BODY = "'Inter', sans-serif";
