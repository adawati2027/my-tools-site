(function (SR) {
'use strict';
var BASE = 'https://adawati.space/jo/games/snow-rush/';
var PLAY = 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=' + encodeURIComponent('utm_source=share&utm_medium=beat&utm_campaign=snowrush');
var IOS = 'https://apps.apple.com/app/id6824287485';
var NL = String.fromCharCode(10);
var MIN_SHARE = 100, MAX_SCORE = 500000;

var LG = window.SRI && SRI.lang || 'ar';
var DIR = LG === 'ar' ? 'rtl' : 'ltr';
var M = {
  en: { score: '🐧 I scored {s} points in Snow Rush! Can you beat me?', win: '🏆 I beat {w} in Snow Rush with {s} points! Can you beat me?', app: '📱 Get the Adawati app for free:', dlg: 'Share with your friends', copied: 'Copied ✓ Paste it to your friend', cfail: 'Copy failed', short: 'Play a longer run, then share it 🐧', chipWin: '🏆 You beat {w}!', chip: '🎯 {w}: {t} · {n} to go', tie: '🤝 You tied with {w}!', lose: '🎯 Score {n} more to beat {w}', subWin: 'Your score {s} vs {t} — challenge them now!', subLose: 'Your score {s} vs {t} — one more run could do it!', appWin: '📱 Challenge your friends even more — get the Adawati app for free', appLose: '📱 Play Snow Rush in the Adawati app — free', banner: '🎯 {w} reached {s} points in Snow Rush — can you beat that?', fr: ['your friend', 'your friend', 'your friend'], my: 'my friend' },
  fr: { score: '🐧 J’ai fait {s} points à Snow Rush ! Pouvez-vous me battre ?', win: '🏆 J’ai battu {w} à Snow Rush avec {s} points ! Pouvez-vous me battre ?', app: '📱 Téléchargez gratuitement l’appli Adawati :', dlg: 'Partagez avec vos amis', copied: 'Copié ✓ Collez-le chez votre ami', cfail: 'Échec de la copie', short: 'Faites une course plus longue, puis partagez-la 🐧', chipWin: '🏆 Vous avez battu {w} !', chip: '🎯 {w} : {t} · encore {n}', tie: '🤝 Égalité avec {w} !', lose: '🎯 Encore {n} pour battre {w}', subWin: 'Votre score : {s} contre {t} — défiez-le maintenant !', subLose: 'Votre score : {s} contre {t} — une course de plus suffira !', appWin: '📱 Défiez encore plus vos amis — téléchargez gratuitement l’appli Adawati', appLose: '📱 Jouez à Snow Rush dans l’appli Adawati — gratuit', banner: '🎯 {w} a atteint {s} points à Snow Rush — pouvez-vous faire mieux ?', fr: ['votre ami', 'votre ami', 'votre ami'], my: 'mon ami' },
  es: { score: '🐧 ¡He conseguido {s} puntos en Snow Rush! ¿Puedes superarme?', win: '🏆 ¡He superado a {w} en Snow Rush con {s} puntos! ¿Puedes superarme?', app: '📱 Descarga gratis la app Adawati:', dlg: 'Comparte con tus amigos', copied: 'Copiado ✓ Pégalo a tu amigo', cfail: 'No se pudo copiar', short: 'Juega una carrera más larga y compártela 🐧', chipWin: '🏆 ¡Superaste a {w}!', chip: '🎯 {w}: {t} · faltan {n}', tie: '🤝 ¡Empataste con {w}!', lose: '🎯 Faltan {n} para superar a {w}', subWin: 'Tu puntuación: {s} contra {t} — ¡rétalo ahora!', subLose: 'Tu puntuación: {s} contra {t} — ¡una carrera más y lo logras!', appWin: '📱 Reta aún más a tus amigos: descarga gratis la app Adawati', appLose: '📱 Juega Snow Rush en la app Adawati — gratis', banner: '🎯 {w} llegó a {s} puntos en Snow Rush: ¿puedes superarlo?', fr: ['tu amigo', 'tu amigo', 'tu amigo'], my: 'mi amigo' },
  de: { score: '🐧 Ich habe in Snow Rush {s} Punkte erreicht! Kannst du mich schlagen?', win: '🏆 Ich habe {w} in Snow Rush mit {s} Punkten geschlagen! Kannst du mich schlagen?', app: '📱 Lade die Adawati-App kostenlos herunter:', dlg: 'Teile es mit deinen Freunden', copied: 'Kopiert ✓ Füge es bei deinem Freund ein', cfail: 'Kopieren fehlgeschlagen', short: 'Spiel einen längeren Lauf und teile ihn dann 🐧', chipWin: '🏆 Du hast {w} geschlagen!', chip: '🎯 {w}: {t} · noch {n}', tie: '🤝 Unentschieden mit {w}!', lose: '🎯 Noch {n}, um {w} zu schlagen', subWin: 'Dein Ergebnis: {s} gegen {t} — fordere ihn jetzt heraus!', subLose: 'Dein Ergebnis: {s} gegen {t} — ein weiterer Lauf reicht!', appWin: '📱 Fordere deine Freunde noch mehr heraus — lade die Adawati-App kostenlos herunter', appLose: '📱 Spiele Snow Rush in der Adawati-App — kostenlos', banner: '🎯 {w} hat in Snow Rush {s} Punkte erreicht — kannst du das schlagen?', fr: ['dein Freund', 'deinen Freund', 'deinem Freund'], my: 'meinen Freund' },
  ru: { score: '🐧 Я набрал {s} очков в Snow Rush! Сможешь побить мой рекорд?', win: '🏆 Я обошёл {w} в Snow Rush со счётом {s}! Сможешь побить мой рекорд?', app: '📱 Скачай приложение Adawati бесплатно:', dlg: 'Поделись с друзьями', copied: 'Скопировано ✓ Отправь это другу', cfail: 'Не удалось скопировать', short: 'Сыграй подольше, потом поделись 🐧', chipWin: '🏆 Ты обошёл {w}!', chip: '🎯 {w}: {t} · осталось {n}', tie: '🤝 Ничья с {w}!', lose: '🎯 Осталось {n}, чтобы обойти {w}', subWin: 'Твой результат: {s} против {t} — брось ему вызов!', subLose: 'Твой результат: {s} против {t} — ещё один заезд, и получится!', appWin: '📱 Бросай друзьям ещё больше вызовов — скачай приложение Adawati бесплатно', appLose: '📱 Играй в Snow Rush в приложении Adawati — бесплатно', banner: '🎯 {w} набрал(а) {s} в Snow Rush. Сможешь побить?', fr: ['твой друг', 'своего друга', 'твоим другом'], my: 'моего друга' }
};
function X(k, ar, v) {
  var s = LG !== 'ar' && M[LG] && M[LG][k] ? M[LG][k] : ar;
  if (v) for (var p in v) s = s.split('{' + p + '}').join(v[p]);
  return s;
}
function FR(c) { return LG !== 'ar' && M[LG] ? M[LG].fr[c || 0] : 'صديقك'; }
function cap(w) { return LG !== 'ar' && w.charAt(0).toLowerCase() === w.charAt(0) ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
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
    ? X('win', '🏆 تجاوزتُ {w} في لعبة «انزلاق الثلج» بـ {s} نقطة! هل تستطيع تجاوزي؟', { w: beaten, s: fmt(score) })
    : (LG === 'ar' ? T('🐧 في لعبة «انزلاق الثلج» وصلت إلى ') + fmt(score) + T(' نقطة! هل تستطيع تجاوزي؟') : X('score', '', { s: fmt(score) }));
  return head + NL + link(score) + NL + NL + X('app', '📱 حمّل تطبيق Adawati مجاناً:') + NL + '🤖 ' + PLAY + NL + '🍎 ' + IOS;
}

function copy(t, ok) {
  function fb() { var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); var good = false; try { good = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); toast(good ? ok : X('cfail', 'تعذّر النسخ')); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(ok); }, fb); else fb();
}
function send(text, ctype, item) {
  var C = window.Capacitor, P = C && C.Plugins && C.Plugins.Share;
  var done = function (method) { ga('share', { method: method, content_type: ctype, item_id: String(item || '') }); };
  if (P && P.share) { P.share({ text: text, dialogTitle: X('dlg', 'شارك مع أصدقائك') }).then(function () { done('capacitor_share'); }, function () {}); return; }
  if (navigator.share) { navigator.share({ text: text }).then(function () { done('web_share'); }, function () {}); return; }
  done('copy'); copy(text, X('copied', 'تم النسخ ✓ الصقه عند صديقك'));
}
var CARD = {
  ar: { t: 'انزلاق الثلج', p: 'نقطة', c: 'هل تستطيع تجاوزي؟', w: 'تجاوزتُ {w}!', g: 'العب مجاناً', s: 'متوفرة على Google Play و App Store' },
  en: { t: 'Snow Rush', p: 'points', c: 'Can you beat me?', w: 'I beat {w}!', g: 'Play free', s: 'Available on Google Play and the App Store' },
  fr: { t: 'Snow Rush', p: 'points', c: 'Pouvez-vous me battre ?', w: 'J’ai battu {w} !', g: 'Jouez gratuitement', s: 'Sur Google Play et l’App Store' },
  es: { t: 'Snow Rush', p: 'puntos', c: '¿Puedes superarme?', w: '¡He superado a {w}!', g: 'Juega gratis', s: 'En Google Play y App Store' },
  de: { t: 'Snow Rush', p: 'Punkte', c: 'Kannst du mich schlagen?', w: 'Ich habe {w} geschlagen!', g: 'Kostenlos spielen', s: 'Bei Google Play und im App Store' },
  ru: { t: 'Snow Rush', p: 'очков', c: 'Сможешь побить?', w: 'Я обошёл {w}!', g: 'Играй бесплатно', s: 'В Google Play и App Store' }
};
function cardBlob(score, beaten, cb) {
  try {
    var K = CARD[LG] || CARD.en, W = 1080, H = 1350, c = document.createElement('canvas'), x;
    c.width = W; c.height = H; x = c.getContext('2d');
    var FONT = 'Tahoma, "Noto Sans Arabic", Arial, sans-serif';
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#173a86'); g.addColorStop(0.5, '#4aa3ff'); g.addColorStop(1, '#e4f3ff');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(0, 900); x.lineTo(240, 650); x.lineTo(450, 850); x.lineTo(700, 590); x.lineTo(1080, 920); x.lineTo(1080, H); x.lineTo(0, H); x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 1010); x.quadraticCurveTo(540, 880, 1080, 1060); x.lineTo(1080, H); x.lineTo(0, H); x.closePath(); x.fill();
    x.fillStyle = '#d04a3a'; x.beginPath(); x.ellipse(540, 1030, 190, 30, -0.06, 0, 6.3); x.fill();
    x.fillStyle = '#1c2750'; x.beginPath(); x.ellipse(540, 900, 105, 135, -0.06, 0, 6.3); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(545, 925, 68, 98, -0.06, 0, 6.3); x.fill();
    x.fillStyle = '#ff9a1c'; x.beginPath(); x.moveTo(520, 838); x.lineTo(575, 838); x.lineTo(548, 872); x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(512, 815, 17, 0, 6.3); x.arc(578, 815, 17, 0, 6.3); x.fill();
    x.fillStyle = '#111'; x.beginPath(); x.arc(515, 817, 8, 0, 6.3); x.arc(575, 817, 8, 0, 6.3); x.fill();
    x.direction = LG === 'ar' ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#fff'; x.shadowColor = 'rgba(8,24,70,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 4;
    x.font = '800 92px ' + FONT; x.fillText(K.t, W / 2, 170, 980);
    x.font = '800 230px ' + FONT; x.fillText(fmt(score), W / 2, 460);
    x.font = '700 64px ' + FONT; x.fillText(K.p, W / 2, 545, 980);
    x.font = '700 58px ' + FONT; x.fillStyle = '#ffe27a';
    x.fillText(beaten ? K.w.split('{w}').join(beaten) : K.c, W / 2, 650, 980);
    x.shadowColor = 'transparent';
    x.fillStyle = '#143070'; x.font = '800 54px ' + FONT;
    var bw = 760, bh = 104, bx = (W - bw) / 2, by = 1130;
    x.beginPath(); if (x.roundRect) x.roundRect(bx, by, bw, bh, 52); else x.rect(bx, by, bw, bh); x.fill();
    x.fillStyle = '#fff'; x.fillText(K.g + ' · adawati.space', W / 2, by + 70, 800);
    x.fillStyle = '#143070'; x.font = '600 36px ' + FONT; x.fillText(K.s, W / 2, 1290, 980);
    if (c.toBlob) c.toBlob(function (b) { cb(b); }, 'image/png'); else cb(null);
  } catch (e) { cb(null); }
}
function share(score, beaten) {
  score = score | 0;
  if (score < MIN_SHARE) { toast(X('short', 'العب جولة أطول ثم شاركها 🐧')); return; }
  var text = scoreText(score, beaten), ctype = beaten ? 'sr_beat_win' : 'sr_score', C = window.Capacitor;
  var native = !!(C && C.isNativePlatform && C.isNativePlatform());
  if (native || !(window.File && navigator.canShare && navigator.share)) { send(text, ctype, score); return; }
  cardBlob(score, beaten, function (blob) {
    if (!blob) { send(text, ctype, score); return; }
    try {
      var f = new File([blob], 'snow-rush-' + score + '.png', { type: 'image/png' });
      if (!navigator.canShare({ files: [f] })) { send(text, ctype, score); return; }
      navigator.share({ files: [f], text: text }).then(function () { ga('share', { method: 'web_share_image', content_type: ctype, item_id: String(score) }); }, function (e) { if (!e || e.name !== 'AbortError') send(text, ctype, score); });
    } catch (e) { send(text, ctype, score); }
  });
}

