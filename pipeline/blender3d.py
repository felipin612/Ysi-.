#!/usr/bin/env python3
"""Escenas 3D con BLENDER (orden de Felipe 05/12/2026: usar Blender como herramienta principal).

Blender corre como módulo de Python (`pip install bpy==4.5.0`, requiere Python 3.11): es el Blender oficial,
libre y gratis, sin ventana. Renderiza con Cycles en CPU usando sombreado plano "low-poly" (cada cara con un
tono según su orientación) + contorno de tinta, así el 3D combina con el estilo flat / vector plano de la marca.
Los colores salen de los 3 temas (flat, stickman, noche) de render/src/themes.js.

Uso:
  python pipeline/blender3d.py <preset> <tema> <formato 16:9|9:16> <segundos> <salida.mp4> [--alto=720] [--fps=15] [--semilla=1] [--foto=0.5 (PNG de un cuadro)]
  python pipeline/blender3d.py lista            -> presets disponibles

Presets: planeta, ciudad, dinero, cohete, campo, cerebro, reloj, grafico.
El clip sale sin audio; Remotion lo usa de fondo de la escena (`fondo3d` en el storyboard) y dibuja encima
textos, stickman e íconos. Costo: cero (todo corre en GitHub Actions).
"""
import math, os, random, shutil, subprocess, sys, tempfile

TEMAS = {
    "flat": {"cielo": ("#7CC8FF", "#CDEBFF"), "suelo": "#6BCB77", "suelo2": "#4FAF5C", "lejos": "#9DB8E8", "cerca": "#5F7FD1",
             "accent": "#FF8A00", "a2": "#3D8BFF", "a3": "#FF5A5F", "ok": "#22B573", "ink": "#1D1A2B", "sol": "#FFD23F", "card": "#FFFFFF"},
    "stickman": {"cielo": ("#FFD9A8", "#FFF1DD"), "suelo": "#9ED36A", "suelo2": "#7DBA4C", "lejos": "#F4B183", "cerca": "#E58E5A",
                 "accent": "#E8590C", "a2": "#2F80ED", "a3": "#E0444A", "ok": "#1F9E70", "ink": "#1D1A2B", "sol": "#FFB020", "card": "#FFFFFF"},
    "noche": {"cielo": ("#1B2A6B", "#3A4FA8"), "suelo": "#2E3A7A", "suelo2": "#242E63", "lejos": "#3F4E9C", "cerca": "#2A3577",
              "accent": "#FFB020", "a2": "#3DD6F5", "a3": "#FF6B6B", "ok": "#5AD1A0", "ink": "#14112B", "sol": "#FFE08A", "card": "#FFFFFF"},
}
TEMAS["infografia"], TEMAS["cine"] = TEMAS["flat"], TEMAS["noche"]
PRESETS = ["planeta", "ciudad", "dinero", "cohete", "campo", "cerebro", "reloj", "grafico"]
# Escenario 2D de cada escena -> preset 3D sugerido (para "fondo3d": "auto").
DESDE_ESCENARIO = {"espacio": "planeta", "ciudad": "ciudad", "campo": "campo", "oficina": "grafico", "interior": "reloj",
                   "laboratorio": "cerebro", "antiguo": "reloj", "abstracto": "dinero"}


def rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


