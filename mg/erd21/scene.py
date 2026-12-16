# Bis zum Erdkern – Tag 19: alle 1.198 Arbeiter bekommen Diamant-Schaufeln (Tausch bei T_BOOM, Glitzer statt Explosion); Huss Huss hat die erste. Basis Tag 18 (1.198 Arbeiter, Laster mit 30.000 kleinen Sprengsaetzen (Louis, Top-Kommentar), Huss Huss neuester Arbeiter; Basis Tag 17: Joels + Konstis Laster mit Riesen-Boellern (Hook), Kettenexplosion + Feuerwerk, 2Takt Mani am Zuendkasten, Gabriel mit goldenem Helm, Baldis Riesenbohrer, Bohrmeister rmin), realistische Umgebung (Cycles). Texturen: Poly Haven (CC0), Erde: NASA Blue Marble (gemeinfrei).
# blender -b --factory-startup -P mg/erd03/scene.py -- <OUT> stills=30,200 [samples=32 pct=100 grass=40000] | frames=a-b
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix, Quaternion
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import shared as SH
TEX = os.path.join(HERE, "..", "erd", "tex")
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["/tmp/out"]
OUT = ARGS[0]; os.makedirs(OUT, exist_ok=True)
OPT = dict(a.split("=", 1) for a in ARGS[1:] if "=" in a)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; FPS = SH.FPS
S.render.fps = FPS; S.frame_start = 0; S.frame_end = SH.NF - 1
F = lambda t: int(round(t * FPS))
rnd = random.Random(7)

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [a])
def link(o): S.collection.objects.link(o); return o
def newmat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]
def pbr(name, col, rough=.5, metal=0., sss=0., coat=0., emis=None, es=0.):
    m, nt, b = newmat(name); b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (1., .4, .25); b.inputs["Subsurface Scale"].default_value = .02
    if coat: b.inputs["Coat Weight"].default_value = coat
    if emis: b.inputs["Emission Color"].default_value = hexc(emis); b.inputs["Emission Strength"].default_value = es
    return m
def img(nt, name, colorspace="sRGB"):
    n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(os.path.join(TEX, name)); n.image.colorspace_settings.name = colorspace; return n
