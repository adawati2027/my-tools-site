/* Snow Rush WebGL — city houses: one parametric builder + per-style specs (real-city look), HB primitives for landmarks */
(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm; if (!T3 || !M || !M.HB) return;
var HB = M.HB, PI = Math.PI, SNOW = '#f5f9ff', GL = '#ffd98f', DK = '#46546a', T = M.town = { st: {}, lm: {} };
var GBx = new T3.BoxGeometry(1, 1, 1), geoC = {};
function cg(k, mk) { return geoC[k] || (geoC[k] = mk()); }
HB.prototype.cyl = function (gi, x, y0, z, rt, rb, h, seg, c, em) { var g = cg('c' + (rt / rb).toFixed(3) + seg, function () { return new T3.CylinderGeometry(rt / rb, 1, 1, seg, 1); }); this.geo(gi, g, x, y0 + h / 2, z, rb, h, rb, 0, 0, 0, c, em || 0, 1); };
HB.prototype.dome = function (gi, x, y0, z, r, sy, c, em) { var g = cg('dm', function () { return new T3.SphereGeometry(1, 14, 7, 0, PI * 2, 0, PI / 2); }); this.geo(gi, g, x, y0, z, r, r * sy, r, 0, 0, 0, c, em || 0, 1); };
HB.prototype.cone = function (gi, x, y0, z, r, h, seg, c, em, ry) { var g = cg('k' + seg, function () { return new T3.ConeGeometry(1, 1, seg, 1); }); this.geo(gi, g, x, y0 + h / 2, z, r, h, r, 0, ry || 0, 0, c, em || 0, 1); };
HB.prototype.pyr = function (gi, x, y0, z, r, h, c, em) { this.cone(gi, x, y0, z, r * 1.4142, h, 4, c, em, PI / 4); };
HB.prototype.ball = function (gi, x, y, z, r, c, em) { this.geo(gi, cg('sp', function () { return new T3.SphereGeometry(1, 10, 7); }), x, y, z, r, r, r, 0, 0, 0, c, em || 0, 1); };
HB.prototype.rotbox = function (gi, x, y, z, sx, sy, sz, rx, ry, rz, c, em) { this.geo(gi, GBx, x, y, z, sx, sy, sz, rx, ry, rz, c, em || 0, 1); };
/* sloped frustum: rectangle (hw0,hl0) at y0 up to (hw1,hl1) at y1 */
HB.prototype.frus = function (gi, y0, y1, hw0, hl0, hw1, hl1, c, tile, em, x0, z0) {
  x0 = x0 || 0; z0 = z0 || 0; var dy = y1 - y0, self = this;
  [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) {
    var nz = d[1], nx = d[0], hA = nz ? hw0 : hl0, hB = nz ? hw1 : hl1, dA = nz ? hl0 : hw0, dB = nz ? hl1 : hw1;
    var sl = Math.hypot(dy, dA - dB), n = nz ? [0, (dA - dB) / sl, nz * dy / sl] : [nx * dy / sl, (dA - dB) / sl, 0], P;
    if (nz) P = [[-hA * nz, y0, nz * dA], [hA * nz, y0, nz * dA], [hB * nz, y1, nz * dB], [-hB * nz, y1, nz * dB]];
    else P = [[nx * dA, y0, hA * nx], [nx * dA, y0, -hA * nx], [nx * dB, y1, -hB * nx], [nx * dB, y1, hB * nx]];
    P = P.map(function (p) { return [p[0] + x0, p[1], p[2] + z0]; });
    self.quad(gi, P[0], P[1], P[2], P[3], n, c, em || 0, tile || 0.6, 0, 0);
  });
  if (hw1 > 0.001 && hl1 > 0.001) this.quad(gi, [-hw1 + x0, y1, hl1 + z0], [hw1 + x0, y1, hl1 + z0], [hw1 + x0, y1, -hl1 + z0], [-hw1 + x0, y1, -hl1 + z0], [0, 1, 0], c, em || 0, tile || 0.6, 0, 0);
};
var rs;
function rnd() { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; }

