"""Propuestas de logo del canal ¿Y SI...? con Curio, el protagonista, preguntándose algo (pedido de Felipe, correo 16/12 22:36).
Dibujo vectorial propio (mismo personaje de render/src/Stickman.jsx). Genera SVG/HTML y PNG 800x800 con Playwright.
Uso: python brand/logos/logos.py <ruta a lexend-latin-900-normal.woff2>
"""
import pathlib, sys

AQUI = pathlib.Path(__file__).parent
INDIGO, AMBAR, CREMA, CIAN, CORAL = '#14112B', '#FFB020', '#F6F1E7', '#3DD6F5', '#FF5A5F'
INK, PIEL, PELO, ROSA = '#1D1A2B', '#F2C7A5', '#2B1E16', '#FF9AA2'


def cara(cx, cy, r=70, mirada=(6, -5), ceja='levanta', boca='duda', pelo=True):
    """Cabeza de Curio centrada en (cx, cy); escala con r (70 = tamaño original)."""
    s = r / 70
    T = lambda x, y: f'{cx + x * s:.1f} {cy + y * s:.1f}'
    mx, my = mirada
    out = []
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{PIEL}" stroke="{INK}" stroke-width="{6*s:.1f}"/>')
    if pelo:
        out.append(f'<path d="M {T(-70,-10)} Q {T(-66,-82)} {T(0,-78)} Q {T(66,-82)} {T(70,-10)} Q {T(50,-46)} {T(0,-42)} Q {T(-50,-46)} {T(-70,-10)} Z" fill="{PELO}" stroke="{INK}" stroke-width="{6*s:.1f}" stroke-linejoin="round"/>')
    out.append(f'<circle cx="{cx-30*s:.1f}" cy="{cy+32*s:.1f}" r="{11*s:.1f}" fill="{ROSA}" opacity="0.7"/>')
    out.append(f'<circle cx="{cx+30*s:.1f}" cy="{cy+32*s:.1f}" r="{11*s:.1f}" fill="{ROSA}" opacity="0.7"/>')
    for ex in (-24, 24):
        out.append(f'<ellipse cx="{cx+ex*s:.1f}" cy="{cy-2*s:.1f}" rx="{12*s:.1f}" ry="{15*s:.1f}" fill="#fff"/>')
        out.append(f'<circle cx="{cx+(ex+mx)*s:.1f}" cy="{cy+(-2+my)*s:.1f}" r="{7.5*s:.1f}" fill="{INK}"/>')
    w = 6.5 * s
    if ceja == 'levanta':   # una ceja arriba, la otra fruncida: "mmm... ¿y si...?"
        out.append(f'<path d="M {T(-38,-22)} L {T(-12,-26)} M {T(12,-36)} Q {T(25,-46)} {T(38,-34)}" stroke="{INK}" stroke-width="{w:.1f}" fill="none" stroke-linecap="round"/>')
    else:                   # ambas arriba: sorpresa / "¿qué?"
        out.append(f'<path d="M {T(-38,-30)} Q {T(-25,-40)} {T(-12,-31)} M {T(12,-31)} Q {T(25,-40)} {T(38,-30)}" stroke="{INK}" stroke-width="{w:.1f}" fill="none" stroke-linecap="round"/>')
    if boca == 'duda':
        out.append(f'<path d="M {T(-14,36)} Q {T(2,30)} {T(18,40)}" stroke="{INK}" stroke-width="{w:.1f}" fill="none" stroke-linecap="round"/>')
    else:
        out.append(f'<ellipse cx="{cx+2*s:.1f}" cy="{cy+38*s:.1f}" rx="{9*s:.1f}" ry="{11*s:.1f}" fill="{INK}"/>')
    return '\n'.join(out)


def pregunta(x, y, size, color, rot=0, borde=INK, sw=0):
    st = f' stroke="{borde}" stroke-width="{sw}" paint-order="stroke"' if sw else ''
    return (f'<text x="{x}" y="{y}" font-family="L" font-weight="900" font-size="{size}" fill="{color}" text-anchor="middle"'
            f' transform="rotate({rot} {x} {y})"{st}>?</text>')


