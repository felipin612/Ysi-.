// Revisión rápida con Remotion: un cuadro chico por escena, un solo bundle (24/12).
// Uso: node stills.mjs <storyboard.json con "dur" en cada escena> <carpeta> [fracción de la escena, 0.7]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [, , sbPath, dir, fr = '0.7'] = process.argv;
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
for (const s of sb.escenas) { delete s.audio; }
delete sb.musica;
fs.mkdirSync(dir, {recursive: true});
const here = path.dirname(new URL(import.meta.url).pathname);
const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.jsx'), publicDir: path.join(here, 'public')});
const inputProps = {sb}, browserExecutable = process.env.CHROME_BIN || null;
const composition = await selectComposition({serveUrl, id: 'YSI', inputProps, browserExecutable});
let t = 0; const cola = sb.escenas.map((s, i) => { const f = Math.round((t + s.dur * Number(fr)) * 30); t += s.dur; return [i + 1, f]; });
const uno = async () => { for (let q; (q = cola.shift());) await renderStill({composition, serveUrl, browserExecutable, inputProps, frame: q[1], scale: 0.25, imageFormat: 'jpeg', output: path.join(dir, `e${String(q[0]).padStart(3, '0')}.jpg`)}); };
await Promise.all([uno(), uno(), uno(), uno()]);
console.log('cuadros', sb.escenas.length);
