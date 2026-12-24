# Растения первого экрана: монстера, замиокулькас, диоскорея. Форма, жилки и глянец листа построены кодом, без фото.
# blender -b --factory-startup -P render/flora.py -- monstera|zamioculcas|dioscorea|leaf ФАЙЛ.png ШИРИНА ВЫСОТА СЭМПЛОВ ЗЕРНО
import bpy, sys, math, os, random
import numpy as np
from mathutils import Vector, Matrix
from mathutils.geometry import interpolate_bezier
from bpy_extras.object_utils import world_to_camera_view
kind, out, RW, RH, SPP, SEED = (lambda a: (a[0], os.path.abspath(a[1]), *map(int, a[2:6])))(sys.argv[sys.argv.index("--") + 1:])
rnd = random.Random(SEED); npr = np.random.default_rng(SEED); F = np.float32
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def add(name, data, m=None):
    o = bpy.data.objects.new(name, data); col.objects.link(o)
    if m: data.materials.append(m)
    return o

# ---------- Рисунок листа ----------
N = 1536  # лист в квадрате: черешок в (0,0), кончик около (0,1), u -.75…+.75, v -.4…+1.1
gu, gv = (a.astype(F) for a in np.meshgrid(np.linspace(-.75, .75, N), np.linspace(-.4, 1.1, N))); au = np.abs(gu); side = (gu > 0).astype(int)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def blur(a, n):
    for ax in (0, 1):
        p = np.concatenate([np.repeat(np.take(a, [0], ax), n + 1, ax), a, np.repeat(np.take(a, [-1], ax), n, ax)], ax); c = np.cumsum(p, ax, dtype=np.float64); m = a.shape[ax]
        a = ((np.take(c, np.arange(2 * n + 1, 2 * n + 1 + m), ax) - np.take(c, np.arange(m), ax)) / (2 * n + 1)).astype(F)
    return a
def noise(g):
    z = npr.random((g + 2, g + 2)).astype(F); y = np.linspace(0, g, N, dtype=F); i = y.astype(int); f = y - i; f = f * f * (3 - 2 * f); a, b = f[:, None], f[None]
    return (z[i][:, i] * (1 - a) + z[i + 1][:, i] * a) * (1 - b) + (z[i][:, i + 1] * (1 - a) + z[i + 1][:, i + 1] * a) * b
fbm = lambda g: noise(g) * .5 + noise(g * 2) * .3 + noise(g * 4) * .2
def cells(n, stretch):  # мозаика: номер ближайшей точки и близость к границе клеток
    M = 512; p = npr.random((n, 2)).astype(F) * 1.5 - np.array([.75, .4], F); k = N // M; U, V = gu[::k, ::k], gv[::k, ::k]; w = (fbm(14)[::k, ::k] - .5) * .09; d1 = np.full((M, M), 9, F); d2 = d1.copy(); idx = np.zeros((M, M), int)
    for i, (x, y) in enumerate(p):
        d = np.hypot((U - x + w) * stretch, V - y + w * .7); c = d < d1; d2 = np.where(c, d1, np.minimum(d2, d)); idx = np.where(c, i, idx); d1 = np.where(c, d, d1)
    up = lambda a: np.repeat(np.repeat(a, k, 0), k, 1); return up(idx), blur(up(d2 - d1), 2)
def outline(pts):  # правая половина контура, плавно
    P = [Vector((x, y, 0)) for x, y in pts]; r = []
    for i in range(len(P) - 1):
        a = (P[i + 1] - P[max(i - 1, 0)]) * .5; b = (P[min(i + 2, len(P) - 1)] - P[i]) * .5; r += interpolate_bezier(P[i], P[i] + a / 3, P[i + 1] - b / 3, P[i + 1], 14)[(1 if i else 0):]
    return [(q.x, q.y) for q in r]
def inside(poly, X, Y):
    r = np.zeros(X.shape, bool); P = np.array(poly, float)
    for (x1, y1), (x2, y2) in zip(P, np.roll(P, -1, 0)):
        if y1 != y2: r ^= ((y1 > Y) != (y2 > Y)) & (X < (x2 - x1) * (Y - y1) / (y2 - y1) + x1)
    return r.astype(F)
