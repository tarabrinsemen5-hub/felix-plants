# Чёрный Равен: 3D-модель по фотографии (feey, Unsplash). Фактура листьев и горшка снята с фото.
# blender -b --factory-startup -P render/raven.py -- ПАПКА КАДРОВ ШИРИНА СЭМПЛОВ [ПЕРВЫЙ ПОСЛЕДНИЙ]
import bpy, sys, math, os, random, time
import numpy as np
from mathutils import Vector, Matrix
from mathutils.geometry import interpolate_bezier

args = sys.argv[sys.argv.index("--") + 1:]
OUT, FRAMES, WIDTH, SAMPLES = os.path.abspath(args[0]), int(args[1]), int(args[2]), int(args[3])
FIRST, LAST = (int(args[4]), int(args[5])) if len(args) > 5 else (0, FRAMES - 1)
HERE = os.path.dirname(os.path.abspath(__file__))
rnd = random.Random(7); npr = np.random.default_rng(7)
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
spin = bpy.data.objects.new("spin", None); col.objects.link(spin)

def add(name, data, parent=spin, mat=None):
    o = bpy.data.objects.new(name, data); col.objects.link(o)
    if parent: o.parent = parent
    if mat and not data.materials: data.materials.append(mat)
    return o

# ---------- Фактуры с фотографии ----------
ph = bpy.data.images.load(os.path.join(HERE, "raven-photo.jpg")); PW, PH = ph.size
px = np.empty(PW * PH * 4, np.float32); ph.pixels.foreach_get(px); PX = px.reshape(PH, PW, 4)[::-1, :, :3]; K = PW / 1100
def sample(x, y):  # координаты в пикселях снимка шириной 1100
    x = np.clip(x * K, 0, PW - 1.01); y = np.clip(y * K, 0, PH - 1.01); xi, yi = x.astype(int), y.astype(int); fx, fy = (x - xi)[..., None], (y - yi)[..., None]
    return (PX[yi, xi] * (1 - fx) + PX[yi, xi + 1] * fx) * (1 - fy) + (PX[yi + 1, xi] * (1 - fx) + PX[yi + 1, xi + 1] * fx) * fy
def blur(a, n):
    for ax in (0, 1):
        for _ in range(3):
            c = np.cumsum(np.concatenate([np.repeat(np.take(a, [0], ax), n + 1, ax), a, np.repeat(np.take(a, [-1], ax), n, ax)], ax), ax); m = a.shape[ax]
            a = (np.take(c, np.arange(2 * n + 1, 2 * n + 1 + m), ax) - np.take(c, np.arange(0, m), ax)) / (2 * n + 1)
    return a
lum = lambda c: c @ np.array([.2126, .7152, .0722], np.float32)
def image(name, rgb, data=False):
    h, w = rgb.shape[:2]; im = bpy.data.images.new(name, w, h); im.colorspace_settings.name = "Non-Color" if data else "sRGB"
    q = np.ones((h, w, 4), np.float32); q[..., :3] = np.clip(rgb, 0, 1); im.pixels.foreach_set(q.ravel()); im.pack(); return im

