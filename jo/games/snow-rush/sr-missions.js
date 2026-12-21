(function (SR) {
'use strict';
var KEY = 'sr_msn';
var POOL = [
  { id: 'coins', tier: 0, sum: 1, v: [60, 90, 120], r: 30, t: function (n) { return 'اجمع ' + n + ' عملة'; } },
  { id: 'near', tier: 0, sum: 1, v: [4, 6, 8], r: 30, t: function (n) { return 'انجُ بالقوة ' + n + ' مرات'; } },
  { id: 'pw', tier: 0, sum: 1, v: [2, 3, 4], r: 30, t: function (n) { return 'التقط ' + n + ' معزّزات'; } },
  { id: 'dist', tier: 1, sum: 1, v: [1500, 2500, 3500], r: 50, t: function (n) { return 'انزلق ' + n.toLocaleString('en-US') + ' متراً اليوم'; } },
  { id: 'combo', tier: 1, sum: 0, v: [3, 4, 5], r: 50, t: function (n) { return 'حقّق كومبو ×' + n + ' في رحلة'; } },
  { id: 'runcoins', tier: 1, sum: 0, v: [40, 60, 80], r: 50, t: function (n) { return 'اجمع ' + n + ' عملة في رحلة واحدة'; } },
  { id: 'rundist', tier: 2, sum: 0, v: [900, 1400, 2000], r: 80, t: function (n) { return 'انزلق ' + n.toLocaleString('en-US') + ' متراً في رحلة واحدة'; } },
  { id: 'score', tier: 2, sum: 0, v: [2500, 4000, 6000], r: 80, t: function (n) { return 'سجّل ' + n.toLocaleString('en-US') + ' نقطة في رحلة'; } }
];
function today() {
  if (window.__sr_today) return window.__sr_today;
  var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function seed(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gen(day) {
  var h = seed(day), out = [];
  for (var t = 0; t < 3; t++) {
    var pool = POOL.filter(function (m) { return m.tier === t; }), m = pool[(h >>> (t * 5)) % pool.length], lv = (h >>> (t * 3 + 11)) % 3;
    out.push({ id: m.id, n: m.v[lv], p: 0, d: 0 });
  }
  return out;
}
var data = null;
function load() {
  var day = today();
  if (data && data.day === day) return data;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.day === day && s.list && s.list.length === 3) { data = s; return data; } } catch (e) {}
  data = { day: day, list: gen(day) }; save();
  return data;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
function def(id) { for (var i = 0; i < POOL.length; i++) if (POOL[i].id === id) return POOL[i]; }
function val(id, s) {
  return id === 'coins' ? s.coins : id === 'near' ? s.near : id === 'pw' ? s.pw : id === 'dist' ? s.dist : id === 'combo' ? s.combo : id === 'runcoins' ? s.coins : id === 'rundist' ? s.dist : s.score;
}
function endRun(s) {
  var D = load(), newly = [], total = 0;
  D.list.forEach(function (m) {
    if (m.d) return;
    var d = def(m.id), v = val(m.id, s) || 0;
    m.p = d.sum ? m.p + v : Math.max(m.p, v);
    if (m.p >= m.n) { m.p = m.n; m.d = 1; m.fresh = 1; newly.push({ t: d.t(m.n), r: d.r }); total += d.r; }
  });
  save();
  return { newly: newly, total: total };
}
function html() {
  var D = load(), done = D.list.filter(function (m) { return m.d; }).length;
  var s = '<div class="sr-mh"><b>🎯 مهمات اليوم</b><span>' + done + '/3</span></div>';
  D.list.forEach(function (m) {
    var d = def(m.id), k = Math.min(100, Math.round(m.p / m.n * 100));
    s += '<div class="sr-mr' + (m.d ? ' ok' : '') + (m.fresh ? ' fresh' : '') + '"><div class="sr-mt"><span>' + (m.d ? '✓ ' : '') + d.t(m.n) + '</span><em>' + (m.d ? 'تمّت' : '+' + d.r) + '</em></div><div class="sr-mb"><i style="width:' + k + '%"></i></div></div>';
    m.fresh = 0;
  });
  return s;
}
function render() {
  var h = html(), els = document.querySelectorAll('.sr-msn');
  for (var i = 0; i < els.length; i++) els[i].innerHTML = h;
}
SR.msn = { endRun: endRun, render: render, state: load, gen: gen };
})(window.SR = window.SR || {});
