// ¿Y SI...? · motor 2D · director de render (Node.js).
// MISMA interfaz que render/render.mjs:
//   node motor2d/render.mjs <storyboard.json> <salida.mp4> [--still=cuadro.png@segundo]
// Levanta la página del motor (Three.js, cámara ortográfica) en Chrome sin pantalla, la avanza cuadro a cuadro
// (30 fps, determinista), pasa los cuadros a ffmpeg (H.264) y monta la voz de cada escena y la música.
// Los SFX NO van aquí: los pone pipeline/capa_sfx.py después de limpiar la voz.
// Variables: CHROME_BIN (por defecto /usr/bin/google-chrome), MOTOR2D_PAGINAS (páginas en paralelo, def. 2).
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FPS = 30;
const [, , sbPath, out, ...rest] = process.argv;
if (!sbPath || !out) { console.error('uso: node motor2d/render.mjs storyboard.json salida.mp4 [--still=cuadro.png@segundo]'); process.exit(2); }
const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(here, '..');
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
const [W, H] = sb.formato === '16:9' ? [1920, 1080] : [1080, 1920];

for (const s of sb.escenas) if (s.audio && !fs.existsSync(path.join(repo, s.audio))) { console.error(`FALTA AUDIO: ${s.audio}`); process.exit(3); }
const musica = sb.musica ? path.join(repo, 'render/public', sb.musica) : null;
if (musica && !fs.existsSync(musica)) { console.error(`FALTA MÚSICA: ${sb.musica}`); process.exit(3); }

// Arte disponible (PNG de Blender) para que la página no pida archivos que no existen.
const assets = [];
(function walk(d) { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.png$/i.test(f)) assets.push(path.relative(repo, p)); } })(path.join(here, 'assets'));

// Servidor estático con raíz en el repo (página, three, fuentes, temas y arte).
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const PERMITIDO = ['motor2d/', 'brand/fuentes/', 'render/src/themes.js'];
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
  const f = path.join(repo, rel);
  if (!f.startsWith(repo) || !PERMITIDO.some((p) => rel.startsWith(p)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const URL_MOTOR = `http://127.0.0.1:${server.address().port}/motor2d/web/index.html?film=1`;

const chrome = process.env.CHROME_BIN || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: chrome, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync'] });

async function abrirPagina() {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errores = [];
  page.on('console', (m) => { if (m.type() === 'error') { errores.push(m.text()); console.error('[página]', m.text()); } });
  page.on('pageerror', (e) => { errores.push(String(e)); console.error('[página]', e); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(URL_MOTOR);
  await page.waitForFunction(() => window.MOTOR_LISTO === true, null, { timeout: 60000 });
  const info = await page.evaluate(([s, a]) => window.cargar(s, a), [sb, assets]);
  await page.evaluate(() => document.fonts.load('120px Anton').then(() => document.fonts.ready));
  return { page, info, errores };
}

function ff(args, entrada = false) {
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: [entrada ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  const fin = new Promise((ok, mal) => p.on('close', (c) => (c === 0 ? ok() : mal(new Error('ffmpeg salió con ' + c)))));
  return { p, fin };
}

try {
  const still = rest.find((a) => a.startsWith('--still='));
  const varios = rest.find((a) => a.startsWith('--stills=')); // --stills=carpeta@1,2.5,4 (revisar escenas sin filmar todo)
  if (varios) {
    const [dir, ts] = varios.slice(9).split('@');
    fs.mkdirSync(dir, { recursive: true });
    const { page } = await abrirPagina(); let k = 0;
    for (const t of ts.split(',').map(Number)) { await page.evaluate((x) => window.renderAt(x), t); await page.screenshot({ path: path.join(dir, `c${String(++k).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 85 }); }
    console.log('stills', k, dir);
  } else if (still) {
    const [file, sec] = still.slice(8).split('@');
    const { page } = await abrirPagina();
    await page.evaluate((t) => window.renderAt(t), Number(sec || 1));
    await page.screenshot({ path: file, type: 'png' });
    console.log('still', file);
  } else {
    const { info } = await abrirPagina().then(async (x) => { await x.page.close(); return x; });
    const dur = info.duracion, total = Math.round(dur * FPS);
    const N = Math.max(1, Math.min(Number(process.env.MOTOR2D_PAGINAS || 2), os.cpus().length, Math.ceil(total / 60)));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motor2d-'));
    const t0 = Date.now();
    let hechos = 0, ultimo = -1;
    const tramos = Array.from({ length: N }, (_, k) => [Math.floor(total * k / N), Math.floor(total * (k + 1) / N)]);
    await Promise.all(tramos.map(async ([a, b], k) => {
      const { page, errores } = await abrirPagina();
      const seg = path.join(tmp, `seg_${k}.mp4`);
      const enc = ff(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg], true);
      for (let f = a; f < b; f++) {
        await page.evaluate((t) => window.renderAt(t), f / FPS);
        const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
        if (!enc.p.stdin.write(buf)) await new Promise((ok) => enc.p.stdin.once('drain', ok));
        hechos++;
        const pct = Math.floor(hechos / total * 20);
        if (pct !== ultimo) { ultimo = pct; console.log(`render ${Math.round(hechos / total * 100)}% (${hechos}/${total} cuadros, ${((Date.now() - t0) / 1000).toFixed(0)} s)`); }
      }
      enc.p.stdin.end(); await enc.fin; await page.close();
      if (errores.length) throw new Error('errores en la página: ' + errores.slice(0, 3).join(' | '));
    }));
    const lista = path.join(tmp, 'lista.txt');
    fs.writeFileSync(lista, tramos.map((_, k) => `file '${path.join(tmp, `seg_${k}.mp4`)}'`).join('\n'));
    const mudo = path.join(tmp, 'mudo.mp4');
    await ff(['-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', mudo]).fin;

    // Audio: voz de cada escena en su desfase (respiro) + música en bucle al volumen de Video.jsx.
    const lead = sb.respiro ?? 0.15;
    const ins = ['-i', mudo, '-f', 'lavfi', '-t', dur.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo'];
    const filtros = ['[1:a]anull[a0]']; const mezcla = ['[a0]']; let n = 2, acc = 0;
    for (const s of sb.escenas) {
      const d = Math.max(0.5, s.dur || 4);
      if (s.audio) { ins.push('-i', path.join(repo, s.audio)); const ms = Math.round((acc + lead) * 1000); filtros.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${ms}|${ms}[v${n}]`); mezcla.push(`[v${n}]`); n++; }
      acc += d;
    }
    if (musica) { ins.push('-stream_loop', '-1', '-i', musica); filtros.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${sb.volumen_musica ?? 0.08},atrim=0:${dur.toFixed(3)}[m]`); mezcla.push('[m]'); n++; }
    filtros.push(`${mezcla.join('')}amix=inputs=${mezcla.length}:normalize=0:duration=first[a]`);
    await ff([...ins, '-filter_complex', filtros.join(';'), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', dur.toFixed(3), '-movflags', '+faststart', out]).fin;
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log('ok', out, dur.toFixed(2), 's', `(${N} páginas, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
} finally {
  await browser.close(); server.close();
}