line = lambda d, w: np.exp(-(d / w) ** 2)
mix = lambda a, b, w: a * (1 - w[..., None]) + b * w[..., None]
rgb = lambda *v: np.array(v, F)
def image(name, c, a=None, data=False):
    im = bpy.data.images.new(name, N, N, alpha=True); im.colorspace_settings.name = "Non-Color" if data else "sRGB"; im.alpha_mode = "CHANNEL_PACKED"; q = np.ones((N, N, 4), F); q[..., :3] = np.clip(c if c.ndim == 3 else c[..., None], 0, 1)
    if a is not None: q[..., 3] = a
    im.pixels.foreach_set(q[::-1].ravel()); im.pack(); return im

def monstera_tex(i):
    hw = [(0, .015), (.018, -.05), (.07, -.15), (.18, -.235), (.33, -.235), (.47, -.14), (.57, .02), (.61, .20), (.585, .39), (.50, .58), (.37, .75), (.21, .89), (.08, .98), (0, 1.045)]
    a = np.maximum(inside(outline(hw) + [(-1, 1.045), (-1, .015)], gu, gv) * (gu >= 0), inside(outline(hw) + [(-1, 1.045), (-1, .015)], -gu, gv) * (gu < 0))
    s = (gv + .30 * au - .50 * au ** 2) / (1 + 1.45 * au) + (fbm(5) - .5) * .012; veins = [.0, .15, .31, .47, .63, .78]; vein = np.zeros_like(a); quilt = np.zeros_like(a); cut = np.zeros_like(a); wv = 1 + 1.45 * au
    for sd in (0, 1):
        half = side == sd; vs = [v + rnd.uniform(-.012, .012) + sd * .02 for v in veins]
        for v in vs: vein = np.maximum(vein, half * line((s - v) * wv, .0052 * (1.25 - au)) * sm(0, .012, au))
        near = np.min([np.abs(s - v) for v in vs], 0); quilt += half * sm(0, .055, near)
        for j in range(len(vs) - 1):
            m = (vs[j] + vs[j + 1]) / 2 + rnd.uniform(-.008, .008); u0 = rnd.uniform(.13, .22) + (.10 if j == 0 else 0); t = np.clip(au - u0, 0, 1)
            if j == 4 and rnd.random() < .4: u0 = 9
            w = (.046 * np.sqrt(np.clip(t / .05, 0, 1)) + .10 * t + .45 * t ** 2) * rnd.uniform(.85, 1.15); cut = np.maximum(cut, half * (au > u0) * sm(-.0015, .0015, w * .5 - np.abs(s - m) * wv))
            if 0 < j < 5 and rnd.random() < .7:  # дырочки у средней жилки
                c = rnd.uniform(.075, .10); q = ((au - c) / .032) ** 2 + ((s - m) * wv / .020) ** 2; cut = np.maximum(cut, half * sm(1.12, .9, q))
    a = np.clip((blur(a * (1 - cut), 1) - .3) * 2.2, 0, 1); mid = line(gu, .0105 * (1.15 - .75 * np.clip(gv, 0, 1))) * (gv > -.02); fine = np.abs(fbm(46) - .5) * 2; fine = 1 - sm(0, .14, fine)
    n = fbm(5); G = mix(np.broadcast_to(rgb(.085, .215, .045), (N, N, 3)), rgb(.165, .345, .070), sm(.3, .75, n)); G = mix(G, rgb(.22, .42, .10), .55 * line(1 - quilt, .5) * (1 - quilt)); G = mix(G, rgb(.055, .15, .04), .35 * sm(.55, .8, fbm(9)))
    rim = 1 - sm(.55, .98, blur(a, 7)); G = mix(G, rgb(.36, .50, .14), .55 * rim); G = mix(G, rgb(.26, .44, .13), .10 * fine); G = mix(G, rgb(.50, .64, .27), np.clip(vein * .72, 0, 1)); G = mix(G, rgb(.60, .71, .34), np.clip(mid * .9, 0, 1))
    H = .5 + .24 * blur(quilt, 10) - .16 * vein - .22 * mid + .02 * fine + .06 * (n - .5); return image("top", G, a), image("under", mix(G * .75 + rgb(.12, .15, .06), rgb(.58, .68, .36), np.clip(vein + mid, 0, 1) * .8)), image("bump", H, None, True)