/* ---------- facade parts (group 2 = misc/grain) ---------- */
function snowSill(b, x, y, w, dz) { b.lump(x, y, dz + 0.06, w / 2 + 0.05, 0.035, 0.07); }
function glass(b, x, y, w, h, dz, lit) { b.box(2, x, y, dz + 0.008, w, h, 0.02, lit ? GL : DK, lit ? 1 : 0.06, 0.6); }
function frame(b, x, y, w, h, dz, c, p) {
  p = p || 0.05; b.box(2, x, y + h / 2 + p / 2, dz + 0.02, w + p * 2, p, 0.05, c, 0, 0.5); b.box(2, x, y - h / 2 - p / 2, dz + 0.03, w + p * 2 + 0.06, p, 0.09, c, 0, 0.5);
  b.box(2, x - w / 2 - p / 2, y, dz + 0.02, p, h, 0.05, c, 0, 0.5); b.box(2, x + w / 2 + p / 2, y, dz + 0.02, p, h, 0.05, c, 0, 0.5);
}
function win(b, kind, x, y, w, h, dz, o) {
  var lit = rnd() < 0.55, fc = o.wc, p = 0.05;
  if (kind === 'arch') {
    var rh = h - w / 2; glass(b, x, y - w / 4, w, rh, dz, lit); b.geo(2, cg('cy12', function () { return new T3.CylinderGeometry(1, 1, 1, 12, 1); }), x, y - w / 4 + rh / 2, dz + 0.008, w / 2, 0.02, w / 2, PI / 2, 0, 0, lit ? GL : DK, lit ? 1 : 0.06, 1);
    b.box(2, x - w / 2 - p / 2, y - w / 4, dz + 0.02, p, rh, 0.05, fc, 0, 0.5); b.box(2, x + w / 2 + p / 2, y - w / 4, dz + 0.02, p, rh, 0.05, fc, 0, 0.5);
    b.geo(2, cg('cy12', function () { return new T3.CylinderGeometry(1, 1, 1, 12, 1); }), x, y - w / 4 + rh / 2, dz + 0.0, w / 2 + p, 0.02, w / 2 + p, PI / 2, 0, 0, fc, 0, 1);
    b.box(2, x, y - h / 2 - p / 2 + w / 4 - w / 4, dz + 0.03, w + p * 2 + 0.06, p, 0.09, fc, 0, 0.5); b.box(2, x, y - w / 4, dz + 0.03, 0.03, rh, 0.03, fc, 0, 0.5);
    if (o.snow !== false) snowSill(b, x, y - h / 2 - p, w + 0.1, dz);
    return;
  }
  if (kind === 'slit') { glass(b, x, y, w * 0.45, h, dz, lit); frame(b, x, y, w * 0.45, h, dz, fc, 0.04); return; }
  if (kind === 'band') { glass(b, x, y, w, h, dz, lit); b.box(2, x, y + h / 2 + 0.025, dz + 0.02, w + 0.06, 0.05, 0.05, fc, 0, 0.5); b.box(2, x, y - h / 2 - 0.025, dz + 0.03, w + 0.06, 0.05, 0.08, fc, 0, 0.5); for (var i = 1; i < 3; i++) b.box(2, x - w / 2 + w * i / 3, y, dz + 0.02, 0.025, h, 0.03, fc, 0, 0.5); return; }
  glass(b, x, y, w, h, dz, lit); frame(b, x, y, w, h, dz, fc, kind === 'sash' ? 0.06 : 0.05);
  b.box(2, x, y, dz + 0.03, 0.03, h, 0.03, fc, 0, 0.5);
  if (kind === 'sash' || o.mull) b.box(2, x, y + h * 0.1, dz + 0.03, w, 0.03, 0.03, fc, 0, 0.5);
  if (o.sh) { var sw = w * 0.45; b.box(2, x - w / 2 - p - sw / 2, y, dz + 0.035, sw, h + 0.1, 0.035, o.sh, 0, 0.5); b.box(2, x + w / 2 + p + sw / 2, y, dz + 0.035, sw, h + 0.1, 0.035, o.sh, 0, 0.5); }
  if (o.snow !== false) snowSill(b, x, y - h / 2 - p, w + 0.14, dz);
}
function door(b, kind, x, w, h, dz, dc, tc) {
  b.box(2, x, h / 2, dz + 0.02, w, h, 0.05, dc, 0, 0.5);
  b.box(2, x - w / 2 - 0.035, h / 2, dz + 0.035, 0.07, h, 0.07, tc, 0, 0.5); b.box(2, x + w / 2 + 0.035, h / 2, dz + 0.035, 0.07, h, 0.07, tc, 0, 0.5); b.box(2, x, h + 0.04, dz + 0.04, w + 0.2, 0.08, 0.09, tc, 0, 0.5);
  if (kind === 'arch') { b.geo(2, cg('cy12', function () { return new T3.CylinderGeometry(1, 1, 1, 12, 1); }), x, h, dz + 0.02, w / 2, 0.05, w / 2, PI / 2, 0, 0, dc, 0, 1); b.geo(2, cg('cy12', function () { return new T3.CylinderGeometry(1, 1, 1, 12, 1); }), x, h, dz + 0.0, w / 2 + 0.07, 0.04, w / 2 + 0.07, PI / 2, 0, 0, tc, 0, 1); }
  b.box(2, x, h * 0.78, dz + 0.05, w * 0.5, h * 0.13, 0.015, GL, 1, 0.5); b.box(2, x + w * 0.32, h * 0.5, dz + 0.07, 0.04, 0.04, 0.04, '#d9b04a', 0.1, 0.3);
  b.box(2, x, 0.035, dz + 0.16, w + 0.3, 0.07, 0.32, '#8f919c', 0, 0.5, 16); b.lump(x, 0.08, dz + 0.16, w / 2 + 0.12, 0.04, 0.14);
  b.box(2, x + w / 2 + 0.28, h * 0.72, dz + 0.06, 0.07, 0.12, 0.07, '#2c3248', 0, 0.3); b.box(2, x + w / 2 + 0.28, h * 0.72, dz + 0.1, 0.045, 0.09, 0.02, '#ffe0a0', 1.4, 0.3);
}
function balcony(b, x, y, w, dz, c, solid, d) {
  d = d || 0.32; b.box(2, x, y, dz + d / 2, w, 0.05, d, c, 0, 0.5, 16); b.lump(x, y + 0.04, dz + d / 2, w / 2 - 0.04, 0.025, d / 2 - 0.04);
  if (solid) b.box(2, x, y + 0.15, dz + d - 0.02, w, 0.28, 0.035, c, 0, 0.5); else { b.box(2, x, y + 0.3, dz + d - 0.02, w, 0.035, 0.035, c, 0, 0.5); for (var i = 0; i <= 6; i++) b.box(2, x - w / 2 + 0.02 + (w - 0.04) * i / 6, y + 0.16, dz + d - 0.02, 0.025, 0.28, 0.025, c, 0, 0.5); }
  b.box(2, x - w / 2 + 0.02, y + 0.16, dz + d / 2, 0.03, 0.28, d, c, 0, 0.5); b.box(2, x + w / 2 - 0.02, y + 0.16, dz + d / 2, 0.03, 0.28, d, c, 0, 0.5);
}
function awning(b, x, y, w, dz, c1, c2) { var n = 6, i; for (i = 0; i < n; i++) b.rotbox(2, x - w / 2 + (i + 0.5) * w / n, y, dz + 0.17, w / n, 0.03, 0.4, 0.5, 0, 0, i & 1 ? c1 : c2, 0); }
function tank(b, x, y, z) { b.cyl(2, x, y + 0.2, z, 0.17, 0.17, 0.32, 10, '#f2f4f6', 0); b.box(2, x, y + 0.08, z, 0.3, 0.16, 0.3, '#8a8f98', 0, 0.4); b.lump(x, y + 0.54, z, 0.17, 0.04, 0.17); }
function dish(b, x, y, z, ry) { b.rotbox(2, x, y + 0.12, z, 0.2, 0.2, 0.025, -0.7, ry || 0, 0, '#e8eaee', 0); b.box(2, x, y + 0.05, z, 0.03, 0.1, 0.03, '#555', 0, 0.3); }
function ac(b, x, y, dz) { b.box(2, x, y, dz + 0.07, 0.34, 0.22, 0.14, '#dfe3e6', 0, 0.4); b.box(2, x, y, dz + 0.145, 0.24, 0.14, 0.012, '#555c66', 0, 0.3); }
function merlons(b, wx, wz, y, c, n) { var i; for (i = 0; i < n; i++) { var x = -wx + (i + 0.5) * 2 * wx / n; b.box(2, x, y + 0.08, wz - 0.04, 2 * wx / n * 0.55, 0.16, 0.1, c, 0, 0.5); b.box(2, x, y + 0.08, -wz + 0.04, 2 * wx / n * 0.55, 0.16, 0.1, c, 0, 0.5); } }
T.P = { win: win, door: door, balcony: balcony, awning: awning, tank: tank, dish: dish, ac: ac, merlons: merlons, glass: glass, frame: frame, rnd: rnd, setSeed: function (s) { rs = s >>> 0; } };
})(window.SR = window.SR || {});
