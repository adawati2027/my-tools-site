(function (SR) {
'use strict';
var LO = 1800, HI = 4200, STEP = 50;
var BASE = 'https://adawati.space/jo/games/snow-rush/?utm_source=share&utm_campaign=snowrush_daily';
var NL = String.fromCharCode(10);
var LG = window.SRI && SRI.lang || 'ar';
var M = {
  ar: { chip: '🎯 هدف اليوم: {t} نقطة', chipDone: '✅ أنجزت هدف اليوم · أفضل نتيجة {b}', over: '🎯 هدف اليوم: {t} نقطة · باقي {n}', overFirst: '🎯 هدف اليوم: {t} نقطة', overDone: '✅ أنجزت هدف اليوم ({t}) · أفضل نتيجة اليوم {b}', share: '📤 شارك التحدي', sDone: '🐧 أنجزت هدف اليوم في «انزلاق الثلج»: {t} نقطة (نتيجتي {s}). هل تستطيع؟', sOpen: '🎯 هدف اليوم في «انزلاق الثلج»: {t} نقطة. هل تصل إليه؟', app: '🐧 ضع اللعبة على شاشتك الرئيسية' },
  en: { chip: '🎯 Today’s goal: {t} points', chipDone: '✅ Today’s goal done · best {b}', over: '🎯 Today’s goal: {t} points · {n} to go', overFirst: '🎯 Today’s goal: {t} points', overDone: '✅ Today’s goal done ({t}) · best today {b}', share: '📤 Share the challenge', sDone: '🐧 I hit today’s goal in Snow Rush: {t} points (I scored {s}). Can you?', sOpen: '🎯 Today’s goal in Snow Rush: {t} points. Can you reach it?', app: '🐧 Put the game on your home screen' },
  fr: { chip: '🎯 Objectif du jour : {t} points', chipDone: '✅ Objectif du jour atteint · record {b}', over: '🎯 Objectif du jour : {t} points · encore {n}', overFirst: '🎯 Objectif du jour : {t} points', overDone: '✅ Objectif du jour atteint ({t}) · meilleur score {b}', share: '📤 Partager le défi', sDone: '🐧 J’ai atteint l’objectif du jour à Snow Rush : {t} points (mon score {s}). Et toi ?', sOpen: '🎯 Objectif du jour à Snow Rush : {t} points. Peux-tu l’atteindre ?', app: '🐧 Mets le jeu sur ton écran d’accueil' },
  es: { chip: '🎯 Meta de hoy: {t} puntos', chipDone: '✅ Meta de hoy lograda · mejor {b}', over: '🎯 Meta de hoy: {t} puntos · faltan {n}', overFirst: '🎯 Meta de hoy: {t} puntos', overDone: '✅ Meta de hoy lograda ({t}) · mejor de hoy {b}', share: '📤 Compartir el reto', sDone: '🐧 Logré la meta de hoy en Snow Rush: {t} puntos (hice {s}). ¿Puedes?', sOpen: '🎯 Meta de hoy en Snow Rush: {t} puntos. ¿Puedes alcanzarla?', app: '🐧 Pon el juego en tu pantalla de inicio' },
  de: { chip: '🎯 Tagesziel: {t} Punkte', chipDone: '✅ Tagesziel geschafft · Bestwert {b}', over: '🎯 Tagesziel: {t} Punkte · noch {n}', overFirst: '🎯 Tagesziel: {t} Punkte', overDone: '✅ Tagesziel geschafft ({t}) · heutiger Bestwert {b}', share: '📤 Challenge teilen', sDone: '🐧 Ich habe das Tagesziel in Snow Rush geschafft: {t} Punkte (mein Ergebnis {s}). Du auch?', sOpen: '🎯 Tagesziel in Snow Rush: {t} Punkte. Schaffst du es?', app: '🐧 Leg das Spiel auf deinen Startbildschirm' },
  ru: { chip: '🎯 Цель дня: {t} очков', chipDone: '✅ Цель дня выполнена · рекорд {b}', over: '🎯 Цель дня: {t} очков · осталось {n}', overFirst: '🎯 Цель дня: {t} очков', overDone: '✅ Цель дня выполнена ({t}) · рекорд дня {b}', share: '📤 Поделиться вызовом', sDone: '🐧 Я выполнил цель дня в Snow Rush: {t} очков (мой результат {s}). А ты сможешь?', sOpen: '🎯 Цель дня в Snow Rush: {t} очков. Сможешь добраться?', app: '🐧 Добавь игру на главный экран' }
};
function X(k, v) {
  var s = (M[LG] || M.ar)[k] || M.ar[k];
  if (v) for (var p in v) s = s.split('{' + p + '}').join(v[p]);
  return s;
}
function $(id) { return document.getElementById(id); }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch (e) {} return null; }
function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, String(v)); } catch (e) {} return null; }
function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
function fmt(n) { try { return Math.floor(Number(n)).toLocaleString('en-US'); } catch (e) { return String(n); } }
function native() { var C = window.Capacitor; try { return !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) { return false; } }

