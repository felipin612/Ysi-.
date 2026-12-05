# Procesa un largo por tramos de 60 s (con 3 s de margen a cada lado) y une con fundidos de 50 ms.
import sys, subprocess, json, numpy as np, scipy.io.wavfile as w
src, dst, sb = sys.argv[1], sys.argv[2], sys.argv[3]
sr, x = w.read(src); N = len(x); T = 60*sr; M = 3*sr; XF = int(0.05*sr)
out = np.zeros_like(x, dtype=np.float64); logs = []
k = 0
for s0 in range(0, N, T):
    e0 = min(N, s0+T); a0 = max(0, s0-M); b0 = min(N, e0+M)
    w.write(f'tmp_in.wav', sr, x[a0:b0])
    r = subprocess.run([sys.executable, 'pipeline/limpiar_audio.py', 'tmp_in.wav', 'tmp_out.wav', '--storyboard', sb, '--offset', str(a0/sr)], capture_output=True, text=True, check=True)
    logs.append(json.loads(r.stdout))
    _, y = w.read('tmp_out.wav'); y = y.astype(np.float64)
    seg = y[s0-a0 : s0-a0+(e0-s0)]
    if s0 == 0:
        out[s0:e0] = seg
    else:
        ramp = np.linspace(0, 1, XF)[:, None]
        prev = out[s0:s0+XF].copy()
        # zona de fundido: tramo anterior ya escrito vs nuevo (ambos procesan esas muestras)
        out[s0:e0] = seg
        out[s0:s0+XF] = prev*(1-ramp) + seg[:XF]*ramp
    # escribir también la cola del margen para el fundido del próximo tramo
    if e0 < N:
        tail = y[e0-a0 : e0-a0+XF]; out[e0:e0+len(tail)] = tail
    k += 1
w.write(dst, sr, np.clip(out, -32768, 32767).astype(np.int16))
json.dump(logs, open(dst + '.log.json', 'w'), ensure_ascii=False)
print('tramos', k, 'efectos protegidos s', sum(l['efectos_protegidos_s'] for l in logs))
