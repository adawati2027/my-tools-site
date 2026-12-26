(function (SR) {
'use strict';
var BASE = 'https://adawati.space/jo/games/snow-rush/';
var PLAY = 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=' + encodeURIComponent('utm_source=share&utm_medium=beat&utm_campaign=snowrush');
var IOS = 'https://apps.apple.com/app/id6824287485';
var NL = String.fromCharCode(10);
var MIN_SHARE = 100, MAX_SCORE = 500000;

function $(id) { return document.getElementById(id); }
function T(s) { return window.SRI ? SRI.t(s) : s; }
function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
function fmt(n) { try { return Math.floor(Number(n)).toLocaleString('en-US'); } catch (e) { return String(n); } }
function clean(s) { return String(s || '').replace(/[<>&"'`\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }

function toast(m) { var t = $('srToast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 2600); }

var m = /[?&]beat=([0-9]{3,6})(?:&|$)/.exec(location.search);
var target = m ? Math.min(+m[1], MAX_SCORE) : 0;
var from = '';
try { var n = /[?&]bn=([^&]*)/.exec(location.search); if (n) from = clean(decodeURIComponent(n[1].replace(/\+/g, ' '))); } catch (e) {}
var won = false;

function myCode() {
  var v = ls('sr_mycode') || '', me = SR.sync && SR.sync.uid ? SR.sync.uid() : '';
  if (!me || v.indexOf(me + ':') !== 0) return '';
  var c = v.slice(me.length + 1);
  return /^[A-Z2-9]{6}$/.test(c) ? c : '';
}
function link(score) {
  var q = ['beat=' + Math.max(0, Math.min(MAX_SCORE, score | 0))];
  var nm = clean(ls('sr_name')); if (nm) q.push('bn=' + encodeURIComponent(nm));
  var c = myCode(); if (c) q.push('inv=' + c);
  q.push('utm_source=share', 'utm_medium=beat', 'utm_campaign=snowrush');
  return BASE + '?' + q.join('&');
}
function scoreText(score, beaten) {
  var head = beaten
    ? '🏆 تجاوزتُ ' + beaten + ' في لعبة «انزلاق الثلج» بـ ' + fmt(score) + ' نقطة! هل تستطيع تجاوزي؟'
    : T('🐧 في لعبة «انزلاق الثلج» وصلت إلى ') + fmt(score) + T(' نقطة! هل تستطيع تجاوزي؟');
  return head + NL + link(score) + NL + NL + '📱 حمّل تطبيق Adawati مجاناً:' + NL + '🤖 ' + PLAY + NL + '🍎 ' + IOS;
}

function copy(t, ok) {
  function fb() { var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); var good = false; try { good = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); toast(good ? ok : 'تعذّر النسخ'); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(ok); }, fb); else fb();
}
function send(text, ctype, item) {
  var C = window.Capacitor, P = C && C.Plugins && C.Plugins.Share;
  var done = function (method) { ga('share', { method: method, content_type: ctype, item_id: String(item || '') }); };
  if (P && P.share) { P.share({ text: text, dialogTitle: 'شارك مع أصدقائك' }).then(function () { done('capacitor_share'); }, function () {}); return; }
  if (navigator.share) { navigator.share({ text: text }).then(function () { done('web_share'); }, function () {}); return; }
  done('copy'); copy(text, 'تم النسخ ✓ الصقه عند صديقك');
}
function share(score, beaten) {
  score = score | 0;
  if (score < MIN_SHARE) { toast('العب جولة أطول ثم شاركها 🐧'); return; }
  send(scoreText(score, beaten), beaten ? 'sr_beat_win' : 'sr_score', score);
}

/* landing banner: wraps on narrow phones, never blocks touches */
function banner(msg, ms) {
  var st = $('srStage'); if (!st) { toast(msg); return; }
  var b = document.createElement('div'); b.setAttribute('role', 'status');
  b.style.cssText = 'position:absolute;left:50%;top:9%;transform:translate(-50%,-14px);width:calc(100% - 40px);max-width:340px;box-sizing:border-box;text-align:center;background:rgba(10,24,70,.92);border:1.5px solid rgba(255,210,74,.7);color:#fff;font-weight:800;font-size:15px;line-height:1.5;padding:10px 14px;border-radius:18px;opacity:0;transition:all .3s;z-index:21;pointer-events:none;direction:rtl';
  b.textContent = msg; st.appendChild(b);
  requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.opacity = '1'; b.style.transform = 'translate(-50%,0)'; }); });
  setTimeout(function () { b.style.opacity = '0'; b.style.transform = 'translate(-50%,-14px)'; setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 400); }, ms);
}