def texmat(name, key, scale=.4, tint=None, bump=1.0, worldcoords=True, rough_mul=1.0):
    """PBR-Material aus Poly-Haven-Satz (diff/nor_gl/rough), Projektion ueber Welt-XY (Draufsicht) oder Box"""
    m, nt, b = newmat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale)
    if worldcoords:
        geo = nt.nodes.new("ShaderNodeNewGeometry"); nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
    else: nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    D = img(nt, f"{key}_diff.jpg"); N = img(nt, f"{key}_nor_gl.jpg", "Non-Color"); Rr = img(nt, f"{key}_rough.jpg", "Non-Color")
    for n in (D, N, Rr):
        n.projection = 'BOX' if not worldcoords else 'FLAT'; n.projection_blend = .3; nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    if tint:
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs["Factor"].default_value = 1.
        nt.links.new(D.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = hexc(tint); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    else: nt.links.new(D.outputs["Color"], b.inputs["Base Color"])
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = bump; nt.links.new(N.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    if rough_mul != 1.0:
        mm = nt.nodes.new("ShaderNodeMath"); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = rough_mul; nt.links.new(Rr.outputs["Color"], mm.inputs[0]); nt.links.new(mm.outputs[0], b.inputs["Roughness"])
    else: nt.links.new(Rr.outputs["Color"], b.inputs["Roughness"])
    return m, nt, b, mp, D

def prim(kind, loc=(0, 0, 0), scl=(1, 1, 1), rot=(0, 0, 0), m=None, **kw):
    getattr(bpy.ops.mesh, "primitive_" + kind + "_add")(location=loc, rotation=rot, **kw); o = bpy.context.active_object; o.scale = scl
    if m: o.data.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def bevel(o, w=.02, seg=3):
    b = o.modifiers.new("bev", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; return o
def parent(o, p): o.parent = p; o.matrix_parent_inverse = p.matrix_world.inverted(); return o
def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); link(e); e.location = loc; return e

# ======================================================= WELT: HDRI-Himmel <-> Sternenhimmel (All)
WD = bpy.data.worlds.new("w"); S.world = WD; WD.use_nodes = True; wt = WD.node_tree; wt.nodes.clear()
env = wt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(os.path.join(TEX, OPT.get("hdri", "field.hdr")))
wmap = wt.nodes.new("ShaderNodeMapping"); wtc = wt.nodes.new("ShaderNodeTexCoord"); wmap.inputs["Rotation"].default_value = (0, 0, math.radians(float(OPT.get("hrot", 0))))
wt.links.new(wtc.outputs["Generated"], wmap.inputs["Vector"]); wt.links.new(wmap.outputs["Vector"], env.inputs["Vector"])
bg1 = wt.nodes.new("ShaderNodeBackground"); bg1.inputs["Strength"].default_value = 1.0; wt.links.new(env.outputs["Color"], bg1.inputs["Color"])
vor = wt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 420; vor.feature = 'F1'
wt.links.new(wtc.outputs["Generated"], vor.inputs["Vector"])
ramp = wt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
ramp.color_ramp.elements[1].position = .035; ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
wt.links.new(vor.outputs["Distance"], ramp.inputs["Fac"])
mx0 = wt.nodes.new("ShaderNodeMix"); mx0.data_type = 'RGBA'; mx0.inputs["Factor"].default_value = 1.0; mx0.inputs[6].default_value = hexc("#020511"); wt.links.new(ramp.outputs["Color"], mx0.inputs[7])
bg2 = wt.nodes.new("ShaderNodeBackground"); bg2.inputs["Strength"].default_value = 1.2; wt.links.new(mx0.outputs[2], bg2.inputs["Color"])
wmix = wt.nodes.new("ShaderNodeMixShader"); wt.links.new(bg1.outputs[0], wmix.inputs[1]); wt.links.new(bg2.outputs[0], wmix.inputs[2])
wout = wt.nodes.new("ShaderNodeOutputWorld"); wt.links.new(wmix.outputs[0], wout.inputs["Surface"])
def wkey(f, v): wmix.inputs[0].default_value = v; wmix.inputs[0].keyframe_insert("default_value", frame=f)
wkey(0, 0.); wkey(F(SH.T_SPACE) - 1, 0.); wkey(F(SH.T_SPACE), 1.); wkey(F(SH.T_BACK) - 1, 1.); wkey(F(SH.T_BACK), 0.)
for fc in WD.node_tree.animation_data.action.fcurves:
    for k in fc.keyframe_points: k.interpolation = 'CONSTANT'

sun = bpy.data.lights.new("sun", "SUN"); sun.energy = float(OPT.get("sun", 1.6)); sun.angle = math.radians(10); sun.color = (1., .96, .9)
so = bpy.data.objects.new("sun", sun); link(so); so.rotation_mode = 'QUATERNION'; so.rotation_quaternion = Vector((-.45, -.6, .66)).normalized().to_track_quat('Z', 'Y')

# ======================================================= BODEN mit Loch
GRASS, gnt, gb, gmp, gD = texmat("grass", "aerial_grass_rock", scale=.45, bump=1.2, tint="#d8ffd0")
DIRT, *_ = texmat("dirt", "brown_mud_02", scale=.8, bump=1.4)
# Gras/Erde-Mischung im selben Material (Maske: Abstand zum Loch + Rauschen)
def ground_mat():
    m, nt, b, mp, D = texmat("ground", "aerial_grass_rock", scale=.3, bump=1.1, tint="#e6ffd8")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    D2 = img(nt, "brown_mud_02_diff.jpg"); mp2 = nt.nodes.new("ShaderNodeMapping"); mp2.inputs["Scale"].default_value = (.9, .9, .9); nt.links.new(geo.outputs["Position"], mp2.inputs["Vector"]); nt.links.new(mp2.outputs["Vector"], D2.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sep.inputs[0])
    # Abstand zum Loch (0,0) und zum Erdhaufen
    vl = nt.nodes.new("ShaderNodeVectorMath"); vl.operation = 'LENGTH'
    cxy = nt.nodes.new("ShaderNodeCombineXYZ"); nt.links.new(sep.outputs[0], cxy.inputs[0]); nt.links.new(sep.outputs[1], cxy.inputs[1]); nt.links.new(cxy.outputs[0], vl.inputs[0])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.5; nz.inputs["Detail"].default_value = 8; nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
    ad = nt.nodes.new("ShaderNodeMath"); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .45; nt.links.new(nz.outputs["Fac"], ad.inputs[0]); nt.links.new(vl.outputs["Value"], ad.inputs[2])
    rr = nt.nodes.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = SH.PIT_R + 1.5; rr.inputs["From Max"].default_value = SH.PIT_R + .9; nt.links.new(ad.outputs[0], rr.inputs["Value"])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; nt.links.new(rr.outputs["Result"], mx.inputs["Factor"])
    link_from = b.inputs["Base Color"].links[0].from_socket
    mz = nt.nodes.new("ShaderNodeTexNoise"); mz.inputs["Scale"].default_value = .18; mz.inputs["Detail"].default_value = 4; nt.links.new(geo.outputs["Position"], mz.inputs["Vector"])
    mzr = nt.nodes.new("ShaderNodeMapRange"); mzr.inputs["From Min"].default_value = .3; mzr.inputs["From Max"].default_value = .7; mzr.inputs["To Min"].default_value = .62; mzr.inputs["To Max"].default_value = 1.15; nt.links.new(mz.outputs["Fac"], mzr.inputs["Value"])
    mv = nt.nodes.new("ShaderNodeMix"); mv.data_type = 'RGBA'; mv.blend_type = 'MULTIPLY'; mv.inputs["Factor"].default_value = 1.
    nt.links.new(link_from, mv.inputs[6]); cmb = nt.nodes.new("ShaderNodeCombineXYZ"); [nt.links.new(mzr.outputs["Result"], cmb.inputs[i]) for i in range(3)]; nt.links.new(cmb.outputs[0], mv.inputs[7])
    link_from = mv.outputs[2]; nt.links.new(link_from, mx.inputs[6]); nt.links.new(D2.outputs["Color"], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    return m, rr
GROUND, GMASK = ground_mat()
cl_ = lambda x: max(0., min(1., x))
# feines Gitter um das Loch (mit Mulde), dazu grosse Flaeche bis zum Horizont
bpy.ops.mesh.primitive_grid_add(x_subdivisions=400, y_subdivisions=400, size=38, location=(0, 0, 0)); gr = bpy.context.active_object; gr.name = "near"
import bmesh
bm = bmesh.new(); bm.from_mesh(gr.data)
for v in bm.verts:
    x, y = v.co.x, v.co.y; d = math.hypot(x, y)
    z = .025 * math.sin(x * 1.7 + 1) * math.cos(y * 1.3) + .012 * math.sin(x * 7.1) * math.sin(y * 6.3)
    if d < SH.PIT_R + 1.3: z += .16 * math.sin(cl_((d - SH.PIT_R) / 1.3) * math.pi) ** .8      # Erdwall am Rand
    edge = max(0., (max(abs(x), abs(y)) - 17) / 2); z -= edge * .02
    v.co.z = z
bmesh.ops.delete(bm, geom=[v for v in bm.verts if math.hypot(v.co.x, v.co.y) < SH.PIT_R - .02], context='VERTS')
for v in bm.verts:                                   # gezackten Lochrand auf exakten Kreis ziehen
    d = math.hypot(v.co.x, v.co.y)
    if v.is_boundary and d < SH.PIT_R + .3: v.co.x *= SH.PIT_R / d; v.co.y *= SH.PIT_R / d; v.co.z = 0.
bm.to_mesh(gr.data); bm.free()
smooth(gr); gr.data.materials.append(GROUND)
# Ferne Flaeche als Rahmen um das nahe Gitter (Mitte offen -> das Loch bleibt wirklich offen)
for cx, cy, sx, sy in ((0, 51.5, 85, 33.5), (0, -51.5, 85, 33.5), (51.5, 0, 33.5, 18), (-51.5, 0, 33.5, 18)):
    prim("plane", (cx, cy, -.03), (sx, sy, 1), m=GROUND, size=2)
# Haufen bekommt Erd-Material (eigene Kappe)
HEAPS = {"chef": (2.0, -3.2, .12), "ghost": (-2.3, -3.3, .12)}
for k_, (hx, hy, hz) in HEAPS.items():
    heap = prim("uv_sphere", (hx, hy, -.05), (.55, .5, .28), m=DIRT, segments=40, ring_count=20); smooth(heap)
    hd_ = heap.modifiers.new("d", "DISPLACE"); tx = bpy.data.textures.new("clods" + k_, "CLOUDS"); tx.noise_scale = .09; tx.noise_depth = 4; hd_.texture = tx; hd_.strength = .14
# Steine verstreut
ROCK, *_ = texmat("rock", "gray_rocks", scale=1.6, worldcoords=False, bump=1.5)
for k in range(26):
    a = rnd.random() * 6.283; d = 17.5 + rnd.random() * 6                    # vor der Kamera frei lassen
    r = .04 + rnd.random() * .14
    st = prim("ico_sphere", (math.cos(a) * d, math.sin(a) * d, -r * .3), (r * (1 + rnd.random()), r, r * .7), (rnd.random(), rnd.random(), rnd.random()), m=ROCK, subdivisions=3)
    dm = st.modifiers.new("d", "DISPLACE"); t2 = bpy.data.textures.new("rk%d" % k, "VORONOI"); t2.noise_scale = .3; dm.texture = t2; dm.strength = r * .35
# Gras-Halme (Partikel) auf dem nahen Gitter, nicht im Loch/Haufen
if int(OPT.get("grass", 45000)) > 0:
    vg = gr.vertex_groups.new(name="dens")
    for v in gr.data.vertices:
        x, y = v.co.x, v.co.y; d = math.hypot(x, y); hd = math.hypot(x - .12, y - 1.18)
        wv = cl_((d - SH.PIT_R - 1.0) / .6)
        vg.add([v.index], wv, 'REPLACE')
    ps = gr.modifiers.new("gras", "PARTICLE_SYSTEM").particle_system; pst = ps.settings
    pst.type = 'HAIR'; pst.count = int(OPT.get("grass", 70000)); pst.use_advanced_hair = False; pst.hair_length = .09
    pst.child_type = 'INTERPOLATED'; pst.rendered_child_count = 6; pst.child_length = 1.0; pst.child_length_threshold = .3
    pst.roughness_2 = .04; pst.roughness_endpoint = .05
    pst.root_radius = .9; pst.tip_radius = .0; pst.radius_scale = .004
    ps.vertex_group_density = "dens"
    HM, hnt, hb = newmat("halm"); hi = hnt.nodes.new("ShaderNodeHairInfo"); hr = hnt.nodes.new("ShaderNodeValToRGB")
    hr.color_ramp.elements[0].color = hexc("#2c4a18"); hr.color_ramp.elements[1].color = hexc("#9cbf55"); hnt.links.new(hi.outputs["Intercept"], hr.inputs["Fac"]); hnt.links.new(hr.outputs["Color"], hb.inputs["Base Color"])
    hb.inputs["Roughness"].default_value = .55; hb.inputs["Subsurface Weight"].default_value = .1
    gr.data.materials.append(HM); pst.material = 2
# Baeume in der Ferne (Stamm + Blattwerk-Kugeln)
BARK = pbr("bark", "#4a3424", .85); LEAF = pbr("leaf", "#3d6b22", .7, sss=.15)
for k, (x, y) in enumerate(()):
    s = .9 + rnd.random() * .6; z = 0
    tr = prim("cylinder", (x, y, 2.2 * s), (.22 * s, .22 * s, 2.2 * s), m=BARK, vertices=12)
    for j in range(6):
        b = prim("ico_sphere", (x + rnd.uniform(-1.4, 1.4) * s, y + rnd.uniform(-1.2, 1.2) * s, (4.6 + rnd.uniform(-.5, 1.6)) * s), (1.6 * s, 1.6 * s, 1.4 * s), m=LEAF, subdivisions=3)
        dm = b.modifiers.new("d", "DISPLACE"); t3 = bpy.data.textures.new("lf%d_%d" % (k, j), "CLOUDS"); t3.noise_scale = .5; dm.texture = t3; dm.strength = .6; smooth(b)
# Schild "BIS ZUM ERDKERN"
WOOD = pbr("wood", "#8a5a34", .7); PAINT = pbr("paint", "#f4f1e8", .5)
SX, SY = 3.6, -4.9
for dx in (-.75, .75): prim("cylinder", (SX + dx, SY, .75), (.05, .05, .75), m=WOOD, vertices=10)
board = prim("cube", (SX, SY, 1.25), (.95, .04, .36), m=WOOD); bevel(board, .015)
for row, (txt, z) in enumerate((("BIS ZUM", 1.39), ("ERDKERN", 1.08))):
    bpy.ops.object.text_add(location=(SX, SY - .045, z), rotation=(math.pi / 2, 0, 0)); tx_ = bpy.context.active_object; tx_.data.body = txt; tx_.data.align_x = 'CENTER'; tx_.data.size = .26; tx_.data.extrude = .006; tx_.data.materials.append(PAINT)
# Schubkarre-Ersatz: Eimer + Spitzhacke am Rand
MET = pbr("metal", "#8c9196", .35, metal=1.); prim("cylinder", (-2.6, -4.6, .16), (.17, .17, .16), m=MET, vertices=24)

# ======================================================= ARBEITER (stilisiert, realistische Materialien, ohne Gesicht)
SKIN = pbr("skin", "#c99a78", .55, sss=.2); VEST = pbr("vest", "#ff6a14", .6); STRIPE = pbr("stripe", "#d9dde0", .25, metal=.6)
SHIRT = pbr("shirt", "#2c4f86", .8); PANTS = pbr("pants", "#2f3540", .85); BOOT = pbr("boot", "#3a2a1c", .6); HAT = pbr("hat", "#ffcc1a", .28, coat=.6)
GLAS = pbr("glas", "#101418", .08, metal=.4); HANDLE_M = pbr("handle", "#9b6b3c", .6)
def ghost_mat():
    m, nt, b = newmat("ghost"); nodes = nt.nodes; nodes.remove(b)
    lw = nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = .35
    em = nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = hexc("#bcd4ff"); em.inputs["Strength"].default_value = .9
    tr = nodes.new("ShaderNodeBsdfTransparent"); mx = nodes.new("ShaderNodeMixShader")
    mp = nodes.new("ShaderNodeMapRange"); mp.inputs["To Min"].default_value = .06; mp.inputs["To Max"].default_value = .75; nt.links.new(lw.outputs["Facing"], mp.inputs["Value"])
    nt.links.new(mp.outputs["Result"], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], nt.nodes["Material Output"].inputs["Surface"]); return m
GHOSTM = ghost_mat()
def cyl_between(name, m, r=.05):
    o = prim("cylinder", m=m, vertices=16, radius=r, depth=1.0); smooth(o); o.name = name
    o.data.transform(Matrix.Translation((0, 0, .5)))            # Ursprung an einem Ende, Laenge 1 in +Z
    o.rotation_mode = 'QUATERNION'; return o
def diamond_mat():
    m, nt, b = newmat("diamond"); b.inputs["Base Color"].default_value = hexc("#a8ecff"); b.inputs["Roughness"].default_value = .0
    b.inputs["Transmission Weight"].default_value = 1.; b.inputs["IOR"].default_value = 2.42
    b.inputs["Emission Color"].default_value = hexc("#2fc4ff"); b.inputs["Emission Strength"].default_value = .9
    return m
DIAM = diamond_mat()
DIAM_C = diamond_mat(); _bc = DIAM_C.node_tree.nodes["Principled BSDF"]   # Tag 19: Diamant-Schaufeln der Menge (+ Laster-Ladung), Aufblitzen beim Tausch
def build_worker(name, ghost=False, shirt=None, blade=None, hat=None):
    M = (lambda m: GHOSTM) if ghost else (lambda m: (shirt if (shirt is not None and m is SHIRT) else (hat if (hat is not None and m is HAT) else m)))
    root = empty(name + "_root"); spine = empty(name + "_spine"); spine.parent = root; spine.location = (0, 0, SH.HIP); spine.rotation_mode = 'XYZ'
    parts = []
    def P(o, par=spine): o.parent = par; parts.append(o); return o
    # Beine (fest)
    for y in (.11, -.11):
        lg = prim("cylinder", (0, y * 1.15, .48), (.068, .068, .46), m=M(PANTS), vertices=16); smooth(lg); P(lg, root)
        bt = prim("cube", (.05, y * 1.15, .06), (.13, .058, .06), m=M(BOOT)); bevel(bt, .03); P(bt, root)
    hip = prim("cube", (0, 0, SH.HIP - .02), (.12, .2, .1), m=M(PANTS)); bevel(hip, .05); P(hip, root)
    # Oberkoerper (im Spine-Raum, Spine bei Huefthoehe)
    to = prim("cube", (0, 0, .31), (.15, .22, .31), m=M(SHIRT)); bevel(to, .09, 4); P(to)
    ve = prim("cube", (.005, 0, .3), (.158, .228, .26), m=M(VEST)); bevel(ve, .08, 4); P(ve)
    for z in (.2, .34): s_ = prim("cube", (.006, 0, z), (.16, .23, .018), m=M(STRIPE)); bevel(s_, .01); P(s_)
    nk = prim("cylinder", (.01, 0, .66), (.055, .055, .05), m=M(SKIN)); P(nk)
    hd = prim("uv_sphere", (.04, 0, .80), (.118, .112, .138), m=M(SKIN), segments=32, ring_count=16); smooth(hd); P(hd)
    gl = prim("cube", (.145, 0, .82), (.02, .112, .03), m=M(GLAS)); bevel(gl, .012); P(gl)
    ht = prim("uv_sphere", (.04, 0, .87), (.138, .132, .1), m=M(HAT), segments=32, ring_count=16); smooth(ht); P(ht)
    br = prim("cylinder", (.065, 0, .875), (.175, .155, .008), m=M(HAT), vertices=32); P(br)
    # Arme (je Ober-/Unterarm + Hand), Schaufel
    arms = {}
    for side in "LR":
        ua = cyl_between(name + "ua" + side, M(SHIRT), .055); fa = cyl_between(name + "fa" + side, M(SHIRT), .047)
        hn = prim("uv_sphere", m=M(SKIN), segments=16, ring_count=8, radius=.045); smooth(hn)
        for o in (ua, fa, hn): P(o)
        arms[side] = (ua, fa, hn)
    sh = empty(name + "_shovel"); sh.parent = spine; sh.location = SH.GRIP_O; sh.rotation_mode = 'XYZ'
    hdl = prim("cylinder", (0, 0, -SH.HANDLE / 2), (.018, .018, SH.HANDLE / 2), m=M(HANDLE_M), vertices=12); hdl.parent = sh
    tgrip = prim("cube", (0, 0, .03), (.02, .07, .02), m=M(HANDLE_M)); tgrip.parent = sh
    bl = prim("cube", (0, 0, -SH.HANDLE - .12), (.012 if blade is None else .02, .12, .15), m=(blade or M(MET))); bevel(bl, .01 if blade is None else .006); bl.parent = sh
    bm = bl.modifiers.new("cv", "SIMPLE_DEFORM"); bm.deform_method = 'BEND'; bm.angle = math.radians(25); bm.deform_axis = 'Y'
    clod = prim("uv_sphere", (.03, 0, -SH.HANDLE - .1), (.07, .1, .06), m=M(DIRT), segments=16, ring_count=8); clod.parent = sh
    if ghost:
        for o in [root, spine, sh] + parts + [hdl, tgrip, bl, clod]:
            if o.type == 'MESH': o.visible_shadow = False
    return dict(root=root, spine=spine, arms=arms, shovel=sh, clod=clod, parts=parts + [hdl, tgrip, bl, clod])
CHEF = build_worker("chef"); GH = build_worker("blake", shirt=pbr("blake_shirt", "#1fa3b8", .75), blade=DIAM)
SPARK = []
for o in GH["parts"]:
    if o.type == 'MESH' and DIAM in [ms.material for ms in o.material_slots]:
        sp_ = bpy.data.lights.new("blake_sparkle", "POINT"); sp_.energy = 6; sp_.color = (.75, .92, 1.); sp_.shadow_soft_size = .02
        so_ = bpy.data.objects.new("blake_sparkle", sp_); link(so_); so_.parent = o; so_.location = (.25, 0, .05); SPARK.append(sp_)
for sp_ in SPARK:
    for f, v in ((0, 0.), (1, 15.), (F(SH.T_SPACE) - 1, 15.), (F(SH.T_SPACE), 0.), (F(SH.T_BACK) - 1, 0.), (F(SH.T_BACK), 15.)):
        sp_.energy = v; sp_.keyframe_insert("energy", frame=f)
# Emilio (Tag 8): eigener Arbeiter mit Diamantschaufel (statt Instanz aus der Menge) + Spotlicht in seiner Szene
_kx, _ky, _kyaw, _ks = SH.POS[SH.KARL]
DIAM_EM = diamond_mat(); _b = DIAM_EM.node_tree.nodes["Principled BSDF"]; _b.inputs["Emission Strength"].default_value = 4.; _b.inputs["Transmission Weight"].default_value = .55
EM = build_worker("emilio", blade=DIAM_EM)
_hx_, _hy_, _hyaw_, _hs_ = SH.POS[SH.NEWEST]
HH = build_worker("husshuss", blade=DIAM_C)          # Tag 19: Huss Huss traegt die erste Diamant-Schaufel
HH["root"].location = (_hx_, _hy_, 0); HH["root"].rotation_euler = (0, 0, _hyaw_); HH["root"].scale = (_hs_, _hs_, _hs_)
EM["root"].location = (_kx, _ky, 0); EM["root"].rotation_euler = (0, 0, _kyaw); EM["root"].scale = (_ks, _ks, _ks)
EM_SPARK = []
for o in EM["parts"]:
    if o.type == 'MESH' and DIAM_EM in [ms.material for ms in o.material_slots]:
        sp_ = bpy.data.lights.new("emilio_sparkle", "POINT"); sp_.energy = 30; sp_.color = (.75, .92, 1.); sp_.shadow_soft_size = .02
        so_ = bpy.data.objects.new("emilio_sparkle", sp_); link(so_); so_.parent = o; so_.location = (.25, 0, .05); EM_SPARK.append(sp_)
for sp_ in EM_SPARK:
    for f, v in ((0, 30.), (F(SH.T_SPACE) - 1, 30.), (F(SH.T_SPACE), 0.), (F(SH.T_BACK) - 1, 0.), (F(SH.T_BACK), 30.)):
        sp_.energy = v; sp_.keyframe_insert("energy", frame=f)
kl_ = bpy.data.lights.new("karl_spot", "SPOT"); kl_.spot_size = math.radians(16); kl_.spot_blend = .35; kl_.color = (1., .93, .7); kl_.shadow_soft_size = .15
klo_ = bpy.data.objects.new("karl_spot", kl_); link(klo_); klo_.location = (_kx * .82, _ky * .82, 6.5)
_dv = Vector((_kx, _ky, .9)) - klo_.location; klo_.rotation_euler = _dv.to_track_quat('-Z', 'Y').to_euler()
kl_.energy = 0.

# ======================================================= BOHRER (Wunsch der Community): Turm auf Traegern, Gestaenge bis zum Boden
DX, DY = SH.DRILL
YEL = pbr("rig_yellow", "#f0b40c", .42, metal=.35, coat=.3); STEEL = pbr("rig_steel", "#3b4047", .45, metal=.8)
DARK = pbr("rig_dark", "#23262b", .5, metal=.5); RLAMP = pbr("rig_lamp", "#ff2a1a", .3, emis="#ff2a1a", es=25.)
def pipe_mat():
    m, nt, b = newmat("pipe"); b.inputs["Metallic"].default_value = .75; b.inputs["Roughness"].default_value = .35
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sp.inputs[0])
    at = nt.nodes.new("ShaderNodeMath"); at.operation = 'ARCTAN2'; nt.links.new(sp.outputs[1], at.inputs[0]); nt.links.new(sp.outputs[0], at.inputs[1])
    sn = nt.nodes.new("ShaderNodeMath"); sn.operation = 'SINE'; ml = nt.nodes.new("ShaderNodeMath"); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = 2.
    nt.links.new(at.outputs[0], ml.inputs[0]); nt.links.new(ml.outputs[0], sn.inputs[0])
    gt = nt.nodes.new("ShaderNodeMath"); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.; nt.links.new(sn.outputs[0], gt.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; mx.inputs[6].default_value = hexc("#5d646d"); mx.inputs[7].default_value = hexc("#e8620c")
    nt.links.new(gt.outputs[0], mx.inputs["Factor"]); nt.links.new(mx.outputs[2], b.inputs["Base Color"]); return m
PIPEM = pipe_mat()
def bar(a, b, r, m, par):
    o = cyl_between("rigbar", m, r); d = Vector(b) - Vector(a); o.location = a; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.scale = (1, 1, d.length); o.parent = par; return o
RIG = empty("rig", (DX, DY, 0.))
for yy in (-.42, .42):                                   # zwei Stahltraeger quer ueber das Loch
    o = prim("cube", (-DX, yy, .17), (2.75, .1, .16), m=STEEL); bevel(o, .015); o.parent = RIG
    for xx in (-2.55 - DX, 2.55 - DX): q = prim("cube", (xx, yy, .03), (.28, .2, .03), m=DARK); q.parent = RIG
LEGB, LEGT, TOPZ = .45, .14, 5.6
leg = lambda sx, sy, z: (sx * lerp_(LEGB, LEGT, (z - .33) / (TOPZ - .33)), sy * lerp_(LEGB, LEGT, (z - .33) / (TOPZ - .33)), z)
lerp_ = lambda a, b, u: a + (b - a) * u
CORN = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
for sx, sy in CORN: bar(leg(sx, sy, .33), leg(sx, sy, TOPZ), .045, YEL, RIG)
LV = [.33, 1.35, 2.4, 3.45, 4.45, TOPZ]
for k, z in enumerate(LV):
    for i in range(4):
        (ax, ay), (bx, by) = CORN[i], CORN[(i + 1) % 4]
        if k > 0: bar(leg(ax, ay, z), leg(bx, by, z), .026, YEL, RIG)
        if k < len(LV) - 1: bar(leg(ax, ay, z), leg(bx, by, LV[k + 1]), .02, YEL, RIG)
cr = prim("cube", (0, 0, TOPZ + .16), (.26, .26, .14), m=YEL); bevel(cr, .03); cr.parent = RIG
wh = prim("cylinder", (0, 0, TOPZ + .42), (.2, .2, .04), m=STEEL, rot=(math.pi / 2, 0, 0), vertices=24); wh.parent = RIG
lp = prim("uv_sphere", (0, 0, TOPZ + .66), (.07, .07, .07), m=RLAMP, segments=12, ring_count=6); lp.parent = RIG
md = prim("cube", (0, 0, 4.0), (.2, .2, .3), m=DARK); bevel(md, .03); md.parent = RIG
RIGOR = pbr("rig_or", "#e8620c", .4, emis="#ff6a00", es=0.)
ms = prim("cube", (0, 0, 4.12), (.205, .205, .04), m=RIGOR); ms.parent = RIG
for zz in (3.86, 3.98): q = prim("cube", (0, 0, zz), (.207, .207, .018), m=RIGOR); q.parent = RIG
# Steuerpult fuer den Bohrmeister auf dem vorderen Traeger
pult = prim("cube", (-.95, -.42, .62), (.1, .16, .29), m=DARK); bevel(pult, .02); pult.parent = RIG
pdk = prim("cube", (-.98, -.42, .93), (.16, .2, .03), m=STEEL, rot=(0, math.radians(-25), 0)); pdk.parent = RIG
for k_, (yy, c_) in enumerate(((-.5, "#2ee86a"), (-.42, "#ffcc1a"), (-.34, "#ff2a1a"))):
    bt_ = prim("cylinder", (-.99, yy, .975), (.025, .025, .015), m=pbr("btn%d" % k_, c_, .3, emis=c_, es=4.), vertices=12, rot=(0, math.radians(-25), 0)); bt_.parent = RIG
hebel = prim("cylinder", (-.9, -.6, 1.05), (.012, .012, .14), m=STEEL, vertices=8); hebel.parent = RIG
knauf = prim("uv_sphere", (-.9, -.6, 1.2), (.035, .035, .035), m=pbr("knauf", "#ff2a1a", .3), segments=12, ring_count=6); knauf.parent = RIG
for sx in (-1, 1): bar((sx * .2, 0, 4.0), (sx * leg(1, 1, 4.0)[0], 0, 4.0), .03, STEEL, RIG)   # Fuehrung zum Turm
PIPE_TOP = 3.7
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.085, depth=1., location=(0, 0, 0)); PIPE = bpy.context.active_object; PIPE.name = "pipe"
PIPE.data.transform(Matrix.Translation((0, 0, -.5))); PIPE.data.materials.append(PIPEM); smooth(PIPE); PIPE.parent = RIG; PIPE.location = (0, 0, PIPE_TOP)
# Bohrkopf unten: Kegel + drei Spiralschneiden
bm_ = bmesh.new(); NS, NA = 24, 3
for k in range(NA):
    rows = []
    for i in range(NS + 1):
        u = i / NS; z = .85 - u * .8; r1 = lerp_(.33, .1, u ** 1.4); th = u * 3.2 * math.pi + k * 2 * math.pi / NA
        rows.append([bm_.verts.new((math.cos(th + dt) * rr, math.sin(th + dt) * rr, z + dz)) for rr, dt, dz in ((.08, 0, 0), (r1, 0, 0), (r1, .25, .03), (.08, .25, .03))])
    for i in range(NS):
        for j in range(4): bm_.faces.new([rows[i][j], rows[i][(j + 1) % 4], rows[i + 1][(j + 1) % 4], rows[i + 1][j]])
BITM = bpy.data.meshes.new("bit"); bm_.to_mesh(BITM); bm_.free()
BIT = bpy.data.objects.new("bit", BITM); link(BIT); BITM.materials.append(pbr("bit_steel", "#b9c0c8", .25, metal=1.)); smooth(BIT)
core = prim("cone", (0, 0, .4), (.11, .11, .45), m=STEEL, vertices=24, rot=(math.pi, 0, 0)); core.parent = BIT
tip = prim("cone", (0, 0, .03), (.06, .06, .06), m=pbr("bit_hot", "#ff7a1a", .4, emis="#ff5a00", es=6.), vertices=16, rot=(math.pi, 0, 0)); tip.parent = BIT
BIT.location = (DX, DY, -SH.DEPTH + .02)
gl_ = bpy.data.lights.new("bit_glow", "POINT"); gl_.color = (1., .55, .2); gl_.shadow_soft_size = .1
glo_ = bpy.data.objects.new("bit_glow", gl_); link(glo_); glo_.location = (DX, DY - .35, -SH.DEPTH + .25)
L_FULL = PIPE_TOP + SH.DEPTH - .85
# Tag 10: Baldis Riesenbohrer – Leuchtschild am Turm (zur Kamera gedreht)
_a = math.atan2(-2.0 - DY, 2.8 - DX); _n = (math.cos(_a), math.sin(_a))
GOLDT = pbr("baldi_gold", "#ffb400", .25, metal=.6, emis="#ffb000", es=7.)
SIGN = empty("baldi_sign", (_n[0] * .38, _n[1] * .38, 4.85)); SIGN.parent = RIG; SIGN.rotation_euler = (math.pi / 2, 0, _a + math.pi / 2)
_pl = prim("cube", (0, 0, -.03), (.56, .19, .025), m=DARK); bevel(_pl, .01); _pl.parent = SIGN
for _xx, _yy, _sx, _sy in ((0, .2, .58, .015), (0, -.2, .58, .015), (.58, 0, .015, .2), (-.58, 0, .015, .2)):
    _fr = prim("cube", (_xx, _yy, -.005), (_sx, _sy, .02), m=GOLDT); _fr.parent = SIGN
bpy.ops.object.text_add(location=(0, 0, 0)); TXT = bpy.context.active_object; TXT.data.body = "BALDI"; TXT.data.align_x = 'CENTER'; TXT.data.align_y = 'CENTER'
TXT.data.size = .3; TXT.data.extrude = .012; TXT.data.materials.append(GOLDT); TXT.parent = SIGN; TXT.location = (0, 0, .01)
for f in range(SH.NF):
    t = f / FPS; u = (t - SH.T_BIG - .25) / .45; v = 0. if u <= 0 else (1 + .25 * math.sin(min(u, 1) * math.pi)) if u < 1 else 1.
    SIGN.scale = (max(v, .001),) * 3; SIGN.keyframe_insert("scale", frame=f)
for o in SIGN.children:
    for f in range(0, SH.NF, 3):
        t = f / FPS; o.hide_render = not (t > SH.T_BIG + .2 and SH.rig_vis(t)); o.keyframe_insert("hide_render", frame=f)
_hs = [md, ms] + [o for o in RIG.children if o.type == 'MESH' and (abs(o.location.z - 3.86) < .01 or abs(o.location.z - 3.98) < .01)]
_hs0 = {o.name: tuple(o.scale) for o in _hs}
for f in range(SH.NF):
    t = f / FPS; z = SH.rig_z(t); RIG.location = (DX, DY, z); RIG.keyframe_insert("location", frame=f)
    g = SH.big(t); PIPE.scale = (g, g, L_FULL); PIPE.keyframe_insert("scale", frame=f); gb = 1 + (g - 1) * .58; BIT.scale = (gb, gb, gb); BIT.keyframe_insert("scale", frame=f)
    for o in _hs: b_ = _hs0[o.name]; k_ = 1 + (g - 1) * .09; o.scale = (b_[0] * k_, b_[1] * k_, b_[2]); o.keyframe_insert("scale", frame=f)
    a = SH.spin(t); PIPE.rotation_euler = (0, 0, a); PIPE.keyframe_insert("rotation_euler", frame=f)
    BIT.rotation_euler = (0, 0, a); BIT.keyframe_insert("rotation_euler", frame=f)
    gl_.energy = (95 + 40 * math.sin(t * 29) * math.sin(t * 7)) if SH.T_DESC0 - .1 <= t < SH.T_UP else 0.; gl_.keyframe_insert("energy", frame=f)
_es = RIGOR.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]; _ls = RLAMP.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
for f in range(0, SH.NF, 2):
    t = f / FPS; on = t >= SH.T_TURBO
    _es.default_value = (14 + 6 * math.sin(t * 31)) * min(1., (t - SH.T_TURBO) / .3) if on else 0.; _es.keyframe_insert("default_value", frame=f)
    _ls.default_value = (60. if math.sin(t * 22) > 0 else 4.) if on else 25.; _ls.keyframe_insert("default_value", frame=f)
