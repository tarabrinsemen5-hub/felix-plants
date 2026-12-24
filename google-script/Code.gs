/**
 * Felix Plants: сайт, каталог, заявки, Telegram и Авито на серверах Google.
 * Токены в код не вписывайте: для них есть меню «Felix Plants» в таблице.
 */
const SHEET = { catalog: 'Каталог', orders: 'Заявки', settings: 'Настройки', removed: 'Удалённые' };
const COLS = [
  ['id', 'ID'], ['show', 'Показывать'], ['name', 'Название'], ['category', 'Категория'], ['price', 'Цена'], ['stock', 'Остаток'],
  ['size', 'Размер'], ['light', 'Свет'], ['water', 'Полив'], ['pets', 'Безопасно для животных'], ['about', 'Описание'],
  ['photos', 'Фото (ссылки с новой строки)'], ['avitoId', 'ID Авито'], ['avito', 'Ссылка Авито'], ['updated', 'Обновлено'], ['variants', 'Варианты (название = цена)']
];
const ORDER_HEAD = ['Номер', 'Дата', 'Статус', 'Имя', 'Телефон', 'Связь', 'Состав', 'Сумма', 'Комментарий', 'Уведомление'];
const SETTINGS = [['name', 'Название магазина', 'Felix Plants'], ['slogan', 'Слоган на главной', 'Продаю то, что люблю сам'], ['city', 'Город', 'Барнаул'], ['address', 'Адрес самовывоза', 'проспект Ленина, 45'], ['delivery', 'Чем отправляете', 'СДЭК, Почта России, 5post'],
  ['rating', 'Рейтинг (текст на главной)', '5,0 на Авито по 25 отзывам'], ['phone', 'Телефон', ''], ['telegram', 'Ваш Telegram (без @)', 'FelixBeato'], ['channel', 'Telegram-канал (без @)', 'felixplants'],
  ['avito', 'Ссылка на профиль Авито', 'https://www.avito.ru/user/fe97490f22421a51a1a1f8d8c34be269/profile'], ['owner', 'Продавец: ФИО или ИП', ''], ['email', 'Почта для покупателей', '']];
const GONE = 'снято с Авито';