/* in-run target chip (bottom-left, boost button is bottom-right) */
var chip = null, chipTxt = '', chipWin = false;
function chipEl() {
  if (chip) return chip;
  var host = $('srHud'); if (!host) return null;
  chip = document.createElement('div');
  chip.style.cssText = 'position:absolute;left:12px;bottom:max(18px,env(safe-area-inset-bottom,0px));max-width:56%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:rtl;pointer-events:none;background:rgba(10,24,70,.78);color:#fff;border-radius:999px;padding:6px 13px;font-weight:800;font-size:13px;display:none';
  host.appendChild(chip); return chip;
}
function tickChip() {
  var c = chipEl(), g = SR.game; if (!c) return;
  if (!g || !g.running() || g.isRace()) { if (c.style.display !== 'none') c.style.display = 'none'; return; }
  var s = g.score(), who = from || 'صديقك', win = s > target;
  var txt = win ? '🏆 تجاوزتَ ' + who + '!' : '🎯 ' + who + ': ' + fmt(target) + ' · باقي ' + fmt(target - s);
  if (txt !== chipTxt) { chipTxt = txt; c.textContent = txt; }
  if (win !== chipWin) { chipWin = win; c.style.background = win ? '#ffd24a' : 'rgba(10,24,70,.78)'; c.style.color = win ? '#3a2600' : '#fff'; }
  if (c.style.display !== 'block') c.style.display = 'block';
}

/* game-over verdict box (markup lives in sr-body.html) */
function verdict(score) {
  var box = $('srBeatV'), t = $('srBeatT'), s = $('srBeatS'), b = $('srBeatShare'), a = $('srAppT');
  var who = from || 'صديقك', win = score > target, tie = score === target;
  var title = win ? '🏆 تجاوزتَ ' + who + '!' : tie ? '🤝 تعادلتَ مع ' + who + '!' : '🎯 باقي ' + fmt(target - score) + ' نقطة لتتجاوز ' + who;
  var sub = win ? 'نتيجتك ' + fmt(score) + ' مقابل ' + fmt(target) + ' — تحدَّه الآن!' : 'نتيجتك ' + fmt(score) + ' مقابل ' + fmt(target) + ' — جولة أخرى تكفي!';
  if (!box || !t || !s) { toast(title); return; }
  t.textContent = title; s.textContent = sub; box.hidden = false;
  if (b) b.hidden = !win;
  if (a) a.textContent = win ? '📱 تحدَّ أصدقاءك أكثر — حمّل تطبيق Adawati مجاناً' : '📱 العب انزلاق الثلج من تطبيق Adawati — مجاناً';
}
function onOver(score) {
  if (!target) return;
  var win = score > target;
  verdict(score);
  ga('sr_beat_attempt', { target: target, score: score, result: win ? 'win' : score === target ? 'tie' : 'lose' });
  if (win && !won) { won = true; ga('sr_beat_win', { target: target, score: score }); }
  lastWin = win ? score : 0;
}
var lastWin = 0;

function bindShare() {
  var b = $('srBeatShare'); if (!b) return;
  b.addEventListener('click', function () { ga('sr_beat_rechallenge', { target: target, score: lastWin }); share(lastWin, from || 'صديقي'); });
}

if (target >= MIN_SHARE) {
  ga('sr_beat_landing', { target: target, named: from ? 1 : 0, inv: /[?&]inv=/.test(location.search) ? 1 : 0 });
  var who0 = from || 'صديقك';
  setTimeout(function () { banner('🎯 ' + who0 + ' وصل إلى ' + fmt(target) + ' نقطة في انزلاق الثلج — هل تستطيع تجاوزه؟', 6000); }, /[?&]inv=/.test(location.search) ? 5200 : 1800);
  setInterval(tickChip, 350);
  bindShare();
} else target = 0;

SR.beat = { share: share, send: send, onOver: onOver, link: link };
})(window.SR = window.SR || {});