rig_objs = [o for o in bpy.data.objects if o is RIG or (o.parent is not None and (o.parent is RIG))]
for o in rig_objs:
    if o.type != 'MESH': continue
    for f in range(0, SH.NF, 3):
        o.hide_render = not SH.rig_vis(f / FPS); o.keyframe_insert("hide_render", frame=f)
for o in [BIT] + list(BIT.children):
    for f, v in ((0, True), (F(SH.T_DESC0 - .1), False), (F(SH.T_UP), True)):
        o.hide_render = v; o.keyframe_insert("hide_render", frame=f)
CHEF["root"].location = SH.CHEF_ROOT; CHEF["root"].rotation_euler = (0, 0, SH.CHEF_YAW)
GH["root"].location = SH.BLAKE_ROOT; GH["root"].rotation_euler = (0, 0, SH.BLAKE_YAW)
LE = build_worker("lena", hat=pbr("pink_helmet", "#ff4fb3", .3))
LE["root"].location = SH.LENA_ROOT; LE["root"].rotation_euler = (0, 0, SH.LENA_YAW)
# Tag 12: Gabriel (Top-Kommentar Tag 11) – eigener Arbeiter in der Menge, Helm wird bei "goldener" golden
_gx, _gy, _gyaw, _gs = SH.POS[SH.GAB]
GB = build_worker("gabriel", shirt=pbr("gab_shirt", "#2c4f86", .8))
GB["root"].location = (_gx, _gy, 0); GB["root"].rotation_euler = (0, 0, _gyaw); GB["root"].scale = (_gs, _gs, _gs)
GOLDHAT_G = pbr("gold_helmet_g", "#b87400", .2, metal=1., coat=.5)
GB_OLD = [o for o in GB["parts"] if o.type == 'MESH' and HAT in [ms.material for ms in o.material_slots]]
GB_NEW = []
for o in GB_OLD:
    c = o.copy(); c.data = o.data.copy(); link(c)
    for ms in c.material_slots: ms.material = GOLDHAT_G                     # auch objekt-gebundene Slots umstellen
    c.scale = tuple(v * 1.02 for v in c.scale); GB_NEW.append(c)