// Товары с Авито на 24.12.2026: ими заполняется пустой каталог при первой подготовке
const SEED = [
  { "id": "a8322826618", "avitoId": "8322826618", "photos": "https://c90.img.avito.st/image/1/1.Kx5vg7a4h_dZNAX6Ne9xKnwjhfHRIgXhWS-F9d8qj_3Z.6gI95NwyVlCxsK6eDEKD7iii8rqf5JyoTTo0tkWcauk", "name": "Замиокулькас Чёрный Равен", "category": "Растения", "price": 6000, "size": "Взрослое растение в горшке", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Взрослый куст с почти чёрными листьями. Молодые побеги выходят зелёными и темнеют по мере созревания.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_chernyy_raven_8322826618" },
  { "id": "a8322637235", "avitoId": "8322637235", "photos": "https://50.img.avito.st/image/1/1.h1ojw7a4K7MVdKm-IfXiVTBjKbWdYqmlFW8psZNqI7mV.6sOtuf1VzK-X7UWGA7irSeSfEktqVWj_gE90EDxseeM", "name": "Замиокулькас Блэк Акебоно Пинк, срез листа", "category": "Растения", "price": 2500, "size": "Один зрелый лист", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Химерный сорт, который меняет цвет: новая ветка раскрывается золотистой, проходит через розовый и бордовый и за 4–6 месяцев становится чёрной.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/srez_lista_zamiokulkas_blek_akebono_pink_8322637235" },
  { "id": "a8289870974", "avitoId": "8289870974", "photos": "https://b00.img.avito.st/image/1/1.JPBvGra4iBlZrQoUK1Yxsnu6ih_RuwoPWbaKG9-zgBPZ._VAEHvQOkWBU5ZXHzAHaW_JnW0wZ3h1u7qZhCjx0hYM?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Замиокулькас Зензи Акебоно", "category": "Растения", "price": 3500, "size": "Срез на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Компактный сорт, его ещё называют «золотой гном». Растение домашнее, обработано от вредителей. Могу укоренить срез для вас, напишите об этом в комментарии.", "variants": "Срез листа = 3500\nМакушка = 6500", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_akebono_8289870974" },
  { "id": "a8097952121", "avitoId": "8097952121", "photos": "https://c80.img.avito.st/image/1/1.aNREhLa4xD1yM0YwGPFxv30kxjv6JUYrcijGP_QtzDfy.MpOhQFuVuaJjSvsZ4ccDNoSaIVA1GDhlgyQI8SeLAaU", "name": "Замиокулькас Зензи Елоу Вар", "category": "Растения", "price": 7900, "size": "Срез, один из двух листьев на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Вариегатный зензи с очень крупными листьями, от тайского садовода BigPol. Растение из личной коллекции.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_elou_var_8097952121" },
  { "id": "a7906524248", "avitoId": "7906524248", "photos": "https://c90.img.avito.st/image/1/1._1ifh7a4U7GpMNG87YDUWacnUbchJtGnqStRsy8uW7sp.QlraknMiwvxZWpvfB89ptvtXpYYOmbDjc0g8FMxh1OI\nhttps://b00.img.avito.st/image/1/1.1XgbAra4eZEttfucPQWfe1eje5elo_uHLa57k6urcZut.rBuG0_9rxGcRfgD6c1w_Ts9-BQCFyfAfBaziALpCizY?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Живой мох для растений", "category": "Мох", "price": 150, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Живой мох: для посадки, укоренения и декора горшков.", "variants": "1 л = 150\n10 л = 1400\n20 л = 2700", "avito": "https://www.avito.ru/barnaul/rasteniya/moh_7906524248" },
  { "id": "a7778913460", "avitoId": "7778913460", "photos": "https://b20.img.avito.st/image/1/1.FziQh7a4u9GmMDncsvdjLagnudcuJjnHpiu50yAus9sm.CQWxzbOKvy0SLebVL1R7I_z0oTYv8iHSsHAiBTnt55s?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Авторский грунт для растений", "category": "Грунт", "price": 250, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Рыхлый воздушный грунт из 10 компонентов, в том числе минералов. Хорошо пропускает воду и воздух, поэтому корням проще пережить лишний полив.", "variants": "1 л = 250\n5 л = 1100\n10 л = 1900\n15 л = 2700\n20 л = 3350", "avito": "https://www.avito.ru/barnaul/rasteniya/grunt_dlya_rasteniy_7778913460" }
];

// Категория по названию объявления. Пустая строка: на сайт не выставлять
function categoryOf(title) {
  if (/(^|[^а-яё])(мох|мха|сфагнум)/i.test(title)) return 'Мох';
  if (/грунт|субстрат|земля для/i.test(title)) return 'Грунт';
  if (/горшо?к|кашпо|удобрен|опора|лампа|полка|стеллаж/i.test(title)) return '';
  return 'Растения';
}

// «1 л = 250» с новой строки → [{ label, price }]
function variantsOf(text) {
  return String(text || '').split('\n').map(s => s.split('=')).filter(a => a.length > 1 && a[0].trim()).map(a => ({ label: a[0].trim().replace(/\|/g, '/'), price: num(a[1]) }));
}

const props = () => PropertiesService.getScriptProperties();
const sheet = n => {
  const s = SpreadsheetApp.getActive().getSheetByName(n);
  if (!s) throw Error('Сначала в таблице выберите меню «Felix Plants» → «1. Подготовить таблицу».');
  return s;
};
// Текст от людей не должен превратиться в формулу
const safe = v => typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
const cut = (v, n) => String(v === undefined || v === null ? '' : v).trim().slice(0, n);

// ===== Меню в таблице =====
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Felix Plants')
    .addItem('1. Подготовить таблицу', 'setup')
    .addItem('2. Подключить Telegram', 'connectTelegram')
    .addItem('3. Подключить Авито', 'connectAvito')
    .addSeparator()
    .addItem('Обновить с Авито сейчас', 'syncAvitoNow')
    .addItem('Показать адреса и пароль', 'showLinks')
    .addToUi();
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  const make = (n, head) => {
    let s = ss.getSheetByName(n);
    if (!s) s = ss.insertSheet(n);
    if (!s.getLastRow()) {
      s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#cfe4c4');
      s.setFrozenRows(1);
    }
    return s;
  };
  const cat = make(SHEET.catalog, COLS.map(c => c[1]));
  cat.getRange(2, col('avitoId'), cat.getMaxRows() - 1, 1).setNumberFormat('@');
  if (cat.getLastRow() < 2) cat.getRange(2, 1, SEED.length, COLS.length).setValues(SEED.map(p => {
    const v = Object.assign({ show: 'да', stock: '', photos: '', updated: new Date() }, p);
    return COLS.map(c => safe(v[c[0]]));
  }));
  const ord = make(SHEET.orders, ORDER_HEAD);
  ord.getRange(2, 3, ord.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Новая', 'В работе', 'Выполнена', 'Отменена']).build());
  const set = make(SHEET.settings, ['Настройка', 'Значение']);
  if (set.getLastRow() < 2) {
    set.getRange(2, 2, SETTINGS.length, 1).setNumberFormat('@');
    set.getRange(2, 1, SETTINGS.length, 2).setValues(SETTINGS.map(s => [s[1], s[2]]));
    set.setColumnWidths(1, 2, 260);
  }
  if (!props().getProperty('ADMIN_KEY')) props().setProperty('ADMIN_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 20));
  photoFolder();
  SpreadsheetApp.getUi().alert('Готово. Заполните лист «Настройки», затем подключите Telegram.');
}

function ask(title, text) {
  const ui = SpreadsheetApp.getUi(), r = ui.prompt(title, text, ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? r.getResponseText().trim() : '';
}

function connectTelegram() {
  const ui = SpreadsheetApp.getUi();
  const token = ask('Telegram', 'Вставьте токен вашего бота от @BotFather:');
  if (!token) return;
  const me = tg(token, 'getMe', {});
  if (!me.ok) return ui.alert('Telegram не принял токен: ' + me.description);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  if (ui.alert('Бот @' + me.result.username, 'Откройте бота в Telegram, нажмите «Старт» и отправьте ему код ' + code + '. Потом нажмите OK здесь.', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  const up = tg(token, 'getUpdates', { limit: 100 });
  if (!up.ok) return ui.alert('Не удалось прочитать сообщения: ' + up.description + '. Если бот уже подключён к другому сервису, создайте отдельного бота для сайта.');
  const hit = up.result.filter(u => u.message && String(u.message.text).trim() === code).pop();
  if (!hit) return ui.alert('Код не найден. Отправьте код боту и повторите подключение.');
  const chat = String(hit.message.chat.id);
  props().setProperties({ TG_TOKEN: token, TG_CHAT: chat });
  const r = tg(token, 'sendMessage', { chat_id: chat, text: 'Felix Plants: бот подключён. Сюда будут приходить заявки с сайта.' });
  ui.alert(r.ok ? 'Telegram подключён, проверьте сообщение от бота.' : 'Ошибка: ' + r.description);
}

function connectAvito() {
  const id = ask('Авито: шаг 1 из 2', 'Вставьте Client ID из кабинета Авито:');
  if (!id) return;
  const secret = ask('Авито: шаг 2 из 2', 'Вставьте Client Secret:');
  if (!secret) return;
  props().setProperties({ AVITO_ID: id, AVITO_SECRET: secret });
  if (!syncAvitoNow()) return;
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'syncAvito').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('syncAvito').timeBased().everyHours(1).create();
}

function syncAvitoNow() {
  const ui = SpreadsheetApp.getUi();
  try { ui.alert(syncAvito()); return true; } catch (e) { ui.alert('Авито: ' + e.message); return false; }
}

function showLinks() {
  const url = ScriptApp.getService().getUrl();
  SpreadsheetApp.getUi().alert(url
    ? 'Сайт:\n' + url + '\n\nАдминка:\n' + url + '?page=admin\n\nПароль админки (никому не показывайте):\n' + props().getProperty('ADMIN_KEY')
    : 'Сайт ещё не опубликован. В редакторе скрипта: «Начать развертывание» → «Новое развертывание» → «Веб-приложение».');
}

// ===== Сайт и API =====
function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.action === 'catalog') return json(() => ({ items: publicItems(), shop: shop() }));
  if (q.action === "spin") return json(() => ({ frames: spinFrames() }));
  const file = { admin: 'Admin', privacy: 'Privacy' }[q.page] || 'Site';
  const html = (typeof PAGES === "undefined" ? HtmlService.createHtmlOutputFromFile(file).getContent() : PAGES[file]).split('__API_URL__').join(ScriptApp.getService().getUrl());
  return HtmlService.createHtmlOutput(html).setTitle(file === 'Admin' ? 'Каталог: управление' : 'Felix Plants: редкие тропические растения из Сибири')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Кадры вращения: файл spin-raven.json лежит на Диске владельца
function spinFrames() {
  const files = DriveApp.searchFiles("title = 'spin-raven.json' and 'me' in owners and trashed = false");
  if (!files.hasNext()) throw Error('Файл вращения не загружен на Диск.');
  return JSON.parse(files.next().getBlob().getDataAsString());
}

function doPost(e) {
  return json(() => {
    const b = JSON.parse(e.postData.contents);
    if (b.action === 'order') return order(b);
    const key = props().getProperty('ADMIN_KEY');
    if (!key || b.key !== key) { Utilities.sleep(1000); throw Error('Неверный пароль.'); }
    if (b.action === 'adminList') return { items: readItems() };
    if (b.action === 'adminSave') return saveItem(b.item);
    if (b.action === 'adminPhoto') return savePhoto(b.data);
    if (b.action === 'adminDelete') return deleteItem(b.id, b.name);
    throw Error('Неизвестная команда.');
  });
}

function json(fn) {
  let out;
  try { out = Object.assign({ ok: true }, fn()); } catch (err) { console.error(err); out = { ok: false, error: err.message }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function locked(fn) {
  const l = LockService.getScriptLock();
  if (!l.tryLock(20000)) throw Error('Сервис занят, попробуйте ещё раз через минуту.');
  try { return fn(); } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}

// ===== Каталог =====
function col(k) { return COLS.findIndex(c => c[0] === k) + 1; }

function readItems() {
  const s = sheet(SHEET.catalog), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, COLS.length).getValues().map((r, i) => {
    const o = { row: i + 2 };
    COLS.forEach((c, j) => { o[c[0]] = r[j] instanceof Date ? r[j].toISOString() : r[j]; });
    // Строка, добавленная руками без ID, тоже попадёт на сайт
    o.id = String(o.id || (o.name ? 'row' + o.row : ''));
    o.name = String(o.name); o.avitoId = String(o.avitoId);
    o.show = String(o.show).trim().toLowerCase();
    o.photos = String(o.photos).split(/[\s,;]+/).map(photoUrl).filter(Boolean);
    return o;
  }).filter(o => o.name);
}

// Обычная ссылка «Поделиться» с Google Диска превращается в прямую
function photoUrl(u) {
  const m = u.match(/drive\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/);
  return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1200' : /^https:\/\//.test(u) ? u : '';
}

const num = v => Number(String(v).replace(/[^\d.,]/g, '').replace(',', '.')) || 0;

function publicItems() {
  return readItems().filter(p => p.show === 'да').reverse().map(p => ({
    id: p.id, name: p.name, category: String(p.category), price: num(p.price), stock: p.stock === '' ? '' : num(p.stock), size: String(p.size),
    light: String(p.light), water: String(p.water), pets: String(p.pets), about: String(p.about), photos: p.photos, avito: String(p.avito), variants: variantsOf(p.variants)
  }));
}

function shop() {
  const s = sheet(SHEET.settings), v = s.getRange(1, 1, s.getLastRow(), 2).getDisplayValues(), o = {};
  SETTINGS.forEach(x => { const r = v.find(y => y[0] === x[1]); o[x[0]] = r ? r[1] : x[2]; });
  return o;
}

function saveItem(it) {
  return locked(() => {
    const s = sheet(SHEET.catalog), name = cut(it.name, 120);
    if (!name) throw Error('Укажите название.');
    const old = it.id ? readItems().find(p => p.id === String(it.id)) : null;
    if (it.id && !old) throw Error('Это растение уже удалено из таблицы. Обновите страницу.');
    const row = old ? old.row : s.getLastRow() + 1;
    const v = {
      id: old ? old.id : 'p' + Date.now().toString(36), show: cut(it.show, 30) || 'нет', name: name, category: cut(it.category, 60),
      price: it.price === '' ? '' : num(it.price), stock: it.stock === '' || it.stock === undefined ? '' : num(it.stock),
      size: cut(it.size, 120), light: cut(it.light, 60), water: cut(it.water, 80), pets: cut(it.pets, 20), about: cut(it.about, 3000),
      photos: (it.photos || []).filter(u => /^https:\/\//.test(u)).slice(0, 10).join('\n'),
      avitoId: old ? old.avitoId : '', avito: old ? old.avito : '', updated: new Date(), variants: cut(it.variants, 1000)
    };
    s.getRange(row, 1, 1, COLS.length).setValues([COLS.map(c => safe(v[c[0]]))]);
    SpreadsheetApp.flush();
    return { items: readItems() };
  });
}

// Строка уходит на лист «Удалённые»: оттуда её можно вернуть, а синхронизация с Авито не добавит товар снова
function deleteItem(id, name) {
  return locked(() => {
    const old = readItems().find(p => p.id === String(id));
    // Название сверяем, чтобы устаревшая страница админки не удалила соседнюю строку
    if (!old || old.name !== String(name)) throw Error('Каталог изменился. Обновите страницу и повторите.');
    const ss = SpreadsheetApp.getActive(), s = sheet(SHEET.catalog);
    let bin = ss.getSheetByName(SHEET.removed);
    if (!bin) {
      bin = ss.insertSheet(SHEET.removed);
      bin.getRange(1, 1, 1, COLS.length).setValues([COLS.map(c => c[1])]).setFontWeight('bold').setBackground('#cfe4c4');
      bin.setFrozenRows(1);
      bin.getRange(2, col('avitoId'), bin.getMaxRows() - 1, 1).setNumberFormat('@');
    }
    const row = s.getRange(old.row, 1, 1, COLS.length).getValues()[0].map(safe);
    row[col('avitoId') - 1] = old.avitoId; row[col('updated') - 1] = new Date();
    bin.getRange(bin.getLastRow() + 1, 1, 1, COLS.length).setValues([row]);
    SpreadsheetApp.flush();
    s.deleteRow(old.row);
    SpreadsheetApp.flush();
    return { items: readItems() };
  });
}
function removedAvito() {
  const s = SpreadsheetApp.getActive().getSheetByName(SHEET.removed), n = s ? s.getLastRow() - 1 : 0, out = {};
  if (n > 0) s.getRange(2, col('avitoId'), n, 1).getValues().forEach(r => { if (r[0]) out[String(r[0])] = true; });
  return out;
}

function photoFolder() {
  const id = props().getProperty('PHOTOS');
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { console.warn(e.message); }
  const f = DriveApp.createFolder('Felix Plants: фото для сайта');
  props().setProperty('PHOTOS', f.getId());
  return f;
}

function savePhoto(data) {
  if (!data || data.length > 8e6) throw Error('Фото слишком большое.');
  return keepPhoto(Utilities.newBlob(Utilities.base64Decode(data), 'image/jpeg', 'plant-' + Date.now() + '.jpg'));
}
function keepPhoto(blob) {
  const f = photoFolder().createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { url: 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w1200' };
}

// ===== Заявки =====
function order(b) {
  if (b.website) return { number: '' }; // ловушка для спам-ботов
  const name = cut(b.name, 80), phone = cut(b.phone, 30), comment = cut(b.comment, 1000), digits = phone.replace(/\D/g, '');
  if (!name || digits.length < 10 || digits.length > 15) throw Error('Проверьте имя и телефон.');
  if (b.consent !== true) throw Error('Нужно согласие на обработку данных.');
  const cache = CacheService.getScriptCache(), rid = 'r_' + cut(b.requestId, 60);

  const saved = locked(() => {
    const done = cache.get(rid);
    if (done) return { number: done, repeat: true };
    const hits = Number(cache.get('p_' + digits) || 0);
    if (hits >= 5) throw Error('С этого номера уже много заявок. Позвоните мне или попробуйте через час.');

    // Цены берём из таблицы, а не из браузера покупателя
    const all = publicItems(), lines = [], total = {};
    let sum = 0, ask = false;
    (Array.isArray(b.items) ? b.items : []).slice(0, 50).forEach(x => {
      const p = all.find(i => i.id === String(x.id)), q = Math.min(99, Math.max(1, Math.floor(Number(x.qty)) || 1));
      if (!p) throw Error('Одно из растений уже снято с продажи. Обновите страницу и проверьте корзину.');
      let price = p.price, name = p.name;
      if (p.variants.length) {
        const v = p.variants.find(i => i.label === String(x.variant));
        if (!v) throw Error('«' + p.name + '»: варианты изменились. Обновите страницу и выберите заново.');
        price = v.price; name += ' (' + v.label + ')';
      }
      total[p.id] = (total[p.id] || 0) + q;
      if (p.stock !== '' && total[p.id] > p.stock) throw Error('«' + p.name + '»: в наличии ' + p.stock + ' шт.');
      sum += price * q; if (!price) ask = true;
      lines.push(name + ' × ' + q + ' = ' + (price ? price * q + ' ₽' : 'цена по запросу'));
    });
    if (!lines.length && !comment) throw Error('Напишите ваш вопрос.');

    const s = sheet(SHEET.orders), n = Number(props().getProperty('ORDER_NO') || 0) + 1, number = 'FP-' + n, row = s.getLastRow() + 1;
    const contact = cut(b.contact, 30), what = lines.join('\n') || 'Вопрос с сайта';
    s.getRange(row, 1, 1, ORDER_HEAD.length).setValues([[number, new Date(), 'Новая', name, phone, contact, what, sum, comment, 'отправляется'].map(safe)]);
    props().setProperty('ORDER_NO', String(n));
    cache.put(rid, number, 21600); cache.put('p_' + digits, String(hits + 1), 3600);
    return { number: number, text: [(lines.length ? 'Новая заявка ' : 'Вопрос ') + number, '', what, lines.length ? 'Итого: ' + sum + ' ₽' + (ask ? ' + позиции по запросу' : '') : '', '', 'Имя: ' + name, 'Телефон: ' + phone, 'Связь: ' + contact, comment ? 'Комментарий: ' + comment : ''].filter((x, i) => x || i === 1 || i === 4).join('\n') };
  });
  if (!saved.repeat) {
    const result = notify(saved.number, saved.text), s = sheet(SHEET.orders);
    const cell = s.getRange(1, 1, s.getLastRow(), 1).createTextFinder(saved.number).matchEntireCell(true).findNext();
    if (cell) s.getRange(cell.getRow(), ORDER_HEAD.length).setValue(result);
  }
  return { number: saved.number };
}

// Заявка уже в таблице, поэтому сбой уведомления её не потеряет
function notify(number, text) {
  const out = [], p = props(), token = p.getProperty('TG_TOKEN');
  if (token) {
    const r = tg(token, 'sendMessage', { chat_id: p.getProperty('TG_CHAT'), text: text });
    out.push(r.ok ? 'Telegram: отправлено' : 'Telegram: ' + r.description);
  } else out.push('Telegram не подключён');
  try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Felix Plants: ' + number, text); out.push('почта: отправлено'); } catch (e) { out.push('почта: ' + e.message); }
  return out.join('; ');
}

function tg(token, method, body) {
  try {
    return JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true }).getContentText());
  } catch (e) { return { ok: false, description: 'нет связи с Telegram' }; }
}

// ===== Авито =====
function avito(path, options) {
  const r = UrlFetchApp.fetch('https://api.avito.ru' + path, Object.assign({ muteHttpExceptions: true }, options)), code = r.getResponseCode();
  if (code === 401 || code === 403) throw Error('доступ отклонён (' + code + '). Проверьте ключи и то, что ваш тариф даёт доступ к API.');
  if (code !== 200) throw Error('сервис ответил ошибкой ' + code + ', попробуйте позже.');
  return JSON.parse(r.getContentText());
}

function syncAvito() {
  const p = props();
  if (!p.getProperty('AVITO_ID')) throw Error('сначала подключите Авито в меню.');
  const t = avito('/token', { method: 'post', payload: { grant_type: 'client_credentials', client_id: p.getProperty('AVITO_ID'), client_secret: p.getProperty('AVITO_SECRET') } });
  if (!t.access_token) throw Error('ключи не подошли: ' + (t.error_description || t.error || 'нет токена'));
  const ads = [];
  for (let page = 1; page <= 100; page++) {
    const r = avito('/core/v1/items?status=active&per_page=100&page=' + page, { headers: { Authorization: 'Bearer ' + t.access_token } });
    if (!Array.isArray(r.resources)) throw Error('неожиданный ответ, каталог не изменён.');
    r.resources.forEach(x => ads.push(x));
    if (r.resources.length < 100) break;
  }
  // Только раздел «Растения»: растения, мох и грунт. Остальные объявления на сайт не попадают
  const plants = ads.filter(a => a.category && /растени/i.test(a.category.name) && categoryOf(a.title));
  if (ads.length && !plants.length) return 'Активных объявлений: ' + ads.length + ', но в разделе «Растения» ничего нет. Каталог не изменён. Разделы: ' + [...new Set(ads.map(a => a.category && a.category.name))].join(', ');

  const fresh = [];
  const report = locked(() => {
    const s = sheet(SHEET.catalog), have = {}, live = {}, gone = removedAvito();
    readItems().forEach(i => { if (i.avitoId) have[i.avitoId] = i; });
    let added = 0, changed = 0, hidden = 0;
    const set = (row, k, v) => s.getRange(row, col(k)).setValue(safe(v));
    plants.forEach(a => {
      const id = String(a.id), old = have[id], price = Number(a.price) || '';
      if (live[id] || (gone[id] && !old)) return; // удалённое в админке не возвращаем
      live[id] = true;
      if (!old) {
        const v = { id: 'a' + id, show: 'да', name: cut(a.title, 120), category: categoryOf(a.title), price: price, avitoId: id, avito: a.url || '', updated: new Date() };
        s.getRange(s.getLastRow() + 1, 1, 1, COLS.length).setValues([COLS.map(c => safe(v[c[0]] === undefined ? '' : v[c[0]]))]);
        added++; fresh.push(id);
      } else {
        let ch = false;
        if (String(old.price) !== String(price)) {
          set(old.row, 'price', price); ch = true;
          // На Авито одна цена: она относится к первому варианту
          const v = variantsOf(old.variants);
          if (v.length && price) { v[0].price = price; set(old.row, 'variants', v.map(i => i.label + ' = ' + i.price).join('\n')); }
        }
        if (old.show === GONE.toLowerCase()) { set(old.row, 'show', 'да'); ch = true; }
        if (ch) { set(old.row, 'updated', new Date()); changed++; }
      }
    });
    // Скрытое вами вручную («нет») не трогаем
    Object.keys(have).forEach(id => { if (!live[id] && have[id].show === 'да') { set(have[id].row, 'show', GONE); hidden++; } });
    return 'Готово. Добавлено: ' + added + ', обновлено: ' + changed + ', скрыто: ' + hidden + '.';
  });
  const pics = avitoPhotos(plants);
  if (fresh.length) {
    const list = readItems().filter(i => fresh.includes(i.avitoId));
    notify('новое с Авито', 'С Авито на сайт добавлено:\n' + list.map(i => '• ' + i.name + (i.photos.length ? '' : ' (фото Авито не отдал, добавьте его в админке)')).join('\n'));
  }
  return report + (pics ? ' Фото добавлено: ' + pics + '.' : '');
}

// Фото и описание для товаров без фото: сначала из ответа API, иначе со страницы самого объявления.
// Авито может не пустить на страницу. Тогда останавливаемся до следующего часа, ничего не обходим
function avitoPhotos(ads) {
  const byId = {}; ads.forEach(a => { byId[String(a.id)] = a; });
  let done = 0;
  for (const i of readItems().filter(i => byId[i.avitoId] && !i.photos.length).slice(0, 5)) {
    const a = byId[i.avitoId];
    let pic = '', about = a.description || '';
    try {
      const first = Array.isArray(a.images) && a.images[0];
      pic = typeof first === 'string' ? first : first ? first.url || Object.values(first).filter(v => /^https:/.test(v)).pop() || '' : '';
      if (!pic) {
        if (!/^https:\/\/www\.avito\.ru\//.test(a.url || '')) continue;
        const r = UrlFetchApp.fetch(a.url, { muteHttpExceptions: true });
        if (r.getResponseCode() !== 200) break;
        const html = r.getContentText();
        pic = meta(html, 'og:image'); about = about || meta(html, 'og:description');
      }
      if (!/^https:\/\/[a-z0-9.-]+\.avito\.(st|ru)\//i.test(pic)) break;
      const img = UrlFetchApp.fetch(pic, { muteHttpExceptions: true }), blob = img.getBlob();
      if (img.getResponseCode() !== 200 || !/^image\//.test(blob.getContentType()) || blob.getBytes().length < 3000) continue;
      const url = keepPhoto(blob.setName('avito-' + i.avitoId)).url; // копия на вашем Диске не пропадёт вместе с объявлением
      locked(() => {
        const now = readItems().find(x => x.avitoId === i.avitoId);
        if (!now || now.photos.length) return;
        const s = sheet(SHEET.catalog);
        s.getRange(now.row, col('photos')).setValue(url);
        if (about && !now.about) s.getRange(now.row, col('about')).setValue(safe(cut(about, 1500)));
        done++;
      });
    } catch (e) { console.warn('Фото Авито: ' + e.message); break; }
  }
  return done;
}
function meta(html, name) {
  const tag = (html.match(/<meta\b[^>]*>/gi) || []).find(t => t.includes('"' + name + '"')) || '';
  return ((tag.match(/content="([^"]*)"/i) || [])[1] || '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