/* landing banner: wraps on narrow phones, never blocks touches */
function banner(msg, ms) {
  var st = $('srStage'); if (!st) { toast(msg); return; }
  var b = document.createElement('div'); b.setAttribute('role', 'status');
  b.style.cssText = 'position:absolute;left:50%;top:9%;transform:translate(-50%,-14px);width:calc(100% - 40px);max-width:340px;box-sizing:border-box;text-align:center;background:rgba(10,24,70,.92);border:1.5px solid rgba(255,210,74,.7);color:#fff;font-weight:800;font-size:15px;line-height:1.5;padding:10px 14px;border-radius:18px;opacity:0;transition:all .3s;z-index:21;pointer-events:none;direction:' + DIR + '';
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
  chip.style.cssText = 'position:absolute;left:12px;bottom:max(18px,env(safe-area-inset-bottom,0px));max-width:56%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:' + DIR + ';pointer-events:none;background:rgba(10,24,70,.78);color:#fff;border-radius:999px;padding:6px 13px;font-weight:800;font-size:13px;display:none';
  host.appendChild(chip); return chip;
}
function tickChip() {
  var c = chipEl(), g = SR.game; if (!c) return;
  if (!g || !g.running() || g.isRace()) { if (c.style.display !== 'none') c.style.display = 'none'; return; }
  var s = g.score(), win = s > target;
  var txt = win ? X('chipWin', '🏆 تجاوزتَ {w}!', { w: from || FR(1) }) : X('chip', '🎯 {w}: {t} · باقي {n}', { w: from || cap(FR(0)), t: fmt(target), n: fmt(target - s) });
  if (txt !== chipTxt) { chipTxt = txt; c.textContent = txt; }
  if (win !== chipWin) { chipWin = win; c.style.background = win ? '#ffd24a' : 'rgba(10,24,70,.78)'; c.style.color = win ? '#3a2600' : '#fff'; }
  if (c.style.display !== 'block') c.style.display = 'block';
}

