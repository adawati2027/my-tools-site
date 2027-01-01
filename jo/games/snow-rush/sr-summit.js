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
function endRun(s, best) {
  var D = load(), open = idx(best), lines = [], reward = 0, done = [], i, j;
  for (i = 0; i < open; i++) {
    if (D.d[i]) continue;
    var all = true;
    for (j = 0; j < ST[i].m.length; j++) {
      var mm = ST[i].m[j], v = val(mm[0], s) || 0, was = D.p[i][j] >= mm[1];
      if (v > D.p[i][j]) D.p[i][j] = Math.min(v, mm[1]);
      if (!was && D.p[i][j] >= mm[1]) lines.push(TXT[mm[0]](mm[1]));
      if (D.p[i][j] < mm[1]) all = false;
    }
    if (all) { D.d[i] = 1; reward += ST[i].r; done.push(i + 1); }
  }
  persist();
  return { lines: lines, reward: reward, done: done };
}
function html(best) {
  var D = load(), open = idx(best), s = '<div class="pk-h">🏔️ بعثة القمة · ' + D.d.filter(Boolean).length + '/' + ST.length + '</div>', i, j;
  if (!open) return s + '<div class="pk-n">تُفتح عند ' + ST[0].at.toLocaleString('en-US') + ' نقطة — مهام صعبة تزداد صعوبة في كل مرحلة. ابدأها من زر «بعثة القمة» في القائمة الرئيسية.</div>';
  for (i = 0; i < ST.length; i++) {
    if (i >= open) { s += '<div class="pk-n">🔒 المرحلة ' + (i + 1) + ' · عند ' + ST[i].at.toLocaleString('en-US') + ' نقطة · جائزة ' + ST[i].r.toLocaleString('en-US') + '</div>'; continue; }
    s += '<div class="pk-n"><b>المرحلة ' + (i + 1) + (D.d[i] ? ' ✓' : ' · جائزة ' + ST[i].r.toLocaleString('en-US') + ' عملة') + '</b></div>';
    for (j = 0; j < ST[i].m.length; j++) {
      var mm = ST[i].m[j], p = D.p[i][j], ok = p >= mm[1];
      s += '<div class="sr-mr' + (ok ? ' ok' : '') + '"><div class="sr-mt"><span>' + (ok ? '✓ ' : '') + TXT[mm[0]](mm[1]) + '</span><em>' + (ok ? 'تمّت' : p.toLocaleString('en-US') + '/' + mm[1].toLocaleString('en-US')) + '</em></div><div class="sr-mb"><i style="width:' + Math.min(100, Math.round(p / mm[1] * 100)) + '%"></i></div></div>';
    }
  }
  return s;
}
var SH = { score: 'نقاط', near: 'نجاة', coins: 'عملات', combo: 'سلسلة' };
function cur(best) { var D = load(), o = idx(best), i; for (i = 0; i < o; i++) if (!D.d[i]) return i; return -1; }
function live(best, s) {
  var c = cur(best); if (c < 0) return ''; var D = load(), out = [], j;
  for (j = 0; j < ST[c].m.length; j++) {
    var mm = ST[c].m[j], v = Math.max(D.p[c][j], s ? (val(mm[0], s) || 0) : 0);
    out.push(v >= mm[1] ? '<span class="ok">✓ ' + SH[mm[0]] + '</span>' : '<span>' + SH[mm[0]] + ' ' + (mm[0] === 'score' ? Math.round(v / 1000) + 'k/' + Math.round(mm[1] / 1000) + 'k' : v + '/' + mm[1]) + '</span>');
  }
  return '<span>🏔️ ' + (c + 1) + '</span>' + out.join('');
}
SR.summit = { cur: cur, live: live, endRun: endRun, html: html, idx: idx, stages: ST };
})(window.SR = window.SR || {});
