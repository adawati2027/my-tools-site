/* Snow Rush WebGL — parametric city-house generator: T.style(key, variant) -> geometry + placement info */
(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm; if (!T3 || !M || !M.town || !M.town.styles) return;
var T = M.town, P = T.P, HB = M.HB, SNOW = '#f5f9ff', PI = Math.PI, S = T.styles, D = T.defaults, cache = {};

function snowRoof(b, y0, rise, hw0, hl0, hw1, hl1) {
  var e = 0.07, run = Math.max(0.2, Math.min(hw0 - hw1 || 9, hl0 - hl1 || 9)), s = rise / run;
  b.frus(2, y0 + e * s + 0.05, y0 + rise + 0.05, Math.max(hw0 - e, hw1), Math.max(hl0 - e, hl1), hw1, hl1, SNOW, 1, 0);
}
function roofOf(b, sp, H, ctx) {
  var wx = sp.wx, wz = sp.wz, ov = sp.ov, r = sp.roof, i;
  if (r === 'flat') {
    var pc = sp.par, ph = 0.18;
    b.box(2, 0, H + ph / 2, wz - 0.03, wx * 2 + 0.08, ph, 0.07, pc, 0, 0.5); b.box(2, 0, H + ph / 2, -wz + 0.03, wx * 2 + 0.08, ph, 0.07, pc, 0, 0.5);
    b.box(2, wx - 0.03, H + ph / 2, 0, 0.07, ph, wz * 2, pc, 0, 0.5); b.box(2, -wx + 0.03, H + ph / 2, 0, 0.07, ph, wz * 2, pc, 0, 0.5);
    b.box(2, 0, H + 0.03, 0, wx * 2, 0.06, wz * 2, '#8a8d94', 0, 0.5);
    b.box(2, 0, H + 0.13, 0, wx * 2 - 0.1, 0.14, wz * 2 - 0.1, SNOW, 0, 1, 0); b.lump(0, H + 0.2, 0, wx - 0.1, 0.07, wz - 0.1);
    b.box(2, 0, H + 0.2, wz - 0.03, wx * 2 + 0.12, 0.05, 0.12, SNOW, 0, 1);
    ctx.top = H + 0.2; return;
  }
  var tile = 0.9, rise, hw, hl;
  if (r === 'gable') {
    var rz = sp.ridge === 'z';
    hw = (rz ? wx : wz) + ov; hl = (rz ? wz : wx) + sp.ov * 1.2; rise = sp.pitch * hw; var W = rz ? wx : wz, A = rz ? wz : wx;
    b.gable(!rz, W, A, H, sp.pitch * W - 0.04, sp.tile);
    b.roof(!rz, hw, hl, H - sp.pitch * ov, rise, 0.07, sp.rc, 1); ctx.top = H + rise; return;
  }
  if (r === 'hip') {
    var hw0 = wx + ov, hl0 = wz + ov; rise = sp.pitch * hl0; var hw1 = Math.max(0, hw0 - hl0);
    b.frus(1, H - 0.02, H + rise, hw0, hl0, hw1, 0, sp.rc, tile, 0); snowRoof(b, H - 0.02, rise, hw0, hl0, hw1, 0); b.lump(0, H + rise + 0.06, 0, Math.max(0.2, hw1), 0.06, 0.15); ctx.top = H + rise; return;
  }
  if (r === 'mansard') {
    var h0 = wx + 0.1, l0 = wz + 0.1, r1 = 0.55, h1 = h0 - 0.32, l1 = l0 - 0.32;
    b.box(2, 0, H + 0.04, 0, wx * 2 + 0.16, 0.08, wz * 2 + 0.16, '#e8e0cc', 0, 0.5);
    b.frus(1, H + 0.06, H + 0.06 + r1, h0, l0, h1, l1, sp.rc, tile, 0); b.frus(1, H + 0.06 + r1, H + 0.06 + r1 + 0.16, h1, l1, h1 - 0.5, l1 - 0.5, sp.rc, tile, 0);
    b.box(2, 0, H + 0.06 + r1 + 0.2, 0, (h1 - 0.5) * 2, 0.1, (l1 - 0.5) * 2, SNOW, 0, 1); b.lump(0, H + 0.06 + r1 + 0.27, 0, h1 - 0.5, 0.06, l1 - 0.5);
    b.frus(2, H + 0.16, H + 0.06 + r1 + 0.02, h0 - 0.06, l0 - 0.06, h1 - 0.02, l1 - 0.02, SNOW, 1, 0);
    ctx.top = H + r1 + 0.3; ctx.mans = { h1: h1, l1: l1, y: H + 0.06 }; return;
  }
  if (r === 'tier' || r === 'china') {
    var n = r === 'tier' ? 2 : 1, y = H, hwb = wx + ov, hlb = wz + ov;
    for (i = 0; i < n; i++) {
      var rs2 = 0.42 * sp.pitch * 2.2 * (i ? 0.85 : 1), hw1b = Math.max(0, hwb - hlb), top = y + rs2;
      b.frus(1, y - 0.02, top, hwb, hlb, hw1b, 0, sp.rc, tile, 0); snowRoof(b, y - 0.02, rs2, hwb, hlb, hw1b, 0);
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (q) { b.rotbox(1, q[0] * (hwb - 0.04), y + 0.02, q[1] * (hlb - 0.04), 0.14, 0.05, 0.14, 0, 0, 0, sp.rc, 0); });
      b.box(2, 0, top + 0.03, 0, hw1b * 2 + 0.1, 0.07, 0.12, '#3a3a3a', 0, 0.5);
      if (i < n - 1) { var wh2 = 0.36; b.box(0, 0, top + wh2 / 2, 0, (hwb - 0.45) * 2, wh2, (hlb - 0.45) * 2, '#ffffff', 0, sp.tile, 16); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { b.box(2, q[0] * (hwb - 0.44), top + wh2 / 2, q[1] * (hlb - 0.44), q[0] ? 0.03 : 0.5, 0.2, q[1] ? 0.03 : 0.5, GL(), 1, 0.5); }); y = top + wh2; hwb -= 0.45; hlb -= 0.45; }
      else { b.cone(2, 0, top + 0.05, 0, 0.05, 0.3, 6, '#c9a24a', 0.1); ctx.top = top + 0.3; }
    }
    return;
  }
}
function GL() { return '#ffd98f'; }
function facade(b, sp, H, wx, wz, ctx) {
  var fh = sp.fh, pl = 0.1, nx = sp.nx, ww = Math.min(sp.ww, 2 * wx / nx * 0.62), wh = sp.wh || fh * 0.55, di = Math.floor(nx / 2), f, i, o = { wc: sp.wc, sh: sp.sh, mull: sp.mull };
  b.face(0, function () {
    for (f = 0; f < sp.fl; f++) for (i = 0; i < nx; i++) {
      var x = -wx + (i + 0.5) * 2 * wx / nx, y = pl + f * fh + fh * 0.5 + (f ? 0.02 : 0.06);
      if (f === 0 && i === di) { door(b, sp, x, wz, fh); continue; }
      if (f > 0 && sp.bal && (i === di || (sp.bal > 1 && f % 2))) { P.balcony(b, x, pl + f * fh - 0.02, ww + 0.34, wz, sp.balc, sp.solid); }
      P.win(b, sp.win, x, y + (sp.win === 'arch' ? 0.07 : 0), ww, wh, wz, o);
    }
  });
  var nz = Math.max(1, Math.round(wz * 2 / 0.95)), side = function (sd) { b.face(sd, function () { for (f = 0; f < sp.fl; f++) for (i = 0; i < nz; i++) { var x = -wz + (i + 0.5) * 2 * wz / nz; P.win(b, sp.win === 'band' ? 'rect' : sp.win, x, pl + f * fh + fh * 0.5 + (f ? 0.02 : 0.06), Math.min(ww, 0.4), wh, wx, o); } }); };
  side(1); side(3);
}
function door(b, sp, x, wz, fh) {
  var h = Math.min(0.9, fh * 0.9), w = 0.46; P.door(b, sp.door, x, w, h, wz, sp.dc, sp.tc);
}
var EX = {
  tank: function (b, sp, H, c) { P.tank(b, -sp.wx * 0.5, c.top, -sp.wz * 0.25); P.tank(b, -sp.wx * 0.1, c.top, -sp.wz * 0.3); },
  dish: function (b, sp, H, c) { P.dish(b, sp.wx * 0.65, c.top, sp.wz * 0.2, 0.3); },
  stair: function (b, sp, H, c) { b.box(2, sp.wx * 0.55, c.top + 0.25, -sp.wz * 0.4, 0.55, 0.5, 0.55, sp.par, 0, 0.5, 16); b.box(2, sp.wx * 0.55, c.top + 0.52, -sp.wz * 0.4, 0.6, 0.06, 0.6, SNOW, 0, 1); },
  merlon: function (b, sp, H) { P.merlons(b, sp.wx, sp.wz, H + 0.18, sp.par, 8); },
  dome: function (b, sp, H, c) { var x = sp.wx * 0.3; b.cyl(2, x, c.top - 0.02, 0, 0.42, 0.42, 0.18, 12, sp.par, 0); b.dome(2, x, c.top + 0.16, 0, 0.4, 1.0, '#e3eaf4', 0); b.cyl(2, x, c.top + 0.52, 0, 0.03, 0.05, 0.22, 6, '#c9a24a', 0.15); },
  notch: function (b, sp, H) { var i, n = 6; for (i = 0; i < n; i++) { var x = -sp.wx + (i + 0.5) * 2 * sp.wx / n; b.pyr(2, x, H + 0.15, sp.wz - 0.05, 0.1, 0.26, sp.par, 0); b.pyr(2, x, H + 0.15, -sp.wz + 0.05, 0.1, 0.26, sp.par, 0); } },
  windtower: function (b, sp, H) { var x = sp.wx * 0.6, z = -sp.wz * 0.3; b.box(2, x, H + 0.55, z, 0.5, 0.9, 0.5, sp.par, 0, 0.5); b.box(2, x, H + 1.03, z, 0.58, 0.07, 0.58, '#8a8d94', 0, 0.5); b.lump(x, H + 1.1, z, 0.3, 0.06, 0.3); [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (q) { b.box(2, x + q[0] * 0.255, H + 0.7, z + q[1] * 0.255, q[0] ? 0.02 : 0.32, 0.4, q[1] ? 0.02 : 0.32, '#3a3a40', 0, 0.3); }); },
  clutter: function (b, sp, H, c) { P.tank(b, -sp.wx * 0.5, c.top, -sp.wz * 0.2); P.tank(b, sp.wx * 0.15, c.top, -sp.wz * 0.4); b.box(2, sp.wx * 0.5, c.top + 0.2, 0.1, 0.5, 0.4, 0.5, '#c9b48a', 0, 0.5, 16); b.box(2, sp.wx * 0.5, c.top + 0.42, 0.1, 0.56, 0.06, 0.56, SNOW, 0, 1); b.box(2, -sp.wx * 0.8, c.top + 0.4, 0.3, 0.03, 0.8, 0.03, '#555', 0, 0.3); },
  bay: function (b, sp, H) {
    var y = 0.1 + sp.fh * 1.5, wx = sp.wx, x = -wx * 0.35; b.face(0, function () {
      this.box(2, x, y, sp.wz + 0.18, 0.95, sp.fh * 0.78, 0.36, '#7a5232', 0, 0.4); this.box(2, x, y, sp.wz + 0.37, 0.8, sp.fh * 0.58, 0.02, '#ffd98f', 0.9, 0.5);
      for (var i = -2; i <= 2; i++) this.box(2, x + i * 0.17, y, sp.wz + 0.385, 0.03, sp.fh * 0.6, 0.02, '#4a2f18', 0, 0.3); this.box(2, x, y, sp.wz + 0.385, 0.85, 0.03, 0.02, '#4a2f18', 0, 0.3);
      this.box(2, x, y + sp.fh * 0.4, sp.wz + 0.18, 1.05, 0.05, 0.46, '#5a3d22', 0, 0.4); this.lump(x, y + sp.fh * 0.45, sp.wz + 0.18, 0.5, 0.04, 0.2);
      for (var k = -1; k <= 1; k += 2) this.box(2, x + k * 0.38, y - sp.fh * 0.5, sp.wz + 0.1, 0.05, 0.3, 0.2, '#5a3d22', 0, 0.4);
    });
  },
  awning: function (b, sp) { b.face(0, function () { P.awning(b, sp.wx * 0.55, 0.1 + sp.fh * 0.85, 0.7, sp.wz, '#c8503a', '#f2ece0'); }); },
  chim: function (b, sp, H, c) { var x = sp.wx * 0.55, z = -sp.wz * 0.2, top = c.top + 0.1; b.chimney(x, z, 0.3, 0.3, H - 0.1, top + 0.3, '#9b4a38', 0.4); },
  sign: function (b, sp) { b.face(0, function () { this.box(2, 0.1, 0.1 + sp.fh * 0.88, sp.wz + 0.2, 0.9, 0.2, 0.04, '#c8302a', 0.25, 0.4); this.box(2, 0.1, 0.1 + sp.fh * 0.88, sp.wz + 0.225, 0.78, 0.1, 0.01, '#ffe9a0', 0.9, 0.3); }); },
  ac: function (b, sp) { b.face(0, function () { P.ac(b, sp.wx * 0.8, 0.1 + sp.fh * 1.0, sp.wz); if (sp.fl > 2) P.ac(b, -sp.wx * 0.8, 0.1 + sp.fh * 2.0, sp.wz); }); },
  dormers: function (b, sp, H, c) { var m = c.mans; if (!m) return; var i; for (i = -1; i <= 1; i += 2) { var x = i * sp.wx * 0.5; b.face(0, function () { this.box(2, x, m.y + 0.3, m.l1 + 0.2, 0.42, 0.4, 0.3, '#6a727c', 0, 0.5); this.box(2, x, m.y + 0.3, m.l1 + 0.36, 0.28, 0.28, 0.02, '#ffd98f', 1, 0.5); this.box(2, x, m.y + 0.54, m.l1 + 0.2, 0.5, 0.06, 0.36, '#4a5058', 0, 0.5); this.lump(x, m.y + 0.58, m.l1 + 0.2, 0.26, 0.04, 0.2); }); } },
  woodband: function (b, sp) { var f; b.face(0, function () { for (f = 0; f <= sp.fl; f++) this.box(2, 0, 0.1 + f * sp.fh, sp.wz + 0.01, sp.wx * 2 + 0.06, 0.07, 0.04, '#3b2f26', 0, 0.5); }); },
  redcols: function (b, sp) { b.face(0, function () { var i; for (i = 0; i <= sp.nx; i++) { var x = -sp.wx + i * 2 * sp.wx / sp.nx; this.cyl(2, x, 0, sp.wz + 0.12, 0.06, 0.06, sp.fl * sp.fh + 0.1, 8, '#a02a22', 0); } this.box(2, 0, sp.fl * sp.fh + 0.12, sp.wz + 0.12, sp.wx * 2 + 0.1, 0.1, 0.12, '#3a8a6a', 0, 0.5); }); },
  step: function (b, sp) { b.face(0, function () { var x = 0; this.box(2, x, 0.05, sp.wz + 0.3, 0.8, 0.1, 0.26, '#d8d4cc', 0, 0.5, 16); this.box(2, x, 0.12, sp.wz + 0.24, 0.7, 0.07, 0.14, '#c8c4bc', 0, 0.5); this.lump(x, 0.14, sp.wz + 0.3, 0.38, 0.04, 0.14); }); }
};
var NV = 5;
function hsl(hex, dh, ds, dl) {
  if (typeof hex !== 'string' || hex.charAt(0) !== '#' || hex.length !== 7) return hex;
  var r = parseInt(hex.substr(1, 2), 16) / 255, g = parseInt(hex.substr(3, 2), 16) / 255, b = parseInt(hex.substr(5, 2), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, sa = 0, d = mx - mn;
  if (d > 0) { sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  h = (h + dh + 1) % 1; sa = Math.max(0, Math.min(1, sa + ds)); l = Math.max(0.12, Math.min(0.97, l + dl));
  function f(p, q, t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  var q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, p = 2 * l - q, o = sa === 0 ? [l, l, l] : [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)];
  return '#' + o.map(function (x) { var n = Math.round(x * 255).toString(16); return n.length < 2 ? '0' + n : n; }).join('');
}
var WK = ['wall', 'band', 'par'], RK = ['rc'], AK = ['wc', 'sh', 'tc', 'dc'];
function derive(base, v, n) {
  var o = {}, k, q = ((v / n) | 0), sd = (v * 2654435761 + 12345) >>> 0, r = function () { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (k in base) o[k] = base[k];
  var dh = (r() - 0.5) * 0.07, dl = (r() - 0.5) * 0.12 + (q === 2 ? -0.06 : 0), ds = (r() - 0.5) * 0.1;
  WK.forEach(function (w) { if (o[w]) o[w] = hsl(o[w], dh, ds, dl); });
  RK.forEach(function (w) { if (o[w]) o[w] = hsl(o[w], (r() - 0.5) * 0.08, 0, (r() - 0.5) * 0.14); });
  if (r() < 0.6) AK.forEach(function (w) { if (o[w]) o[w] = hsl(o[w], (r() - 0.5) * 0.25, 0.05, (r() - 0.5) * 0.18); });
  var fl = base.fl || D.fl, df = q === 1 ? 1 : q === 2 ? -1 : r() < 0.5 ? 2 : -1;
  o.fl = Math.max(1, fl + df); if (fl > 6) o.fl = Math.max(4, Math.round(fl * (0.75 + r() * 0.55)));
  o.wx = (base.wx || D.wx) * (0.9 + r() * 0.2); o.nx = Math.max(2, (base.nx || D.nx) + (r() < 0.3 ? 1 : 0));
  if (r() < 0.35) o.bal = base.bal ? 0 : 1;
  var ex = (base.ex || []).slice(); if (ex.length > 1 && r() < 0.5) ex.shift(); o.ex = ex;
  return o;
}
function gen(key, v) {
  var L = S[key].length, base = v < L ? S[key][v] : derive(S[key][v % L], v, L), sp = {}, k; for (k in D) sp[k] = D[k]; for (k in base) sp[k] = base[k];
  P.setSeed(key.length * 131 + v * 17 + 7); var b = new HB(key.length * 3 + v + 1), H = sp.fl * sp.fh + 0.1, wx = sp.wx, wz = sp.wz, ctx = { top: H };
  b.box(2, 0, 0.07, 0, wx * 2 + 0.06, 0.14, wz * 2 + 0.06, sp.pl, 0, 0.45, 16);
  b.box(0, 0, H / 2, 0, wx * 2, H, wz * 2, sp.wall, 0, sp.tile, 16, 0.07, 0);
  if (sp.band) { var i; for (i = 1; i <= sp.fl; i++) b.box(2, 0, 0.1 + i * sp.fh - 0.02, 0, wx * 2 + 0.07, 0.07, wz * 2 + 0.07, sp.band, 0, 0.5, 16); }
  roofOf(b, sp, H, ctx); facade(b, sp, H, wx, wz, ctx);
  sp.ex.forEach(function (e) { if (EX[e]) EX[e](b, sp, H, ctx); });
  [[-1, 1], [1, 1]].forEach(function (q) { b.lump(q[0] * (wx + 0.04), 0.1, wz + 0.04, 0.34, 0.2, 0.3, q[0]); });
  b.lump(0, 0.06, wz + 0.5, wx * 0.5, 0.06, 0.25);
  var g = b.build(), bal = sp.bal ? 0.34 : 0.12, st = sp.ex.indexOf('step') >= 0 ? 0.3 : 0, rd = sp.ex.indexOf('redcols') >= 0 ? 0.14 : 0, bay = sp.ex.indexOf('bay') >= 0 ? 0.4 : 0;
  var tris = g.attributes.position.count / 3;
  return { geo: g, fd: wz + Math.max(bal, st, rd, bay, 0.3), hw: wx, tex: sp.tex, rtex: sp.rtex, chim: b.info.chim || null, H: ctx.top, tris: tris };
}
T.NV = NV;
T.style = function (key, v) { v = ((v | 0) % NV + NV) % NV; var id = key + ':' + v; return cache[id] || (cache[id] = gen(key, v)); };
})(window.SR = window.SR || {});
