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
  MAX_VALUE_LENGTH: 5000,
  // Doar aceste aplicații și foi sunt acceptate (altfel oricine ar putea crea foi noi).
  ALLOWED_APPS: ['HidroMap', 'PompierASIST'],
  ALLOWED_SHEETS: ['Sesizări', 'Evaluări'],

  // ---- Foaia „Rezumat” (se reface după fiecare răspuns și din meniul Feedback) ----
  SUMMARY_SHEET: 'Rezumat',
  // Întrebările cu variante pentru care se numără răspunsurile (etichetele exacte din formulare).
  SUMMARY_COUNT_LABELS: [
    'Ce doriți să transmiteți?',
    'În ce parte a aplicației?',
    'Ce fel de problemă este?',
    'La ce se referă propunerea?',
    'Ce tip de propunere este?',
    'Cât de mult vă încurcă?',
    'Ce funcție aveți?',
    'Cât de des folosiți aplicația?',
    'Ce modul folosiți cel mai des?',
    'Subunitatea / Garda'
  ],
  // Răspunsurile „fără notă” de la întrebările cu stele.
  NA_VALUES: ['Nu am folosit', 'Nu știu', 'Nu pot aprecia'],
  // Câte sesizări recente se afișează pentru fiecare aplicație.
  SUMMARY_LAST: 10,
  // Rândurile la care Subunitatea începe cu acest text sunt ignorate în rezumat.
  TEST_PREFIX: 'TEST'
};

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // Roboți: răspundem „ok”, dar nu salvăm nimic.
    if (data.website || !(Number(data.elapsed) >= CONFIG.MIN_FILL_MS)) return json_({ ok: true });

    var app = text_(data.app, 40);
    var sheetLabel = text_(data.sheet, 40);
    if (!app || !sheetLabel || !Array.isArray(data.answers)) return json_({ ok: false, error: 'date invalide' });
    if (CONFIG.ALLOWED_APPS.indexOf(app) === -1 || CONFIG.ALLOWED_SHEETS.indexOf(sheetLabel) === -1) {
      return json_({ ok: false, error: 'formular necunoscut' });
    }
    if (!underRateLimit_()) return json_({ ok: false, error: 'prea multe răspunsuri, încercați peste un minut' });

    var answers = data.answers.slice(0, CONFIG.MAX_ANSWERS)
      .map(function (a) { return { label: text_(a && a.label, 200), value: a && a.value }; })
      .filter(function (a) { return a.label; });

    var sheetName = (app + ' - ' + sheetLabel).replace(/[:\\\/?*\[\]]/g, ' ');
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      appendRow_(sheetName, answers);
      try {
        actualizeazaRezumat();
      } catch (err) {
        console.error('Rezumatul nu a putut fi actualizat: ' + err); // răspunsul e deja salvat
      }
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

// ---------------- Foaia „Rezumat” ----------------

// Adaugă în tabel meniul „Feedback → Actualizează rezumatul”.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Feedback')
    .addItem('Actualizează rezumatul', 'actualizeazaRezumat')
    .addToUi();
}

