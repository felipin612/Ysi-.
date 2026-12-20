// ¿Y SI...? — filma la escena Three.js cuadro a cuadro con Node + Chrome headless
// Uso: node filmar.mjs <ancho> <alto> <fps> <carpeta_frames> [solo_tiempos_coma]
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [W, H, FPS] = process.argv.slice(2, 5).map(Number);
const OUT = process.argv[5];
const SOLO = process.argv[6] ? process.argv[6].split(',').map(Number) : null;
fs.mkdirSync(OUT, { recursive: true });

const root = path.resolve('page');
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.body.classList.add('film')));
await page.goto(`http://127.0.0.1:${port}/?film=1`);
await page.waitForFunction(() => window.ESCENA_LISTA === true, null, { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);

const dur = await page.evaluate(() => window.DURACION);
const tiempos = SOLO ?? Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
let i = 0;
const t0 = Date.now();
for (const t of tiempos) {
  await page.evaluate(tt => window.renderAt(tt), t);
  await page.screenshot({ path: path.join(OUT, `f_${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  i++;
  if (i % 30 === 0) console.log(`${i}/${tiempos.length} cuadros (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
await browser.close();
server.close();
console.log('listo', i, 'cuadros');