# кончик, основание, левый край, правый край; яркость листа; сколько раз брать
LEAVES = [
    ((189, 713), (270, 842), [(187, 735), (186, 760), (195, 785), (212, 808), (232, 827), (250, 840)], [(205, 713), (225, 716), (245, 730), (262, 750), (275, 775), (281, 800), (277, 822)], .20, 4),
    ((283, 804), (328, 925), [(270, 828), (264, 850), (275, 870), (290, 893), (308, 915)], [(300, 813), (318, 822), (335, 838), (346, 855), (350, 870), (346, 895)], .20, 4),
    ((475, 690), (487, 805), [(455, 705), (447, 730), (445, 748), (449, 765), (460, 785), (474, 800)], [(490, 692), (503, 710), (513, 730), (517, 748), (508, 770), (495, 785)], .19, 3),
    ((705, 400), (671, 492), [(680, 408), (662, 421), (653, 440), (650, 465), (655, 482)], [(710, 412), (710, 430), (700, 449), (688, 469), (679, 486)], .21, 3),
    ((805, 429), (688, 563), [(780, 441), (750, 459), (720, 486), (701, 510), (691, 535)], [(799, 455), (784, 474), (755, 499), (730, 521), (708, 544)], .24, 2),
    ((457, 948), (497, 1033), [(453, 965), (452, 985), (456, 1004), (466, 1019), (480, 1029)], [(475, 956), (491, 967), (502, 981), (504, 1000), (501, 1020)], .20, 3),
    ((531, 638), (532, 765), [(520, 648), (514, 665), (511, 690), (512, 720), (520, 745)], [(545, 661), (555, 690), (557, 710), (552, 738), (546, 757)], .19, 3),
    ((803, 886), (672, 1012), [(780, 881), (755, 884), (731, 896), (713, 916), (697, 958), (683, 988)], [(794, 914), (775, 938), (754, 954), (735, 973), (710, 994)], .19, 2),
    ((616, 756), (643, 856), [(613, 780), (616, 805), (624, 825), (634, 843)], [(630, 766), (644, 785), (651, 810), (647, 835)], .36, 1),
]
H, W = 1024, 512
def rectify(tip, base, left, right, level):
    tip, base = np.array(tip, float), np.array(base, float); ax = tip - base; L = np.hypot(*ax); ax /= L; pr = np.array([-ax[1], ax[0]]) * -1
    if pr @ (np.array(left[2]) - base) > 0: pr = -pr
    def edge(pts, sg):
        q = sorted(((np.array(p) - base) @ ax / L, abs((np.array(p) - base) @ pr)) for p in pts); return np.interp(np.linspace(0, 1, H), [a for a, _ in q] + [1], [b for _, b in q] + [1.5])
    wl, wr = edge(left, -1), edge(right, 1); t = np.linspace(.03, .97, H)[:, None]; u = np.linspace(-1, 1, W)[None]
    off = np.where(u < 0, u * wl[:, None], u * wr[:, None]) * .92
    c = sample(base[0] + ax[0] * L * t + pr[0] * off, base[1] + ax[1] * L * t + pr[1] * off).astype(np.float32)
    # убираем свет, который был в комнате: крупные перепады яркости и блики, рисунок листа остаётся
    y = lum(c) + .02; soft = blur(y, 60); flat = (y / soft) ** .85; flat = np.where(flat > 1.25, 1.25 + (flat - 1.25) * .25, flat)
    tone = c / y[..., None]; g = tone.mean((0, 1)); tone = tone * .55 + g * .45; tone = np.minimum(tone, 1.35)
    v = level * flat * (.75 + .25 * np.clip(soft / soft.mean(), .5, 1.6)); d = blur(y, 2) / (blur(y, 14)); return tone * v[..., None], np.clip(d, .6, 1.5)

def noise(h, w, gy, gx):
    g = npr.random((gy + 2, gx + 2)); y = np.linspace(0, gy, h); x = np.linspace(0, gx, w); yi, xi = y.astype(int), x.astype(int); fy, fx = y - yi, x - xi
    fy, fx = (fy * fy * (3 - 2 * fy))[:, None], (fx * fx * (3 - 2 * fx))[None]
    return (g[yi][:, xi] * (1 - fy) + g[yi + 1][:, xi] * fy) * (1 - fx) + (g[yi][:, xi + 1] * (1 - fy) + g[yi + 1][:, xi + 1] * fy) * fx
vv, uu = np.mgrid[0:H, 0:W]; vv = vv / H; uu = uu / W * 2 - 1; au = np.abs(uu)
rib = np.exp(-(uu / (.030 + .035 * (1 - vv))) ** 2)
def veins(k):
    p = vv * 9 - 2.3 * au ** .8 + .25 * noise(H, W, 6, 4) + k * .37 + (uu > 0) * .4; f = p - np.floor(p); return np.exp(-((f - .5) / .05) ** 2) * (1 - rib) * (1 - au ** 4)

