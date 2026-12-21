"""¿Y SI...? · motor 2D · fábrica de ARTE 2D con Blender (bpy).

Cámara ORTOGRÁFICA, materiales de emisión planos (sin luces ni sombreado 3D), contorno con Freestyle y PNG con
transparencia por capa. La paleta sale de render/src/themes.js (fuente única, no se duplican colores).

Uso (Actions: ~/bpy/bin/python; local: cualquier Python con bpy==4.5.0):
  python motor2d/blender/arte2d.py [--temas noche,flat] [--escenarios campo,ciudad] [--luna]
Salida:
  motor2d/assets/fondos/<tema>/<escenario>/lejos.png   (cordillera / skyline lejano, 2048x1024)
  motor2d/assets/fondos/<tema>/<escenario>/cerca.png   (lomas con árboles / edificios con ventanas)
  motor2d/assets/objetos/luna.png                      (disco con cráteres y sombra plana, 1024x1024)
"""
import argparse
import math
import os
import random
import re
import sys

import bpy

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SALIDA = os.path.join(REPO, 'motor2d', 'assets')
MATS = {}


def temas():
    """Lee las paletas de render/src/themes.js (nombre → {clave: color})."""
    src = open(os.path.join(REPO, 'render', 'src', 'themes.js'), encoding='utf-8').read()
    out = {}
    for m in re.finditer(r"\n  (\w+): \{(.*?)\n  \},", src, re.S):
        cuerpo = m.group(2)
        cols = {k: v for k, v in re.findall(r"(\w+): '(#[0-9A-Fa-f]{6})'", cuerpo)}
        if 'lejos' in cols:
            out[m.group(1)] = cols
    return out


def hex_rgb(h, k=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [min(1, max(0, x * k)) for x in c]
    return [x ** 2.2 for x in c]  # sRGB → lineal (la vista "Standard" lo devuelve exacto)


def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 12
    sc.cycles.use_denoising = False
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    # Contorno de tinta con Freestyle (solo silueta y bordes de material, puntas redondas).
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = 'ABSOLUTE'
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    ls = vl.freestyle_settings.linesets[0] if vl.freestyle_settings.linesets else vl.freestyle_settings.linesets.new('tinta')
    ls.select_by_visibility = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = False
    ls.select_material_boundary = True
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new('tinta')
    ls.linestyle.color = (0.0078, 0.0078, 0.0078)
    ls.linestyle.thickness = 3.0
    ls.linestyle.caps = 'ROUND'
    return sc


def mat(color_hex, k=1.0):
    clave = (color_hex, k)
    if clave in MATS:
        return MATS[clave]
    m = bpy.data.materials.new(f'plano_{color_hex}_{k}')
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*hex_rgb(color_hex, k), 1)
    em.inputs['Strength'].default_value = 1.0
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], o.inputs[0])
    MATS[clave] = m
    return m


def poligono(nombre, pts, z, material):
    """Polígono plano (ngon) en el plano XY a la altura z (z mayor = más adelante)."""
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([(x, y, z) for x, y in pts], [], [list(range(len(pts)))])
    me.update()
    ob = bpy.data.objects.new(nombre, me)
    ob.data.materials.append(material)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def disco(nombre, cx, cy, r, z, material, n=48, sy=1.0):
    return poligono(nombre, [(cx + math.cos(a) * r, cy + math.sin(a) * r * sy) for a in (i / n * 2 * math.pi for i in range(n))], z, material)


def camara(ancho, alto, res_x, res_y):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('orto')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(ancho, alto)
    ob = bpy.data.objects.new('orto', cam)
    ob.location = (0, 0, 50)
    sc.collection.objects.link(ob)
    sc.camera = ob
    sc.render.resolution_x, sc.render.resolution_y = res_x, res_y
    sc.render.resolution_percentage = 100


def render(ruta):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    bpy.context.scene.render.filepath = ruta
    bpy.ops.render.render(write_still=True)
    print('arte2d →', os.path.relpath(ruta, REPO))


