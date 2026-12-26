(function (SR) {
'use strict';
function $(id) { return document.getElementById(id); }
var panel = $('srInv');
if (!panel) return;
var CODES = 'snowrush_codes', INV = 'snowrush_inv', MAXN = 10, GIVE = 1000, BONUS = 500;
var URL_GAME = 'https://adawati.space/jo/games/snow-rush/';
var PLAY = 'https://play.google.com/store/apps/details?id=space.adawati.app';
var IOS = 'https://apps.apple.com/app/id6824287485';
var AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var S = { code: '', stats: null, busy: false, msg: '' };

function T(s) { return window.SRI ? SRI.t(s) : s; }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) {} return null; }
function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function uid() { return SR.sync ? SR.sync.uid() : ''; }
function toast(m) { var t = $('srToast'); if (!t) return; t.textContent = T(m); t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 2600); }
function fv() { return window.firebase && firebase.firestore ? firebase.firestore.FieldValue : null; }
function ts() { var f = fv(); return f ? f.serverTimestamp() : 0; }

function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
function codeOf(u, salt) {
  var a = hash(u + ':' + salt), b = hash(salt + ':' + u + ':x'), c = '';
  for (var i = 0; i < 3; i++) { c += AL[(a >>> (i * 5)) & 31]; c += AL[(b >>> (i * 5)) & 31]; }
  return c;
}
function ensureCode(db) {
  var u = uid();
  if (!u) return Promise.reject(new Error('nouser'));
  function tryN(n) {
    if (n > 5) return Promise.reject(new Error('collide'));
    var c = codeOf(u, n), r = db.collection(CODES).doc(c);
    return r.get().then(function (s) {
      if (s.exists) return s.data().uid === u ? c : tryN(n + 1);
      return r.set({ uid: u, t: ts() }).then(function () { return c; });
    });
  }
  return tryN(0);
}

function warm() {
  var u = uid();
  if (!u || S.busy || (ls('sr_mycode') || '').indexOf(u + ':') === 0) return;
  S.busy = true;
  SR.sync.db().then(function (db) { return ensureCode(db); }).then(function (c) { S.code = c; ls('sr_mycode', u + ':' + c); }).catch(function () {}).then(function () { S.busy = false; if (panel.classList.contains('on') && !S.stats) open(); });
}

function loadStats(db) {
  return db.collection(INV).where('inviter', '==', uid()).get().then(function (qs) {
    var o = { total: 0, played: 0, claimed: 0, ready: [] };
    qs.forEach(function (d) { var x = d.data(); o.total++; if (x.played) o.played++; if (x.claimed) o.claimed++; if (x.played && !x.claimed) o.ready.push(d.id); });
    return o;
  });
}

function shareText(code) {
  var play = PLAY + '&referrer=' + encodeURIComponent('utm_source=invite&utm_medium=snowrush&utm_campaign=' + code);
  var web = URL_GAME + '?inv=' + code + '&utm_source=invite&utm_medium=referral&utm_campaign=' + code;
  return T('🐧 تعال نتسابق في لعبة «انزلاق الثلج» من تطبيق Adawati! حمّل التطبيق مجاناً واكتب رمزي') + ' ' + code + ' ' + T('تحصل على ٥٠٠ عملة هدية 🎁') + '\n' +
    '🤖 Google Play: ' + play + '\n🍎 App Store: ' + IOS + '\n' + T('أو العب من المتصفح:') + ' ' + web;
}
function doShare() {
  if (!S.code) return;
  var t = shareText(S.code);
  ga('sr_invite_share', { code: S.code });
  if (SR.beat && SR.beat.send) { SR.beat.send(t, 'sr_invite', S.code); return; }
  if (navigator.share) { navigator.share({ text: t }).catch(function () {}); return; }
  copy(t, 'تم نسخ رسالة الدعوة ✓');
}
function copy(t, ok) {
  function fb() { var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(ok); } catch (e) { toast('تعذّر النسخ'); } document.body.removeChild(ta); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(ok); }, fb); else fb();
}