def leaf_mat(k, spec):
    c, relief = rectify(*spec[:5]); vn = veins(k); c = c * (1 + .05 * vn[..., None]) * (1 + .16 * rib[..., None])
    h = .5 + .16 * (relief - 1) - .06 * vn - .34 * rib + .42 * noise(H, W, 11, 6) + .05 * noise(H, W, 40, 20)
    m = bpy.data.materials.new(f"leaf{k}"); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    def node(t, **kw):
        x = N.new(t)
        for q, w in kw.items(): x.inputs[q].default_value = w
        return x
    ti = N.new("ShaderNodeTexImage"); ti.image = image(m.name, c); tb = N.new("ShaderNodeTexImage"); tb.image = image(m.name + "_h", np.repeat(h[..., None], 3, 2), True)
    oi = N.new("ShaderNodeObjectInfo"); mr = N.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = .62; mr.inputs["To Max"].default_value = 1.2; hs = node("ShaderNodeHueSaturation", Saturation=.95)
    L.new(oi.outputs["Random"], mr.inputs["Value"]); L.new(mr.outputs["Result"], hs.inputs["Value"]); L.new(ti.outputs["Color"], hs.inputs["Color"])
    bu = node("ShaderNodeBump", Strength=.5, Distance=.022); L.new(tb.outputs["Color"], bu.inputs["Height"])
    rn = node("ShaderNodeTexNoise", Scale=6, Detail=8); rr = N.new("ShaderNodeMapRange"); rr.inputs["From Min"].default_value = .3; rr.inputs["From Max"].default_value = .7; rr.inputs["To Min"].default_value = .17; rr.inputs["To Max"].default_value = .36; tc = N.new("ShaderNodeTexCoord"); L.new(tc.outputs["Object"], rn.inputs["Vector"]); L.new(rn.outputs[0], rr.inputs["Value"])
    top = N.new("ShaderNodeBsdfPrincipled"); L.new(rr.outputs["Result"], top.inputs["Roughness"]); top.inputs["Specular IOR Level"].default_value = .55
    pale = node("ShaderNodeHueSaturation", Saturation=.95, Value=1.4); L.new(hs.outputs["Color"], pale.inputs["Color"]); under = node("ShaderNodeBsdfPrincipled", Roughness=.40); under.inputs["Specular IOR Level"].default_value = .5
    L.new(hs.outputs["Color"], top.inputs["Base Color"]); L.new(pale.outputs["Color"], under.inputs["Base Color"])
    geo = N.new("ShaderNodeNewGeometry"); mx = N.new("ShaderNodeMixShader"); L.new(geo.outputs["Backfacing"], mx.inputs[0]); L.new(top.outputs[0], mx.inputs[1]); L.new(under.outputs[0], mx.inputs[2])
    tr = N.new("ShaderNodeBsdfTranslucent"); br = node("ShaderNodeHueSaturation", Saturation=1.3, Value=2.2); L.new(hs.outputs["Color"], br.inputs["Color"]); L.new(br.outputs["Color"], tr.inputs["Color"]); m2 = N.new("ShaderNodeMixShader"); m2.inputs[0].default_value = .13; L.new(mx.outputs[0], m2.inputs[1]); L.new(tr.outputs[0], m2.inputs[2])
    for s in (top, under, tr): L.new(bu.outputs["Normal"], s.inputs["Normal"])
    L.new(m2.outputs[0], N.new("ShaderNodeOutputMaterial").inputs[0]); return m