# Lienzo: 20 x 10 unidades (2:1), base del terreno en y = -5 (borde inferior).
def cordillera(r, T):
    sombra, nieve = mat(T['lejos'], 0.82), mat('#FFFFFF', 0.92)
    base = mat(T['lejos'])
    x = -11
    i = 0
    while x < 11:
        ancho = 3.2 + r.random() * 2.6
        alto = 2.6 + r.random() * 3.0
        cx = x + ancho / 2
        pico = (cx + (r.random() - 0.5) * 0.8, -3.2 + alto)
        izq, der = (x, -5.2), (x + ancho, -5.2)
        poligono(f'monte{i}', [izq, der, pico], 0.01 * i, base)
        # cara en sombra (cel shading de 2 tonos): mitad derecha
        poligono(f'monte{i}s', [(pico[0], -5.2), der, pico], 0.01 * i + 0.002, sombra)
        if alto > 4.0:  # nieve plana en la punta
            k = 0.24
            a = (pico[0] + (izq[0] - pico[0]) * k, pico[1] + (izq[1] - pico[1]) * k)
            b = (pico[0] + (der[0] - pico[0]) * k, pico[1] + (der[1] - pico[1]) * k)
            m = ((a[0] + pico[0]) / 2 + 0.1, a[1] - 0.15)
            poligono(f'nieve{i}', [a, m, (pico[0], a[1] + 0.1), (b[0] - 0.1, b[1] - 0.2), b, pico], 0.01 * i + 0.004, nieve)
        x += ancho * (0.55 + r.random() * 0.25)
        i += 1
    poligono('base', [(-11, -5.2), (11, -5.2), (11, -4.2), (-11, -4.2)], 0.5, base)


def lomas(r, T):
    base, oscuro = mat(T['cerca']), mat(T['cerca'], 0.8)
    pts = [(-11, -5.2)]
    fases = [r.random() * 6 for _ in range(3)]
    for i in range(121):
        x = -11 + 22 * i / 120
        y = -3.0 + 0.9 * math.sin(x * 0.55 + fases[0]) + 0.45 * math.sin(x * 1.3 + fases[1]) + 0.2 * math.sin(x * 2.7 + fases[2])
        pts.append((x, y))
    pts.append((11, -5.2))
    poligono('lomas', pts, 0.0, base)
    # árboles planos: copa redonda o triangular de 2 tonos
    for k in range(9):
        x = -9.5 + k * 2.3 + (r.random() - 0.5) * 1.2
        y = -3.0 + 0.9 * math.sin(x * 0.55 + fases[0]) + 0.45 * math.sin(x * 1.3 + fases[1]) + 0.2 * math.sin(x * 2.7 + fases[2])
        h = 0.9 + r.random() * 0.8
        poligono(f'tronco{k}', [(x - 0.08, y - 0.2), (x + 0.08, y - 0.2), (x + 0.08, y + h * 0.5), (x - 0.08, y + h * 0.5)], 0.2, mat(T.get('ink', '#1D1A2B'), 1.6))
        if r.random() < 0.5:
            poligono(f'copa{k}', [(x - 0.55, y + h * 0.35), (x + 0.55, y + h * 0.35), (x, y + h * 1.5)], 0.3, oscuro)
            poligono(f'copa{k}l', [(x - 0.55, y + h * 0.35), (x, y + h * 0.35), (x, y + h * 1.5)], 0.31, base)
        else:
            disco(f'copa{k}', x, y + h * 0.75, 0.48, 0.3, oscuro)
            disco(f'copa{k}l', x - 0.1, y + h * 0.8, 0.34, 0.31, base)


