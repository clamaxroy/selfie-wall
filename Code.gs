/**
 * ==========================================================
 *  SELFIE WALL — Backend Google Apps Script
 *  Script collegato al Foglio (Estensioni > Apps Script)
 *
 *  1) Incolla questo file come Code.gs
 *  2) Esegui una volta la funzione setup() e autorizza
 *  3) Deploy > Nuovo deployment > App web
 *     Esegui come: Me — Chi ha accesso: Chiunque
 *  4) Copia l'URL /exec dentro config.js
 * ==========================================================
 */

var DEFAULT_EVENT = 'vincenzo40';
var THEME_KEYS = ['nerazzurro', 'oro', 'rossonero', 'bianconero', 'giallorosso', 'azzurro', 'neon', 'rosegold', 'tropicale', 'argento'];
var MODES = ['polaroid', 'mosaico', 'kenburns'];

// Valori di partenza per ogni nuovo evento
var DEFAULTS = {
  titolo: 'Buon compleanno',
  festeggiato: '',
  eta: '',
  data: '',
  benvenuto: "Scatta un selfie! La tua foto apparirà sullo schermo condiviso.",
  temaDefault: 'oro',
  temaWall: 'oro',
  temiAttivi: THEME_KEYS.slice(),
  logoFileId: '',
  logoTemi: [],
  modalitaWall: 'polaroid',
  durata: 6,
  emoji: '🎉 🥳 🎂 🍾 🎈 ⭐ ✨',
  torta: false,
  mostraQr: true,
  invioAttivo: true,
  badgeLogo: false
};

// Impostazioni iniziali per la festa di Vincenzo
var SEED_VINCENZO = {
  titolo: 'Buon 40° compleanno',
  festeggiato: 'Vincenzo',
  eta: '40',
  data: '23.12.2026',
  benvenuto: "Scatta un selfie per i 40 anni di Vincenzo! La tua foto apparirà sullo schermo presente in location insieme a quelle degli altri ospiti.",
  temaDefault: 'nerazzurro',
  temaWall: 'nerazzurro',
  logoTemi: ['nerazzurro'],
  emoji: '🎉 🥳 ⚽ 🎂 🍾 💙 🖤 🎈 ⭐ 🏆'
};

/* ===================== SETUP ===================== */

function setup() {
  sheet_('Impostazioni', ['evento', 'json', 'aggiornato']);
  sheet_('Foto', ['id', 'timestamp', 'evento', 'fileId', 'nome', 'dedica', 'tema', 'stato']);
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('ADMIN_PIN')) p.setProperty('ADMIN_PIN', '4040');
  if (!findSettingsRow_(DEFAULT_EVENT)) saveSettings_(DEFAULT_EVENT, SEED_VINCENZO, true);
  folder_(DEFAULT_EVENT);
  Logger.log('Setup completato. PIN admin: ' + p.getProperty('ADMIN_PIN'));
}

/** Per cambiare PIN: scrivi il nuovo PIN qui sotto e lancia questa funzione */
function cambiaPin() {
  var NUOVO_PIN = '4040';
  PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', NUOVO_PIN);
  Logger.log('PIN aggiornato');
}

/* ===================== HTTP ===================== */

function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    var a = p.a || '';
    var ev = cleanEv_(p.e);
    if (a === 'config') {
      var s = getSettings_(ev);
      if (!s) return json_({ ok: false, err: 'evento non trovato' });
      return json_({ ok: true, settings: publicSettings_(s) });
    }
    if (a === 'photos') {
      var s2 = getSettings_(ev);
      if (!s2) return json_({ ok: false, err: 'evento non trovato' });
      return json_({ ok: true, settings: publicSettings_(s2), photos: cachedPhotos_(ev) });
    }
    if (a === 'logo') {
      return json_(getLogo_(ev));
    }
    return json_({ ok: true, msg: 'Selfie Wall API attiva' });
  } catch (err) {
    return json_({ ok: false, err: String(err) });
  }
}

function doPost(e) {
  try {
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var ev = cleanEv_(b.e);
    if (b.a === 'upload') return json_(upload_(ev, b));

    // ---- Azioni admin: serve il PIN ----
    var pin = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '4040';
    if (String(b.pin || '') !== String(pin)) return json_({ ok: false, err: 'PIN errato' });

    if (b.a === 'getAll') {
      var s = getSettings_(ev);
      return json_({
        ok: true,
        exists: !!s,
        settings: s || Object.assign({}, DEFAULTS),
        photos: s ? listPhotos_(ev, true) : [],
        folderUrl: s ? folder_(ev).getUrl() : ''
      });
    }
    if (b.a === 'save') {
      var saved = saveSettings_(ev, b.settings || {}, true);
      return json_({ ok: true, settings: saved });
    }
    if (b.a === 'setStato') return json_(setStato_(ev, String(b.id || ''), b.stato === 'visibile' ? 'visibile' : 'eliminata'));
    if (b.a === 'logo') return json_(uploadLogo_(ev, b.img));
    return json_({ ok: false, err: 'azione sconosciuta' });
  } catch (err) {
    return json_({ ok: false, err: String(err) });
  }
}