_gg = bpy.data.lights.new("gab_glint", "POINT"); _gg.color = (1., .82, .4); _gg.shadow_soft_size = .03
_ggo = bpy.data.objects.new("gab_glint", _gg); link(_ggo); _ggo.location = (_gx * .75, _gy * .75 + .6, 2.6); _ggo.visible_camera = False
for f, v in ((0, 0.), (F(SH.T_GOLD) - 1, 0.), (F(SH.T_GOLD) + 4, 14.), (F(SH.T_GOLD) + 14, 6.), (F(SH.T_SPACE) - 1, 6.), (F(SH.T_SPACE), 0.), (F(SH.T_BACK) - 1, 0.), (F(SH.T_BACK), 12.)):
    _gg.energy = v; _gg.keyframe_insert("energy", frame=f)
# rmin (Tag 9): Bohrmeister mit goldenem Helm am Steuerpult, ohne Schaufel
GOLDHAT = pbr("gold_helmet", "#e8a000", .07, metal=1., coat=1., emis="#ff9a00", es=1.6)
RM = build_worker("rmin", hat=GOLDHAT, shirt=pbr("rmin_shirt", "#2b2f36", .8))
RM["root"].location = SH.RMIN_ROOT; RM["root"].rotation_euler = (0, 0, SH.RMIN_YAW)
for o in RM["shovel"].children: o.hide_render = True
_hl = prim("cylinder", (.19, 0, .9), (.035, .035, .02), m=pbr("rmin_lamp", "#fff6d8", .2, emis="#fff2c0", es=40.), vertices=16, rot=(0, math.pi / 2, 0)); _hl.parent = RM["spine"]; RM["parts"].append(_hl)
_st = prim("cone", (.0, 0, .985), (.05, .05, .04), m=GOLDHAT, vertices=5); _st.parent = RM["spine"]; RM["parts"].append(_st)
_rs = bpy.data.lights.new("rmin_spot", "SPOT"); _rs.spot_size = math.radians(18); _rs.spot_blend = .4; _rs.color = (1., .9, .65); _rs.shadow_soft_size = .15
_rso = bpy.data.objects.new("rmin_spot", _rs); link(_rso); _rso.location = (SH.RMIN_ROOT[0] - 1.2, SH.RMIN_ROOT[1] - 1.6, 6.5)
_dv = Vector((SH.RMIN_ROOT[0], SH.RMIN_ROOT[1], 1.4)) - _rso.location; _rso.rotation_euler = _dv.to_track_quat('-Z', 'Y').to_euler()
_rs.energy = 0.                                           # Tag 11: kein rmin-Auftritt
_hg = bpy.data.lights.new("rmin_glint", "POINT"); _hg.color = (1., .82, .4); _hg.shadow_soft_size = .03
_hgo = bpy.data.objects.new("rmin_glint", _hg); link(_hgo); _hgo.location = (SH.RMIN_ROOT[0] + .05, SH.RMIN_ROOT[1] - .35, SH.RMIN_ROOT[2] + 2.1)
for f, v in ((0, 25.), (F(SH.T_SPACE) - 1, 25.), (F(SH.T_SPACE), 0.), (F(SH.T_BACK) - 1, 0.), (F(SH.T_BACK), 6.)):
    _hg.energy = v; _hg.keyframe_insert("energy", frame=f)
# Elias (Top-Kommentar) am Zuendkasten in der Gasse: gelber Kasten mit grossem rotem Knopf, Kabel zum Loch
ELM = build_worker("elias", shirt=pbr("elias_shirt", "#f2c500", .8))      # Tag 18: Louis (gelbes Trikot)
ELM["root"].location = SH.ELIAS_ROOT; ELM["root"].rotation_euler = (0, 0, SH.ELIAS_YAW)
for o in ELM["shovel"].children: o.hide_render = True
_byaw = SH.ELIAS_YAW
BOXM = pbr("det_yellow", "#e8a800", .45, coat=.4); BLK = pbr("det_black", "#16181b", .6)
DETB = bevel(prim("cube", (SH.BOX_XY[0], SH.BOX_XY[1], .27), (.2, .26, .27), rot=(0, 0, _byaw), m=BOXM), .03)
for zz in (.1, .44): prim("cube", (SH.BOX_XY[0], SH.BOX_XY[1], zz), (.205, .265, .025), rot=(0, 0, _byaw), m=BLK)
prim("cylinder", (SH.BOX_XY[0], SH.BOX_XY[1], .56), (.13, .13, .03), m=BLK, vertices=32)
BTNM = pbr("det_button", "#e00e0e", .25, coat=.8, emis="#ff1a10", es=.4)
BTN = prim("uv_sphere", (SH.BOX_XY[0], SH.BOX_XY[1], .6), (.11, .11, .07), m=BTNM, segments=32, ring_count=16); smooth(BTN)
_btn_es = BTNM.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
_ca = Vector((SH.BOX_XY[0], SH.BOX_XY[1], .04)); _cb = Vector((SH.BOX_XY[0], SH.BOX_XY[1], 0.)).normalized() * 2.75; _cb.z = .04
_cd = _cb - _ca; CAB = prim("cylinder", ((_ca + _cb) / 2), (.022, .022, _cd.length / 2), m=BLK, vertices=8); CAB.rotation_mode = 'QUATERNION'; CAB.rotation_quaternion = _cd.to_track_quat('Z', 'Y')
# fliegende Erdklumpen (je Arbeiter einer)
FLY = {k: prim("uv_sphere", m=DIRT, segments=16, ring_count=8, radius=.06) for k in ("chef", "ghost")}


def pose_worker(W, t, ph, active, mirror, f, vis):
    p = SH.dig_pose(t, ph, active)
    if mirror: p = dict(p, twist=-p["twist"])
    sp = W["spine"]; sp.rotation_euler = (0, p["bend"], p["twist"]); sp.keyframe_insert("rotation_euler", frame=f)
    W["shovel"].rotation_euler = (0, p["sa"], 0); W["shovel"].keyframe_insert("rotation_euler", frame=f)
    gu, gl_, blade = SH.grips(p)
    for side, sh_, hand in (("R", SH.SHOULDER_R, gu), ("L", SH.SHOULDER_L, gl_)):
        ua, fa, hn = W["arms"][side]
        el = SH.elbow(sh_, hand, [-.2, (-.6 if side == "R" else .6), -.8])
        for o, a, b in ((ua, sh_, el), (fa, el, hand)):
            d = Vector(b) - Vector(a); o.location = a; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.scale = (1, 1, d.length)
            o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f); o.keyframe_insert("scale", frame=f)
        hn.location = hand; hn.keyframe_insert("location", frame=f)
    W["clod"].hide_render = not (p["scoop"] > 0 and active and vis); W["clod"].keyframe_insert("hide_render", frame=f)
    return p
def ballistic(a, b, u, h=.6): return [a[i] + (b[i] - a[i]) * u for i in range(2)] + [a[2] + (b[2] - a[2]) * u + h * 4 * u * (1 - u)]
ground_vis = lambda t: t < SH.T_SPACE or t >= SH.T_BACK
for f in range(SH.NF):
    t = f / FPS; gv = ground_vis(t)
    chef_active = gv and not (SH.T_DESC0 - .5 < t < SH.T_UP)
    le_vis = gv                                            # Lena hat ihren pinken Helm dauerhaft
    pose_worker(LE, t, .3, le_vis, False, f, le_vis)
    for o in LE["parts"]:
        if o.type == 'MESH' and o is not LE.get("clod"): o.hide_render = not le_vis; o.keyframe_insert("hide_render", frame=f)
    pose_worker(CHEF, t, 0., chef_active, False, f, gv)
    pose_worker(EM, t, .2, gv, False, f, gv)
    pose_worker(HH, t, (SH.NEWEST % 4) * .29, gv and not (SH.T_DESC0 - .5 < t < SH.T_DESC1), False, f, gv)
    for o in HH["parts"]:
        if o.type == 'MESH' and o is not HH["clod"]: o.hide_render = not gv; o.keyframe_insert("hide_render", frame=f)
    p_ = pose_worker(RM, t, 0., False, False, f, False)
    RM["spine"].rotation_euler = (0, .18 + (.1 if t >= SH.T_TURBO - .15 and t < SH.T_TURBO + .25 else 0.), 0); RM["spine"].keyframe_insert("rotation_euler", frame=f)
    for o in RM["parts"]:
        if o.type == 'MESH' and o.parent is not RM["shovel"]: o.hide_render = not gv; o.keyframe_insert("hide_render", frame=f)
    for o in EM["parts"]:
        if o.type == 'MESH' and o is not EM["clod"]: o.hide_render = not gv; o.keyframe_insert("hide_render", frame=f)
    gfound = False
    pose_worker(GB, t, .41, gv and not gfound, False, f, gv); gold = t >= SH.T_GOLD
    for o in GB["parts"]:
        if o.type == 'MESH' and o is not GB["clod"]: o.hide_render = (not gv) or (gold and o in GB_OLD); o.keyframe_insert("hide_render", frame=f)
    for o in GB_NEW: o.hide_render = (not gv) or not gold; o.keyframe_insert("hide_render", frame=f)
    # Elias: ab Zeile 5 Haende am Zuendkasten, bei "eins" haut er auf den Knopf
    pose_worker(ELM, t, 0., False, False, f, False)
    if t >= SH.ST[5][0] - .2:
        tp = SH.T_PRESS; ra = cl_((t - (tp - .55)) / .45); sl = cl_((t - (tp - .1)) / .1)
        hz = .8 + (1.45 - .8) * (ra * ra * (3 - 2 * ra)) if t < tp - .1 else 1.45 + (.68 - 1.45) * sl * sl
        bend = .22 + .3 * (sl if t >= tp - .1 else 0.) - .08 * (ra if t < tp - .1 else 0.)
        ELM["spine"].rotation_euler = (0, bend, 0); ELM["spine"].keyframe_insert("rotation_euler", frame=f)
        ps = dict(bend=bend, twist=0.)
        fw = SH.ELIAS_FWD; side = [-fw[1], fw[0], 0.]
        HR = [SH.BOX_XY[0] - side[0] * .02, SH.BOX_XY[1] - side[1] * .02, hz]
        HL = [SH.BOX_XY[0] + side[0] * .2 - fw[0] * .1, SH.BOX_XY[1] + side[1] * .2 - fw[1] * .1, .6]
        for sd, shp, Hw in (("R", SH.SHOULDER_R, HR), ("L", SH.SHOULDER_L, HL)):
            d = SH.sub(Hw, SH.ELIAS_ROOT); d = SH.rot_z(d, -SH.ELIAS_YAW); d = [d[0], d[1], d[2] - SH.HIP]; hand = SH.rot_y(d, -bend)
            ua, fa, hn = ELM["arms"][sd]; el = SH.elbow(shp, hand, [-.2, (-.6 if sd == "R" else .6), -.8])
            for o, a0, b0 in ((ua, shp, el), (fa, el, hand)):
                dv = Vector(b0) - Vector(a0); o.location = a0; o.rotation_quaternion = dv.to_track_quat('Z', 'Y'); o.scale = (1, 1, dv.length)
                o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f); o.keyframe_insert("scale", frame=f)
            hn.location = hand; hn.keyframe_insert("location", frame=f)
    pr = t >= SH.T_PRESS
    BTN.location = (SH.BOX_XY[0], SH.BOX_XY[1], .6 - (.04 if pr else 0.)); BTN.keyframe_insert("location", frame=f)
    _btn_es.default_value = (6. + 3. * math.sin(t * 20)) if pr else .4 + .3 * (math.sin(t * 6) > 0); _btn_es.keyframe_insert("default_value", frame=f)
    for o in ELM["parts"]:
        if o.type == 'MESH' and o is not ELM["clod"] and o.parent is not ELM["shovel"]: o.hide_render = not gv; o.keyframe_insert("hide_render", frame=f)
    gh_vis = gv
    pose_worker(GH, t, .55, gh_vis, True, f, gh_vis)
    for o in GH["parts"]:
        if o.type == 'MESH' and o is not GH["clod"]: o.hide_render = not gh_vis; o.keyframe_insert("hide_render", frame=f)
    # Klumpen fliegt nach dem Schwung zum Haufen
    for key, W, ph, act, mir, root, yaw in (("chef", CHEF, 0., chef_active, False, SH.CHEF_ROOT, SH.CHEF_YAW), ("ghost", GH, .55, gh_vis, True, SH.BLAKE_ROOT, SH.BLAKE_YAW)):
        o = FLY[key]; p = SH.dig_pose(t, ph, act); show = act and .74 <= p["p"] < .98
        if show:
            t0 = t - (p["p"] - .74) * 1.15; p0 = SH.dig_pose(t0, ph, True)
            if mir: p0 = dict(p0, twist=-p0["twist"])
            a = SH.spine_to_world(root, yaw, p0, SH.grips(p0)[2]); u = (p["p"] - .74) / .24
            o.location = ballistic(a, HEAPS[key], u, .35)
        o.hide_render = not show; o.keyframe_insert("hide_render", frame=f); o.keyframe_insert("location", frame=f)
