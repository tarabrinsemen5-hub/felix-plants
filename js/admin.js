{
const $ = s => document.querySelector(s), esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const S = window.SHOP, P = window.PLANTS;
let key = "", items = [], cur = null;
try { key = sessionStorage.getItem("key") || ""; } catch {}
async function api(action, data = {}) {
  if (!S.apiUrl) throw Error("Админка заработает после подключения Google Таблицы (см. инструкцию).");
  let j; try { j = await (await fetch(S.apiUrl, { method: "POST", body: JSON.stringify({ action, key, ...data }) })).json(); } catch { throw Error("Нет связи с Google. Попробуйте ещё раз."); }
  if (!j.ok) throw Error(j.error); return j;
}
const pic = p => p.photos[0] ? `<img src="${esc(p.photos[0])}" alt="" referrerpolicy="no-referrer">` : P.svg(P.guess(p.name), "forest");
function draw() {
  $("#login").hidden = true; $("#new").hidden = false;
  $("#msg").textContent = items.length ? "" : "Каталог пуст. Нажмите «Добавить» или подключите Авито в таблице.";
  $("#list").innerHTML = items.map((p, i) => `<div class="adm ${/^да$/i.test(p.show) ? "" : "off"}"><div class="pic">${pic(p)}</div><div><strong>${esc(p.name)}</strong><br>${esc(p.price || "без цены")}${p.price ? " ₽" : ""}${/^да$/i.test(p.show) ? "" : ", скрыто: " + esc(p.show)}${p.photos.length ? "" : ", нужно фото"}</div><div class="acts"><button class="btn" type="button" data-i="${i}">Изменить</button><button class="btn del" type="button" data-rm="${i}" aria-label="Удалить: ${esc(p.name)}">Удалить</button></div></div>`).join("");
}
async function load() { $("#err").textContent = ""; $("#msg").textContent = "Загружаю…"; try { items = (await api("adminList")).items; try { sessionStorage.setItem("key", key); } catch {} draw(); } catch (e) { $("#msg").textContent = ""; $("#err").textContent = e.message; } }
const inp = (n, t, a = "") => `<label for="f_${n}">${t}<input id="f_${n}" name="${n}" value="${esc(cur[n])}" ${a}></label>`;
const sel = (n, t, o) => `<label for="f_${n}">${t}<select id="f_${n}" name="${n}">${[...new Set(["", ...o, cur[n] || ""])].map(x => `<option ${x === (cur[n] || "") ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
function photos() { $("#ph").innerHTML = cur.photos.map((u, i) => `<div class="ph"><img src="${esc(u)}" alt="Фото ${i + 1}" referrerpolicy="no-referrer"><button class="x" type="button" data-del="${i}" aria-label="Убрать фото">×</button></div>`).join(""); }
function open(p) {
  cur = structuredClone(p || { id: "", show: "да", name: "", photos: [] });
  $("#f").innerHTML = `<div class="drawer-head"><h2>${p ? "Изменить" : "Новое растение"}</h2><button class="x" type="button" data-close aria-label="Закрыть">×</button></div>
  <div class="row" id="ph"></div><label for="file">Добавить фото<input id="file" type="file" accept="image/*" multiple></label>
  ${inp("name", "Название", "required maxlength=120")}<div class="two">${inp("price", "Цена, ₽", 'type="number" min="0"')}${inp("stock", "Сколько в наличии (пусто: не ограничено)", 'type="number" min="0"')}${sel("category", "Категория", ["Растения", "Мох", "Грунт"])}${inp("size", "Размер", 'placeholder="Высота 40 см, горшок 14 см"')}${sel("light", "Свет", ["Солнце", "Рассеянный свет", "Полутень", "Любой свет"])}${inp("water", "Полив", 'placeholder="Раз в неделю"')}${sel("pets", "Безопасно для животных", ["да", "нет"])}${sel("show", "Показывать на сайте", ["да", "нет"])}</div>
  <label for="f_variants">Варианты с ценой, каждый с новой строки (можно оставить пустым)<textarea id="f_variants" name="variants" maxlength="1000" placeholder="1 л = 250&#10;5 л = 1100">${esc(cur.variants)}</textarea></label>
  <label for="f_about">Описание<textarea id="f_about" name="about" maxlength="3000">${esc(cur.about)}</textarea></label>${cur.avitoId ? "<p>Цена и наличие этого товара обновляются с Авито.</p>" : ""}
  <p class="err" id="ferr" role="alert"></p><button class="btn big" id="save">Сохранить</button>`;
  photos(); $("#edit").showModal();
}
async function shrink(file) {
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try { await im.decode(); } catch { throw Error("Этот формат фото не открывается. Нужен JPG или PNG."); }
  const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  return c.toDataURL("image/jpeg", .85).split(",")[1];
}
$("#login").onsubmit = e => { e.preventDefault(); key = $("#key").value.trim(); load(); };
$("#new").onclick = () => open();
// Удаление в два шага: сначала вопрос прямо в строке товара
$("#list").onclick = async e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, row = b.closest(".adm");
  if (d.i) return open(items[d.i]);
  if (d.no !== undefined) return draw();
  if (d.rm) { draw(); const p = items[d.rm], a = $("#list").children[d.rm].querySelector(".acts");
    a.className = "acts ask"; a.innerHTML = `<p role="alert">Удалить из каталога?${p.avitoId ? " Объявление на Авито останется." : ""}</p><button class="btn del" type="button" data-yes="${d.rm}">Да, удалить</button><button class="btn" type="button" data-no>Отмена</button>`; return a.querySelector("[data-no]").focus(); }
  if (d.yes) { const p = items[d.yes]; row.querySelectorAll("button").forEach(x => { x.disabled = true; }); b.textContent = "Удаляю…"; $("#err").textContent = "";
    try { items = (await api("adminDelete", { id: p.id, name: p.name })).items; draw(); $("#msg").textContent = `«${p.name}» удалено из каталога.`; } catch (x) { draw(); $("#err").textContent = x.message; } }
};
$("#f").onclick = e => { const d = e.target.closest("[data-del]"); if (d) { cur.photos.splice(d.dataset.del, 1); photos(); } if (e.target.closest("[data-close]")) $("#edit").close(); };
$("#f").onchange = async e => {
  if (e.target.id !== "file") return;
  const file = e.target, target = cur; $("#save").disabled = true; $("#ferr").textContent = "";
  try { for (const x of file.files) { $("#save").textContent = "Загружаю фото…"; target.photos.push((await api("adminPhoto", { data: await shrink(x) })).url); if (cur === target) photos(); } } catch (x) { $("#ferr").textContent = x.message; }
  file.value = ""; $("#save").disabled = false; $("#save").textContent = "Сохранить";
};
$("#f").onsubmit = async e => {
  e.preventDefault(); const v = Object.fromEntries(new FormData($("#f"))); $("#save").disabled = true; $("#save").textContent = "Сохраняю…";
  try { items = (await api("adminSave", { item: { ...cur, ...v } })).items; $("#edit").close(); draw(); } catch (x) { $("#ferr").textContent = x.message; $("#save").disabled = false; $("#save").textContent = "Сохранить"; }
};
if (key) load(); else if (!S.apiUrl) $("#err").textContent = "Админка заработает после подключения Google Таблицы (см. инструкцию).";
}