def dioscorea_tex(i):
    P = [(0, .02), (.02, -.06), (.075, -.17), (.17, -.245), (.29, -.25), (.41, -.17), (.49, -.02), (.51, .16), (.465, .35), (.375, .53), (.25, .70), (.13, .84), (.05, .95), (0, 1.08)]; o = np.array(outline(P)); a = np.maximum(inside(list(map(tuple, o)) + [(-1, 1.08), (-1, .02)], gu, gv) * (gu >= 0), inside(list(map(tuple, o)) + [(-1, 1.08), (-1, .02)], -gu, gv) * (gu < 0))
    k = o[np.argmax(o[:, 0]):]; hw = np.interp(gv, k[:, 1], k[:, 0], .51, 0) * (1 - np.exp(-np.clip(gv, 0, 2) / .13)); vein = np.zeros_like(a); r = np.hypot(gu, gv); ang = np.arctan2(au, gv); dist = np.full_like(a, 1.)
    for q in (.36, .70): d = np.abs(au - q * hw) * (.75 + .25 * sm(0, .5, gv)); d = np.where(gv > 0, d, 1); dist = np.minimum(dist, d)
    for A, B in ((1.42, -.75), (1.95, -.7), (2.50, -.5)): dist = np.minimum(dist, np.abs(ang - A - B * r) * np.maximum(r, .004) + sm(.32, .5, r) * .05)
    dist = np.where(np.minimum(au, dist) == au, au, dist); vein = line(dist, .0050); mid = line(gu, .0085 * (1.15 - .7 * np.clip(gv, 0, 1))) * (gv > -.02)
    lad = np.abs(((gv * 24 - au * 11 + (fbm(5) - .5) * 1.8) % 1) - .5) * 2; lad = sm(.84, 1, lad) * sm(.004, .03, dist); quilt = sm(0, .05, dist)
    ix, bd = cells(620, .70); pick = npr.random(620); tone = pick[ix]; n = fbm(6); G = mix(np.broadcast_to(rgb(.085, .165, .065), (N, N, 3)), rgb(.15, .245, .095), n)
    soft = sm(.001, .016, bd); G = mix(G, rgb(.115, .035, .040), .86 * blur((tone < .30).astype(F) * soft, 4)); G = mix(G, rgb(.075, .105, .045), .7 * blur(((tone > .33) & (tone < .47)).astype(F) * soft, 4)); G = mix(G, rgb(.30, .37, .22), .45 * blur((tone > .90).astype(F) * soft, 4))
    G = mix(G, rgb(.50, .60, .42), .62 * line(gu, .034 * (1.2 - np.clip(gv, 0, 1))) * (gv > 0) * (.6 + .5 * n)); G = mix(G, rgb(.47, .57, .35), np.clip(vein * .62, 0, 1)); G = mix(G, rgb(.24, .33, .16), lad * .22); G = mix(G, rgb(.62, .68, .47), mid * .85)
    U = mix(np.broadcast_to(rgb(.32, .055, .17), (N, N, 3)), rgb(.45, .10, .25), n); U = mix(U, rgb(.62, .30, .40), np.clip(vein + mid + lad * .4, 0, 1) * .7); a = np.clip((blur(a, 1) - .3) * 2.2, 0, 1)
    return image("top", G, a), image("under", U), image("bump", .5 + .22 * blur(quilt, 8) - .17 * vein - .20 * mid - .06 * lad + .05 * (n - .5), None, True)

def leaflet_tex(i):  # замиокулькас: ширина листочка задана сеткой, здесь только рисунок; u -.75…+.75 занимает всю ширину
    q = au / .75; n = fbm(4); s = gv * 15 - q * 3.4 + (fbm(6) - .5) * .8; near = np.abs((s % 1) - .5) * 2; vein = sm(.90, 1, near) * (1 - .6 * q); G = mix(np.broadcast_to(rgb(.055, .185, .045), (N, N, 3)), rgb(.125, .315, .075), sm(.25, .8, n)); G = mix(G, rgb(.20, .40, .13), vein * .38)
    G = mix(G, rgb(.24, .42, .13), .5 * sm(.90, 1, q)); mid = line(gu, .035); G = mix(G, rgb(.38, .54, .22), mid * .75)
    return image("top", G, np.ones((N, N), F)), image("under", G * .7 + rgb(.14, .19, .08)), image("bump", .5 - .10 * vein - .25 * line(gu, .05) + .08 * (n - .5), None, True)