function today() { return new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10); }
function targetFor(d) {
  var h = 2166136261, i;
  for (i = 0; i < d.length; i++) { h ^= d.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; h ^= h >>> 16;
  return Math.round((LO + ((h >>> 0) % 10000) / 10000 * (HI - LO)) / STEP) * STEP;
}
function load() {
  var d = today(), o = null;
  try { o = JSON.parse(ls('sr_daily') || 'null'); } catch (e) {}
  if (!o || o.d !== d) o = { d: d, b: 0, n: 0, ok: 0, s: 0 };
  o.t = targetFor(d);
  return o;
}
function save(o) { ls('sr_daily', JSON.stringify({ d: o.d, b: o.b, n: o.n, ok: o.ok, s: o.s })); }

var st = load();

function css() {
  var s = document.createElement('style');
  s.textContent = '.sr-dt{width:100%;max-width:320px;margin:8px auto 0;box-sizing:border-box;background:rgba(255,210,74,.2);border:1px solid rgba(255,210,74,.65);border-radius:14px;padding:6px 10px;text-align:center;color:#fff;font-weight:800;font-size:14px;line-height:1.5}' +
    '.sr-dt.ok{background:rgba(77,220,140,.22);border-color:rgba(77,220,140,.7)}.sr-dt[hidden],.sr-app[hidden]{display:none!important}' +
    '.sr-appb{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.sr-appb a[hidden]{display:none!important}';
  document.head.appendChild(s);
}

function chip() {
  var m = $('srMenu'), c = $('srDTm');
  if (!m) return;
  if (!c) {
    var ref = m.querySelector('.sr-stats'); if (!ref || !ref.parentNode) return;
    c = document.createElement('div'); c.id = 'srDTm'; ref.parentNode.insertBefore(c, ref.nextSibling);
  }
  c.className = 'sr-dt' + (st.ok ? ' ok' : '');
  c.textContent = st.ok ? X('chipDone', { b: fmt(st.b) }) : X('chip', { t: fmt(st.t) });
}
function overRow() {
  var box = $('srDT'), t = $('srDTt'), b = $('srDTs');
  if (!box || !t) return;
  t.textContent = st.ok ? X('overDone', { t: fmt(st.t), b: fmt(st.b) }) : st.b > 0 ? X('over', { t: fmt(st.t), n: fmt(Math.max(0, st.t - st.b)) }) : X('overFirst', { t: fmt(st.t) });
  box.className = 'sr-dt' + (st.ok ? ' ok' : '');
  if (b) b.textContent = X('share');
  box.hidden = false;
}
function shareDaily() {
  var txt = st.ok ? X('sDone', { t: fmt(st.t), s: fmt(st.b) }) : X('sOpen', { t: fmt(st.t) });
  var text = txt + NL + BASE;
  ga('sr_daily_share', { target: st.t, done: st.ok });
  if (SR.beat && SR.beat.send) SR.beat.send(text, 'sr_daily', st.t);
  else if (navigator.share) navigator.share({ text: text }).catch(function () {});
}

function armOf() {
  var p = ss('sr_par');
  if (p === null) { var n = (parseInt(ls('sr_sess'), 10) || 0) + 1; ls('sr_sess', n); p = String(n % 2); ss('sr_par', p); }
  return p === '0' ? 'install' : 'follow';
}
function os() {
  var u = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(u)) return 'android';
  return 'desktop';
}
function initCard() {
  var a = $('srApp'), t = $('srAppT'); if (!a) return;
  if (t) t.textContent = X('app');
  var o = os(), p = a.querySelector('a[data-store="play"]'), i = a.querySelector('a[data-store="apple"]');
  if (p) p.hidden = o === 'ios';
  if (i) i.hidden = o === 'android';
}
function showCard(arm) {
  var a = $('srApp'); if (!a) return;
  var ig = $('srIgBtn'), followVisible = !!(ig && !ig.hidden);
  var hold = arm === 'follow' && followVisible;
  if (native() || hold) { a.hidden = true; return; }
  var inst = window.adwInstall, p = a.querySelector('a[data-store="play"]'), i = a.querySelector('a[data-store="apple"]');
  if (inst && inst.url) { if (p) p.href = inst.url('play', 'cta_gameover'); if (i) i.href = inst.url('apple', 'cta_gameover'); }
  if (ig && arm === 'install' && !ls('sr_ig_t')) ig.hidden = true;
  a.hidden = false;
  ga('sr_install_view', { placement: 'cta_gameover', os: os(), arm: arm });
}

var shown = false;
function onOver() {
  var ov = $('srOver'), on = !!(ov && ov.classList.contains('on'));
  if (!on) { shown = false; return; }
  if (shown) return; shown = true;
  var sc = (window.__lastCrash && +window.__lastCrash.score) || (SR.game && SR.game.score()) || 0;
  st = load(); st.n++;
  if (sc > st.b) st.b = sc;
  var firstWin = !st.ok && st.b >= st.t;
  if (firstWin) { st.ok = 1; ga('sr_daily_complete', { target: st.t, score: st.b, attempts: st.n }); }
  save(st); overRow(); chip();
  var arm = native() ? 'native' : armOf();
  ga('sr_over', { arm: arm, daily_done: st.ok ? 1 : 0 });
  showCard(arm);
}

function tick() {
  var d = today(); if (d !== st.d) { st = load(); chip(); }
  var g = SR.game;
  if (g && g.running && g.running() && !(g.isRace && g.isRace()) && !st.s) { st.s = 1; save(st); ga('sr_daily_start', { target: st.t }); }
}

function init() {
  css(); chip(); initCard();
  var b = $('srDTs'); if (b) b.addEventListener('click', shareDaily);
  var ov = $('srOver'); if (ov && window.MutationObserver) new MutationObserver(onOver).observe(ov, { attributes: true, attributeFilter: ['class'] });
  setInterval(tick, 800);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
SR.daily = { target: function () { return st.t; }, forDay: targetFor };
})(window.SR = window.SR || {});