for o in bpy.data.objects:
    ad = o.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            if fc.data_path == "hide_render":
                for k in fc.keyframe_points: k.interpolation = 'CONSTANT'


# ======================================================= Tag 11: JOELS KIPPLASTER (lokal: +X = vorne, Fahrerhaus vorne, Mulde hinten)
TPAINT = pbr("truck_red", "#c42a1c", .32, coat=.8); TBED = pbr("truck_bed", "#4b5058", .55, metal=.6)
TDARK = pbr("truck_dark", "#1c1e22", .6, metal=.3); TRUB = pbr("tyre", "#141414", .85); TRIM = pbr("rim", "#b9bec4", .3, metal=1.)
TLITE = pbr("headlight", "#fffbe8", .1, emis="#fff6d8", es=12.); TAMB = pbr("beacon", "#ff9a10", .2, emis="#ff8a00", es=0.)
TWHITE = pbr("joel_white", "#ffffff", .35, emis="#ffffff", es=.6)
def tglass():
    m, nt, b = newmat("truck_glass"); b.inputs["Base Color"].default_value = hexc("#a9c4cf"); b.inputs["Roughness"].default_value = .03
    b.inputs["Transmission Weight"].default_value = .92; b.inputs["IOR"].default_value = 1.45; return m
TGLASS = tglass()
TRUCK = empty("truck"); TRUCK.rotation_euler = (0, 0, -math.pi / 2)
def T(o): o.parent = TRUCK; return o
T(bevel(prim("cube", (-.2, 0, .78), (3.1, .48, .14), m=TDARK), .02))                                   # Rahmen
T(bevel(prim("cube", (2.1, 0, 1.45), (.92, 1.16, .55), m=TPAINT), .06, 4))                            # Fahrerhaus unten
for yy in (1.0, -1.0):                                                                                # Saeulen
    for xx in (1.36, 2.93): T(bevel(prim("cube", (xx, yy * 1.08, 2.42), (.07, .07, .43), m=TPAINT), .02))
T(bevel(prim("cube", (2.15, 0, 2.9), (.95, 1.17, .07), m=TPAINT), .04, 3))                            # Dach
T(prim("cube", (2.98, 0, 2.42), (.02, 1.02, .42), m=TGLASS, rot=(0, math.radians(-6), 0)))           # Frontscheibe
for yy in (1.12, -1.12): T(prim("cube", (2.15, yy, 2.42), (.76, .015, .42), m=TGLASS))                # Seitenscheiben
T(prim("cube", (1.33, 0, 2.42), (.02, 1.02, .42), m=TDARK))                                           # Rueckwand
T(bevel(prim("cube", (3.04, 0, 1.25), (.04, .8, .3), m=TDARK), .01))                                  # Kuehlergrill
for k in range(5): T(prim("cube", (3.085, 0, 1.03 + k * .11), (.01, .74, .02), m=TRIM))
T(bevel(prim("cube", (3.12, 0, .78), (.1, 1.2, .14), m=TDARK), .03))                                  # Stossstange
for yy in (.88, -.88): T(prim("cylinder", (3.07, yy, 1.18), (.11, .11, .04), m=TLITE, rot=(0, math.pi / 2, 0), vertices=20))
for yy in (1.3, -1.3):                                                                                # Spiegel
    T(prim("cylinder", (2.85, yy * .96, 2.35), (.015, .015, .16), m=TDARK, rot=(math.pi / 2, 0, 0), vertices=8))
    T(bevel(prim("cube", (2.85, yy, 2.25), (.04, .06, .17), m=TDARK), .01))
T(prim("cylinder", (1.25, .95, 2.4), (.07, .07, .65), m=TRIM, vertices=12))                           # Auspuff
BEACON = T(prim("cylinder", (2.15, 0, 3.05), (.11, .11, .09), m=TAMB, vertices=16))                    # Rundumleuchte
# Mulde (offen) aus Platten
for xx, yy, zz, sx, sy, sz in ((-1.0, 0, 1.05, 2.05, 1.2, .06), (-1.0, 1.18, 1.65, 2.05, .04, .62), (-1.0, -1.18, 1.65, 2.05, .04, .62), (1.03, 0, 1.75, .06, 1.2, .72), (-3.03, 0, 1.6, .05, 1.2, .56)):
    T(bevel(prim("cube", (xx, yy, zz), (sx, sy, sz), m=TBED), .02))
for xx in (-2.5, -1.7, -.9, -.1, .7): 
    for yy in (1.23, -1.23): T(prim("cube", (xx, yy, 1.65), (.04, .025, .6), m=TBED))                  # Rippen
T(bevel(prim("cube", (1.02, 0, 2.55), (.35, 1.2, .05), m=TBED), .02))                                 # Schutzdach ueber Fahrerhaus
# Schrift JOEL auf Tueren und Mulde (beide Seiten lesbar)
def jtext(loc, rot, size):
    bpy.ops.object.text_add(location=loc, rotation=rot); o = bpy.context.active_object; o.data.body = "JOEL"; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'
    o.data.size = size; o.data.extrude = .008; o.data.materials.append(TWHITE); return T(o)
for sgn in (1, -1):
    rot = (math.pi / 2, 0, math.pi) if sgn > 0 else (math.pi / 2, 0, 0)
    jtext((2.12, sgn * 1.175, 1.5), rot, .42); jtext((-1.0, sgn * 1.272, 1.68), rot, .85)
WHEELS = []
for xx in (2.1, -1.25, -2.45):
    for yy in (1.02, -1.02):
        we = empty("wheel"); we.parent = TRUCK; we.location = (xx, yy, .55); we.rotation_mode = 'XYZ'
        ty = prim("cylinder", (0, 0, 0), (.55, .55, .2), m=TRUB, rot=(math.pi / 2, 0, 0), vertices=32); bevel(ty, .08, 3); smooth(ty); ty.parent = we
        rm = prim("cylinder", (0, math.copysign(.12, yy), 0), (.3, .3, .1), m=TRIM, rot=(math.pi / 2, 0, 0), vertices=10); rm.parent = we
        for k in range(5):
            nb = prim("cylinder", (math.cos(k * 1.2566) * .18, math.copysign(.23, yy), math.sin(k * 1.2566) * .18), (.03, .03, .02), m=TDARK, rot=(math.pi / 2, 0, 0), vertices=8); nb.parent = we
        WHEELS.append(we)
    T(bevel(prim("cube", (xx, 0, 1.12), (.62, 1.25, .04), m=TDARK), .02))                              # Kotfluegel
# Tag 13: Joels Anhaenger (haengt hinten am Laster, lokal -X)
TRAILER = []
def TR(o): TRAILER.append(o); return T(o)
TR(prim("cube", (-3.5, 0, .74), (.48, .07, .06), m=TDARK))                                           # Deichsel
TR(bevel(prim("cube", (-6.05, 0, .78), (2.0, .45, .12), m=TDARK), .02))                              # Rahmen
for xx, yy, zz, sx, sy, sz in ((-6.05, 0, 1.05, 1.98, 1.15, .06), (-6.05, 1.13, 1.58, 1.98, .04, .53), (-6.05, -1.13, 1.58, 1.98, .04, .53), (-4.09, 0, 1.58, .05, 1.15, .53), (-8.01, 0, 1.58, .05, 1.15, .53)):
    TR(bevel(prim("cube", (xx, yy, zz), (sx, sy, sz), m=TBED), .02))
for xx in (-7.2, -6.05, -4.9):
    for yy in (1.18, -1.18): TR(prim("cube", (xx, yy, 1.58), (.04, .025, .52), m=TBED))
for xx in (-5.35, -6.75):
    for yy in (1.02, -1.02):
        we = empty("twheel"); we.parent = TRUCK; we.location = (xx, yy, .55); we.rotation_mode = 'XYZ'; TRAILER.append(we)
        ty = prim("cylinder", (0, 0, 0), (.55, .55, .2), m=TRUB, rot=(math.pi / 2, 0, 0), vertices=32); bevel(ty, .08, 3); smooth(ty); ty.parent = we; TRAILER.append(ty)
        rm = prim("cylinder", (0, math.copysign(.12, yy), 0), (.3, .3, .1), m=TRIM, rot=(math.pi / 2, 0, 0), vertices=10); rm.parent = we; TRAILER.append(rm)
        WHEELS.append(we)
    TR(bevel(prim("cube", (xx, 0, 1.12), (.62, 1.25, .04), m=TDARK), .02))
for yy in (1.14, -1.14): TR(prim("cube", (-8.04, yy * .8, 1.0), (.03, .12, .06), m=pbr("taillight", "#ff2010", .3, emis="#ff1000", es=6.)))
# Ladung (Erde) in der Mulde
LOAD = prim("uv_sphere", (0, 0, 0), (1, 1, 1), m=DIRT, segments=40, ring_count=20); smooth(LOAD); T(LOAD)
LOAD2 = prim("uv_sphere", (-6.05, 0, 1.35), (1.9, 1.05, .5), m=DIRT, segments=40, ring_count=20); smooth(LOAD2); TR(LOAD2)
_ld = LOAD.modifiers.new("d", "DISPLACE"); _lt = bpy.data.textures.new("loadclods", "CLOUDS"); _lt.noise_scale = .25; _lt.noise_depth = 4; _ld.texture = _lt; _ld.strength = .3
_ld2 = LOAD2.modifiers.new("d", "DISPLACE"); _ld2.texture = _lt; _ld2.strength = .3
CLODS = []
for k in range(0):
    c = prim("ico_sphere", (0, 0, 0), (1, 1, 1), m=DIRT, subdivisions=2); T(c); CLODS.append((c, rnd.uniform(-2.7, .6), rnd.uniform(-.95, .95), rnd.uniform(.08, .16), rnd.uniform(0, .35)))
# Joel am Steuer (Fahrerseite links = lokal +Y)
JO = build_worker("joel", shirt=pbr("joel_shirt", "#e7e2d6", .8))
for o in JO["shovel"].children: o.hide_render = True
JO["root"].parent = TRUCK; JO["root"].location = (2.05, .5, .84); JO["root"].rotation_euler = (0, 0, 0)
_jlegs = [o for o in JO["parts"] if o.parent is JO["root"]]
for o in _jlegs: o.hide_render = True                                        # Beine stecken im Fahrerhaus
_sw = prim("torus", (2.5, .5, 2.05), (1, 1, 1), m=TDARK, rot=(0, math.radians(-55), 0), major_radius=.2, minor_radius=.025, major_segments=24, minor_segments=8); T(_sw)
_jl = bpy.data.lights.new("cab_light", "POINT"); _jl.energy = 18; _jl.color = (1., .92, .8); _jl.shadow_soft_size = .2
_jlo = bpy.data.objects.new("cab_light", _jl); link(_jlo); _jlo.parent = TRUCK; _jlo.location = (2.5, .2, 2.7); _jlo.visible_camera = False; _jlo.visible_glossy = False; _jlo.visible_transmission = False
truck_objs = [o for o in bpy.data.objects if o.type in ('MESH', 'FONT') and (o.parent is TRUCK or (o.parent is not None and o.parent.parent is TRUCK) or (o.parent is not None and o.parent.parent is not None and o.parent.parent is JO["root"]) or o.parent is JO["root"] or o.parent is JO["spine"]) and o not in _jlegs]
_bs = TAMB.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
_dist = 0.; _y0 = SH.truck_y(0)
for f in range(SH.NF):
    t = f / FPS; y = SH.truck_y(t); _dist += (y - _y0); _y0 = y
    TRUCK.location = (SH.TRUCK_X, y, 0.); TRUCK.keyframe_insert("location", frame=f)
    for we in WHEELS: we.rotation_euler = (0, -_dist / .55, 0); we.keyframe_insert("rotation_euler", frame=f)   # lokal +X = Welt -Y: rueckwaerts (y steigt) dreht negativ
    L = SH.load(t); LOAD.location = (-1.0, 0, 1.05 + .3 * L); LOAD.scale = (1.95 * max(L, .02), 1.1 * max(L, .02), .55 * max(L, .02)); LOAD.keyframe_insert("location", frame=f); LOAD.keyframe_insert("scale", frame=f)
    for c, cx, cy, cr, cd in CLODS:
        u = cl_((L - cd) / .4); c.location = (cx, cy, 1.15 + .62 * u + cr * .3); c.scale = (cr * u + .001,) * 3; c.keyframe_insert("location", frame=f); c.keyframe_insert("scale", frame=f)
    if f % 2 == 0:
        _bs.default_value = 30. if math.sin(t * 13) > .2 else 1.5; _bs.keyframe_insert("default_value", frame=f)
    pose_worker(JO, t, 0., False, False, f, False)
    JO["spine"].rotation_euler = (0, .05, 0); JO["spine"].keyframe_insert("rotation_euler", frame=f)
for o in truck_objs + [BEACON]:
    for f in range(0, SH.NF, 1):
        o.hide_render = not SH.truck_vis(f / FPS); o.keyframe_insert("hide_render", frame=f)
for f in range(0, SH.NF, 2):
    _jl.energy = 18. if SH.truck_vis(f / FPS) else 0.; _jl.keyframe_insert("energy", frame=f)

