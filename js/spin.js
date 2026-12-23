// Растение, которое можно покрутить: 60 кадров 3D-модели по кругу (render/raven.py).
{
const N = 60, S = window.SHOP, root = document.querySelector("#turn"), stage = document.querySelector("#stage"), poster = stage.querySelector("img");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.width = 1000; cv.height = 1120; cv.tabIndex = 0;
cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Чёрный замиокулькас Равен. Вращайте мышью, пальцем или стрелками на клавиатуре");
// Сначала каждый восьмой ракурс, потом промежуточные: крутить можно почти сразу
const order = [...new Set([0, ...[8, 4, 2, 1].flatMap(s => Array.from({ length: Math.ceil(N / s) }, (_, i) => i * s))])];
const sorts = {}; let sort = "", at = 0, speed = 0, zoom = 1, goal = 1, intro = 0, seen = false, on = false, dirty = true, last = 0;

const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function load(key) {
  if (sorts[key]) return; const f = sorts[key] = [];
  try {
    // На сервере Google кадры лежат одним файлом на Диске, в обычной папке сайта отдельными картинками
    let src = i => `img/spin/${key}/${String(i).padStart(2, "0")}.webp`;
    if (S.hosted) { const j = await (await fetch(S.apiUrl + "?action=spin&sort=" + key)).json(); if (!j.ok) throw Error(j.error); src = i => "data:image/webp;base64," + j.frames[i]; }
    let k = 0; const next = async () => { while (k < order.length) { const i = order[k++]; f[i] = await image(src(i)); dirty = true; if (sort === key) stage.classList.toggle("ready", true); } };
    await Promise.all([next(), next(), next(), next(), next(), next()]);
  } catch { delete sorts[key]; if (sort === key) stage.classList.add("fail"); }
}
function pick(key) {
  sort = key; dirty = true; intro = calm ? 0 : 1; stage.classList.remove("fail");
  load(key);
}
function nearest(f, i) { for (let d = 0; d <= N / 2; d++) { const a = f[(i + d) % N], b = f[(i - d + N) % N]; if (a) return a; if (b) return b; } }
function draw(t) {
  if (!on) return; requestAnimationFrame(draw); const dt = Math.min(.05, (t - last) / 1000); last = t; const f = sorts[sort] || [], was = Math.round(at);
  if (intro && f.filter(Boolean).length >= 30) { intro = Math.max(0, intro - dt / 3.6); at += dt * 44 * intro; } // один плавный оборот, чтобы было видно, что растение крутится
  if (!pts.size) { at += speed; speed *= .94; if (Math.abs(speed) < .01) speed = 0; }
  if (Math.abs(goal - zoom) > .002) { zoom += (goal - zoom) * .14; dirty = true; }
  if (!dirty && Math.round(at) === was) return;
  const im = nearest(f, ((Math.round(at) % N) + N) % N); if (!im) return; dirty = false;
  const w = 1000 * zoom, h = 1120 * zoom; c.imageSmoothingQuality = "high"; c.drawImage(im, 500 - w / 2, 470 - h * 470 / 1120, w, h);
}
const size = k => { goal = Math.max(1, Math.min(2.2, goal * k)); }, used = () => { intro = 0; stage.classList.add("used"); };
const pts = new Map(); let gap = 0;
cv.addEventListener("pointerdown", e => { pts.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); speed = 0; gap = 0; used(); });
cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0]; p[0] = e.clientX; p[1] = e.clientY;
  if (pts.size > 1) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) size(d / gap); gap = d; return; }
  speed = dx / Math.min(620, cv.clientWidth) * N * .9; at += speed; dirty = true; });
["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, e => { pts.delete(e.pointerId); gap = 0; }));
cv.addEventListener("keydown", e => { const k = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (k) { e.preventDefault(); used(); at += k; dirty = true; } if (e.key === "+" || e.key === "=") size(1.25); if (e.key === "-") size(.8); });
root.addEventListener("click", e => { const z = e.target.closest("[data-zoom]"); if (z) size(z.dataset.zoom === "+" ? 1.3 : 1 / 1.3); });
poster.after(cv);
new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; pick("raven"); } }, { rootMargin: "500px" }).observe(stage);
new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(draw); } }, { threshold: .2 }).observe(stage);
}
