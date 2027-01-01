(function (SR) {
'use strict';
var KEY = 'sr_sm';
var ST = [
  { at: 30000, r: 5000, m: [['score', 34000], ['near', 35], ['coins', 250]] },
  { at: 40000, r: 10000, m: [['score', 46000], ['combo', 16], ['near', 60]] },
  { at: 50000, r: 15000, m: [['score', 58000], ['coins', 450], ['combo', 24]] },
  { at: 60000, r: 25000, m: [['score', 72000], ['near', 120], ['combo', 34]] }
];
var TXT = {
  score: function (n) { return 'سجّل ' + n.toLocaleString('en-US') + ' نقطة في رحلة واحدة'; },
  near: function (n) { return 'انجُ بالقوة ' + n + ' مرة في رحلة واحدة'; },
  coins: function (n) { return 'اجمع ' + n + ' عملة في رحلة واحدة'; },
  combo: function (n) { return 'حقّق سلسلة نجاة بالقوة ×' + n + ' دون انقطاع'; }
};
var data = null;
function load() {
  if (data) return data;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.p && s.d) data = s; } catch (e) {}
  if (!data) data = { p: ST.map(function (g) { return g.m.map(function () { return 0; }); }), d: ST.map(function () { return 0; }) };
  return data;
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
function idx(best) { var n = 0; while (n < ST.length && best >= ST[n].at) n++; return n; }
function val(k, s) { return k === 'score' ? s.score : k === 'near' ? s.near : k === 'coins' ? s.coins : s.combo; }
function met(i, s) { for (var j = 0; j < ST[i].m.length; j++) if ((val(ST[i].m[j][0], s) || 0) < ST[i].m[j][1]) return false; return true; }
function endRun(s, best) {
  var D = load(), open = idx(best), reward = 0, done = [], fail = 0, i;
  for (i = 0; i < open; i++) {
    if (D.d[i]) continue;
    if (met(i, s)) { D.d[i] = 1; reward += ST[i].r; done.push(i + 1); } else { fail = i + 1; break; }
  }
  persist();
  return { reward: reward, done: done, fail: fail };
}
function html(best) {
  var D = load(), open = idx(best), s = '<div class="pk-h">🏔️ بعثة القمة · ' + D.d.filter(Boolean).length + '/' + ST.length + '</div>', i, j;
  if (!open) return s + '<div class="pk-n">تُفتح عند ' + ST[0].at.toLocaleString('en-US') + ' نقطة — ابدأها من زر «بعثة القمة» في القائمة الرئيسية.</div>';
  s += '<div class="pk-n">مهام كل مرحلة تُنجَز <b>كلها معاً في رحلة واحدة</b>، ومن لم يُكملها يبدأ من الصفر في الرحلة التالية.</div>';
  for (i = 0; i < ST.length; i++) {
    if (i >= open) { s += '<div class="pk-n">🔒 المرحلة ' + (i + 1) + ' · عند ' + ST[i].at.toLocaleString('en-US') + ' نقطة · جائزة ' + ST[i].r.toLocaleString('en-US') + '</div>'; continue; }
    s += '<div class="pk-n"><b>المرحلة ' + (i + 1) + (D.d[i] ? ' ✓ تمّت' : ' · جائزة ' + ST[i].r.toLocaleString('en-US') + ' عملة') + '</b></div>';
    if (D.d[i]) continue;
    for (j = 0; j < ST[i].m.length; j++) s += '<div class="sr-mr"><div class="sr-mt"><span>' + TXT[ST[i].m[j][0]](ST[i].m[j][1]) + '</span></div></div>';
  }
  return s;
}
var SH = { score: 'نقاط', near: 'نجاة', coins: 'عملات', combo: 'سلسلة' };
function cur(best) { var D = load(), o = idx(best), i; for (i = 0; i < o; i++) if (!D.d[i]) return i; return -1; }
function live(best, s) {
  var c = cur(best); if (c < 0) return ''; var out = [], j;
  for (j = 0; j < ST[c].m.length; j++) {
    var mm = ST[c].m[j], v = s ? (val(mm[0], s) || 0) : 0;
    out.push(v >= mm[1] ? '<span class="ok">✓ ' + SH[mm[0]] + '</span>' : '<span>' + SH[mm[0]] + ' ' + (mm[0] === 'score' ? Math.round(v / 1000) + 'k/' + Math.round(mm[1] / 1000) + 'k' : v + '/' + mm[1]) + '</span>');
  }
  return '<span>🏔️ ' + (c + 1) + '</span>' + out.join('');
}
SR.summit = { cur: cur, live: live, endRun: endRun, html: html, idx: idx, stages: ST };
})(window.SR = window.SR || {});