GLOSS = dict(monstera=(.34, .30, .55), dioscorea=(.46, .10, .5), zamioculcas=(.33, .28, .5), leaf=(.34, .30, .55))[kind]
def leaf_mat(tex):
    m = bpy.data.materials.new("leaf"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    def w(t, **k):
        x = n.new("ShaderNode" + t)
        for q, v in k.items(): x.inputs[q.replace("_", " ")].default_value = v
        return x
    ti, un, bi = (w("TexImage") for _ in "123"); ti.image, un.image, bi.image = tex
    for x in (ti, un, bi): x.interpolation = "Cubic"
    at = w("Attribute"); at.attribute_type = "OBJECT"; at.attribute_name = "age"; sp = w("SeparateXYZ"); l.new(at.outputs["Vector"], sp.inputs[0]); hs = w("HueSaturation"); l.new(ti.outputs[0], hs.inputs["Color"]); l.new(sp.outputs[0], hs.inputs["Hue"]); l.new(sp.outputs[1], hs.inputs["Saturation"]); l.new(sp.outputs[2], hs.inputs["Value"])
    bu = w("Bump", Strength=.75, Distance=.035); l.new(bi.outputs[0], bu.inputs["Height"]); tc = w("TexCoord"); no = w("TexNoise", Scale=9.0, Detail=6.0); l.new(tc.outputs["Object"], no.inputs["Vector"]); mr = w("MapRange", To_Min=GLOSS[0] - .07, To_Max=GLOSS[0] + .13); l.new(no.outputs[0], mr.inputs["Value"])
    A = w("BsdfPrincipled", Coat_Weight=GLOSS[1], Coat_Roughness=.16, Specular_IOR_Level=GLOSS[2]); l.new(hs.outputs[0], A.inputs["Base Color"]); l.new(mr.outputs[0], A.inputs["Roughness"]); C = w("BsdfPrincipled", Roughness=.55); l.new(un.outputs[0], C.inputs["Base Color"])
    for s in (A, C): l.new(bu.outputs[0], s.inputs["Normal"])
    g = w("NewGeometry"); mx = w("MixShader"); l.new(g.outputs["Backfacing"], mx.inputs[0]); l.new(A.outputs[0], mx.inputs[1]); l.new(C.outputs[0], mx.inputs[2]); tr = w("BsdfTranslucent"); br = w("HueSaturation", Hue=.485, Saturation=1.15, Value=2.6); l.new(hs.outputs[0], br.inputs["Color"]); l.new(br.outputs[0], tr.inputs["Color"])
    m2 = w("MixShader"); m2.inputs[0].default_value = .26 if kind != "zamioculcas" else .10; l.new(mx.outputs[0], m2.inputs[1]); l.new(tr.outputs[0], m2.inputs[2]); tp = w("BsdfTransparent"); m3 = w("MixShader"); l.new(ti.outputs[1], m3.inputs[0]); l.new(tp.outputs[0], m3.inputs[1]); l.new(m2.outputs[0], m3.inputs[2]); l.new(m3.outputs[0], w("OutputMaterial").inputs[0]); return m
MATS = [leaf_mat(f(i)) for f, c in (dict(monstera=(monstera_tex, 3), dioscorea=(dioscorea_tex, 3), zamioculcas=(leaflet_tex, 1), leaf=(monstera_tex, 1))[kind],) for i in range(c)]
if kind == "leaf": MATS += [leaf_mat(dioscorea_tex(0))]

# ---------- Геометрия ----------
def grid(n1, n2, fn, m):
    vs, uv = [], []
    for j in range(n2 + 1):
        for i in range(n1 + 1): vs.append(fn(i / n1 * 1.5 - .75, j / n2 * 1.5 - .4)); uv.append((i / n1, 1 - j / n2))
    fs = [(j * (n1 + 1) + i, j * (n1 + 1) + i + 1, (j + 1) * (n1 + 1) + i + 1, (j + 1) * (n1 + 1) + i) for j in range(n2) for i in range(n1)]
    me = bpy.data.meshes.new("leaf"); me.from_pydata(vs, [], fs); l = me.uv_layers.new(name="UV"); l.data.foreach_set("uv", [c for p in me.polygons for i in p.vertices for c in uv[i]]); me.polygons.foreach_set("use_smooth", [True] * len(fs)); me.materials.append(m); return me
def broad():  # широкий лист: сложен вдоль жилки, кончик и доли свисают, край волнистый
    droop, fold, tw, side_d = rnd.uniform(.25, .75), rnd.uniform(.10, .34), rnd.uniform(-.35, .35), rnd.uniform(.25, .6); f = [rnd.uniform(0, 6) for _ in range(5)]; amp = .040 if kind != "dioscorea" else .026
    def fn(u, v):
        a = abs(u); z = fold * a - side_d * a * a - droop * v * abs(v) * .5 + amp * a * 1.7 * math.sin(v * 13 + f[0] + (2 if u > 0 else 0)) + .02 * math.sin(v * 5 + f[1]); q = tw * v; y = v * (1 - .14 * droop * max(0, v)); return (u * (1 - .10 * a) * math.cos(q) - z * math.sin(q), y, u * math.sin(q) + z * math.cos(q))
    return grid(72, 72, fn, rnd.choice(MATS))
def leaflet():
    fold, arch = rnd.uniform(.10, .24), rnd.uniform(.05, .22); wd = rnd.uniform(.20, .245)
    def fn(u, v):
        t = min(max((v + .4) / 1.5, 0), 1); w = wd * math.sin(math.pi * t ** .86) ** .72 * (1 - .22 * t); x = u / .75 * w; return (x, t, abs(x) * fold * 2 - arch * t * t + .008 * math.sin(t * 11) * u)
    return grid(14, 26, fn, MATS[0])
def leaf(p, tip, face, k, me=None, age=0.):
    y = tip.normalized(); z = (face - y * face.dot(y)).normalized(); x = y.cross(z); o = add("leaf", me or broad()); o.matrix_world = Matrix(((x.x, y.x, z.x, p.x), (x.y, y.y, z.y, p.y), (x.z, y.z, z.z, p.z), (0, 0, 0, 1))) @ Matrix.Scale(k, 4)
    o["age"] = (.5 - .025 * age + rnd.uniform(-.006, .006), .88 + .05 * age, rnd.uniform(.85, 1.12) * (1 + .75 * age)); return o
def stalk(c1, c2, rough=.42):
    m = bpy.data.materials.new("stalk"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"]; p.inputs["Roughness"].default_value = rough; t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 11; t.inputs["Detail"].default_value = 10; r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position, e[1].position = .38, .64; e[0].color, e[1].color = (*c1, 1), (*c2, 1); b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .25; l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs["Base Color"]); l.new(t.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"]); return m
