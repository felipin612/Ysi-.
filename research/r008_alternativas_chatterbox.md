# r008 · Alternativas gratuitas y de código abierto a Chatterbox (06/12/2026)

Pedido: correo de Felipe 06/12 12:05 ("Búsqueda de nuevas voces gratuitas en GitHub"). **Solo investigación: no se instaló ni reemplazó nada** (orden explícita).

## Punto de partida
- Hoy: Chatterbox Multilingual en CPU (GitHub Actions, `pipeline/tts.py`), clones de referencias argentinas (Nahuel y secundarias).
- r007 midió que el soplido lo agrega **la síntesis de Chatterbox** (las referencias están ~20 dB más limpias). La limpieza con DeepFilterNet3 lo baja, pero no lo evita.
- Límites que filtran: costo cero, español (idealmente rioplatense por clonación), que corra en los runners de Actions (CPU, sin GPU: 4 vCPU / 16 GB en repos públicos), licencia que permita uso en un canal monetizable.

## Candidatos revisados
| Modelo (GitHub) | Español | Clona | Emociones/estilo | CPU | Licencia (código / pesos) | Veredicto |
|---|---|---|---|---|---|---|
| **Qwen3-TTS** (QwenLM/Qwen3-TTS) · ene 2026, ~14,5k ★ | Sí (10 idiomas) | Sí, 3–10 s + transcripción | Instrucciones en lenguaje natural (variantes CustomVoice/VoiceDesign) | Sí, con puertos GGML/int8 (0,6B ≈ 3 s de cómputo por s de audio en 4 vCPU, ~3,2 GB RAM) | Apache-2.0 / Apache-2.0 | **Top 1** |
| **Fun-CosyVoice 3** (QwenAudio/CosyVoice, ex FunAudioLLM) · 0,5B, dic 2025, ~24,6k ★ | Sí (9 idiomas) | Sí, zero-shot y entre idiomas | Instrucciones: emoción, velocidad, volumen | Pensado para GPU; existen puertos GGUF/Rust de la comunidad, sin cifras de velocidad publicadas | Apache-2.0 / Apache-2.0 | **Top 2** |
| **F5-TTS + F5-Spanish** (SWivid/F5-TTS; jpgallegoar/Spanish-F5) | Sí, entrenado con 218 h que incluyen **español argentino** (OpenSLR 61) | Sí | No (sigue el tono de la referencia) | Lento en CPU | MIT / pesos **CC-BY-NC** (la ficha se contradice: dice también CC0) | **Top 3**, con riesgo de licencia |
| XTTS-v2 (idiap/coqui-ai-TTS) | Sí | Sí | No | Muy lento (RTF ~5,3 en CPU) | MPL / pesos **no comerciales** (Coqui cerró, no vende licencias) | Descartado |
| Kokoro-82M (hexgrad/kokoro) | Sí (pocas voces, no argentinas) | **No** | No | Muy rápido | Apache-2.0 | Descartado: no clona |
| Zonos v0.1 / ZONOS2 (Zyphra) | v0.1 no; ZONOS2 sí (nivel 2) | Sí | Sí (deslizadores de emoción) | v0.1 lento; ZONOS2 exige GPU NVIDIA (puerto ggml aparte) | Apache-2.0 / MIT | En observación (ZONOS2 muy nuevo, sin GPU no conviene) |
| Fish Speech / OpenAudio | Sí | Sí | Sí | Necesita GPU | Pesos con licencia restringida/no comercial | Descartado |
| IndexTTS 2.5 (bilibili) | Sí | Sí | Sí | No documentado | Licencia propia de bilibili | Descartado por licencia |
| Piper (OHF-Voice/piper1-gpl) | Sí (hay voz es_AR) | No | No | Rapidísimo | GPL-3.0 | Descartado: suena más robótico |
| Orpheus, Dia, Sesame CSM, VibeVoice | No / sin datos de español | — | — | GPU | Varias | Descartados |