// Reface foaia „Rezumat”: total pe fiecare foaie, media stelelor, numărul pe variante, ultimele sesizări.
function actualizeazaRezumat() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var W = 5;
  var out = [];
  var styles = [];
  function row(cells, style) {
    var r = (cells || []).slice(0, W);
    while (r.length < W) r.push('');
    out.push(r);
    if (style) styles.push({ row: out.length, style: style });
  }

  row(['Rezumat feedback', 'Actualizat la:', new Date()], 'title');
  row(['Se actualizează singur la fiecare răspuns nou (sau din meniul Feedback). ' +
    'Rândurile de probă (Subunitatea începe cu „' + CONFIG.TEST_PREFIX + '”) nu sunt numărate.']);
  row([]);

  var sheets = ss.getSheets().filter(function (sh) {
    return sh.getName() !== CONFIG.SUMMARY_SHEET && sh.getName().indexOf(' - ') !== -1 && sh.getLastRow() > 1;
  }).sort(function (a, b) { return a.getName() < b.getName() ? -1 : 1; });
  if (!sheets.length) row(['Încă nu există răspunsuri.']);

  sheets.forEach(function (sh) {
    var data = sh.getDataRange().getValues();
    var header = data[0].map(String);
    function col(label) { return header.indexOf(label); }
    var sub = col('Subunitatea / Garda');
    var body = data.slice(1).filter(function (r) {
      return sub === -1 || String(r[sub]).indexOf(CONFIG.TEST_PREFIX) !== 0;
    });
    var since = Date.now() - 30 * 864e5;
    var recent = body.filter(function (r) { return r[0] instanceof Date && r[0].getTime() >= since; }).length;

    row([sh.getName(), 'Total: ' + body.length, 'Ultimele 30 de zile: ' + recent], 'section');
    if (!body.length) { row([]); return; }

    // Întrebările cu stele: coloane cu note 1–5 și eventual „fără notă”.
    var ratings = [];
    header.forEach(function (label, c) {
      if (c === 0) return;
      var vals = body.map(function (r) { return r[c]; }).filter(function (v) { return v !== '' && v != null; });
      var nums = vals.filter(function (v) { return typeof v === 'number' && v >= 1 && v <= 5; });
      var na = vals.filter(function (v) { return CONFIG.NA_VALUES.indexOf(String(v)) !== -1; });
      if (!nums.length || nums.length + na.length !== vals.length) return;
      var avg = nums.reduce(function (s, v) { return s + v; }, 0) / nums.length;
      ratings.push([label, Math.round(avg * 10) / 10, nums.length, na.length, stars_(avg)]);
    });
    if (ratings.length) {
      row(['Note (1 = foarte slab, 5 = foarte bine)', 'Media', 'Note date', 'Fără notă', ''], 'head');
      ratings.forEach(function (r) { row(r); });
    }

    // Întrebările cu variante: câte răspunsuri are fiecare variantă.
    var headDone = false;
    CONFIG.SUMMARY_COUNT_LABELS.forEach(function (label) {
      var c = col(label);
      if (c === -1) return;
      var counts = {};
      var total = 0;
      body.forEach(function (r) {
        var v = String(r[c]).trim();
        if (!v) return;
        counts[v] = (counts[v] || 0) + 1;
        total++;
      });
      if (!total) return;
      if (!headDone) { row(['Răspunsuri pe variante', 'Varianta', 'Număr', 'Procent'], 'head'); headDone = true; }
      Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).forEach(function (v, i) {
        row([i === 0 ? label : '', v, counts[v], Math.round(counts[v] / total * 100) + '%']);
      });
    });

    // Ultimele sesizări, cea mai nouă prima.
    var desc = col('Descrieți pe scurt');
    if (desc !== -1) {
      var tip = col('Ce doriți să transmiteți?');
      var mod = col('În ce parte a aplicației?');
      row(['Ultimele sesizări – data', 'Subunitatea', 'Tip', 'Modul', 'Descriere'], 'head');
      body.slice(-CONFIG.SUMMARY_LAST).reverse().forEach(function (r) {
        row([r[0], sub !== -1 ? r[sub] : '', tip !== -1 ? r[tip] : '', mod !== -1 ? r[mod] : '',
          String(r[desc]).slice(0, 300)]);
      });
    }
    row([]);
  });

  var sheet = ss.getSheetByName(CONFIG.SUMMARY_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SUMMARY_SHEET, 0);
    sheet.setColumnWidth(1, 320);
    sheet.setColumnWidths(2, 3, 160);
    sheet.setColumnWidth(5, 420);
  }
  sheet.clear();
  var range = sheet.getRange(1, 1, out.length, W);
  range.setValues(out).setVerticalAlignment('top').setWrap(true);
  sheet.getRange(1, 1, out.length, 1).setNumberFormat('dd.mm.yyyy hh:mm');
  sheet.getRange(1, 2, out.length, 1).setNumberFormat('0.0');
  sheet.getRange(1, 3).setNumberFormat('dd.mm.yyyy hh:mm');
  styles.forEach(function (s) {
    var r = sheet.getRange(s.row, 1, 1, W);
    if (s.style === 'title') r.setFontWeight('bold').setFontSize(14);
    if (s.style === 'section') r.setFontWeight('bold').setFontSize(12).setBackground('#e3ecf7');
    if (s.style === 'head') r.setFontWeight('bold').setBackground('#f1f3f4');
  });
}

function stars_(avg) {
  var n = Math.max(0, Math.min(5, Math.round(avg)));
  return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
}