def plain(name, color, rough, bump=0, scale=30, vary=0, coat=0, sss=0, dist=.02):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N["Principled BSDF"]; c = (*lin(hexc(color)), 1)
    p.inputs["Base Color"].default_value = c; p.inputs["Roughness"].default_value = rough; p.inputs["Coat Weight"].default_value = coat; p.inputs["Subsurface Weight"].default_value = sss; p.inputs["Subsurface Scale"].default_value = .05; tc = N.new("ShaderNodeTexCoord")
    if vary:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 4; n.inputs["Detail"].default_value = 9; L.new(tc.outputs["Object"], n.inputs["Vector"]); r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position = .3; e[1].position = .72; e[0].color = (*[x * (1 - vary) for x in c[:3]], 1); e[1].color = (*[min(1, x * (1 + vary)) for x in c[:3]], 1); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs["Base Color"])
    if bump:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 8; L.new(tc.outputs["Object"], n.inputs["Vector"]); b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = dist; L.new(n.outputs[0], b.inputs["Height"]); L.new(b.outputs[0], p.inputs["Normal"])
    return m

def mesh(name, vs, fs, uvs=None):
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    if uvs: l = me.uv_layers.new(name="UV"); l.data.foreach_set("uv", [c for p in me.polygons for i in p.vertices for c in uvs[i]])
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); return me

def leaf_mesh(k):  # лист вдоль Y, лицом в +Z: овальный, с коротким острым кончиком, сложен вдоль жилки
    X, Y = 20, 44; wide = .27 * rnd.uniform(.86, 1.12); curl = rnd.uniform(-.10, .34); tw = rnd.uniform(-.55, .55); sw = rnd.uniform(-.07, .07); fold = rnd.uniform(.16, .50); f1, f2 = rnd.uniform(0, 6), rnd.uniform(0, 6); vs, uv, fs = [], [], []
    for j in range(Y + 1):
        t = j / Y; w = wide * max(0, math.sin(math.pi * t ** 1.02)) ** (.62 + .30 * t ** 4) + .012 * (1 - t); w *= 1 + .02 * math.sin(t * 17 + f1); w = max(w, .002)
        for i in range(X + 1):
            s = i / X * 2 - 1; x = s * w; z = fold * w * abs(s) ** 1.35 - .10 * w * abs(s) ** 3 + .014 * math.sin(t * 10 + (f1 if s > 0 else f2)) * s * s; a = tw * (t - .2) * t; x, z = x * math.cos(a) - z * math.sin(a), x * math.sin(a) + z * math.cos(a)
            vs.append((x + sw * math.sin(math.pi * t), t - .16 * abs(curl) * t * t, z - curl * t * t * .55)); uv.append((i / X, t))
    for j in range(Y):
        for i in range(X): a = j * (X + 1) + i; fs.append((a, a + 1, a + X + 2, a + X + 1))
    return mesh(f"leaf{k}", vs, fs, uv)

# ---------- Горшок: цвет, царапины и потёки сняты с фото ----------
prof = [(.001, 0), (.47, 0), (.500, .006), (.512, .03), (.60, .52), (.672, .915), (.680, .930), (.722, .935), (.735, .948), (.775, 1.225), (.790, 1.235), (.797, 1.255), (.790, 1.276), (.772, 1.280), (.757, 1.27), (.745, 1.20), (.70, .92), (.58, .3), (.001, .28)]
TOP = 1.16; seg = 256; vs, uvs, fs = [], [], []
for r, z in prof:
    for q in range(seg + 1): a = q / seg * math.tau; vs.append((r * math.cos(a), r * math.sin(a), z)); f = q / seg * 4; uvs.append((f - math.floor(f) if int(f) % 2 == 0 else 1 - (f - math.floor(f)), min(1, z / 1.27)))
