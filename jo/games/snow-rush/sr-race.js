(function (SR) {
'use strict';
function $(id) { return document.getElementById(id); }
var DEV = /[?&]dev=1/.test(location.search);
var COL = 'snowrush_rooms', MAXP = 8, STALE = 15000;
var panel = $('srRace'), hudEl = $('srRaceHud');
var S = { db: null, ref: null, code: '', data: null, unsub: null, mode: '', round: 0, seen: {}, pT: 0, hT: 0, lastSent: -1, done: false, keep: false, busy: false };

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch (e) {} return null; }
function cleanName(s) {
  s = String(s || '');
  try { s = s.replace(new RegExp('[^\\p{L}\\p{N} ._\\-]', 'gu'), ''); } catch (e) { s = s.replace(/[<>&"'`\\\/]/g, ''); }
  return s.replace(/\s+/g, ' ').trim().slice(0, 16);
}
function myName() { return cleanName(ls('sr_name')); }
function myUid() { return (DEV && window.__srFakeUid) || (SR.sync ? SR.sync.uid() : ''); }
function signed() { return !!myUid(); }
function now() { return Date.now(); }
function fv() { return window.firebase && firebase.firestore ? firebase.firestore.FieldValue : null; }
function ts() { var f = fv(); return f ? f.serverTimestamp() : 0; }
function getDb() {
  if (DEV && window.__srFakeDb) return Promise.resolve(window.__srFakeDb);
  return SR.sync.db();
}
function errText(e) {
  var c = e && e.code || '';
  if (c === 'permission-denied') return 'السباق غير مفعّل على الخادم بعد، حاول لاحقاً';
  if (e && e.message === 'full') return 'الغرفة ممتلئة (٨ لاعبين)';
  if (e && e.message === 'none') return 'لا توجد غرفة بهذا الرمز';
  if (e && e.message === 'started') return 'بدأ السباق في هذه الغرفة';
  return 'تعذّر الاتصال، حاول مرة أخرى';
}

function show(on) { panel.classList.toggle('on', !!on); }
function setMsg(t) { var m = $('srRaceMsg'); if (m) m.textContent = t || ''; }
function setHud(on) { hudEl.classList.toggle('on', !!on); if (!on) hudEl.innerHTML = ''; }

function players() {
  var p = (S.data && S.data.p) || {}, out = [];
  Object.keys(p).forEach(function (u) { var e = p[u]; out.push({ uid: u, n: e.n || '?', s: e.s | 0, a: e.a | 0, r: e.r | 0 }); });
  return out;
}
function racers() {
  var me = myUid(), out = players().filter(function (x) { return x.r === S.round; });
  out.forEach(function (x) {
    if (x.uid === me && !S.done && SR.game && SR.game.running()) x.s = Math.max(x.s, SR.game.score());
    x.gone = x.a === 1 && x.uid !== me && now() - (S.seen[x.uid] || now()) > STALE;
  });
  out.sort(function (a, b) { return b.s - a.s; });
  return out;
}
function allDone(rs) { return rs.length > 0 && rs.every(function (x) { return x.a === 0 || x.gone; }); }
var MED = ['🥇', '🥈', '🥉', '4️⃣'];

function renderHud() {
  if (S.mode !== 'run') return;
  var me = myUid(), h = '';
  racers().forEach(function (x, i) { h += '<div class="' + (x.uid === me ? 'me' : '') + (x.a === 0 || x.gone ? ' out' : '') + '"><span>' + MED[i] + '</span><b>' + esc(x.n) + '</b><i>' + x.s + '</i></div>'; });
  hudEl.innerHTML = h;
}

function view(html) { panel.innerHTML = '<div class="sr-panel">' + html + '</div>'; }
function entry() {
  S.mode = 'entry'; show(true);
  if (!signed()) {
    view('<button class="sr-topback" data-a="back" type="button">رجوع ›</button><h2>🏁 سباق الأصدقاء</h2><div class="sr-nmt">🔐 سجّل الدخول أولاً لتتسابق مع أصدقائك</div><button class="sr-btn gold" data-a="sign" type="button">تسجيل الدخول</button>');
    return;
  }
  view('<button class="sr-topback" data-a="back" type="button">رجوع ›</button><h2>🏁 سباق الأصدقاء</h2><div class="sr-hint">حتى ٨ لاعبين، نفس المسار تماماً، ويفوز الأعلى نقاطاً</div>' +
    '<div class="sr-nmf" style="margin-top:10px"><input id="srRaceName" maxlength="16" placeholder="اسمك" value="' + esc(myName()) + '" autocomplete="nickname"></div>' +
    '<button class="sr-btn go" data-a="create" type="button" style="font-size:22px;padding:13px;animation:none">إنشاء غرفة</button>' +
    '<div class="sr-nmt" style="margin-top:12px">أو أدخل رمز غرفة صديقك</div><div class="sr-nmf"><input id="srRaceCode" maxlength="4" inputmode="numeric" placeholder="٠٠٠٠" value="' + (S.pre || '') + '" style="letter-spacing:6px;direction:ltr"><button class="sr-btn gold" data-a="join" type="button">انضم</button></div>' +
    '<div class="sr-hint" id="srRaceMsg" style="margin-top:8px;min-height:20px"></div>');
}
var SHARE_URL = 'https://adawati.space/jo/games/snow-rush/?room=';
function SRI_T(s) { return window.SRI ? SRI.t(s) : s; }
function shareMsg() { var u = SHARE_URL + S.code; return { u: u, t: SRI_T('🐧 تحدّاني في سباق «انزلاق الثلج»! ادخل غرفتي برمز ' + S.code) + '\n' + u }; }
function flash(t) {
  var el = document.getElementById('srShrToast');
  if (!el) { el = document.createElement('div'); el.id = 'srShrToast'; el.className = 'sr-shrt'; document.body.appendChild(el); }
  el.textContent = window.SRI ? SRI.t(t) : t; el.classList.add('on'); clearTimeout(flash.h); flash.h = setTimeout(function () { el.classList.remove('on'); }, 2200);
}
function copyText(t) {
  var fb = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; };
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return fb(); });
  return Promise.resolve(fb());
}
function shareRoom(k) {
  var m = shareMsg();
  if (k === 'shWa') { window.open('https://wa.me/?text=' + encodeURIComponent(m.t), '_blank'); return; }
  if (k === 'shIg' && navigator.share) { navigator.share({ text: m.t }).catch(function () {}); return; }
  copyText(k === 'shCp' ? m.u : m.t).then(function (ok) { flash(!ok ? 'تعذّر النسخ' : k === 'shCp' ? 'تم نسخ الرابط ✓' : 'تم النسخ ✓ الصقه في Instagram'); });
}
function lobby() {
  S.mode = 'lobby'; show(true); setHud(false);
  var d = S.data, me = myUid(), ps = players(), isHost = d.host === me, h = '';
  ps.sort(function (a, b) { return (b.uid === d.host) - (a.uid === d.host); });
  ps.forEach(function (x) { h += '<li class="' + (x.uid === me ? 'me' : '') + '"><span class="sr-lbr">' + (x.uid === d.host ? '👑' : '🐧') + '</span><span class="sr-lbn">' + esc(x.n) + '</span></li>'; });
  view('<button class="sr-topback" data-a="leave" type="button">خروج ›</button><h2>🏁 غرفة السباق</h2>' +
    '<div class="sr-hint">رمز الغرفة: شاركه مع أصدقائك</div><div class="sr-big" style="letter-spacing:8px">' + esc(S.code) + '</div>' +
    '<div class="sr-shr"><button type="button" data-a="shWa" class="wa">WhatsApp</button><button type="button" data-a="shIg" class="ig">Instagram</button><button type="button" data-a="shCp">📋 نسخ الرابط</button></div>' +
    '<ol id="srRaceList">' + h + '</ol><div class="sr-hint"><span dir="ltr">' + ps.length + ' / ' + MAXP + '</span> لاعبين</div>' +
    (isHost ? '<button class="sr-btn go ' + (ps.length < 2 ? 'dis' : '') + '" data-a="start" type="button" style="font-size:24px;padding:13px;animation:none">ابدأ السباق</button><div class="sr-hint" id="srRaceMsg" style="margin-top:6px">' + (ps.length < 2 ? 'بانتظار صديق واحد على الأقل' : '') + '</div>'
      : '<div class="sr-hint" id="srRaceMsg" style="margin-top:10px">بانتظار المضيف ليبدأ السباق…</div>'));
}
function results() {
  S.mode = 'results'; show(true); setHud(false);
  var me = myUid(), rs = racers(), fin = allDone(rs), h = '';
  rs.forEach(function (x, i) {
    h += '<li class="' + (x.uid === me ? 'me' : '') + '"><span class="sr-lbr">' + (fin ? MED[i] : (x.a === 0 || x.gone ? '✓' : '⏳')) + '</span><span class="sr-lbn">' + esc(x.n) + '</span><span class="sr-lbs">' + x.s + '</span></li>';
  });
  var wl = rs.filter(function (x) { return x.uid !== me && x.a === 1 && !x.gone; }), wv = '';
  if (S.done && !fin && wl.length) {
    if (!wl.some(function (x) { return x.uid === S.watch; })) S.watch = wl[0].uid;
    var wx = wl.filter(function (x) { return x.uid === S.watch; })[0], wr = rs.indexOf(wx) + 1;
    wv = '<div class="sr-watch"><div class="sr-nmt">👁 تشاهد الآن</div><b>' + esc(wx.n) + '</b><span class="sr-wsc">' + wx.s + '</span><div class="sr-hint">المركز ' + wr + ' · ما زال يلعب</div>';
    if (wl.length > 1) { wv += '<div class="sr-wpick">'; wl.forEach(function (x) { wv += '<button type="button" data-a="watch" data-u="' + esc(x.uid) + '" class="' + (x.uid === S.watch ? 'on' : '') + '">' + esc(x.n) + '</button>'; }); wv += '</div>'; }
    wv += '</div>';
  }
  var win = fin && rs.length ? (rs[0].uid === me ? '🏆 فزت بالسباق!' : '🏆 الفائز: ' + esc(rs[0].n)) : 'بانتظار انتهاء بقية اللاعبين…';
  var isHost = S.data && S.data.host === me;
  view('<h2>🏁 نتيجة السباق</h2>' + wv + '<div class="sr-nmt">' + win + '</div><ol id="srRaceList">' + h + '</ol>' +
    (fin ? (isHost ? '<button class="sr-btn go" data-a="again" type="button" style="font-size:22px;padding:13px;animation:none">سباق جديد</button>' : '<div class="sr-hint" style="margin:8px 0">بانتظار المضيف لسباق جديد…</div>') : '') +
    '<button class="sr-btn ghost" data-a="leave" type="button">خروج</button>');
}
function count(seed, round) {
  S.mode = 'count'; show(true); setHud(false);
  var n = 3;
  (function tick() {
    if (S.mode !== 'count') return;
    if (n > 0) { view('<h2>استعد!</h2><div class="sr-big" style="font-size:96px">' + n + '</div><div class="sr-hint">نفس المسار للجميع</div>'); n--; setTimeout(tick, 900); return; }
    go(seed, round);
  })();
}
function go(seed, round) {
  S.round = round; S.done = false; S.lastSent = -1; S.seen = {}; S.mode = 'run'; show(false);
  push(0, 1);
  if (SR.game) SR.game.startRace(seed);
  setHud(true); renderHud();
  clearInterval(S.pT); clearInterval(S.hT);
  S.pT = setInterval(function () { if (S.mode !== 'run' || S.done || !(SR.game && SR.game.running())) return; var sc = SR.game.score(); if (sc !== S.lastSent) push(sc, 1); }, 1000);
  S.hT = setInterval(function () { if (S.mode === 'run') renderHud(); else if (S.mode === 'results') results(); }, 500);
}
function push(sc, a) {
  if (!S.ref) return Promise.resolve();
  S.lastSent = sc; var u = {}; u['p.' + myUid()] = { n: myName() || 'لاعب', s: sc | 0, a: a, r: S.round };
  return S.ref.update(u).catch(function () {});
}

function onSnap(snap) {
  if (!snap.exists) { if (S.ref) { var had = S.mode; detach(); if (had) { entry(); setMsg('أُغلقت الغرفة'); } } return; }
  var d = snap.data(), p = d.p || {}, t = now();
  S.data = d;
  Object.keys(p).forEach(function (u) { var k = p[u].s + '/' + p[u].a + '/' + p[u].r, o = S.seen['k' + u]; if (o !== k) { S.seen['k' + u] = k; S.seen[u] = t; } });
  if (!p[myUid()] && S.mode !== 'entry') { detach(); entry(); setMsg('خرجت من الغرفة'); return; }
  if (d.state === 'lobby') {
    if (S.mode === 'lobby' || S.mode === 'results' || S.mode === 'join') lobby();
  } else if (d.state === 'run') {
    if (S.mode === 'lobby' && d.round > S.round) count(d.seed, d.round);
    else if (S.mode === 'run') renderHud();
    else if (S.mode === 'results') results();
  }
}
function attach(code) {
  S.code = code; S.ref = S.db.collection(COL).doc(code); S.seen = {}; S.round = 0; S.data = null;
  S.unsub = S.ref.onSnapshot(onSnap, function (e) { detach(); entry(); setMsg(errText(e)); });
}
function detach() {
  if (S.unsub) { try { S.unsub(); } catch (e) {} }
  clearInterval(S.pT); clearInterval(S.hT);
  S.unsub = null; S.ref = null; S.data = null; S.code = ''; S.mode = ''; S.done = false; setHud(false);
}
function drop() {
  var ref = S.ref, d = S.data, me = myUid(), f = fv(), host = d && d.host === me;
  if (ref) { var q = host ? ref.delete() : (f ? (function () { var u = {}; u['p.' + me] = f.delete(); return ref.update(u); })() : Promise.resolve()); q.catch(function () {}); }
  detach(); show(false);
}
function leave() { drop(); if (SR.game) { S.keep = true; SR.game.toMenu(); } }

function create() {
  var nm = cleanName($('srRaceName').value);
  if (!nm) { setMsg('اكتب اسمك أولاً'); return; }
  ls('sr_name', nm); if (S.busy) return; S.busy = true; setMsg('جارٍ إنشاء الغرفة…');
  getDb().then(function (db) {
    S.db = db;
    function tryCode(n) {
      var code = String(1000 + Math.floor(Math.random() * 9000)), ref = db.collection(COL).doc(code);
      return ref.get().then(function (s) {
        if (s.exists) { if (n < 6) return tryCode(n + 1); throw new Error('busy'); }
        var doc = { host: myUid(), seed: 1 + Math.floor(Math.random() * 2e9), state: 'lobby', round: 0, t: ts(), p: {} };
        doc.p[myUid()] = { n: nm, s: 0, a: 0, r: 0 };
        return ref.set(doc).then(function () { return code; });
      });
    }
    return tryCode(0);
  }).then(function (code) { S.busy = false; S.mode = 'join'; attach(code); }, function (e) { S.busy = false; setMsg(errText(e)); });
}
function join() {
  var nm = cleanName($('srRaceName').value), code = String($('srRaceCode').value || '').replace(/[^0-9]/g, '').slice(0, 4);
  if (!nm) { setMsg('اكتب اسمك أولاً'); return; }
  if (code.length !== 4) { setMsg('اكتب رمز الغرفة المكوّن من ٤ أرقام'); return; }
  ls('sr_name', nm); if (S.busy) return; S.busy = true; setMsg('جارٍ الانضمام…');
  getDb().then(function (db) {
    S.db = db; var ref = db.collection(COL).doc(code), me = myUid();
    return ref.get().then(function (s) {
      if (!s.exists) throw new Error('none');
      var d = s.data(), p = d.p || {};
      if (!p[me]) { if (d.state !== 'lobby') throw new Error('started'); if (Object.keys(p).length >= MAXP) throw new Error('full'); }
      var u = {}; u['p.' + me] = { n: nm, s: 0, a: 0, r: d.round | 0 };
      return ref.update(u);
    });
  }).then(function () { S.busy = false; S.mode = 'join'; attach(code); }, function (e) { S.busy = false; setMsg(errText(e)); });
}
function start() {
  if (players().length < 2) { setMsg('بانتظار صديق واحد على الأقل'); return; }
  S.ref.update({ state: 'run', round: (S.data.round | 0) + 1, seed: 1 + Math.floor(Math.random() * 2e9), t: ts() }).catch(function (e) { setMsg(errText(e)); });
}
function again() { S.ref.update({ state: 'lobby' }).catch(function (e) { setMsg(errText(e)); }); }

panel.addEventListener('click', function (e) {
  e.stopPropagation(); var b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
  var a = b.getAttribute('data-a');
  if (a === 'back') { S.mode = ''; show(false); }
  else if (a === 'sign') { if (SR.sync) SR.sync.signIn(); }
  else if (a === 'create') create(); else if (a === 'join') join();
  else if (a === 'shWa' || a === 'shIg' || a === 'shCp') shareRoom(a);
  else if (a === 'start') start(); else if (a === 'again') again(); else if (a === 'leave') leave(); else if (a === 'watch') { S.watch = b.getAttribute('data-u'); results(); }
});
var rb = $('srRaceBtn'); if (rb) rb.addEventListener('click', function (e) { e.stopPropagation(); if (!S.ref) entry(); else show(true); });
if (SR.sync && SR.sync.onChange) SR.sync.onChange(function () { if (S.mode === 'entry') entry(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('on') && S.mode === 'entry') { S.mode = ''; show(false); } });

var rm = /[?&]room=(\d{4})/.exec(location.search);
if (rm) { S.pre = rm[1]; setTimeout(function () { if (!S.ref && S.mode !== 'run') entry(); }, 1800); }

SR.race = {
  left: function () { if (S.keep) { S.keep = false; return; } if (S.ref) drop(); },
  finish: function (sc) { if (S.mode !== 'run') return; S.done = true; clearInterval(S.pT); push(sc | 0, 0); },
  over: function () { if (S.mode !== 'run') return; S.done = true; setHud(false); results(); }
};
if (DEV) window.__srRace = { S: S };
})(window.SR = window.SR || {});
