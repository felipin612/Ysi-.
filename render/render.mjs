// Uso: node render.mjs <storyboard.json> <salida.mp4> [--still=frame.png@segundo]
// Copia los audios del storyboard a public/ (staticFile) y renderiza con Remotion.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [, , sbPath, out, ...rest] = process.argv;
if (!sbPath || !out) { console.error('uso: node render.mjs storyboard.json salida.mp4'); process.exit(2); }
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
const here = path.dirname(new URL(import.meta.url).pathname);
const pub = path.join(here, 'public');
const repo = path.resolve(here, '..');

// Los audios se referencian relativos a la raíz del repo; se copian a public/ con la misma ruta.
for (const s of sb.escenas) {
  if (!s.audio) continue;
  const src = path.join(repo, s.audio);
  if (!fs.existsSync(src)) { console.error(`FALTA AUDIO: ${s.audio}`); process.exit(3); }
  const dst = path.join(pub, s.audio);
  fs.mkdirSync(path.dirname(dst), {recursive: true});
  fs.copyFileSync(src, dst);
}
if (sb.musica && !fs.existsSync(path.join(pub, sb.musica))) { console.error(`FALTA MÚSICA: ${sb.musica}`); process.exit(3); }

const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.jsx'), publicDir: pub});
const inputProps = {sb};
const browserExecutable = process.env.CHROME_BIN || null;
const composition = await selectComposition({serveUrl, id: 'YSI', inputProps, browserExecutable});
const still = rest.find((a) => a.startsWith('--still='));
if (still) {
  const [file, sec] = still.slice(8).split('@');
  await renderStill({composition, serveUrl, browserExecutable, output: file, inputProps, frame: Math.round(Number(sec || 1) * 30)});
  console.log('still', file);
} else {
  let last = -1;
  await renderMedia({
    composition, serveUrl, browserExecutable, codec: 'h264', outputLocation: out, inputProps, crf: 20, audioBitrate: '192k',
    concurrency: Number(process.env.RENDER_CONCURRENCY || 0) || null,
    onProgress: ({progress}) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`render ${Math.round(progress * 100)}%`); } },
  });
  console.log('ok', out, composition.durationInFrames / 30, 's');
}