/* ===================== FOTO ===================== */

function upload_(ev, b) {
  var s = getSettings_(ev);
  if (!s) return { ok: false, err: 'evento non trovato' };
  if (eventEnd_(s) && Date.now() > eventEnd_(s)) return { ok: false, err: 'evento terminato' };
  if (!s.invioAttivo) return { ok: false, err: 'invio chiuso' };

  var m = /^data:image\/jpeg;base64,(.+)$/.exec(b.img || '');
  if (!m) return { ok: false, err: 'formato non valido' };
  if (m[1].length > 6000000) return { ok: false, err: 'foto troppo grande' };

  var nome = clean_(b.nome, 30);
  var dedica = clean_(b.dedica, 80);
  var tema = THEME_KEYS.indexOf(b.tema) >= 0 ? b.tema : s.temaDefault;
  var ts = new Date();
  var id = Utilities.getUuid().replace(/-/g, '').slice(0, 10);
  var fname = ev + '_' + Utilities.formatDate(ts, 'Europe/Rome', 'HHmmss') + '_' +
    ((nome || 'ospite').replace(/[^\w]+/g, '-').slice(0, 20)) + '.jpg';

  var blob = Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/jpeg', fname);
  var file = folder_(ev).createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (x) {}

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    ss_().getSheetByName('Foto').appendRow([id, ts, ev, file.getId(), nome, dedica, tema, 'visibile']);
  } finally {
    lock.releaseLock();
  }
  clearCache_(ev);
  return { ok: true, id: id };
}

function listPhotos_(ev, all) {
  var sh = ss_().getSheetByName('Foto');
  var last = sh.getLastRow();
  if (last < 2) return [];
  var rows = sh.getRange(2, 1, last - 1, 8).getValues();
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (String(r[2]) !== ev) continue;
    if (!all && r[7] !== 'visibile') continue;
    var fid = String(r[3]);
    out.push({
      id: String(r[0]),
      ts: r[1] instanceof Date ? r[1].getTime() : new Date(r[1]).getTime(),
      nome: String(r[4] || ''),
      dedica: String(r[5] || ''),
      tema: String(r[6] || ''),
      stato: String(r[7] || ''),
      url: 'https://lh3.googleusercontent.com/d/' + fid + '=w1600',
      alt: 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w1600',
      thumb: 'https://lh3.googleusercontent.com/d/' + fid + '=w400'
    });
  }
  return out;
}

function cachedPhotos_(ev) {
  var c = CacheService.getScriptCache();
  var key = 'ph_' + ev;
  var hit = c.get(key);
  if (hit) return JSON.parse(hit);
  var list = listPhotos_(ev, false);
  try { c.put(key, JSON.stringify(list), 4); } catch (x) {}
  return list;
}

function setStato_(ev, id, stato) {
  var sh = ss_().getSheetByName('Foto');
  var last = sh.getLastRow();
  if (last < 2) return { ok: false, err: 'nessuna foto' };
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) {
      var row = i + 2;
      if (String(sh.getRange(row, 3).getValue()) !== ev) return { ok: false, err: 'evento diverso' };
      sh.getRange(row, 8).setValue(stato);
      try { DriveApp.getFileById(String(sh.getRange(row, 4).getValue())).setTrashed(stato !== 'visibile'); } catch (x) {}
      clearCache_(ev);
      return { ok: true };
    }
  }
  return { ok: false, err: 'foto non trovata' };
}

/* ===================== LOGO ===================== */

function uploadLogo_(ev, img) {
  var m = /^data:(image\/(png|jpeg));base64,(.+)$/.exec(img || '');
  if (!m) return { ok: false, err: 'formato logo non valido' };
  if (m[3].length > 3000000) return { ok: false, err: 'logo troppo grande' };
  var s = getSettings_(ev);
  if (!s) return { ok: false, err: 'salva prima le impostazioni evento' };
  if (s.logoFileId) { try { DriveApp.getFileById(s.logoFileId).setTrashed(true); } catch (x) {} }
  var blob = Utilities.newBlob(Utilities.base64Decode(m[3]), m[1], 'logo_' + ev + (m[2] === 'png' ? '.png' : '.jpg'));
  var f = folder_(ev).createFile(blob);
  saveSettings_(ev, { logoFileId: f.getId() }, false);
  CacheService.getScriptCache().remove('logo_' + ev);
  return { ok: true, logoFileId: f.getId() };
}