# ======================================================= Tag 17: RIESEN-BOELLER als Ladung (Ladeflaeche + Anhaenger), Erde ausgeblendet
LOAD2.hide_render = True; LOAD2.hide_viewport = True
BRED_ = pbr("boeller_red", "#c8102e", .35, coat=.6); BGOLD_ = pbr("boeller_gold", "#e8b923", .3, metal=.8); BFUSE_ = pbr("boeller_fuse", "#2a2018", .8)
_bb = prim("cylinder", (0, 0, 0), (.16, .16, .62), m=BRED_, vertices=20); smooth(_bb)
_bg = prim("cylinder", (0, 0, 0), (.165, .165, .07), m=BGOLD_, vertices=20)
_bf = prim("cylinder", (0, 0, 0), (.018, .018, .09), m=BFUSE_, vertices=6)
def boeller(par, x, y, z, tr=False):
    for base, dz in ((_bb, .62), (_bg, .95), (_bg, .3), (_bf, 1.33)):
        o = base.copy(); link(o); o.hide_render = False; o.hide_viewport = False; o.location = (x, y, z + dz); (TR if tr else T)(o)
for _o in (_bb, _bg, _bf): _o.hide_render = True; _o.hide_viewport = True
def _join(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); return bpy.context.view_layer.objects.active
def sticks(pts, sc=(.5, .5, .5), z0=0.):   # Tag 18: viele kleine Sprengsaetze (Louis: "30 tausend kleine Sprengstoff"), zu EINEM Objekt verbunden
    objs = []
    for x, y, z in pts:
        for base, dz in ((_bb, .62), (_bg, .95), (_bg, .3), (_bf, 1.33)):
            o = base.copy(); o.data = base.data.copy(); link(o); o.hide_render = False; o.hide_viewport = False
            o.location = (x, y, z + dz * sc[2]); o.scale = (base.scale[0] * sc[0], base.scale[1] * sc[1], base.scale[2] * sc[2]); objs.append(o)
    return _join(objs)
def shovels(pts):   # Tag 19: Ladung = Diamant-Schaufeln (Blatt + Holzstiel), kreuz und quer gestapelt, zu EINEM Objekt verbunden
    objs = []
    for x, y, z in pts:
        yaw = rnd.uniform(-.25, .25) + (math.pi if rnd.random() < .5 else 0.); tilt = rnd.uniform(-.1, .1); c, s_ = math.cos(yaw), math.sin(yaw)
        b = prim("cube", (x + c * .3, y + s_ * .3, z + .03), (.13, .1, .018), rot=(tilt, 0, yaw), m=DIAM_C); objs.append(b)
        h = prim("cylinder", (x - c * .12, y - s_ * .12, z + .04), (.016, .016, .3), rot=(0, math.pi / 2 + tilt, yaw), m=HANDLE_M, vertices=8); objs.append(h)
    return _join(objs)
T(shovels([(-2.05 + ix * .36 + rnd.uniform(-.05, .05), -.6 + iy * .24, 1.12 + .06 * lay) for lay in range(4) for ix in range(6) for iy in range(6)]))
TR(shovels([(-7.15 + ix * .36 + rnd.uniform(-.05, .05), -.6 + iy * .24, 1.13 + .06 * lay) for lay in range(4) for ix in range(7) for iy in range(6)]))
# ======================================================= Tag 13: KONSTIS LASTER (Kopie von Joels Laster ohne Anhaenger, blau, faehrt voraus)
TPAINT2 = pbr("truck_blue", "#1f5fbf", .32, coat=.8); KSHIRT = pbr("konsti_shirt", "#2f3a2f", .8)
TRUCK2 = empty("truck_konsti"); TRUCK2.parent = TRUCK; TRUCK2.location = (SH.KONSTI_DX, 0, 0)
def _desc(o):
    for c in o.children:
        yield c; yield from _desc(c)
_tset = set(TRAILER); _map = {TRUCK: TRUCK2}
for o in list(_desc(TRUCK)):
    if o is TRUCK2 or o in _tset or o.parent not in _map: continue
    c = o.copy()
    if o.data is not None and o.type in ('MESH', 'FONT'): c.data = o.data.copy()
    link(c); c.parent = _map[o.parent]; c.matrix_parent_inverse = o.matrix_parent_inverse.copy(); _map[o] = c
    if o.type == 'FONT': c.data.body = "KONSTI"; c.data.size = o.data.size * .7
    for ms in c.material_slots:
        if ms.material is TPAINT: ms.material = TPAINT2
        elif ms.material is not None and ms.material.name.startswith("joel_shirt"): ms.material = KSHIRT

for _k, _dx in ((0, 0.), (1, -4.95)):                  # Tag 17: Konstis 2 Anhaenger
    _m2 = {}
    for o in TRAILER:
        if o is LOAD2 or o in (_bb, _bg, _bf): continue
        if o.parent is TRUCK:
            c = o.copy(); link(c); c.parent = TRUCK2; c.matrix_parent_inverse = o.matrix_parent_inverse.copy(); c.location = (o.location[0] + _dx, o.location[1], o.location[2]); _m2[o] = c
            for ms in c.material_slots:
                if ms.material is TPAINT: ms.material = TPAINT2
    for o in TRAILER:
        if o.parent in _m2 and o not in _m2:
            c = o.copy(); link(c); c.parent = _m2[o.parent]; c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
_allt = [o for o in _desc(TRUCK) if o.type in ('MESH', 'FONT') and o not in _jlegs and not o.hide_render]
for o in _allt:                                          # Sichtbarkeit fuer alles am Laster (auch Boeller + Konstis Anhaenger) neu setzen
    if o.animation_data and o.animation_data.action: continue   # hat schon Sichtbarkeits-Keys (Original-Laster bzw. Kopie davon)
    for f in range(0, SH.NF, 1):
        o.hide_render = not SH.truck_vis(f / FPS); o.keyframe_insert("hide_render", frame=f)
for we in WHEELS:
    pass

# ======================================================= Tag 17: RIESEN-BOELLER-BUENDEL ueber dem Loch (19 Boeller, Zuendschnur mit Funken)
DYN = empty("bundle"); DYNP = []
BYEL = pbr("bomb_yellow", "#ffc21a", .45, emis="#ffb000", es=.25); BSTEEL = pbr("bomb_steel", "#3a3e44", .32, metal=.9)
DSPARK = pbr("dyn_spark", "#ffd060", .2, emis="#ffb020", es=60.)
def BP(o): o.parent = DYN; DYNP.append(o); return o
_hx = [(0, 0)] + [(math.cos(k * math.pi / 3) * .36, math.sin(k * math.pi / 3) * .36) for k in range(6)] + [(math.cos(k * math.pi / 6) * .7, math.sin(k * math.pi / 6) * .7) for k in range(12)]
_hx = [(i * .19 + (j % 2) * .095, j * .165) for j in range(-6, 7) for i in range(-6, 7)]
_hx = [(x, y) for x, y in _hx if x * x + y * y < .76 * .76]
BP(sticks([(hx, hy, -.62) for hx, hy in _hx], sc=(.55, .55, .95)))   # Tag 18: Buendel aus vielen kleinen Sprengsaetzen
for zz in (-.45, .25): BP(prim("cylinder", (0, 0, zz), (.9, .9, .05), m=BSTEEL, vertices=48))         # Spannbaender
for sgn in (1, -1):
    bpy.ops.object.text_add(location=(0, sgn * .93, -.1), rotation=((math.pi / 2, 0, math.pi) if sgn > 0 else (math.pi / 2, 0, 0)))
    o = bpy.context.active_object; o.data.body = "30.000"; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.size = .26; o.data.extrude = .008; o.data.materials.append(BYEL); BP(o)
_fz = BP(prim("cylinder", (0, 0, .8), (.022, .022, .12), m=BFUSE_, vertices=6))
SPARK = BP(prim("ico_sphere", (0, 0, .95), (.06, .06, .06), m=DSPARK, subdivisions=2))
BP(prim("torus", (0, 0, .62), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=BSTEEL, major_radius=.12, minor_radius=.03))
ROPE = prim("cylinder", (0, 0, 0), (.025, .025, 1.), m=pbr("rope", "#8a7a5a", .9), vertices=8); DYNP.append(ROPE)
_spl = bpy.data.lights.new("spark_l", "POINT"); _spl.color = (1., .75, .3); _spl.shadow_soft_size = .05
_splo = bpy.data.objects.new("spark_l", _spl); link(_splo); _splo.parent = DYN; _splo.location = (0, 0, 1.05); _splo.visible_camera = False
CDEB = []
def fire_mat(name, stops, nscale):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; N.clear()
    out = N.new("ShaderNodeOutputMaterial"); tc = N.new("ShaderNodeTexCoord")
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = nscale; nz.inputs["Detail"].default_value = 8.; nz.inputs["Distortion"].default_value = 1.2
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    lw = N.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = .45
    mx = N.new("ShaderNodeMath"); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = 1.15  # noise*1.15 - facing*.55
    inv = N.new("ShaderNodeMath"); inv.operation = 'MULTIPLY'; inv.inputs[1].default_value = -.55
    nt.links.new(lw.outputs["Facing"], inv.inputs[0]); nt.links.new(nz.outputs["Fac"], mx.inputs[0]); nt.links.new(inv.outputs[0], mx.inputs[2])
    cr = N.new("ShaderNodeValToRGB"); E = cr.color_ramp; E.elements[0].position = stops[0][0]; E.elements[0].color = hexc(stops[0][1]); E.elements[1].position = stops[-1][0]; E.elements[1].color = hexc(stops[-1][1])
    for pos, c in stops[1:-1]: el = E.elements.new(pos); el.color = hexc(c)
    nt.links.new(mx.outputs[0], cr.inputs["Fac"])
    em = N.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.
    nt.links.new(cr.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m, em.inputs["Strength"]
FIRE1, _e1 = fire_mat("fire1", [(.18, "#1a0400"), (.38, "#7a1800"), (.55, "#d85400"), (.72, "#ff9000"), (.9, "#ffd040")], 2.2)
FIRE2, _e2 = fire_mat("fire2", [(.15, "#4a0c00"), (.35, "#c04000"), (.55, "#f87800"), (.75, "#ffb020"), (.92, "#fff0a0")], 1.8)
SMOKE = pbr("smoke", "#57514c", .95)
_ft = bpy.data.textures.new("firecl", "CLOUDS"); _ft.noise_scale = .32; _ft.noise_depth = 4
def blob(m, sub=4, st=.55):
    o = prim("ico_sphere", (0, 0, 0), (1, 1, 1), m=m, subdivisions=sub); smooth(o); md = o.modifiers.new("d", "DISPLACE"); md.texture = _ft; md.strength = st; return o
# Tag 17: KETTENEXPLOSION aus dem Loch + bunte Feuerwerks-Bursts darueber
FB = []   # (obj, ang, rad, hgt, smax, delay) Feuerstoesse aus dem Loch, nacheinander
for k in range(20):   # Tag 18: laengere Kettenexplosion (30.000 kleine Sprengsaetze)
    FB.append((blob(FIRE2 if k % 2 else FIRE1, 3), rnd.uniform(0, 6.283), rnd.uniform(.1, 2.0), rnd.uniform(1., 4.5), rnd.uniform(.8, 1.5), k * .075 + rnd.uniform(0, .05)))
SM = []
for k in range(8):
    SM.append((blob(SMOKE, 3, .9), k / 8 * 6.283 + rnd.uniform(-.2, .2), rnd.uniform(.5, 1.6), rnd.uniform(1.5, 4.), rnd.uniform(.8, 1.3), rnd.uniform(.3, .9)))
FWC = ["#7fe8ff", "#ffffff", "#3db8ff", "#c8f6ff", "#5ad1ff", "#e8fdff", "#2a9dff"]   # Tag 19: Diamant-Glitzer
FWM = [pbr("fw%d" % i, c, .3, emis=c, es=4.) for i, c in enumerate(FWC)]
BURST = []   # (b0, center, color, [(obj, dir, speed)])
for k in range(9):
    b0 = .15 + k * .2 + rnd.uniform(0, .08); cen = (rnd.uniform(-3.5, 3.5), rnd.uniform(-3.5, 2.5), rnd.uniform(5.5, 10.5)); ci = k % len(FWM)
    sp = []
    for j in range(30):
        th = rnd.uniform(0, 6.283); ph = math.acos(rnd.uniform(-1, 1)); d = (math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph))
        o = prim("ico_sphere", (0, 0, 0), (.1, .1, .1), m=FWM[ci], subdivisions=1); sp.append((o, d, rnd.uniform(5.5, 8.)))
    li = bpy.data.lights.new("fwl%d" % k, "POINT"); li.color = tuple(hexc(FWC[ci])[:3]); li.shadow_soft_size = 1.; lo = bpy.data.objects.new("fwl%d" % k, li); link(lo); lo.location = cen
    BURST.append((b0, cen, ci, sp, li))
DEB = []
for k in range(30):
    a_ = rnd.uniform(0, 2 * math.pi) if k < 20 else rnd.uniform(-1.4, -.7); sp = rnd.uniform(3., 10.) if k < 20 else rnd.uniform(5., 8.)   # 10 Brocken fliegen Richtung Kamera
    o = prim("ico_sphere", (0, 0, 0), (1, 1, 1), m=DIRT, subdivisions=1); sc = rnd.uniform(.1, .3)
    DEB.append((o, math.cos(a_) * sp * .7, math.sin(a_) * sp * .7, rnd.uniform(9., 20.) if k < 20 else rnd.uniform(6., 9.), sc, rnd.uniform(-.4, .4), rnd.uniform(-.4, .4)))