fs = [(j * (seg + 1) + q, j * (seg + 1) + q + 1, (j + 1) * (seg + 1) + q + 1, (j + 1) * (seg + 1) + q) for j in range(len(prof) - 1) for q in range(seg)]
tv, tu = np.mgrid[0:700, 0:900]; tv = tv / 699; th = (tu / 899 - .5) * math.radians(84); pot = sample(601 + (112 + 57 * tv) * np.sin(th), 1538 - 256 * tv).astype(np.float32); y = lum(pot) + .02; flat = np.clip(y / blur(y, 90), .86, 1.12); pc = pot / y[..., None]; pc = pc * .5 + pc.mean((0, 1)) * .5; pot = pc * (.355 * flat)[..., None]
pm = plain("pot", "#b04a30", .42, .05, 90); N, L = pm.node_tree.nodes, pm.node_tree.links; ti = N.new("ShaderNodeTexImage"); ti.image = image("pot", pot); ti.extension = "EXTEND"; L.new(ti.outputs[0], N["Principled BSDF"].inputs["Base Color"]); po = add("pot", mesh("pot", vs, fs, uvs), mat=pm); b = po.modifiers.new("b", "BEVEL"); b.width = .006; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = .5

# ---------- Торф: бугристая земля, комочки и волокна ----------
earth = plain("earth", "#2e2018", .95, 1, 26, .55, dist=.06); n = 90; vs, fs = [], []; hill = lambda x, y: .10 * math.exp(-((x + .05) ** 2 + y * y) / .12) + .035 * math.sin(x * 9 + 1) * math.cos(y * 8)
for j in range(n + 1):
    for q in range(n): r = .735 * j / n; a = q / n * math.tau; x, y = r * math.cos(a), r * math.sin(a); vs.append((x, y, TOP - .02 + hill(x, y) + rnd.gauss(0, .010)))
fs = [(j * n + q, j * n + (q + 1) % n, (j + 1) * n + (q + 1) % n, (j + 1) * n + q) for j in range(n) for q in range(n)]; add("bed", mesh("bed", vs, fs), mat=earth)
crumbs = []
for i, c in enumerate(["#2a1c14", "#3a281c", "#47321f", "#1f1510", "#5a4129"]):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); o = bpy.context.object; me = o.data; w = [Vector([rnd.gauss(0, 2.2) for _ in range(3)]) for _ in range(6)]
    for q in me.vertices: q.co = q.co * (1 + .16 * sum(math.sin(q.co.dot(f) + k) for k, f in enumerate(w)))
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.materials.append(plain(f"crumb{i}", c, .95, 1, 5, .4)); bpy.data.objects.remove(o); crumbs.append(me)
for i in range(2600):
    r, a = math.sqrt(rnd.random()) * .725, rnd.uniform(0, math.tau); x, y = r * math.cos(a), r * math.sin(a); s = rnd.choice([.008, .012, .016, .022, .032]) * rnd.uniform(.8, 1.2); o = add("cr", rnd.choice(crumbs)); o.location = (x, y, TOP - .015 + hill(x, y) + s * .3); o.rotation_euler = [rnd.uniform(0, 6) for _ in range(3)]; o.scale = (s, s * rnd.uniform(.6, 1), s * rnd.uniform(.5, 1))
fib = bpy.data.curves.new("fib", "CURVE"); fib.dimensions = "3D"; fib.bevel_depth = .0022
for i in range(420):
    r, a = math.sqrt(rnd.random()) * .74, rnd.uniform(0, math.tau); p = Vector((r * math.cos(a), r * math.sin(a), 0)); p.z = TOP + hill(p.x, p.y) + .004; d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.uniform(-.1, .7))).normalized(); s = fib.splines.new("POLY"); s.points.add(7)
    for q in s.points: q.co = (*p, 1); p = p + d * .02; d = (d + Vector((rnd.gauss(0, .5), rnd.gauss(0, .5), rnd.gauss(0, .35) - .1))).normalized()
add("fib", fib, mat=plain("fib", "#6b4c32", .9))