def skyline(r, T, cerca):
    base = mat(T['cerca' if cerca else 'lejos'])
    sombra = mat(T['cerca' if cerca else 'lejos'], 0.8)
    luz = mat(T.get('sol', '#FFE08A'))
    x = -11
    i = 0
    while x < 11:
        w = 1.0 + r.random() * 1.4
        h = (1.4 + r.random() * 3.2) if cerca else (2.5 + r.random() * 4.5)
        poligono(f'ed{i}', [(x, -5.2), (x + w, -5.2), (x + w, -5 + h), (x, -5 + h)], 0.01 * i, base)
        poligono(f'ed{i}s', [(x + w * 0.72, -5.2), (x + w, -5.2), (x + w, -5 + h), (x + w * 0.72, -5 + h)], 0.01 * i + 0.002, sombra)
        if cerca:
            yy = -4.6
            while yy < -5 + h - 0.5:
                xx = x + 0.18
                while xx < x + w * 0.65:
                    if r.random() < 0.5:
                        poligono(f'v{i}_{xx:.2f}_{yy:.2f}', [(xx, yy), (xx + 0.18, yy), (xx + 0.18, yy + 0.26), (xx, yy + 0.26)], 0.01 * i + 0.004, luz)
                    xx += 0.36
                yy += 0.55
        x += w + 0.12
        i += 1


def luna():
    limpiar()
    camara(2.0, 2.0, 1024, 1024)
    r = random.Random('luna')
    disco('luna', 0, 0, 0.995, 0, mat('#ECE6D6'), n=128)
    for i in range(15):
        a, d = r.random() * 2 * math.pi, r.random() * 0.78
        rr = 0.05 + r.random() * 0.14
        cx, cy = math.cos(a) * d, math.sin(a) * d
        disco(f'crater{i}', cx, cy, rr, 0.01 + i * 0.001, mat('#CFC6B2'))
        disco(f'crater{i}i', cx + rr * 0.15, cy - rr * 0.15, rr * 0.72, 0.0105 + i * 0.001, mat('#BDB39C'))
    # sombra plana en creciente (lado derecho)
    pts = [(math.cos(a) * 0.995, math.sin(a) * 0.995) for a in (math.pi / 2 - i / 64 * math.pi for i in range(65))]
    pts += [(math.cos(a) * 0.55, math.sin(a) * 0.995) for a in (-math.pi / 2 + i / 64 * math.pi for i in range(65))]
    poligono('sombra', pts, 0.05, mat('#A9A0B8'))
    bpy.context.scene.render.use_freestyle = False  # el contorno lo pone el motor (el disco se rompe en piezas)
    render(os.path.join(SALIDA, 'objetos', 'luna.png'))


def fondo(tema, T, escenario):
    for capa in ('lejos', 'cerca'):
        limpiar()
        camara(20.0, 10.0, 2048, 1024)
        bpy.context.scene.render.line_thickness_mode = 'ABSOLUTE'
        r = random.Random(f'{tema}-{escenario}-{capa}')
        if escenario == 'ciudad':
            skyline(r, T, capa == 'cerca')
        elif capa == 'lejos':
            cordillera(r, T)
        else:
            lomas(r, T)
        for ls in bpy.context.scene.view_layers[0].freestyle_settings.linesets:
            ls.linestyle.thickness = 2.0 if capa == 'lejos' else 3.0
            ls.linestyle.color = tuple(hex_rgb(T['lejos' if capa == 'lejos' else 'cerca'], 0.55))  # contorno fino del mismo tono (fondos)
        render(os.path.join(SALIDA, 'fondos', tema, escenario, f'{capa}.png'))


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--temas', default='')
    ap.add_argument('--escenarios', default='campo,ciudad')
    ap.add_argument('--luna', action='store_true')
    a = ap.parse_args(argv)
    TT = temas()
    elegidos = [t for t in (a.temas.split(',') if a.temas else TT.keys()) if t in TT]
    print('Blender', bpy.app.version_string, '· temas:', ', '.join(elegidos))
    if a.luna:
        luna()
    for t in elegidos:
        for e in a.escenarios.split(','):
            fondo(t, TT[t], e)