function getLogo_(ev) {
  var s = getSettings_(ev);
  if (!s || !s.logoFileId) return { ok: true, data: '' };
  var c = CacheService.getScriptCache();
  var key = 'logo_' + ev;
  var hit = c.get(key);
  if (hit) return { ok: true, data: hit, id: s.logoFileId };
  var blob = DriveApp.getFileById(s.logoFileId).getBlob();
  var data = 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
  try { if (data.length < 95000) c.put(key, data, 600); } catch (x) {}
  return { ok: true, data: data, id: s.logoFileId };
}

/* ===================== IMPOSTAZIONI ===================== */

function findSettingsRow_(ev) {
  var sh = ss_().getSheetByName('Impostazioni');
  if (!sh) return 0;
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var v = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === ev) return i + 2;
  return 0;
}

function getSettings_(ev) {
  var row = findSettingsRow_(ev);
  if (!row) return null;
  var sh = ss_().getSheetByName('Impostazioni');
  var raw = {};
  try { raw = JSON.parse(sh.getRange(row, 2).getValue() || '{}'); } catch (x) {}
  var s = Object.assign({}, DEFAULTS, raw);
  var d = sh.getRange(row, 3).getValue();
  s.versione = d instanceof Date ? d.getTime() : 0;
  return s;
}

function saveSettings_(ev, patch, createIfMissing) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = ss_().getSheetByName('Impostazioni');
    var row = findSettingsRow_(ev);
    if (!row && !createIfMissing) throw new Error('evento non trovato');
    var cur = {};
    if (row) { try { cur = JSON.parse(sh.getRange(row, 2).getValue() || '{}'); } catch (x) {} }
    var next = Object.assign({}, DEFAULTS, cur);
    Object.keys(DEFAULTS).forEach(function (k) {
      if (!(k in patch)) return;
      var v = patch[k], d = DEFAULTS[k];
      if (typeof d === 'boolean') next[k] = !!v;
      else if (typeof d === 'number') next[k] = Math.max(3, Math.min(30, Number(v) || d));
      else if (Array.isArray(d)) next[k] = (Array.isArray(v) ? v : []).filter(function (t) { return THEME_KEYS.indexOf(t) >= 0; });
      else next[k] = String(v == null ? '' : v).slice(0, 300);
    });
    if (THEME_KEYS.indexOf(next.temaDefault) < 0) next.temaDefault = 'oro';
    if (THEME_KEYS.indexOf(next.temaWall) < 0) next.temaWall = 'oro';
    if (MODES.indexOf(next.modalitaWall) < 0) next.modalitaWall = 'polaroid';
    if (!next.temiAttivi.length) next.temiAttivi = THEME_KEYS.slice();
    if (next.temiAttivi.indexOf(next.temaDefault) < 0) next.temiAttivi.unshift(next.temaDefault);

    var now = new Date();
    if (row) sh.getRange(row, 2, 1, 2).setValues([[JSON.stringify(next), now]]);
    else sh.appendRow([ev, JSON.stringify(next), now]);
    clearCache_(ev);
    next.versione = now.getTime();
    return next;
  } finally {
    lock.releaseLock();
  }
}

function publicSettings_(s) {
  var o = Object.assign({}, s);
  var end = eventEnd_(s);
  o.scadenza = end || 0;
  o.scaduto = !!end && Date.now() > end;
  return o; // nessun dato sensibile nelle impostazioni (il PIN sta nelle proprietà script)
}

/* ===================== SCADENZA ===================== */

/** L'app ospiti si chiude 48 ore dopo la data dell'evento (campo "data": gg.mm.aaaa) */
var ORE_APERTURA = 48;
function eventEnd_(s) {
  var t = String((s && s.data) || ''), y, mo, d, m;
  if ((m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = /(\d{1,2})[.\/\-](\d{1,2})[.\/\-](\d{2,4})/.exec(t))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
  else return 0;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return 0;
  var start = Utilities.parseDate(y + '-' + mo + '-' + d + ' 00:00', 'Europe/Rome', 'yyyy-M-d HH:mm');
  return start.getTime() + ORE_APERTURA * 3600 * 1000;
}

/* ===================== UTILITY ===================== */

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(name, headers) {
  var ss = ss_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function folder_(ev) {
  var p = PropertiesService.getScriptProperties();
  var key = 'FOLDER_' + ev;
  var id = p.getProperty(key);
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  var f = DriveApp.createFolder('Selfie Wall - ' + ev);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (x) {}
  p.setProperty(key, f.getId());
  return f;
}

function cleanEv_(ev) {
  var s = String(ev || DEFAULT_EVENT).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  return s || DEFAULT_EVENT;
}

function clean_(v, max) {
  return String(v || '').replace(/[<>]/g, '').replace(/^[=+\-@]+/, '').trim().slice(0, max);
}

function clearCache_(ev) {
  CacheService.getScriptCache().remove('ph_' + ev);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
