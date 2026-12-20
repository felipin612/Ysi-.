"""¿Y SI...? - escena 3D en Blender (bpy): el personaje mira cómo la Luna se rompe.
Uso: python3 escena_luna.py <ancho> <alto> <muestras> <salida.png> [blend_out]
"""
import sys, math, random
import bpy, bmesh
from mathutils import Vector, Matrix

W, H, SAMPLES, OUT = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
BLEND_OUT = sys.argv[5] if len(sys.argv) > 5 else None
VERTICAL = H > W
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene


def hexcol(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)


def mat_basic(name, color, rough=0.45, emis=None, emis_str=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexcol(color)
    b.inputs['Roughness'].default_value = rough
    if emis:
        b.inputs['Emission Color'].default_value = hexcol(emis)
        b.inputs['Emission Strength'].default_value = emis_str
    return m


def mat_outline():
    m = bpy.data.materials.new('Contorno')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    mix = nt.nodes.new('ShaderNodeMixShader')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = hexcol('#111111')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs[0])
    nt.links.new(em.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


OUTLINE = mat_outline()


def add_outline(obj, thick=0.035, slot_offset=None):
    """Contorno tipo dibujo: copia inflada con normales invertidas (inverted hull)."""
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    bm.from_object(obj, dg)
    bm.normal_update()
    sx = max(obj.scale) if hasattr(obj, 'scale') else 1.0
    for v in bm.verts:
        v.co += v.normal * (thick / max(sx, 1e-4))
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(obj.name + '_contorno')
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(OUTLINE)
    ob = bpy.data.objects.new(obj.name + '_contorno', me)
    scn.collection.objects.link(ob)
    ob.parent = obj
    for attr in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'):
        setattr(ob, attr, False)


def shade_smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def new_obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scn.collection.objects.link(ob)
    return ob


# ---------- Materiales ----------
M_TINTA = mat_basic('Tinta', '#151515', rough=0.35)
M_CABEZA = mat_basic('Cabeza', '#fff6e6', rough=0.5)
M_OJO = mat_basic('Ojo', '#0c0c0c', rough=0.15)
M_BRILLO = mat_basic('Brillo', '#ffffff', emis='#ffffff', emis_str=3)
M_BOCA = mat_basic('Boca', '#5a1020', rough=0.4)
M_BUFANDA = mat_basic('Bufanda', '#ff3b3b', rough=0.55)
M_MEJILLA = mat_basic('Mejilla', '#ff8f8f', rough=0.6)
M_ESTRELLA = mat_basic('Estrella', '#ffffff', emis='#fff6d0', emis_str=6)
M_MAGMA = mat_basic('Magma', '#ff6a00', emis='#ff7a1a', emis_str=9)

# Planeta: océano / continentes con ruido
M_PLANETA = bpy.data.materials.new('Planeta')
M_PLANETA.use_nodes = True
nt = M_PLANETA.node_tree
bsdf = nt.nodes['Principled BSDF']
bsdf.inputs['Roughness'].default_value = 0.55
noise = nt.nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value = 2.4
noise.inputs['Detail'].default_value = 3
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.interpolation = 'CONSTANT'
ramp.color_ramp.elements[0].color = hexcol('#2b7de9')
ramp.color_ramp.elements[1].position = 0.5
ramp.color_ramp.elements[1].color = hexcol('#46c35b')
e = ramp.color_ramp.elements.new(0.66)
e.color = hexcol('#3aa64e')
nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])

# Luna: superficie con cráteres (voronoi como bump)
M_LUNA = bpy.data.materials.new('Luna')
M_LUNA.use_nodes = True
nt = M_LUNA.node_tree
bsdf = nt.nodes['Principled BSDF']
bsdf.inputs['Base Color'].default_value = hexcol('#efe6c8')
bsdf.inputs['Roughness'].default_value = 0.8
vor = nt.nodes.new('ShaderNodeTexVoronoi')
vor.inputs['Scale'].default_value = 3.2
vor.feature = 'DISTANCE_TO_EDGE' if False else 'F1'
cr = nt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].position = 0.0
cr.color_ramp.elements[0].color = (0.55, 0.55, 0.55, 1)
cr.color_ramp.elements[1].position = 0.28
cr.color_ramp.elements[1].color = (1, 1, 1, 1)
nt.links.new(vor.outputs['Distance'], cr.inputs['Fac'])
mixc = nt.nodes.new('ShaderNodeMix')
mixc.data_type = 'RGBA'
mixc.blend_type = 'MULTIPLY'
mixc.inputs['Factor'].default_value = 1.0
mixc.inputs['A'].default_value = hexcol('#efe6c8')
nt.links.new(cr.outputs['Color'], mixc.inputs['B'])
nt.links.new(mixc.outputs['Result'], bsdf.inputs['Base Color'])
bump = nt.nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value = 0.6
nt.links.new(vor.outputs['Distance'], bump.inputs['Height'])
nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])


