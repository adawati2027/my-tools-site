(function (SR) {
'use strict';
var URL_JSON = 'jo/games/snow-rush/community.json', IG = 'https://www.instagram.com/adawati2027/?utm_source=snowrush&utm_medium=game&utm_campaign=community_goal';
var KEY = 'sr_comm', MAXD = 14 * 864e5, ID_RE = /^[a-z]{2}\+?$/;
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) {} return null; }
function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
function $(id) { return document.getElementById(id); }

var AR = { title: 'هدف المجتمع', intro: 'عندما يصل حسابنا على إنستغرام إلى الهدف يحصل كل اللاعبين على هدية مجانية لفترة محدودة', reward: 'الجائزة', fol: 'متابع', follow: 'تابعنا على إنستغرام', share: 'وشارك اللعبة مع أصدقائك لنصل أسرع', done: 'تحقق الهدف! شكراً لكم', free: 'الطقم مفتوح لك مجاناً. افتح المتجر وجرّبه الآن', ends: 'ينتهي بعد', days: 'أيام', today: 'ينتهي اليوم', shop: 'افتح المتجر', gift: 'هدية المجتمع', temp: 'مؤقتة', upd: 'آخر تحديث', claim: 'تابعتنا؟ استلم ١٠٬٠٠٠ عملة', claimed: 'استلمت هديتك ✓', left: 'تنزل في رصيدك تدريجياً خلال دقائق، المتبقي', all: 'وصلت هديتك كاملة إلى رصيدك ✓', need: 'اضغط «تابعنا على إنستغرام» وتابع الحساب أولاً، ثم ارجع واستلم', login: 'سجّل دخولك أولاً لتستلم الهدية', got: '🎁 هدية المتابعة: +١٠٬٠٠٠ عملة' };
var E = {
  en: { title: 'Community goal', intro: 'When our Instagram account reaches the goal, every player gets a free gift for a limited time', reward: 'Reward', fol: 'followers', follow: 'Follow us on Instagram', share: 'and share the game with friends to get there faster', done: 'Goal reached! Thank you all', free: 'The outfit is unlocked for you for free. Open the shop and try it now', ends: 'Ends in', days: 'days', today: 'Ends today', shop: 'Open the shop', gift: 'Community gift', temp: 'temporary', upd: 'Last update' },
  fr: { title: 'Objectif communautaire', intro: 'Quand notre compte Instagram atteint l’objectif, tous les joueurs reçoivent un cadeau gratuit pour une durée limitée', reward: 'Récompense', fol: 'abonnés', follow: 'Suis-nous sur Instagram', share: 'et partage le jeu avec tes amis pour y arriver plus vite', done: 'Objectif atteint ! Merci à tous', free: 'La tenue est débloquée gratuitement pour toi. Ouvre la boutique et essaie-la', ends: 'Se termine dans', days: 'jours', today: 'Se termine aujourd’hui', shop: 'Ouvrir la boutique', gift: 'Cadeau de la communauté', temp: 'temporaire', upd: 'Dernière mise à jour' },
  es: { title: 'Meta de la comunidad', intro: 'Cuando nuestra cuenta de Instagram alcance la meta, todos los jugadores reciben un regalo gratis por tiempo limitado', reward: 'Premio', fol: 'seguidores', follow: 'Síguenos en Instagram', share: 'y comparte el juego con tus amigos para llegar antes', done: '¡Meta alcanzada! Gracias a todos', free: 'El traje está desbloqueado gratis para ti. Abre la tienda y pruébalo', ends: 'Termina en', days: 'días', today: 'Termina hoy', shop: 'Abrir la tienda', gift: 'Regalo de la comunidad', temp: 'temporal', upd: 'Última actualización' },
  de: { title: 'Community-Ziel', intro: 'Wenn unser Instagram-Konto das Ziel erreicht, bekommen alle Spieler für begrenzte Zeit ein kostenloses Geschenk', reward: 'Belohnung', fol: 'Follower', follow: 'Folge uns auf Instagram', share: 'und teile das Spiel mit Freunden, damit wir schneller ankommen', done: 'Ziel erreicht! Danke an alle', free: 'Das Outfit ist für dich kostenlos freigeschaltet. Öffne den Shop und probiere es aus', ends: 'Endet in', days: 'Tagen', today: 'Endet heute', shop: 'Shop öffnen', gift: 'Community-Geschenk', temp: 'zeitlich begrenzt', upd: 'Letztes Update' },
  ru: { title: 'Цель сообщества', intro: 'Когда наш Instagram-аккаунт достигнет цели, все игроки получат бесплатный подарок на ограниченное время', reward: 'Награда', fol: 'подписчиков', follow: 'Подписаться в Instagram', share: 'и поделись игрой с друзьями, чтобы мы достигли цели быстрее', done: 'Цель достигнута! Спасибо всем', free: 'Костюм открыт для тебя бесплатно. Открой магазин и попробуй', ends: 'Закончится через', days: 'дн.', today: 'Заканчивается сегодня', shop: 'Открыть магазин', gift: 'Подарок сообщества', temp: 'временный', upd: 'Обновлено' }
};
var LG = window.SRI && SRI.lang || 'ar';
if (LG !== 'ar' && window.SRI && SRI.D && E[LG]) for (var k0 in AR) if (E[LG][k0]) SRI.D[AR[k0]] = E[LG][k0];
function X(k) { if (LG !== 'ar' && E[LG] && E[LG][k]) return E[LG][k]; return window.SRI ? SRI.t(AR[k]) : AR[k]; }

