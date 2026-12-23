// Рисованные растения: заставка на главной и замена, пока у товара нет фото.
(() => {
  // Мягкие переливы цвета: общий набор градиентов на страницу
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "svg"), known = new Set();
  defs.setAttribute("aria-hidden", "true"); defs.style.cssText = "position:absolute;width:0;height:0"; document.body.append(defs);
  const mix = (h, to, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, "0")).join("");
  const G = h => {
    const id = "g" + h.slice(1);
    if (!known.has(id)) { known.add(id); defs.insertAdjacentHTML("beforeend", `<linearGradient id="${id}" x1=".1" y1="1" x2=".8" y2="0"><stop stop-color="${mix(h, 0, .28)}"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${mix(h, 255, .24)}"/></linearGradient>`); }
    return `url(#${id})`;
  };
  const wob = n => Math.sin(n * 12.9898) * .5 + Math.sin(n * 4.1) * .5; // ровная «случайность» от -1 до 1
  const f = n => n.toFixed(1);
  const g = (x, y, a, s, body, d = 0) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s.toFixed(2)})"><g class="sway" style="--d:${d.toFixed(1)}s">${body}</g></g>`;
  // Лист: две половины вокруг изогнутой жилки, боковые жилки и блик. Растёт вверх из точки 0,0.
  const leaf = (w, l, a = "#4c9a4f", b = "#2c7040", v = "#b9dfa0") => {
    const half = s => `M0 0C${f(s * w * .95)} ${f(-l * .08)} ${f(s * w * 1.1)} ${f(-l * .6)} ${f(s * w * .14)} ${f(-l * .94)}Q${f(s * w * .05)} ${f(-l * .99)} 0 ${f(-l)}Q${f(w * .1)} ${f(-l * .5)} 0 0Z`;
    const side = [.2, .36, .52, .68].map(k => [1, -1].map(s => `M${f(w * .05)} ${f(-l * k)}Q${f(s * w * .36)} ${f(-l * (k + .05))} ${f(s * w * .66 * (1 - k * .45))} ${f(-l * (k + .17))}`).join("")).join("");
    return `<path fill="${G(a)}" d="${half(1)}"/><path fill="${G(b)}" d="${half(-1)}"/>` + (v === "none" ? "" :
      `<path d="${side}" stroke="${v}" stroke-width=".8" stroke-opacity=".38" fill="none"/><path d="M0 0Q${f(w * .1)} ${f(-l * .5)} 0 ${f(-l * .96)}" stroke="${v}" stroke-width="1.5" stroke-opacity=".8" fill="none" stroke-linecap="round"/>
      <path fill="#fff" fill-opacity=".17" d="M${f(w * .24)} ${f(-l * .2)}C${f(w * .7)} ${f(-l * .26)} ${f(w * .72)} ${f(-l * .6)} ${f(w * .24)} ${f(-l * .84)}C${f(w * .46)} ${f(-l * .56)} ${f(w * .42)} ${f(-l * .36)} ${f(w * .24)} ${f(-l * .2)}Z"/>`);
  };
  const pots = { forest: ["#3f7d57", "#1c4a30", "#a7d0b1"], clay: ["#c67a54", "#7e4128", "#f0bf9f"], white: ["#f3efe4", "#b4b39f", "#ffffff"], lime: ["#a9c65a", "#66822b", "#e6f3b4"] };
  // Горшок с объёмом, внутри видна земля
  const pot = c => {
    const [m, d, l] = pots[c] || pots.forest;
    return `<path fill="${G(m)}" d="M56 186Q58 228 69 250Q100 263 131 250Q142 228 144 186Z"/><path fill="${d}" fill-opacity=".42" d="M116 188H144Q142 228 131 250Q121 255 108 257Q124 224 116 188Z"/><path d="M68 204Q71 228 79 244" stroke="${l}" stroke-width="6" stroke-opacity=".6" stroke-linecap="round" fill="none"/>
    <path fill="${d}" fill-opacity=".3" d="M55 192Q100 212 145 192V200Q100 220 56 200Z"/><path fill="${G(m)}" d="M50 180V190A50 11 0 0 0 150 190V180Z"/><path fill="${d}" fill-opacity=".32" d="M120 188Q142 185 150 180V190Q144 196 122 200Z"/><ellipse cx="100" cy="180" rx="50" ry="10" fill="${mix(m, 255, .3)}"/><ellipse cx="100" cy="181" rx="43" ry="7" fill="#46321f"/>
    <g fill="#8d6b49"><circle cx="72" cy="181" r="2"/><circle cx="86" cy="185" r="2.4"/><circle cx="118" cy="184" r="2"/><circle cx="129" cy="180" r="2.2"/></g><g fill="#d8c6a3"><circle cx="80" cy="179" r="1.6"/><circle cx="110" cy="186" r="1.7"/><circle cx="124" cy="183" r="1.4"/></g>`;
  };
  const stem = (d, w = 4, c = "#5a8f4c") => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const mHalf = "M0 0C14 14 44 10 52-12L20-20L58-25C63-37 61-44 57-52L19-40L53-62C49-74 43-81 35-88L14-60L27-94C18-102 8-107 0-113Z";
  const mon = `<path fill="${G("#4b9a55")}" stroke="#4b9a55" stroke-width="4" stroke-linejoin="round" d="${mHalf}"/><path transform="scale(-1 1)" fill="${G("#2b7044")}" stroke="#2b7044" stroke-width="4" stroke-linejoin="round" d="${mHalf}"/><path d="M0 0V-104M0-14L38-10M0-14L-38-10M0-34L42-40M0-34L-42-40M0-54L36-72M0-54L-36-72" stroke="#c4e6ae" stroke-width="1.5" stroke-opacity=".8" fill="none"/>`;
  // Ветка замиокулькаса изгибается под своим весом, листочки сидят парами и чуть вразнобой
  const zam = (list, w, l, steps = [.24, .36, .48, .6, .72, .84]) => list.map(([a, h, pal], i) => {
    const bend = a * .62 + wob(i + 3) * 9, X = t => bend * t * t, Y = t => -h * t, tilt = t => Math.atan2(2 * bend * t, h) * 57.3;
    const pairs = steps.map((t, k) => {
      const s = .74 + .34 * Math.sin(Math.PI * t), q = i * 7 + k;
      return `<g transform="translate(${f(X(t))} ${f(Y(t))}) rotate(${f(tilt(t))})"><g transform="rotate(${f(-56 + t * 14 + wob(q) * 8)}) scale(${s.toFixed(2)})">${leaf(w, l, pal[1], pal[0], pal[2])}</g><g transform="rotate(${f(56 - t * 14 + wob(q + 50) * 8)}) scale(${s.toFixed(2)})">${leaf(w, l, pal[0], pal[1], pal[2])}</g></g>`;
    }).join("");
    return g(100 + a * .22, 182, a * .62, 1, stem(`M0 0Q0 ${f(-h * .5)} ${f(bend)} ${-h}`, 5.5, pal[3]) + pairs + `<g transform="translate(${f(bend)} ${-h + 3}) rotate(${f(tilt(1))})">${leaf(w * .85, l * .9, pal[0], pal[1], pal[2])}</g>`, -i * .8);
  }).join("");
  const dark = ["#4a625a", "#25382f", "#a9c2b4", "#2f4238"], red = ["#d4475a", "#8e2138", "#ffc6c4", "#7d2a3a"], gold = ["#e9bf62", "#c4853f", "#fff0c4", "#a37a3c"], lime = ["#b4d253", "#73a53b", "#f0f8bd", "#6f913e"];
  const draw = {
    raven: () => zam([[-52, 104, dark], [54, 100, dark], [-32, 134, dark], [34, 128, dark], [-9, 160, dark], [13, 150, dark]], 15, 38),
    akebono: () => zam([[-62, 90, dark], [62, 92, dark], [-38, 114, dark], [40, 112, dark], [-15, 142, red], [17, 148, red], [2, 104, gold]], 17, 42, [.3, .46, .62, .78]),
    zenzi: () => zam([[-46, 88, lime], [46, 92, lime], [-15, 122, lime], [18, 114, lime]], 22, 42, [.3, .45, .6, .76]),
    yellowvar: () => [[-34, 1], [32, -1]].map(([a, s], i) => g(100, 180, a, 1, stem("M0 0V-34", 6, "#86a74b") + `<g transform="translate(0 -28) scale(${s} 1)">${leaf(50, 128, "#69ad4c", "#458c42", "#e6f3b4")}<g transform="scale(.8 1)" fill="#f4e58c" fill-opacity=".9"><path d="M4-20C26-34 38-62 30-92Q22-62 4-48Z"/><path d="M-2-62C-20-72-26-88-16-104Q-14-86-2-78Z"/><path d="M10-98Q22-104 18-112Q12-108 8-104Z"/></g></g>`, -i)).join("") + `<ellipse cx="100" cy="174" rx="13" ry="15" fill="${G("#c3c987")}"/><path d="M92 168Q100 160 107 168" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>`,
    monstera: () => stem("M98 180Q92 130 58 112M100 180Q102 110 104 84M102 180Q116 140 150 124M100 180Q84 160 62 160") + g(104, 88, 4, .74, mon) + g(58, 114, -48, .6, mon, -1.4) + g(150, 126, 52, .6, mon, -2.6) + g(64, 160, -78, .36, mon, -.6),
    ficus: () => stem("M100 180Q96 110 102 40", 6, "#8a6a4f") + [[100, 160, -62], [100, 150, 58], [98, 128, -54], [98, 116, 52], [98, 96, -44], [99, 82, 42], [101, 60, -26], [102, 48, 20]].map(([x, y, a], i) => g(x, y, a, 1 - i * .035, leaf(30, 74, "#3f7d57", "#235240", "#e0a596"), -i * .5)).join("") + g(102, 42, 0, .6, leaf(11, 52, "#d9796a", "#b34a45", "#ffc3b5")),
    sansevieria: () => [[78, -17, 118], [122, 16, 124], [88, -7, 156], [113, 7, 148], [100, 0, 172], [70, -28, 84], [131, 28, 80]].map(([x, a, l], i) => g(x, 182, a, 1, leaf(18, l, "#e3cc6d", "#c9ab48", "none") + leaf(13, l - 9, "#4f9465", "#2f6b4a", "none") + [.25, .4, .55, .7].map(k => `<path d="M-6 ${f(-l * k)}Q0 ${f(-l * k - 6)} 6 ${f(-l * k)}" stroke="#a7d0a4" stroke-width="2.2" stroke-opacity=".8" fill="none"/>`).join(""), -i * .7)).join(""),
    calathea: () => [[-66, 74], [64, 78], [-40, 104], [38, 108], [-14, 122], [14, 100], [-84, 52], [84, 52]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${f(-l * .45)}`, 3, "#8c4a6b") + `<g transform="translate(0 ${f(-l * .38)})">` + leaf(34, l * .72, "#5aad67", "#35844f", "#eef6c4") + "</g>", -i * .6)).join(""),
    zamioculcas: () => zam([[-52, 98, ["#57a35a", "#2f7444", "#c4e6ae", "#5a8f4c"]], [54, 96, ["#57a35a", "#2f7444", "#c4e6ae", "#5a8f4c"]], [-30, 130, ["#4c9a4f", "#2c7040", "#c4e6ae", "#5a8f4c"]], [33, 126, ["#4c9a4f", "#2c7040", "#c4e6ae", "#5a8f4c"]], [-8, 156, ["#66b062", "#3a854c", "#d4efbd", "#5a8f4c"]], [13, 146, ["#66b062", "#3a854c", "#d4efbd", "#5a8f4c"]]], 13, 36),
    spathiphyllum: () => [[-70, 82], [70, 84], [-48, 104], [48, 106], [-24, 114], [24, 112], [0, 100]].map(([a, l], i) => g(100, 180, a, 1, leaf(22, l), -i * .5)).join("") + [[-15, 146], [11, 160], [34, 132]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${-l + 26}`, 3) + `<g transform="translate(0 ${-l + 30}) rotate(12)">${leaf(22, 46, "#fffdf4", "#e5e3d2", "none")}<rect x="-3" y="-30" width="6" height="25" rx="3" fill="#ecc95e"/></g>`, -i)).join(""),
    epipremnum: () => [[-58, 62], [58, 62], [-30, 82], [30, 84], [0, 92]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${f(-l * .4)}`, 3) + `<g transform="translate(0 ${f(-l * .32)})">${leaf(30, l * .72, "#74b85c", "#478f47", "#f0f8bd")}</g>`, -i * .6)).join("") +
      [[1, 60], [-1, 40]].map(([s, x], n) => `<g transform="translate(100 180) scale(${s} 1)">${stem(`M20 0Q${x} -16 ${x + 2} 24T${x - 2} 70`, 3)}${[[x - 2, -4, 60], [x + 2, 18, 140], [x + 3, 38, 80], [x, 56, 160], [x - 2, 72, 175]].map(([a, b, r], i) => g(a, b, r, .8, leaf(20, 34, "#7cbf60", "#4d974c", "#f0f8bd"), -i * .4 - n)).join("")}</g>`).join(""),
    cactus: () => `<g class="sway" style="transform-origin:100px 182px"><ellipse cx="100" cy="134" rx="54" ry="54" fill="${G("#529c62")}"/>` + [-36, -18, 0, 18, 36].map(x => `<path d="M100 80Q${100 + x * 2.2} 132 ${100 + x} 184" stroke="#2c6a43" stroke-width="2.5" stroke-opacity=".7" fill="none"/>` + [104, 126, 148, 166].map(y => { const cx = 100 + x * 1.12; return `<path d="M${cx - 5} ${y - 4}L${cx} ${y}L${cx + 5} ${y - 4}M${cx} ${y}V${y - 7}" stroke="#fff3cf" stroke-width="1.6" fill="none"/>`; }).join("")).join("") + `</g>` + [-50, -25, 0, 25, 50].map((a, i) => g(100, 82, a, 1, leaf(11, 32, "#f58aa4", "#dc5f80", "none"), -i * .3)).join("") + `<circle cx="100" cy="80" r="7" fill="#f8cf52"/>`
  };
  const kinds = Object.keys(draw);
  // Свисающая лиана: растёт сверху вниз
  const vine = (len, n, x = 0, k = 1) => {
    const X = t => Math.sin(t * 7 + x) * 13;
    const pts = Array.from({ length: 25 }, (_, i) => `${i ? "L" : "M"}${f(X(i / 24))} ${f(len * i / 24)}`).join("");
    return `<g transform="translate(${x} -6)"><g class="hang" style="--d:${f(-x / 40)}s">${stem(pts, 2.6, "#5f9450")}${Array.from({ length: n }, (_, i) => { const t = (i + .6) / n; return g(X(t), len * t, (i % 2 ? 118 : -118) + wob(i + x) * 24, (1.12 - t * .5) * k, leaf(23, 42, ["#74b85c", "#5ea653", "#8cc765"][i % 3], ["#478f47", "#367c42", "#5b9f4c"][i % 3], "#f0f8bd"), -i * .4); }).join("")}</g></g>`;
  };
  // Тень листвы на стене
  const shade = () => `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#285c33">${[[90, 120, 130, 2.1], [330, 20, 165, 1.7], [40, 430, 60, 2.2], [420, 470, 25, 1.9], [620, 90, 200, 2], [820, 420, -70, 2.3]].map(([x, y, a, s], i) => g(x, y, a, s, `<path d="${mHalf}"/><path transform="scale(-1 1)" d="${mHalf}"/>`, -i)).join("")}</g></svg>`;
  // Мох и грунт рисуются без горшка
  const dots = (n, x, y, w, h, colors, r) => Array.from({ length: n }, (_, i) => { const a = (i * 61.8) % 100 / 100, b = (i * 75.49 + 17) % 100 / 100; return `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * h).toFixed(1)}" r="${r * (.7 + (i % 4) * .2)}" fill="${colors[i % colors.length]}"/>`; }).join("");
  const goods = {
    moss: `<path fill="#4f8a34" d="M22 186Q18 150 46 150Q52 122 82 130Q100 104 124 128Q152 118 158 148Q184 152 178 186Z"/>${dots(70, 32, 140, 134, 44, ["#8fc246", "#6fa93a", "#b9dc62", "#3d7429"], 5)}<path fill="#dfeee2" fill-opacity=".75" d="M14 178H186L174 250Q172 258 164 258H36Q28 258 26 250Z"/>${dots(50, 38, 194, 124, 52, ["#8fc246", "#6fa93a", "#4f8a34"], 5)}<rect x="8" y="172" width="184" height="14" rx="6" fill="#fff"/><path d="M34 196L41 244" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    soil: `<path fill="#5b4636" d="M44 84Q100 72 156 84L166 246Q166 258 154 258H46Q34 258 34 246Z"/><path fill="#46352a" d="M120 78Q140 80 156 84L166 246Q166 258 154 258H122Q134 168 120 78Z"/>${dots(110, 46, 98, 106, 146, ["#8a6a4f", "#e8dcc4", "#c06a42", "#2f241d", "#a98e6c"], 4)}<path fill="#cfe3cf" d="M50 52Q72 60 84 78H116Q130 58 152 54L156 86Q100 74 44 86Z"/><path d="M78 78H122" stroke="#1f6a45" stroke-width="8" stroke-linecap="round"/><path d="M48 100L43 236" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/><path fill="#fff" d="M66 140H134V196H66Z"/><path fill="#2f8f57" d="M100 188C78 176 82 156 100 146C118 156 122 176 100 188Z"/><path fill="#1d6b43" d="M100 188C122 176 118 156 100 146Z"/>`
  };
  const plant = (kind, color = "forest") => goods[kind] ? `<g class="leaves">${goods[kind]}</g>` : `${pot(color)}<g class="leaves">${(draw[kind] || draw.zamioculcas)()}</g>`;
  const svg = (kind, color) => `<svg viewBox="-14 -4 228 268" aria-hidden="true">${plant(kind, color)}</svg>`;
  // Подбор рисунка по названию товара
  const names = [[/мох/i, "moss"], [/грунт|субстрат/i, "soil"], [/рав[еэ]н|raven/i, "raven"], [/бл[эе]к акебоно|пинк/i, "akebono"], [/елоу|yellow|вариегат/i, "yellowvar"], [/зензи|акебоно/i, "zenzi"],
    [/монстер/i, "monstera"], [/фикус/i, "ficus"], [/сансев|щучий/i, "sansevieria"], [/калате|марант|строманте/i, "calathea"],
    [/замиокул|долларов/i, "zamioculcas"], [/спатиф|антур/i, "spathiphyllum"], [/эпипремн|сциндапс|потос|хойя|плющ|филодендр/i, "epipremnum"], [/кактус|суккул|хаворт|эхевер|алоэ|молоча/i, "cactus"]];
  const guess = t => { const f = names.find(([r]) => r.test(t)); return f ? f[1] : kinds[[...String(t)].reduce((s, c) => s + c.charCodeAt(0), 0) % kinds.length]; };

  window.PLANTS = {
    plant, svg, guess, shade, colors: Object.keys(pots),
    demo: [
  { "id": "a8322826618", "avitoId": "8322826618", "photos": "https://c90.img.avito.st/image/1/1.Kx5vg7a4h_dZNAX6Ne9xKnwjhfHRIgXhWS-F9d8qj_3Z.6gI95NwyVlCxsK6eDEKD7iii8rqf5JyoTTo0tkWcauk", "name": "Замиокулькас Чёрный Равен", "category": "Растения", "price": 6000, "size": "Взрослое растение в горшке", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Взрослый куст с почти чёрными листьями. Молодые побеги выходят зелёными и темнеют по мере созревания.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_chernyy_raven_8322826618" },
  { "id": "a8322637235", "avitoId": "8322637235", "photos": "https://50.img.avito.st/image/1/1.h1ojw7a4K7MVdKm-IfXiVTBjKbWdYqmlFW8psZNqI7mV.6sOtuf1VzK-X7UWGA7irSeSfEktqVWj_gE90EDxseeM", "name": "Замиокулькас Блэк Акебоно Пинк, срез листа", "category": "Растения", "price": 2500, "size": "Один зрелый лист", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Химерный сорт, который меняет цвет: новая ветка раскрывается золотистой, проходит через розовый и бордовый и за 4–6 месяцев становится чёрной.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/srez_lista_zamiokulkas_blek_akebono_pink_8322637235" },
  { "id": "a8289870974", "avitoId": "8289870974", "photos": "https://b00.img.avito.st/image/1/1.JPBvGra4iBlZrQoUK1Yxsnu6ih_RuwoPWbaKG9-zgBPZ._VAEHvQOkWBU5ZXHzAHaW_JnW0wZ3h1u7qZhCjx0hYM?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Замиокулькас Зензи Акебоно", "category": "Растения", "price": 3500, "size": "Срез на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Компактный сорт, его ещё называют «золотой гном». Растение домашнее, обработано от вредителей. Могу укоренить срез для вас, напишите об этом в комментарии.", "variants": "Срез листа = 3500\nМакушка = 6500", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_akebono_8289870974" },
  { "id": "a8097952121", "avitoId": "8097952121", "photos": "https://c80.img.avito.st/image/1/1.aNREhLa4xD1yM0YwGPFxv30kxjv6JUYrcijGP_QtzDfy.MpOhQFuVuaJjSvsZ4ccDNoSaIVA1GDhlgyQI8SeLAaU", "name": "Замиокулькас Зензи Елоу Вар", "category": "Растения", "price": 7900, "size": "Срез, один из двух листьев на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Вариегатный зензи с очень крупными листьями, от тайского садовода BigPol. Растение из личной коллекции.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_elou_var_8097952121" },
  { "id": "a7906524248", "avitoId": "7906524248", "photos": "https://c90.img.avito.st/image/1/1._1ifh7a4U7GpMNG87YDUWacnUbchJtGnqStRsy8uW7sp.QlraknMiwvxZWpvfB89ptvtXpYYOmbDjc0g8FMxh1OI\nhttps://b00.img.avito.st/image/1/1.1XgbAra4eZEttfucPQWfe1eje5elo_uHLa57k6urcZut.rBuG0_9rxGcRfgD6c1w_Ts9-BQCFyfAfBaziALpCizY?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Живой мох для растений", "category": "Мох", "price": 150, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Живой мох: для посадки, укоренения и декора горшков.", "variants": "1 л = 150\n10 л = 1400\n20 л = 2700", "avito": "https://www.avito.ru/barnaul/rasteniya/moh_7906524248" },
  { "id": "a7778913460", "avitoId": "7778913460", "photos": "https://b20.img.avito.st/image/1/1.FziQh7a4u9GmMDncsvdjLagnudcuJjnHpiu50yAus9sm.CQWxzbOKvy0SLebVL1R7I_z0oTYv8iHSsHAiBTnt55s?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Авторский грунт для растений", "category": "Грунт", "price": 250, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Рыхлый воздушный грунт из 10 компонентов, в том числе минералов. Хорошо пропускает воду и воздух, поэтому корням проще пережить лишний полив.", "variants": "1 л = 250\n5 л = 1100\n10 л = 1900\n15 л = 2700\n20 л = 3350", "avito": "https://www.avito.ru/barnaul/rasteniya/grunt_dlya_rasteniy_7778913460" }
]
  };
})();
