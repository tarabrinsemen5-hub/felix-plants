{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rub = n => Number(n) > 0 ? Number(n).toLocaleString("ru-RU") + " ₽" : "Цена по запросу";
const web = u => /^https:\/\//i.test(u || "") ? u : "";
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const S = window.SHOP, P = window.PLANTS, live = !!S.apiUrl;
const fields = ["#dfe9cd", "#cfe0bd", "#ebeecb", "#d6e5d0"];
// Варианты товара: «1 л = 250», каждый с новой строки
const vars = p => Array.isArray(p.variants) ? p.variants : String(p.variants || "").split("\n").map(s => s.split("=")).filter(a => a.length > 1).map(([a, b]) => ({ label: a.trim(), price: Number(b.replace(/\D/g, "")) }));
const cost = (p, label) => label ? vars(p).find(v => v.label === label)?.price : p.price;
const from = p => vars(p).length ? Math.min(...vars(p).map(v => v.price)) : p.price;
document.documentElement.classList.add("js");

let items = [], cart = mem.get("cart", {}), cat = "";

// ---------- Живое фото с глубиной: листья колышутся, передний план сдвигается сильнее дальнего ----------
// Двигаются только зелёные участки снимка. Без WebGL или при отключённых анимациях остаётся обычное фото.
function breeze(img) {
  if (calm) return;
  const w = img.naturalWidth, h = img.naturalHeight, cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: false });
  if (!w || !gl) return;
  cv.width = w; cv.height = h; cv.setAttribute("aria-hidden", "true");
  const m = document.createElement("canvas"), mw = m.width = 64, mh = m.height = Math.round(64 * h / w), c = m.getContext("2d");
  c.drawImage(img, 0, 0, mw, mh);
  const d = c.getImageData(0, 0, mw, mh), a = d.data;
  // Красный канал: где зелень. Зелёный канал: глубина, ближе всего нижние растения, дальше всего окно
  let z = new Float32Array(mw * mh);
  for (let i = 0; i < z.length; i++) { const g = Math.max(0, Math.min(1, (a[i * 4 + 1] - a[i * 4] * .5 - a[i * 4 + 2] * .5 - 6) / 28)), y = Math.floor(i / mw) / mh; a[i * 4] = g * 255; z[i] = .6 * y * y * (3 - 2 * y) + .4 * g; }
  for (let n = 0; n < 4; n++) z = z.map((_, i) => { const X = i % mw, Y = Math.floor(i / mw); let s = 0; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) s += z[Math.max(0, Math.min(mh - 1, Y + q)) * mw + Math.max(0, Math.min(mw - 1, X + r))]; return s / 25; });
  z.forEach((v, i) => { a[i * 4 + 1] = v * 255; });
  c.putImageData(d, 0, 0);
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform sampler2D f,g;uniform float t;uniform vec2 q,e;
void main(){vec2 w=.5+(v-.5)*.93;float z=texture2D(g,w).g;w+=e*(z-.35);float m=texture2D(g,w).r;float gust=.55+.45*sin(t*.31+v.x*2.2);
float a=sin(t*1.15+v.x*8.+v.y*5.)+.5*sin(t*2.1+v.y*15.-v.x*6.);float b=cos(t*.9+v.x*11.-v.y*4.);
vec2 k=v-q;vec2 o=vec2(a,b*.45)*.0065*gust+k*exp(-dot(k,k)*28.)*-.09;
vec3 c=texture2D(f,w+o*m).rgb;float s=sin(v.x*5.+v.y*3.+t*.21)*sin(v.y*6.-v.x*2.+t*.17);
gl_FragColor=vec4(c*(1.+.11*s*(.35+.65*m)),1.);}`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.viewport(0, 0, w, h); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  [img, m].forEach((s, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); });
  const u = n => gl.getUniformLocation(pr, n), ut = u("t"), uq = u("q"), ue = u("e"); gl.uniform1i(u("f"), 0); gl.uniform1i(u("g"), 1);
  let on = false, last = 0, x = -2, y = -2, tx = -2, ty = -2, ex = 0, ey = 0, gx = 0, gy = 0, hand = 0;
  const draw = now => {
    if (!on) return; requestAnimationFrame(draw);
    if (now - last < 32) return; last = now; // 30 кадров в секунду хватает и бережёт батарею
    x += (tx - x) * .08; y += (ty - y) * .08;
    // Без курсора (телефон) камера сама медленно плывёт и отвечает на прокрутку
    if (now - hand > 2500) { gx = Math.sin(now / 3800) * .7; gy = Math.cos(now / 5200) * .3 + (box.getBoundingClientRect().top / innerHeight) * .8; }
    ex += (Math.max(-1, Math.min(1, gx)) - ex) * .06; ey += (Math.max(-1, Math.min(1, gy)) - ey) * .06; gl.uniform2f(ue, ex * .05, ey * .03);
    gl.uniform1f(ut, now / 1000 % 3600); gl.uniform2f(uq, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  cv.addEventListener("webglcontextlost", () => { on = false; cv.remove(); });
  // Листья мягко расступаются у курсора; координаты с учётом обрезки фото по краям
  const box = img.parentElement, py = parseFloat(getComputedStyle(img).objectPosition.split(" ")[1]) / 100;
  box.closest("section").addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return;
    const r = box.getBoundingClientRect(), k = Math.max(r.width / w, r.height / h); if (x < -1) { x = .5; y = -.5; }
    hand = performance.now(); gx = (e.clientX / innerWidth - .5) * 2; gy = (e.clientY / innerHeight - .5) * 2;
    tx = (e.clientX - r.left - (r.width - w * k) / 2) / (w * k); ty = (e.clientY - r.top - (r.height - h * k) * py) / (h * k); });
  box.append(cv);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(draw); }).observe(box);
}

// Карточка наклоняется за курсором, растение внутри чуть отстаёт
if (!calm) {
  const flat = () => $$("#grid .pic.tilt").forEach(b => { b.classList.remove("tilt"); ["--rx", "--ry", "--mx", "--my"].forEach(k => b.style.removeProperty(k)); });
  $("#grid").addEventListener("pointermove", e => {
    const b = e.pointerType === "mouse" && e.target.closest(".item .pic"); if (!b) return flat();
    if (!b.classList.contains("tilt")) { flat(); b.classList.add("tilt"); }
    const x = e.offsetX / b.offsetWidth - .5, y = e.offsetY / b.offsetHeight - .5, s = (k, v) => b.style.setProperty(k, v);
    s("--ry", x * 16 + "deg"); s("--rx", -y * 13 + "deg"); s("--mx", -x * 22 + "px"); s("--my", -y * 22 + "px");
  });
  $("#grid").addEventListener("pointerleave", flat);
}

// ---------- Каталог ----------
const pic = (p, i = 0) => {
  const u = web(p.photos?.[i]);
  return u ? `<img src="${esc(u)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" data-name="${esc(p.name)}">` : P.svg(P.guess(p.name), p.pot || P.colors[p.name.length % 4]);
};
// Пропавшее фото заменяем рисунком. Авито вместо ошибки отдаёт картинку в 1 пиксель, поэтому проверяем и размер
const lost = e => { const i = e.target; if (i.matches?.("img[data-name]") && (e.type === "error" || i.naturalWidth < 3)) i.outerHTML = P.svg(P.guess(i.dataset.name), "forest"); };
document.addEventListener("error", lost, true); document.addEventListener("load", lost, true);
const max = p => p.stock === "" || p.stock == null ? 99 : Number(p.stock);

function cats() {
  const all = [...new Set(items.map(p => p.category).filter(Boolean))];
  if (!all.includes(cat)) cat = "";
  $("#cats").innerHTML = all.length > 1 ? ["", ...all].map(c => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c || "Все")}</button>`).join("") : "";
}
function fits(p, want) {
  const l = (p.light || "").toLowerCase();
  return !want || /любой/.test(l) || l.includes(want);
}
function render() {
  const q = $("#q").value.trim().toLowerCase(), s = $("#sort").value;
  $(".tools").hidden = items.length < 9;
  let list = items.filter(p => (!cat || p.category === cat) && (!q || p.name.toLowerCase().includes(q)) && fits(p, $("#light").value) && (!$("#pets").checked || /^да/i.test(p.pets)));
  if (s) list = [...list].sort((a, b) => ((a.price || 1e9) - (b.price || 1e9)) * (s === "up" ? 1 : -1));
  $("#status").textContent = list.length ? "" : items.length ? "Под такие условия ничего нет. Уберите часть фильтров или напишите мне, подскажу замену." : "Сейчас всё распродано. Напишите мне, и я сообщу о новых растениях.";
  $("#grid").innerHTML = list.map(p => `<article class="item grow-in" data-id="${esc(p.id)}">
    <button class="pic" type="button" data-open style="--c:${fields[items.indexOf(p) % 4]}" aria-label="Подробнее: ${esc(p.name)}">${pic(p)}</button>
    <h3><button type="button" data-open>${esc(p.name)}</button></h3><small>${esc(p.size)}</small>
    <div class="buy"><span class="price">${vars(p).length ? "от " : ""}${rub(from(p))}</span><button class="btn" type="button" ${vars(p).length ? "data-open" : "data-add"} ${max(p) < 1 ? "disabled" : ""}>${max(p) < 1 ? "Продано" : vars(p).length ? "Выбрать" : "В корзину"}</button></div></article>`).join("");
  reveal($("#grid"));
}
const io = new IntersectionObserver(es => { let n = 0; es.forEach(e => { if (e.isIntersecting) { e.target.style.setProperty("--r", (n++ % 4) * .08 + "s"); e.target.classList.add("on"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
const reveal = r => r.querySelectorAll(".grow-in:not(.on),.draw:not(.on)").forEach(e => io.observe(e));

function openCard(id, n = 0) {
  const p = items.find(x => x.id === id); if (!p) return;
  const facts = [["Размер", p.size], ["Свет", p.light], ["Полив", p.water], ["Животным", /^да/i.test(p.pets) ? "Безопасно" : /^нет/i.test(p.pets) ? "Ядовито при поедании, держите подальше" : p.pets]].filter(f => f[1]);
  $("#card").innerHTML = `<button class="x" type="button" data-close aria-label="Закрыть">×</button><div class="modal-in" data-id="${esc(p.id)}"><div class="pic" style="--c:${fields[items.indexOf(p) % 4]}">${pic(p, n)}</div><div class="info">
    <h2>${esc(p.name)}</h2>
    ${p.photos?.length > 1 ? `<div class="thumbs">${p.photos.map((u, i) => web(u) ? `<button type="button" data-photo="${i}" aria-label="Фото ${i + 1}"><img src="${esc(u)}" alt="" referrerpolicy="no-referrer"></button>` : "").join("")}</div>` : ""}
    ${p.about ? `<p>${esc(p.about)}</p>` : ""}
    <dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    ${vars(p).length ? `<fieldset class="vars"><legend>Что положить в корзину</legend>${vars(p).map((v, i) => `<label><input type="radio" name="variant" value="${esc(v.label)}" ${i ? "" : "checked"}><span>${esc(v.label)}<b>${rub(v.price)}</b></span></label>`).join("")}</fieldset>` : ""}
    ${web(p.avito) ? `<a class="link" href="${esc(p.avito)}" target="_blank" rel="noopener">Объявление на Авито</a>` : ""}
    <div class="row buybar">${vars(p).length ? "" : `<span class="price">${rub(p.price)}</span>`}<button class="btn big" type="button" data-add ${max(p) < 1 ? "disabled" : ""}>${max(p) < 1 ? "Продано" : "В корзину"}</button></div></div></div>`;
  if (!$("#card").open) $("#card").showModal();
}

// ---------- Корзина ----------
const lines = () => Object.entries(cart).map(([key, qty]) => { const [id, v = ""] = key.split("|"), p = items.find(x => x.id === id); return { key, p, v, qty, price: p && cost(p, v) }; }).filter(l => l.p && (l.v ? l.price !== undefined : !vars(l.p).length));
function drawCart() {
  mem.set("cart", cart);
  const ls = lines(), sum = ls.reduce((s, l) => s + (Number(l.price) || 0) * l.qty, 0);
  $("#cartCount").textContent = ls.reduce((s, l) => s + l.qty, 0);
  $("#cartList").innerHTML = ls.length ? ls.map(({ key, p, v, qty, price }) => `<div class="line" data-key="${esc(key)}"><div class="pic">${pic(p)}</div><div><strong>${esc(p.name)}</strong><br>${v ? esc(v) + ", " : ""}${rub(price)}</div>
    <div class="qty"><button type="button" data-q="-1" aria-label="Меньше">−</button><span>${qty}</span><button type="button" data-q="1" aria-label="Больше" ${qty >= max(p) ? "disabled" : ""}>+</button></div></div>`).join("") + `<div class="total"><span>Итого</span><span>${rub(sum)}</span></div>`
    : `<div class="empty"><p>Здесь пока пусто. Добавьте растение из каталога.</p><a class="btn big" href="#catalog" data-close>Выбрать растение</a></div>`;
  $("#orderForm").hidden = !ls.length;
}
function add(id, btn) {
  const p = items.find(x => x.id === id); if (!p) return;
  const v = vars(p).length ? $("#card input[name=variant]:checked")?.value : "", key = v ? id + "|" + v : id;
  if (cart[key] >= max(p)) { $("#card").close(); return openCart(); } // всё, что есть в наличии, уже в корзине
  cart[key] = Math.min((cart[key] || 0) + 1, 99);
  if (!$("#orderForm").querySelector("[name=name]")) form($("#orderForm"), true);
  drawCart();
  const c = $("#cartCount"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  if ($("#card").open) { $("#card").close(); openCart(); return; }
  btn.textContent = "Добавлено"; btn.classList.add("added"); clearTimeout(btn.t);
  btn.t = setTimeout(() => { btn.textContent = "В корзину"; btn.classList.remove("added"); }, 1600);
  if (calm || !btn.animate) return;
  const a = btn.getBoundingClientRect(), b = c.getBoundingClientRect(), f = document.createElement("div");
  f.className = "fly"; f.innerHTML = '<svg viewBox="0 0 26 40"><path d="M13 40C-5 26 0 8 13 0c13 8 18 26 0 40z" fill="#4f9a3c"/></svg>';
  f.style.cssText = `left:${a.left + a.width / 2}px;top:${a.top}px`; document.body.append(f);
  const dx = b.left - a.left - a.width / 2, dy = b.top - a.top;
  f.animate([{ transform: "none" }, { transform: `translate(${dx * .5}px,${dy * .5 - 90}px) rotate(200deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) rotate(400deg) scale(.4)` }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
}
const openCart = () => { drawCart(); $("#cart").showModal(); };

// ---------- Заявка ----------
function form(f, order) {
  const k = f.id;
  f.innerHTML = `<label for="${k}n">Как вас зовут<input id="${k}n" name="name" autocomplete="name" maxlength="80" required></label>
  <label for="${k}p">Телефон<input id="${k}p" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" placeholder="+7" required></label>
  <label for="${k}w">Как удобнее связаться<select id="${k}w" name="contact"><option>Позвонить</option><option>Telegram</option><option>WhatsApp</option><option>MAX</option></select></label>
  <label for="${k}c">${order ? "Комментарий" : "Ваш вопрос"}<textarea id="${k}c" name="comment" maxlength="1000" ${order ? "" : "required"}></textarea></label>
  <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <label class="check"><input type="checkbox" name="consent" required><span>Согласен(на) на <a href="privacy.html" data-page="privacy" target="_blank">обработку персональных данных</a></span></label>
  <p class="err" role="alert"></p><button class="btn big">${order ? "Отправить заявку" : "Отправить вопрос"}</button>`;
  pages(f);
  f.dataset.rid = crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random();
}
async function send(e) {
  e.preventDefault();
  const f = e.target, order = f.id === "orderForm", err = f.querySelector(".err"), btn = f.querySelector(".btn"), v = Object.fromEntries(new FormData(f));
  const bad = (n, t) => { f.elements[n].setAttribute("aria-invalid", "true"); f.elements[n].focus(); err.textContent = t; };
  [...f.elements].forEach(x => x.removeAttribute("aria-invalid")); err.textContent = "";
  if (!v.name.trim()) return bad("name", "Напишите, как к вам обращаться.");
  if (!/^\d{10,15}$/.test(v.phone.replace(/\D/g, ""))) return bad("phone", "Проверьте телефон: нужно не меньше 10 цифр.");
  if (!order && !v.comment.trim()) return bad("comment", "Напишите ваш вопрос.");
  if (!v.consent) return bad("consent", "Без согласия я не могу принять заявку.");
  btn.disabled = true; btn.textContent = "Отправляю…";
  try {
    let num = "";
    if (live) {
      const r = await fetch(S.apiUrl, { method: "POST", body: JSON.stringify({ ...v, action: "order", consent: true, requestId: f.dataset.rid, items: order ? lines().map(l => ({ id: l.p.id, variant: l.v, qty: l.qty })) : [] }) });
      const j = await r.json(); if (!j.ok) throw Error(j.error); num = j.number;
    } else await new Promise(r => setTimeout(r, 500));
    if (order) { cart = {}; drawCart(); f.hidden = false; }
    f.innerHTML = `<div class="done" role="status"><img src="${$(".logo img").src}" width="130" height="130" alt=""><h3>${live ? `Заявка ${esc(num)} принята` : "Демо: форма работает"}</h3><p>${live ? "Скоро свяжусь с вами." : "Заявка никуда не отправлена, потому что таблица и Telegram ещё не подключены."}</p></div>`;
  } catch (x) {
    err.textContent = x.message && !/fetch|JSON|network/i.test(x.message) ? x.message : "Не получилось отправить. Проверьте интернет и нажмите ещё раз.";
    btn.disabled = false; btn.textContent = "Попробовать ещё раз";
  }
}

// ---------- Настройки магазина и запуск ----------
function pages(r = document) { if (S.hosted) r.querySelectorAll("[data-page]").forEach(a => { a.href = S.apiUrl + "?page=" + a.dataset.page; a.target = "_blank"; }); }
// Первый экран: мох прорастает, из него поднимаются растения, между ними летают мотыльки
function intro() {
  const h = $(".hero h1"), v = $("#moss"), t = h.textContent; let n = 0;
  h.setAttribute("aria-label", t);
  h.innerHTML = t.split(" ").map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c" style="--i:${n++}">${esc(c)}</span>`).join("")}</span>`).join(" ").replace(/(,<\/span><\/span>) /, "$1 <br>");
  const bar = $(".top"), nav = $("#nav"), bt = $("#burger");
  const menu = on => { nav.classList.toggle("open", on); bt.setAttribute("aria-expanded", on); };
  bt.onclick = () => menu(!nav.classList.contains("open"));
  document.addEventListener("click", e => { if (!e.target.closest("#burger")) menu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
  const edge = () => bar.classList.toggle("solid", scrollY > 40); addEventListener("scroll", edge, { passive: true }); edge();
  const STOP = 2.6, box = $(".jungle"), moths = $$(".moth"); // дальше в ролике появляются бабочки, поэтому мох замирает раньше
  // Крылья и тело бражника: три копии снимка, у каждой видна своя часть
  moths.forEach(m => { const i = m.firstElementChild; m.replaceChildren(...["l", "r", "b"].map(k => { const c = i.cloneNode(); c.className = k; return c; })); });
  $("#home").classList.add("grow");
  if (calm) { v.onloadedmetadata = () => { v.currentTime = STOP; }; if (v.readyState) v.onloadedmetadata(); return; }
  let seen = false, start = 0, run = 0;
  const hold = () => { if (v.currentTime >= STOP) v.pause(); else if (seen && !v.paused) requestAnimationFrame(hold); };
  const play = () => { if (seen && v.currentTime < STOP) v.play().then(hold).catch(() => {}); };
  // Бражник зависает, потом перелетает к следующему растению. Точки в долях экрана: для компьютера и для телефона
  const wide = [[[.31, .64], [.62, .63], [.5, .75], [.36, .7]], [[.8, .32], [.77, .6], [.56, .68], [.72, .64]], [[.13, .3], [.2, .56], [.08, .5]], [[.9, .24], [.84, .44], [.95, .56]], [[.44, .72], [.56, .6], [.38, .82], [.66, .76]]],
    slim = [[[.24, .72], [.62, .72], [.78, .76]], [[.8, .73], [.46, .76], [.2, .82]], [[.17, .71], [.32, .78], [.14, .74]], [[.86, .72], [.7, .8], [.9, .84]], [[.5, .72], [.38, .88], [.62, .9]]];
  const fly = t => {
    run = seen ? requestAnimationFrame(fly) : 0; start ||= t; const s = (t - start) / 1000, W = box.clientWidth, H = box.clientHeight;
    moths.forEach((m, n) => {
      const P = (W < 700 ? slim : wide)[n], T = 7.5 + n * .9, k = s / T + n * .5, i = Math.floor(k), f = Math.min(1, (k - i) * T / 2.4), e = f * f * (3 - 2 * f), a = P[i % P.length], b = P[(i + 1) % P.length], arc = Math.sin(Math.PI * e);
      const x = (a[0] + (b[0] - a[0]) * e) * W + Math.sin(s * 1.7 + n) * 9 + Math.sin(s * 3.1) * 4, y = (a[1] + (b[1] - a[1]) * e) * H - arc * H * .025 + Math.sin(s * 2.3 + n * 2) * 8;
      m.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${(b[0] - a[0]) * arc * 95 + Math.sin(s * 1.1 + n) * 7 + (n ? -14 : 12)}deg)`;
    });
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; $("#home").classList.toggle("still", !seen); if (!seen) return v.pause(); play(); if (!run) run = requestAnimationFrame(fly); }).observe(v);
}
function shop() {
  $$("[data-shop]").forEach(e => { const v = S[e.dataset.shop] || ""; if (e.textContent !== v) e.textContent = v; });
  $$("[data-if]").forEach(e => { e.hidden = !S[e.dataset.if]; });
  $$("[data-channel]").forEach(e => { e.href = "https://t.me/" + encodeURIComponent(String(S.channel || "").replace(/^@|^https:\/\/t\.me\//, "")); });
  $$("[data-avito]").forEach(e => { e.href = web(S.avito) || "#contact"; });
  const tg = String(S.telegram || "").replace(/^@|^https:\/\/t\.me\//, "");
  $$("[data-tg]").forEach(e => { e.href = "https://t.me/" + encodeURIComponent(tg); });
  $("#ways").innerHTML = [S.phone && `<li><a href="tel:${esc(String(S.phone).replace(/[^\d+]/g, ""))}">${esc(String(S.phone).replace(/^(8|\+7)(\d{3})(\d{3})(\d\d)(\d\d)$/, "$1 $2 $3-$4-$5"))}</a></li>`, tg && `<li><a href="https://t.me/${encodeURIComponent(tg)}" target="_blank" rel="noopener">Написать в Telegram</a></li>`, web(S.avito) && `<li><a href="${esc(S.avito)}" target="_blank" rel="noopener">Мой профиль на Авито</a></li>`].filter(Boolean).join("");
}
// Сначала растения, потом мох и грунт
const rank = p => /мох/i.test(p.category) ? 1 : /грунт/i.test(p.category) ? 2 : 0;
function show(d) { items = (d.items || []).map(p => ({ ...p, photos: Array.isArray(p.photos) ? p.photos : String(p.photos || "").split("\n") })).sort((a, b) => rank(a) - rank(b)); Object.assign(S, d.shop || {}); shop(); cats(); render(); drawCart(); }
async function load() {
  if (!live) { $("#demoNote").hidden = false; return show({ items: P.demo }); }
  const old = mem.get("catalog"); if (old) show(old); else { $("#status").textContent = "Загружаю каталог…"; $("#grid").innerHTML = `<div class="item skel" aria-hidden="true"><div class="pic"></div><i></i><i></i></div>`.repeat(4); }
  try {
    const j = await (await fetch(S.apiUrl + "?action=catalog")).json(); if (!j.ok) throw 0;
    const d = { items: j.items, shop: j.shop };
    if (JSON.stringify(d) !== JSON.stringify(old)) { mem.set("catalog", d); show(d); }
  } catch { if (!old) $("#grid").innerHTML = "", $("#status").textContent = "Каталог не загрузился. Обновите страницу или напишите мне."; }
}

document.addEventListener("click", e => {
  const t = e.target, id = t.closest("[data-id]")?.dataset.id, b = s => t.closest(s);
  if (t === $("#cart") || t === $("#card") || b("[data-close]")) { b("dialog").close(); if (!b("[data-close][href]")) return; }
  if (b("[data-add]")) return add(id, b("[data-add]"));
  if (b("[data-find]")) { const w = b("[data-find]").dataset.find, p = items.find(x => x.name.toLowerCase().includes(w)); return p ? openCard(p.id) : $("#catalog").scrollIntoView(); }
  if (b("[data-open]")) return openCard(id);
  if (b("[data-photo]")) return openCard(id, +b("[data-photo]").dataset.photo);
  if (b("[data-cat]")) { cat = b("[data-cat]").dataset.cat; cats(); return render(); }
  if (b("[data-q]")) { const k = b("[data-key]").dataset.key; cart[k] += +b("[data-q]").dataset.q; if (cart[k] < 1) delete cart[k]; return drawCart(); }
  if (b("[data-ask]")) { const c = $("#askForm [name=comment]"); if (c) c.value = b("[data-ask]").dataset.ask; $("#contact").scrollIntoView(); return; }
  const a = b('a[href^="#"]'); if (a) { e.preventDefault(); $(a.getAttribute("href"))?.scrollIntoView(); }
});
$("#cartOpen").onclick = () => { if (!$("#orderForm [name=name]")) form($("#orderForm"), true); openCart(); };
$("#q").oninput = $("#light").onchange = $("#sort").onchange = $("#pets").onchange = render;
form($("#orderForm"), true); form($("#askForm"), false);
$("#orderForm").onsubmit = $("#askForm").onsubmit = send;
$$("[data-breeze]").forEach(i => i.decode().then(() => breeze(i)).catch(() => {}));
pages(); shop(); intro(); reveal(document); load();
}
