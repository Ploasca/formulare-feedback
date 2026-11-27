/**
 * Primește răspunsurile din formularele web (GitHub Pages) și le scrie în foaia de calcul.
 * Fiecare aplicație și fiecare tab primesc câte o foaie, de ex. „HidroMap - Sesizări”.
 * Un singur script poate servi toate aplicațiile. Instalare: vezi README.md.
 */
var CONFIG = {
  // Tab-urile pentru care primiți e-mail la fiecare răspuns nou (gol = fără e-mail).
  NOTIFY_TABS: ['sesizare'],
  // Adresa de notificare; gol = contul care a publicat scriptul.
  NOTIFY_EMAIL: 'proiecteisupopa@gmail.com',
  // Răspunsurile trimise mai repede de atât sunt considerate roboți.
  MIN_FILL_MS: 3000,
  // Limită de siguranță: maximum de răspunsuri acceptate pe minut (toate formularele).
  MAX_PER_MINUTE: 30,
  MAX_ANSWERS: 80,
  MAX_VALUE_LENGTH: 5000
};

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // Roboți: răspundem „ok”, dar nu salvăm nimic.
    if (data.website || !(Number(data.elapsed) >= CONFIG.MIN_FILL_MS)) return json_({ ok: true });

    var app = text_(data.app, 40);
    var sheetLabel = text_(data.sheet, 40);
    if (!app || !sheetLabel || !Array.isArray(data.answers)) return json_({ ok: false, error: 'date invalide' });
    if (!underRateLimit_()) return json_({ ok: false, error: 'prea multe răspunsuri, încercați peste un minut' });

    var answers = data.answers.slice(0, CONFIG.MAX_ANSWERS)
      .map(function (a) { return { label: text_(a && a.label, 200), value: a && a.value }; })
      .filter(function (a) { return a.label; });

    var sheetName = (app + ' - ' + sheetLabel).replace(/[:\\\/?*\[\]]/g, ' ');
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      appendRow_(sheetName, answers);
    } finally {
      lock.releaseLock();
    }

    if (CONFIG.NOTIFY_TABS.indexOf(data.tab) !== -1) notify_(sheetName, answers);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'eroare la salvare' });
  }
}

// Deschis în browser, linkul scriptului arată doar că serviciul funcționează.
function doGet() {
  return json_({ ok: true, info: 'Serviciul de formulare funcționează.' });
}

function appendRow_(sheetName, answers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  var header = sheet.getLastRow() > 0
    ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String)
    : [];

  if (header.length === 0) header = ['Data și ora'];
  var changed = sheet.getLastRow() === 0;
  answers.forEach(function (a) {
    if (header.indexOf(a.label) === -1) { header.push(a.label); changed = true; }
  });
  if (changed) {
    sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold').setWrap(true);
    sheet.setFrozenRows(1);
  }

  var row = header.map(function () { return ''; });
  row[0] = new Date();
  answers.forEach(function (a) { row[header.indexOf(a.label)] = cell_(a.value); });
  sheet.appendRow(row);
}

// Text curățat; valorile care încep cu = + - @ primesc apostrof ca să nu fie executate ca formule.
function cell_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  var s = text_(v, CONFIG.MAX_VALUE_LENGTH);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function text_(v, max) {
  return v == null ? '' : String(v).trim().slice(0, max);
}

function underRateLimit_() {
  var cache = CacheService.getScriptCache();
  var key = 'rate-' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 120);
  return n <= CONFIG.MAX_PER_MINUTE;
}

function notify_(sheetName, answers) {
  try {
    var to = CONFIG.NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
    if (!to) return;
    var body = answers.map(function (a) { return a.label + ': ' + (a.value === '' ? '—' : a.value); }).join('\n');
    MailApp.sendEmail(to, 'Răspuns nou: ' + sheetName, body + '\n\nTabel: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (err) {
    console.error('Notificarea nu a putut fi trimisă: ' + err);
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
