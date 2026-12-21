(function (SR) {
'use strict';
function $(id) { return document.getElementById(id); }
var DEV = /[?&]dev=1/.test(location.search);
var COL = 'snowrush_scores', MAXS = 500000;
var SDK = [
  ['https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js', 'sha384-+65NgAKqXr1Nb7sBmV6O09pL8ASqZsi29OE718meKinGAWaa70VE5V6LNjXVBjIA'],
  ['https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore-compat.js', 'sha384-YHSscHG455M7b+d6r5ibTMznxrZxV272bMjXT9ndTgmx05fLR7HsdmcVklhpBSyt']
];
var FB = { apiKey: 'AIzaSyAO8ZKfiaKlqTIw8xUfEp5xHFy0ilBztKQ', authDomain: 'adawati-challenges.firebaseapp.com', projectId: 'adawati-challenges', storageBucket: 'adawati-challenges.firebasestorage.app', messagingSenderId: '360902823980', appId: '1:360902823980:web:bd85f87de77dcfc315c189' };
var stage = $('srStage');

function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch (e) {} return null; }
function me() { return SR.sync ? SR.sync.uid() : ''; }
function signed() { return !!(SR.sync && SR.sync.active()); }
function cleanName(s) {
  s = String(s || '');
  try { s = s.replace(new RegExp('[^\\p{L}\\p{N} ._\\-]', 'gu'), ''); } catch (e) { s = s.replace(/[<>&"'`\\\/\u0000-\u001f]/g, ''); }
  return s.replace(/\s+/g, ' ').trim().slice(0, 16);
}
function name() { return cleanName(ls('sr_name')); }
function best() { return signed() ? SR.sync.best() : Math.min(MAXS, Math.max(0, parseInt(ls('sr_best'), 10) || 0)); }
function busy() { var u = stage && stage.getAttribute('data-ui'); return u === 'run' || u === 'pause'; }
function timeout(p, ms) {
  return new Promise(function (res, rej) { var t = setTimeout(function () { rej(new Error('timeout')); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); }); });
}

function getDb() {
  if (DEV && window.__srFakeDb) return Promise.resolve(window.__srFakeDb);
  return timeout(SR.sync.db(), 15000);
}
function ts() { return window.firebase && firebase.firestore ? firebase.firestore.FieldValue.serverTimestamp() : 0; }

function wkId() { return 'w' + Math.floor((Date.now() / 864e5 + 3) / 7); }
function wkState() { var o = null; try { o = JSON.parse(ls('sr_wk')); } catch (e) {} var w = wkId(); if (!o || o.wk !== w) o = { wk: w, best: 0, sent: 0, name: '', uid: '' }; return o; }
function wkSave(o) { ls('sr_wk', JSON.stringify(o)); }
function wkNote(sc) { sc = Math.min(MAXS, Math.max(0, Math.floor(sc) || 0)); var o = wkState(); if (sc > o.best) { o.best = sc; } wkSave(o); }
var wkBusy = false;
function wkSync() {
  if (!signed() || wkBusy) return Promise.resolve(false);
  var n = name(), o = wkState(); if (!n || o.best < 1) return Promise.resolve(false);
  if (o.uid === me() && o.sent >= o.best && o.name === n) return Promise.resolve(true);
  wkBusy = true;
  return SR.sync.idle().then(function () {
    var b = Math.min(o.best, best()); if (b < 1) return false;
    return getDb().then(function (db) {
      return timeout(db.collection('snowrush_week').doc(o.wk).collection('s').doc(me()).set({ name: n, score: b, t: ts() }), 10000);
    }).then(function () { o.sent = b; o.name = n; o.uid = me(); wkSave(o); return true; });
  }).catch(function () { return false; }).then(function (ok) { wkBusy = false; return ok; });
}
var tab = 0;
var syncing = false, again = false;
function sentOk(n, b) { return ls('sr_s2u') === me() && b <= (parseInt(ls('sr_sent'), 10) || 0) && ls('sr_sentname') === n; }
function sync() {
  if (!signed()) return Promise.resolve(false);
  var n = name();
  if (!n) return Promise.resolve(false);
  if (syncing) { again = true; return Promise.resolve(false); }
  syncing = true;
  return SR.sync.idle().then(function () {
    var b = best(); if (b < 1) return false;
    if (sentOk(n, b)) return true;
    return getDb().then(function (db) {
      return timeout(db.collection(COL).doc(me()).set({ name: n, score: b, t: ts() }), 10000);
    }).then(function () { ls('sr_s2u', me()); ls('sr_sent', b); ls('sr_sentname', n); return true; });
  }).catch(function () { return false; }).then(function (ok) {
    syncing = false; if (again) { again = false; sync(); } return ok;
  });
}
function whenIdle(fn) {
  if (!busy()) return fn();
  return new Promise(function (res) { var t = setInterval(function () { if (!busy()) { clearInterval(t); res(fn()); } }, 1500); });
}

var AGG = 'https://firestore.googleapis.com/v1/projects/adawati-challenges/databases/(default)/documents:runAggregationQuery?key=' + FB.apiKey;
function agg(min) {
  var q = { from: [{ collectionId: COL }] };
  if (min != null) q.where = { fieldFilter: { field: { fieldPath: 'score' }, op: 'GREATER_THAN', value: { integerValue: String(Math.floor(min)) } } };
  return timeout(fetch(AGG, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: 'c', count: {} }] } }) }).then(function (r) {
    if (!r.ok) throw new Error('http'); return r.json();
  }).then(function (j) {
    var v = j && j[0] && j[0].result && j[0].result.aggregateFields && j[0].result.aggregateFields.c;
    var n = v && parseInt(v.integerValue, 10); if (!(n >= 0)) throw new Error('shape'); return n;
  }), 9000);
}
function myScore() { var sent = parseInt(ls('sr_sent'), 10) || 0; return signed() && ls('sr_s2u') === me() && name() && sent > 0 ? Math.max(sent, best()) : 0; }
function getRank() {
  var sc = myScore(); if (sc < 1) return Promise.reject(new Error('none'));
  return Promise.all([agg(sc), agg(null)]).then(function (a) { return { rank: a[0] + 1, total: Math.max(a[1], a[0] + 1), score: sc }; });
}
function rankText(r) { return 'ترتيبك: ' + fmt(r.rank) + ' من ' + fmt(r.total); }
var meEl = $('srLbMe');
function showMe(r) {
  meEl.textContent = '';
  if (!r) { meEl.hidden = true; return; }
  meEl.appendChild(span('sr-lbr', '🎯')); meEl.appendChild(span('sr-lbn', rankText(r))); meEl.appendChild(span('sr-lbs', fmt(r.score))); meEl.hidden = false;
}
var listEl = $('srLbList'), msgEl = $('srLbMsg'), boardEl = $('srBoard');
function setMsg(t) { msgEl.textContent = t || ''; }
function row(cls, children) { var li = document.createElement('li'); if (cls) li.className = cls; children.forEach(function (c) { li.appendChild(c); }); return li; }
function span(cls, t) { var e = document.createElement('span'); e.className = cls; e.textContent = t; return e; }
function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }
function render(arr) {
  listEl.textContent = '';
  if (!arr.length) { var e = document.createElement('li'); e.className = 'msg'; e.textContent = 'لا أحد بعد. كن الأول!'; listEl.appendChild(e); return; }
  var mid = me();
  arr.forEach(function (d, i) {
    listEl.appendChild(row(d.id === mid ? 'me' : '', [span('sr-lbr', i < 3 ? ['🥇', '🥈', '🥉'][i] : String(i + 1)), span('sr-lbn', d.name), span('sr-lbs', fmt(d.score))]));
  });
}
function fail() {
  listEl.textContent = ''; var e = document.createElement('li'); e.className = 'msg'; e.textContent = 'لوحة الشرف غير متاحة حالياً'; listEl.appendChild(e);
}
var loadSeq = 0;
function load() {
  var my = ++loadSeq; showMe(null);
  if (!tab) getRank().then(function (r) { if (my === loadSeq) showMe(r); }, function () {});
  if (tab) showMe(null);
  listEl.textContent = ''; var l = document.createElement('li'); l.className = 'msg'; l.textContent = 'جارٍ التحميل...'; listEl.appendChild(l);
  return getDb().then(function (db) {
    var q = tab ? db.collection('snowrush_week').doc(wkId()).collection('s') : db.collection(COL);
    return timeout(q.orderBy('score', 'desc').limit(20).get(), 10000);
  }).then(function (snap) {
    if (my !== loadSeq) return;
    var arr = []; snap.forEach(function (doc) { var d = doc.data(); arr.push({ id: doc.id, name: String(d.name || '').slice(0, 16), score: +d.score || 0 }); });
    render(arr);
  }).catch(function () { if (my === loadSeq) fail(); });
}
var lastFocus = null;
function setTab(t) { tab = t; for (var i = 0; i < 2; i++) { var b = $('srLbT' + i); if (b) b.classList.toggle('on', i === t); } var h = $('srLbH'); if (h) h.textContent = t ? 'أفضل ٢٠ لاعباً هذا الأسبوع' : 'أفضل ٢٠ لاعباً'; load(); }
function openBoard() {
  lastFocus = document.activeElement;
  $('srLbName').value = name(); setMsg('');
  boardEl.classList.add('on');
  authUI(); var p = Promise.all([sync(), wkSync()]);
  load().then(function () { return p; }).then(function (ok) { if (ok) load(); });
}
function closeBoard() { boardEl.classList.remove('on'); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} }