var S = { g: null, cfg: null, el: null };
function loadGrant() {
  try {
    var o = JSON.parse(ls(KEY) || 'null');
    if (o && typeof o.c === 'string' && typeof o.e === 'number' && o.e > Date.now() && Array.isArray(o.r)) {
      var r = o.r.filter(function (x) { return typeof x === 'string' && ID_RE.test(x); }).slice(0, 3);
      if (r.length) S.g = { c: o.c.slice(0, 24), r: r, e: o.e };
    }
  } catch (x) {}
  if (!S.g) ls(KEY, null);
}
loadGrant();

function has(id) { return !!(S.g && S.g.e > Date.now() && S.g.r.indexOf(id) >= 0); }
function daysLeft() { return S.g ? Math.max(0, Math.ceil((S.g.e - Date.now()) / 864e5)) : 0; }
function badge() {
  var d = document.createElement('div'); d.className = 'sb sr-cgb'; var n = daysLeft();
  d.textContent = '🎁 ' + X('gift') + ' · ' + X('temp') + (n ? ' · ' + n + ' ' + X('days') : '');
  return d;
}
SR.comm = { has: has, left: daysLeft, badge: badge };

function parse(j) {
  if (!j || typeof j !== 'object') return null;
  var f = Math.floor(+j.followers), g = Math.floor(+j.goal);
  if (!(f >= 0 && f <= 1e7) || !(g >= 1 && g <= 1e7)) return null;
  var rw = [].concat(j.reward || []).filter(function (x) { return typeof x === 'string' && ID_RE.test(x); }).slice(0, 3);
  var u = typeof j.until === 'string' ? Date.parse(j.until) : NaN;
  return { c: String(j.campaign || 'goal').replace(/[^\w-]/g, '').slice(0, 24) || 'goal', f: f, g: g, on: j.unlocked === true, r: rw, u: isFinite(u) ? u : 0, d: String(j.updated || '').replace(/[^\d-]/g, '').slice(0, 10) };
}

function apply(c) {
  S.cfg = c;
  var exp = c.u ? Math.min(c.u, Date.now() + MAXD) : 0;
  if (c.on && exp > Date.now() && c.r.length) {
    S.g = { c: c.c, r: c.r, e: exp }; ls(KEY, JSON.stringify(S.g));
    if (ls('sr_comm_seen') !== c.c) { ls('sr_comm_seen', c.c); ga('sr_comm_unlock', { campaign: c.c }); }
  } else { S.g = null; ls(KEY, null); }
  render();
}