def path(pts, res=14):
    P = [Vector(p) for p in pts]; T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]) * .5 for i in range(len(P))]; c = []
    for i in range(len(P) - 1): c += interpolate_bezier(P[i], P[i] + T[i] / 3 * 1.2, P[i + 1] - T[i + 1] / 3 * 1.2, P[i + 1], res)[(1 if i else 0):]
    return c
def tube(pts, rad, m, res=14):
    c = path(pts, res); cu = bpy.data.curves.new("t", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 1; cu.bevel_resolution = 7; s = cu.splines.new("POLY"); s.points.add(len(c) - 1)
    for i, q in enumerate(c): s.points[i].co = (*q, 1); s.points[i].radius = rad(i / (len(c) - 1))
    add("t", cu, m); return c

if kind == "leaf":
    leaf(Vector((-.75, 0, 1.6)), Vector((0, 0, -1)), Vector((.1, -1, .2)), 1.5); m = MATS.pop(); MATS[:] = [m]; leaf(Vector((.95, 0, 1.6)), Vector((0, 0, -1)), Vector((-.1, -1, .2)), 1.5); aim, size = Vector((.1, 0, 1)), 2.6
elif kind == "monstera":
    pet = stalk((.075, .15, .03), (.14, .25, .055)); spots = [(-1.8, 1.5, .95), (-1.15, 2.6, 1.15), (.05, 3.3, 1.22), (1.2, 2.75, 1.12), (1.9, 1.65, 1.0), (-.45, 1.9, 1.05), (.75, 1.65, .98), (-1.25, .85, .78), (1.3, .75, .76), (.1, .95, .8), (-.6, 3.0, .62)]
    for i, (x, z, k) in enumerate(spots):
        young = i == 10; x += rnd.uniform(-.18, .18); z += rnd.uniform(-.15, .15); y = -.9 + .32 * z + rnd.uniform(-.3, .3) + (.5 if young else 0); b = Vector((x * .12 + rnd.uniform(-.07, .07), rnd.uniform(-.1, .2), -.15)); e = Vector((x, y, z))
        tube([b, b.lerp(e, .45) + Vector((-x * .16, .2, .30 + .12 * z)), e + Vector((-x * .07, .16, .09)), e + Vector((0, .01, 0))], lambda t: .046 - .024 * t + .012 * max(0, (t - .93) / .07), pet)
        leaf(e, Vector((x * .40 + rnd.uniform(-.28, .28), -.45, -.9 + rnd.uniform(-.1, .4))), Vector((x * .22 + rnd.uniform(-.28, .28), -1, .5 + rnd.uniform(-.2, .3))), k * rnd.uniform(.94, 1.08), age=1. if young else rnd.choice((0, 0, .12, .3)))
    aim, size = Vector((0, 0, 1.72)), 5.8
elif kind == "zamioculcas":
    pet = stalk((.055, .12, .035), (.13, .21, .07), .36); LL = [leaflet() for _ in range(10)]
    for i, (dx, dy, h) in enumerate([(-.62, .1, 2.7), (-.34, .35, 3.15), (-.10, .2, 3.45), (.22, .45, 3.3), (.50, .15, 2.95), (.80, .1, 2.35), (-.85, -.2, 2.0), (.12, -.45, 2.5), (-.30, -.55, 1.95), (.50, -.5, 1.9)]):
        young = i == 7; L = h * rnd.uniform(.95, 1.05); b = Vector((dx * .42, dy * .5, -.2)); lean = Vector((dx * 1.35, dy * .9 - .15, 0)); pts = [b, b + Vector((dx * .10, 0, L * .3)), b + lean * .42 + Vector((0, 0, L * .68)), b + lean * 1.0 + Vector((0, 0, L))]
        c = tube(pts, lambda t: .082 * (1 - t) ** 1.7 + .020 + .030 * math.exp(-((t - .04) / .07) ** 2), pet, 22); n = int(L * 3.7)
        front = Vector((rnd.uniform(-.35, .35), -1, .25))
        for j in range(n * 2 + 1):
            t = min(.24 + .76 * (j / (n * 2)), 1); q = t * (len(c) - 1); a = int(min(q, len(c) - 2)); p = c[a].lerp(c[a + 1], q - a); d = (c[a + 1] - c[a]).normalized(); s = d.cross(front).normalized() * (1 if j % 2 else -1); last = j == n * 2
            u = (t - .24) / .76; k = (.60 + .42 * math.sin(math.pi * min(1, u * .85 + .14))) * (.92 if u < .85 else .92 - 1.6 * (u - .85)) * rnd.uniform(.92, 1.07)
            tip = d if last else Vector([rnd.uniform(-.14, .14) for _ in "xyz"]) + s * (1 - .35 * u) + d * (.50 + .55 * u) + front * rnd.uniform(-.05, .28); up = d.cross(s) * (1 if j % 2 else -1); up = up if up.dot(front) > 0 else -up
            leaf(p, tip, up + d * .35 + Vector((0, 0, .25)) + Vector([rnd.uniform(-.30, .30) for _ in "xyz"]), k * .82, rnd.choice(LL), age=.9 if young else .55 * max(0, u - .75) * 4 * .5)
    aim, size = Vector((0, 0, 1.75)), 4.9
else:
    pet = stalk((.13, .085, .05), (.16, .24, .065))
    # лиана обвивает корягу из ролика: точки в пикселях кадра 1914x1082, 100 px = 1 единица
    W = lambda X, Y: Vector(((X - 1400) / 100, 0, (960 - Y) / 100)); wood = [W(1535, 900), W(1585, 760), W(1645, 655), W(1700, 575), W(1790, 495), W(1914, 432), W(2010, 400)]
    hold = bpy.data.materials.new("hold"); hold.use_nodes = True; hn = hold.node_tree; hn.nodes.clear(); hn.links.new(hn.nodes.new("ShaderNodeHoldout").outputs[0], hn.nodes.new("ShaderNodeOutputMaterial").inputs[0]); axis = tube(wood, lambda t: .40 + .04 * t, hold, 24)
    for turns, ph, rad, cnt in ((2.6, .6, .50, 26), (1.7, 2.6, .53, 17)):
        q = []
        for i in range(0, len(axis), 5):
            t = i / (len(axis) - 1); d = (axis[min(i + 1, len(axis) - 1)] - axis[max(i - 1, 0)]).normalized(); a = ph + turns * 2 * math.pi * t; q.append(axis[i] + Vector((-d.z, 0, d.x)) * math.cos(a) * rad + Vector((0, -1, 0)) * math.sin(a) * rad)
        c = tube(q, lambda t: .050 - .025 * t, pet, 10)
        for i in range(cnt):
            p = c[int((i + .6 + rnd.uniform(-.25, .25)) / (cnt + .4) * (len(c) - 1))]
            if p.y > .2: continue
            s = 1 if i % 2 else -1; k = rnd.uniform(.80, 1.22) * (1 - .3 * i / cnt); e = p + Vector((s * rnd.uniform(.18, .55), rnd.uniform(-.6, -.2), rnd.uniform(.05, .42))); tube([p, p.lerp(e, .5) + Vector((0, -.05, .14)), e], lambda t: .015 - .004 * t, pet)
            leaf(e, Vector((s * rnd.uniform(.05, .6), rnd.uniform(-.45, .05), -1)), Vector((s * rnd.uniform(-.1, .7), 1 if i % 7 == 4 else -1, rnd.uniform(.1, .7))), k, age=rnd.choice((0, 0, 0, .35)))
    aim, size = Vector((3.1, 0, 3.55)), 7.1

# ---------- Свет как в ролике: мягкий сверху и сбоку, контровой сзади, снизу темно ----------
def area(loc, sz, power, color):
    l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = sz; l.energy = power; l.color = color; o = add("a", l); o.location = loc; o.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
O = Vector((aim.x, 0, aim.z - 1.7)); area(O + Vector((-3.4, -3.6, 7.2)), (2.6, 2.6), 620, (1, .97, .88)); area(O + Vector((4.2, 3.2, 5.6)), (2.6, 3), 430 if kind == "zamioculcas" else 700, (1, .95, .80)); area(O + Vector((-4.6, 3.2, 4.5)), (2, 4), 380, (.92, 1, .88)); area(O + Vector((3.5, -5, 2.5)), (4, 4), 60, (.85, .93, 1))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.55, .7, .6, 1); bg.inputs[1].default_value = .06
cam = bpy.data.cameras.new("c"); co = add("c", cam); sc.camera = co; cam.lens = 70; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; R = size * 70 / 36; co.location = aim + Vector((0, -math.cos(.10), math.sin(.10))) * R; co.rotation_euler = (aim - co.location).to_track_quat("-Z", "Y").to_euler()
if kind == "dioscorea": cam.type = "ORTHO"; cam.ortho_scale = size; co.location = aim + Vector((0, -20, 0)); co.rotation_euler = (math.pi / 2, 0, 0)
r = sc.render; r.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.refresh_devices()
for d in p.devices: d.use = d.type == "OPTIX"
cy = sc.cycles; cy.device = "GPU"; cy.samples = SPP; cy.use_denoising = True; cy.transparent_max_bounces = 32; cy.max_bounces = 7; r.film_transparent = True; r.resolution_x, r.resolution_y = RW, RH; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .35
bpy.context.view_layer.update(); q, q2 = (world_to_camera_view(sc, co, Vector((0, 0, z))) for z in (0, 1)); print("ROOT", round(q.x * RW), round((1 - q.y) * RH), "UNIT", round((q2.y - q.y) * RH, 1)); r.filepath = out; bpy.ops.render.render(write_still=True); print("DONE", kind)