# ---------- Стебли: положение и изгиб по фото, задние достроены ----------
STEMS = [  # точки (x, y, высота над грунтом), первый лист, наклон плоскости листьев
    ([(0, -.25, 0), (-.12, -.30, .8), (-.32, -.35, 1.55), (-.52, -.42, 2.25), (-.80, -.50, 3.0)], .42, .25, 1.0),
    ([(.42, -.22, 0), (.41, -.24, 1.2), (.38, -.26, 2.4), (.33, -.30, 3.55)], .36, .15, 1.0),
    ([(.62, .10, 0), (.72, .15, 1.25), (.90, .25, 2.2), (1.10, .35, 3.0), (1.30, .42, 3.55)], .40, -.7, 1.05),
    ([(-.55, -.05, 0), (-.78, -.05, .8), (-1.05, -.02, 1.35), (-1.40, .02, 2.05), (-1.76, .02, 2.62), (-1.98, .0, 3.02)], .36, .5, .95),
    ([(.08, .20, 0), (.15, .32, 1.2), (.06, .55, 2.2), (-.05, .72, 2.95)], .40, .9, 1.0),
    ([(.26, -.36, 0), (.32, -.50, .85), (.44, -.78, 1.55)], .50, .1, 1.12),
    ([(-.40, -.36, 0), (-.46, -.46, .6), (-.60, -.62, 1.15)], .30, -.4, .62),
    ([(-.10, .05, 0), (-.24, .05, .6), (-.48, .0, 1.15), (-.72, -.08, 1.5)], .38, .4, .66),
    ([(.32, .40, 0), (.44, .72, 1.1), (.55, 1.10, 1.95), (.62, 1.42, 2.6)], .40, .3, .95),
    ([(-.30, .42, 0), (-.45, .72, 1.1), (-.72, 1.12, 1.95), (-.92, 1.40, 2.45)], .40, -.3, .95),
    ([(-.16, -.46, 0), (-.22, -.80, .85), (-.30, -1.28, 1.55), (-.30, -1.62, 2.0)], .40, 1.1, .82),
    ([(.48, -.34, 0), (.78, -.62, .9), (1.18, -1.00, 1.65), (1.46, -1.24, 2.1)], .40, -.5, .88),
    ([(.02, .50, 0), (.06, .98, 1.1), (-.05, 1.45, 2.1), (-.12, 1.72, 2.85)], .38, .8, 1.0),
    ([(-.50, .20, 0), (-.92, .50, .9), (-1.40, .85, 1.6), (-1.72, 1.05, 2.0)], .40, .2, .85),
]
mats = [m for k, s in enumerate(LEAVES) for m in [leaf_mat(k, s)] * s[5]]; pool = {}
def leaf_data(fresh=False):
    m = mats[-1] if fresh else rnd.choice(mats[:-1]); L = pool.setdefault(m.name, [])
    if len(L) < 9: me = leaf_mesh(len(L)); me.materials.append(m); L.append(me); return me
    return rnd.choice(L)
sm = plain("stem", "#2f372a", .45, .5, 28, 0, 0, .04); N, L = sm.node_tree.nodes, sm.node_tree.links; tc, sp_, rp, mz, tn, ad = (N.new("ShaderNode" + q) for q in ("TexCoord", "SeparateXYZ", "ValToRGB", "MapRange", "TexNoise", "Math"))
mz.inputs["From Min"].default_value = TOP; mz.inputs["From Max"].default_value = TOP + 2.4; tn.inputs["Scale"].default_value = 9; tn.inputs["Detail"].default_value = 8; ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = .75; L.new(tc.outputs["Object"], sp_.inputs[0]); L.new(tc.outputs["Object"], tn.inputs["Vector"]); L.new(sp_.outputs[2], mz.inputs["Value"]); L.new(tn.outputs[0], ad.inputs[0]); L.new(mz.outputs["Result"], ad.inputs[2]); L.new(ad.outputs[0], rp.inputs[0])
el = rp.color_ramp.elements; el[0].position = .18; el[0].color = (*lin(hexc("#66692f")), 1); el[1].position = 1; el[1].color = (*lin(hexc("#33261f")), 1)
for q, c in ((.36, "#47502a"), (.62, "#33371f")): e = el.new(q); e.color = (*lin(hexc(c)), 1)
L.new(rp.outputs[0], N["Principled BSDF"].inputs["Base Color"])
UP = Vector((0, 0, 1))
def path(pts):  # гладкая кривая через точки
    P = [Vector((x, y, z + TOP - .03)) for x, y, z in pts]; T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]) * (.5 if 0 < i < len(P) - 1 else .8) for i in range(len(P))]; c = []
    for i in range(len(P) - 1): c += interpolate_bezier(P[i], P[i] + T[i] / 3, P[i + 1] - T[i + 1] / 3, P[i + 1], 60)[(1 if i else 0):]
    return c