## Top 3
1. **Qwen3-TTS (0,6B o 1,7B Base para clonar Nahuel)** — https://github.com/QwenLM/Qwen3-TTS
   - A favor: Apache-2.0 en código y pesos (uso comercial OK), español oficial, clonación con 3–10 s, control de emoción por instrucciones, muy reciente y activo, corre en CPU con puertos cuantizados (gabriele-mastrapasqua/qwen3-tts MIT, qwen3-tts.cpp). Un blog que lo midió en CPU lo describe con calidad "increíble" frente a Kokoro.
   - En contra: en CPU es ~3× más lento que tiempo real (un largo de 13 min ≈ 40 min de runner, dentro del tope); la versión oficial está pensada para GPU (CUDA) y el puerto CPU es de la comunidad; el clon (Base) no acepta instrucciones de emoción, solo las variantes con voces prediseñadas; el acento rioplatense depende de la referencia (no está entrenado específicamente en Argentina).
2. **Fun-CosyVoice 3 (0,5B)** — https://github.com/QwenAudio/CosyVoice
   - A favor: Apache-2.0, español, clonación zero-shot, instrucciones de emoción/velocidad/volumen, proyecto maduro y muy usado.
   - En contra: instalación más pesada (varias piezas: LLM + flow + vocoder), orientado a GPU, sin cifras confiables de CPU; su fuerte es el chino.
3. **F5-TTS con el modelo F5-Spanish** — https://github.com/SWivid/F5-TTS y https://github.com/jpgallegoar/Spanish-F5
   - A favor: el único entrenado con español argentino (y otros acentos latinos), clonación buena y fácil de usar.
   - En contra: los pesos son de uso **no comercial** (CC-BY-NC; la ficha también dice CC0 y no está claro), riesgo real para un canal que va a monetizar; sin control de emociones; lento en CPU.

## Recomendación
Reemplazo candidato: **Qwen3-TTS**. Es el único que reúne calidad alta, español, clonación, emociones y licencia limpia, y además ya tiene puertos para CPU (que es lo que tenemos gratis en Actions).

Antes de decidir, propuesta de prueba ciega (sin tocar la producción, solo cuando Felipe lo apruebe): workflow aparte que genere el mismo texto de 30 s con Qwen3-TTS, CosyVoice 3 y Chatterbox usando la referencia de Nahuel, y lo mida igual que r007 (soplido entre palabras, DNSMOS, Whisper, tiempo de runner). Muestras en `brand/voces/muestras_V010` para que Felipe elija de oído.

## Pendiente / no verificado
- Ninguna velocidad fue medida por nosotros en los runners: son cifras de terceros (blog ocdevel 4 vCPU; FAQ no oficial de Qwen3-TTS).
- Calidad en español rioplatense de cada modelo: sin escuchar todavía.
- Licencia exacta de F5-Spanish: contradictoria en su propia ficha.

## Fuentes
- https://github.com/QwenLM/Qwen3-TTS · https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base · https://arxiv.org/abs/2601.15621
- https://ocdevel.com/blog/20260711-quantized-cpu-tts (Qwen3-TTS cuantizado en CPU)
- https://pypi.org/project/faster-qwen3-tts/ (solo CUDA/Metal)
- https://github.com/QwenAudio/CosyVoice · https://raw.githubusercontent.com/QwenAudio/CosyVoice/main/README.md · https://huggingface.co/agiws/Fun-CosyVoice3-0.5B
- https://huggingface.co/jpgallegoar/F5-Spanish
- https://github.com/Zyphra/Zonos · https://raw.githubusercontent.com/Zyphra/ZONOS2/HEAD/README.md
- https://localaimaster.com/blog/best-local-tts-models · https://www.bitdoze.com/best-open-source-tts/ · https://heyneo.com/blog/voice-cloning-models-cpu-benchmark