/* game-over verdict box (markup lives in sr-body.html) */
function verdict(score) {
  var box = $('srBeatV'), t = $('srBeatT'), s = $('srBeatS'), b = $('srBeatShare'), a = $('srAppT');
  var win = score > target, tie = score === target, sv = { s: fmt(score), t: fmt(target) };
  var title = win ? X('chipWin', '🏆 تجاوزتَ {w}!', { w: from || FR(1) }) : tie ? X('tie', '🤝 تعادلتَ مع {w}!', { w: from || FR(2) }) : X('lose', '🎯 باقي {n} نقطة لتتجاوز {w}', { n: fmt(target - score), w: from || FR(1) });
  var sub = win ? X('subWin', 'نتيجتك {s} مقابل {t} — تحدَّه الآن!', sv) : X('subLose', 'نتيجتك {s} مقابل {t} — جولة أخرى تكفي!', sv);
  if (!box || !t || !s) { toast(title); return; }
  t.textContent = title; s.textContent = sub; box.hidden = false;
  if (b) b.hidden = !win;
  if (a) a.textContent = win ? X('appWin', '📱 تحدَّ أصدقاءك أكثر — حمّل تطبيق Adawati مجاناً') : X('appLose', '📱 العب انزلاق الثلج من تطبيق Adawati — مجاناً');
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
  b.addEventListener('click', function () { ga('sr_beat_rechallenge', { target: target, score: lastWin }); share(lastWin, from || (LG !== 'ar' && M[LG] ? M[LG].my : 'صديقي')); });
}

if (target >= MIN_SHARE) {
  ga('sr_beat_landing', { target: target, named: from ? 1 : 0, inv: /[?&]inv=/.test(location.search) ? 1 : 0 });
  var who0 = from || cap(FR(0));
  setTimeout(function () { banner(X('banner', '🎯 {w} وصل إلى {s} نقطة في انزلاق الثلج — هل تستطيع تجاوزه؟', { w: who0, s: fmt(target) }), 6000); }, /[?&]inv=/.test(location.search) ? 5200 : 1800);
  setInterval(tickChip, 350);
  bindShare();
} else target = 0;

SR.beat = { card: cardBlob, share: share, send: send, onOver: onOver, link: link };
})(window.SR = window.SR || {});