function view(h) { panel.innerHTML = '<div class="sr-panel">' + h + '</div>'; }
function render() {
  var back = '<button class="sr-topback" data-a="back" type="button">' + T('رجوع ›') + '</button>';
  var head = '<h2>🎁 ' + T('ادعُ صديقاً') + '</h2>';
  if (!uid()) {
    view(back + head + '<div class="sr-hint">' + T('لكل صديق جديد يلعب بدعوتك: لك ١٠٠٠ عملة + درع احتياطي + فرصة ثانية، ولصديقك ٥٠٠ عملة') + '</div>' +
      '<div class="sr-nmt" style="margin-top:12px">' + T('🔐 سجّل الدخول لتحصل على رمز دعوتك ومكافآتك') + '</div><button class="sr-btn gold" data-a="sign" type="button">' + T('تسجيل الدخول') + '</button>');
    return;
  }
  var st = S.stats, n = st ? st.claimed : 0, left = Math.max(0, MAXN - n);
  var h = back + head +
    '<div class="sr-hint">' + T('لكل صديق جديد يلعب بدعوتك:') + '</div>' +
    '<div class="sr-invrw"><span>🪙 ١٠٠٠</span><span>🛡️ ×١</span><span>♥ ×١</span></div>' +
    '<div class="sr-hint">' + T('وصديقك يحصل على ٥٠٠ عملة هدية') + '</div>' +
    '<div class="sr-invcode" id="srInvCode">' + (S.code ? esc(S.code) : '······') + '</div>' +
    '<button class="sr-btn go" data-a="share" type="button" style="font-size:22px;padding:13px;animation:none"' + (S.code ? '' : ' disabled') + '>' + T('📤 شارك دعوتك') + '</button>' +
    '<button class="sr-btn ghost sm" data-a="copy" type="button"' + (S.code ? '' : ' disabled') + '>' + T('نسخ الرمز') + '</button>';
  if (st) h += '<div class="sr-hint" style="margin-top:10px">' + T('دعوتَ') + ' <b>' + st.total + '</b> · ' + T('لعبوا') + ' <b>' + st.played + '</b> · ' + T('استلمت عن') + ' <b>' + n + '</b> / ' + MAXN + (left ? '' : ' (' + T('اكتمل الحد') + ')') + '</div>';
  h += '<div class="sr-nmt" style="margin-top:14px">' + T('عندك رمز دعوة من صديق؟') + '</div>' +
    '<div class="sr-nmf"><input id="srInvIn" maxlength="6" placeholder="XXXXXX" value="' + esc(ls('sr_inv') || '') + '" autocapitalize="characters" style="letter-spacing:5px;direction:ltr"><button class="sr-btn gold" data-a="redeem" type="button">' + T('تفعيل') + '</button></div>' +
    '<div class="sr-hint" id="srInvMsg" style="margin-top:8px;min-height:20px">' + esc(T(S.msg || '')) + '</div>';
  view(h);
}
function setMsg(m) { S.msg = m; var e = $('srInvMsg'); if (e) e.textContent = T(m); }
function show(on) { panel.classList.toggle('on', !!on); if (on) { render(); open(); } }

function open() {
  if (!uid() || S.busy) return;
  S.busy = true; ga('sr_invite_open');
  SR.sync.db().then(function (db) {
    return ensureCode(db).then(function (c) { S.code = c; ls('sr_mycode', uid() + ':' + c); return loadStats(db); }).then(function (st) { S.stats = st; });
  }).catch(function (e) { S.msg = e && e.code === 'permission-denied' ? 'الدعوات غير مفعّلة على الخادم بعد، حاول لاحقاً' : 'تعذّر الاتصال، حاول مرة أخرى'; }).then(function () { S.busy = false; if (panel.classList.contains('on')) render(); });
}

function redeem(raw) {
  var code = String(raw || '').toUpperCase().replace(/[^A-Z2-9]/g, '');
  if (code.length !== 6) { setMsg('الرمز من ٦ خانات'); return; }
  if (!uid()) { setMsg('سجّل الدخول أولاً'); return; }
  ls('sr_inv', code); setMsg('جارٍ التفعيل…');
  attempt(true).then(function (r) { setMsg(r); });
}