for b0, cen, ci, sp, li in BURST:
    for o, d, spd in sp: o.hide_render = True; o.keyframe_insert("hide_render", frame=0)
    li.energy = 0.; li.keyframe_insert("energy", frame=0)
_fl = bpy.data.lights.new("boom_l", "POINT"); _fl.color = (1., .62, .28); _fl.shadow_soft_size = 1.5
_flo = bpy.data.objects.new("boom_l", _fl); link(_flo); _flo.location = (0, 0, 2.5)
for f in range(SH.NF):
    t = f / FPS; b = t - SH.T_BOOM; vis_dyn = SH.T_DYN0 <= t < SH.T_BOOM; vis_x = 0 <= b and t < SH.T_DESC0
    vis_dyn = False                                   # Tag 19: kein Buendel, kein Seil
    u = cl_((t - SH.T_DYN0) / max(.1, SH.T_DROP - SH.T_DYN0)); u = u * u * (3 - 2 * u)
    z = SH.BOMB_Z + (-1.1 - SH.BOMB_Z) * u; DYN.location = (SH.DYN_XY[0], SH.DYN_XY[1], z); DYN.rotation_euler = (.035 * math.sin(t * 1.7), .03 * math.sin(t * 1.3 + 1), .12 * math.sin(t * .45))
    DYN.keyframe_insert("location", frame=f); DYN.keyframe_insert("rotation_euler", frame=f)
    zt = z + .72; ROPE.location = (SH.DYN_XY[0], SH.DYN_XY[1], (zt + 7.5) / 2); ROPE.scale = (.02, .02, (7.5 - zt) / 2); ROPE.keyframe_insert("location", frame=f); ROPE.keyframe_insert("scale", frame=f)
    for o in DYNP: o.hide_render = not vis_dyn; o.keyframe_insert("hide_render", frame=f)
    fl = .6 + .4 * math.sin(t * 37) * math.sin(t * 23); SPARK.scale = (.06 * (1 + .6 * fl),) * 3; SPARK.keyframe_insert("scale", frame=f)
    _spl.energy = (25. * (.6 + fl)) if vis_dyn else 0.; _spl.keyframe_insert("energy", frame=f)
    for o, ang, rad, hgt, smax, dl in FB:
        bb = b - dl; v = False and 0 <= bb < 1.6; q = 1 - math.exp(-max(bb, 0) * 5)
        sc = smax * q * math.exp(-max(bb - .5, 0) * 2.5) if v else .001
        o.location = (math.cos(ang) * rad, math.sin(ang) * rad, .3 + hgt * (1 - math.exp(-max(bb, 0) * 3))); o.scale = (max(sc, .001),) * 3
        o.hide_render = not v; o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f); o.keyframe_insert("hide_render", frame=f)
    for o, ang, rad, hgt, smax, dl in SM:
        bb = b - dl; v = False and bb >= 0; q = 1 - math.exp(-max(bb, 0) * 1.8)
        sc = smax * q if v else .001
        o.location = (math.cos(ang) * rad * (1 + q), math.sin(ang) * rad * (1 + q), 1. + hgt * q); o.scale = (max(sc, .001),) * 3
        o.hide_render = not v; o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f); o.keyframe_insert("hide_render", frame=f)
    win = vis_x or abs(b) < .1
    if win:
        for b0, cen, ci, sp, li in BURST:
            bb = b - b0; v = vis_x and 0 <= bb < 1.5; fade = max(0., 1 - bb / 1.5) if v else 0.
            for o, d, spd in sp:
                r = spd * (1 - math.exp(-max(bb, 0) * 2.2)) / 2.2 * 2.2
                o.location = (cen[0] + d[0] * r, cen[1] + d[1] * r, cen[2] + d[2] * r - 2.2 * max(bb, 0) ** 2); sc = (.09 + .05 * fade) * fade + .0005
                o.scale = (sc, sc, sc * (1 + 1.5 * fade)); o.hide_render = not v
                o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f); o.keyframe_insert("hide_render", frame=f)
            li.energy = 1200. * fade * fade if v else 0.; li.keyframe_insert("energy", frame=f)
    for o, vx, vy, vz, rr in CDEB:
        bb = max(b, 0); zz = -.6 + vz * bb - 4.9 * bb * bb; v = False and zz > -1.4
        o.location = (SH.DYN_XY[0] + vx * bb, SH.DYN_XY[1] + vy * bb, zz); o.rotation_euler = (bb * rr[0], bb * rr[1], bb * rr[2])
        o.hide_render = not v; o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f); o.keyframe_insert("hide_render", frame=f)
    for o, vx, vy, vz, sc, ox, oy in DEB:
        bb = max(b, 0); zz = .5 + vz * bb - 4.9 * bb * bb; v = False and zz > -1.
        o.location = (ox + vx * bb, oy + vy * bb, zz); o.scale = (sc, sc * .8, sc * .7); o.rotation_euler = (bb * 7, bb * 5, 0)
        o.hide_render = not v; o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f); o.keyframe_insert("hide_render", frame=f)
    if f % 1 == 0:
        _fl.energy = (6e3 * math.exp(-max(b, 0) * 2.5) + 600. + (8e3 if b < .12 else 0.)) if vis_x else 0.; _fl.keyframe_insert("energy", frame=f)
        _fl.color = (.9, .97, 1.) if (vis_x and b < .12) else (.55, .85, 1.); _fl.keyframe_insert("color", frame=f)
        _flo.location = (0, 0, 2.5 + 2. * (1 - math.exp(-max(b, 0) * 1.6))); _flo.keyframe_insert("location", frame=f)
        es = 1. if not vis_x else (1. + 1.5 * math.exp(-b * 1.5)); _e1.default_value = .8 * es; _e2.default_value = 1.1 * es
        _e1.keyframe_insert("default_value", frame=f); _e2.keyframe_insert("default_value", frame=f)

# ======================================================= SCHACHT (804 m) mit Lampenringen
SROCK, *_ = texmat("shaftrock", "dry_riverbed_rock", scale=.35, worldcoords=False, bump=1.6)
SSOIL, *_ = texmat("shaftsoil", "brown_mud_02", scale=.6, worldcoords=False, bump=1.3)
def tube(r, z0, z1, m, name):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=z0 - z1, end_fill_type='NOTHING', location=(0, 0, (z0 + z1) / 2)); o = bpy.context.active_object; o.name = name
    o.data.materials.append(m); smooth(o)
    bm2 = bmesh.new(); bm2.from_mesh(o.data); bmesh.ops.reverse_faces(bm2, faces=bm2.faces[:]); bm2.to_mesh(o.data); bm2.free()
    return o
