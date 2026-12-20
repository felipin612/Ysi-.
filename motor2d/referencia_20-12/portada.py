"""Pone el título de ¿Y SI...? sobre un render de Blender (portada de Short o miniatura).
Uso: python3 portada.py <render.png> <salida.png> <vertical|horizontal>"""
import sys
from PIL import Image, ImageDraw, ImageFont

src, out, modo = sys.argv[1:4]
img = Image.open(src).convert('RGB')
W, H = img.size
d = ImageDraw.Draw(img)
FONT = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
YEL, INK, WHITE = (255, 212, 59), (17, 17, 17), (255, 255, 255)

if modo == 'vertical':
    size, x0, y0, align = int(W * 0.13), None, int(H * 0.06), 'center'
else:
    size, x0, y0, align = int(H * 0.13), None, int(H * 0.48), 'left'
f = ImageFont.truetype(FONT, size)
stroke = max(4, size // 11)
lineas = [[('¿Y SI LA ', None), ('LUNA', 'hl')], [('DESAPARECIERA?', None)]]
if x0 is None and align == 'left':
    x0 = W * 0.96 - max(sum(d.textlength(t, font=f) for t, _ in l) for l in lineas)

y = y0
for linea in lineas:
    ancho = sum(d.textlength(t, font=f) for t, _ in linea)
    x = (W - ancho) / 2 if align == 'center' else x0
    for texto, estilo in linea:
        w = d.textlength(texto, font=f)
        if estilo == 'hl':
            pad = size * 0.08
            d.rounded_rectangle([x - pad, y + size * 0.12, x + w + pad, y + size * 1.22], radius=int(size * 0.1),
                                fill=YEL, outline=INK, width=stroke // 2)
            d.text((x, y), texto, font=f, fill=INK)
        else:
            d.text((x, y), texto, font=f, fill=WHITE, stroke_width=stroke, stroke_fill=INK)
        x += w
    y += int(size * 1.12)

marca = ImageFont.truetype(FONT, int(size * 0.42))
t = '¿Y SI...?'
mw = d.textlength(t, font=marca)
mx = (W - mw) / 2 if modo == 'vertical' else W - mw - W * 0.04
my = H * 0.93 if modo == 'vertical' else H * 0.06
d.text((mx, my), t, font=marca, fill=WHITE, stroke_width=stroke // 2, stroke_fill=INK)
img.save(out)
print('OK', out)