function attempt(manual) {
  var code = ls('sr_inv'), me = uid();
  if (!code || !me) return Promise.resolve('');
  if (ls('sr_inv_done') === me) return Promise.resolve('تم تسجيل دعوتك سابقاً');
  return SR.sync.db().then(function (db) {
    return db.collection(CODES).doc(code).get().then(function (s) {
      if (!s.exists) { ls('sr_inv', null); return 'رمز الدعوة غير صحيح'; }
      var inviter = s.data().uid;
      if (inviter === me) { ls('sr_inv', null); return 'لا يمكنك استخدام رمزك أنت'; }
      return db.collection(INV).doc(me).get().then(function (x) {
        if (x.exists) { ls('sr_inv_done', me); return 'تم تسجيل دعوتك سابقاً'; }
        return db.collection(INV).doc(me).set({ inviter: inviter, code: code, t: ts(), played: false, claimed: false }).then(function () {
          ls('sr_inv_done', me); ga('sr_invite_redeem', { code: code });
          toast('تم تسجيل الدعوة ✓ العب جولة واحدة لتستلم ٥٠٠ عملة 🎁');
          return 'تم ✓ العب جولة واحدة لتستلم ٥٠٠ عملة';
        });
      });
    });
  }).catch(function (e) {
    var c = e && e.code || '';
    if (c === 'permission-denied') { if (manual) ls('sr_inv', code); return manual ? 'لا يمكن تفعيل الدعوة: الرمز للاعب جديد فقط (لم يلعب من قبل)' : ''; }
    return manual ? 'تعذّر الاتصال، حاول مرة أخرى' : '';
  });
}

var ticking = false, lastQ = 0;
function tick() {
  if (ticking || !uid() || !SR.sync.active()) return;
  ticking = true;
  var me = uid(), p = Promise.resolve();
  if (ls('sr_inv') && ls('sr_inv_done') !== me) p = attempt(false);
  p.then(function () {
    if (ls('sr_inv_done') === me && ls('sr_inv_got') !== me && SR.sync.best() >= 1) {
      return SR.sync.refBonus().then(function (ok) { if (ok) { ls('sr_inv_got', me); ga('sr_invite_bonus'); toast('🎁 هدية الدعوة: +٥٠٠ عملة!'); } });
    }
  }).then(function () {
    if (Date.now() - lastQ < 45000) return;
    lastQ = Date.now();
    return SR.sync.db().then(function (db) { return loadStats(db); }).then(function (st) {
      S.stats = st;
      var chain = Promise.resolve();
      st.ready.slice(0, Math.max(0, MAXN - SR.sync.refN())).forEach(function (fid) {
        chain = chain.then(function () {
          return SR.sync.refClaim(fid).then(function (ok) {
            if (!ok) return;
            if (SR.game && SR.game.grantRef) SR.game.grantRef(1, 1);
            ga('sr_invite_reward', { friend: fid.slice(0, 6) });
            toast('🎉 صديقك لعب بدعوتك! +١٠٠٠ عملة + درع + فرصة ثانية');
          });
        });
      });
      return chain;
    });
  }).catch(function () {}).then(function () { ticking = false; });
}

panel.addEventListener('click', function (e) {
  e.stopPropagation();
  var b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
  var a = b.getAttribute('data-a');
  if (a === 'back') show(false);
  else if (a === 'sign') { if (SR.sync) SR.sync.signIn(); }
  else if (a === 'share') doShare();
  else if (a === 'copy') copy(S.code, 'تم نسخ الرمز ✓');
  else if (a === 'redeem') redeem(($('srInvIn') || {}).value);
});

var btn = $('srInvBtn'); if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); show(true); });
var btn2 = $('srInvBtn2'); if (btn2) btn2.addEventListener('click', function (e) { e.stopPropagation(); show(true); });

var m = /[?&]inv=([A-Za-z0-9]{6})/.exec(location.search);
if (m && !ls('sr_inv_done')) { ls('sr_inv', m[1].toUpperCase()); setTimeout(function () { toast('🎁 دعوة من صديق! سجّل الدخول والعب جولة لتحصل على ٥٠٠ عملة'); }, 2500); ga('sr_invite_landing', { code: m[1].toUpperCase() }); }

if (SR.sync) { SR.sync.onChange(function () { setTimeout(tick, 400); if (panel.classList.contains('on') && !S.code) open(); else warm(); }); }
})(window.SR = window.SR || {});