# ---------- Helpers de geometría ----------
def sphere(name, loc, r, mat, scale=(1, 1, 1), subdiv=4, outline=0.0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=r)
    ob = new_obj(name, bm)
    ob.location = loc
    ob.scale = scale
    ob.data.materials.append(mat)
    shade_smooth(ob)
    if outline:
        add_outline(ob, outline)
    return ob


def tube(name, a, b, r, mat, outline=0.03):
    a, b = Vector(a), Vector(b)
    d = b - a
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r, radius2=r, depth=d.length)
    ob = new_obj(name, bm)
    ob.location = (a + b) / 2
    ob.rotation_mode = 'QUATERNION'
    ob.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    ob.data.materials.append(mat)
    shade_smooth(ob)
    if outline:
        add_outline(ob, outline)
    return ob


def limb(name, pts, r=0.075):
    for i in range(len(pts) - 1):
        tube(f'{name}_{i}', pts[i], pts[i + 1], r, M_TINTA)
    for i, p in enumerate(pts):
        sphere(f'{name}_j{i}', p, r, M_TINTA, subdiv=3, outline=0.03)


# ---------- Planeta ----------
PR = 3.4
sphere('Planeta', (0, 0, -PR), PR, M_PLANETA, subdiv=6, outline=0.05)

# ---------- Personaje (stickman 3D) ----------
HIP, NECK = (0, 0, 0.82), (0, 0, 1.48)
limb('columna', [HIP, NECK], r=0.08)
limb('pierna_i', [HIP, (-0.2, 0.02, 0.42), (-0.34, -0.06, 0.06)])
limb('pierna_d', [HIP, (0.2, 0.0, 0.44), (0.36, -0.04, 0.06)])
limb('brazo_d', [(0, 0, 1.40), (0.42, -0.05, 1.82), (0.78, 0.05, 2.32)])
limb('brazo_i', [(0, 0, 1.40), (-0.5, -0.12, 1.55), (-0.46, -0.22, 2.02)])
sphere('mano_d', (0.8, 0.06, 2.36), 0.11, M_TINTA, subdiv=3, outline=0.03)
sphere('mano_i', (-0.47, -0.24, 2.05), 0.11, M_TINTA, subdiv=3, outline=0.03)
for x in (-0.34, 0.36):
    sphere('pie', (x, -0.12, 0.05), 0.12, M_TINTA, scale=(1, 1.5, 0.6), subdiv=3, outline=0.03)

HEAD = Vector((0, 0, 1.98))
head = sphere('Cabeza', HEAD, 0.46, M_CABEZA, subdiv=5, outline=0.04)
# cara mirando hacia arriba-derecha (hacia la Luna) y un poco a cámara
look = Vector((0.3, -1.0, 0.32)).normalized()
side = Vector((0, 0, 1)).cross(look).normalized()
up = look.cross(side).normalized()


def on_face(u, v, depth=0.0):
    dirv = (look + side * u + up * v).normalized()
    return HEAD + dirv * (0.46 - depth)


for s in (-1, 1):
    eye = sphere('Ojo', on_face(0.32 * s, 0.12, 0.02), 0.085, M_OJO, scale=(1, 1, 1.35), subdiv=3)
    sphere('Brillo', on_face(0.32 * s + 0.05, 0.2, -0.045), 0.025, M_BRILLO, subdiv=2)
    sphere('Mejilla', on_face(0.48 * s, -0.12, 0.01), 0.06, M_MEJILLA, scale=(1, 1, 0.6), subdiv=2)
sphere('Boca', on_face(0.0, -0.26, 0.01), 0.075, M_BOCA, scale=(1, 1, 1.25), subdiv=3)

# bufanda roja con cola al viento
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=0.2, radius2=0.17, depth=0.13)
buf = new_obj('Bufanda', bm)
buf.location = (0, 0, 1.5)
buf.data.materials.append(M_BUFANDA)
shade_smooth(buf)
add_outline(buf, 0.03)
tube('Bufanda_cola', (-0.12, 0.1, 1.5), (-0.55, 0.32, 1.38), 0.06, M_BUFANDA)
tube('Bufanda_cola2', (-0.55, 0.32, 1.38), (-0.85, 0.42, 1.48), 0.05, M_BUFANDA)

# ---------- Luna rompiéndose ----------
MOON_C = Vector((2.55, 2.8, 4.75))
MR = 1.25
bm = bmesh.new()
bmesh.ops.create_icosphere(bm, subdivisions=5, radius=MR)
seeds = [Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized() for _ in range(9)]
groups = {i: [] for i in range(len(seeds))}
for f in bm.faces:
    c = f.calc_center_median().normalized()
    k = max(range(len(seeds)), key=lambda i: c.dot(seeds[i]))
    groups[k].append(f.index)
