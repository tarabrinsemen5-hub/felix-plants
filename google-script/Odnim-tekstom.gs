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


// ===== Страницы сайта =====
const PAGES = {};
PAGES.Admin = [
'<!DOCTYPE html>',
'<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Каталог: управление</title>',
'<style>:root{color-scheme:light;--wall:#c9dcae;--wall2:#e4ebd0;--paper:#fafaf0;--ink:#22351f;--soft:#55664b;--main:#3a6b35;--main2:#264d28;--white:#fff;--leaf:#4a7a3d;--sun:#e8edba;--head:Alegreya,Georgia,serif;--ease:cubic-bezier(.2,.8,.2,1)}',
'*{box-sizing:border-box;min-width:0}',
'[hidden]{display:none!important}',
'html{scroll-behavior:smooth;scroll-padding-top:76px}',
'body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 "Golos Text","Segoe UI",sans-serif;overflow-x:clip}',
'h1,h2,h3{font-family:var(--head);line-height:1.08;letter-spacing:-.01em;margin:0;text-wrap:balance}',
'h1{font-size:clamp(44px,5.8vw,84px);line-height:.98}h2{font-size:clamp(34px,4.2vw,56px)}h3{font-size:23px;line-height:1.2}',
'p{margin:0;text-wrap:pretty}img,svg{display:block;max-width:100%}a{color:inherit}',
'button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}',
':focus-visible{outline:3px solid var(--main);outline-offset:3px}',
'.vh,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
'.skip:focus{position:fixed;z-index:20;top:8px;left:8px;background:#fff;padding:12px}',
'.wrap{max-width:1240px;margin:auto}.band{padding:clamp(56px,8vw,110px) max(5vw,16px)}',
'.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 20px;border:0;border-radius:12px;background:var(--main);color:#fff;font-weight:600;text-decoration:none;transition:background .2s,transform .2s var(--ease)}',
'.btn:hover{background:var(--main2)}.btn:active{transform:scale(.96)}.btn:disabled{opacity:.55;cursor:default}.big{min-height:54px;padding-inline:28px}',
'.link{font-weight:600;text-underline-offset:5px;padding:10px 0}.row{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}',
'',
'.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:24px;padding:10px max(5vw,16px);background:var(--wall)}',
'.logo{font:700 20px/1.1 var(--head);text-decoration:none;margin-right:auto}',
'.top nav{display:flex;gap:22px}.top nav a{text-decoration:none;padding:10px 0;font-weight:500;background:linear-gradient(var(--ink),var(--ink)) 0 80%/0 2px no-repeat;transition:background-size .3s var(--ease)}.top nav a:hover{background-size:100% 2px}',
'#cartCount{min-width:24px;padding:0 6px;border-radius:12px;background:#fff;color:var(--main2);text-align:center;line-height:24px;font-size:14px}',
'.bump{animation:bump .45s var(--ease)}@keyframes bump{40%{transform:scale(1.5)}}',
'',
'.hero{position:relative;background:var(--wall);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:3vw;padding:0 max(5vw,16px);overflow:hidden;min-height:min(720px,calc(100vh - 64px))}',
'.hero-text{align-self:center;display:grid;gap:22px;padding:40px 0 96px;position:relative;z-index:2;animation:in .8s var(--ease) both}.hero-text p{font-size:19px;max-width:34em}',
'@keyframes in{from{opacity:0;transform:translateY(24px)}}',
'.grow .leaves{transform-origin:100px 182px;animation:grow 1.3s var(--ease) both;animation-delay:var(--g)}@keyframes grow{from{transform:scale(.1,0)}}',
'.lean{transform-origin:100px 182px;transform:rotate(var(--lean,0deg));transition:transform .9s var(--ease)}',
'.sway{animation:sway 5s ease-in-out infinite alternate;animation-delay:var(--d);animation-play-state:paused}',
'.scene .sway,.item:hover .sway,.care-pic .sway,.modal .sway{animation-play-state:running}',
'@keyframes sway{from{transform:rotate(-1.8deg)}to{transform:rotate(2.6deg)}}',
'',
'.catalog .wrap{display:grid;gap:22px}',
'.demo{background:var(--sun);padding:12px 16px;border-radius:12px;justify-self:start}',
'.tools{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:end}.pick{display:grid;gap:4px;font-size:15px;color:var(--soft)}',
'.search{flex:1 1 220px}input:not([type=checkbox]),select,textarea{width:100%;min-height:48px;padding:10px 14px;border:1.5px solid #9fb0a5;border-radius:12px;background:#fff;color:var(--ink);font-size:16px}',
'input:hover,select:hover,textarea:hover{border-color:var(--ink)}input[type=checkbox]{width:22px;height:22px;flex:none;margin:0;accent-color:var(--main)}',
'.check{display:flex;gap:10px;align-items:center;min-height:48px}',
'.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{min-height:44px;padding:8px 16px;border:0;border-radius:12px;background:var(--wall2);transition:background .2s}.chips button:hover{background:var(--wall)}.chips [aria-pressed=true]{background:var(--ink)!important;color:#fff}',
'.status{color:var(--soft)}.status:empty{display:none}',
'.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:36px 22px}',
'.item{display:flex;flex-direction:column;gap:12px}',
'.pic{position:relative;display:block;width:100%;aspect-ratio:4/5;padding:0;border:0;border-radius:18px;overflow:hidden;background:var(--c,var(--wall2))}',
'.pic img{width:100%;height:100%;object-fit:cover;transition:transform .7s var(--ease)}.pic svg{position:absolute;inset:auto 8% 0;width:84%;height:94%;transition:transform .7s var(--ease);transform-origin:50% 100%}',
'.item:hover .pic img,.item:hover .pic svg{transform:scale(1.05)}',
'.item h3 button{all:unset;cursor:pointer}.item h3 button:focus-visible{outline:3px solid var(--main)}.item small{font-size:15px;color:var(--soft)}',
'.buy{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto}.price{font:600 21px "Golos Text","Segoe UI",sans-serif;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.01em;white-space:nowrap}',
'.fly{position:fixed;z-index:30;width:26px;height:40px;pointer-events:none}',
'',
'.steps{background:var(--main);color:#fff}.steps ol{list-style:none;counter-reset:s;margin:44px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(24px,5vw,72px)}',
'.steps li{counter-increment:s;display:grid;align-content:start;gap:10px;border-top:3px solid var(--wall);padding-top:20px}.steps li::before{content:counter(s);font:700 56px/1 var(--head);color:var(--wall)}.steps h3{font-size:24px}',
'.care{background:var(--leaf);color:#fff}.care-in{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:6vw;align-items:center}.care-pic{background:var(--wall);border-radius:24px;padding:32px 24px 0}.care-pic svg{width:100%}',
'.care dl{margin:32px 0 0;display:grid;gap:20px}.care dl div{display:grid;grid-template-columns:130px 1fr;gap:20px}.care dt{font:600 18px/1.4 var(--head);color:var(--sun)}.care dd{margin:0;max-width:56ch}',
'.contact{background:var(--wall)}.contact-in{display:grid;grid-template-columns:1fr 1fr;gap:6vw}.contact-in>div{display:grid;gap:20px;align-content:start}.ways{list-style:none;padding:0;margin:0;font:600 20px var(--head);display:grid;gap:12px}',
'.form{display:grid;gap:14px}.form label:not(.check){display:grid;gap:5px;font-weight:500}.form textarea{min-height:96px;resize:vertical}.contact .form{background:#fff;border-radius:24px;padding:clamp(20px,3vw,36px)}',
'.check{font-size:15px}.err{color:#a81d1d;font-weight:500}.err:empty{display:none}[aria-invalid=true]{border-color:#c22!important}.trap{position:absolute;left:-9999px}',
'.done{display:grid;gap:12px;justify-items:center;text-align:center;padding:20px 0}.done svg{width:150px}.done .leaves{transform-origin:100px 182px;animation:grow 1.2s var(--ease) both}',
'.foot{padding:28px max(5vw,16px);background:var(--ink);color:#fff}.foot .wrap{display:flex;flex-wrap:wrap;gap:10px 28px}.foot a{margin-left:auto}',
'',
'dialog{border:0;padding:0;color:var(--ink);background:#fff}dialog::backdrop{background:#0f2a1aa6;animation:fade .3s}@keyframes fade{from{opacity:0}}',
'.x{width:44px;height:44px;border:0;border-radius:12px;background:var(--wall2);font-size:26px;line-height:1;flex:none}',
'.modal{width:min(940px,calc(100vw - 24px));max-height:calc(100dvh - 24px);border-radius:24px;overflow:auto}.modal[open]{animation:in .45s var(--ease)}',
'.modal-in{display:grid;grid-template-columns:1fr 1fr}.modal .pic{border-radius:0;height:100%;min-height:420px}.info{padding:28px;display:grid;gap:16px;align-content:start}.info header{display:flex;gap:12px;justify-content:space-between}.info h2{font-size:30px}.info p{white-space:pre-line}',
'.facts{margin:0;display:grid;gap:8px}.facts div{display:grid;grid-template-columns:110px 1fr;gap:12px}.facts dt{color:var(--soft)}.facts dd{margin:0;font-weight:500}',
'.thumbs{display:flex;gap:8px;flex-wrap:wrap}.thumbs button{padding:0;border:0;border-radius:10px;overflow:hidden;width:60px;height:60px}.thumbs img{width:100%;height:100%;object-fit:cover}',
'.drawer{margin:0 0 0 auto;width:min(460px,100vw);max-width:none;height:100dvh;max-height:none;padding:20px;overflow:auto}.drawer[open]{animation:slide .45s var(--ease)}@keyframes slide{from{transform:translateX(100%)}}',
'.drawer-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.drawer h2{font-size:28px}',
'.line{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #d5ddd7}.line .pic{border-radius:10px;aspect-ratio:1}.qty{display:flex;align-items:center;gap:6px}.qty button{width:44px;height:44px;border:0;border-radius:10px;background:var(--wall2);font-size:20px}.qty span{min-width:20px;text-align:center}',
'.total{display:flex;justify-content:space-between;font:600 21px "Golos Text","Segoe UI",sans-serif;padding:18px 0}',
'.page{max-width:760px;margin:auto;padding:40px 16px 80px;display:grid;gap:18px}.page h1{font-size:36px}.page h2{font-size:22px;margin-top:12px}',
'',
'@media(max-width:860px){.top nav{display:none}.hero{grid-template-columns:minmax(0,1fr);min-height:0}.hero-text{padding:32px 0 8px}.scene{margin-inline:-6px}.contact-in,.care-in,.modal-in{grid-template-columns:minmax(0,1fr)}.modal .pic{min-height:0;height:auto;aspect-ratio:1}.care-pic{max-width:340px}}',
'@media(max-width:640px){.steps ol{grid-template-columns:minmax(0,1fr)}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px}.item h3{font-size:16px}.buy{flex-direction:column;align-items:stretch}.price{font-size:18px}.care dl div{grid-template-columns:minmax(0,1fr);gap:2px}.pick{flex:1 1 140px}.foot a{margin-left:0}}',
'@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}.js .grow-in .pic{clip-path:none}}',
'.js .grow-in .pic{clip-path:inset(100% 0 0 0)}.js .grow-in.on .pic{clip-path:inset(-60px);transition:clip-path .9s var(--ease) var(--r,0s),transform .5s var(--ease),box-shadow .5s}',
'.vars{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.vars legend{padding:0 0 8px;color:var(--soft)}.vars label{position:relative}.vars input[type=radio]{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0}.vars span{display:grid;padding:8px 14px;min-height:44px;border:2px solid #a9c3a4;border-radius:12px;cursor:pointer}.vars input:checked+span{border-color:var(--main);background:var(--wall2)}.vars input:focus-visible+span{outline:3px solid var(--main);outline-offset:2px}',
'@media(max-width:760px){.services li{grid-template-columns:minmax(0,1fr) auto}.services li p{grid-column:1/-1}}',
'@media(prefers-reduced-motion:reduce){.js .grow-in .pic{clip-path:none}}',
'.modal .pic img{object-fit:contain;background:#0d120f}@media(min-width:861px){.modal .pic img{position:absolute;inset:0}}',
'',
'/* ===== Настоящие фото, мягкий свет, спокойные природные цвета ===== */',
':root{--wall:#cdd9ba;--wall2:#e3e9d6;--paper:#f6f6ee;--ink:#1f2d1d;--soft:#53614c;--main:#37602f;--main2:#26471f;--night:#141d15;',
'--grain:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .2 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .55 -.2\'/%3E%3C/filter%3E%3Crect width=\'260\' height=\'260\' filter=\'url(%23n)\' opacity=\'.3\'/%3E%3C/svg%3E")}',
'body{background:var(--grain) var(--paper)}',
'.top{background:#f3f5eaf2;padding-block:7px}',
'.logo{display:flex;align-items:center;gap:12px;font-size:27px}.logo img,.foot img{border-radius:50%;flex:none}',
'.pic{border-radius:14px}.item h3{font-size:24px}.price{font-size:21px}.info h2{font-size:36px}',
'.item .pic{box-shadow:0 22px 34px -24px #1a2616b3}',
'',
'/* Заставка: размытая комната на фоне, резкое фото справа, шевелящиеся тени листвы */',
'.hero{isolation:isolate;background:#dfe6cf;min-height:min(780px,calc(100vh - 74px))}',
'.haze{position:absolute;z-index:-3;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);max-width:none;object-fit:cover;filter:blur(28px) saturate(1.1)}',
'.hero::before{content:"";position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#f3f5e8f2 0,#f3f5e8d9 38%,#f3f5e800 68%)}',
'.hero-text{padding:48px 0 64px}.hero-text p{font-size:20px}',
'.photo{position:absolute;z-index:-1;inset:0 0 0 auto;width:min(54%,900px);-webkit-mask:linear-gradient(90deg,transparent 0,#000 26%);mask:linear-gradient(90deg,transparent 0,#000 26%)}',
'.photo img,.photo canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 72%}',
'.shade{position:absolute;inset:-8%;z-index:-1;opacity:.17;mix-blend-mode:multiply;pointer-events:none;filter:blur(9px);animation:shade 13s ease-in-out infinite alternate;-webkit-mask:linear-gradient(90deg,#000 30%,transparent 62%);mask:linear-gradient(90deg,#000 30%,transparent 62%)}.shade svg{width:100%;height:100%}.shade .sway{animation:none}',
'@keyframes shade{from{transform:translate(-10px,-8px) rotate(-.8deg)}to{transform:translate(22px,12px) rotate(1.1deg)}}',
'',
'/* О коллекции */',
'.story{background:var(--grain) #e6ebd9}.story-in{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:6vw;align-items:center}.story-text{display:grid;gap:20px;font-size:19px}.story-text .btn{justify-self:start}',
'.collage{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}',
'.collage .pic{aspect-ratio:auto;box-shadow:0 30px 50px -28px #1a2616cc}.collage .pic:nth-child(1){grid-area:1/3/2/13;aspect-ratio:1/1}.collage .pic:nth-child(2){grid-area:2/1/3/10;aspect-ratio:2/1;margin-top:-22%;z-index:1;outline:8px solid #e6ebd9}',
'blockquote{margin:8px 0 0;font:600 30px/1.15 Caveat,"Segoe Print",cursive;color:var(--main)}blockquote p::before{content:"«"}blockquote p::after{content:"»"}blockquote footer{font:15px/1.4 "Golos Text",sans-serif;color:var(--soft);margin-top:8px}',
'',
'/* Тёмные разделы: чёрный фон съёмки растворяется в фоне страницы */',
'.steps,.care,.turn{position:relative;overflow:hidden;isolation:isolate;background:var(--night);color:#f2f4e8}',
'.steps .photo{clip-path:inset(0 0 0 4px);width:min(46%,620px);mix-blend-mode:lighten;-webkit-mask:linear-gradient(90deg,transparent 2%,#000 28%,#000 86%,transparent 98%),linear-gradient(transparent,#000 16%,#000 90%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 2%,#000 28%,#000 86%,transparent 98%) intersect,linear-gradient(transparent,#000 16%,#000 90%,transparent)}.steps .photo img,.steps .photo canvas{object-position:50% 30%}',
'.steps ol{grid-template-columns:minmax(0,1fr);gap:34px;max-width:600px;margin-top:40px}.steps li{grid-template-columns:64px minmax(0,1fr);gap:4px 12px;border:0;padding:0}.steps li::before{grid-row:1/3;color:#a9c98a;font-size:54px}.steps li>*{grid-column:2}.steps h3{font-size:28px}',
'.care-in{grid-template-columns:minmax(0,5fr) minmax(0,6fr)}.care-pic{padding:0;border-radius:0;background:none;mix-blend-mode:lighten;margin-block:-60px}.care-pic img{width:100%;-webkit-mask:radial-gradient(48% 50% at 50% 50%,#000 60%,transparent);mask:radial-gradient(48% 50% at 50% 50%,#000 60%,transparent)}',
'.care dt{font-size:23px;line-height:1.25;color:#c3dba6}',
'',
'.services ul{list-style:none;margin:36px 0 0;padding:0}.services li{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,4fr) minmax(0,2fr) auto;gap:8px 28px;align-items:center;padding:22px 0;border-top:1px solid #37602f55}.services li:first-child{border:0}.services h3{font-size:27px}.services strong{font:600 21px "Golos Text","Segoe UI",sans-serif}',
'.contact{position:relative;overflow:hidden;isolation:isolate;background:#dfe6cf}.contact::before{content:"";position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#f3f5e8eb,#f3f5e88c)}.contact .form{border-radius:18px;box-shadow:0 30px 60px -36px #1a2616b3}',
'.foot{background:var(--night)}.foot .wrap{align-items:center}',
'.done img{border-radius:50%}',
'',
'@media(min-width:861px){.modal .pic img{position:absolute;inset:0}}',
'.modal .pic{border-radius:0}.modal .pic img{object-fit:contain;background:#0d120f}',
'@media(max-width:860px){',
'.hero::before{background:linear-gradient(#f3f5e8f2 0,#f3f5e8d0 40%,#f3f5e800 70%)}.hero-text{padding:44px 0 0}.hero-text h1{max-width:8.5em}',
'.hero .photo{position:relative;width:auto;margin:-24px calc(-1*max(5vw,16px)) 0;aspect-ratio:1/1.12;-webkit-mask:linear-gradient(transparent 0,#000 24%);mask:linear-gradient(transparent 0,#000 24%)}',
'.story-in,.care-in{grid-template-columns:minmax(0,1fr);gap:40px}.care-pic{margin:-40px auto 0}',
'.steps{padding-bottom:0}.steps .photo{position:relative;width:auto;max-width:480px;aspect-ratio:1/1.2;margin:8px auto 0}}',
'@media(max-width:760px){.services li{grid-template-columns:minmax(0,1fr) auto}.services li p{grid-column:1/-1}}',
'@media(max-width:640px){.logo img{width:50px;height:50px}.logo{font-size:23px}.item h3{font-size:20px}.price{font-size:18px}.collage .pic:nth-child(2){outline-width:5px}}',
'',
'/* Объёмные карточки */',
'.item .pic{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}',
'.item .pic::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(60% 50% at calc(50% - var(--mx,0px)*8) calc(50% - var(--my,0px)*8),#fff8dc40,transparent)}',
'.js .grow-in.on .pic.tilt{transition:transform .12s linear,box-shadow .5s;box-shadow:0 44px 50px -26px #1a2616cc}.pic.tilt::after{opacity:1}',
'.item .pic.tilt img{transform:scale(1.12) translate(var(--mx),var(--my));transition:transform .12s linear}',
'.item .pic>*{pointer-events:none}',
'',
'/* Растение вблизи */',
'.turn{position:relative;min-height:min(860px,calc(100vh - 74px));display:grid;align-items:center}.turn .wrap{width:100%}',
'.turn-text{display:grid;gap:22px;justify-items:start;font-size:19px;max-width:min(46%,540px)}.note{font-size:15px;color:#bcc7b0}.note a{color:inherit}',
'.stage{position:absolute;inset:0 0 0 auto;width:min(50%,760px);-webkit-mask:linear-gradient(90deg,transparent 0,#000 16%);mask:linear-gradient(90deg,transparent 0,#000 16%)}',
'.stage img,.stage canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%}',
'.stage canvas{cursor:grab;touch-action:pan-y;opacity:0}.stage canvas:active{cursor:grabbing}.stage canvas:focus-visible{outline-offset:-6px}.stage.ready canvas{opacity:1}',
'.hint{white-space:nowrap;position:absolute;z-index:1;bottom:22px;left:50%;translate:-50% 0;padding:8px 18px;border-radius:12px;background:#0b120cb3;color:#f2f4e8;font-size:16px;pointer-events:none;transition:opacity .4s}.hint::before{content:"↔";margin-right:10px}.used .hint,.fail .hint,.stage:not(.ready) .hint{opacity:0}',
'.zoom{position:absolute;z-index:1;right:16px;bottom:16px;display:grid;gap:8px}.zoom button{width:48px;height:48px;border:0;border-radius:12px;background:#0b120cb3;color:#fff;font-size:26px;line-height:1}.zoom button:hover{background:#0b120c}',
'@media(max-width:860px){.turn{padding-bottom:0}.turn-text{max-width:none}.stage{position:relative;order:2;width:auto;margin:20px calc(-1*max(5vw,16px)) 0;aspect-ratio:1/1.12;-webkit-mask:linear-gradient(transparent 0,#000 14%);mask:linear-gradient(transparent 0,#000 14%)}}</style>',
'<style>.page{max-width:900px}.adm{display:grid;grid-template-columns:72px 1fr auto;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid #d5ddd7}.adm .pic{aspect-ratio:1;border-radius:10px}.off .pic,.off>div:nth-child(2){opacity:.55}.acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}.acts p{margin:0;font-weight:500;flex-basis:100%;text-align:right}.ask{max-width:270px}.btn.del{background:#fff;color:#a81d1d;box-shadow:inset 0 0 0 1px #d9a5a5}.btn.del:hover{background:#a81d1d;color:#fff}@media(max-width:640px){.adm{grid-template-columns:72px 1fr}.acts{grid-column:1/-1;justify-content:flex-start;max-width:none}.acts p{text-align:left}}.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.modal form{padding:24px}.ph{position:relative}.ph .x{position:absolute;right:-6px;top:-6px;width:32px;height:32px;font-size:18px}.ph img{width:84px;height:84px;object-fit:cover;border-radius:10px}@media(max-width:560px){.two{grid-template-columns:1fr}}</style></head>',
'<body><main class="page">',
'<div class="drawer-head"><h1>Мои растения</h1><button class="btn" id="new" type="button" hidden>Добавить</button></div>',
'<form id="login" class="form"><label for="key">Пароль админки<input id="key" type="password" autocomplete="current-password" required></label><p>Пароль показывает меню «Felix Plants» в вашей Google Таблице.</p><button class="btn big">Войти</button></form>',
'<p class="err" id="err" role="alert"></p><p class="status" id="msg" role="status"></p><div id="list"></div></main>',
'<dialog class="modal" id="edit" aria-label="Растение"><form id="f" class="form"></form></dialog>',
'<script>// Название, телефон, город и ссылки меняются в Google Таблице, на листе «Настройки».',
'// apiUrl нужен, только если сайт стоит на отдельном хостинге: вставьте адрес веб-приложения (…/exec).',
'window.SHOP = { apiUrl: "__API_URL__", hosted: true, name: "Felix Plants", slogan: "Продаю то, что люблю сам", city: "Барнаул", address: "проспект Ленина, 45", phone: "", telegram: "FelixBeato", channel: "felixplants",',
'  avito: "https://www.avito.ru/user/fe97490f22421a51a1a1f8d8c34be269/profile", rating: "5,0 на Авито по 25 отзывам", delivery: "СДЭК, Почта России, 5post", owner: "", email: "" };',
'</script><script>// Рисованные растения: заставка на главной и замена, пока у товара нет фото.',
'(() => {',
'  // Мягкие переливы цвета: общий набор градиентов на страницу',
'  const defs = document.createElementNS("http://www.w3.org/2000/svg", "svg"), known = new Set();',
'  defs.setAttribute("aria-hidden", "true"); defs.style.cssText = "position:absolute;width:0;height:0"; document.body.append(defs);',
'  const mix = (h, to, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, "0")).join("");',
'  const G = h => {',
'    const id = "g" + h.slice(1);',
'    if (!known.has(id)) { known.add(id); defs.insertAdjacentHTML("beforeend", `<linearGradient id="${id}" x1=".1" y1="1" x2=".8" y2="0"><stop stop-color="${mix(h, 0, .28)}"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${mix(h, 255, .24)}"/></linearGradient>`); }',
'    return `url(#${id})`;',
'  };',
'  const wob = n => Math.sin(n * 12.9898) * .5 + Math.sin(n * 4.1) * .5; // ровная «случайность» от -1 до 1',
'  const f = n => n.toFixed(1);',
'  const g = (x, y, a, s, body, d = 0) =>',
'    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s.toFixed(2)})"><g class="sway" style="--d:${d.toFixed(1)}s">${body}</g></g>`;',
'  // Лист: две половины вокруг изогнутой жилки, боковые жилки и блик. Растёт вверх из точки 0,0.',
'  const leaf = (w, l, a = "#4c9a4f", b = "#2c7040", v = "#b9dfa0") => {',
'    const half = s => `M0 0C${f(s * w * .95)} ${f(-l * .08)} ${f(s * w * 1.1)} ${f(-l * .6)} ${f(s * w * .14)} ${f(-l * .94)}Q${f(s * w * .05)} ${f(-l * .99)} 0 ${f(-l)}Q${f(w * .1)} ${f(-l * .5)} 0 0Z`;',
'    const side = [.2, .36, .52, .68].map(k => [1, -1].map(s => `M${f(w * .05)} ${f(-l * k)}Q${f(s * w * .36)} ${f(-l * (k + .05))} ${f(s * w * .66 * (1 - k * .45))} ${f(-l * (k + .17))}`).join("")).join("");',
'    return `<path fill="${G(a)}" d="${half(1)}"/><path fill="${G(b)}" d="${half(-1)}"/>` + (v === "none" ? "" :',
'      `<path d="${side}" stroke="${v}" stroke-width=".8" stroke-opacity=".38" fill="none"/><path d="M0 0Q${f(w * .1)} ${f(-l * .5)} 0 ${f(-l * .96)}" stroke="${v}" stroke-width="1.5" stroke-opacity=".8" fill="none" stroke-linecap="round"/>',
'      <path fill="#fff" fill-opacity=".17" d="M${f(w * .24)} ${f(-l * .2)}C${f(w * .7)} ${f(-l * .26)} ${f(w * .72)} ${f(-l * .6)} ${f(w * .24)} ${f(-l * .84)}C${f(w * .46)} ${f(-l * .56)} ${f(w * .42)} ${f(-l * .36)} ${f(w * .24)} ${f(-l * .2)}Z"/>`);',
'  };',
'  const pots = { forest: ["#3f7d57", "#1c4a30", "#a7d0b1"], clay: ["#c67a54", "#7e4128", "#f0bf9f"], white: ["#f3efe4", "#b4b39f", "#ffffff"], lime: ["#a9c65a", "#66822b", "#e6f3b4"] };',
'  // Горшок с объёмом, внутри видна земля',
'  const pot = c => {',
'    const [m, d, l] = pots[c] || pots.forest;',
'    return `<path fill="${G(m)}" d="M56 186Q58 228 69 250Q100 263 131 250Q142 228 144 186Z"/><path fill="${d}" fill-opacity=".42" d="M116 188H144Q142 228 131 250Q121 255 108 257Q124 224 116 188Z"/><path d="M68 204Q71 228 79 244" stroke="${l}" stroke-width="6" stroke-opacity=".6" stroke-linecap="round" fill="none"/>',
'    <path fill="${d}" fill-opacity=".3" d="M55 192Q100 212 145 192V200Q100 220 56 200Z"/><path fill="${G(m)}" d="M50 180V190A50 11 0 0 0 150 190V180Z"/><path fill="${d}" fill-opacity=".32" d="M120 188Q142 185 150 180V190Q144 196 122 200Z"/><ellipse cx="100" cy="180" rx="50" ry="10" fill="${mix(m, 255, .3)}"/><ellipse cx="100" cy="181" rx="43" ry="7" fill="#46321f"/>',
'    <g fill="#8d6b49"><circle cx="72" cy="181" r="2"/><circle cx="86" cy="185" r="2.4"/><circle cx="118" cy="184" r="2"/><circle cx="129" cy="180" r="2.2"/></g><g fill="#d8c6a3"><circle cx="80" cy="179" r="1.6"/><circle cx="110" cy="186" r="1.7"/><circle cx="124" cy="183" r="1.4"/></g>`;',
'  };',
'  const stem = (d, w = 4, c = "#5a8f4c") => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;',
'  const mHalf = "M0 0C14 14 44 10 52-12L20-20L58-25C63-37 61-44 57-52L19-40L53-62C49-74 43-81 35-88L14-60L27-94C18-102 8-107 0-113Z";',
'  const mon = `<path fill="${G("#4b9a55")}" stroke="#4b9a55" stroke-width="4" stroke-linejoin="round" d="${mHalf}"/><path transform="scale(-1 1)" fill="${G("#2b7044")}" stroke="#2b7044" stroke-width="4" stroke-linejoin="round" d="${mHalf}"/><path d="M0 0V-104M0-14L38-10M0-14L-38-10M0-34L42-40M0-34L-42-40M0-54L36-72M0-54L-36-72" stroke="#c4e6ae" stroke-width="1.5" stroke-opacity=".8" fill="none"/>`;',
'  // Ветка замиокулькаса изгибается под своим весом, листочки сидят парами и чуть вразнобой',
'  const zam = (list, w, l, steps = [.24, .36, .48, .6, .72, .84]) => list.map(([a, h, pal], i) => {',
'    const bend = a * .62 + wob(i + 3) * 9, X = t => bend * t * t, Y = t => -h * t, tilt = t => Math.atan2(2 * bend * t, h) * 57.3;',
'    const pairs = steps.map((t, k) => {',
'      const s = .74 + .34 * Math.sin(Math.PI * t), q = i * 7 + k;',
'      return `<g transform="translate(${f(X(t))} ${f(Y(t))}) rotate(${f(tilt(t))})"><g transform="rotate(${f(-56 + t * 14 + wob(q) * 8)}) scale(${s.toFixed(2)})">${leaf(w, l, pal[1], pal[0], pal[2])}</g><g transform="rotate(${f(56 - t * 14 + wob(q + 50) * 8)}) scale(${s.toFixed(2)})">${leaf(w, l, pal[0], pal[1], pal[2])}</g></g>`;',
'    }).join("");',
'    return g(100 + a * .22, 182, a * .62, 1, stem(`M0 0Q0 ${f(-h * .5)} ${f(bend)} ${-h}`, 5.5, pal[3]) + pairs + `<g transform="translate(${f(bend)} ${-h + 3}) rotate(${f(tilt(1))})">${leaf(w * .85, l * .9, pal[0], pal[1], pal[2])}</g>`, -i * .8);',
'  }).join("");',
'  const dark = ["#4a625a", "#25382f", "#a9c2b4", "#2f4238"], red = ["#d4475a", "#8e2138", "#ffc6c4", "#7d2a3a"], gold = ["#e9bf62", "#c4853f", "#fff0c4", "#a37a3c"], lime = ["#b4d253", "#73a53b", "#f0f8bd", "#6f913e"];',
'  const draw = {',
'    raven: () => zam([[-52, 104, dark], [54, 100, dark], [-32, 134, dark], [34, 128, dark], [-9, 160, dark], [13, 150, dark]], 15, 38),',
'    akebono: () => zam([[-62, 90, dark], [62, 92, dark], [-38, 114, dark], [40, 112, dark], [-15, 142, red], [17, 148, red], [2, 104, gold]], 17, 42, [.3, .46, .62, .78]),',
'    zenzi: () => zam([[-46, 88, lime], [46, 92, lime], [-15, 122, lime], [18, 114, lime]], 22, 42, [.3, .45, .6, .76]),',
'    yellowvar: () => [[-34, 1], [32, -1]].map(([a, s], i) => g(100, 180, a, 1, stem("M0 0V-34", 6, "#86a74b") + `<g transform="translate(0 -28) scale(${s} 1)">${leaf(50, 128, "#69ad4c", "#458c42", "#e6f3b4")}<g transform="scale(.8 1)" fill="#f4e58c" fill-opacity=".9"><path d="M4-20C26-34 38-62 30-92Q22-62 4-48Z"/><path d="M-2-62C-20-72-26-88-16-104Q-14-86-2-78Z"/><path d="M10-98Q22-104 18-112Q12-108 8-104Z"/></g></g>`, -i)).join("") + `<ellipse cx="100" cy="174" rx="13" ry="15" fill="${G("#c3c987")}"/><path d="M92 168Q100 160 107 168" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>`,',
'    monstera: () => stem("M98 180Q92 130 58 112M100 180Q102 110 104 84M102 180Q116 140 150 124M100 180Q84 160 62 160") + g(104, 88, 4, .74, mon) + g(58, 114, -48, .6, mon, -1.4) + g(150, 126, 52, .6, mon, -2.6) + g(64, 160, -78, .36, mon, -.6),',
'    ficus: () => stem("M100 180Q96 110 102 40", 6, "#8a6a4f") + [[100, 160, -62], [100, 150, 58], [98, 128, -54], [98, 116, 52], [98, 96, -44], [99, 82, 42], [101, 60, -26], [102, 48, 20]].map(([x, y, a], i) => g(x, y, a, 1 - i * .035, leaf(30, 74, "#3f7d57", "#235240", "#e0a596"), -i * .5)).join("") + g(102, 42, 0, .6, leaf(11, 52, "#d9796a", "#b34a45", "#ffc3b5")),',
'    sansevieria: () => [[78, -17, 118], [122, 16, 124], [88, -7, 156], [113, 7, 148], [100, 0, 172], [70, -28, 84], [131, 28, 80]].map(([x, a, l], i) => g(x, 182, a, 1, leaf(18, l, "#e3cc6d", "#c9ab48", "none") + leaf(13, l - 9, "#4f9465", "#2f6b4a", "none") + [.25, .4, .55, .7].map(k => `<path d="M-6 ${f(-l * k)}Q0 ${f(-l * k - 6)} 6 ${f(-l * k)}" stroke="#a7d0a4" stroke-width="2.2" stroke-opacity=".8" fill="none"/>`).join(""), -i * .7)).join(""),',
'    calathea: () => [[-66, 74], [64, 78], [-40, 104], [38, 108], [-14, 122], [14, 100], [-84, 52], [84, 52]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${f(-l * .45)}`, 3, "#8c4a6b") + `<g transform="translate(0 ${f(-l * .38)})">` + leaf(34, l * .72, "#5aad67", "#35844f", "#eef6c4") + "</g>", -i * .6)).join(""),',
'    zamioculcas: () => zam([[-52, 98, ["#57a35a", "#2f7444", "#c4e6ae", "#5a8f4c"]], [54, 96, ["#57a35a", "#2f7444", "#c4e6ae", "#5a8f4c"]], [-30, 130, ["#4c9a4f", "#2c7040", "#c4e6ae", "#5a8f4c"]], [33, 126, ["#4c9a4f", "#2c7040", "#c4e6ae", "#5a8f4c"]], [-8, 156, ["#66b062", "#3a854c", "#d4efbd", "#5a8f4c"]], [13, 146, ["#66b062", "#3a854c", "#d4efbd", "#5a8f4c"]]], 13, 36),',
'    spathiphyllum: () => [[-70, 82], [70, 84], [-48, 104], [48, 106], [-24, 114], [24, 112], [0, 100]].map(([a, l], i) => g(100, 180, a, 1, leaf(22, l), -i * .5)).join("") + [[-15, 146], [11, 160], [34, 132]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${-l + 26}`, 3) + `<g transform="translate(0 ${-l + 30}) rotate(12)">${leaf(22, 46, "#fffdf4", "#e5e3d2", "none")}<rect x="-3" y="-30" width="6" height="25" rx="3" fill="#ecc95e"/></g>`, -i)).join(""),',
'    epipremnum: () => [[-58, 62], [58, 62], [-30, 82], [30, 84], [0, 92]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${f(-l * .4)}`, 3) + `<g transform="translate(0 ${f(-l * .32)})">${leaf(30, l * .72, "#74b85c", "#478f47", "#f0f8bd")}</g>`, -i * .6)).join("") +',
'      [[1, 60], [-1, 40]].map(([s, x], n) => `<g transform="translate(100 180) scale(${s} 1)">${stem(`M20 0Q${x} -16 ${x + 2} 24T${x - 2} 70`, 3)}${[[x - 2, -4, 60], [x + 2, 18, 140], [x + 3, 38, 80], [x, 56, 160], [x - 2, 72, 175]].map(([a, b, r], i) => g(a, b, r, .8, leaf(20, 34, "#7cbf60", "#4d974c", "#f0f8bd"), -i * .4 - n)).join("")}</g>`).join(""),',
'    cactus: () => `<g class="sway" style="transform-origin:100px 182px"><ellipse cx="100" cy="134" rx="54" ry="54" fill="${G("#529c62")}"/>` + [-36, -18, 0, 18, 36].map(x => `<path d="M100 80Q${100 + x * 2.2} 132 ${100 + x} 184" stroke="#2c6a43" stroke-width="2.5" stroke-opacity=".7" fill="none"/>` + [104, 126, 148, 166].map(y => { const cx = 100 + x * 1.12; return `<path d="M${cx - 5} ${y - 4}L${cx} ${y}L${cx + 5} ${y - 4}M${cx} ${y}V${y - 7}" stroke="#fff3cf" stroke-width="1.6" fill="none"/>`; }).join("")).join("") + `</g>` + [-50, -25, 0, 25, 50].map((a, i) => g(100, 82, a, 1, leaf(11, 32, "#f58aa4", "#dc5f80", "none"), -i * .3)).join("") + `<circle cx="100" cy="80" r="7" fill="#f8cf52"/>`',
'  };',
'  const kinds = Object.keys(draw);',
'  // Свисающая лиана: растёт сверху вниз',
'  const vine = (len, n, x = 0, k = 1) => {',
'    const X = t => Math.sin(t * 7 + x) * 13;',
'    const pts = Array.from({ length: 25 }, (_, i) => `${i ? "L" : "M"}${f(X(i / 24))} ${f(len * i / 24)}`).join("");',
'    return `<g transform="translate(${x} -6)"><g class="hang" style="--d:${f(-x / 40)}s">${stem(pts, 2.6, "#5f9450")}${Array.from({ length: n }, (_, i) => { const t = (i + .6) / n; return g(X(t), len * t, (i % 2 ? 118 : -118) + wob(i + x) * 24, (1.12 - t * .5) * k, leaf(23, 42, ["#74b85c", "#5ea653", "#8cc765"][i % 3], ["#478f47", "#367c42", "#5b9f4c"][i % 3], "#f0f8bd"), -i * .4); }).join("")}</g></g>`;',
'  };',
'  // Тень листвы на стене',
'  const shade = () => `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#285c33">${[[90, 120, 130, 2.1], [330, 20, 165, 1.7], [40, 430, 60, 2.2], [420, 470, 25, 1.9], [620, 90, 200, 2], [820, 420, -70, 2.3]].map(([x, y, a, s], i) => g(x, y, a, s, `<path d="${mHalf}"/><path transform="scale(-1 1)" d="${mHalf}"/>`, -i)).join("")}</g></svg>`;',
'  // Мох и грунт рисуются без горшка',
'  const dots = (n, x, y, w, h, colors, r) => Array.from({ length: n }, (_, i) => { const a = (i * 61.8) % 100 / 100, b = (i * 75.49 + 17) % 100 / 100; return `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * h).toFixed(1)}" r="${r * (.7 + (i % 4) * .2)}" fill="${colors[i % colors.length]}"/>`; }).join("");',
'  const goods = {',
'    moss: `<path fill="#4f8a34" d="M22 186Q18 150 46 150Q52 122 82 130Q100 104 124 128Q152 118 158 148Q184 152 178 186Z"/>${dots(70, 32, 140, 134, 44, ["#8fc246", "#6fa93a", "#b9dc62", "#3d7429"], 5)}<path fill="#dfeee2" fill-opacity=".75" d="M14 178H186L174 250Q172 258 164 258H36Q28 258 26 250Z"/>${dots(50, 38, 194, 124, 52, ["#8fc246", "#6fa93a", "#4f8a34"], 5)}<rect x="8" y="172" width="184" height="14" rx="6" fill="#fff"/><path d="M34 196L41 244" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,',
'    soil: `<path fill="#5b4636" d="M44 84Q100 72 156 84L166 246Q166 258 154 258H46Q34 258 34 246Z"/><path fill="#46352a" d="M120 78Q140 80 156 84L166 246Q166 258 154 258H122Q134 168 120 78Z"/>${dots(110, 46, 98, 106, 146, ["#8a6a4f", "#e8dcc4", "#c06a42", "#2f241d", "#a98e6c"], 4)}<path fill="#cfe3cf" d="M50 52Q72 60 84 78H116Q130 58 152 54L156 86Q100 74 44 86Z"/><path d="M78 78H122" stroke="#1f6a45" stroke-width="8" stroke-linecap="round"/><path d="M48 100L43 236" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/><path fill="#fff" d="M66 140H134V196H66Z"/><path fill="#2f8f57" d="M100 188C78 176 82 156 100 146C118 156 122 176 100 188Z"/><path fill="#1d6b43" d="M100 188C122 176 118 156 100 146Z"/>`',
'  };',
'  const plant = (kind, color = "forest") => goods[kind] ? `<g class="leaves">${goods[kind]}</g>` : `${pot(color)}<g class="leaves">${(draw[kind] || draw.zamioculcas)()}</g>`;',
'  const svg = (kind, color) => `<svg viewBox="-14 -4 228 268" aria-hidden="true">${plant(kind, color)}</svg>`;',
'  // Подбор рисунка по названию товара',
'  const names = [[/мох/i, "moss"], [/грунт|субстрат/i, "soil"], [/рав[еэ]н|raven/i, "raven"], [/бл[эе]к акебоно|пинк/i, "akebono"], [/елоу|yellow|вариегат/i, "yellowvar"], [/зензи|акебоно/i, "zenzi"],',
'    [/монстер/i, "monstera"], [/фикус/i, "ficus"], [/сансев|щучий/i, "sansevieria"], [/калате|марант|строманте/i, "calathea"],',
'    [/замиокул|долларов/i, "zamioculcas"], [/спатиф|антур/i, "spathiphyllum"], [/эпипремн|сциндапс|потос|хойя|плющ|филодендр/i, "epipremnum"], [/кактус|суккул|хаворт|эхевер|алоэ|молоча/i, "cactus"]];',
'  const guess = t => { const f = names.find(([r]) => r.test(t)); return f ? f[1] : kinds[[...String(t)].reduce((s, c) => s + c.charCodeAt(0), 0) % kinds.length]; };',
'',
'  window.PLANTS = {',
'    plant, svg, guess, shade, colors: Object.keys(pots),',
'    demo: [',
'  { "id": "a8322826618", "avitoId": "8322826618", "photos": "https://c90.img.avito.st/image/1/1.Kx5vg7a4h_dZNAX6Ne9xKnwjhfHRIgXhWS-F9d8qj_3Z.6gI95NwyVlCxsK6eDEKD7iii8rqf5JyoTTo0tkWcauk", "name": "Замиокулькас Чёрный Равен", "category": "Растения", "price": 6000, "size": "Взрослое растение в горшке", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Взрослый куст с почти чёрными листьями. Молодые побеги выходят зелёными и темнеют по мере созревания.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_chernyy_raven_8322826618" },',
'  { "id": "a8322637235", "avitoId": "8322637235", "photos": "https://50.img.avito.st/image/1/1.h1ojw7a4K7MVdKm-IfXiVTBjKbWdYqmlFW8psZNqI7mV.6sOtuf1VzK-X7UWGA7irSeSfEktqVWj_gE90EDxseeM", "name": "Замиокулькас Блэк Акебоно Пинк, срез листа", "category": "Растения", "price": 2500, "size": "Один зрелый лист", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Химерный сорт, который меняет цвет: новая ветка раскрывается золотистой, проходит через розовый и бордовый и за 4–6 месяцев становится чёрной.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/srez_lista_zamiokulkas_blek_akebono_pink_8322637235" },',
'  { "id": "a8289870974", "avitoId": "8289870974", "photos": "https://b00.img.avito.st/image/1/1.JPBvGra4iBlZrQoUK1Yxsnu6ih_RuwoPWbaKG9-zgBPZ._VAEHvQOkWBU5ZXHzAHaW_JnW0wZ3h1u7qZhCjx0hYM?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Замиокулькас Зензи Акебоно", "category": "Растения", "price": 3500, "size": "Срез на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Компактный сорт, его ещё называют «золотой гном». Растение домашнее, обработано от вредителей. Могу укоренить срез для вас, напишите об этом в комментарии.", "variants": "Срез листа = 3500\\nМакушка = 6500", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_akebono_8289870974" },',
'  { "id": "a8097952121", "avitoId": "8097952121", "photos": "https://c80.img.avito.st/image/1/1.aNREhLa4xD1yM0YwGPFxv30kxjv6JUYrcijGP_QtzDfy.MpOhQFuVuaJjSvsZ4ccDNoSaIVA1GDhlgyQI8SeLAaU", "name": "Замиокулькас Зензи Елоу Вар", "category": "Растения", "price": 7900, "size": "Срез, один из двух листьев на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Вариегатный зензи с очень крупными листьями, от тайского садовода BigPol. Растение из личной коллекции.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_elou_var_8097952121" },',
'  { "id": "a7906524248", "avitoId": "7906524248", "photos": "https://c90.img.avito.st/image/1/1._1ifh7a4U7GpMNG87YDUWacnUbchJtGnqStRsy8uW7sp.QlraknMiwvxZWpvfB89ptvtXpYYOmbDjc0g8FMxh1OI\\nhttps://b00.img.avito.st/image/1/1.1XgbAra4eZEttfucPQWfe1eje5elo_uHLa57k6urcZut.rBuG0_9rxGcRfgD6c1w_Ts9-BQCFyfAfBaziALpCizY?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Живой мох для растений", "category": "Мох", "price": 150, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Живой мох: для посадки, укоренения и декора горшков.", "variants": "1 л = 150\\n10 л = 1400\\n20 л = 2700", "avito": "https://www.avito.ru/barnaul/rasteniya/moh_7906524248" },',
'  { "id": "a7778913460", "avitoId": "7778913460", "photos": "https://b20.img.avito.st/image/1/1.FziQh7a4u9GmMDncsvdjLagnudcuJjnHpiu50yAus9sm.CQWxzbOKvy0SLebVL1R7I_z0oTYv8iHSsHAiBTnt55s?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Авторский грунт для растений", "category": "Грунт", "price": 250, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Рыхлый воздушный грунт из 10 компонентов, в том числе минералов. Хорошо пропускает воду и воздух, поэтому корням проще пережить лишний полив.", "variants": "1 л = 250\\n5 л = 1100\\n10 л = 1900\\n15 л = 2700\\n20 л = 3350", "avito": "https://www.avito.ru/barnaul/rasteniya/grunt_dlya_rasteniy_7778913460" }',
']',
'  };',
'})();',
'</script><script>{',
'const $ = s => document.querySelector(s), esc = v => String(v ?? "").replace(/[&<>"\']/g, c => `&#${c.charCodeAt(0)};`);',
'const S = window.SHOP, P = window.PLANTS;',
'let key = "", items = [], cur = null;',
'try { key = sessionStorage.getItem("key") || ""; } catch {}',
'async function api(action, data = {}) {',
'  if (!S.apiUrl) throw Error("Админка заработает после подключения Google Таблицы (см. инструкцию).");',
'  let j; try { j = await (await fetch(S.apiUrl, { method: "POST", body: JSON.stringify({ action, key, ...data }) })).json(); } catch { throw Error("Нет связи с Google. Попробуйте ещё раз."); }',
'  if (!j.ok) throw Error(j.error); return j;',
'}',
'const pic = p => p.photos[0] ? `<img src="${esc(p.photos[0])}" alt="" referrerpolicy="no-referrer">` : P.svg(P.guess(p.name), "forest");',
'function draw() {',
'  $("#login").hidden = true; $("#new").hidden = false;',
'  $("#msg").textContent = items.length ? "" : "Каталог пуст. Нажмите «Добавить» или подключите Авито в таблице.";',
'  $("#list").innerHTML = items.map((p, i) => `<div class="adm ${/^да$/i.test(p.show) ? "" : "off"}"><div class="pic">${pic(p)}</div><div><strong>${esc(p.name)}</strong><br>${esc(p.price || "без цены")}${p.price ? " ₽" : ""}${/^да$/i.test(p.show) ? "" : ", скрыто: " + esc(p.show)}${p.photos.length ? "" : ", нужно фото"}</div><div class="acts"><button class="btn" type="button" data-i="${i}">Изменить</button><button class="btn del" type="button" data-rm="${i}" aria-label="Удалить: ${esc(p.name)}">Удалить</button></div></div>`).join("");',
'}',
'async function load() { $("#err").textContent = ""; $("#msg").textContent = "Загружаю…"; try { items = (await api("adminList")).items; try { sessionStorage.setItem("key", key); } catch {} draw(); } catch (e) { $("#msg").textContent = ""; $("#err").textContent = e.message; } }',
'const inp = (n, t, a = "") => `<label for="f_${n}">${t}<input id="f_${n}" name="${n}" value="${esc(cur[n])}" ${a}></label>`;',
'const sel = (n, t, o) => `<label for="f_${n}">${t}<select id="f_${n}" name="${n}">${[...new Set(["", ...o, cur[n] || ""])].map(x => `<option ${x === (cur[n] || "") ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;',
'function photos() { $("#ph").innerHTML = cur.photos.map((u, i) => `<div class="ph"><img src="${esc(u)}" alt="Фото ${i + 1}" referrerpolicy="no-referrer"><button class="x" type="button" data-del="${i}" aria-label="Убрать фото">×</button></div>`).join(""); }',
'function open(p) {',
'  cur = structuredClone(p || { id: "", show: "да", name: "", photos: [] });',
'  $("#f").innerHTML = `<div class="drawer-head"><h2>${p ? "Изменить" : "Новое растение"}</h2><button class="x" type="button" data-close aria-label="Закрыть">×</button></div>',
'  <div class="row" id="ph"></div><label for="file">Добавить фото<input id="file" type="file" accept="image/*" multiple></label>',
'  ${inp("name", "Название", "required maxlength=120")}<div class="two">${inp("price", "Цена, ₽", \'type="number" min="0"\')}${inp("stock", "Сколько в наличии (пусто: не ограничено)", \'type="number" min="0"\')}${sel("category", "Категория", ["Растения", "Мох", "Грунт"])}${inp("size", "Размер", \'placeholder="Высота 40 см, горшок 14 см"\')}${sel("light", "Свет", ["Солнце", "Рассеянный свет", "Полутень", "Любой свет"])}${inp("water", "Полив", \'placeholder="Раз в неделю"\')}${sel("pets", "Безопасно для животных", ["да", "нет"])}${sel("show", "Показывать на сайте", ["да", "нет"])}</div>',
'  <label for="f_variants">Варианты с ценой, каждый с новой строки (можно оставить пустым)<textarea id="f_variants" name="variants" maxlength="1000" placeholder="1 л = 250&#10;5 л = 1100">${esc(cur.variants)}</textarea></label>',
'  <label for="f_about">Описание<textarea id="f_about" name="about" maxlength="3000">${esc(cur.about)}</textarea></label>${cur.avitoId ? "<p>Цена и наличие этого товара обновляются с Авито.</p>" : ""}',
'  <p class="err" id="ferr" role="alert"></p><button class="btn big" id="save">Сохранить</button>`;',
'  photos(); $("#edit").showModal();',
'}',
'async function shrink(file) {',
'  const u = URL.createObjectURL(file), im = new Image(); im.src = u;',
'  try { await im.decode(); } catch { throw Error("Этот формат фото не открывается. Нужен JPG или PNG."); }',
'  const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k;',
'  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);',
'  return c.toDataURL("image/jpeg", .85).split(",")[1];',
'}',
'$("#login").onsubmit = e => { e.preventDefault(); key = $("#key").value.trim(); load(); };',
'$("#new").onclick = () => open();',
'// Удаление в два шага: сначала вопрос прямо в строке товара',
'$("#list").onclick = async e => {',
'  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, row = b.closest(".adm");',
'  if (d.i) return open(items[d.i]);',
'  if (d.no !== undefined) return draw();',
'  if (d.rm) { draw(); const p = items[d.rm], a = $("#list").children[d.rm].querySelector(".acts");',
'    a.className = "acts ask"; a.innerHTML = `<p role="alert">Удалить из каталога?${p.avitoId ? " Объявление на Авито останется." : ""}</p><button class="btn del" type="button" data-yes="${d.rm}">Да, удалить</button><button class="btn" type="button" data-no>Отмена</button>`; return a.querySelector("[data-no]").focus(); }',
'  if (d.yes) { const p = items[d.yes]; row.querySelectorAll("button").forEach(x => { x.disabled = true; }); b.textContent = "Удаляю…"; $("#err").textContent = "";',
'    try { items = (await api("adminDelete", { id: p.id, name: p.name })).items; draw(); $("#msg").textContent = `«${p.name}» удалено из каталога.`; } catch (x) { draw(); $("#err").textContent = x.message; } }',
'};',
'$("#f").onclick = e => { const d = e.target.closest("[data-del]"); if (d) { cur.photos.splice(d.dataset.del, 1); photos(); } if (e.target.closest("[data-close]")) $("#edit").close(); };',
'$("#f").onchange = async e => {',
'  if (e.target.id !== "file") return;',
'  const file = e.target, target = cur; $("#save").disabled = true; $("#ferr").textContent = "";',
'  try { for (const x of file.files) { $("#save").textContent = "Загружаю фото…"; target.photos.push((await api("adminPhoto", { data: await shrink(x) })).url); if (cur === target) photos(); } } catch (x) { $("#ferr").textContent = x.message; }',
'  file.value = ""; $("#save").disabled = false; $("#save").textContent = "Сохранить";',
'};',
'$("#f").onsubmit = async e => {',
'  e.preventDefault(); const v = Object.fromEntries(new FormData($("#f"))); $("#save").disabled = true; $("#save").textContent = "Сохраняю…";',
'  try { items = (await api("adminSave", { item: { ...cur, ...v } })).items; $("#edit").close(); draw(); } catch (x) { $("#ferr").textContent = x.message; $("#save").disabled = false; $("#save").textContent = "Сохранить"; }',
'};',
'if (key) load(); else if (!S.apiUrl) $("#err").textContent = "Админка заработает после подключения Google Таблицы (см. инструкцию).";',
'}',
'</script></body></html>',
''
].join('\n');
PAGES.Site = [
'<!DOCTYPE html>',
'<html lang="ru">',
'<head>',
'<meta charset="utf-8">',
'<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
'<title>Felix Plants: редкие тропические растения из Сибири</title>',
'<meta name="description" content="Редкие тропические растения из личной коллекции в Барнауле: взрослые растения, срезы листьев, живой мох и авторский грунт. Отправка по России.">',
'<meta name="theme-color" content="#010302">',
'',
'<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500&family=Golos+Text:wght@400;500;600&display=swap">',
'<style>:root{color-scheme:light;--wall:#c9dcae;--wall2:#e4ebd0;--paper:#fafaf0;--ink:#22351f;--soft:#55664b;--main:#3a6b35;--main2:#264d28;--white:#fff;--leaf:#4a7a3d;--sun:#e8edba;--head:Alegreya,Georgia,serif;--ease:cubic-bezier(.2,.8,.2,1)}',
'*{box-sizing:border-box;min-width:0}',
'[hidden]{display:none!important}',
'html{scroll-behavior:smooth;scroll-padding-top:76px}',
'body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 "Golos Text","Segoe UI",sans-serif;overflow-x:clip}',
'h1,h2,h3{font-family:var(--head);line-height:1.08;letter-spacing:-.01em;margin:0;text-wrap:balance}',
'h1{font-size:clamp(44px,5.8vw,84px);line-height:.98}h2{font-size:clamp(34px,4.2vw,56px)}h3{font-size:23px;line-height:1.2}',
'p{margin:0;text-wrap:pretty}img,svg{display:block;max-width:100%}a{color:inherit}',
'button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}',
':focus-visible{outline:3px solid var(--main);outline-offset:3px}',
'.vh,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
'.skip:focus{position:fixed;z-index:20;top:8px;left:8px;background:#fff;padding:12px}',
'.wrap{max-width:1240px;margin:auto}.band{padding:clamp(56px,8vw,110px) max(5vw,16px)}',
'.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 20px;border:0;border-radius:12px;background:var(--main);color:#fff;font-weight:600;text-decoration:none;transition:background .2s,transform .2s var(--ease)}',
'.btn:hover{background:var(--main2)}.btn:active{transform:scale(.96)}.btn:disabled{opacity:.55;cursor:default}.big{min-height:54px;padding-inline:28px}',
'.link{font-weight:600;text-underline-offset:5px;padding:10px 0}.row{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}',
'',
'.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:24px;padding:10px max(5vw,16px);background:var(--wall)}',
'.logo{font:700 20px/1.1 var(--head);text-decoration:none;margin-right:auto}',
'.top nav{display:flex;gap:22px}.top nav a{text-decoration:none;padding:10px 0;font-weight:500;background:linear-gradient(var(--ink),var(--ink)) 0 80%/0 2px no-repeat;transition:background-size .3s var(--ease)}.top nav a:hover{background-size:100% 2px}',
'#cartCount{min-width:24px;padding:0 6px;border-radius:12px;background:#fff;color:var(--main2);text-align:center;line-height:24px;font-size:14px}',
'.bump{animation:bump .45s var(--ease)}@keyframes bump{40%{transform:scale(1.5)}}',
'',
'.hero{position:relative;background:var(--wall);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:3vw;padding:0 max(5vw,16px);overflow:hidden;min-height:min(720px,calc(100vh - 64px))}',
'.hero-text{align-self:center;display:grid;gap:22px;padding:40px 0 96px;position:relative;z-index:2;animation:in .8s var(--ease) both}.hero-text p{font-size:19px;max-width:34em}',
'@keyframes in{from{opacity:0;transform:translateY(24px)}}',
'.grow .leaves{transform-origin:100px 182px;animation:grow 1.3s var(--ease) both;animation-delay:var(--g)}@keyframes grow{from{transform:scale(.1,0)}}',
'.lean{transform-origin:100px 182px;transform:rotate(var(--lean,0deg));transition:transform .9s var(--ease)}',
'.sway{animation:sway 5s ease-in-out infinite alternate;animation-delay:var(--d);animation-play-state:paused}',
'.scene .sway,.item:hover .sway,.care-pic .sway,.modal .sway{animation-play-state:running}',
'@keyframes sway{from{transform:rotate(-1.8deg)}to{transform:rotate(2.6deg)}}',
'',
'.catalog .wrap{display:grid;gap:22px}',
'.demo{background:var(--sun);padding:12px 16px;border-radius:12px;justify-self:start}',
'.tools{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:end}.pick{display:grid;gap:4px;font-size:15px;color:var(--soft)}',
'.search{flex:1 1 220px}input:not([type=checkbox]),select,textarea{width:100%;min-height:48px;padding:10px 14px;border:1.5px solid #9fb0a5;border-radius:12px;background:#fff;color:var(--ink);font-size:16px}',
'input:hover,select:hover,textarea:hover{border-color:var(--ink)}input[type=checkbox]{width:22px;height:22px;flex:none;margin:0;accent-color:var(--main)}',
'.check{display:flex;gap:10px;align-items:center;min-height:48px}',
'.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{min-height:44px;padding:8px 16px;border:0;border-radius:12px;background:var(--wall2);transition:background .2s}.chips button:hover{background:var(--wall)}.chips [aria-pressed=true]{background:var(--ink)!important;color:#fff}',
'.status{color:var(--soft)}.status:empty{display:none}',
'.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:36px 22px}',
'.item{display:flex;flex-direction:column;gap:12px}',
'.pic{position:relative;display:block;width:100%;aspect-ratio:4/5;padding:0;border:0;border-radius:18px;overflow:hidden;background:var(--c,var(--wall2))}',
'.pic img{width:100%;height:100%;object-fit:cover;transition:transform .7s var(--ease)}.pic svg{position:absolute;inset:auto 8% 0;width:84%;height:94%;transition:transform .7s var(--ease);transform-origin:50% 100%}',
'.item:hover .pic img,.item:hover .pic svg{transform:scale(1.05)}',
'.item h3 button{all:unset;cursor:pointer}.item h3 button:focus-visible{outline:3px solid var(--main)}.item small{font-size:15px;color:var(--soft)}',
'.buy{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto}.price{font:600 21px "Golos Text","Segoe UI",sans-serif;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.01em;white-space:nowrap}',
'.fly{position:fixed;z-index:30;width:26px;height:40px;pointer-events:none}',
'',
'.steps{background:var(--main);color:#fff}.steps ol{list-style:none;counter-reset:s;margin:44px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(24px,5vw,72px)}',
'.steps li{counter-increment:s;display:grid;align-content:start;gap:10px;border-top:3px solid var(--wall);padding-top:20px}.steps li::before{content:counter(s);font:700 56px/1 var(--head);color:var(--wall)}.steps h3{font-size:24px}',
'.care{background:var(--leaf);color:#fff}.care-in{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:6vw;align-items:center}.care-pic{background:var(--wall);border-radius:24px;padding:32px 24px 0}.care-pic svg{width:100%}',
'.care dl{margin:32px 0 0;display:grid;gap:20px}.care dl div{display:grid;grid-template-columns:130px 1fr;gap:20px}.care dt{font:600 18px/1.4 var(--head);color:var(--sun)}.care dd{margin:0;max-width:56ch}',
'.contact{background:var(--wall)}.contact-in{display:grid;grid-template-columns:1fr 1fr;gap:6vw}.contact-in>div{display:grid;gap:20px;align-content:start}.ways{list-style:none;padding:0;margin:0;font:600 20px var(--head);display:grid;gap:12px}',
'.form{display:grid;gap:14px}.form label:not(.check){display:grid;gap:5px;font-weight:500}.form textarea{min-height:96px;resize:vertical}.contact .form{background:#fff;border-radius:24px;padding:clamp(20px,3vw,36px)}',
'.check{font-size:15px}.err{color:#a81d1d;font-weight:500}.err:empty{display:none}[aria-invalid=true]{border-color:#c22!important}.trap{position:absolute;left:-9999px}',
'.done{display:grid;gap:12px;justify-items:center;text-align:center;padding:20px 0}.done svg{width:150px}.done .leaves{transform-origin:100px 182px;animation:grow 1.2s var(--ease) both}',
'.foot{padding:28px max(5vw,16px);background:var(--ink);color:#fff}.foot .wrap{display:flex;flex-wrap:wrap;gap:10px 28px}.foot a{margin-left:auto}',
'',
'dialog{border:0;padding:0;color:var(--ink);background:#fff}dialog::backdrop{background:#0f2a1aa6;animation:fade .3s}@keyframes fade{from{opacity:0}}',
'.x{width:44px;height:44px;border:0;border-radius:12px;background:var(--wall2);font-size:26px;line-height:1;flex:none}',
'.modal{width:min(940px,calc(100vw - 24px));max-height:calc(100dvh - 24px);border-radius:24px;overflow:auto}.modal[open]{animation:in .45s var(--ease)}',
'.modal-in{display:grid;grid-template-columns:1fr 1fr}.modal .pic{border-radius:0;height:100%;min-height:420px}.info{padding:28px;display:grid;gap:16px;align-content:start}.info header{display:flex;gap:12px;justify-content:space-between}.info h2{font-size:30px}.info p{white-space:pre-line}',
'.facts{margin:0;display:grid;gap:8px}.facts div{display:grid;grid-template-columns:110px 1fr;gap:12px}.facts dt{color:var(--soft)}.facts dd{margin:0;font-weight:500}',
'.thumbs{display:flex;gap:8px;flex-wrap:wrap}.thumbs button{padding:0;border:0;border-radius:10px;overflow:hidden;width:60px;height:60px}.thumbs img{width:100%;height:100%;object-fit:cover}',
'.drawer{margin:0 0 0 auto;width:min(460px,100vw);max-width:none;height:100dvh;max-height:none;padding:20px;overflow:auto}.drawer[open]{animation:slide .45s var(--ease)}@keyframes slide{from{transform:translateX(100%)}}',
'.drawer-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.drawer h2{font-size:28px}',
'.line{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #d5ddd7}.line .pic{border-radius:10px;aspect-ratio:1}.qty{display:flex;align-items:center;gap:6px}.qty button{width:44px;height:44px;border:0;border-radius:10px;background:var(--wall2);font-size:20px}.qty span{min-width:20px;text-align:center}',
'.total{display:flex;justify-content:space-between;font:600 21px "Golos Text","Segoe UI",sans-serif;padding:18px 0}',
'.page{max-width:760px;margin:auto;padding:40px 16px 80px;display:grid;gap:18px}.page h1{font-size:36px}.page h2{font-size:22px;margin-top:12px}',
'',
'@media(max-width:860px){.top nav{display:none}.hero{grid-template-columns:minmax(0,1fr);min-height:0}.hero-text{padding:32px 0 8px}.scene{margin-inline:-6px}.contact-in,.care-in,.modal-in{grid-template-columns:minmax(0,1fr)}.modal .pic{min-height:0;height:auto;aspect-ratio:1}.care-pic{max-width:340px}}',
'@media(max-width:640px){.steps ol{grid-template-columns:minmax(0,1fr)}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px}.item h3{font-size:16px}.buy{flex-direction:column;align-items:stretch}.price{font-size:18px}.care dl div{grid-template-columns:minmax(0,1fr);gap:2px}.pick{flex:1 1 140px}.foot a{margin-left:0}}',
'@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}.js .grow-in .pic{clip-path:none}}',
'.js .grow-in .pic{clip-path:inset(100% 0 0 0)}.js .grow-in.on .pic{clip-path:inset(-60px);transition:clip-path .9s var(--ease) var(--r,0s),transform .5s var(--ease),box-shadow .5s}',
'.vars{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.vars legend{padding:0 0 8px;color:var(--soft)}.vars label{position:relative}.vars input[type=radio]{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0}.vars span{display:grid;padding:8px 14px;min-height:44px;border:2px solid #a9c3a4;border-radius:12px;cursor:pointer}.vars input:checked+span{border-color:var(--main);background:var(--wall2)}.vars input:focus-visible+span{outline:3px solid var(--main);outline-offset:2px}',
'@media(max-width:760px){.services li{grid-template-columns:minmax(0,1fr) auto}.services li p{grid-column:1/-1}}',
'@media(prefers-reduced-motion:reduce){.js .grow-in .pic{clip-path:none}}',
'.modal .pic img{object-fit:contain;background:#0d120f}@media(min-width:861px){.modal .pic img{position:absolute;inset:0}}',
'',
'/* ===== Настоящие фото, мягкий свет, спокойные природные цвета ===== */',
':root{--wall:#cdd9ba;--wall2:#e3e9d6;--paper:#f6f6ee;--ink:#1f2d1d;--soft:#53614c;--main:#37602f;--main2:#26471f;--night:#141d15;',
'--grain:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .2 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .55 -.2\'/%3E%3C/filter%3E%3Crect width=\'260\' height=\'260\' filter=\'url(%23n)\' opacity=\'.3\'/%3E%3C/svg%3E")}',
'body{background:var(--grain) var(--paper)}',
'.top{background:#f3f5eaf2;padding-block:7px}',
'.logo{display:flex;align-items:center;gap:12px;font-size:27px}.logo img,.foot img{border-radius:50%;flex:none}',
'.pic{border-radius:14px}.item h3{font-size:24px}.price{font-size:21px}.info h2{font-size:36px}',
'.item .pic{box-shadow:0 22px 34px -24px #1a2616b3}',
'',
'/* Заставка: размытая комната на фоне, резкое фото справа, шевелящиеся тени листвы */',
'.hero{isolation:isolate;background:#dfe6cf;min-height:min(780px,calc(100vh - 74px))}',
'.haze{position:absolute;z-index:-3;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);max-width:none;object-fit:cover;filter:blur(28px) saturate(1.1)}',
'.hero::before{content:"";position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#f3f5e8f2 0,#f3f5e8d9 38%,#f3f5e800 68%)}',
'.hero-text{padding:48px 0 64px}.hero-text p{font-size:20px}',
'.photo{position:absolute;z-index:-1;inset:0 0 0 auto;width:min(54%,900px);-webkit-mask:linear-gradient(90deg,transparent 0,#000 26%);mask:linear-gradient(90deg,transparent 0,#000 26%)}',
'.photo img,.photo canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 72%}',
'.shade{position:absolute;inset:-8%;z-index:-1;opacity:.17;mix-blend-mode:multiply;pointer-events:none;filter:blur(9px);animation:shade 13s ease-in-out infinite alternate;-webkit-mask:linear-gradient(90deg,#000 30%,transparent 62%);mask:linear-gradient(90deg,#000 30%,transparent 62%)}.shade svg{width:100%;height:100%}.shade .sway{animation:none}',
'@keyframes shade{from{transform:translate(-10px,-8px) rotate(-.8deg)}to{transform:translate(22px,12px) rotate(1.1deg)}}',
'',
'/* О коллекции */',
'.story{background:var(--grain) #e6ebd9}.story-in{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:6vw;align-items:center}.story-text{display:grid;gap:20px;font-size:19px}.story-text .btn{justify-self:start}',
'.collage{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}',
'.collage .pic{aspect-ratio:auto;box-shadow:0 30px 50px -28px #1a2616cc}.collage .pic:nth-child(1){grid-area:1/3/2/13;aspect-ratio:1/1}.collage .pic:nth-child(2){grid-area:2/1/3/10;aspect-ratio:2/1;margin-top:-22%;z-index:1;outline:8px solid #e6ebd9}',
'blockquote{margin:8px 0 0;font:600 30px/1.15 Caveat,"Segoe Print",cursive;color:var(--main)}blockquote p::before{content:"«"}blockquote p::after{content:"»"}blockquote footer{font:15px/1.4 "Golos Text",sans-serif;color:var(--soft);margin-top:8px}',
'',
'/* Тёмные разделы: чёрный фон съёмки растворяется в фоне страницы */',
'.steps,.care,.turn{position:relative;overflow:hidden;isolation:isolate;background:var(--night);color:#f2f4e8}',
'.steps .photo{clip-path:inset(0 0 0 4px);width:min(46%,620px);mix-blend-mode:lighten;-webkit-mask:linear-gradient(90deg,transparent 2%,#000 28%,#000 86%,transparent 98%),linear-gradient(transparent,#000 16%,#000 90%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 2%,#000 28%,#000 86%,transparent 98%) intersect,linear-gradient(transparent,#000 16%,#000 90%,transparent)}.steps .photo img,.steps .photo canvas{object-position:50% 30%}',
'.steps ol{grid-template-columns:minmax(0,1fr);gap:34px;max-width:600px;margin-top:40px}.steps li{grid-template-columns:64px minmax(0,1fr);gap:4px 12px;border:0;padding:0}.steps li::before{grid-row:1/3;color:#a9c98a;font-size:54px}.steps li>*{grid-column:2}.steps h3{font-size:28px}',
'.care-in{grid-template-columns:minmax(0,5fr) minmax(0,6fr)}.care-pic{padding:0;border-radius:0;background:none;mix-blend-mode:lighten;margin-block:-60px}.care-pic img{width:100%;-webkit-mask:radial-gradient(48% 50% at 50% 50%,#000 60%,transparent);mask:radial-gradient(48% 50% at 50% 50%,#000 60%,transparent)}',
'.care dt{font-size:23px;line-height:1.25;color:#c3dba6}',
'',
'.services ul{list-style:none;margin:36px 0 0;padding:0}.services li{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,4fr) minmax(0,2fr) auto;gap:8px 28px;align-items:center;padding:22px 0;border-top:1px solid #37602f55}.services li:first-child{border:0}.services h3{font-size:27px}.services strong{font:600 21px "Golos Text","Segoe UI",sans-serif}',
'.contact{position:relative;overflow:hidden;isolation:isolate;background:#dfe6cf}.contact::before{content:"";position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#f3f5e8eb,#f3f5e88c)}.contact .form{border-radius:18px;box-shadow:0 30px 60px -36px #1a2616b3}',
'.foot{background:var(--night)}.foot .wrap{align-items:center}',
'.done img{border-radius:50%}',
'',
'@media(min-width:861px){.modal .pic img{position:absolute;inset:0}}',
'.modal .pic{border-radius:0}.modal .pic img{object-fit:contain;background:#0d120f}',
'@media(max-width:860px){',
'.hero::before{background:linear-gradient(#f3f5e8f2 0,#f3f5e8d0 40%,#f3f5e800 70%)}.hero-text{padding:44px 0 0}.hero-text h1{max-width:8.5em}',
'.hero .photo{position:relative;width:auto;margin:-24px calc(-1*max(5vw,16px)) 0;aspect-ratio:1/1.12;-webkit-mask:linear-gradient(transparent 0,#000 24%);mask:linear-gradient(transparent 0,#000 24%)}',
'.story-in,.care-in{grid-template-columns:minmax(0,1fr);gap:40px}.care-pic{margin:-40px auto 0}',
'.steps{padding-bottom:0}.steps .photo{position:relative;width:auto;max-width:480px;aspect-ratio:1/1.2;margin:8px auto 0}}',
'@media(max-width:760px){.services li{grid-template-columns:minmax(0,1fr) auto}.services li p{grid-column:1/-1}}',
'@media(max-width:640px){.logo img{width:50px;height:50px}.logo{font-size:23px}.item h3{font-size:20px}.price{font-size:18px}.collage .pic:nth-child(2){outline-width:5px}}',
'',
'/* Объёмные карточки */',
'.item .pic{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}',
'.item .pic::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(60% 50% at calc(50% - var(--mx,0px)*8) calc(50% - var(--my,0px)*8),#fff8dc40,transparent)}',
'.js .grow-in.on .pic.tilt{transition:transform .12s linear,box-shadow .5s;box-shadow:0 44px 50px -26px #1a2616cc}.pic.tilt::after{opacity:1}',
'.item .pic.tilt img{transform:scale(1.12) translate(var(--mx),var(--my));transition:transform .12s linear}',
'.item .pic>*{pointer-events:none}',
'',
'/* Растение вблизи */',
'.turn{position:relative;min-height:min(860px,calc(100vh - 74px));display:grid;align-items:center}.turn .wrap{width:100%}',
'.turn-text{display:grid;gap:22px;justify-items:start;font-size:19px;max-width:min(46%,540px)}.note{font-size:15px;color:#bcc7b0}.note a{color:inherit}',
'.stage{position:absolute;inset:0 0 0 auto;width:min(50%,760px);-webkit-mask:linear-gradient(90deg,transparent 0,#000 16%);mask:linear-gradient(90deg,transparent 0,#000 16%)}',
'.stage img,.stage canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%}',
'.stage canvas{cursor:grab;touch-action:pan-y;opacity:0}.stage canvas:active{cursor:grabbing}.stage canvas:focus-visible{outline-offset:-6px}.stage.ready canvas{opacity:1}',
'.hint{white-space:nowrap;position:absolute;z-index:1;bottom:22px;left:50%;translate:-50% 0;padding:8px 18px;border-radius:12px;background:#0b120cb3;color:#f2f4e8;font-size:16px;pointer-events:none;transition:opacity .4s}.hint::before{content:"↔";margin-right:10px}.used .hint,.fail .hint,.stage:not(.ready) .hint{opacity:0}',
'.zoom{position:absolute;z-index:1;right:16px;bottom:16px;display:grid;gap:8px}.zoom button{width:48px;height:48px;border:0;border-radius:12px;background:#0b120cb3;color:#fff;font-size:26px;line-height:1}.zoom button:hover{background:#0b120c}',
'@media(max-width:860px){.turn{padding-bottom:0}.turn-text{max-width:none}.stage{position:relative;order:2;width:auto;margin:20px calc(-1*max(5vw,16px)) 0;aspect-ratio:1/1.12;-webkit-mask:linear-gradient(transparent 0,#000 14%);mask:linear-gradient(transparent 0,#000 14%)}}</style>',
'<style>/* ===== Чёрно-зелёная тема публичного сайта. Админка остаётся светлой ===== */',
':root{color-scheme:dark;--black:#010302;--wall:#1c2e1a;--wall2:#18261a;--paper:#060b07;--panel:#0d150e;--ink:#eaf1e2;--soft:#a5b59c;--main:#3f7d35;--main2:#4f9642;--glow:#a6d67f;--line:#a6d67f2e;--sun:#1c2e1a;--night:#030604;--head:"EB Garamond",Garamond,"Times New Roman",serif}',
'body{background:var(--paper);-webkit-font-smoothing:antialiased}',
'h1,h2,h3{font-weight:500;letter-spacing:-.015em}',
':focus-visible{outline-color:var(--glow)}',
'.skip:focus{background:var(--panel)}',
'',
'/* Шапка: прозрачная над видео, тёмное стекло после прокрутки */',
'html{scroll-padding-top:84px}',
'.top{position:fixed;inset:0 0 auto;background:none;transition:background .4s}',
'.top.solid{background:#040805e0;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
'.logo{font-weight:500}.logo img{width:48px;height:48px}',
'.top nav a{font-size:15px;color:#eaf1e2cc}.top nav a:hover{color:#fff}',
'#cartCount{background:var(--glow);color:#0a1508}',
'.burger{display:none;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;place-items:center}',
'.burger i,.burger i::before{content:"";display:block;width:22px;height:1.5px;background:currentColor;transition:transform .3s var(--ease),translate .3s var(--ease)}',
'.burger i{translate:0 -4px}.burger i::before{translate:0 8px}',
'.burger[aria-expanded=true] i{translate:0 0;transform:rotate(45deg)}.burger[aria-expanded=true] i::before{translate:0 0;transform:rotate(90deg)}',
'',
'/* Первый экран: мох прорастает, распускаются цветы */',
'.hero{display:block;background:radial-gradient(70% 55% at 50% 78%,#12240f,var(--black) 75%);min-height:100vh;min-height:max(620px,100svh);padding:0}',
'.hero::before{z-index:-1;background:radial-gradient(46% 38% at 50% 76%,#5fae3a38,transparent),linear-gradient(#01030299 0,#01030200 45%,#01030200 78%,var(--paper) 100%)}',
'.hero video{position:absolute;z-index:-2;inset:7% 0 0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;filter:brightness(1.35) saturate(1.3);transition:opacity 1.2s}',
'.hero video.out{opacity:0}',
'.hero-text{justify-items:center;text-align:center;gap:clamp(14px,2.4vh,26px);padding:clamp(92px,12vh,130px) 20px 0;animation:none}',
'.hero-text h1{max-width:none;font-size:clamp(38px,min(6.6vw,11vh),112px);line-height:1.04;font-weight:400;letter-spacing:-.02em;text-transform:uppercase;color:#fff}',
'.hero-text h1 .w{display:inline-block}.hero-text h1 .c{animation:fade .7s both;animation-delay:calc(var(--i)*.07s)}',
'.hero-text p{max-width:32em;font-size:clamp(16px,1.35vw,19px);color:#eaf1e2c7;animation:in .8s 1.6s both ease-out}',
'.hero-text .row{justify-content:center;gap:4px 26px;animation:in .8s 2s both ease-out}',
'.hero-foot{position:absolute;z-index:2;inset:auto max(5vw,16px) 22px;display:flex;justify-content:space-between;gap:16px;animation:in .8s 2.3s both ease-out}.hero-foot .link{font-weight:500;font-size:16px;text-decoration-color:#a6d67f80;text-shadow:0 1px 8px #000}',
'.glass{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:14px 36px;border-radius:99px;overflow:hidden;color:#fff;font-weight:500;text-decoration:none;background:#7fc25a24;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:inset 0 1px 1px #ffffff1a;transition:background .3s,transform .2s var(--ease)}',
'.glass::before{content:"";position:absolute;inset:0;padding:1.4px;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,#c9f0a8a6,#c9f0a833 20%,#c9f0a800 40%,#c9f0a800 60%,#c9f0a833 80%,#c9f0a8a6);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude}',
'.glass:hover{background:#7fc25a47}.glass:active{transform:scale(.98)}',
'',
'/* Остальные разделы */',
'.chips [aria-pressed=true]{background:var(--glow)!important;color:#0a1508}',
'input:not([type=checkbox]),select,textarea{background:#0a110b;border-color:#5f7657}',
'input[type=checkbox]{accent-color:var(--glow)}',
'.item .pic{box-shadow:none}.js .grow-in.on .pic.tilt{box-shadow:0 34px 60px -30px #6fbf4a59}',
'.story{background:linear-gradient(var(--paper),#0c170c 30%,#0c170c 70%,var(--paper))}',
'.collage .pic{box-shadow:none}.collage .pic:nth-child(2){outline-color:#0c170c}',
'blockquote{color:var(--glow)}',
'.steps,.care,.turn{background:var(--paper)}',
'.stage{clip-path:inset(4px 0 4px 4px);background:radial-gradient(60% 52% at 56% 46%,#d3efb4,#71a854 55%,#1d3714);filter:brightness(1.12);-webkit-mask:linear-gradient(90deg,transparent 0,#000 34%),linear-gradient(transparent,#000 24%,#000 91%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 0,#000 34%) intersect,linear-gradient(transparent,#000 24%,#000 91%,transparent)}.stage img,.stage canvas{mix-blend-mode:multiply}.stage.ready img{visibility:hidden}',
'.services li{border-top-color:var(--line)}',
'.contact{background:var(--paper)}.contact::before{background:linear-gradient(var(--paper),#060b07b8 40%,#060b07d9)}.contact .haze{filter:blur(28px) brightness(.4) saturate(1.5)}',
'.contact .form{background:var(--panel);box-shadow:none}',
'.err{color:#ffa79c}[aria-invalid=true]{border-color:#ff8b7d!important}',
'dialog{background:var(--panel)}dialog::backdrop{background:#000000b8}.line{border-bottom-color:var(--line)}',
'',
'@media(max-width:980px){',
'.burger{display:grid}',
'.top{gap:10px}',
'.top nav{position:fixed;top:78px;left:16px;right:16px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:24px;border-radius:16px;background:#070d08e6;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px #ffffff14,0 8px 32px #0006;opacity:0;visibility:hidden;translate:0 -10px;transition:opacity .3s,translate .3s,visibility .3s}',
'.top nav.open{opacity:1;visibility:visible;translate:0 0}.top nav a{font-size:19px;padding:10px 20px}}',
'@media(max-width:860px){.stage{-webkit-mask:linear-gradient(transparent,#000 18%,#000 86%,transparent);mask:linear-gradient(transparent,#000 18%,#000 86%,transparent)}}',
'@media(max-width:640px){.hero-foot .link{font-size:15px}.logo img{width:42px;height:42px}.hero-text h1{font-size:clamp(27px,8.9vw,58px)}.hero-text .glass{flex-basis:auto}}',
'@media(max-width:380px){.top .btn{padding-inline:12px}.logo{gap:8px;font-size:20px}}',
'',
'/* ===== Витрина: больше зелени и света, растения на карточках, понятные кнопки ===== */',
':root{--paper:#07100a;--panel:#101f11;--wall:#27421f;--wall2:#1c3119;--soft:#b3c4a8;--out:cubic-bezier(.23,1,.32,1);--drawer:cubic-bezier(.32,.72,0,1)}',
'html{-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}',
'a,button,label,select{touch-action:manipulation}button,.chips,.btn,.glass{-webkit-user-select:none;user-select:none}',
'::selection{background:#a6d67f;color:#0a1508}',
'.top{padding-top:max(7px,env(safe-area-inset-top))}',
'.lead{max-width:44em;font-size:18px;color:var(--soft)}',
'.btn{border-radius:99px;transition:background .2s,transform .16s var(--out)}.btn:active,.glass:active,.chips button:active,.x:active,.qty button:active,.zoom button:active{transform:scale(.97)}',
'.btn.added{background:var(--glow);color:#0a1508}',
'.glass{background:#4f9642d9;padding-inline:40px;font-size:18px}.glass:hover{background:#5fae4fe6}',
'.hero-text h1 .c{animation-delay:calc(var(--i)*.035s)}.hero-text p{animation-delay:.7s}.hero-text .row{animation-delay:.9s}.hero-foot{animation-delay:1.1s}',
'',
'.catalog{background:radial-gradient(80% 700px at 50% 0,#1f3d1a,transparent),linear-gradient(var(--paper),#0c1a0d 200px calc(100% - 200px),var(--paper))}',
'.chips button{border-radius:99px;padding-inline:20px}',
'.grid{gap:24px 20px}',
'.item{gap:8px;padding:10px 10px 18px;border-radius:24px;background:#142815;transition:background .25s}',
'.item .pic{margin-bottom:6px;border-radius:16px}.item h3,.item small,.item .buy{margin-inline:8px}.item .buy{margin-top:auto;padding-top:10px}',
'.item small{color:var(--soft)}.item .price{font-size:22px}',
'.skel .pic,.skel i{background:#1f391d;animation:pulse 1.4s ease-in-out infinite alternate}.skel i{height:18px;margin:4px 8px;border-radius:9px}.skel i+i{width:45%}',
'@keyframes pulse{to{opacity:.45}}',
'',
'.services{background:linear-gradient(var(--paper),#10200f 160px calc(100% - 160px),var(--paper))}',
'.services li{padding:26px 0}.services .btn{background:var(--wall)}.services .btn:hover{background:var(--main)}',
'',
'.ways a{display:flex;align-items:center;min-height:56px;padding:10px 22px;border-radius:16px;background:#1a321a;font:500 18px "Golos Text",sans-serif;text-decoration:none;transition:background .2s,transform .16s var(--out)}.ways a:active{transform:scale(.98)}',
'.contact .form{border-radius:24px}.empty{display:grid;gap:20px;justify-items:start}',
'',
'/* Окна: открываются плавно, закрываются быстрее, движение можно прервать */',
'.modal[open],.drawer[open]{animation:none}dialog{overscroll-behavior:contain}',
'.modal{opacity:0;transform:translateY(14px) scale(.98);transition:opacity .18s var(--out),transform .18s var(--out),display .18s allow-discrete,overlay .18s allow-discrete}',
'.modal[open]{opacity:1;transform:none;transition-duration:.32s}',
'.drawer{transform:translateX(100%);transition:transform .24s var(--drawer),display .24s allow-discrete,overlay .24s allow-discrete;padding-bottom:max(20px,env(safe-area-inset-bottom))}',
'.drawer[open]{transform:none;transition-duration:.4s}',
'@starting-style{.modal[open]{opacity:0;transform:translateY(14px) scale(.98)}.drawer[open]{transform:translateX(100%)}}',
'.x{border-radius:50%}.modal>.x{position:sticky;z-index:3;top:12px;display:block;margin:12px 12px -56px auto;background:#1c3119e6}',
'.info h2{padding-right:48px}',
'',
'@media(hover:hover) and (pointer:fine){.item:hover{background:#1a341a}.ways a:hover{background:#25461f}}',
'@media(hover:none){.item:hover .pic img,.item:hover .pic svg{transform:none}.btn:not(.added):hover{background:var(--main)}.services .btn:hover{background:var(--wall)}.chips button:hover{background:var(--wall2)}}',
'@media(max-width:860px){',
'html:has(dialog[open]){overflow:hidden}',
'.info h2{padding-right:0}.buybar{position:sticky;bottom:0;margin:0 -28px -28px;padding:14px 28px max(14px,env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--panel) 14px);justify-content:space-between}.buybar .btn{flex:1}',
'.modal .pic{aspect-ratio:1/.95}}',
'@media(max-width:640px){',
'.lead{font-size:16px}.chips{gap:6px}.chips button{padding-inline:15px;font-size:16px}',
'.grid{gap:12px 10px}.item{padding:7px 7px 12px;border-radius:20px}.item .pic{border-radius:14px}.item h3{font-size:18px;hyphens:auto}.item h3,.item small,.item .buy{margin-inline:5px}.item .price{font-size:19px}.item small{font-size:14px}',
'.services li{padding:22px 0}}',
'@media(prefers-reduced-motion:reduce){.modal,.modal[open],.drawer,.drawer[open]{transform:none}}',
'.window{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;object-position:50% 78%;border-radius:24px;filter:brightness(.88)}',
'.hint{bottom:64px}.zoom{bottom:64px}',
'@media(max-width:860px){.stage{-webkit-mask:linear-gradient(90deg,transparent 4px,#000 16%,#000 84%,transparent),linear-gradient(transparent,#000 18%,#000 88%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 4px,#000 16%,#000 84%,transparent) intersect,linear-gradient(transparent,#000 18%,#000 88%,transparent)}.zoom{right:max(5vw,16px)}.hint{left:42%}}',
'',
'/* ===== Кнопки: цвет живого листа с фото. Заливка только у главного действия, остальное текст и тонкие линии ===== */',
':root{--tag:#b7c983;--tag2:#c9d99a;--tagink:#10190b;--rule:#eaf1e24d}',
'.btn,.glass{min-height:46px;padding:10px 18px;border-radius:8px;background:var(--tag);color:var(--tagink);font:500 17px/1.2 "Golos Text",sans-serif;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;transition:background .15s,color .15s,transform .16s var(--out)}',
'.glass::before{content:none}.big,.glass{min-height:56px;padding:14px 28px;font-size:18px}',
'.btn:active,.glass:active{transform:scale(.97);transition-duration:.08s}.item [data-add],.buybar [data-add]{min-width:8em}',
'.btn.added{background:none;color:var(--tag);box-shadow:inset 0 0 0 1px var(--tag)}',
'.btn:disabled:not(.big){background:none;color:var(--soft);padding-inline:0;opacity:1}',
'',
'.top .cart-btn{min-height:44px;padding:8px 0;background:none;color:var(--ink);font:500 16px "Golos Text",sans-serif;gap:7px}',
'#cartCount{min-width:22px;padding:0 5px;border-radius:5px;background:var(--tag);color:var(--tagink);font-size:14px;line-height:22px}',
'',
'.services .btn{padding:8px 0;font-size:17px;background:none;color:var(--ink);text-decoration:underline;text-decoration-thickness:1px;text-decoration-color:var(--rule);text-underline-offset:6px}',
'',
'.chips{gap:4px 28px}.chips button,.chips button:hover{padding:8px 0;border-radius:0;background:none;color:var(--soft);font-size:18px;box-shadow:inset 0 0 0 transparent;transition:color .15s,box-shadow .15s}',
'.chips [aria-pressed=true]{background:none!important;color:var(--ink)!important;box-shadow:inset 0 -2px var(--tag)}',
'',
'.ways{gap:0}.ways a,.ways a:hover{padding:10px 0;border-radius:0;background:none;border-bottom:1px solid var(--line)}',
'.qty{gap:0;border:1px solid var(--rule);border-radius:8px}.qty button{border-radius:0;background:none}.qty button:disabled{opacity:.35}',
'.x{border-radius:8px;background:none}.modal>.x{border-radius:8px;background:var(--panel)}',
'.zoom{gap:0;border-radius:8px;overflow:hidden}.zoom button{border-radius:0}.zoom button+button{border-top:1px solid #ffffff2e}.hint{border-radius:8px}',
'.vars span{border:1px solid var(--rule);border-radius:8px}.vars input:checked+span{border-color:var(--tag);background:none;box-shadow:inset 0 0 0 1px var(--tag)}',
'input:not([type=checkbox]):not([type=radio]),select,textarea{border-radius:8px}',
'',
'/* Углы карточек в том же характере */',
'.item{border-radius:12px}.item .pic,.window,.thumbs button,.line .pic,.demo{border-radius:8px}.modal,.contact .form{border-radius:12px}',
'',
'@media(hover:hover) and (pointer:fine){.btn:hover,.glass:hover{background:var(--tag2)}.btn.added:hover,.btn:disabled:not(.big):hover,.top .cart-btn:hover{background:none}.services .btn:hover{background:none;text-decoration-color:currentColor}.chips button:hover{color:var(--ink)}.ways a:hover{background:none;border-bottom-color:var(--tag)}}',
'@media(hover:none){.btn:not(.added):hover,.glass:hover{background:var(--tag)}.top .cart-btn:hover,.services .btn:hover,.btn:disabled:not(.big):hover{background:none!important}.chips button:hover{background:none}}',
'@media(max-width:640px){.chips{gap:0 22px}.chips button,.chips button:hover{padding-inline:0;font-size:17px}.item{border-radius:12px}.item .pic{border-radius:7px}.item .btn{width:100%;padding-inline:4px}.item [data-add]{min-width:0}.top .btn{padding-inline:0}}',
'',
'/* ===== Спокойнее: без рукописного шрифта и побуквенных эффектов. Картинки остаются живыми: объём, свет, зелёные карточки ===== */',
'.hero-text h1{text-transform:none;font-size:clamp(42px,min(7vw,11vh),120px);line-height:1;animation:fade .6s both}.hero-text h1 .c{animation:none}',
'.hero-text p{animation-delay:.2s}.hero-text .row{animation-delay:.3s}.hero-foot{animation-delay:.4s}',
'.hint::before{content:none}',
'blockquote{padding-top:22px;border-top:1px solid var(--line);font:400 24px/1.35 var(--head);color:var(--ink)}',
'.steps li::before,.care dt{color:var(--ink)}',
'@media(max-width:640px){.hero-text h1{font-size:clamp(34px,11vw,64px)}}',
'@media(max-width:860px){.stage{clip-path:inset(4px 6px)}}',
'.item{border-radius:20px}.item .pic{border-radius:14px}.collage .pic,.window{border-radius:16px}',
'@media(max-width:640px){.item{border-radius:18px}.item .pic{border-radius:12px}}',
'',
'/* ===== Первый экран: тропические растения поднимаются из мха, между ними летают бражники ===== */',
'.world,.jungle{position:absolute;pointer-events:none}.jungle{inset:0;z-index:-1;overflow:hidden}',
'/* Кадр ролика и всё, что в нём растёт, живут в одних координатах: растения стоят за настоящим мхом при любом размере экрана */',
'.world{inset:7% 0 -7%;z-index:-2;container-type:size}',
'.frame{position:absolute;left:50%;bottom:0;translate:-50%;width:max(100cqw,176.9cqh);aspect-ratio:1914/1082}',
'.frame>*{position:absolute;max-width:none;height:auto;filter:brightness(1.35) saturate(1.2)}',
'.frame video{inset:0;z-index:auto;width:100%;height:100%}',
'.fg{left:0;bottom:0;width:100%;animation:fade .9s 1s both}',
'.p,.di{opacity:0}',
'.grow .p{animation:rise 2.8s var(--d,1.3s) both cubic-bezier(.2,.8,.2,1),sway var(--t,9s) calc(var(--d,1.3s) + 2.8s) ease-in-out infinite alternate}',
'@keyframes rise{from{opacity:0;transform:scale(.3,.12)}25%{opacity:1}to{opacity:1;transform:none}}',
'@keyframes sway{from{opacity:1;transform:none}to{opacity:1;transform:rotate(.9deg) skewX(-.6deg)}}',
'.m1{left:3.37%;top:26.59%;width:34.64%;transform-origin:50% 79%}',
'.m2{--d:1.7s;--t:10s;left:-8.36%;top:49.55%;width:24.03%;transform-origin:50% 79%}',
'.za{--d:1.5s;--t:11s;left:57.71%;top:41.38%;width:25.86%;transform-origin:50% 85%}',
'.di{left:73.15%;top:23.1%;width:32.39%}.grow .di{animation:climb 4s 1.6s both ease-out}',
'@keyframes climb{from{opacity:1;clip-path:circle(0 at 14% 92%)}to{opacity:1;clip-path:circle(150% at 14% 92%)}}',
'.still *{animation-play-state:paused!important}',
'.moth{position:absolute;left:0;top:0;width:clamp(64px,7vw,112px);perspective:500px;animation:fade 1.2s 2.8s both;filter:drop-shadow(0 10px 10px #0008)}',
'.moth.big{width:clamp(80px,9vw,140px)}.moth img{display:block;width:100%;height:auto}.moth .l,.moth .r{position:absolute;inset:0;animation:flap .085s ease-in-out infinite alternate}',
'.moth .l{clip-path:inset(0 54% 0 0);transform-origin:47% 50%}.moth .r{--w:-1;clip-path:inset(0 0 0 54%);transform-origin:53% 50%}.moth .b{position:relative;clip-path:inset(0 45%)}',
'@keyframes flap{from{transform:rotateY(calc(var(--w,1)*-18deg))}to{transform:rotateY(calc(var(--w,1)*58deg))}}',
'.hero-text .row{gap:12px}.tg,.tg:hover{gap:10px;padding-inline:22px;background:#0f1d10e6;color:var(--ink);box-shadow:inset 0 0 0 1px #b7c98399}',
'@media(hover:hover) and (pointer:fine){.tg:hover{background:#1f361d}}',
'@media(max-width:700px){',
'.hero-text .row{display:grid;gap:10px;width:min(100%,340px)}.hero-text .row .glass{min-height:50px;padding-block:10px;font-size:17px}',
'.world{inset:auto 0 -2%;height:56%}.frame{-webkit-mask:linear-gradient(transparent,#000 12%);mask:linear-gradient(transparent,#000 12%)}}',
'@media(prefers-reduced-motion:reduce){.p,.di{opacity:1}.moth{left:31%;top:62%}.moth:nth-child(2){left:77%;top:58%}.moth:nth-child(3){left:10%;top:48%}.moth:nth-child(4){left:85%;top:42%}.moth:nth-child(5){left:52%;top:70%}}',
'',
'/* 3D-растение: снимок как есть, без фильтров и подкраски */',
'.stage,.stage.ready{inset:48px max(5vw,16px) 48px auto;width:min(44%,640px);background:#d9d7d6;filter:none;clip-path:none;-webkit-mask:none;mask:none;border-radius:16px;overflow:hidden}',
'.stage img,.stage canvas{mix-blend-mode:normal}.hint,.zoom{bottom:20px}.hint{left:50%}',
'@media(max-width:860px){.stage,.stage.ready{inset:auto;width:auto;margin:24px 0 0}.zoom{right:14px}.hint{left:14px;translate:none}}',
'',
'/* Фото не растягиваются */',
'.collage .pic:nth-child(1),.collage .pic:nth-child(2){aspect-ratio:4/5}.collage img{width:100%;height:100%;object-fit:cover}',
'.care-pic{margin:0;mix-blend-mode:normal}.care-pic img{display:block;width:100%;height:auto;aspect-ratio:4/5;max-height:600px;object-fit:cover;object-position:50% 58%;border-radius:16px;-webkit-mask:none;mask:none}',
'@media(max-width:860px){.care-pic{margin:0}}',
'.collage{gap:16px;align-items:start}.collage .pic:nth-child(1){grid-area:1/1/2/7}.collage .pic:nth-child(2){grid-area:1/7/2/13;margin-top:56px;outline:0}',
'.foot .credits{display:block;margin-top:22px;font-size:14px;line-height:1.5;color:var(--soft)}.credits a,.foot .credits a{margin:0;font-size:inherit;color:inherit}',
'.hero-text p{max-width:36em;text-wrap:balance}',
'</style>',
'</head>',
'<body>',
'<a class="skip" href="#catalog">К каталогу</a>',
'<header class="top">',
'  <a class="logo" href="#home"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/logo.jpg" width="60" height="60" alt=""><span data-shop="name">Felix Plants</span></a>',
'  <nav id="nav" aria-label="Разделы"><a href="#catalog">Каталог</a><a href="#about">О коллекции</a><a href="#order">Как заказать</a><a href="#services">Услуги</a><a href="#care">Уход</a><a href="#contact">Вопрос</a></nav>',
'  <button class="btn cart-btn" id="cartOpen" type="button">Корзина <span id="cartCount">0</span></button>',
'  <button class="burger" id="burger" type="button" aria-label="Меню" aria-controls="nav" aria-expanded="false"><i></i></button>',
'</header>',
'',
'<main>',
'<section class="hero" id="home">',
'  <div class="hero-text">',
'    <h1 data-shop="slogan">Продаю то, что люблю сам</h1>',
'    <p>Редкие тропические растения для вашего дома из личной коллекции в Сибири</p>',
'    <div class="row"><a class="glass" href="#catalog">Выбрать растение</a>',
'      <a class="glass tg" data-channel data-if="channel" href="#contact" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M21.6 3.2 2.9 10.5c-.9.4-.9 1.3 0 1.6l4.6 1.5 1.8 5.6c.2.7.9.8 1.4.3l2.6-2.5 4.8 3.6c.7.4 1.3.1 1.5-.7l3.1-15.3c.2-1.1-.4-1.7-1.1-1.4ZM9 13.3l8.9-5.7-7.1 6.9-.3 3.2L9 13.3Z"/></svg>Telegram-канал</a>',
'      <a class="glass tg" data-tg data-if="telegram" href="#contact" target="_blank" rel="noopener">Написать мне в Telegram</a></div>',
'  </div>',
'  <div class="hero-foot"><a class="link" href="#turn">Покрутить в 3D</a><a class="link" data-avito data-if="rating" href="#contact" target="_blank" rel="noopener"><span data-shop="rating"></span></a></div>',
'  <div class="world" aria-hidden="true"><div class="frame">',
'    <video id="moss" muted playsinline preload="auto" aria-hidden="true" tabindex="-1" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260619_191346_9d19d66e-86a4-47f7-8dc6-712c1788c3b2.mp4"></video>',
'    <img class="p m2" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/monstera-2.webp" width="1000" height="1000" alt=""><img class="p m1" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/monstera.webp" width="1300" height="1300" alt=""><img class="p za" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/zamioculcas.webp" width="1100" height="1100" alt="">',
'    <img class="fg" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/moss.webp" width="1914" height="782" alt=""><img class="di" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/dioscorea.webp" width="1210" height="1386" alt="">',
'  </div></div>',
'  <div class="jungle" aria-hidden="true">',
'    <div class="moth"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/daphnis.webp" width="618" height="364" alt=""></div><div class="moth"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/elpenor.webp" width="582" height="300" alt=""></div><div class="moth big"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/argema.webp" width="494" height="399" alt=""></div><div class="moth"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/smerinthus.webp" width="474" height="233" alt=""></div><div class="moth"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/hero/hyles.webp" width="489" height="275" alt=""></div>',
'  </div>',
'</section>',
'',
'<section class="band catalog" id="catalog">',
'  <div class="wrap">',
'    <h2>Сейчас в продаже</h2>',
'    <p class="lead">Добавьте понравившееся в корзину и оставьте телефон. Оплаты на сайте нет: сначала подтвержу наличие и пришлю свежие фото.</p>',
'    <p class="demo" id="demoNote" hidden>Предпросмотр: товары и цены взяты с Авито 24 декабря 2026 года. Заявки пока не отправляются.</p>',
'    <div class="tools">',
'      <label class="search"><span class="vh">Поиск по названию</span><input id="q" type="search" placeholder="Найти растение"></label>',
'      <label class="pick">Какой у вас свет',
'        <select id="light"><option value="">Не важно</option><option value="солнце">Солнечное окно</option><option value="рассеян">Светло, без прямого солнца</option><option value="тень">Мало света</option></select></label>',
'      <label class="pick">Сначала',
'        <select id="sort"><option value="">Новые</option><option value="up">Дешевле</option><option value="down">Дороже</option></select></label>',
'      <label class="check"><input id="pets" type="checkbox"> Безопасно для кошек и собак</label>',
'    </div>',
'    <div class="chips" id="cats" role="group" aria-label="Категории"></div>',
'    <p class="status" id="status" role="status"></p>',
'    <div class="grid" id="grid"></div>',
'  </div>',
'</section>',
'',
'<section class="band turn" id="turn">',
'  <div class="stage" id="stage"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/spin/raven/00.webp" width="1000" height="1120" alt="Чёрный замиокулькас Равен в терракотовом горшке"><span class="hint" aria-hidden="true">Потяните в сторону</span><div class="zoom"><button type="button" data-zoom="+" aria-label="Приблизить">+</button><button type="button" data-zoom="-" aria-label="Отдалить">−</button></div></div>',
'  <div class="wrap">',
'    <div class="turn-text">',
'      <h2>Покрутите Чёрный Равен</h2>',
'      <p>Молодые листья выходят зелёными и темнеют почти до чёрного. Потяните растение мышью или пальцем и рассмотрите его со всех сторон.</p>',
'      <button class="btn big" type="button" data-find="равен">Растение в наличии</button>',
'      <p class="note">Это 3D-модель сорта. Растение, которое продаётся, снято в карточке товара. Модель сделана по <a href="https://unsplash.com/photos/yXXx0JylAxs" target="_blank" rel="noopener">фото feey, Unsplash</a>.</p>',
'    </div>',
'  </div>',
'</section>',
'',
'<section class="band story" id="about">',
'  <div class="wrap story-in">',
'    <div class="collage">',
'      <div class="pic"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/leaf-dark.jpg" width="600" height="800" loading="lazy" alt="Тёмный бархатный лист в каплях воды"></div>',
'      <div class="pic"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/leaf-light.jpg" width="599" height="800" loading="lazy" alt="Молодая светлая верхушка растения"></div>',
'    </div>',
'    <div class="story-text">',
'      <h2>Семь стеллажей дома</h2>',
'      <p>Растениями занимаюсь всю жизнь, последние пять с лишним лет профессионально. Собираю редкие и сортовые. Грунт для них составляю сам.</p>',
'      <p>Продаю то, что росло у меня в обычной квартире. Перед отправкой обрабатываю от вредителей.</p>',
'      <p>Место для восьмого стеллажа пока ищу. В Telegram пишу, что у меня выросло, а что не получилось, и на какой выставке в Барнауле или Новосибирске меня найти.</p>',
'      <a class="btn big" data-channel data-if="channel" href="#contact" target="_blank" rel="noopener">Читать канал в Telegram</a>',
'      <blockquote><p>Доехало в целости до Томской обл, не замерз, упаковка отличная</p><footer>Из отзыва покупателя на Авито</footer></blockquote>',
'    </div>',
'  </div>',
'</section>',
'',
'<section class="band steps" id="order">',
'  <div class="wrap">',
'    <h2>Как заказать</h2>',
'    <ol>',
'      <li><h3>Соберите корзину</h3><p>Добавьте растения и оставьте телефон.</p></li>',
'      <li><h3>Я свяжусь с вами</h3><p>Подтвержу наличие, пришлю свежие фото именно вашего растения и отвечу на вопросы.</p></li>',
'      <li><h3>Отправлю или отдам лично</h3><p><span data-if="delivery">Отправка: <span data-shop="delivery"></span>. </span><span data-if="address">Самовывоз: <span data-shop="city"></span>, <span data-shop="address"></span>.</span></p></li>',
'    </ol>',
'  </div>',
'  <div class="photo"><img data-breeze crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/lush.jpg" width="451" height="740" alt="Пышный куст с крупными пёстрыми листьями"></div>',
'</section>',
'',
'<section class="band services" id="services">',
'  <div class="wrap">',
'    <h2>Услуги</h2>',
'    <ul>',
'      <li><h3>Обработка растений</h3><p>Осмотрю и обработаю от вредителей.</p><strong>от 500 ₽</strong><button class="btn" type="button" data-ask="Здравствуйте! Нужна обработка растений.">Обсудить</button></li>',
'      <li><h3>Проект озеленения</h3><p>Подберу растения под ваш свет и под то, сколько времени вы готовы на них тратить.</p><strong>от 1 500 ₽</strong><button class="btn" type="button" data-ask="Здравствуйте! Нужен проект озеленения.">Обсудить</button></li>',
'      <li><h3>Помощь по часам</h3><p>Пересадка, уход, оформление растениями.</p><strong>1 500 ₽ в час</strong><button class="btn" type="button" data-ask="Здравствуйте! Нужна помощь с растениями.">Обсудить</button></li>',
'    </ul>',
'  </div>',
'</section>',
'',
'<section class="band care" id="care">',
'  <div class="wrap care-in">',
'    <div class="care-pic"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/akebono.jpg" width="451" height="720" loading="lazy" alt="Замиокулькас с оранжевой молодой веткой и чёрными взрослыми листьями"></div>',
'    <div>',
'      <h2>Когда посылка приехала</h2>',
'      <dl>',
'        <div><dt>С мороза</dt><dd>Не открывайте коробку сразу. Пусть пару часов постоит в комнате, чтобы листья не получили перепад температуры.</dd></div>',
'        <div><dt>Срез листа</dt><dd>Дайте срезу подсохнуть, затем посадите в рыхлый, чуть влажный грунт. Клубень растёт медленно, несколько месяцев.</dd></div>',
'        <div><dt>Полив</dt><dd>Замиокулькас запасает воду в клубнях. Поливайте по мере просыхания грунта: перелив для него опаснее засухи.</dd></div>',
'        <div><dt>Свет</dt><dd>Светлое место без жаркого полуденного солнца. В тени выживет, но почти не будет расти.</dd></div>',
'      </dl>',
'    </div>',
'  </div>',
'</section>',
'',
'<section class="band contact" id="contact">',
'  <img class="haze" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/haze.jpg" width="64" height="37" alt="">',
'  <div class="wrap contact-in">',
'    <div>',
'      <h2>Не знаете, что выбрать?</h2>',
'      <p>Напишите, куда выходят окна, как часто вы бываете дома и есть ли животные. Подскажу, что у вас приживётся.</p>',
'      <ul class="ways" id="ways"></ul>',
'      <img class="window" crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/window.jpg" width="521" height="800" loading="lazy" alt="Домашняя коллекция растений у окна">',
'    </div>',
'    <form id="askForm" class="form" novalidate></form>',
'  </div>',
'</section>',
'</main>',
'',
'<footer class="foot"><div class="wrap"><img crossorigin="anonymous" src="https://tarabrinsemen5-hub.github.io/felix-plants/img/logo.jpg" width="72" height="72" alt="Логотип Felix Plants"><strong data-shop="name">Felix Plants</strong><span><span data-shop="city"></span><span data-if="address">, <span data-shop="address"></span></span></span><a href="privacy.html" data-page="privacy">Обработка персональных данных</a></div>',
'<p class="wrap credits">Мотыльки на первом экране сделаны по фото с Wikimedia Commons, фото обработаны: <a href="https://commons.wikimedia.org/wiki/File:Argema_mittrei_male_mounted.jpg" target="_blank" rel="noopener">Lsadonkey</a>, CC BY-SA 4.0; <a href="https://commons.wikimedia.org/wiki/File:Smerinthus_ocellata_ocellata_BMNHE813674_male_up.jpg" target="_blank" rel="noopener">The Trustees of the Natural History Museum, London</a>, <a href="https://creativecommons.org/licenses/by/3.0/deed.ru" target="_blank" rel="noopener">CC BY 3.0</a>; Didier Descouens, CC BY-SA 4.0 и <a href="https://commons.wikimedia.org/wiki/File:Deilephila_elpenor_MHNT_dos.jpg" target="_blank" rel="noopener">CC BY-SA 3.0</a>. Обработанные изображения доступны на тех же условиях.</p></footer>',
'',
'<dialog id="card" class="modal" aria-label="Растение"></dialog>',
'<dialog id="cart" class="drawer" aria-labelledby="cartTitle">',
'  <div class="drawer-head"><h2 id="cartTitle">Корзина</h2><button class="x" type="button" data-close aria-label="Закрыть">×</button></div>',
'  <div id="cartList"></div>',
'  <form id="orderForm" class="form" novalidate></form>',
'</dialog>',
'',
'<script>// Название, телефон, город и ссылки меняются в Google Таблице, на листе «Настройки».',
'// apiUrl нужен, только если сайт стоит на отдельном хостинге: вставьте адрес веб-приложения (…/exec).',
'window.SHOP = { apiUrl: "__API_URL__", hosted: true, name: "Felix Plants", slogan: "Продаю то, что люблю сам", city: "Барнаул", address: "проспект Ленина, 45", phone: "", telegram: "FelixBeato", channel: "felixplants",',
'  avito: "https://www.avito.ru/user/fe97490f22421a51a1a1f8d8c34be269/profile", rating: "5,0 на Авито по 25 отзывам", delivery: "СДЭК, Почта России, 5post", owner: "", email: "" };',
'</script><script>// Рисованные растения: заставка на главной и замена, пока у товара нет фото.',
'(() => {',
'  // Мягкие переливы цвета: общий набор градиентов на страницу',
'  const defs = document.createElementNS("http://www.w3.org/2000/svg", "svg"), known = new Set();',
'  defs.setAttribute("aria-hidden", "true"); defs.style.cssText = "position:absolute;width:0;height:0"; document.body.append(defs);',
'  const mix = (h, to, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, "0")).join("");',
'  const G = h => {',
'    const id = "g" + h.slice(1);',
'    if (!known.has(id)) { known.add(id); defs.insertAdjacentHTML("beforeend", `<linearGradient id="${id}" x1=".1" y1="1" x2=".8" y2="0"><stop stop-color="${mix(h, 0, .28)}"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${mix(h, 255, .24)}"/></linearGradient>`); }',
'    return `url(#${id})`;',
'  };',
'  const wob = n => Math.sin(n * 12.9898) * .5 + Math.sin(n * 4.1) * .5; // ровная «случайность» от -1 до 1',
'  const f = n => n.toFixed(1);',
'  const g = (x, y, a, s, body, d = 0) =>',
'    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s.toFixed(2)})"><g class="sway" style="--d:${d.toFixed(1)}s">${body}</g></g>`;',
'  // Лист: две половины вокруг изогнутой жилки, боковые жилки и блик. Растёт вверх из точки 0,0.',
'  const leaf = (w, l, a = "#4c9a4f", b = "#2c7040", v = "#b9dfa0") => {',
'    const half = s => `M0 0C${f(s * w * .95)} ${f(-l * .08)} ${f(s * w * 1.1)} ${f(-l * .6)} ${f(s * w * .14)} ${f(-l * .94)}Q${f(s * w * .05)} ${f(-l * .99)} 0 ${f(-l)}Q${f(w * .1)} ${f(-l * .5)} 0 0Z`;',
'    const side = [.2, .36, .52, .68].map(k => [1, -1].map(s => `M${f(w * .05)} ${f(-l * k)}Q${f(s * w * .36)} ${f(-l * (k + .05))} ${f(s * w * .66 * (1 - k * .45))} ${f(-l * (k + .17))}`).join("")).join("");',
'    return `<path fill="${G(a)}" d="${half(1)}"/><path fill="${G(b)}" d="${half(-1)}"/>` + (v === "none" ? "" :',
'      `<path d="${side}" stroke="${v}" stroke-width=".8" stroke-opacity=".38" fill="none"/><path d="M0 0Q${f(w * .1)} ${f(-l * .5)} 0 ${f(-l * .96)}" stroke="${v}" stroke-width="1.5" stroke-opacity=".8" fill="none" stroke-linecap="round"/>',
'      <path fill="#fff" fill-opacity=".17" d="M${f(w * .24)} ${f(-l * .2)}C${f(w * .7)} ${f(-l * .26)} ${f(w * .72)} ${f(-l * .6)} ${f(w * .24)} ${f(-l * .84)}C${f(w * .46)} ${f(-l * .56)} ${f(w * .42)} ${f(-l * .36)} ${f(w * .24)} ${f(-l * .2)}Z"/>`);',
'  };',
'  const pots = { forest: ["#3f7d57", "#1c4a30", "#a7d0b1"], clay: ["#c67a54", "#7e4128", "#f0bf9f"], white: ["#f3efe4", "#b4b39f", "#ffffff"], lime: ["#a9c65a", "#66822b", "#e6f3b4"] };',
'  // Горшок с объёмом, внутри видна земля',
'  const pot = c => {',
'    const [m, d, l] = pots[c] || pots.forest;',
'    return `<path fill="${G(m)}" d="M56 186Q58 228 69 250Q100 263 131 250Q142 228 144 186Z"/><path fill="${d}" fill-opacity=".42" d="M116 188H144Q142 228 131 250Q121 255 108 257Q124 224 116 188Z"/><path d="M68 204Q71 228 79 244" stroke="${l}" stroke-width="6" stroke-opacity=".6" stroke-linecap="round" fill="none"/>',
'    <path fill="${d}" fill-opacity=".3" d="M55 192Q100 212 145 192V200Q100 220 56 200Z"/><path fill="${G(m)}" d="M50 180V190A50 11 0 0 0 150 190V180Z"/><path fill="${d}" fill-opacity=".32" d="M120 188Q142 185 150 180V190Q144 196 122 200Z"/><ellipse cx="100" cy="180" rx="50" ry="10" fill="${mix(m, 255, .3)}"/><ellipse cx="100" cy="181" rx="43" ry="7" fill="#46321f"/>',
'    <g fill="#8d6b49"><circle cx="72" cy="181" r="2"/><circle cx="86" cy="185" r="2.4"/><circle cx="118" cy="184" r="2"/><circle cx="129" cy="180" r="2.2"/></g><g fill="#d8c6a3"><circle cx="80" cy="179" r="1.6"/><circle cx="110" cy="186" r="1.7"/><circle cx="124" cy="183" r="1.4"/></g>`;',
'  };',
'  const stem = (d, w = 4, c = "#5a8f4c") => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;',
'  const mHalf = "M0 0C14 14 44 10 52-12L20-20L58-25C63-37 61-44 57-52L19-40L53-62C49-74 43-81 35-88L14-60L27-94C18-102 8-107 0-113Z";',
'  const mon = `<path fill="${G("#4b9a55")}" stroke="#4b9a55" stroke-width="4" stroke-linejoin="round" d="${mHalf}"/><path transform="scale(-1 1)" fill="${G("#2b7044")}" stroke="#2b7044" stroke-width="4" stroke-linejoin="round" d="${mHalf}"/><path d="M0 0V-104M0-14L38-10M0-14L-38-10M0-34L42-40M0-34L-42-40M0-54L36-72M0-54L-36-72" stroke="#c4e6ae" stroke-width="1.5" stroke-opacity=".8" fill="none"/>`;',
'  // Ветка замиокулькаса изгибается под своим весом, листочки сидят парами и чуть вразнобой',
'  const zam = (list, w, l, steps = [.24, .36, .48, .6, .72, .84]) => list.map(([a, h, pal], i) => {',
'    const bend = a * .62 + wob(i + 3) * 9, X = t => bend * t * t, Y = t => -h * t, tilt = t => Math.atan2(2 * bend * t, h) * 57.3;',
'    const pairs = steps.map((t, k) => {',
'      const s = .74 + .34 * Math.sin(Math.PI * t), q = i * 7 + k;',
'      return `<g transform="translate(${f(X(t))} ${f(Y(t))}) rotate(${f(tilt(t))})"><g transform="rotate(${f(-56 + t * 14 + wob(q) * 8)}) scale(${s.toFixed(2)})">${leaf(w, l, pal[1], pal[0], pal[2])}</g><g transform="rotate(${f(56 - t * 14 + wob(q + 50) * 8)}) scale(${s.toFixed(2)})">${leaf(w, l, pal[0], pal[1], pal[2])}</g></g>`;',
'    }).join("");',
'    return g(100 + a * .22, 182, a * .62, 1, stem(`M0 0Q0 ${f(-h * .5)} ${f(bend)} ${-h}`, 5.5, pal[3]) + pairs + `<g transform="translate(${f(bend)} ${-h + 3}) rotate(${f(tilt(1))})">${leaf(w * .85, l * .9, pal[0], pal[1], pal[2])}</g>`, -i * .8);',
'  }).join("");',
'  const dark = ["#4a625a", "#25382f", "#a9c2b4", "#2f4238"], red = ["#d4475a", "#8e2138", "#ffc6c4", "#7d2a3a"], gold = ["#e9bf62", "#c4853f", "#fff0c4", "#a37a3c"], lime = ["#b4d253", "#73a53b", "#f0f8bd", "#6f913e"];',
'  const draw = {',
'    raven: () => zam([[-52, 104, dark], [54, 100, dark], [-32, 134, dark], [34, 128, dark], [-9, 160, dark], [13, 150, dark]], 15, 38),',
'    akebono: () => zam([[-62, 90, dark], [62, 92, dark], [-38, 114, dark], [40, 112, dark], [-15, 142, red], [17, 148, red], [2, 104, gold]], 17, 42, [.3, .46, .62, .78]),',
'    zenzi: () => zam([[-46, 88, lime], [46, 92, lime], [-15, 122, lime], [18, 114, lime]], 22, 42, [.3, .45, .6, .76]),',
'    yellowvar: () => [[-34, 1], [32, -1]].map(([a, s], i) => g(100, 180, a, 1, stem("M0 0V-34", 6, "#86a74b") + `<g transform="translate(0 -28) scale(${s} 1)">${leaf(50, 128, "#69ad4c", "#458c42", "#e6f3b4")}<g transform="scale(.8 1)" fill="#f4e58c" fill-opacity=".9"><path d="M4-20C26-34 38-62 30-92Q22-62 4-48Z"/><path d="M-2-62C-20-72-26-88-16-104Q-14-86-2-78Z"/><path d="M10-98Q22-104 18-112Q12-108 8-104Z"/></g></g>`, -i)).join("") + `<ellipse cx="100" cy="174" rx="13" ry="15" fill="${G("#c3c987")}"/><path d="M92 168Q100 160 107 168" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>`,',
'    monstera: () => stem("M98 180Q92 130 58 112M100 180Q102 110 104 84M102 180Q116 140 150 124M100 180Q84 160 62 160") + g(104, 88, 4, .74, mon) + g(58, 114, -48, .6, mon, -1.4) + g(150, 126, 52, .6, mon, -2.6) + g(64, 160, -78, .36, mon, -.6),',
'    ficus: () => stem("M100 180Q96 110 102 40", 6, "#8a6a4f") + [[100, 160, -62], [100, 150, 58], [98, 128, -54], [98, 116, 52], [98, 96, -44], [99, 82, 42], [101, 60, -26], [102, 48, 20]].map(([x, y, a], i) => g(x, y, a, 1 - i * .035, leaf(30, 74, "#3f7d57", "#235240", "#e0a596"), -i * .5)).join("") + g(102, 42, 0, .6, leaf(11, 52, "#d9796a", "#b34a45", "#ffc3b5")),',
'    sansevieria: () => [[78, -17, 118], [122, 16, 124], [88, -7, 156], [113, 7, 148], [100, 0, 172], [70, -28, 84], [131, 28, 80]].map(([x, a, l], i) => g(x, 182, a, 1, leaf(18, l, "#e3cc6d", "#c9ab48", "none") + leaf(13, l - 9, "#4f9465", "#2f6b4a", "none") + [.25, .4, .55, .7].map(k => `<path d="M-6 ${f(-l * k)}Q0 ${f(-l * k - 6)} 6 ${f(-l * k)}" stroke="#a7d0a4" stroke-width="2.2" stroke-opacity=".8" fill="none"/>`).join(""), -i * .7)).join(""),',
'    calathea: () => [[-66, 74], [64, 78], [-40, 104], [38, 108], [-14, 122], [14, 100], [-84, 52], [84, 52]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${f(-l * .45)}`, 3, "#8c4a6b") + `<g transform="translate(0 ${f(-l * .38)})">` + leaf(34, l * .72, "#5aad67", "#35844f", "#eef6c4") + "</g>", -i * .6)).join(""),',
'    zamioculcas: () => zam([[-52, 98, ["#57a35a", "#2f7444", "#c4e6ae", "#5a8f4c"]], [54, 96, ["#57a35a", "#2f7444", "#c4e6ae", "#5a8f4c"]], [-30, 130, ["#4c9a4f", "#2c7040", "#c4e6ae", "#5a8f4c"]], [33, 126, ["#4c9a4f", "#2c7040", "#c4e6ae", "#5a8f4c"]], [-8, 156, ["#66b062", "#3a854c", "#d4efbd", "#5a8f4c"]], [13, 146, ["#66b062", "#3a854c", "#d4efbd", "#5a8f4c"]]], 13, 36),',
'    spathiphyllum: () => [[-70, 82], [70, 84], [-48, 104], [48, 106], [-24, 114], [24, 112], [0, 100]].map(([a, l], i) => g(100, 180, a, 1, leaf(22, l), -i * .5)).join("") + [[-15, 146], [11, 160], [34, 132]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${-l + 26}`, 3) + `<g transform="translate(0 ${-l + 30}) rotate(12)">${leaf(22, 46, "#fffdf4", "#e5e3d2", "none")}<rect x="-3" y="-30" width="6" height="25" rx="3" fill="#ecc95e"/></g>`, -i)).join(""),',
'    epipremnum: () => [[-58, 62], [58, 62], [-30, 82], [30, 84], [0, 92]].map(([a, l], i) => g(100, 180, a, 1, stem(`M0 0V${f(-l * .4)}`, 3) + `<g transform="translate(0 ${f(-l * .32)})">${leaf(30, l * .72, "#74b85c", "#478f47", "#f0f8bd")}</g>`, -i * .6)).join("") +',
'      [[1, 60], [-1, 40]].map(([s, x], n) => `<g transform="translate(100 180) scale(${s} 1)">${stem(`M20 0Q${x} -16 ${x + 2} 24T${x - 2} 70`, 3)}${[[x - 2, -4, 60], [x + 2, 18, 140], [x + 3, 38, 80], [x, 56, 160], [x - 2, 72, 175]].map(([a, b, r], i) => g(a, b, r, .8, leaf(20, 34, "#7cbf60", "#4d974c", "#f0f8bd"), -i * .4 - n)).join("")}</g>`).join(""),',
'    cactus: () => `<g class="sway" style="transform-origin:100px 182px"><ellipse cx="100" cy="134" rx="54" ry="54" fill="${G("#529c62")}"/>` + [-36, -18, 0, 18, 36].map(x => `<path d="M100 80Q${100 + x * 2.2} 132 ${100 + x} 184" stroke="#2c6a43" stroke-width="2.5" stroke-opacity=".7" fill="none"/>` + [104, 126, 148, 166].map(y => { const cx = 100 + x * 1.12; return `<path d="M${cx - 5} ${y - 4}L${cx} ${y}L${cx + 5} ${y - 4}M${cx} ${y}V${y - 7}" stroke="#fff3cf" stroke-width="1.6" fill="none"/>`; }).join("")).join("") + `</g>` + [-50, -25, 0, 25, 50].map((a, i) => g(100, 82, a, 1, leaf(11, 32, "#f58aa4", "#dc5f80", "none"), -i * .3)).join("") + `<circle cx="100" cy="80" r="7" fill="#f8cf52"/>`',
'  };',
'  const kinds = Object.keys(draw);',
'  // Свисающая лиана: растёт сверху вниз',
'  const vine = (len, n, x = 0, k = 1) => {',
'    const X = t => Math.sin(t * 7 + x) * 13;',
'    const pts = Array.from({ length: 25 }, (_, i) => `${i ? "L" : "M"}${f(X(i / 24))} ${f(len * i / 24)}`).join("");',
'    return `<g transform="translate(${x} -6)"><g class="hang" style="--d:${f(-x / 40)}s">${stem(pts, 2.6, "#5f9450")}${Array.from({ length: n }, (_, i) => { const t = (i + .6) / n; return g(X(t), len * t, (i % 2 ? 118 : -118) + wob(i + x) * 24, (1.12 - t * .5) * k, leaf(23, 42, ["#74b85c", "#5ea653", "#8cc765"][i % 3], ["#478f47", "#367c42", "#5b9f4c"][i % 3], "#f0f8bd"), -i * .4); }).join("")}</g></g>`;',
'  };',
'  // Тень листвы на стене',
'  const shade = () => `<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#285c33">${[[90, 120, 130, 2.1], [330, 20, 165, 1.7], [40, 430, 60, 2.2], [420, 470, 25, 1.9], [620, 90, 200, 2], [820, 420, -70, 2.3]].map(([x, y, a, s], i) => g(x, y, a, s, `<path d="${mHalf}"/><path transform="scale(-1 1)" d="${mHalf}"/>`, -i)).join("")}</g></svg>`;',
'  // Мох и грунт рисуются без горшка',
'  const dots = (n, x, y, w, h, colors, r) => Array.from({ length: n }, (_, i) => { const a = (i * 61.8) % 100 / 100, b = (i * 75.49 + 17) % 100 / 100; return `<circle cx="${(x + a * w).toFixed(1)}" cy="${(y + b * h).toFixed(1)}" r="${r * (.7 + (i % 4) * .2)}" fill="${colors[i % colors.length]}"/>`; }).join("");',
'  const goods = {',
'    moss: `<path fill="#4f8a34" d="M22 186Q18 150 46 150Q52 122 82 130Q100 104 124 128Q152 118 158 148Q184 152 178 186Z"/>${dots(70, 32, 140, 134, 44, ["#8fc246", "#6fa93a", "#b9dc62", "#3d7429"], 5)}<path fill="#dfeee2" fill-opacity=".75" d="M14 178H186L174 250Q172 258 164 258H36Q28 258 26 250Z"/>${dots(50, 38, 194, 124, 52, ["#8fc246", "#6fa93a", "#4f8a34"], 5)}<rect x="8" y="172" width="184" height="14" rx="6" fill="#fff"/><path d="M34 196L41 244" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,',
'    soil: `<path fill="#5b4636" d="M44 84Q100 72 156 84L166 246Q166 258 154 258H46Q34 258 34 246Z"/><path fill="#46352a" d="M120 78Q140 80 156 84L166 246Q166 258 154 258H122Q134 168 120 78Z"/>${dots(110, 46, 98, 106, 146, ["#8a6a4f", "#e8dcc4", "#c06a42", "#2f241d", "#a98e6c"], 4)}<path fill="#cfe3cf" d="M50 52Q72 60 84 78H116Q130 58 152 54L156 86Q100 74 44 86Z"/><path d="M78 78H122" stroke="#1f6a45" stroke-width="8" stroke-linecap="round"/><path d="M48 100L43 236" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/><path fill="#fff" d="M66 140H134V196H66Z"/><path fill="#2f8f57" d="M100 188C78 176 82 156 100 146C118 156 122 176 100 188Z"/><path fill="#1d6b43" d="M100 188C122 176 118 156 100 146Z"/>`',
'  };',
'  const plant = (kind, color = "forest") => goods[kind] ? `<g class="leaves">${goods[kind]}</g>` : `${pot(color)}<g class="leaves">${(draw[kind] || draw.zamioculcas)()}</g>`;',
'  const svg = (kind, color) => `<svg viewBox="-14 -4 228 268" aria-hidden="true">${plant(kind, color)}</svg>`;',
'  // Подбор рисунка по названию товара',
'  const names = [[/мох/i, "moss"], [/грунт|субстрат/i, "soil"], [/рав[еэ]н|raven/i, "raven"], [/бл[эе]к акебоно|пинк/i, "akebono"], [/елоу|yellow|вариегат/i, "yellowvar"], [/зензи|акебоно/i, "zenzi"],',
'    [/монстер/i, "monstera"], [/фикус/i, "ficus"], [/сансев|щучий/i, "sansevieria"], [/калате|марант|строманте/i, "calathea"],',
'    [/замиокул|долларов/i, "zamioculcas"], [/спатиф|антур/i, "spathiphyllum"], [/эпипремн|сциндапс|потос|хойя|плющ|филодендр/i, "epipremnum"], [/кактус|суккул|хаворт|эхевер|алоэ|молоча/i, "cactus"]];',
'  const guess = t => { const f = names.find(([r]) => r.test(t)); return f ? f[1] : kinds[[...String(t)].reduce((s, c) => s + c.charCodeAt(0), 0) % kinds.length]; };',
'',
'  window.PLANTS = {',
'    plant, svg, guess, shade, colors: Object.keys(pots),',
'    demo: [',
'  { "id": "a8322826618", "avitoId": "8322826618", "photos": "https://c90.img.avito.st/image/1/1.Kx5vg7a4h_dZNAX6Ne9xKnwjhfHRIgXhWS-F9d8qj_3Z.6gI95NwyVlCxsK6eDEKD7iii8rqf5JyoTTo0tkWcauk", "name": "Замиокулькас Чёрный Равен", "category": "Растения", "price": 6000, "size": "Взрослое растение в горшке", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Взрослый куст с почти чёрными листьями. Молодые побеги выходят зелёными и темнеют по мере созревания.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_chernyy_raven_8322826618" },',
'  { "id": "a8322637235", "avitoId": "8322637235", "photos": "https://50.img.avito.st/image/1/1.h1ojw7a4K7MVdKm-IfXiVTBjKbWdYqmlFW8psZNqI7mV.6sOtuf1VzK-X7UWGA7irSeSfEktqVWj_gE90EDxseeM", "name": "Замиокулькас Блэк Акебоно Пинк, срез листа", "category": "Растения", "price": 2500, "size": "Один зрелый лист", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Химерный сорт, который меняет цвет: новая ветка раскрывается золотистой, проходит через розовый и бордовый и за 4–6 месяцев становится чёрной.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/srez_lista_zamiokulkas_blek_akebono_pink_8322637235" },',
'  { "id": "a8289870974", "avitoId": "8289870974", "photos": "https://b00.img.avito.st/image/1/1.JPBvGra4iBlZrQoUK1Yxsnu6ih_RuwoPWbaKG9-zgBPZ._VAEHvQOkWBU5ZXHzAHaW_JnW0wZ3h1u7qZhCjx0hYM?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Замиокулькас Зензи Акебоно", "category": "Растения", "price": 3500, "size": "Срез на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Компактный сорт, его ещё называют «золотой гном». Растение домашнее, обработано от вредителей. Могу укоренить срез для вас, напишите об этом в комментарии.", "variants": "Срез листа = 3500\\nМакушка = 6500", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_akebono_8289870974" },',
'  { "id": "a8097952121", "avitoId": "8097952121", "photos": "https://c80.img.avito.st/image/1/1.aNREhLa4xD1yM0YwGPFxv30kxjv6JUYrcijGP_QtzDfy.MpOhQFuVuaJjSvsZ4ccDNoSaIVA1GDhlgyQI8SeLAaU", "name": "Замиокулькас Зензи Елоу Вар", "category": "Растения", "price": 7900, "size": "Срез, один из двух листьев на выбор", "light": "Рассеянный свет", "water": "По мере просыхания грунта", "pets": "нет", "about": "Вариегатный зензи с очень крупными листьями, от тайского садовода BigPol. Растение из личной коллекции.", "variants": "", "avito": "https://www.avito.ru/barnaul/rasteniya/zamiokulkas_zenzi_elou_var_8097952121" },',
'  { "id": "a7906524248", "avitoId": "7906524248", "photos": "https://c90.img.avito.st/image/1/1._1ifh7a4U7GpMNG87YDUWacnUbchJtGnqStRsy8uW7sp.QlraknMiwvxZWpvfB89ptvtXpYYOmbDjc0g8FMxh1OI\\nhttps://b00.img.avito.st/image/1/1.1XgbAra4eZEttfucPQWfe1eje5elo_uHLa57k6urcZut.rBuG0_9rxGcRfgD6c1w_Ts9-BQCFyfAfBaziALpCizY?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Живой мох для растений", "category": "Мох", "price": 150, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Живой мох: для посадки, укоренения и декора горшков.", "variants": "1 л = 150\\n10 л = 1400\\n20 л = 2700", "avito": "https://www.avito.ru/barnaul/rasteniya/moh_7906524248" },',
'  { "id": "a7778913460", "avitoId": "7778913460", "photos": "https://b20.img.avito.st/image/1/1.FziQh7a4u9GmMDncsvdjLagnudcuJjnHpiu50yAus9sm.CQWxzbOKvy0SLebVL1R7I_z0oTYv8iHSsHAiBTnt55s?cqp=2.YN7dHnrK-mhyvtTBpyubvaFoUVdTM3W7BFy5YaeXzZ_Q2glMrBb_s4irqaJhHlfJPgeDGUqVXQ==", "name": "Авторский грунт для растений", "category": "Грунт", "price": 250, "size": "От 1 до 20 литров", "light": "", "water": "", "pets": "", "about": "Рыхлый воздушный грунт из 10 компонентов, в том числе минералов. Хорошо пропускает воду и воздух, поэтому корням проще пережить лишний полив.", "variants": "1 л = 250\\n5 л = 1100\\n10 л = 1900\\n15 л = 2700\\n20 л = 3350", "avito": "https://www.avito.ru/barnaul/rasteniya/grunt_dlya_rasteniy_7778913460" }',
']',
'  };',
'})();',
'</script><script>{',
'const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];',
'const esc = v => String(v ?? "").replace(/[&<>"\']/g, c => `&#${c.charCodeAt(0)};`);',
'const rub = n => Number(n) > 0 ? Number(n).toLocaleString("ru-RU") + " ₽" : "Цена по запросу";',
'const web = u => /^https:\\/\\//i.test(u || "") ? u : "";',
'const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };',
'const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;',
'const S = window.SHOP, P = window.PLANTS, live = !!S.apiUrl;',
'const fields = ["#dfe9cd", "#cfe0bd", "#ebeecb", "#d6e5d0"];',
'// Варианты товара: «1 л = 250», каждый с новой строки',
'const vars = p => Array.isArray(p.variants) ? p.variants : String(p.variants || "").split("\\n").map(s => s.split("=")).filter(a => a.length > 1).map(([a, b]) => ({ label: a.trim(), price: Number(b.replace(/\\D/g, "")) }));',
'const cost = (p, label) => label ? vars(p).find(v => v.label === label)?.price : p.price;',
'const from = p => vars(p).length ? Math.min(...vars(p).map(v => v.price)) : p.price;',
'document.documentElement.classList.add("js");',
'',
'let items = [], cart = mem.get("cart", {}), cat = "";',
'',
'// ---------- Живое фото с глубиной: листья колышутся, передний план сдвигается сильнее дальнего ----------',
'// Двигаются только зелёные участки снимка. Без WebGL или при отключённых анимациях остаётся обычное фото.',
'function breeze(img) {',
'  if (calm) return;',
'  const w = img.naturalWidth, h = img.naturalHeight, cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: false });',
'  if (!w || !gl) return;',
'  cv.width = w; cv.height = h; cv.setAttribute("aria-hidden", "true");',
'  const m = document.createElement("canvas"), mw = m.width = 64, mh = m.height = Math.round(64 * h / w), c = m.getContext("2d");',
'  c.drawImage(img, 0, 0, mw, mh);',
'  const d = c.getImageData(0, 0, mw, mh), a = d.data;',
'  // Красный канал: где зелень. Зелёный канал: глубина, ближе всего нижние растения, дальше всего окно',
'  let z = new Float32Array(mw * mh);',
'  for (let i = 0; i < z.length; i++) { const g = Math.max(0, Math.min(1, (a[i * 4 + 1] - a[i * 4] * .5 - a[i * 4 + 2] * .5 - 6) / 28)), y = Math.floor(i / mw) / mh; a[i * 4] = g * 255; z[i] = .6 * y * y * (3 - 2 * y) + .4 * g; }',
'  for (let n = 0; n < 4; n++) z = z.map((_, i) => { const X = i % mw, Y = Math.floor(i / mw); let s = 0; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) s += z[Math.max(0, Math.min(mh - 1, Y + q)) * mw + Math.max(0, Math.min(mw - 1, X + r))]; return s / 25; });',
'  z.forEach((v, i) => { a[i * 4 + 1] = v * 255; });',
'  c.putImageData(d, 0, 0);',
'  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();',
'  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}"));',
'  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform sampler2D f,g;uniform float t;uniform vec2 q,e;',
'void main(){vec2 w=.5+(v-.5)*.93;float z=texture2D(g,w).g;w+=e*(z-.35);float m=texture2D(g,w).r;float gust=.55+.45*sin(t*.31+v.x*2.2);',
'float a=sin(t*1.15+v.x*8.+v.y*5.)+.5*sin(t*2.1+v.y*15.-v.x*6.);float b=cos(t*.9+v.x*11.-v.y*4.);',
'vec2 k=v-q;vec2 o=vec2(a,b*.45)*.0065*gust+k*exp(-dot(k,k)*28.)*-.09;',
'vec3 c=texture2D(f,w+o*m).rgb;float s=sin(v.x*5.+v.y*3.+t*.21)*sin(v.y*6.-v.x*2.+t*.17);',
'gl_FragColor=vec4(c*(1.+.11*s*(.35+.65*m)),1.);}`));',
'  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;',
'  gl.viewport(0, 0, w, h); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);',
'  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);',
'  [img, m].forEach((s, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s);',
'    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); });',
'  const u = n => gl.getUniformLocation(pr, n), ut = u("t"), uq = u("q"), ue = u("e"); gl.uniform1i(u("f"), 0); gl.uniform1i(u("g"), 1);',
'  let on = false, last = 0, x = -2, y = -2, tx = -2, ty = -2, ex = 0, ey = 0, gx = 0, gy = 0, hand = 0;',
'  const draw = now => {',
'    if (!on) return; requestAnimationFrame(draw);',
'    if (now - last < 32) return; last = now; // 30 кадров в секунду хватает и бережёт батарею',
'    x += (tx - x) * .08; y += (ty - y) * .08;',
'    // Без курсора (телефон) камера сама медленно плывёт и отвечает на прокрутку',
'    if (now - hand > 2500) { gx = Math.sin(now / 3800) * .7; gy = Math.cos(now / 5200) * .3 + (box.getBoundingClientRect().top / innerHeight) * .8; }',
'    ex += (Math.max(-1, Math.min(1, gx)) - ex) * .06; ey += (Math.max(-1, Math.min(1, gy)) - ey) * .06; gl.uniform2f(ue, ex * .05, ey * .03);',
'    gl.uniform1f(ut, now / 1000 % 3600); gl.uniform2f(uq, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);',
'  };',
'  cv.addEventListener("webglcontextlost", () => { on = false; cv.remove(); });',
'  // Листья мягко расступаются у курсора; координаты с учётом обрезки фото по краям',
'  const box = img.parentElement, py = parseFloat(getComputedStyle(img).objectPosition.split(" ")[1]) / 100;',
'  box.closest("section").addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return;',
'    const r = box.getBoundingClientRect(), k = Math.max(r.width / w, r.height / h); if (x < -1) { x = .5; y = -.5; }',
'    hand = performance.now(); gx = (e.clientX / innerWidth - .5) * 2; gy = (e.clientY / innerHeight - .5) * 2;',
'    tx = (e.clientX - r.left - (r.width - w * k) / 2) / (w * k); ty = (e.clientY - r.top - (r.height - h * k) * py) / (h * k); });',
'  box.append(cv);',
'  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(draw); }).observe(box);',
'}',
'',
'// Карточка наклоняется за курсором, растение внутри чуть отстаёт',
'if (!calm) {',
'  const flat = () => $$("#grid .pic.tilt").forEach(b => { b.classList.remove("tilt"); ["--rx", "--ry", "--mx", "--my"].forEach(k => b.style.removeProperty(k)); });',
'  $("#grid").addEventListener("pointermove", e => {',
'    const b = e.pointerType === "mouse" && e.target.closest(".item .pic"); if (!b) return flat();',
'    if (!b.classList.contains("tilt")) { flat(); b.classList.add("tilt"); }',
'    const x = e.offsetX / b.offsetWidth - .5, y = e.offsetY / b.offsetHeight - .5, s = (k, v) => b.style.setProperty(k, v);',
'    s("--ry", x * 16 + "deg"); s("--rx", -y * 13 + "deg"); s("--mx", -x * 22 + "px"); s("--my", -y * 22 + "px");',
'  });',
'  $("#grid").addEventListener("pointerleave", flat);',
'}',
'',
'// ---------- Каталог ----------',
'const pic = (p, i = 0) => {',
'  const u = web(p.photos?.[i]);',
'  return u ? `<img src="${esc(u)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" data-name="${esc(p.name)}">` : P.svg(P.guess(p.name), p.pot || P.colors[p.name.length % 4]);',
'};',
'// Пропавшее фото заменяем рисунком. Авито вместо ошибки отдаёт картинку в 1 пиксель, поэтому проверяем и размер',
'const lost = e => { const i = e.target; if (i.matches?.("img[data-name]") && (e.type === "error" || i.naturalWidth < 3)) i.outerHTML = P.svg(P.guess(i.dataset.name), "forest"); };',
'document.addEventListener("error", lost, true); document.addEventListener("load", lost, true);',
'const max = p => p.stock === "" || p.stock == null ? 99 : Number(p.stock);',
'',
'function cats() {',
'  const all = [...new Set(items.map(p => p.category).filter(Boolean))];',
'  if (!all.includes(cat)) cat = "";',
'  $("#cats").innerHTML = all.length > 1 ? ["", ...all].map(c => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c || "Все")}</button>`).join("") : "";',
'}',
'function fits(p, want) {',
'  const l = (p.light || "").toLowerCase();',
'  return !want || /любой/.test(l) || l.includes(want);',
'}',
'function render() {',
'  const q = $("#q").value.trim().toLowerCase(), s = $("#sort").value;',
'  $(".tools").hidden = items.length < 9;',
'  let list = items.filter(p => (!cat || p.category === cat) && (!q || p.name.toLowerCase().includes(q)) && fits(p, $("#light").value) && (!$("#pets").checked || /^да/i.test(p.pets)));',
'  if (s) list = [...list].sort((a, b) => ((a.price || 1e9) - (b.price || 1e9)) * (s === "up" ? 1 : -1));',
'  $("#status").textContent = list.length ? "" : items.length ? "Под такие условия ничего нет. Уберите часть фильтров или напишите мне, подскажу замену." : "Сейчас всё распродано. Напишите мне, и я сообщу о новых растениях.";',
'  $("#grid").innerHTML = list.map(p => `<article class="item grow-in" data-id="${esc(p.id)}">',
'    <button class="pic" type="button" data-open style="--c:${fields[items.indexOf(p) % 4]}" aria-label="Подробнее: ${esc(p.name)}">${pic(p)}</button>',
'    <h3><button type="button" data-open>${esc(p.name)}</button></h3><small>${esc(p.size)}</small>',
'    <div class="buy"><span class="price">${vars(p).length ? "от " : ""}${rub(from(p))}</span><button class="btn" type="button" ${vars(p).length ? "data-open" : "data-add"} ${max(p) < 1 ? "disabled" : ""}>${max(p) < 1 ? "Продано" : vars(p).length ? "Выбрать" : "В корзину"}</button></div></article>`).join("");',
'  reveal($("#grid"));',
'}',
'const io = new IntersectionObserver(es => { let n = 0; es.forEach(e => { if (e.isIntersecting) { e.target.style.setProperty("--r", (n++ % 4) * .08 + "s"); e.target.classList.add("on"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });',
'const reveal = r => r.querySelectorAll(".grow-in:not(.on),.draw:not(.on)").forEach(e => io.observe(e));',
'',
'function openCard(id, n = 0) {',
'  const p = items.find(x => x.id === id); if (!p) return;',
'  const facts = [["Размер", p.size], ["Свет", p.light], ["Полив", p.water], ["Животным", /^да/i.test(p.pets) ? "Безопасно" : /^нет/i.test(p.pets) ? "Ядовито при поедании, держите подальше" : p.pets]].filter(f => f[1]);',
'  $("#card").innerHTML = `<button class="x" type="button" data-close aria-label="Закрыть">×</button><div class="modal-in" data-id="${esc(p.id)}"><div class="pic" style="--c:${fields[items.indexOf(p) % 4]}">${pic(p, n)}</div><div class="info">',
'    <h2>${esc(p.name)}</h2>',
'    ${p.photos?.length > 1 ? `<div class="thumbs">${p.photos.map((u, i) => web(u) ? `<button type="button" data-photo="${i}" aria-label="Фото ${i + 1}"><img src="${esc(u)}" alt="" referrerpolicy="no-referrer"></button>` : "").join("")}</div>` : ""}',
'    ${p.about ? `<p>${esc(p.about)}</p>` : ""}',
'    <dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>',
'    ${vars(p).length ? `<fieldset class="vars"><legend>Что положить в корзину</legend>${vars(p).map((v, i) => `<label><input type="radio" name="variant" value="${esc(v.label)}" ${i ? "" : "checked"}><span>${esc(v.label)}<b>${rub(v.price)}</b></span></label>`).join("")}</fieldset>` : ""}',
'    ${web(p.avito) ? `<a class="link" href="${esc(p.avito)}" target="_blank" rel="noopener">Объявление на Авито</a>` : ""}',
'    <div class="row buybar">${vars(p).length ? "" : `<span class="price">${rub(p.price)}</span>`}<button class="btn big" type="button" data-add ${max(p) < 1 ? "disabled" : ""}>${max(p) < 1 ? "Продано" : "В корзину"}</button></div></div></div>`;',
'  if (!$("#card").open) $("#card").showModal();',
'}',
'',
'// ---------- Корзина ----------',
'const lines = () => Object.entries(cart).map(([key, qty]) => { const [id, v = ""] = key.split("|"), p = items.find(x => x.id === id); return { key, p, v, qty, price: p && cost(p, v) }; }).filter(l => l.p && (l.v ? l.price !== undefined : !vars(l.p).length));',
'function drawCart() {',
'  mem.set("cart", cart);',
'  const ls = lines(), sum = ls.reduce((s, l) => s + (Number(l.price) || 0) * l.qty, 0);',
'  $("#cartCount").textContent = ls.reduce((s, l) => s + l.qty, 0);',
'  $("#cartList").innerHTML = ls.length ? ls.map(({ key, p, v, qty, price }) => `<div class="line" data-key="${esc(key)}"><div class="pic">${pic(p)}</div><div><strong>${esc(p.name)}</strong><br>${v ? esc(v) + ", " : ""}${rub(price)}</div>',
'    <div class="qty"><button type="button" data-q="-1" aria-label="Меньше">−</button><span>${qty}</span><button type="button" data-q="1" aria-label="Больше" ${qty >= max(p) ? "disabled" : ""}>+</button></div></div>`).join("") + `<div class="total"><span>Итого</span><span>${rub(sum)}</span></div>`',
'    : `<div class="empty"><p>Здесь пока пусто. Добавьте растение из каталога.</p><a class="btn big" href="#catalog" data-close>Выбрать растение</a></div>`;',
'  $("#orderForm").hidden = !ls.length;',
'}',
'function add(id, btn) {',
'  const p = items.find(x => x.id === id); if (!p) return;',
'  const v = vars(p).length ? $("#card input[name=variant]:checked")?.value : "", key = v ? id + "|" + v : id;',
'  if (cart[key] >= max(p)) { $("#card").close(); return openCart(); } // всё, что есть в наличии, уже в корзине',
'  cart[key] = Math.min((cart[key] || 0) + 1, 99);',
'  if (!$("#orderForm").querySelector("[name=name]")) form($("#orderForm"), true);',
'  drawCart();',
'  const c = $("#cartCount"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");',
'  if ($("#card").open) { $("#card").close(); openCart(); return; }',
'  btn.textContent = "Добавлено"; btn.classList.add("added"); clearTimeout(btn.t);',
'  btn.t = setTimeout(() => { btn.textContent = "В корзину"; btn.classList.remove("added"); }, 1600);',
'  if (calm || !btn.animate) return;',
'  const a = btn.getBoundingClientRect(), b = c.getBoundingClientRect(), f = document.createElement("div");',
'  f.className = "fly"; f.innerHTML = \'<svg viewBox="0 0 26 40"><path d="M13 40C-5 26 0 8 13 0c13 8 18 26 0 40z" fill="#4f9a3c"/></svg>\';',
'  f.style.cssText = `left:${a.left + a.width / 2}px;top:${a.top}px`; document.body.append(f);',
'  const dx = b.left - a.left - a.width / 2, dy = b.top - a.top;',
'  f.animate([{ transform: "none" }, { transform: `translate(${dx * .5}px,${dy * .5 - 90}px) rotate(200deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) rotate(400deg) scale(.4)` }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();',
'}',
'const openCart = () => { drawCart(); $("#cart").showModal(); };',
'',
'// ---------- Заявка ----------',
'function form(f, order) {',
'  const k = f.id;',
'  f.innerHTML = `<label for="${k}n">Как вас зовут<input id="${k}n" name="name" autocomplete="name" maxlength="80" required></label>',
'  <label for="${k}p">Телефон<input id="${k}p" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" placeholder="+7" required></label>',
'  <label for="${k}w">Как удобнее связаться<select id="${k}w" name="contact"><option>Позвонить</option><option>Telegram</option><option>WhatsApp</option><option>MAX</option></select></label>',
'  <label for="${k}c">${order ? "Комментарий" : "Ваш вопрос"}<textarea id="${k}c" name="comment" maxlength="1000" ${order ? "" : "required"}></textarea></label>',
'  <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">',
'  <label class="check"><input type="checkbox" name="consent" required><span>Согласен(на) на <a href="privacy.html" data-page="privacy" target="_blank">обработку персональных данных</a></span></label>',
'  <p class="err" role="alert"></p><button class="btn big">${order ? "Отправить заявку" : "Отправить вопрос"}</button>`;',
'  pages(f);',
'  f.dataset.rid = crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random();',
'}',
'async function send(e) {',
'  e.preventDefault();',
'  const f = e.target, order = f.id === "orderForm", err = f.querySelector(".err"), btn = f.querySelector(".btn"), v = Object.fromEntries(new FormData(f));',
'  const bad = (n, t) => { f.elements[n].setAttribute("aria-invalid", "true"); f.elements[n].focus(); err.textContent = t; };',
'  [...f.elements].forEach(x => x.removeAttribute("aria-invalid")); err.textContent = "";',
'  if (!v.name.trim()) return bad("name", "Напишите, как к вам обращаться.");',
'  if (!/^\\d{10,15}$/.test(v.phone.replace(/\\D/g, ""))) return bad("phone", "Проверьте телефон: нужно не меньше 10 цифр.");',
'  if (!order && !v.comment.trim()) return bad("comment", "Напишите ваш вопрос.");',
'  if (!v.consent) return bad("consent", "Без согласия я не могу принять заявку.");',
'  btn.disabled = true; btn.textContent = "Отправляю…";',
'  try {',
'    let num = "";',
'    if (live) {',
'      const r = await fetch(S.apiUrl, { method: "POST", body: JSON.stringify({ ...v, action: "order", consent: true, requestId: f.dataset.rid, items: order ? lines().map(l => ({ id: l.p.id, variant: l.v, qty: l.qty })) : [] }) });',
'      const j = await r.json(); if (!j.ok) throw Error(j.error); num = j.number;',
'    } else await new Promise(r => setTimeout(r, 500));',
'    if (order) { cart = {}; drawCart(); f.hidden = false; }',
'    f.innerHTML = `<div class="done" role="status"><img src="${$(".logo img").src}" width="130" height="130" alt=""><h3>${live ? `Заявка ${esc(num)} принята` : "Демо: форма работает"}</h3><p>${live ? "Скоро свяжусь с вами." : "Заявка никуда не отправлена, потому что таблица и Telegram ещё не подключены."}</p></div>`;',
'  } catch (x) {',
'    err.textContent = x.message && !/fetch|JSON|network/i.test(x.message) ? x.message : "Не получилось отправить. Проверьте интернет и нажмите ещё раз.";',
'    btn.disabled = false; btn.textContent = "Попробовать ещё раз";',
'  }',
'}',
'',
'// ---------- Настройки магазина и запуск ----------',
'function pages(r = document) { if (S.hosted) r.querySelectorAll("[data-page]").forEach(a => { a.href = S.apiUrl + "?page=" + a.dataset.page; a.target = "_blank"; }); }',
'// Первый экран: мох прорастает, из него поднимаются растения, между ними летают мотыльки',
'function intro() {',
'  const h = $(".hero h1"), v = $("#moss"), t = h.textContent; let n = 0;',
'  h.setAttribute("aria-label", t);',
'  h.innerHTML = t.split(" ").map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c" style="--i:${n++}">${esc(c)}</span>`).join("")}</span>`).join(" ").replace(/(,<\\/span><\\/span>) /, "$1 <br>");',
'  const bar = $(".top"), nav = $("#nav"), bt = $("#burger");',
'  const menu = on => { nav.classList.toggle("open", on); bt.setAttribute("aria-expanded", on); };',
'  bt.onclick = () => menu(!nav.classList.contains("open"));',
'  document.addEventListener("click", e => { if (!e.target.closest("#burger")) menu(false); });',
'  document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });',
'  const edge = () => bar.classList.toggle("solid", scrollY > 40); addEventListener("scroll", edge, { passive: true }); edge();',
'  const STOP = 2.6, box = $(".jungle"), moths = $$(".moth"); // дальше в ролике появляются бабочки, поэтому мох замирает раньше',
'  // Крылья и тело бражника: три копии снимка, у каждой видна своя часть',
'  moths.forEach(m => { const i = m.firstElementChild; m.replaceChildren(...["l", "r", "b"].map(k => { const c = i.cloneNode(); c.className = k; return c; })); });',
'  $("#home").classList.add("grow");',
'  if (calm) { v.onloadedmetadata = () => { v.currentTime = STOP; }; if (v.readyState) v.onloadedmetadata(); return; }',
'  let seen = false, start = 0, run = 0;',
'  const hold = () => { if (v.currentTime >= STOP) v.pause(); else if (seen && !v.paused) requestAnimationFrame(hold); };',
'  const play = () => { if (seen && v.currentTime < STOP) v.play().then(hold).catch(() => {}); };',
'  // Бражник зависает, потом перелетает к следующему растению. Точки в долях экрана: для компьютера и для телефона',
'  const wide = [[[.31, .64], [.62, .63], [.5, .75], [.36, .7]], [[.8, .32], [.77, .6], [.56, .68], [.72, .64]], [[.13, .3], [.2, .56], [.08, .5]], [[.9, .24], [.84, .44], [.95, .56]], [[.44, .72], [.56, .6], [.38, .82], [.66, .76]]],',
'    slim = [[[.24, .72], [.62, .72], [.78, .76]], [[.8, .73], [.46, .76], [.2, .82]], [[.17, .71], [.32, .78], [.14, .74]], [[.86, .72], [.7, .8], [.9, .84]], [[.5, .72], [.38, .88], [.62, .9]]];',
'  const fly = t => {',
'    run = seen ? requestAnimationFrame(fly) : 0; start ||= t; const s = (t - start) / 1000, W = box.clientWidth, H = box.clientHeight;',
'    moths.forEach((m, n) => {',
'      const P = (W < 700 ? slim : wide)[n], T = 7.5 + n * .9, k = s / T + n * .5, i = Math.floor(k), f = Math.min(1, (k - i) * T / 2.4), e = f * f * (3 - 2 * f), a = P[i % P.length], b = P[(i + 1) % P.length], arc = Math.sin(Math.PI * e);',
'      const x = (a[0] + (b[0] - a[0]) * e) * W + Math.sin(s * 1.7 + n) * 9 + Math.sin(s * 3.1) * 4, y = (a[1] + (b[1] - a[1]) * e) * H - arc * H * .025 + Math.sin(s * 2.3 + n * 2) * 8;',
'      m.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${(b[0] - a[0]) * arc * 95 + Math.sin(s * 1.1 + n) * 7 + (n ? -14 : 12)}deg)`;',
'    });',
'  };',
'  new IntersectionObserver(([e]) => { seen = e.isIntersecting; $("#home").classList.toggle("still", !seen); if (!seen) return v.pause(); play(); if (!run) run = requestAnimationFrame(fly); }).observe(v);',
'}',
'function shop() {',
'  $$("[data-shop]").forEach(e => { const v = S[e.dataset.shop] || ""; if (e.textContent !== v) e.textContent = v; });',
'  $$("[data-if]").forEach(e => { e.hidden = !S[e.dataset.if]; });',
'  $$("[data-channel]").forEach(e => { e.href = "https://t.me/" + encodeURIComponent(String(S.channel || "").replace(/^@|^https:\\/\\/t\\.me\\//, "")); });',
'  $$("[data-avito]").forEach(e => { e.href = web(S.avito) || "#contact"; });',
'  const tg = String(S.telegram || "").replace(/^@|^https:\\/\\/t\\.me\\//, "");',
'  $$("[data-tg]").forEach(e => { e.href = "https://t.me/" + encodeURIComponent(tg); });',
'  $("#ways").innerHTML = [S.phone && `<li><a href="tel:${esc(String(S.phone).replace(/[^\\d+]/g, ""))}">${esc(String(S.phone).replace(/^(8|\\+7)(\\d{3})(\\d{3})(\\d\\d)(\\d\\d)$/, "$1 $2 $3-$4-$5"))}</a></li>`, tg && `<li><a href="https://t.me/${encodeURIComponent(tg)}" target="_blank" rel="noopener">Написать в Telegram</a></li>`, web(S.avito) && `<li><a href="${esc(S.avito)}" target="_blank" rel="noopener">Мой профиль на Авито</a></li>`].filter(Boolean).join("");',
'}',
'// Сначала растения, потом мох и грунт',
'const rank = p => /мох/i.test(p.category) ? 1 : /грунт/i.test(p.category) ? 2 : 0;',
'function show(d) { items = (d.items || []).map(p => ({ ...p, photos: Array.isArray(p.photos) ? p.photos : String(p.photos || "").split("\\n") })).sort((a, b) => rank(a) - rank(b)); Object.assign(S, d.shop || {}); shop(); cats(); render(); drawCart(); }',
'async function load() {',
'  if (!live) { $("#demoNote").hidden = false; return show({ items: P.demo }); }',
'  const old = mem.get("catalog"); if (old) show(old); else { $("#status").textContent = "Загружаю каталог…"; $("#grid").innerHTML = `<div class="item skel" aria-hidden="true"><div class="pic"></div><i></i><i></i></div>`.repeat(4); }',
'  try {',
'    const j = await (await fetch(S.apiUrl + "?action=catalog")).json(); if (!j.ok) throw 0;',
'    const d = { items: j.items, shop: j.shop };',
'    if (JSON.stringify(d) !== JSON.stringify(old)) { mem.set("catalog", d); show(d); }',
'  } catch { if (!old) $("#grid").innerHTML = "", $("#status").textContent = "Каталог не загрузился. Обновите страницу или напишите мне."; }',
'}',
'',
'document.addEventListener("click", e => {',
'  const t = e.target, id = t.closest("[data-id]")?.dataset.id, b = s => t.closest(s);',
'  if (t === $("#cart") || t === $("#card") || b("[data-close]")) { b("dialog").close(); if (!b("[data-close][href]")) return; }',
'  if (b("[data-add]")) return add(id, b("[data-add]"));',
'  if (b("[data-find]")) { const w = b("[data-find]").dataset.find, p = items.find(x => x.name.toLowerCase().includes(w)); return p ? openCard(p.id) : $("#catalog").scrollIntoView(); }',
'  if (b("[data-open]")) return openCard(id);',
'  if (b("[data-photo]")) return openCard(id, +b("[data-photo]").dataset.photo);',
'  if (b("[data-cat]")) { cat = b("[data-cat]").dataset.cat; cats(); return render(); }',
'  if (b("[data-q]")) { const k = b("[data-key]").dataset.key; cart[k] += +b("[data-q]").dataset.q; if (cart[k] < 1) delete cart[k]; return drawCart(); }',
'  if (b("[data-ask]")) { const c = $("#askForm [name=comment]"); if (c) c.value = b("[data-ask]").dataset.ask; $("#contact").scrollIntoView(); return; }',
'  const a = b(\'a[href^="#"]\'); if (a) { e.preventDefault(); $(a.getAttribute("href"))?.scrollIntoView(); }',
'});',
'$("#cartOpen").onclick = () => { if (!$("#orderForm [name=name]")) form($("#orderForm"), true); openCart(); };',
'$("#q").oninput = $("#light").onchange = $("#sort").onchange = $("#pets").onchange = render;',
'form($("#orderForm"), true); form($("#askForm"), false);',
'$("#orderForm").onsubmit = $("#askForm").onsubmit = send;',
'$$("[data-breeze]").forEach(i => i.decode().then(() => breeze(i)).catch(() => {}));',
'pages(); shop(); intro(); reveal(document); load();',
'}',
'</script><script>// Растение, которое можно покрутить: 60 кадров 3D-модели по кругу (render/raven.py).',
'{',
'const N = 60, S = window.SHOP, root = document.querySelector("#turn"), stage = document.querySelector("#stage"), poster = stage.querySelector("img");',
'const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;',
'const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.width = 1000; cv.height = 1120; cv.tabIndex = 0;',
'cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Чёрный замиокулькас Равен. Вращайте мышью, пальцем или стрелками на клавиатуре");',
'// Сначала каждый восьмой ракурс, потом промежуточные: крутить можно почти сразу',
'const order = [...new Set([0, ...[8, 4, 2, 1].flatMap(s => Array.from({ length: Math.ceil(N / s) }, (_, i) => i * s))])];',
'const sorts = {}; let sort = "", at = 0, speed = 0, zoom = 1, goal = 1, intro = 0, seen = false, on = false, dirty = true, last = 0;',
'',
'const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });',
'async function load(key) {',
'  if (sorts[key]) return; const f = sorts[key] = [];',
'  try {',
'    // На сервере Google кадры лежат одним файлом на Диске, в обычной папке сайта отдельными картинками',
'    let src = i => `https://tarabrinsemen5-hub.github.io/felix-plants/img/spin/${key}/${String(i).padStart(2, "0")}.webp`;',
'    if (false) { const j = await (await fetch(S.apiUrl + "?action=spin&sort=" + key)).json(); if (!j.ok) throw Error(j.error); src = i => "data:image/webp;base64," + j.frames[i]; }',
'    let k = 0; const next = async () => { while (k < order.length) { const i = order[k++]; f[i] = await image(src(i)); dirty = true; if (sort === key) stage.classList.toggle("ready", true); } };',
'    await Promise.all([next(), next(), next(), next(), next(), next()]);',
'  } catch { delete sorts[key]; if (sort === key) stage.classList.add("fail"); }',
'}',
'function pick(key) {',
'  sort = key; dirty = true; intro = calm ? 0 : 1; stage.classList.remove("fail");',
'  load(key);',
'}',
'function nearest(f, i) { for (let d = 0; d <= N / 2; d++) { const a = f[(i + d) % N], b = f[(i - d + N) % N]; if (a) return a; if (b) return b; } }',
'function draw(t) {',
'  if (!on) return; requestAnimationFrame(draw); const dt = Math.min(.05, (t - last) / 1000); last = t; const f = sorts[sort] || [], was = Math.round(at);',
'  if (intro && f.filter(Boolean).length >= 30) { intro = Math.max(0, intro - dt / 3.6); at += dt * 44 * intro; } // один плавный оборот, чтобы было видно, что растение крутится',
'  if (!pts.size) { at += speed; speed *= .94; if (Math.abs(speed) < .01) speed = 0; }',
'  if (Math.abs(goal - zoom) > .002) { zoom += (goal - zoom) * .14; dirty = true; }',
'  if (!dirty && Math.round(at) === was) return;',
'  const im = nearest(f, ((Math.round(at) % N) + N) % N); if (!im) return; dirty = false;',
'  const w = 1000 * zoom, h = 1120 * zoom; c.imageSmoothingQuality = "high"; c.drawImage(im, 500 - w / 2, 470 - h * 470 / 1120, w, h);',
'}',
'const size = k => { goal = Math.max(1, Math.min(2.2, goal * k)); }, used = () => { intro = 0; stage.classList.add("used"); };',
'const pts = new Map(); let gap = 0;',
'cv.addEventListener("pointerdown", e => { pts.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); speed = 0; gap = 0; used(); });',
'cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0]; p[0] = e.clientX; p[1] = e.clientY;',
'  if (pts.size > 1) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) size(d / gap); gap = d; return; }',
'  speed = dx / Math.min(620, cv.clientWidth) * N * .9; at += speed; dirty = true; });',
'["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, e => { pts.delete(e.pointerId); gap = 0; }));',
'cv.addEventListener("keydown", e => { const k = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (k) { e.preventDefault(); used(); at += k; dirty = true; } if (e.key === "+" || e.key === "=") size(1.25); if (e.key === "-") size(.8); });',
'root.addEventListener("click", e => { const z = e.target.closest("[data-zoom]"); if (z) size(z.dataset.zoom === "+" ? 1.3 : 1 / 1.3); });',
'poster.after(cv);',
'new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; pick("raven"); } }, { rootMargin: "500px" }).observe(stage);',
'new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(draw); } }, { threshold: .2 }).observe(stage);',
'}',
'</script>',
'</body>',
'</html>',
''
].join('\n');
PAGES.Privacy = [
'<!DOCTYPE html>',
'<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Обработка персональных данных: Felix Plants</title>',
'<style>:root{color-scheme:light;--wall:#c9dcae;--wall2:#e4ebd0;--paper:#fafaf0;--ink:#22351f;--soft:#55664b;--main:#3a6b35;--main2:#264d28;--white:#fff;--leaf:#4a7a3d;--sun:#e8edba;--head:Alegreya,Georgia,serif;--ease:cubic-bezier(.2,.8,.2,1)}',
'*{box-sizing:border-box;min-width:0}',
'[hidden]{display:none!important}',
'html{scroll-behavior:smooth;scroll-padding-top:76px}',
'body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 "Golos Text","Segoe UI",sans-serif;overflow-x:clip}',
'h1,h2,h3{font-family:var(--head);line-height:1.08;letter-spacing:-.01em;margin:0;text-wrap:balance}',
'h1{font-size:clamp(44px,5.8vw,84px);line-height:.98}h2{font-size:clamp(34px,4.2vw,56px)}h3{font-size:23px;line-height:1.2}',
'p{margin:0;text-wrap:pretty}img,svg{display:block;max-width:100%}a{color:inherit}',
'button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}',
':focus-visible{outline:3px solid var(--main);outline-offset:3px}',
'.vh,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
'.skip:focus{position:fixed;z-index:20;top:8px;left:8px;background:#fff;padding:12px}',
'.wrap{max-width:1240px;margin:auto}.band{padding:clamp(56px,8vw,110px) max(5vw,16px)}',
'.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 20px;border:0;border-radius:12px;background:var(--main);color:#fff;font-weight:600;text-decoration:none;transition:background .2s,transform .2s var(--ease)}',
'.btn:hover{background:var(--main2)}.btn:active{transform:scale(.96)}.btn:disabled{opacity:.55;cursor:default}.big{min-height:54px;padding-inline:28px}',
'.link{font-weight:600;text-underline-offset:5px;padding:10px 0}.row{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}',
'',
'.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:24px;padding:10px max(5vw,16px);background:var(--wall)}',
'.logo{font:700 20px/1.1 var(--head);text-decoration:none;margin-right:auto}',
'.top nav{display:flex;gap:22px}.top nav a{text-decoration:none;padding:10px 0;font-weight:500;background:linear-gradient(var(--ink),var(--ink)) 0 80%/0 2px no-repeat;transition:background-size .3s var(--ease)}.top nav a:hover{background-size:100% 2px}',
'#cartCount{min-width:24px;padding:0 6px;border-radius:12px;background:#fff;color:var(--main2);text-align:center;line-height:24px;font-size:14px}',
'.bump{animation:bump .45s var(--ease)}@keyframes bump{40%{transform:scale(1.5)}}',
'',
'.hero{position:relative;background:var(--wall);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:3vw;padding:0 max(5vw,16px);overflow:hidden;min-height:min(720px,calc(100vh - 64px))}',
'.hero-text{align-self:center;display:grid;gap:22px;padding:40px 0 96px;position:relative;z-index:2;animation:in .8s var(--ease) both}.hero-text p{font-size:19px;max-width:34em}',
'@keyframes in{from{opacity:0;transform:translateY(24px)}}',
'.grow .leaves{transform-origin:100px 182px;animation:grow 1.3s var(--ease) both;animation-delay:var(--g)}@keyframes grow{from{transform:scale(.1,0)}}',
'.lean{transform-origin:100px 182px;transform:rotate(var(--lean,0deg));transition:transform .9s var(--ease)}',
'.sway{animation:sway 5s ease-in-out infinite alternate;animation-delay:var(--d);animation-play-state:paused}',
'.scene .sway,.item:hover .sway,.care-pic .sway,.modal .sway{animation-play-state:running}',
'@keyframes sway{from{transform:rotate(-1.8deg)}to{transform:rotate(2.6deg)}}',
'',
'.catalog .wrap{display:grid;gap:22px}',
'.demo{background:var(--sun);padding:12px 16px;border-radius:12px;justify-self:start}',
'.tools{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:end}.pick{display:grid;gap:4px;font-size:15px;color:var(--soft)}',
'.search{flex:1 1 220px}input:not([type=checkbox]),select,textarea{width:100%;min-height:48px;padding:10px 14px;border:1.5px solid #9fb0a5;border-radius:12px;background:#fff;color:var(--ink);font-size:16px}',
'input:hover,select:hover,textarea:hover{border-color:var(--ink)}input[type=checkbox]{width:22px;height:22px;flex:none;margin:0;accent-color:var(--main)}',
'.check{display:flex;gap:10px;align-items:center;min-height:48px}',
'.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{min-height:44px;padding:8px 16px;border:0;border-radius:12px;background:var(--wall2);transition:background .2s}.chips button:hover{background:var(--wall)}.chips [aria-pressed=true]{background:var(--ink)!important;color:#fff}',
'.status{color:var(--soft)}.status:empty{display:none}',
'.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:36px 22px}',
'.item{display:flex;flex-direction:column;gap:12px}',
'.pic{position:relative;display:block;width:100%;aspect-ratio:4/5;padding:0;border:0;border-radius:18px;overflow:hidden;background:var(--c,var(--wall2))}',
'.pic img{width:100%;height:100%;object-fit:cover;transition:transform .7s var(--ease)}.pic svg{position:absolute;inset:auto 8% 0;width:84%;height:94%;transition:transform .7s var(--ease);transform-origin:50% 100%}',
'.item:hover .pic img,.item:hover .pic svg{transform:scale(1.05)}',
'.item h3 button{all:unset;cursor:pointer}.item h3 button:focus-visible{outline:3px solid var(--main)}.item small{font-size:15px;color:var(--soft)}',
'.buy{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto}.price{font:600 21px "Golos Text","Segoe UI",sans-serif;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.01em;white-space:nowrap}',
'.fly{position:fixed;z-index:30;width:26px;height:40px;pointer-events:none}',
'',
'.steps{background:var(--main);color:#fff}.steps ol{list-style:none;counter-reset:s;margin:44px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(24px,5vw,72px)}',
'.steps li{counter-increment:s;display:grid;align-content:start;gap:10px;border-top:3px solid var(--wall);padding-top:20px}.steps li::before{content:counter(s);font:700 56px/1 var(--head);color:var(--wall)}.steps h3{font-size:24px}',
'.care{background:var(--leaf);color:#fff}.care-in{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:6vw;align-items:center}.care-pic{background:var(--wall);border-radius:24px;padding:32px 24px 0}.care-pic svg{width:100%}',
'.care dl{margin:32px 0 0;display:grid;gap:20px}.care dl div{display:grid;grid-template-columns:130px 1fr;gap:20px}.care dt{font:600 18px/1.4 var(--head);color:var(--sun)}.care dd{margin:0;max-width:56ch}',
'.contact{background:var(--wall)}.contact-in{display:grid;grid-template-columns:1fr 1fr;gap:6vw}.contact-in>div{display:grid;gap:20px;align-content:start}.ways{list-style:none;padding:0;margin:0;font:600 20px var(--head);display:grid;gap:12px}',
'.form{display:grid;gap:14px}.form label:not(.check){display:grid;gap:5px;font-weight:500}.form textarea{min-height:96px;resize:vertical}.contact .form{background:#fff;border-radius:24px;padding:clamp(20px,3vw,36px)}',
'.check{font-size:15px}.err{color:#a81d1d;font-weight:500}.err:empty{display:none}[aria-invalid=true]{border-color:#c22!important}.trap{position:absolute;left:-9999px}',
'.done{display:grid;gap:12px;justify-items:center;text-align:center;padding:20px 0}.done svg{width:150px}.done .leaves{transform-origin:100px 182px;animation:grow 1.2s var(--ease) both}',
'.foot{padding:28px max(5vw,16px);background:var(--ink);color:#fff}.foot .wrap{display:flex;flex-wrap:wrap;gap:10px 28px}.foot a{margin-left:auto}',
'',
'dialog{border:0;padding:0;color:var(--ink);background:#fff}dialog::backdrop{background:#0f2a1aa6;animation:fade .3s}@keyframes fade{from{opacity:0}}',
'.x{width:44px;height:44px;border:0;border-radius:12px;background:var(--wall2);font-size:26px;line-height:1;flex:none}',
'.modal{width:min(940px,calc(100vw - 24px));max-height:calc(100dvh - 24px);border-radius:24px;overflow:auto}.modal[open]{animation:in .45s var(--ease)}',
'.modal-in{display:grid;grid-template-columns:1fr 1fr}.modal .pic{border-radius:0;height:100%;min-height:420px}.info{padding:28px;display:grid;gap:16px;align-content:start}.info header{display:flex;gap:12px;justify-content:space-between}.info h2{font-size:30px}.info p{white-space:pre-line}',
'.facts{margin:0;display:grid;gap:8px}.facts div{display:grid;grid-template-columns:110px 1fr;gap:12px}.facts dt{color:var(--soft)}.facts dd{margin:0;font-weight:500}',
'.thumbs{display:flex;gap:8px;flex-wrap:wrap}.thumbs button{padding:0;border:0;border-radius:10px;overflow:hidden;width:60px;height:60px}.thumbs img{width:100%;height:100%;object-fit:cover}',
'.drawer{margin:0 0 0 auto;width:min(460px,100vw);max-width:none;height:100dvh;max-height:none;padding:20px;overflow:auto}.drawer[open]{animation:slide .45s var(--ease)}@keyframes slide{from{transform:translateX(100%)}}',
'.drawer-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.drawer h2{font-size:28px}',
'.line{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #d5ddd7}.line .pic{border-radius:10px;aspect-ratio:1}.qty{display:flex;align-items:center;gap:6px}.qty button{width:44px;height:44px;border:0;border-radius:10px;background:var(--wall2);font-size:20px}.qty span{min-width:20px;text-align:center}',
'.total{display:flex;justify-content:space-between;font:600 21px "Golos Text","Segoe UI",sans-serif;padding:18px 0}',
'.page{max-width:760px;margin:auto;padding:40px 16px 80px;display:grid;gap:18px}.page h1{font-size:36px}.page h2{font-size:22px;margin-top:12px}',
'',
'@media(max-width:860px){.top nav{display:none}.hero{grid-template-columns:minmax(0,1fr);min-height:0}.hero-text{padding:32px 0 8px}.scene{margin-inline:-6px}.contact-in,.care-in,.modal-in{grid-template-columns:minmax(0,1fr)}.modal .pic{min-height:0;height:auto;aspect-ratio:1}.care-pic{max-width:340px}}',
'@media(max-width:640px){.steps ol{grid-template-columns:minmax(0,1fr)}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px}.item h3{font-size:16px}.buy{flex-direction:column;align-items:stretch}.price{font-size:18px}.care dl div{grid-template-columns:minmax(0,1fr);gap:2px}.pick{flex:1 1 140px}.foot a{margin-left:0}}',
'@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}.js .grow-in .pic{clip-path:none}}',
'.js .grow-in .pic{clip-path:inset(100% 0 0 0)}.js .grow-in.on .pic{clip-path:inset(-60px);transition:clip-path .9s var(--ease) var(--r,0s),transform .5s var(--ease),box-shadow .5s}',
'.vars{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.vars legend{padding:0 0 8px;color:var(--soft)}.vars label{position:relative}.vars input[type=radio]{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0}.vars span{display:grid;padding:8px 14px;min-height:44px;border:2px solid #a9c3a4;border-radius:12px;cursor:pointer}.vars input:checked+span{border-color:var(--main);background:var(--wall2)}.vars input:focus-visible+span{outline:3px solid var(--main);outline-offset:2px}',
'@media(max-width:760px){.services li{grid-template-columns:minmax(0,1fr) auto}.services li p{grid-column:1/-1}}',
'@media(prefers-reduced-motion:reduce){.js .grow-in .pic{clip-path:none}}',
'.modal .pic img{object-fit:contain;background:#0d120f}@media(min-width:861px){.modal .pic img{position:absolute;inset:0}}',
'',
'/* ===== Настоящие фото, мягкий свет, спокойные природные цвета ===== */',
':root{--wall:#cdd9ba;--wall2:#e3e9d6;--paper:#f6f6ee;--ink:#1f2d1d;--soft:#53614c;--main:#37602f;--main2:#26471f;--night:#141d15;',
'--grain:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .2 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .55 -.2\'/%3E%3C/filter%3E%3Crect width=\'260\' height=\'260\' filter=\'url(%23n)\' opacity=\'.3\'/%3E%3C/svg%3E")}',
'body{background:var(--grain) var(--paper)}',
'.top{background:#f3f5eaf2;padding-block:7px}',
'.logo{display:flex;align-items:center;gap:12px;font-size:27px}.logo img,.foot img{border-radius:50%;flex:none}',
'.pic{border-radius:14px}.item h3{font-size:24px}.price{font-size:21px}.info h2{font-size:36px}',
'.item .pic{box-shadow:0 22px 34px -24px #1a2616b3}',
'',
'/* Заставка: размытая комната на фоне, резкое фото справа, шевелящиеся тени листвы */',
'.hero{isolation:isolate;background:#dfe6cf;min-height:min(780px,calc(100vh - 74px))}',
'.haze{position:absolute;z-index:-3;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);max-width:none;object-fit:cover;filter:blur(28px) saturate(1.1)}',
'.hero::before{content:"";position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#f3f5e8f2 0,#f3f5e8d9 38%,#f3f5e800 68%)}',
'.hero-text{padding:48px 0 64px}.hero-text p{font-size:20px}',
'.photo{position:absolute;z-index:-1;inset:0 0 0 auto;width:min(54%,900px);-webkit-mask:linear-gradient(90deg,transparent 0,#000 26%);mask:linear-gradient(90deg,transparent 0,#000 26%)}',
'.photo img,.photo canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 72%}',
'.shade{position:absolute;inset:-8%;z-index:-1;opacity:.17;mix-blend-mode:multiply;pointer-events:none;filter:blur(9px);animation:shade 13s ease-in-out infinite alternate;-webkit-mask:linear-gradient(90deg,#000 30%,transparent 62%);mask:linear-gradient(90deg,#000 30%,transparent 62%)}.shade svg{width:100%;height:100%}.shade .sway{animation:none}',
'@keyframes shade{from{transform:translate(-10px,-8px) rotate(-.8deg)}to{transform:translate(22px,12px) rotate(1.1deg)}}',
'',
'/* О коллекции */',
'.story{background:var(--grain) #e6ebd9}.story-in{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:6vw;align-items:center}.story-text{display:grid;gap:20px;font-size:19px}.story-text .btn{justify-self:start}',
'.collage{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}',
'.collage .pic{aspect-ratio:auto;box-shadow:0 30px 50px -28px #1a2616cc}.collage .pic:nth-child(1){grid-area:1/3/2/13;aspect-ratio:1/1}.collage .pic:nth-child(2){grid-area:2/1/3/10;aspect-ratio:2/1;margin-top:-22%;z-index:1;outline:8px solid #e6ebd9}',
'blockquote{margin:8px 0 0;font:600 30px/1.15 Caveat,"Segoe Print",cursive;color:var(--main)}blockquote p::before{content:"«"}blockquote p::after{content:"»"}blockquote footer{font:15px/1.4 "Golos Text",sans-serif;color:var(--soft);margin-top:8px}',
'',
'/* Тёмные разделы: чёрный фон съёмки растворяется в фоне страницы */',
'.steps,.care,.turn{position:relative;overflow:hidden;isolation:isolate;background:var(--night);color:#f2f4e8}',
'.steps .photo{clip-path:inset(0 0 0 4px);width:min(46%,620px);mix-blend-mode:lighten;-webkit-mask:linear-gradient(90deg,transparent 2%,#000 28%,#000 86%,transparent 98%),linear-gradient(transparent,#000 16%,#000 90%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 2%,#000 28%,#000 86%,transparent 98%) intersect,linear-gradient(transparent,#000 16%,#000 90%,transparent)}.steps .photo img,.steps .photo canvas{object-position:50% 30%}',
'.steps ol{grid-template-columns:minmax(0,1fr);gap:34px;max-width:600px;margin-top:40px}.steps li{grid-template-columns:64px minmax(0,1fr);gap:4px 12px;border:0;padding:0}.steps li::before{grid-row:1/3;color:#a9c98a;font-size:54px}.steps li>*{grid-column:2}.steps h3{font-size:28px}',
'.care-in{grid-template-columns:minmax(0,5fr) minmax(0,6fr)}.care-pic{padding:0;border-radius:0;background:none;mix-blend-mode:lighten;margin-block:-60px}.care-pic img{width:100%;-webkit-mask:radial-gradient(48% 50% at 50% 50%,#000 60%,transparent);mask:radial-gradient(48% 50% at 50% 50%,#000 60%,transparent)}',
'.care dt{font-size:23px;line-height:1.25;color:#c3dba6}',
'',
'.services ul{list-style:none;margin:36px 0 0;padding:0}.services li{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,4fr) minmax(0,2fr) auto;gap:8px 28px;align-items:center;padding:22px 0;border-top:1px solid #37602f55}.services li:first-child{border:0}.services h3{font-size:27px}.services strong{font:600 21px "Golos Text","Segoe UI",sans-serif}',
'.contact{position:relative;overflow:hidden;isolation:isolate;background:#dfe6cf}.contact::before{content:"";position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#f3f5e8eb,#f3f5e88c)}.contact .form{border-radius:18px;box-shadow:0 30px 60px -36px #1a2616b3}',
'.foot{background:var(--night)}.foot .wrap{align-items:center}',
'.done img{border-radius:50%}',
'',
'@media(min-width:861px){.modal .pic img{position:absolute;inset:0}}',
'.modal .pic{border-radius:0}.modal .pic img{object-fit:contain;background:#0d120f}',
'@media(max-width:860px){',
'.hero::before{background:linear-gradient(#f3f5e8f2 0,#f3f5e8d0 40%,#f3f5e800 70%)}.hero-text{padding:44px 0 0}.hero-text h1{max-width:8.5em}',
'.hero .photo{position:relative;width:auto;margin:-24px calc(-1*max(5vw,16px)) 0;aspect-ratio:1/1.12;-webkit-mask:linear-gradient(transparent 0,#000 24%);mask:linear-gradient(transparent 0,#000 24%)}',
'.story-in,.care-in{grid-template-columns:minmax(0,1fr);gap:40px}.care-pic{margin:-40px auto 0}',
'.steps{padding-bottom:0}.steps .photo{position:relative;width:auto;max-width:480px;aspect-ratio:1/1.2;margin:8px auto 0}}',
'@media(max-width:760px){.services li{grid-template-columns:minmax(0,1fr) auto}.services li p{grid-column:1/-1}}',
'@media(max-width:640px){.logo img{width:50px;height:50px}.logo{font-size:23px}.item h3{font-size:20px}.price{font-size:18px}.collage .pic:nth-child(2){outline-width:5px}}',
'',
'/* Объёмные карточки */',
'.item .pic{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}',
'.item .pic::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(60% 50% at calc(50% - var(--mx,0px)*8) calc(50% - var(--my,0px)*8),#fff8dc40,transparent)}',
'.js .grow-in.on .pic.tilt{transition:transform .12s linear,box-shadow .5s;box-shadow:0 44px 50px -26px #1a2616cc}.pic.tilt::after{opacity:1}',
'.item .pic.tilt img{transform:scale(1.12) translate(var(--mx),var(--my));transition:transform .12s linear}',
'.item .pic>*{pointer-events:none}',
'',
'/* Растение вблизи */',
'.turn{position:relative;min-height:min(860px,calc(100vh - 74px));display:grid;align-items:center}.turn .wrap{width:100%}',
'.turn-text{display:grid;gap:22px;justify-items:start;font-size:19px;max-width:min(46%,540px)}.note{font-size:15px;color:#bcc7b0}.note a{color:inherit}',
'.stage{position:absolute;inset:0 0 0 auto;width:min(50%,760px);-webkit-mask:linear-gradient(90deg,transparent 0,#000 16%);mask:linear-gradient(90deg,transparent 0,#000 16%)}',
'.stage img,.stage canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%}',
'.stage canvas{cursor:grab;touch-action:pan-y;opacity:0}.stage canvas:active{cursor:grabbing}.stage canvas:focus-visible{outline-offset:-6px}.stage.ready canvas{opacity:1}',
'.hint{white-space:nowrap;position:absolute;z-index:1;bottom:22px;left:50%;translate:-50% 0;padding:8px 18px;border-radius:12px;background:#0b120cb3;color:#f2f4e8;font-size:16px;pointer-events:none;transition:opacity .4s}.hint::before{content:"↔";margin-right:10px}.used .hint,.fail .hint,.stage:not(.ready) .hint{opacity:0}',
'.zoom{position:absolute;z-index:1;right:16px;bottom:16px;display:grid;gap:8px}.zoom button{width:48px;height:48px;border:0;border-radius:12px;background:#0b120cb3;color:#fff;font-size:26px;line-height:1}.zoom button:hover{background:#0b120c}',
'@media(max-width:860px){.turn{padding-bottom:0}.turn-text{max-width:none}.stage{position:relative;order:2;width:auto;margin:20px calc(-1*max(5vw,16px)) 0;aspect-ratio:1/1.12;-webkit-mask:linear-gradient(transparent 0,#000 14%);mask:linear-gradient(transparent 0,#000 14%)}}</style><style>/* ===== Чёрно-зелёная тема публичного сайта. Админка остаётся светлой ===== */',
':root{color-scheme:dark;--black:#010302;--wall:#1c2e1a;--wall2:#18261a;--paper:#060b07;--panel:#0d150e;--ink:#eaf1e2;--soft:#a5b59c;--main:#3f7d35;--main2:#4f9642;--glow:#a6d67f;--line:#a6d67f2e;--sun:#1c2e1a;--night:#030604;--head:"EB Garamond",Garamond,"Times New Roman",serif}',
'body{background:var(--paper);-webkit-font-smoothing:antialiased}',
'h1,h2,h3{font-weight:500;letter-spacing:-.015em}',
':focus-visible{outline-color:var(--glow)}',
'.skip:focus{background:var(--panel)}',
'',
'/* Шапка: прозрачная над видео, тёмное стекло после прокрутки */',
'html{scroll-padding-top:84px}',
'.top{position:fixed;inset:0 0 auto;background:none;transition:background .4s}',
'.top.solid{background:#040805e0;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
'.logo{font-weight:500}.logo img{width:48px;height:48px}',
'.top nav a{font-size:15px;color:#eaf1e2cc}.top nav a:hover{color:#fff}',
'#cartCount{background:var(--glow);color:#0a1508}',
'.burger{display:none;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;place-items:center}',
'.burger i,.burger i::before{content:"";display:block;width:22px;height:1.5px;background:currentColor;transition:transform .3s var(--ease),translate .3s var(--ease)}',
'.burger i{translate:0 -4px}.burger i::before{translate:0 8px}',
'.burger[aria-expanded=true] i{translate:0 0;transform:rotate(45deg)}.burger[aria-expanded=true] i::before{translate:0 0;transform:rotate(90deg)}',
'',
'/* Первый экран: мох прорастает, распускаются цветы */',
'.hero{display:block;background:radial-gradient(70% 55% at 50% 78%,#12240f,var(--black) 75%);min-height:100vh;min-height:max(620px,100svh);padding:0}',
'.hero::before{z-index:-1;background:radial-gradient(46% 38% at 50% 76%,#5fae3a38,transparent),linear-gradient(#01030299 0,#01030200 45%,#01030200 78%,var(--paper) 100%)}',
'.hero video{position:absolute;z-index:-2;inset:7% 0 0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;filter:brightness(1.35) saturate(1.3);transition:opacity 1.2s}',
'.hero video.out{opacity:0}',
'.hero-text{justify-items:center;text-align:center;gap:clamp(14px,2.4vh,26px);padding:clamp(92px,12vh,130px) 20px 0;animation:none}',
'.hero-text h1{max-width:none;font-size:clamp(38px,min(6.6vw,11vh),112px);line-height:1.04;font-weight:400;letter-spacing:-.02em;text-transform:uppercase;color:#fff}',
'.hero-text h1 .w{display:inline-block}.hero-text h1 .c{animation:fade .7s both;animation-delay:calc(var(--i)*.07s)}',
'.hero-text p{max-width:32em;font-size:clamp(16px,1.35vw,19px);color:#eaf1e2c7;animation:in .8s 1.6s both ease-out}',
'.hero-text .row{justify-content:center;gap:4px 26px;animation:in .8s 2s both ease-out}',
'.hero-foot{position:absolute;z-index:2;inset:auto max(5vw,16px) 22px;display:flex;justify-content:space-between;gap:16px;animation:in .8s 2.3s both ease-out}.hero-foot .link{font-weight:500;font-size:16px;text-decoration-color:#a6d67f80;text-shadow:0 1px 8px #000}',
'.glass{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:14px 36px;border-radius:99px;overflow:hidden;color:#fff;font-weight:500;text-decoration:none;background:#7fc25a24;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:inset 0 1px 1px #ffffff1a;transition:background .3s,transform .2s var(--ease)}',
'.glass::before{content:"";position:absolute;inset:0;padding:1.4px;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,#c9f0a8a6,#c9f0a833 20%,#c9f0a800 40%,#c9f0a800 60%,#c9f0a833 80%,#c9f0a8a6);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude}',
'.glass:hover{background:#7fc25a47}.glass:active{transform:scale(.98)}',
'',
'/* Остальные разделы */',
'.chips [aria-pressed=true]{background:var(--glow)!important;color:#0a1508}',
'input:not([type=checkbox]),select,textarea{background:#0a110b;border-color:#5f7657}',
'input[type=checkbox]{accent-color:var(--glow)}',
'.item .pic{box-shadow:none}.js .grow-in.on .pic.tilt{box-shadow:0 34px 60px -30px #6fbf4a59}',
'.story{background:linear-gradient(var(--paper),#0c170c 30%,#0c170c 70%,var(--paper))}',
'.collage .pic{box-shadow:none}.collage .pic:nth-child(2){outline-color:#0c170c}',
'blockquote{color:var(--glow)}',
'.steps,.care,.turn{background:var(--paper)}',
'.stage{clip-path:inset(4px 0 4px 4px);background:radial-gradient(60% 52% at 56% 46%,#d3efb4,#71a854 55%,#1d3714);filter:brightness(1.12);-webkit-mask:linear-gradient(90deg,transparent 0,#000 34%),linear-gradient(transparent,#000 24%,#000 91%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 0,#000 34%) intersect,linear-gradient(transparent,#000 24%,#000 91%,transparent)}.stage img,.stage canvas{mix-blend-mode:multiply}.stage.ready img{visibility:hidden}',
'.services li{border-top-color:var(--line)}',
'.contact{background:var(--paper)}.contact::before{background:linear-gradient(var(--paper),#060b07b8 40%,#060b07d9)}.contact .haze{filter:blur(28px) brightness(.4) saturate(1.5)}',
'.contact .form{background:var(--panel);box-shadow:none}',
'.err{color:#ffa79c}[aria-invalid=true]{border-color:#ff8b7d!important}',
'dialog{background:var(--panel)}dialog::backdrop{background:#000000b8}.line{border-bottom-color:var(--line)}',
'',
'@media(max-width:980px){',
'.burger{display:grid}',
'.top{gap:10px}',
'.top nav{position:fixed;top:78px;left:16px;right:16px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:24px;border-radius:16px;background:#070d08e6;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px #ffffff14,0 8px 32px #0006;opacity:0;visibility:hidden;translate:0 -10px;transition:opacity .3s,translate .3s,visibility .3s}',
'.top nav.open{opacity:1;visibility:visible;translate:0 0}.top nav a{font-size:19px;padding:10px 20px}}',
'@media(max-width:860px){.stage{-webkit-mask:linear-gradient(transparent,#000 18%,#000 86%,transparent);mask:linear-gradient(transparent,#000 18%,#000 86%,transparent)}}',
'@media(max-width:640px){.hero-foot .link{font-size:15px}.logo img{width:42px;height:42px}.hero-text h1{font-size:clamp(27px,8.9vw,58px)}.hero-text .glass{flex-basis:auto}}',
'@media(max-width:380px){.top .btn{padding-inline:12px}.logo{gap:8px;font-size:20px}}',
'',
'/* ===== Витрина: больше зелени и света, растения на карточках, понятные кнопки ===== */',
':root{--paper:#07100a;--panel:#101f11;--wall:#27421f;--wall2:#1c3119;--soft:#b3c4a8;--out:cubic-bezier(.23,1,.32,1);--drawer:cubic-bezier(.32,.72,0,1)}',
'html{-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}',
'a,button,label,select{touch-action:manipulation}button,.chips,.btn,.glass{-webkit-user-select:none;user-select:none}',
'::selection{background:#a6d67f;color:#0a1508}',
'.top{padding-top:max(7px,env(safe-area-inset-top))}',
'.lead{max-width:44em;font-size:18px;color:var(--soft)}',
'.btn{border-radius:99px;transition:background .2s,transform .16s var(--out)}.btn:active,.glass:active,.chips button:active,.x:active,.qty button:active,.zoom button:active{transform:scale(.97)}',
'.btn.added{background:var(--glow);color:#0a1508}',
'.glass{background:#4f9642d9;padding-inline:40px;font-size:18px}.glass:hover{background:#5fae4fe6}',
'.hero-text h1 .c{animation-delay:calc(var(--i)*.035s)}.hero-text p{animation-delay:.7s}.hero-text .row{animation-delay:.9s}.hero-foot{animation-delay:1.1s}',
'',
'.catalog{background:radial-gradient(80% 700px at 50% 0,#1f3d1a,transparent),linear-gradient(var(--paper),#0c1a0d 200px calc(100% - 200px),var(--paper))}',
'.chips button{border-radius:99px;padding-inline:20px}',
'.grid{gap:24px 20px}',
'.item{gap:8px;padding:10px 10px 18px;border-radius:24px;background:#142815;transition:background .25s}',
'.item .pic{margin-bottom:6px;border-radius:16px}.item h3,.item small,.item .buy{margin-inline:8px}.item .buy{margin-top:auto;padding-top:10px}',
'.item small{color:var(--soft)}.item .price{font-size:22px}',
'.skel .pic,.skel i{background:#1f391d;animation:pulse 1.4s ease-in-out infinite alternate}.skel i{height:18px;margin:4px 8px;border-radius:9px}.skel i+i{width:45%}',
'@keyframes pulse{to{opacity:.45}}',
'',
'.services{background:linear-gradient(var(--paper),#10200f 160px calc(100% - 160px),var(--paper))}',
'.services li{padding:26px 0}.services .btn{background:var(--wall)}.services .btn:hover{background:var(--main)}',
'',
'.ways a{display:flex;align-items:center;min-height:56px;padding:10px 22px;border-radius:16px;background:#1a321a;font:500 18px "Golos Text",sans-serif;text-decoration:none;transition:background .2s,transform .16s var(--out)}.ways a:active{transform:scale(.98)}',
'.contact .form{border-radius:24px}.empty{display:grid;gap:20px;justify-items:start}',
'',
'/* Окна: открываются плавно, закрываются быстрее, движение можно прервать */',
'.modal[open],.drawer[open]{animation:none}dialog{overscroll-behavior:contain}',
'.modal{opacity:0;transform:translateY(14px) scale(.98);transition:opacity .18s var(--out),transform .18s var(--out),display .18s allow-discrete,overlay .18s allow-discrete}',
'.modal[open]{opacity:1;transform:none;transition-duration:.32s}',
'.drawer{transform:translateX(100%);transition:transform .24s var(--drawer),display .24s allow-discrete,overlay .24s allow-discrete;padding-bottom:max(20px,env(safe-area-inset-bottom))}',
'.drawer[open]{transform:none;transition-duration:.4s}',
'@starting-style{.modal[open]{opacity:0;transform:translateY(14px) scale(.98)}.drawer[open]{transform:translateX(100%)}}',
'.x{border-radius:50%}.modal>.x{position:sticky;z-index:3;top:12px;display:block;margin:12px 12px -56px auto;background:#1c3119e6}',
'.info h2{padding-right:48px}',
'',
'@media(hover:hover) and (pointer:fine){.item:hover{background:#1a341a}.ways a:hover{background:#25461f}}',
'@media(hover:none){.item:hover .pic img,.item:hover .pic svg{transform:none}.btn:not(.added):hover{background:var(--main)}.services .btn:hover{background:var(--wall)}.chips button:hover{background:var(--wall2)}}',
'@media(max-width:860px){',
'html:has(dialog[open]){overflow:hidden}',
'.info h2{padding-right:0}.buybar{position:sticky;bottom:0;margin:0 -28px -28px;padding:14px 28px max(14px,env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--panel) 14px);justify-content:space-between}.buybar .btn{flex:1}',
'.modal .pic{aspect-ratio:1/.95}}',
'@media(max-width:640px){',
'.lead{font-size:16px}.chips{gap:6px}.chips button{padding-inline:15px;font-size:16px}',
'.grid{gap:12px 10px}.item{padding:7px 7px 12px;border-radius:20px}.item .pic{border-radius:14px}.item h3{font-size:18px;hyphens:auto}.item h3,.item small,.item .buy{margin-inline:5px}.item .price{font-size:19px}.item small{font-size:14px}',
'.services li{padding:22px 0}}',
'@media(prefers-reduced-motion:reduce){.modal,.modal[open],.drawer,.drawer[open]{transform:none}}',
'.window{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;object-position:50% 78%;border-radius:24px;filter:brightness(.88)}',
'.hint{bottom:64px}.zoom{bottom:64px}',
'@media(max-width:860px){.stage{-webkit-mask:linear-gradient(90deg,transparent 4px,#000 16%,#000 84%,transparent),linear-gradient(transparent,#000 18%,#000 88%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent 4px,#000 16%,#000 84%,transparent) intersect,linear-gradient(transparent,#000 18%,#000 88%,transparent)}.zoom{right:max(5vw,16px)}.hint{left:42%}}',
'',
'/* ===== Кнопки: цвет живого листа с фото. Заливка только у главного действия, остальное текст и тонкие линии ===== */',
':root{--tag:#b7c983;--tag2:#c9d99a;--tagink:#10190b;--rule:#eaf1e24d}',
'.btn,.glass{min-height:46px;padding:10px 18px;border-radius:8px;background:var(--tag);color:var(--tagink);font:500 17px/1.2 "Golos Text",sans-serif;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;transition:background .15s,color .15s,transform .16s var(--out)}',
'.glass::before{content:none}.big,.glass{min-height:56px;padding:14px 28px;font-size:18px}',
'.btn:active,.glass:active{transform:scale(.97);transition-duration:.08s}.item [data-add],.buybar [data-add]{min-width:8em}',
'.btn.added{background:none;color:var(--tag);box-shadow:inset 0 0 0 1px var(--tag)}',
'.btn:disabled:not(.big){background:none;color:var(--soft);padding-inline:0;opacity:1}',
'',
'.top .cart-btn{min-height:44px;padding:8px 0;background:none;color:var(--ink);font:500 16px "Golos Text",sans-serif;gap:7px}',
'#cartCount{min-width:22px;padding:0 5px;border-radius:5px;background:var(--tag);color:var(--tagink);font-size:14px;line-height:22px}',
'',
'.services .btn{padding:8px 0;font-size:17px;background:none;color:var(--ink);text-decoration:underline;text-decoration-thickness:1px;text-decoration-color:var(--rule);text-underline-offset:6px}',
'',
'.chips{gap:4px 28px}.chips button,.chips button:hover{padding:8px 0;border-radius:0;background:none;color:var(--soft);font-size:18px;box-shadow:inset 0 0 0 transparent;transition:color .15s,box-shadow .15s}',
'.chips [aria-pressed=true]{background:none!important;color:var(--ink)!important;box-shadow:inset 0 -2px var(--tag)}',
'',
'.ways{gap:0}.ways a,.ways a:hover{padding:10px 0;border-radius:0;background:none;border-bottom:1px solid var(--line)}',
'.qty{gap:0;border:1px solid var(--rule);border-radius:8px}.qty button{border-radius:0;background:none}.qty button:disabled{opacity:.35}',
'.x{border-radius:8px;background:none}.modal>.x{border-radius:8px;background:var(--panel)}',
'.zoom{gap:0;border-radius:8px;overflow:hidden}.zoom button{border-radius:0}.zoom button+button{border-top:1px solid #ffffff2e}.hint{border-radius:8px}',
'.vars span{border:1px solid var(--rule);border-radius:8px}.vars input:checked+span{border-color:var(--tag);background:none;box-shadow:inset 0 0 0 1px var(--tag)}',
'input:not([type=checkbox]):not([type=radio]),select,textarea{border-radius:8px}',
'',
'/* Углы карточек в том же характере */',
'.item{border-radius:12px}.item .pic,.window,.thumbs button,.line .pic,.demo{border-radius:8px}.modal,.contact .form{border-radius:12px}',
'',
'@media(hover:hover) and (pointer:fine){.btn:hover,.glass:hover{background:var(--tag2)}.btn.added:hover,.btn:disabled:not(.big):hover,.top .cart-btn:hover{background:none}.services .btn:hover{background:none;text-decoration-color:currentColor}.chips button:hover{color:var(--ink)}.ways a:hover{background:none;border-bottom-color:var(--tag)}}',
'@media(hover:none){.btn:not(.added):hover,.glass:hover{background:var(--tag)}.top .cart-btn:hover,.services .btn:hover,.btn:disabled:not(.big):hover{background:none!important}.chips button:hover{background:none}}',
'@media(max-width:640px){.chips{gap:0 22px}.chips button,.chips button:hover{padding-inline:0;font-size:17px}.item{border-radius:12px}.item .pic{border-radius:7px}.item .btn{width:100%;padding-inline:4px}.item [data-add]{min-width:0}.top .btn{padding-inline:0}}',
'',
'/* ===== Спокойнее: без рукописного шрифта и побуквенных эффектов. Картинки остаются живыми: объём, свет, зелёные карточки ===== */',
'.hero-text h1{text-transform:none;font-size:clamp(42px,min(7vw,11vh),120px);line-height:1;animation:fade .6s both}.hero-text h1 .c{animation:none}',
'.hero-text p{animation-delay:.2s}.hero-text .row{animation-delay:.3s}.hero-foot{animation-delay:.4s}',
'.hint::before{content:none}',
'blockquote{padding-top:22px;border-top:1px solid var(--line);font:400 24px/1.35 var(--head);color:var(--ink)}',
'.steps li::before,.care dt{color:var(--ink)}',
'@media(max-width:640px){.hero-text h1{font-size:clamp(34px,11vw,64px)}}',
'@media(max-width:860px){.stage{clip-path:inset(4px 6px)}}',
'.item{border-radius:20px}.item .pic{border-radius:14px}.collage .pic,.window{border-radius:16px}',
'@media(max-width:640px){.item{border-radius:18px}.item .pic{border-radius:12px}}',
'',
'/* ===== Первый экран: тропические растения поднимаются из мха, между ними летают бражники ===== */',
'.world,.jungle{position:absolute;pointer-events:none}.jungle{inset:0;z-index:-1;overflow:hidden}',
'/* Кадр ролика и всё, что в нём растёт, живут в одних координатах: растения стоят за настоящим мхом при любом размере экрана */',
'.world{inset:7% 0 -7%;z-index:-2;container-type:size}',
'.frame{position:absolute;left:50%;bottom:0;translate:-50%;width:max(100cqw,176.9cqh);aspect-ratio:1914/1082}',
'.frame>*{position:absolute;max-width:none;height:auto;filter:brightness(1.35) saturate(1.2)}',
'.frame video{inset:0;z-index:auto;width:100%;height:100%}',
'.fg{left:0;bottom:0;width:100%;animation:fade .9s 1s both}',
'.p,.di{opacity:0}',
'.grow .p{animation:rise 2.8s var(--d,1.3s) both cubic-bezier(.2,.8,.2,1),sway var(--t,9s) calc(var(--d,1.3s) + 2.8s) ease-in-out infinite alternate}',
'@keyframes rise{from{opacity:0;transform:scale(.3,.12)}25%{opacity:1}to{opacity:1;transform:none}}',
'@keyframes sway{from{opacity:1;transform:none}to{opacity:1;transform:rotate(.9deg) skewX(-.6deg)}}',
'.m1{left:3.37%;top:26.59%;width:34.64%;transform-origin:50% 79%}',
'.m2{--d:1.7s;--t:10s;left:-8.36%;top:49.55%;width:24.03%;transform-origin:50% 79%}',
'.za{--d:1.5s;--t:11s;left:57.71%;top:41.38%;width:25.86%;transform-origin:50% 85%}',
'.di{left:73.15%;top:23.1%;width:32.39%}.grow .di{animation:climb 4s 1.6s both ease-out}',
'@keyframes climb{from{opacity:1;clip-path:circle(0 at 14% 92%)}to{opacity:1;clip-path:circle(150% at 14% 92%)}}',
'.still *{animation-play-state:paused!important}',
'.moth{position:absolute;left:0;top:0;width:clamp(64px,7vw,112px);perspective:500px;animation:fade 1.2s 2.8s both;filter:drop-shadow(0 10px 10px #0008)}',
'.moth.big{width:clamp(80px,9vw,140px)}.moth img{display:block;width:100%;height:auto}.moth .l,.moth .r{position:absolute;inset:0;animation:flap .085s ease-in-out infinite alternate}',
'.moth .l{clip-path:inset(0 54% 0 0);transform-origin:47% 50%}.moth .r{--w:-1;clip-path:inset(0 0 0 54%);transform-origin:53% 50%}.moth .b{position:relative;clip-path:inset(0 45%)}',
'@keyframes flap{from{transform:rotateY(calc(var(--w,1)*-18deg))}to{transform:rotateY(calc(var(--w,1)*58deg))}}',
'.hero-text .row{gap:12px}.tg,.tg:hover{gap:10px;padding-inline:22px;background:#0f1d10e6;color:var(--ink);box-shadow:inset 0 0 0 1px #b7c98399}',
'@media(hover:hover) and (pointer:fine){.tg:hover{background:#1f361d}}',
'@media(max-width:700px){',
'.hero-text .row{display:grid;gap:10px;width:min(100%,340px)}.hero-text .row .glass{min-height:50px;padding-block:10px;font-size:17px}',
'.world{inset:auto 0 -2%;height:56%}.frame{-webkit-mask:linear-gradient(transparent,#000 12%);mask:linear-gradient(transparent,#000 12%)}}',
'@media(prefers-reduced-motion:reduce){.p,.di{opacity:1}.moth{left:31%;top:62%}.moth:nth-child(2){left:77%;top:58%}.moth:nth-child(3){left:10%;top:48%}.moth:nth-child(4){left:85%;top:42%}.moth:nth-child(5){left:52%;top:70%}}',
'',
'/* 3D-растение: снимок как есть, без фильтров и подкраски */',
'.stage,.stage.ready{inset:48px max(5vw,16px) 48px auto;width:min(44%,640px);background:#d9d7d6;filter:none;clip-path:none;-webkit-mask:none;mask:none;border-radius:16px;overflow:hidden}',
'.stage img,.stage canvas{mix-blend-mode:normal}.hint,.zoom{bottom:20px}.hint{left:50%}',
'@media(max-width:860px){.stage,.stage.ready{inset:auto;width:auto;margin:24px 0 0}.zoom{right:14px}.hint{left:14px;translate:none}}',
'',
'/* Фото не растягиваются */',
'.collage .pic:nth-child(1),.collage .pic:nth-child(2){aspect-ratio:4/5}.collage img{width:100%;height:100%;object-fit:cover}',
'.care-pic{margin:0;mix-blend-mode:normal}.care-pic img{display:block;width:100%;height:auto;aspect-ratio:4/5;max-height:600px;object-fit:cover;object-position:50% 58%;border-radius:16px;-webkit-mask:none;mask:none}',
'@media(max-width:860px){.care-pic{margin:0}}',
'.collage{gap:16px;align-items:start}.collage .pic:nth-child(1){grid-area:1/1/2/7}.collage .pic:nth-child(2){grid-area:1/7/2/13;margin-top:56px;outline:0}',
'.foot .credits{display:block;margin-top:22px;font-size:14px;line-height:1.5;color:var(--soft)}.credits a,.foot .credits a{margin:0;font-size:inherit;color:inherit}',
'.hero-text p{max-width:36em;text-wrap:balance}',
'</style></head>',
'<body><main class="page"><h1>Обработка персональных данных</h1>',
'<p>Продавец (оператор данных): <strong id="owner">не указан</strong>. Связь: <strong id="mail">не указана</strong>.</p>',
'<h2>Какие данные собираются</h2><p>Имя, телефон, удобный способ связи, состав заявки и комментарий, который вы пишете сами.</p>',
'<h2>Зачем</h2><p>Только чтобы ответить на заявку, согласовать покупку и передать растение. Для рекламных рассылок данные не используются.</p>',
'<h2>Где хранятся</h2><p>Заявка записывается в Google Таблицу продавца, а уведомление о ней приходит продавцу в Telegram и на почту. Серверы этих сервисов могут находиться за пределами России.</p>',
'<h2>Как долго</h2><p>До выполнения заявки или до отзыва согласия, если закон не требует хранить данные дольше.</p>',
'<h2>Ваши права</h2><p>Вы можете узнать, какие данные о вас хранятся, исправить их, отозвать согласие или попросить удалить данные. Для этого напишите по указанным выше контактам.</p>',
'</main><script>// Название, телефон, город и ссылки меняются в Google Таблице, на листе «Настройки».',
'// apiUrl нужен, только если сайт стоит на отдельном хостинге: вставьте адрес веб-приложения (…/exec).',
'window.SHOP = { apiUrl: "__API_URL__", hosted: true, name: "Felix Plants", slogan: "Продаю то, что люблю сам", city: "Барнаул", address: "проспект Ленина, 45", phone: "", telegram: "FelixBeato", channel: "felixplants",',
'  avito: "https://www.avito.ru/user/fe97490f22421a51a1a1f8d8c34be269/profile", rating: "5,0 на Авито по 25 отзывам", delivery: "СДЭК, Почта России, 5post", owner: "", email: "" };',
'</script><script>',
'{const S=window.SHOP;const f=()=>{if(S.owner)owner.textContent=S.owner;if(S.email||S.phone)mail.textContent=S.email||S.phone};f();',
'if(S.apiUrl)fetch(S.apiUrl+"?action=catalog").then(r=>r.json()).then(j=>{Object.assign(S,j.shop);f()}).catch(()=>{})}',
'</script></body></html>',
''
].join('\n');