def main(argv):
    if len(argv) >= 1 and argv[0] == "lista":
        print("\n".join(PRESETS)); return 0
    if len(argv) < 5:
        print(__doc__); return 2
    preset, tema, formato, segundos, salida = argv[:5]
    opt = dict(a[2:].split("=", 1) for a in argv[5:] if a.startswith("--") and "=" in a)
    preset = DESDE_ESCENARIO.get(preset, preset)
    if preset not in PRESETS:
        print(f"preset desconocido: {preset}. Opciones: {', '.join(PRESETS)}"); return 2
    import bpy  # Blender (pip install bpy==4.5.0)
    t = TEMAS.get(tema, TEMAS["flat"])
    fps = int(opt.get("fps", 15))  # se anima a 15 cps y el MP4 sale a 30 (cada cuadro dura 2): 4x más rápido en CPU
    vertical = formato == "9:16"
    alto = int(opt.get("alto", 1280 if vertical else 720))  # 720p; Remotion lo escala a 1080 al componer
    vertical = formato == "9:16"
    w, h = (alto * 9 // 16, alto) if vertical else (alto * 16 // 9, alto)
    w, h = w - w % 2, h - h % 2
    frames = max(1, round(float(segundos) * fps))
    random.seed(int(opt.get("semilla", 1)))

    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = int(opt.get("muestras", 3))
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 0
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.use_adaptive_sampling = False
    sc.cycles.pixel_filter_width = 1.2
    sc.view_settings.view_transform = "Standard"  # colores exactos de la marca
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.fps = fps
    sc.frame_start, sc.frame_end = 1, frames
    sc.render.image_settings.file_format = "PNG"
    sc.render.threads_mode = "AUTO"

    # ---------- materiales: plano low-poly (tono por orientación de la cara) + tinta ----------
    mats = {}

    def mat(hexcol, brillo=1.0):
        key = (hexcol, brillo)
        if key in mats:
            return mats[key]
        m = bpy.data.materials.new(f"m{len(mats)}")
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        dot = nt.nodes.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = (0.45, -0.55, 0.70)  # luz de arriba a la izquierda
        nt.links.new(geo.outputs["Normal"], dot.inputs[0])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.interpolation = "CONSTANT"  # bandas duras, look vector
        base = rgb(hexcol)
        osc = tuple(c * 0.62 for c in base[:3]) + (1,)
        med = tuple(c * 0.82 for c in base[:3]) + (1,)
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.0, osc
        ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.62, base
        e = ramp.color_ramp.elements.new(0.25); e.color = med
        maprange = nt.nodes.new("ShaderNodeMapRange")
        maprange.inputs["From Min"].default_value = -1
        nt.links.new(dot.outputs["Value"], maprange.inputs["Value"])
        nt.links.new(maprange.outputs["Result"], ramp.inputs["Fac"])
        em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = brillo
        nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(em.outputs[0], out.inputs[0])
        mats[key] = m
        return m

    def mat_plano(hexcol, brillo=1.0):
        m = bpy.data.materials.new("p")
        m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = rgb(hexcol); em.inputs[1].default_value = brillo
        out = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(em.outputs[0], out.inputs[0])
        return m

    tinta = bpy.data.materials.new("tinta")
    tinta.use_nodes = True
    nt = tinta.node_tree; nt.nodes.clear()
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = rgb(t["ink"])
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], mix.inputs[0])
    nt.links.new(em.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2])
    out = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(mix.outputs[0], out.inputs[0])

    def objeto(o, hexcol, borde=0.035, liso=False, brillo=1.0):
        o.data.materials.clear()
        o.data.materials.append(mat(hexcol, brillo))
        if not liso:
            for p in o.data.polygons:
                p.use_smooth = False
        if borde:
            o.data.materials.append(tinta)
            s = o.modifiers.new("contorno", "SOLIDIFY")
            s.thickness, s.offset, s.use_flip_normals, s.material_offset = borde, 1, True, 1
        return o

    def add(kind, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), col="#FFFFFF", borde=0.035, **kw):
        getattr(bpy.ops.mesh, f"primitive_{kind}_add")(location=loc, rotation=rot, **kw)
        o = bpy.context.active_object
        o.scale = scale
        return objeto(o, col, borde)

    def key(o, f, **props):
        for k, v in props.items():
            setattr(o, k, v)
            o.keyframe_insert(k, frame=f)

    def lineal(o):
        if o.animation_data and o.animation_data.action:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"

    # ---------- cielo degradado (mundo) ----------
    world = bpy.data.worlds.new("cielo"); sc.world = world
    world.use_nodes = True
    wn = world.node_tree; wn.nodes.clear()
    tc = wn.nodes.new("ShaderNodeTexCoord")
    sep = wn.nodes.new("ShaderNodeSeparateXYZ")
    wn.links.new(tc.outputs["Window"], sep.inputs[0])
    wr = wn.nodes.new("ShaderNodeValToRGB")
    wr.color_ramp.elements[0].color = rgb(t["cielo"][1])
    wr.color_ramp.elements[1].color = rgb(t["cielo"][0])
    wn.links.new(sep.outputs["Y"], wr.inputs["Fac"])
    bg = wn.nodes.new("ShaderNodeBackground")
    wn.links.new(wr.outputs["Color"], bg.inputs[0])
    wo = wn.nodes.new("ShaderNodeOutputWorld"); wn.links.new(bg.outputs[0], wo.inputs[0])

    # ---------- cámara ----------
    cam_data = bpy.data.cameras.new("cam")
    cam = bpy.data.objects.new("cam", cam_data)
    sc.collection.objects.link(cam); sc.camera = cam
    cam_data.lens = 26 if vertical else 35
    target = bpy.data.objects.new("mira", None); sc.collection.objects.link(target)
    tr_c = cam.constraints.new("TRACK_TO"); tr_c.target = target
    tr_c.track_axis, tr_c.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"
    F = frames

    def estrellas(n=120, radio=40):
        for _ in range(n):
            a, b = random.uniform(0, math.tau), random.uniform(-0.2, 1.2)
            add("ico_sphere", loc=(radio * math.cos(a) * math.cos(b), radio * math.sin(a) * math.cos(b), radio * math.sin(b)),
                scale=[random.uniform(0.05, 0.16)] * 3, col=t["sol"], borde=0, subdivisions=1)

    # ---------- presets ----------
    if preset == "planeta":
        if tema != "noche":
            world.node_tree.nodes[2].color_ramp.elements[0].color = rgb("#22306E")
            world.node_tree.nodes[2].color_ramp.elements[1].color = rgb("#1B2A6B")
        estrellas()
        pl = add("ico_sphere", col=t["a2"], subdivisions=3, borde=0.05)
        bpy.ops.object.empty_add(location=(0, 0, 0)); giro = bpy.context.active_object
        pl.parent = giro
        for _ in range(9):  # continentes low-poly
            a, b = random.uniform(0, math.tau), random.uniform(-1.1, 1.1)
            c = add("ico_sphere", loc=(0.93 * math.cos(a) * math.cos(b), 0.93 * math.sin(a) * math.cos(b), 0.93 * math.sin(b)),
                    scale=(random.uniform(0.25, 0.45),) * 2 + (0.18,), col=t["ok"], borde=0, subdivisions=1)
            c.rotation_mode = "QUATERNION"
            c.rotation_quaternion = c.location.to_track_quat("Z", "Y")
            c.parent = giro
        luna = add("ico_sphere", loc=(2.2, 0, 0.4), scale=(0.27,) * 3, col="#E8E6F2", subdivisions=2)
        bpy.ops.object.empty_add(location=(0, 0, 0)); orb = bpy.context.active_object
        orb.rotation_euler = (0.25, 0, 0); luna.parent = orb
        anillo = add("torus", scale=(1, 1, 0.05), rot=(1.25, 0.2, 0), col=t["accent"], major_radius=1.55, minor_radius=0.04, borde=0)
        key(giro, 1, rotation_euler=(0, 0, 0)); key(giro, F, rotation_euler=(0, 0, math.radians(0.9 * F)))
        key(orb, 1, rotation_euler=(0.25, 0, 0)); key(orb, F, rotation_euler=(0.25, 0, math.radians(1.6 * F)))
        lineal(giro); lineal(orb)
        d0, d1 = (7.5, 6.3) if vertical else (5.2, 4.4)
        key(cam, 1, location=(0, -d0, 1.2)); key(cam, F, location=(1.0, -d1, 0.7))
        target.location = (0, 0, -0.35 if vertical else 0)

    elif preset == "ciudad":
        add("plane", scale=(60, 60, 1), col=t["suelo"], borde=0)
        add("cube", loc=(0, 0, 0.02), scale=(1.6, 60, 0.02), col="#4A4E69", borde=0)
        cols = [t["cerca"], t["lejos"], t["a2"], t["card"], t["accent"]]
        for i in range(-12, 13):
            for lado in (-1, 1):
                if random.random() < 0.15:
                    continue
                hgt = random.uniform(1.2, 4.8)
                x = lado * random.uniform(2.6, 4.2)
                add("cube", loc=(x, i * 2.4, hgt), scale=(0.85, 0.9, hgt), col=random.choice(cols), borde=0.05)
                for k in range(int(hgt * 0.9)):
                    add("cube", loc=(x - lado * 0.86, i * 2.4, 0.9 + k * 2), scale=(0.02, 0.5, 0.35), col=t["sol"], borde=0)
        for j in range(5):  # autos
            car = add("cube", loc=(random.choice((-0.5, 0.5)), -20 + j * 9, 0.32), scale=(0.35, 0.7, 0.28), col=random.choice([t["a3"], t["accent"], t["card"]]))
            key(car, 1, location=car.location.copy())
            key(car, F, location=(car.location.x, car.location.y + (0.08 if car.location.x > 0 else -0.06) * F, 0.32))
            lineal(car)
        z = 2.6 if vertical else 1.8
        key(cam, 1, location=(0, -26, z)); key(cam, F, location=(0, -26 + 0.055 * F, z + 0.6))
        key(target, 1, location=(0, 0, 2.2)); key(target, F, location=(0, 0.055 * F, 2.4))
        lineal(cam); lineal(target)

    elif preset == "dinero":
        add("plane", scale=(40, 40, 1), col=t["suelo2"] if tema != "noche" else t["suelo"], borde=0)
        oro = "#FFC83D"
        for i in range(6):  # pilas de monedas
            for k in range(random.randint(3, 9)):
                add("cylinder", loc=(-3 + i * 1.2, 1.5 + (i % 2) * 0.8, 0.12 + k * 0.2), scale=(0.45, 0.45, 0.09), col=oro, vertices=16, borde=0.03)
        for j in range(26):  # lluvia de monedas
            m = add("cylinder", loc=(random.uniform(-4, 4), random.uniform(-1.5, 2.5), 0), scale=(0.42, 0.42, 0.08),
                    col=oro, vertices=16, rot=(math.radians(90), 0, 0))
            z0, vel = random.uniform(6, 16), random.uniform(0.06, 0.12)
            fin = min(F, max(2, int((z0 - 0.3) / vel)))
            key(m, 1, location=(m.location.x, m.location.y, z0), rotation_euler=(1.57, 0, 0))
            key(m, fin, location=(m.location.x, m.location.y, z0 - vel * fin), rotation_euler=(1.57 + 0.15 * fin, 0.08 * fin, 0))
            lineal(m)
        billete = add("cube", loc=(0, -1.2, 0.08), scale=(1.2, 0.55, 0.04), col=t["ok"])
        key(billete, 1, rotation_euler=(0, 0, 0)); key(billete, F, rotation_euler=(0, 0, math.radians(0.5 * F))); lineal(billete)
        d = 11 if vertical else 9
        key(cam, 1, location=(-2, -d, 3.4)); key(cam, F, location=(2, -d + 1.5, 2.8))
        target.location = (0, 0.5, 1.4 if vertical else 1.1)

    elif preset == "cohete":
        if tema != "noche":
            world.node_tree.nodes[2].color_ramp.elements[0].color = rgb("#3A4FA8")
            world.node_tree.nodes[2].color_ramp.elements[1].color = rgb("#22306E")
        estrellas(160, 30)
        bpy.ops.object.empty_add(location=(0, 0, 0)); cohete = bpy.context.active_object
        partes = [add("cylinder", loc=(0, 0, 0), scale=(0.5, 0.5, 1.3), col=t["card"], vertices=12),
                  add("cone", loc=(0, 0, 1.9), scale=(0.5, 0.5, 0.6), col=t["a3"], vertices=12),
                  add("cylinder", loc=(0, -0.48, 0.5), rot=(1.57, 0, 0), scale=(0.22, 0.22, 0.05), col=t["a2"], vertices=12)]
        for a in range(3):
            ang = a * math.tau / 3
            partes.append(add("cube", loc=(0.55 * math.cos(ang), 0.55 * math.sin(ang), -1.0), rot=(0, 0, ang), scale=(0.3, 0.05, 0.45), col=t["a3"]))
        llama = add("cone", loc=(0, 0, -1.75), rot=(math.pi, 0, 0), scale=(0.38, 0.38, 0.6), col=t["accent"], vertices=10, borde=0)
        llama2 = add("cone", loc=(0, 0, -1.6), rot=(math.pi, 0, 0), scale=(0.22, 0.22, 0.38), col=t["sol"], vertices=10, borde=0)
        for p in partes + [llama, llama2]:
            p.parent = cohete
        for f in range(1, F + 1, 3):  # llama que tiembla
            s = 0.6 + 0.18 * math.sin(f * 1.7)
            key(llama, f, scale=(0.38, 0.38, s))
        key(cohete, 1, location=(0, 0, -0.5), rotation_euler=(0.12, 0, 0))
        key(cohete, F, location=(0, 0, -0.5 + 0.01 * F), rotation_euler=(0.12, 0, math.radians(0.6 * F)))
        lineal(cohete)
        nubes = []
        for j in range(14):  # nubes / humo que pasan hacia abajo (sensación de velocidad)
            n = add("ico_sphere", loc=(random.uniform(-5, 5), random.uniform(-1, 3), random.uniform(-6, 8)),
                    scale=(random.uniform(0.5, 1.2),) * 3, col="#E8E6F2", subdivisions=1)
            key(n, 1, location=n.location.copy()); key(n, F, location=(n.location.x, n.location.y, n.location.z - 0.09 * F)); lineal(n)
        d = 10 if vertical else 8
        key(cam, 1, location=(3, -d, 0)); key(cam, F, location=(3, -d, 0.01 * F))
        key(target, 1, location=(0, 0, -0.2)); key(target, F, location=(0, 0, -0.2 + 0.01 * F))
        lineal(cam); lineal(target)

    elif preset == "campo":
        add("plane", scale=(80, 80, 1), col=t["suelo"], borde=0)
        for i in range(7):  # lomas
            add("uv_sphere", loc=(random.uniform(-25, 25), random.uniform(12, 30), -2), scale=(random.uniform(5, 9), 4, random.uniform(3, 5)),
                col=t["suelo2"], segments=16, ring_count=8, borde=0)
        add("ico_sphere", loc=(10, 45, 16), scale=(3, 3, 3), col=t["sol"], subdivisions=2, borde=0)
        for j in range(40):  # árboles low-poly
            x, y = random.uniform(-14, 14), random.uniform(-6, 22)
            if abs(x) < 1.6:
                continue
            s = random.uniform(0.7, 1.3)
            add("cylinder", loc=(x, y, 0.5 * s), scale=(0.12 * s, 0.12 * s, 0.5 * s), col="#8B5A3C", vertices=6, borde=0.03)
            add("cone", loc=(x, y, 1.7 * s), scale=(0.7 * s, 0.7 * s, 1.0 * s), col=random.choice([t["ok"], t["suelo2"], "#2F9E5B"]), vertices=7)
        add("cube", loc=(0, 5, 0.01), scale=(1.1, 40, 0.01), col="#D9B382", borde=0)  # camino
        casa = add("cube", loc=(4, 9, 0.9), scale=(1.2, 1, 0.9), col=t["card"])
        add("cone", loc=(4, 9, 2.4), scale=(1.6, 1.4, 0.7), col=t["a3"], vertices=4, rot=(0, 0, math.radians(45)))
        for j in range(5):  # nubes
            n = add("ico_sphere", loc=(-20 + j * 9, 30, random.uniform(9, 13)), scale=(2.2, 1, 0.9), col="#FFFFFF", subdivisions=1, borde=0)
            key(n, 1, location=n.location.copy()); key(n, F, location=(n.location.x + 0.03 * F, 30, n.location.z)); lineal(n)
        z = 3.2 if vertical else 2.4
        key(cam, 1, location=(-1.5, -9, z)); key(cam, F, location=(1.5, -9 + 0.03 * F, z + 0.4))
        target.location = (0, 6, 1.6)
        lineal(cam)

    elif preset == "cerebro":
        bpy.ops.object.empty_add(location=(0, 0, 0)); grp = bpy.context.active_object
        rosa = "#FF9EB5"
        for lado in (-1, 1):
            hemi = add("ico_sphere", loc=(lado * 0.52, 0, 0), scale=(0.62, 1.0, 0.72), col=rosa, subdivisions=2, borde=0.05)
            hemi.parent = grp
        for j in range(22):  # chispas/neuronas que orbitan
            a, b, r = random.uniform(0, math.tau), random.uniform(-0.8, 0.8), random.uniform(1.6, 2.4)
            n = add("ico_sphere", loc=(r * math.cos(a), r * math.sin(a), r * math.sin(b)), scale=(0.08,) * 3,
                    col=random.choice([t["sol"], t["a2"], t["accent"]]), subdivisions=1, borde=0)
            n.parent = grp
        key(grp, 1, rotation_euler=(0, 0, -0.4)); key(grp, F, rotation_euler=(0, 0, -0.4 + math.radians(0.7 * F))); lineal(grp)
        for f in range(1, F + 1, 15):
            s = 1 + 0.035 * math.sin(f / 6)
            key(grp, f, scale=(s, s, s))
        add("plane", loc=(0, 0, -1.4), scale=(30, 30, 1), col=t["cielo"][1] if tema != "noche" else t["suelo"], borde=0)
        d = 7.5 if vertical else 5.5
        key(cam, 1, location=(0, -d, 1.5)); key(cam, F, location=(0.8, -d + 0.8, 1.1))
        target.location = (0, 0, 0)

    elif preset == "reloj":
        Z = 1.9
        add("plane", loc=(0, 0, -0.2), scale=(40, 40, 1), col=t["cielo"][1] if tema != "noche" else t["suelo"], borde=0)
        caja = add("cylinder", loc=(0, 0, Z), rot=(1.57, 0, 0), scale=(1.6, 1.6, 0.25), col=t["card"], vertices=32)
        add("torus", loc=(0, -0.05, Z), rot=(1.57, 0, 0), major_radius=1.6, minor_radius=0.13, col=t["accent"], borde=0.03)
        for k in range(12):
            a = k * math.tau / 12
            add("cube", loc=(1.3 * math.sin(a), -0.27, Z + 1.3 * math.cos(a)), rot=(0, a, 0), scale=(0.04, 0.02, 0.12 if k % 3 else 0.2), col=t["ink"], borde=0)
        for (largo, ancho, vel, col) in ((1.1, 0.05, 6.0, t["ink"]), (0.75, 0.07, 0.5, t["ink"])):
            bpy.ops.object.empty_add(location=(0, -0.3, Z)); piv = bpy.context.active_object
            aguja = add("cube", loc=(0, 0, largo / 2), scale=(ancho, 0.02, largo / 2), col=col, borde=0)
            aguja.parent = piv
            key(piv, 1, rotation_euler=(0, 0, 0)); key(piv, F, rotation_euler=(0, math.radians(vel * F), 0)); lineal(piv)
        add("ico_sphere", loc=(0, -0.33, Z), scale=(0.1,) * 3, col=t["a3"], subdivisions=1, borde=0)
        for j in range(10):  # arena / segundos que flotan
            c = add("cube", loc=(random.uniform(-4, 4), random.uniform(1, 4), Z + random.uniform(-2, 3)), scale=(0.15,) * 3,
                    col=random.choice([t["a2"], t["sol"], t["ok"]]), rot=(random.random(), random.random(), 0))
            key(c, 1, rotation_euler=c.rotation_euler.copy()); key(c, F, rotation_euler=(c.rotation_euler.x + 0.03 * F, c.rotation_euler.y + 0.02 * F, 0)); lineal(c)
        d = 9 if vertical else 7.5
        key(cam, 1, location=(-1.2, -d, Z + 0.9)); key(cam, F, location=(1.2, -d + 0.8, Z + 0.5))
        target.location = (0, 0, Z - (0.6 if vertical else 0))

    elif preset == "grafico":
        add("plane", scale=(40, 40, 1), col=t["cielo"][1] if tema != "noche" else t["suelo"], borde=0)
        cols = [t["a2"], t["ok"], t["accent"], t["a3"], t["a2"], t["ok"]]
        n = 6
        for i in range(n):  # barras que crecen escalonadas
            alto_f = 0.8 + i * 0.55 + random.uniform(-0.2, 0.2)
            b = add("cube", loc=(-2.5 + i, 0, 0), scale=(0.35, 0.35, 0.01), col=cols[i])
            ini, fin = 1 + i * 6, min(F, 30 + i * 8)
            key(b, ini, scale=(0.35, 0.35, 0.01), location=(-2.5 + i, 0, 0))
            key(b, max(ini + 1, fin), scale=(0.35, 0.35, alto_f / 2), location=(-2.5 + i, 0, alto_f / 2))
        flecha = add("cone", loc=(3.4, 0, 3.2), rot=(0, math.radians(-35), 0), scale=(0.35, 0.35, 0.5), col=t["ok"], vertices=3)
        key(flecha, 1, location=(3.4, 0, 0.5)); key(flecha, min(F, 70), location=(3.4, 0, 3.2))
        d = 11 if vertical else 8
        key(cam, 1, location=(-3, -d, 2.0)); key(cam, F, location=(2, -d + 1, 3.0))
        target.location = (0.4, 0, 1.0 if vertical else 1.3)

    # ---------- render ----------
    if "foto" in opt:  # vista previa: un solo cuadro (0..1 = posición en el clip) a PNG
        sc.frame_set(max(1, round(float(opt["foto"]) * F)))
        sc.render.filepath = os.path.abspath(salida)
        bpy.ops.render.render(write_still=True)
        print("ok", salida); return 0
    tmp = tempfile.mkdtemp(prefix="b3d_")
    sc.render.filepath = os.path.join(tmp, "f_")
    bpy.ops.render.render(animation=True)
    os.makedirs(os.path.dirname(os.path.abspath(salida)) or ".", exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps), "-start_number", "1", "-i", os.path.join(tmp, "f_%04d.png"),
                    "-vf", "fps=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "veryfast", "-an", salida], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print("ok", salida, f"{w}x{h}", frames, "cuadros")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