# A · "Curio pensando": busto, mano en el mentón, mirada hacia un ? gigante.
def logo_a():
    b = []
    b.append(f'<defs><radialGradient id="ga" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#2E2770"/><stop offset="1" stop-color="{INDIGO}"/></radialGradient>'
             f'<clipPath id="ca"><circle cx="400" cy="400" r="400"/></clipPath></defs>')
    b.append('<g clip-path="url(#ca)">')
    b.append('<rect width="800" height="800" fill="url(#ga)"/>')
    b.append(f'<circle cx="400" cy="400" r="345" fill="none" stroke="{AMBAR}" stroke-opacity="0.18" stroke-width="14"/>')
    b.append(pregunta(585, 395, 330, AMBAR, rot=14, borde=INK, sw=14))
    # burbujas de pensamiento
    for (x, y, r) in ((470, 300, 12), (505, 262, 18)):
        b.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{CREMA}" stroke="{INK}" stroke-width="5"/>')
    # torso (remera cian con ? de la marca)
    b.append(f'<path d="M 170 820 Q 175 600 300 575 Q 330 568 360 568 L 380 568 Q 520 572 580 640 Q 625 700 630 820 Z" fill="{CIAN}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>')
    b.append(f'<path d="M 318 568 Q 340 600 380 568" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
    b.append(pregunta(300, 760, 120, AMBAR))
    # brazo derecho: hombro -> codo -> puño en el mentón
    b.append(f'<path d="M 470 640 L 505 735 L 395 560" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>')
    b.append(f'<path d="M 470 640 L 505 735 L 395 560" fill="none" stroke="{PIEL}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>')
    b.append(f'<path d="M 470 610 Q 520 640 520 700 L 500 720 Q 480 660 450 640 Z" fill="{CIAN}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>')
    b.append(cara(345, 405, r=150, mirada=(7, -6), ceja='levanta', boca='duda'))
    b.append(f'<circle cx="398" cy="548" r="34" fill="{PIEL}" stroke="{INK}" stroke-width="8"/>')
    b.append(f'<path d="M 380 532 Q 398 524 414 534" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    b.append('</g>')
    return '\n'.join(b)


# B · "El ? es Curio": el punto del signo de pregunta es la cara de Curio mirando hacia arriba.
def logo_b():
    b = []
    b.append(f'<defs><clipPath id="cb"><circle cx="400" cy="400" r="400"/></clipPath></defs><g clip-path="url(#cb)">')
    b.append(f'<rect width="800" height="800" fill="{AMBAR}"/>')
    # rayos suaves de fondo
    for k in range(12):
        b.append(f'<path d="M 400 400 L 1000 {400-110} L 1000 {400+110} Z" fill="#FFC24D" transform="rotate({k*30} 400 400)"/>')
    gancho = 'M 262 268 Q 262 128 404 128 Q 548 128 548 258 Q 548 348 462 392 Q 404 422 404 488'
    b.append(f'<path d="{gancho}" fill="none" stroke="{INK}" stroke-width="128" stroke-linecap="round" stroke-linejoin="round"/>')
    b.append(f'<path d="{gancho}" fill="none" stroke="{INDIGO}" stroke-width="100" stroke-linecap="round" stroke-linejoin="round"/>')
    b.append(f'<path d="M 300 240 Q 312 172 380 166" fill="none" stroke="#3A3380" stroke-width="22" stroke-linecap="round"/>')
    # cara-punto
    b.append(cara(404, 640, r=104, mirada=(2, -8), ceja='levanta', boca='duda'))
    # manito rascándose la cabeza
    b.append(f'<path d="M 316 742 Q 262 690 300 588" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>')
    b.append(f'<path d="M 316 742 Q 262 690 300 588" fill="none" stroke="{PIEL}" stroke-width="26" stroke-linecap="round"/>')
    b.append(f'<circle cx="302" cy="584" r="25" fill="{PIEL}" stroke="{INK}" stroke-width="7"/>')
    for (x1, y1, x2, y2) in ((262, 556, 244, 536), (282, 544, 272, 518)):
        b.append(f'<path d="M {x1} {y1} L {x2} {y2}" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
    b.append('</g>')
    return '\n'.join(b)


# C · "¿Qué?": Curio de cuerpo entero encogiéndose de hombros (mímica de duda) bajo un ¿? y la marca.
def logo_c():
    b = []
    b.append(f'<defs><radialGradient id="gc" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#FF7A7E"/><stop offset="1" stop-color="#D93D4A"/></radialGradient>'
             f'<clipPath id="cc"><circle cx="400" cy="400" r="400"/></clipPath></defs><g clip-path="url(#cc)">')
    b.append('<rect width="800" height="800" fill="url(#gc)"/>')
    b.append(f'<ellipse cx="400" cy="640" rx="150" ry="20" fill="#000" opacity="0.18"/>')
    # piernas
    for d in ('M 385 545 L 360 630', 'M 415 545 L 440 630'):
        b.append(f'<path d="{d}" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>')
    b.append(f'<ellipse cx="348" cy="634" rx="30" ry="14" fill="{INK}"/><ellipse cx="452" cy="634" rx="30" ry="14" fill="{INK}"/>')
    # brazos en "¿qué?": codos abajo, palmas arriba a los lados
    for d in ('M 350 420 L 270 470 L 215 395', 'M 450 420 L 530 470 L 585 395'):
        b.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>')
        b.append(f'<path d="{d}" fill="none" stroke="{PIEL}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>')
    for x, flip in ((212, -1), (588, 1)):
        b.append(f'<ellipse cx="{x}" cy="388" rx="30" ry="15" fill="{PIEL}" stroke="{INK}" stroke-width="6" transform="rotate({flip*-28} {x} 388)"/>')
    # torso
    b.append(f'<path d="M 340 405 Q 400 388 460 405 L 452 555 Q 400 566 348 555 Z" fill="{INDIGO}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>')
    b.append(pregunta(400, 515, 92, AMBAR))
    # cabeza
    b.append(cara(400, 300, r=92, mirada=(0, -4), ceja='arriba', boca='o'))
    # ¿? flotando
    b.append(f'<text x="400" y="178" font-family="L" font-weight="900" font-size="150" fill="{CREMA}" text-anchor="middle" stroke="{INK}" stroke-width="10" paint-order="stroke" letter-spacing="40">¿ ?</text>')
    # marca
    b.append(f'<text x="400" y="728" font-family="L" font-weight="900" font-size="88" fill="{CREMA}" text-anchor="middle" stroke="{INK}" stroke-width="12" paint-order="stroke">¿Y SI...?</text>')
    b.append('</g>')
    return '\n'.join(b)


def html(svg, fuente):
    return (f'<html><head><style>@font-face{{font-family:L;src:url(file://{fuente})}}body{{margin:0}}</style></head>'
            f'<body><svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">{svg}</svg></body></html>')


if __name__ == '__main__':
    fuente = sys.argv[1]
    from playwright.sync_api import sync_playwright
    logos = {'logo_A_curio_pensando': logo_a(), 'logo_B_curio_es_el_signo': logo_b(), 'logo_C_curio_que': logo_c()}
    with sync_playwright() as p:
        br = p.chromium.launch()
        pg = br.new_page(viewport={'width': 800, 'height': 800})
        for nombre, svg in logos.items():
            (AQUI / f'{nombre}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">{svg}</svg>')
            h = AQUI / f'_{nombre}.html'
            h.write_text(html(svg, fuente))
            pg.goto(f'file://{h}')
            pg.wait_for_timeout(300)
            pg.screenshot(path=str(AQUI / f'{nombre}.png'), omit_background=True)
            h.unlink()
        # hoja comparativa: grande + como se ve en celular (círculo de 96 y 40 px)
        celdas = ''.join(
            f'<div style="text-align:center;margin:0 18px"><img src="{n}.png" width="300" style="border-radius:50%"><br>'
            f'<img src="{n}.png" width="96" style="border-radius:50%;margin:14px 10px 0"> <img src="{n}.png" width="40" style="border-radius:50%">'
            f'<div style="font:600 22px Inter;color:#F6F1E7;margin-top:8px">{n.split("_")[1]}</div></div>' for n in logos)
        hoja = AQUI / '_hoja.html'
        hoja.write_text(f'<html><body style="margin:0;background:#1d1a2b;display:flex;justify-content:center;align-items:center;width:1100px;height:520px">{celdas}</body></html>')
        pg.set_viewport_size({'width': 1100, 'height': 520})
        pg.goto(f'file://{hoja}')
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(AQUI / 'comparacion.png'))
        hoja.unlink()
        br.close()