function css() {
  if ($('srCommCss')) return;
  var s = document.createElement('style'); s.id = 'srCommCss';
  s.textContent = '.sr-comm{width:100%;max-width:320px;margin:6px auto 0;background:rgba(20,40,100,.32);border:1px solid rgba(255,255,255,.24);border-radius:14px;padding:0 11px;text-align:right;color:#fff;font-weight:800;font-size:13px;box-sizing:border-box;}' +
    '.sr-comm[hidden]{display:none;}.sr-comm>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;font-size:13.5px;font-weight:900;}' +
    '.sr-comm>summary::-webkit-details-marker{display:none;}.sr-comm>summary span{background:rgba(255,255,255,.2);border-radius:10px;padding:1px 9px;font-size:12.5px;direction:ltr;}' +
    '.sr-comm>summary.ok span{background:#ffd54a;color:#3a2a00;}.sr-cgbody{padding:0 0 9px;line-height:1.55;}.sr-cgbody p{margin:0 0 6px;}' +
    '.sr-cgbar{height:9px;border-radius:5px;background:rgba(255,255,255,.22);overflow:hidden;margin:4px 0 3px;direction:ltr;}.sr-cgbar i{display:block;height:100%;background:linear-gradient(90deg,#ffd54a,#ff9f1c);border-radius:5px;' + (RM ? '' : 'transition:width .6s ease;') + '}' +
    '.sr-cgn{display:flex;justify-content:space-between;font-size:12px;opacity:.9;direction:ltr;}.sr-cgbody .sr-btn{font-size:15px;padding:8px 14px;width:100%;margin-top:6px;display:block;text-align:center;text-decoration:none;box-sizing:border-box;}' +
    '.sr-cgb{color:#ffd23f;font-weight:900;}html.sr-ltr .sr-comm{text-align:left;}';
  document.head.appendChild(s);
}

function lobbyOn() { var r = $('srRace'), i = $('srInv'); return !!((r && r.classList.contains('on')) || (i && i.classList.contains('on'))); }
function syncLobby() { if (S.el) S.el.style.display = lobbyOn() ? 'none' : ''; }

function toast(m) { var t = $('srToast'); if (!t) return; t.textContent = window.SRI ? SRI.t(m) : m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 3200); }
function claim() {
  var sy = SR.sync, uid = sy && sy.uid ? sy.uid() : '';
  if (!uid) { toast(X('login')); return; }
  if (ls('sr_igclaim_' + uid)) return;
  var t = +ls('sr_ig_t') || 0;
  if (!t || Date.now() - t < 8000) { toast(X('need')); return; }
  ls('sr_igclaim_' + uid, Date.now()); ga('sr_comm_claim', {});
  sy.igGift().then(function (r) { if (r === 'no') { sy.owe(10000); sy.payOwed(); toast(X('got')); } render(); });
}
function render() {
  var c = S.cfg, pass = $('srPass'), menu = $('srMenu');
  if (!c || !menu) return;
  var live = !!(S.g && S.g.e > Date.now()), el = S.el;
  if (c.on && !live) { if (el) el.hidden = true; return; }
  css();
  if (!el) {
    el = S.el = document.createElement('details'); el.className = 'sr-comm'; el.id = 'srComm';
    if (pass && pass.parentNode) pass.parentNode.insertBefore(el, pass.nextSibling); else menu.appendChild(el);
    el.addEventListener('toggle', function () { if (el.open) render(); if (el.open) ga('sr_comm_open', { campaign: S.cfg.c, unlocked: S.g ? 1 : 0 }); });
  }
  var nf = function (n) { return n.toLocaleString('en-US'); };
  var pct = Math.max(2, Math.min(100, Math.round(c.f / c.g * 100))), w = SR.trad && SR.trad.list, rn = '';
  var rid = (live ? S.g.r : c.r)[0];
  if (w && rid) w.forEach(function (it) { if (it.id === rid) rn = window.SRI ? SRI.t(it.name) : it.name; });
  var h = '<summary' + (live ? ' class="ok"' : '') + '><b>' + (live ? '🎉 ' : '🎯 ') + X('title') + '</b>' + (c.off ? '' : '<span>' + nf(c.f) + ' / ' + nf(c.g) + '</span>') + '</summary><div class="sr-cgbody">';
  if (live) {
    var n = daysLeft();
    h += '<p><b>' + X('done') + '</b></p><p>' + X('free') + '</p><p>' + (rn ? '🎁 <b>' + rn + '</b> · ' : '') + (n > 0 ? X('ends') + ' <b dir="ltr">' + n + '</b> ' + X('days') : X('today')) + '</p><button class="sr-btn gold" id="srCommShop" type="button">' + X('shop') + '</button>';
  } else {
    h += '<p>' + X('intro') + '</p>' + (rn ? '<p>🎁 ' + X('reward') + ': <b>' + rn + '</b></p>' : '') +
      '<div class="sr-cgbar"><i style="width:' + pct + '%"></i></div><div class="sr-cgn"><span>' + nf(c.f) + ' ' + X('fol') + '</span><span>' + nf(c.g) + '</span></div>' +
      '<a class="sr-btn gold" id="srCommIg" href="' + IG + '" target="_blank" rel="noopener">' + X('follow') + '</a><p style="margin:6px 0 0;font-size:12px;opacity:.9">' + X('share') + '</p>' +
      (c.d ? '<p style="margin:3px 0 0;font-size:11px;opacity:.7;direction:ltr">' + X('upd') + ': ' + c.d + '</p>' : '');
  }
  var uid = SR.sync && SR.sync.uid ? SR.sync.uid() : '', done = !!(uid && (ls('sr_igclaim_' + uid) || (SR.sync.igGot && SR.sync.igGot())));
  var left = done && SR.sync.owedLeft ? SR.sync.owedLeft() : 0;
  h += '<button class="sr-btn" id="srCommClaim" type="button">' + X(done ? 'claimed' : 'claim') + '</button>' + (done ? '<p style="margin:6px 0 0;font-size:12.5px">' + (left > 0 ? X('left') + ': <b dir="ltr">' + left.toLocaleString('en-US') + '</b>' : X('all')) + '</p>' : '');
  el.innerHTML = h + '</div>'; el.hidden = false; syncLobby();
  var cb = $('srCommClaim'); if (cb) cb.addEventListener('click', done ? render : claim);
  var sb = $('srCommShop'); if (sb) sb.addEventListener('click', function () { var b = $('srShopBtn'); if (b) b.click(); });
  var ig = $('srCommIg'); if (ig) ig.addEventListener('click', function () { ls('sr_ig_t', Date.now()); ga('sr_comm_follow', { campaign: c.c }); });
  if (live && ls('sr_comm_open') !== c.c) { ls('sr_comm_open', c.c); el.open = true; }
}