MANTLE, mnt, mb, *_ = texmat("mantle", "dry_riverbed_rock", scale=.35, worldcoords=False, bump=1.6, tint="#b8604a")
mb.inputs["Emission Color"].default_value = hexc("#ff3a08"); mb.inputs["Emission Strength"].default_value = .22
def depth_dark(m):
    """Wand wird nach unten schnell dunkel (von oben wirkt das Loch tief); beim Abstieg animiert auf hell"""
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; src = b.inputs["Base Color"].links[0].from_socket
    geo = nt.nodes.new("ShaderNodeNewGeometry"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sp.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -.65; mr.inputs["From Max"].default_value = .05; mr.inputs["To Max"].default_value = 1.
    nt.links.new(sp.outputs[2], mr.inputs["Value"])
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.3; nt.links.new(mr.outputs["Result"], pw.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs["Factor"].default_value = 1.
    nt.links.new(src, mx.inputs[6]); cb = nt.nodes.new("ShaderNodeCombineXYZ"); [nt.links.new(pw.outputs[0], cb.inputs[i]) for i in range(3)]; nt.links.new(cb.outputs[0], mx.inputs[7])
    nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    tm = mr.inputs["To Min"]
    for f, v in ((0, 0.), (F(SH.T_DESC0) - 1, 0.), (F(SH.T_DESC0), 1.), (F(SH.T_UP) - 1, 1.), (F(SH.T_UP), 0.)):
        tm.default_value = v; tm.keyframe_insert("default_value", frame=f)
depth_dark(SSOIL); depth_dark(SROCK)
before_shaft = set(bpy.data.objects)
ROPE = pbr("rope2", "#c9a36a", .8)
for a_ in (math.radians(78), math.radians(104)):          # Seile haengen in die Tiefe
    x_, y_ = math.cos(a_) * (SH.PIT_R - .12), math.sin(a_) * (SH.PIT_R - .12)
    prim("cylinder", (x_, y_, -24.), (.016, .016, 25.), m=ROPE, vertices=8)
tube(SH.PIT_R, .05, -3.0, SSOIL, "soil"); tube(SH.PIT_R, -2.95, -SH.CRUST, SROCK, "rock"); tube(SH.PIT_R, -SH.CRUST + .05, -SH.DEPTH - 2, MANTLE, "mantle")
prim("cylinder", (0, 0, -SH.DEPTH - .3), (SH.PIT_R + .2, SH.PIT_R + .2, .3), m=MANTLE, vertices=48)
LAMPM = pbr("lamp", "#ffcf8a", .4, emis="#ffc27a", es=18.)
bpy.ops.mesh.primitive_torus_add(major_radius=SH.PIT_R - .1, minor_radius=.035, major_segments=32, minor_segments=6, location=(0, 0, -6)); lr = bpy.context.active_object; lr.data.materials.append(LAMPM); lr.visible_shadow = False
ar = lr.modifiers.new("arr", "ARRAY"); ar.use_relative_offset = False; ar.use_constant_offset = True; ar.constant_offset_displace = (0, 0, -60); ar.count = int((SH.DEPTH - 10) // 60)   # Tag 16: 60 m Abstand (sonst > 55.000 Ringe, Speicher voll)
for k, (xx, zz) in enumerate(((.5, SH.ZB + .9), (-.6, SH.ZB + .5))):            # Arbeitslicht unten
    vl_ = bpy.data.lights.new("work%d" % k, "POINT"); vl_.energy = 30; vl_.color = (1., .93, .82); vl_.shadow_soft_size = .1
    vo_ = bpy.data.objects.new("work%d" % k, vl_); link(vo_); vo_.location = (xx, 1.0, zz)
for o in set(bpy.data.objects) - before_shaft:          # Schacht im All ausblenden (reicht sonst durch die Erde)
    for f, v in ((0, False), (F(SH.T_SPACE), True), (F(SH.T_BACK), False)):
        o.hide_render = v; o.keyframe_insert("hide_render", frame=f)
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = 'CONSTANT'

# Gelaender am Rand (Holzpfosten + Seil)
for k in range(28):
    a_ = k / 28 * 6.283; r_ = SH.PIT_R + .35
    prim("cylinder", (math.cos(a_) * r_, math.sin(a_) * r_, .55), (.04, .04, .55), m=WOOD, vertices=8)
bpy.ops.mesh.primitive_torus_add(major_radius=SH.PIT_R + .35, minor_radius=.018, major_segments=96, minor_segments=6, location=(0, 0, 1.0)); rope = bpy.context.active_object; rope.data.materials.append(pbr("rope", "#d84a2a", .7))

# ======================================================= MENGE: 200 Arbeiter (4 animierte Varianten, als Instanzen)
def shirt_rand():
    m, nt, b = newmat("shirt_rand"); oi = nt.nodes.new("ShaderNodeObjectInfo"); cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = 'CONSTANT'
    cols = ["#2c4f86", "#3d6b3a", "#7a2f2f", "#4a4f57", "#2f6f80", "#5a3f7a"]
    cr.color_ramp.elements[0].color = hexc(cols[0]); cr.color_ramp.elements[1].position = .99; cr.color_ramp.elements[1].color = hexc(cols[-1])
    for i_, c in enumerate(cols[1:-1]): e = cr.color_ramp.elements.new((i_ + 1) / len(cols)); e.color = hexc(c)
    nt.links.new(oi.outputs["Random"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .8
    return m
SHR = shirt_rand(); VARS = []
for vk in range(4):
    before = set(bpy.data.objects)
    Wv = build_worker("v%d" % vk, shirt=SHR)
    _old = Wv["parts"][-2]
    _db = prim("cube", (0, 0, -SH.HANDLE - .12), (.02, .12, .15), m=DIAM_C); bevel(_db, .006); _db.parent = Wv["shovel"]
    _bm = _db.modifiers.new("cv", "SIMPLE_DEFORM"); _bm.deform_method = 'BEND'; _bm.angle = math.radians(25); _bm.deform_axis = 'Y'
    for f_, v_ in ((0, False), (F(SH.T_BOOM), True)):
        _old.hide_render = v_; _old.keyframe_insert("hide_render", frame=f_); _db.hide_render = not v_; _db.keyframe_insert("hide_render", frame=f_)
    new = [o for o in bpy.data.objects if o not in before]
    col = bpy.data.collections.new("V%d" % vk)
    for o in new:
        col.objects.link(o)
        for c in list(o.users_collection):
            if c is not col: c.objects.unlink(o)
    VARS.append((Wv, col))
for f in range(SH.NF):
    t = f / FPS; on = t < SH.T_DESC0 + .5 or t >= SH.T_DESC1 - 1.
    for vk, (Wv, col) in enumerate(VARS):
        pose_worker(Wv, t, vk * .29, on, False, f, on)
        b_ = t - SH.T_BOOM - .12 - vk * .04; jz = .75 * math.sin(math.pi * b_ / .62) if 0 < b_ < .62 else 0.
        Wv["root"].location.z = jz; Wv["root"].keyframe_insert("location", index=2, frame=f)
print("MENGE", len(SH.POS))
_es = _bc.inputs["Emission Strength"]
for f in range(SH.NF):
    b_ = f / FPS - SH.T_BOOM; _es.default_value = (.9 + 14. * math.exp(-b_ * 2.2)) if b_ >= 0 else .9; _es.keyframe_insert("default_value", frame=f)
for i_, (x_, y_, yaw_, s_) in enumerate(SH.POS):
    if i_ in (SH.KARL, SH.GAB, SH.NEWEST): continue   # Tag 19: Huss Huss (NEWEST) ist eigener Arbeiter mit der ersten Diamant-Schaufel                # Emilio (Diamantschaufel) und Gabriel (goldener Helm) sind eigene Arbeiter
    e = bpy.data.objects.new("crew%d" % i_, None); e.instance_type = 'COLLECTION'; e.instance_collection = VARS[i_ % 4][1]; link(e)
    e.location = (x_, y_, 0); e.rotation_euler = (0, 0, yaw_); e.scale = (s_, s_, s_)

BOT = [(-1.1, .8, .99), (1.45, .5, 2.15), (-.95, 1.85, 1.2), (1.65, 1.3, 2.6)]   # Tag 10: weiter weg vom Riesenbohrkopf (Bohrkopf bei SH.DRILL (0,41 / 1,55)
for i_, (x_, y_, yaw_) in enumerate(BOT):
    e = bpy.data.objects.new("bot%d" % i_, None); e.instance_type = 'COLLECTION'; e.instance_collection = VARS[(i_ + 1) % 4][1]; link(e)
    e.location = (x_, y_, -SH.DEPTH); e.rotation_euler = (0, 0, yaw_)
    for f, v in ((0, False), (F(SH.T_SPACE), True), (F(SH.T_BACK), False)):
        e.hide_render = v; e.keyframe_insert("hide_render", frame=f)

# ======================================================= ERDE (aufgeschnitten)
def earth_mat():
    m, nt, b = newmat("earth"); nodes = nt.nodes
    tc = nodes.new("ShaderNodeTexCoord"); sep = nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sep.inputs[0])
    at = nodes.new("ShaderNodeMath"); at.operation = 'ARCTAN2'; nt.links.new(sep.outputs[1], at.inputs[0]); nt.links.new(sep.outputs[0], at.inputs[1])
    ln = nodes.new("ShaderNodeVectorMath"); ln.operation = 'LENGTH'; nt.links.new(tc.outputs["Object"], ln.inputs[0])
    dv = nodes.new("ShaderNodeMath"); dv.operation = 'DIVIDE'; nt.links.new(sep.outputs[2], dv.inputs[0]); nt.links.new(ln.outputs["Value"], dv.inputs[1])
    asn = nodes.new("ShaderNodeMath"); asn.operation = 'ARCSINE'; nt.links.new(dv.outputs[0], asn.inputs[0])
    u = nodes.new("ShaderNodeMath"); u.operation = 'MULTIPLY_ADD'; u.inputs[1].default_value = 1 / (2 * math.pi); u.inputs[2].default_value = .5; nt.links.new(at.outputs[0], u.inputs[0])
    v = nodes.new("ShaderNodeMath"); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = 1 / math.pi; v.inputs[2].default_value = .5; nt.links.new(asn.outputs[0], v.inputs[0])
    uv = nodes.new("ShaderNodeCombineXYZ"); nt.links.new(u.outputs[0], uv.inputs[0]); nt.links.new(v.outputs[0], uv.inputs[1])
    E = img(nt, "earth.jpg"); E.extension = 'REPEAT'; E.interpolation = 'Cubic'; nt.links.new(uv.outputs[0], E.inputs["Vector"])
    nt.links.new(E.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .55
    # Ozeane leicht glaenzend (blau-Anteil)
    # Innenleben nach Radius
    rr = nodes.new("ShaderNodeMath"); rr.operation = 'DIVIDE'; rr.inputs[1].default_value = SH.R; nt.links.new(ln.outputs["Value"], rr.inputs[0])
    nz = nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 9; nz.inputs["Distortion"].default_value = .8; nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nz2 = nodes.new("ShaderNodeMath"); nz2.operation = 'MULTIPLY_ADD'; nz2.inputs[1].default_value = .045; nz2.inputs[2].default_value = -.022; nt.links.new(nz.outputs["Fac"], nz2.inputs[0])
    rn = nodes.new("ShaderNodeMath"); rn.operation = 'ADD'; nt.links.new(rr.outputs[0], rn.inputs[0]); nt.links.new(nz2.outputs[0], rn.inputs[1])
    cr = nodes.new("ShaderNodeValToRGB"); cre = cr.color_ramp; cre.interpolation = 'LINEAR'
    stops = [(0.0, "#fffbe0"), (.17, "#ffe680"), (.195, "#ffb43a"), (.42, "#ff8a1e"), (.52, "#e8541a"), (.545, "#c33a12"), (.80, "#a3290e"), (.965, "#7a1d0a"), (.975, "#5a4030"), (1.0, "#6b5442")]
    cre.elements[0].position, cre.elements[0].color = stops[0][0], hexc(stops[0][1]); cre.elements[1].position, cre.elements[1].color = stops[-1][0], hexc(stops[-1][1])
    for p_, c in stops[1:-1]: e = cre.elements.new(p_); e.color = hexc(c)
    nt.links.new(rn.outputs[0], cr.inputs["Fac"])
    # Glut-Staerke (Kern hell, Kruste nicht)
    gr_ = nodes.new("ShaderNodeMapRange"); gr_.inputs["From Min"].default_value = .975; gr_.inputs["From Max"].default_value = .0; gr_.inputs["To Min"].default_value = 0; gr_.inputs["To Max"].default_value = 3.0
    nt.links.new(rr.outputs[0], gr_.inputs["Value"])
    inner = nodes.new("ShaderNodeEmission"); nt.links.new(cr.outputs["Color"], inner.inputs["Color"]); nt.links.new(gr_.outputs["Result"], inner.inputs["Strength"])
    innerd = nodes.new("ShaderNodeBsdfDiffuse"); nt.links.new(cr.outputs["Color"], innerd.inputs["Color"])
    ia = nodes.new("ShaderNodeAddShader"); nt.links.new(inner.outputs[0], ia.inputs[0]); nt.links.new(innerd.outputs[0], ia.inputs[1])
    # Schale (Oberflaeche) vs. Schnittflaeche: Radius > R - 0.03
    th = nodes.new("ShaderNodeMath"); th.operation = 'GREATER_THAN'; th.inputs[1].default_value = SH.R - .03; nt.links.new(ln.outputs["Value"], th.inputs[0])
    out = nt.nodes["Material Output"]; mix = nodes.new("ShaderNodeMixShader"); nt.links.new(th.outputs[0], mix.inputs[0])
    nt.links.new(ia.outputs[0], mix.inputs[1]); nt.links.new(b.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs["Surface"])
    return m
EARTH = earth_mat()
earth = prim("uv_sphere", tuple(SH.G), m=EARTH, segments=160, ring_count=80, radius=SH.R); smooth(earth); earth.name = "earth"
# Deutschland (51 N, 11 O) nach oben drehen: Objekt-Richtung (lat, lon) -> +Z
lat, lon = math.radians(51), math.radians(11)
vdir = Vector((math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)))
q = vdir.rotation_difference(Vector((0, 0, 1)))
q = Quaternion((0, 0, 1), math.radians(float(OPT.get("spin", 200)))) @ q            # um die Hochachse drehen, damit Europa/Afrika sichtbar sind
earth.rotation_mode = 'QUATERNION'; earth.rotation_quaternion = q
cut = prim("cube", (SH.G[0] + SH.R, SH.G[1] - SH.R, SH.G[2] + SH.R), (SH.R, SH.R, SH.R)); cut.hide_render = True; cut.display_type = 'WIRE'
bo = earth.modifiers.new("cut", "BOOLEAN"); bo.object = cut; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'
# Atmosphaere (Rand-Leuchten)
def atmo_mat():
    m, nt, b = newmat("atmo"); nodes = nt.nodes; nodes.remove(b)
    lw = nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = .12
    pw = nodes.new("ShaderNodeMath"); pw.operation = 'POWER'; pw.inputs[1].default_value = 5.0; nt.links.new(lw.outputs["Facing"], pw.inputs[0])
    em = nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = hexc("#6fb8ff"); em.inputs["Strength"].default_value = 3.0
    tr = nodes.new("ShaderNodeBsdfTransparent"); mx = nodes.new("ShaderNodeMixShader"); nt.links.new(pw.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], nt.nodes["Material Output"].inputs["Surface"]); return m
atmo = prim("uv_sphere", tuple(SH.G), m=atmo_mat(), segments=96, ring_count=48, radius=SH.R * 1.03); smooth(atmo)
for o in (earth, atmo): o.visible_shadow = False

# ======================================================= KAMERA (ein Objekt, Bild fuer Bild)
cd = bpy.data.cameras.new("cam"); cd.lens = SH.LENS; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = SH.SENSOR; cd.clip_start = .03; cd.clip_end = 5000
cam = bpy.data.objects.new("cam", cd); link(cam); S.camera = cam; cam.rotation_mode = 'QUATERNION'
cd.dof.use_dof = True; cd.dof.aperture_fstop = float(OPT.get("fstop", 2.8))
hl = bpy.data.lights.new("headlamp", "POINT"); hl.energy = 0; hl.shadow_soft_size = .3; hl.color = (1, .9, .78); hlo = bpy.data.objects.new("headlamp", hl); link(hlo); hlo.parent = cam
for f, v in ((0, 0.), (F(SH.T_DESC0) - 1, 0.), (F(SH.T_DESC0), 220.), (F(SH.T_UP) - 1, 220.), (F(SH.T_UP), 0.)):
    hl.energy = v; hl.keyframe_insert("energy", frame=f)
for f in range(SH.NF):
    t = f / FPS; p, tg = SH.cam_at(t)
    cam.location = p; cam.rotation_quaternion = (Vector(tg) - Vector(p)).to_track_quat('-Z', 'Y'); cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_quaternion", frame=f)
    ground = t < SH.T_SPACE or t >= SH.T_BACK
    fd = (Vector(tg) - Vector(p)).length if ground else 1e4
    if SH.T_DESC0 <= t < SH.T_VEIN: fd = 1e4
    if SH.T_DESC1 <= t < SH.T_BLAKE: fd = 3.4 if t >= SH.T_DESC1 + 1.6 else max(1., p[2] + SH.DEPTH)
    cd.dof.focus_distance = fd; cd.dof.keyframe_insert("focus_distance", frame=f)
# Bewegungsunschaerfe nur beim Abstieg (Verschluss animiert)
S.render.use_motion_blur = True; S.render.motion_blur_position = 'CENTER'
for f, v in ((0, 0.), (F(SH.T_DESC0) + 6, 0.), (F(SH.T_DESC0) + 12, .15), (F(SH.T_DESC1) - 6, .15), (F(SH.T_DESC1), 0.)):
    S.render.motion_blur_shutter = v
    try: S.render.keyframe_insert("motion_blur_shutter", frame=f)
    except Exception as ex: print("MB-KEY", ex)

# ======================================================= RENDER + Dunst (Mist) nur am Boden
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
S.cycles.samples = int(OPT.get("samples", 40)); S.cycles.use_denoising = True; S.cycles.adaptive_threshold = .03
try: S.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 2; S.cycles.glossy_bounces = 2; S.cycles.transmission_bounces = 6; S.cycles.transparent_max_bounces = 8
S.render.use_persistent_data = True
S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = float(OPT.get("exp", 0.0))
try: S.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
vl = S.view_layers[0]; vl.use_pass_mist = True; WD.mist_settings.start = 12; WD.mist_settings.depth = 260; WD.mist_settings.falloff = 'QUADRATIC'
S.use_nodes = True; ct = S.node_tree; ct.nodes.clear()
rl = ct.nodes.new("CompositorNodeRLayers"); cm = ct.nodes.new("CompositorNodeMixRGB"); cm.inputs[2].default_value = (.78, .86, .95, 1)
mm = ct.nodes.new("CompositorNodeMath"); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 0.
ct.links.new(rl.outputs["Mist"], mm.inputs[0]); ct.links.new(mm.outputs[0], cm.inputs[0]); ct.links.new(rl.outputs["Image"], cm.inputs[1])
co = ct.nodes.new("CompositorNodeComposite"); ct.links.new(cm.outputs[0], co.inputs["Image"])
for f, v in ((0, 0.), ):
    mm.inputs[1].default_value = v; mm.inputs[1].keyframe_insert("default_value", frame=f)
S.render.resolution_x = SH.W; S.render.resolution_y = SH.H; S.render.resolution_percentage = int(OPT.get("pct", 100))
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGB'
print("TIMES desc", SH.T_DESC0, SH.T_DESC1, "up", SH.T_UP, "space", SH.T_SPACE, "back", SH.T_BACK, "NF", SH.NF)
if "stills" in OPT:
    for f in [int(x) for x in OPT["stills"].split(",")]:
        S.frame_set(f); S.render.filepath = os.path.join(OUT, "still_%04d.png" % f); bpy.ops.render.render(write_still=True); print("STILL", f)
elif "frames" in OPT:
    a, b = [int(x) for x in OPT["frames"].split("-")]
    S.frame_start = a; S.frame_end = min(b, SH.NF - 1); S.render.filepath = os.path.join(OUT, "f_"); bpy.ops.render.render(animation=True); print("FRAMES", a, b)
