// Convierte los dibujos propios de render/src/Iconos.jsx e Ilustraciones.jsx a SVG sueltos (web/dibujos/iconos.json)
// para que el motor 2D use los MISMOS nombres que el storyboard e ilustraciones.py. Correr al agregar dibujos:
//   cd render && npm ci && node ../motor2d/herramientas_iconos.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const render = path.resolve(here, '../render');
const req = createRequire(path.join(render, 'package.json'));
const esbuild = req('esbuild');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ico-'));
const ent = path.join(render, '_ico_tmp.jsx'), ico = path.join(render, 'src/_ico_src.jsx');
fs.writeFileSync(ico, fs.readFileSync(path.join(render, 'src/Iconos.jsx'), 'utf8').replace(/^const I = \{/m, 'export const I = {'));
fs.writeFileSync(ent, `import React from 'react'; import {renderToStaticMarkup} from 'react-dom/server';
import * as A from './src/_ico_src.jsx'; import * as B from './src/Ilustraciones.jsx';
const out = {};
for (const M of [A, B]) for (const v of Object.values(M)) if (v && typeof v === 'object' && !v.$$typeof && !Array.isArray(v)) for (const [k, f] of Object.entries(v)) {
  if (typeof f !== 'function') continue;
  try { const s = renderToStaticMarkup(React.createElement('svg', {xmlns: 'http://www.w3.org/2000/svg', viewBox: '-4 -4 108 108', width: 512, height: 512}, f({}))); if (s.length > 150) out[k] = s; } catch (e) { console.error('omitido', k, e.message); }
}
export default out;`);
try {
  const o = path.join(dir, 'ico.cjs');
  await esbuild.build({ entryPoints: [ent], bundle: true, format: 'cjs', platform: 'node', outfile: o, loader: { '.jsx': 'jsx' }, logLevel: 'error' });
  const mod = createRequire(import.meta.url)(o);
  const iconos = mod.default;
  fs.writeFileSync(path.join(here, 'web/dibujos/iconos.json'), JSON.stringify(iconos, null, 0));
  console.log(Object.keys(iconos).length, 'dibujos:', Object.keys(iconos).join(' '));
} finally { fs.unlinkSync(ent); fs.unlinkSync(ico); }
