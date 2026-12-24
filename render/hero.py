# Первый экран: передний слой мха из кадра ролика и растения, притенённые у основания.
# blender -b --factory-startup -P render/hero.py -- КАДР.png ПАПКА_С_ПНГ ПАПКА_САЙТА [ПРОБА.png]
import bpy, sys, os, numpy as np
A = [os.path.abspath(p) for p in sys.argv[sys.argv.index("--") + 1:]]; FR, SRC, OUT = A[:3]
def load(p):
    i = bpy.data.images.load(p); w, h = i.size; b = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(b); return b.reshape(h, w, 4)[::-1].copy()
def save(a, p, q=84):
    o = bpy.data.images.new("o", a.shape[1], a.shape[0], alpha=True); o.pixels.foreach_set(np.clip(a, 0, 1)[::-1].astype(np.float32).ravel()); s = bpy.context.scene; I = s.render.image_settings
    I.file_format = "WEBP" if p.endswith("webp") else "PNG"; I.color_mode = "RGBA"; I.quality = q; s.view_settings.view_transform = "Standard"; o.save_render(p, scene=s)
def blur(a, n):
    for ax in (0, 1):
        p = np.concatenate([np.repeat(np.take(a, [0], ax), n + 1, ax), a, np.repeat(np.take(a, [-1], ax), n, ax)], ax); c = np.cumsum(p, ax, dtype=np.float64); m = a.shape[ax]
        a = ((np.take(c, np.arange(2 * n + 1, 2 * n + 1 + m), ax) - np.take(c, np.arange(m), ax)) / (2 * n + 1)).astype(np.float32)
    return a
f = load(FR); H, W = f.shape[:2]; L = f[..., :3].max(-1); Y, X = np.mgrid[0:H, 0:W]
raw = np.clip((L - .035) / .07, 0, 1); near = np.clip((blur((L > .07).astype(np.float32), 5) - .22) * 3.2, 0, 1); a = np.maximum(raw, near)
# внутри моховой подушки просветов нет: всё, что ниже её верхнего края, непрозрачно
start = np.where(X < 320, 850, np.where(X < 700, 690, np.where(X < 1240, 835, np.where(X < 1560, 740, 5000))))
a = np.maximum(a, np.maximum.accumulate(np.where(Y > start, near, 0), 0))
ball = np.hypot(X - 970, Y - 785); glass = (ball < 268) & (Y < 835); a = np.where(glass, np.clip(L * 2.2, 0, 1), a)
a[H - 3:] = 1; TOP = 300; fg = f.copy(); fg[..., 3] = a; save(fg[TOP:], os.path.join(OUT, "moss.webp"), 82)
# имя: файл, корень в картинке, корень в кадре, пикселей кадра на пиксель картинки, яркость, высота тени у основания
P = {"monstera": ("m1.png", 650, 1028, 396, 812, .51, .80, 290), "monstera-2": ("m2.png", 500, 791, 70, 900, .46, .48, 260), "zamioculcas": ("zz.png", 550, 934, 1352, 868, .45, .90, 400), "dioscorea": ("di.png", 0, 1386, 1400, 960, 100 / 195.2, 1.15, 0)}
comp = f.copy(); comp[..., 3] = 1
def over(c, s, x, y, k):
    h, w = int(s.shape[0] * k), int(s.shape[1] * k); s = s.copy(); s[..., :3] *= s[..., 3:]; b = max(0, int(.5 / k - .5)); s = blur(s, b) if b else s; yy, xx = np.mgrid[0:h, 0:w]; s = s[(yy / k).astype(int), (xx / k).astype(int)]
    x, y = int(x), int(y); y0, x0, y1, x1 = max(y, 0), max(x, 0), min(y + h, H), min(x + w, W); s = s[y0 - y:y1 - y, x0 - x:x1 - x]; c[y0:y1, x0:x1, :3] = c[y0:y1, x0:x1, :3] * (1 - s[..., 3:]) + s[..., :3]
for n, (src, rx, ry, fx, fy, k, br, sh) in P.items():
    if not os.path.exists(os.path.join(SRC, src)): continue
    s = load(os.path.join(SRC, src)); yy = np.arange(s.shape[0])[:, None, None]
    if sh: t = np.clip((ry - yy) / sh, 0, 1); s[..., :3] *= br * (.16 + .84 * t * t * (3 - 2 * t)); s[ry + 6:, :, 3] *= (np.abs(np.arange(s.shape[1]) - rx) > 130)
    else: s[..., :3] *= br
    save(s, os.path.join(OUT, n + ".webp")); w, h = s.shape[1] * k, s.shape[0] * k; x, y = fx - rx * k, fy - ry * k
    print(f"CSS {n} left:{x / W * 100:.2f}%;top:{y / H * 100:.2f}%;width:{w / W * 100:.2f}%;transform-origin:{rx / s.shape[1] * 100:.0f}% {ry / s.shape[0] * 100:.0f}% size {s.shape[1]}x{s.shape[0]}")
    if n != "dioscorea": over(comp, s, x, y, k)
    else: last = (s, x, y, k)
over(comp, fg, 0, 0, 1)
if "last" in globals(): over(comp, *last)
if len(A) > 3: c = comp.copy(); c[..., :3] = np.clip(c[..., :3] * 1.3, 0, 1); save(c, A[3])