src = new_obj('LunaBase', bm)
for k, fidx in groups.items():
    if not fidx:
        continue
    bmk = bmesh.new()
    bmk.from_mesh(src.data)
    bmk.faces.ensure_lookup_table()
    keep = set(fidx)
    bmesh.ops.delete(bmk, geom=[f for f in bmk.faces if f.index not in keep], context='FACES')
    piece = new_obj(f'Luna_{k}', bmk)
    piece.data.materials.append(M_LUNA)
    piece.data.materials.append(M_MAGMA)
    shade_smooth(piece)
    add_outline(piece, 0.045)
    sol = piece.modifiers.new('grosor', 'SOLIDIFY')
    sol.thickness = 0.32
    sol.offset = -1
    sol.material_offset = 1
    sol.material_offset_rim = 1
    sol.use_even_offset = True
    push = 0.22 + 1.0 * (k / len(seeds)) ** 1.5
    dirk = seeds[k]
    piece.location = MOON_C + dirk * push
    piece.rotation_euler = (random.uniform(-0.2, 0.2), random.uniform(-0.2, 0.2), random.uniform(-0.2, 0.2))
bpy.data.objects.remove(src)
# núcleo incandescente que se ve por las grietas
sphere('NucleoLuna', MOON_C, MR * 0.62, M_MAGMA, subdiv=3)
luz_luna = bpy.data.lights.new('LuzLuna', 'POINT')
luz_luna.energy = 1800
luz_luna.color = hexcol('#ff8a3a')[:3]
luz_luna.shadow_soft_size = 0.6
lo = bpy.data.objects.new('LuzLuna', luz_luna)
lo.location = MOON_C
scn.collection.objects.link(lo)

# rocas que salen volando
M_ROCA = M_LUNA
for i in range(26):
    t = random.uniform(0.25, 1.0)
    p = MOON_C + Vector((random.uniform(-2.2, 1.6), random.uniform(-1.5, 0.5), random.uniform(-2.6, 1.6))) * t
    r = random.uniform(0.08, 0.26)
    rk = sphere('Roca', p, r, M_ROCA, scale=(1, random.uniform(0.6, 1.2), random.uniform(0.6, 1.0)), subdiv=1, outline=0.02)
    rk.rotation_euler = (random.random() * 3, random.random() * 3, random.random() * 3)
    for p_ in rk.data.polygons:
        p_.use_smooth = False

# ---------- Estrellas ----------
bm = bmesh.new()
for i in range(260):
    v = Vector((random.uniform(-1, 1), random.uniform(0.4, 1), random.uniform(-0.3, 1))).normalized() * 40
    m = Matrix.Translation(v)
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=random.uniform(0.04, 0.13), matrix=m)
st = new_obj('Estrellas', bm)
st.data.materials.append(M_ESTRELLA)

# ---------- Mundo: degradé espacial ----------
world = bpy.data.worlds.new('Espacio')
scn.world = world
world.use_nodes = True
nt = world.node_tree
bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
wr = nt.nodes.new('ShaderNodeValToRGB')
wr.color_ramp.elements[0].color = hexcol('#3b1c63')
wr.color_ramp.elements[1].color = hexcol('#0a0f2e')
nt.links.new(tc.outputs['Window'], sep.inputs[0])
nt.links.new(sep.outputs['Y'], wr.inputs['Fac'])
nt.links.new(wr.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 1.0

# ---------- Luces ----------
sun = bpy.data.lights.new('Sol', 'SUN')
sun.energy = 4.5
sun.angle = 0.2
sun.color = hexcol('#fff1dc')[:3]
so = bpy.data.objects.new('Sol', sun)
so.rotation_euler = (math.radians(55), 0, math.radians(-35))
scn.collection.objects.link(so)
fill = bpy.data.lights.new('Relleno', 'AREA')
fill.energy = 450
fill.size = 6
fill.color = hexcol('#8fb4ff')[:3]
fo = bpy.data.objects.new('Relleno', fill)
fo.location = (-5, -5, 3)
fo.rotation_euler = (math.radians(70), 0, math.radians(-45))
scn.collection.objects.link(fo)

# ---------- Cámara ----------
cam = bpy.data.cameras.new('Cam')
co = bpy.data.objects.new('Cam', cam)
scn.collection.objects.link(co)
scn.camera = co
if VERTICAL:
    cam.lens = 30
    co.location = (0.3, -6.9, 1.0)
    target = Vector((0.85, 0, 2.45))
else:
    cam.lens = 30
    co.location = (-0.2, -9.6, 2.3)
    target = Vector((2.0, 0, 2.75))
cam.sensor_fit = 'AUTO'
dirc = target - Vector(co.location)
co.rotation_euler = dirc.to_track_quat('-Z', 'Y').to_euler()

# ---------- Render ----------
scn.render.engine = 'CYCLES'
scn.cycles.device = 'CPU'
scn.cycles.samples = SAMPLES
scn.cycles.use_denoising = True
scn.cycles.max_bounces = 4
scn.cycles.transparent_max_bounces = 8
scn.render.resolution_x = W
scn.render.resolution_y = H
scn.render.resolution_percentage = 100
scn.view_settings.view_transform = 'AgX'
scn.view_settings.look = 'AgX - Punchy'
scn.render.image_settings.file_format = 'PNG'
scn.render.filepath = OUT
if BLEND_OUT:
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
bpy.ops.render.render(write_still=True)
print('OK', OUT)