function overBtn() {
  var ov = $('srOver'); if (!ov || !ov.classList.contains('on')) return;
  var b = $('srIgBtn'), sy = SR.sync, uid = sy && sy.uid ? sy.uid() : '';
  var done = !!(uid && (ls('sr_igclaim_' + uid) || (sy.igGot && sy.igGot())));
  if (done) { if (b) b.hidden = true; return; }
  if (!b) {
    var ref = $('srInvBtn2'); if (!ref || !ref.parentNode) return;
    b = document.createElement('button'); b.id = 'srIgBtn'; b.type = 'button'; b.className = 'sr-btn ghost sm'; b.style.marginBottom = '8px';
    ref.parentNode.insertBefore(b, ref);
    b.addEventListener('click', function () {
      var t = +ls('sr_ig_t') || 0;
      if (!t) { ls('sr_ig_t', Date.now()); ga('sr_comm_follow', { campaign: S.cfg ? S.cfg.c : '', from: 'over' }); window.open(IG, '_blank'); setTimeout(overBtn, 600); return; }
      claim(); setTimeout(overBtn, 1500);
    });
  }
  b.hidden = false;
  b.textContent = (+ls('sr_ig_t') ? '✅ تابعت؟ استلم ١٠٬٠٠٠ عملة' : '📸 تابعنا على إنستغرام واربح ١٠٬٠٠٠ عملة') + (S.cfg && !S.cfg.off ? ' · ' + S.cfg.f + '/' + S.cfg.g : '');
}
if ($('srOver') && window.MutationObserver) new MutationObserver(overBtn).observe($('srOver'), { attributes: true, attributeFilter: ['class'] });
['srRace', 'srInv'].forEach(function (id) {
  var n = $(id);
  if (n && window.MutationObserver) new MutationObserver(syncLobby).observe(n, { attributes: true, attributeFilter: ['class'] });
});

function load() {
  if (!window.fetch) return;
  fetch(URL_JSON + '?x=' + Math.floor(Date.now() / 600000), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { var c = parse(j); if (c) apply(c); })
    .catch(function () { if (S.g) { S.cfg = { c: S.g.c, f: 0, g: 1, on: true, off: true, r: S.g.r, u: S.g.e, d: '' }; render(); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})(window.SR = window.SR || {});