function saveName(raw, msgFn) {
  var n = cleanName(raw);
  if (!signed()) { msgFn(SR.sync && SR.sync.signedIn() ? 'حفظ الحساب غير متاح حالياً.' : 'سجّل الدخول أولاً لتدخل لوحة الشرف.'); if (SR.sync && !SR.sync.signedIn()) SR.sync.signIn(); return false; }
  if (n.length < 2) { msgFn('اكتب اسماً من حرفين على الأقل.'); return false; }
  ls('sr_name', n);
  if (best() < 1) { msgFn('تم حفظ اسمك. العب لتدخل اللوحة.'); return true; }
  msgFn('جارٍ التسجيل...'); wkSync();
  sync().then(function (ok) { msgFn(ok ? 'سُجّلت نتيجتك في لوحة الشرف.' : 'لوحة الشرف غير متاحة حالياً.'); if (ok && boardEl.classList.contains('on')) load(); });
  return true;
}

var rowEl = $('srNameRow'), lbEl = $('srOvLb'), signRow = $('srSignRow'), lbSign = $('srLbSign');
function authUI() {
  var g = !(SR.sync && SR.sync.signedIn());
  if (signRow && !g) signRow.hidden = true;
  if (lbSign) { lbSign.hidden = !g; }
}
if (SR.sync) SR.sync.onChange(function () {
  authUI();
  if (signed() && name() && best() >= 1) whenIdle(sync).then(function (ok) { if (ok && boardEl.classList.contains('on')) load(); });
});
SR.board = {
  onOver: function (isBest, sc) {
    wkNote(sc); if (signed() && name()) whenIdle(wkSync);
    rowEl.hidden = true; lbEl.hidden = true; lbEl.textContent = ''; authUI();
    if (!signed()) { signRow.hidden = !(SR.sync && !SR.sync.signedIn() && best() >= 1); return; }
    if (!isBest || best() < 1) { if (name() && myScore() > 0) { lbEl.hidden = false; lbEl.textContent = ''; getRank().then(function (r) { lbEl.textContent = '🏆 ' + rankText(r); }, function () { lbEl.hidden = true; }); } return; }
    if (!name()) { $('srNameIn').value = ''; rowEl.hidden = false; return; }
    lbEl.hidden = false; lbEl.textContent = 'جارٍ تسجيل نتيجتك في لوحة الشرف...';
    whenIdle(sync).then(function (ok) {
      lbEl.textContent = ok ? '🏆 سُجّلت نتيجتك في لوحة الشرف' : ''; lbEl.hidden = !ok;
      if (ok) getRank().then(function (r) { lbEl.textContent = '🏆 ' + rankText(r); }, function () {});
    });
  },
  open: openBoard
};

function bindBtn(id, fn) { var el = $(id); if (el) el.addEventListener('click', function (e) { e.stopPropagation(); fn(e); }); }
bindBtn('srSignIn', function () { SR.sync.signIn(); }); bindBtn('srSignIn2', function () { SR.sync.signIn(); }); bindBtn('srBoardBtn', openBoard); bindBtn('srBoardBtn2', openBoard); bindBtn('srBoardClose', closeBoard); bindBtn('srLbT0', function () { setTab(0); }); bindBtn('srLbT1', function () { setTab(1); }); bindBtn('srBoardBack', closeBoard);
bindBtn('srLbSave', function () { saveName($('srLbName').value, setMsg); });
bindBtn('srNameSave', function () {
  saveName($('srNameIn').value, function (t) { lbEl.hidden = !t; lbEl.textContent = t; });
  if (name()) rowEl.hidden = true;
});
[['srLbName', 'srLbSave'], ['srNameIn', 'srNameSave']].forEach(function (p) {
  var i = $(p[0]); if (i) i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $(p[1]).click(); } });
});
boardEl.addEventListener('click', function (e) { if (e.target === boardEl) closeBoard(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && boardEl.classList.contains('on')) closeBoard(); });
})(window.SR = window.SR || {});