for si, (pts, first, roll, size) in enumerate(STEMS):
    c = path(pts); ln = [0]
    for a, b in zip(c, c[1:]): ln.append(ln[-1] + (b - a).length)
    Lh = ln[-1]
    def at(t):
        s = t * Lh; i = min(len(c) - 2, max(0, int(np.searchsorted(ln, s)) - 1)); return c[i].lerp(c[i + 1], (s - ln[i]) / max(1e-6, ln[i + 1] - ln[i])), (c[min(i + 3, len(c) - 1)] - c[max(i - 3, 0)]).normalized()
    n = max(3, round((1 - first) * Lh / (.285 * size))); nodes = [first + (.985 - first) * j / n for j in range(n)]
    cu = bpy.data.curves.new("stem", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .1 * (.55 + .45 * min(1, Lh / 3)); cu.bevel_resolution = 10; sp = cu.splines.new("POLY"); sp.points.add(140)
    for j, q in enumerate(sp.points): t = j / 140; q.co = (*at(t)[0], 1); q.radius = (1.05 + .25 * math.exp(-((t * Lh - .25) / .3) ** 2)) * (1 - .74 * t ** .8) + .06 * max(math.exp(-((t - x) * Lh / .03) ** 2) for x in nodes)
    cu.materials.append(sm); add("stem", cu); side0 = None
    for t, s in [(min(1, x + rnd.uniform(-.006, .006) + (.05 / Lh if s > 0 else 0)), s) for x in nodes for s in (-1, 1)] + [(1, 0)]:
        p, d = at(t); w = min(1, max(0, (t - first) / (1 - first))); ref = Vector((1, 0, 0)) if side0 is None else side0; side = (ref - d * ref.dot(d)).normalized(); side0 = side; side = Matrix.Rotation(roll + rnd.uniform(-.2, .2), 3, d) @ side; face = side.cross(d).normalized()
        if face.dot(UP) < -.12: face = -face
        ang = (1.02 - .42 * w + rnd.uniform(-.13, .13)) if s else rnd.uniform(-.1, .1); y = (d * math.cos(ang) + side * (s or 1) * math.sin(ang) + face * rnd.uniform(-.02, .34)).normalized()
        z = face * rnd.uniform(.45, 1) + d * rnd.uniform(.15, .95) - side * s * rnd.uniform(.0, .55); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
        k = size * ((.72 + .24 * math.sin(math.pi * (.10 + .75 * w))) if s else .60) * rnd.uniform(.80, 1.14); fresh = si in (1, 5) and w > .8 and rnd.random() < .35; o = add("leaf", leaf_data(fresh)); pos = p + side * s * .03
        o.matrix_local = Matrix(((x.x, y.x, z.x, pos.x), (x.y, y.y, z.y, pos.y), (x.z, y.z, z.z, pos.z), (0, 0, 0, 1))) @ Matrix.Scale(k, 4)
# сухие чешуи у основания, как на фото
hm = plain("husk", "#5e4030", .85, .6, 14, .45)
for x, y, hh, a in ((.06, -.16, .72, .1), (.56, -.02, .85, 1.2), (-.50, -.12, .62, 2.6), (.20, .28, .6, 4)):
    vs, fs, uv = [], [], []
    for j in range(15):
        t = j / 14; w = .085 * (1 - t ** 2.2) + .004
        for i in range(7): q = (i / 6 - .5) * 2.4; vs.append((x + w * math.sin(q + a) + .02 * math.sin(t * 6), y - w * math.cos(q + a), TOP - .03 + t * hh))
    fs = [(j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7) for j in range(14) for i in range(6)]; add("husk", mesh("husk", vs, fs), mat=hm)

# ---------- Комната: тёмный стол, светлая стена не в фокусе, свет от окна ----------
def box(name, loc, size, mat, bev=.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(mat)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 6
    return o
box("table", (0, -1.2, -.15), (14, 9.6, .3), plain("table", "#2b2624", .34, .12, 40, .25), .03)
cloth = plain("sofa", "#d9cdc0", .95, .5, 60, .06); box("sofa_back", (0, 8.6, .4), (22, 1.2, 5.2), cloth, .3); box("sofa_seat", (0, 6.9, -1.9), (22, 3.4, 1.7), cloth, .3); box("wall", (0, 11, 6), (40, .2, 26), plain("wall", "#dcdce2", .9)); box("floor", (0, 3, -4), (40, 30, .2), plain("floor", "#8a7460", .6))
def area(loc, size, power, color, target=(0, 0, 2.2)):
    l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color; o = bpy.data.objects.new("a", l); col.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area((-5.4, -3.4, 5.4), (3.6, 4.6), 900, (1, .97, .93)); area((4.8, -4.2, 4.2), (2.6, 4), 420, (.88, .94, 1)); area((0, 5.4, 8), (12, 3), 800, (1, .98, .95), (0, 9, 2)); area((2.5, 4.6, 5.6), (3, 1.6), 260, (1, .96, .88))
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; N, L = wd.node_tree.nodes, wd.node_tree.links; bg = N["Background"]
exr = os.path.join(bpy.utils.resource_path("LOCAL"), "datafiles", "studiolights", "world", "interior.exr")
if os.path.exists(exr): e = N.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(exr); hv = N.new("ShaderNodeHueSaturation"); hv.inputs["Saturation"].default_value = .3; L.new(e.outputs[0], hv.inputs["Color"]); L.new(hv.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .55
else: print("NO EXR", exr); bg.inputs[0].default_value = (.8, .85, .9, 1); bg.inputs[1].default_value = .4

cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); col.objects.link(co); sc.camera = co; cam.lens = 70; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; aim = Vector((0, 0, 2.42)); pitch = math.radians(7); R = 12.5
co.location = aim + Vector((0, -math.cos(pitch), math.sin(pitch))) * R; co.rotation_euler = (aim - co.location).to_track_quat("-Z", "Y").to_euler(); cam.dof.use_dof = True; cam.dof.focus_distance = R - .3; cam.dof.aperture_fstop = .55
r = sc.render; r.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.refresh_devices()
for d in p.devices: d.use = d.type == "OPTIX"
cy = sc.cycles; cy.device = "GPU"; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .015; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_use_gpu = True; cy.max_bounces = 8; cy.sample_clamp_indirect = 6
r.use_persistent_data = True; r.resolution_x = WIDTH; r.resolution_y = round(WIDTH * 1.12); r.image_settings.file_format = "WEBP"; r.image_settings.color_mode = "RGB"; r.image_settings.quality = 82
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .35
os.makedirs(OUT, exist_ok=True); t0 = time.time()
for f in range(FIRST, LAST + 1):
    spin.rotation_euler = (0, 0, math.tau * f / FRAMES); r.filepath = os.path.join(OUT, f"{f:02d}.webp"); bpy.ops.render.render(write_still=True)
print("DONE", LAST - FIRST + 1, "frames", round(time.time() - t0, 1), "s")
