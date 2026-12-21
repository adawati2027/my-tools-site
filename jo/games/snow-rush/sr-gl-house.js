/* Snow Rush WebGL — realistic alpine houses: textured walls, pitched shingle roofs under thick snow, glowing framed windows */
(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm, X = SR.gltex; if (!T3 || !M || !X) return;
var PI = Math.PI, colC = {}, tmpM = new T3.Matrix4(), tmpV = new T3.Vector3(), tmpQ = new T3.Quaternion(), tmpE = new T3.Euler(), tmpS = new T3.Vector3();
function col(h) { return colC[h] || (colC[h] = new T3.Color(h)); }
function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function sm(t) { return t * t * (3 - 2 * t); }
var SNOW = '#f5f9ff', GLASS = '#ffd98f', GLASS2 = '#f1a955';

function HB(seed) { this.G = [0, 1, 2].map(function () { return { p: [], n: [], u: [], c: [], e: [] }; }); this.t = { c: 1, s: 0, x: 0, z: 0 }; this.rs = (seed * 7919 + 13) >>> 0; this.info = {}; }
HB.prototype.rnd = function () { this.rs = (this.rs * 1664525 + 1013904223) >>> 0; return this.rs / 4294967296; };
HB.prototype.V = function (gi, x, y, z, nx, ny, nz, u, v, c, em) {
  var t = this.t, g = this.G[gi] || (this.G[gi] = { p: [], n: [], u: [], c: [], e: [] });
  g.p.push(t.c * x + t.s * z + t.x, y, -t.s * x + t.c * z + t.z); g.n.push(t.c * nx + t.s * nz, ny, -t.s * nx + t.c * nz); g.u.push(u, v); g.c.push(c.r, c.g, c.b); g.e.push(em);
};
HB.prototype.quad = function (gi, P0, P1, P2, P3, n, ch, em, tile, uo, vo) {
  var c = col(ch), e1 = [P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]], e2 = [P3[0] - P0[0], P3[1] - P0[1], P3[2] - P0[2]];
  var l1 = Math.hypot(e1[0], e1[1], e1[2]) || 1, l2 = Math.hypot(e2[0], e2[1], e2[2]) || 1; e1 = [e1[0] / l1, e1[1] / l1, e1[2] / l1]; e2 = [e2[0] / l2, e2[1] / l2, e2[2] / l2];
  var self = this, Ps = [P0, P1, P2, P3], I = [0, 1, 2, 0, 2, 3];
  uo = uo || 0; vo = vo || 0;
  for (var i = 0; i < 6; i++) { var P = Ps[I[i]], d = [P[0] - P0[0], P[1] - P0[1], P[2] - P0[2]]; self.V(gi, P[0], P[1], P[2], n[0], n[1], n[2], (d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2]) / tile + uo, (d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2]) / tile + vo, c, em || 0); }
};
HB.prototype.tri = function (gi, A, B, C, n, ch, em, tile, eu, ev, uo, vo) {
  var c = col(ch), Ps = [A, B, C];
  for (var i = 0; i < 3; i++) { var P = Ps[i], d = [P[0] - A[0], P[1] - A[1], P[2] - A[2]]; this.V(gi, P[0], P[1], P[2], n[0], n[1], n[2], (d[0] * eu[0] + d[1] * eu[1] + d[2] * eu[2]) / tile + (uo || 0), (d[0] * ev[0] + d[1] * ev[1] + d[2] * ev[2]) / tile + (vo || 0), c, em || 0); }
};
HB.prototype.box = function (gi, cx, cy, cz, sx, sy, sz, ch, em, tile, skip, uo, vo) {
  var x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2; tile = tile || 0.7; skip = skip || 0; uo = uo || 0; vo = vo || 0;
  if (!(skip & 1)) this.quad(gi, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], ch, em, tile, uo + x0 / tile, vo + y0 / tile);
  if (!(skip & 2)) this.quad(gi, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], ch, em, tile, uo - x1 / tile, vo + y0 / tile);
  if (!(skip & 4)) this.quad(gi, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], ch, em, tile, uo - z1 / tile, vo + y0 / tile);
  if (!(skip & 8)) this.quad(gi, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], ch, em, tile, uo + z0 / tile, vo + y0 / tile);
  if (!(skip & 16)) this.quad(gi, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], ch, em, tile, uo + x0 / tile, vo - z1 / tile);
};
HB.prototype.geo = function (gi, g, cx, cy, cz, sx, sy, sz, rx, ry, rz, ch, em, uvs) {
  g = g.index ? g.toNonIndexed() : g.clone(); tmpE.set(rx || 0, ry || 0, rz || 0, 'YXZ'); tmpQ.setFromEuler(tmpE); tmpV.set(cx, cy, cz); tmpS.set(sx, sy, sz); tmpM.compose(tmpV, tmpQ, tmpS); g.applyMatrix4(tmpM);
  var p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = col(ch);
  for (var i = 0; i < p.count; i++) this.V(gi, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), u ? u.getX(i) * (uvs || 1) : 0, u ? u.getY(i) * (uvs || 1) : 0, c, em || 0);
  g.dispose();
};
var GS = new T3.SphereGeometry(1, 9, 6), GC = new T3.CylinderGeometry(1, 1, 1, 8, 1), GK = new T3.ConeGeometry(1, 1, 5, 1), GB = new T3.BoxGeometry(1, 1, 1);
HB.prototype.lump = function (cx, cy, cz, rx, ry, rz, a) { this.geo(2, GS, cx, cy, cz, rx, ry, rz, 0, a || 0, 0, SNOW, 0, 1.2); };
HB.prototype.face = function (side, fn) { var t = this.t, o = { c: t.c, s: t.s, x: t.x, z: t.z }; this.t = { c: [1, 0, -1, 0][side], s: [0, 1, 0, -1][side], x: 0, z: 0 }; fn.call(this); this.t = o; };

HB.prototype.win = function (x, y, w, h, dz, o) {
  o = o || {}; var tr = o.trim || '#f2ece0', p = 0.06;
  this.box(2, x, y + h * 0.18, dz + 0.006, w, h * 0.64, 0.02, GLASS, 1, 0.6);
  this.box(2, x, y - h * 0.32, dz + 0.006, w, h * 0.36, 0.02, GLASS2, 0.85, 0.6);
  this.box(2, x - w * 0.34, y, dz + 0.02, w * 0.3, h * 0.96, 0.012, '#c4733a', 0.55, 0.6);
  this.box(2, x, y + h / 2 + p / 2, dz + 0.03, w + p * 2, p, 0.07, tr, 0, 0.5); this.box(2, x, y - h / 2 - p / 2, dz + 0.03, w + p * 2, p, 0.07, tr, 0, 0.5);
  this.box(2, x - w / 2 - p / 2, y, dz + 0.03, p, h, 0.07, tr, 0, 0.5); this.box(2, x + w / 2 + p / 2, y, dz + 0.03, p, h, 0.07, tr, 0, 0.5);
  this.box(2, x, y, dz + 0.04, 0.028, h, 0.04, tr, 0, 0.5); this.box(2, x, y + h * 0.05, dz + 0.04, w, 0.028, 0.04, tr, 0, 0.5);
  this.box(2, x, y - h / 2 - p - 0.025, dz + 0.07, w + 0.2, 0.05, 0.13, tr, 0, 0.5);
  this.geo(2, GS, x, y - h / 2 - p + 0.012, dz + 0.07, (w + 0.16) / 2, 0.045, 0.075, 0, 0, 0, SNOW, 0, 1.2);
  if (o.shut) { var sw = w * 0.42; this.box(2, x - w / 2 - p - sw / 2 - 0.005, y, dz + 0.035, sw, h + p * 2, 0.04, o.shut, 0, 0.5); this.box(2, x + w / 2 + p + sw / 2 + 0.005, y, dz + 0.035, sw, h + p * 2, 0.04, o.shut, 0, 0.5);
    for (var i = -1; i <= 1; i += 2) for (var j = 0; j < 4; j++) this.box(2, x + i * (w / 2 + p + sw / 2 + 0.005), y - h / 2 + (j + 0.5) * h / 4 + 0.03, dz + 0.058, sw * 0.8, 0.018, 0.012, '#1e2a26', 0, 0.5); }
  if (o.arch) this.box(2, x, y + h / 2 + p + 0.05, dz + 0.04, w + 0.3, 0.1, 0.08, o.arch, 0, 0.6);
};
HB.prototype.door = function (x, w, h, dz, o) {
  o = o || {}; var tr = o.trim || '#f2ece0', dc = o.door || '#5e3a1e', p = 0.07;
  this.box(2, x, h / 2, dz + 0.025, w, h, 0.05, dc, 0, 0.5);
  for (var i = 0; i < 2; i++) { this.box(2, x, h * (0.2 + i * 0.4) + 0.02, dz + 0.055, w * 0.66, h * 0.3, 0.014, '#46280f', 0, 0.5); }
  this.box(2, x, h * 0.78, dz + 0.058, w * 0.4, h * 0.14, 0.012, GLASS, 1, 0.5);
  this.box(2, x + w * 0.34, h * 0.5, dz + 0.075, 0.04, 0.04, 0.05, '#d9b04a', 0.15, 0.3);
  this.box(2, x - w / 2 - p / 2, h / 2, dz + 0.035, p, h, 0.07, tr, 0, 0.5); this.box(2, x + w / 2 + p / 2, h / 2, dz + 0.035, p, h, 0.07, tr, 0, 0.5);
  this.box(2, x, h + p / 2, dz + 0.04, w + p * 2 + 0.12, p + 0.02, 0.09, o.lintel || tr, 0, 0.5);
  this.geo(2, GS, x, h + p + 0.04, dz + 0.04, (w + 0.2) / 2, 0.05, 0.07, 0, 0, 0, SNOW, 0, 1.2);
  this.box(2, x, 0.035, dz + 0.2, w + 0.34, 0.07, 0.4, '#8f919c', 0, 0.5, 16); this.box(2, x, 0.1, dz + 0.17, w + 0.1, 0.07, 0.3, '#a0a2ad', 0, 0.5);
  this.geo(2, GS, x + 0.04, 0.14, dz + 0.2, (w + 0.14) / 2, 0.05, 0.14, 0, 0, 0, SNOW, 0, 1.2);
  var lx = x + w / 2 + 0.3; this.box(2, lx, h * 0.72, dz + 0.06, 0.08, 0.14, 0.08, '#2c3248', 0, 0.3); this.box(2, lx, h * 0.72, dz + 0.1, 0.05, 0.1, 0.02, '#ffe0a0', 1.5, 0.3);
};
/* plinth + base snow */
HB.prototype.base = function (wx, wz, stone) { if (stone !== false) this.box(2, 0, 0.04, 0, wx * 2 + 0.1, 0.34, wz * 2 + 0.1, '#8b8d95', 0, 0.45, 16); };
HB.prototype.piles = function (wx, wz, n) {
  for (var i = 0; i < n; i++) { var a = this.rnd() * 6.283, s = this.rnd(), px = Math.cos(a) * (wx + 0.15 + s * 0.2), pz = Math.sin(a) * (wz + 0.15 + s * 0.2); if (pz > wz * 0.55 && Math.abs(px) < 0.5) continue; this.lump(px, 0.05, pz, 0.28 + this.rnd() * 0.3, 0.17 + this.rnd() * 0.12, 0.26 + this.rnd() * 0.3, this.rnd() * 3); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { this.lump(q[0] * (wx + 0.06), 0.1, q[1] * (wz + 0.06), 0.34, 0.22, 0.3, q[0]); }, this);
};
HB.prototype.chimney = function (x, z, sx, sz, y0, y1, c, tile) {
  this.box(2, x, (y0 + y1) / 2, z, sx, y1 - y0, sz, c, 0, tile || 0.5, 16); this.box(2, x, y1 + 0.03, z, sx + 0.1, 0.07, sz + 0.1, '#6e6f78', 0, 0.5);
  this.box(2, x, y1 + 0.075, z, sx - 0.06, 0.03, sz - 0.06, '#1c1a1a', 0, 0.3); this.geo(2, GS, x, y1 + 0.1, z, sx / 2 + 0.07, 0.06, sz / 2 + 0.07, 0, 0, 0, SNOW, 0, 1.2);
  this.info.chim = this.t.x === 0 && this.t.z === 0 ? [x, y1 + 0.12, z] : this.info.chim;
};

/* roof in abstract (a = across ridge, b = along ridge) coordinates */
HB.prototype.roof = function (ridgeX, hw, hl, y0, rise, th, tint, snowAmp) {
  var R = ridgeX ? function (a, y, b) { return [b, y, a]; } : function (a, y, b) { return [a, y, b]; }, self = this, s, len = Math.hypot(hw, rise), tile = 0.6;
  for (s = -1; s <= 1; s += 2) {
    var N = ridgeX ? [0, hw / len, s * rise / len] : [s * rise / len, hw / len, 0];
    var A0 = R(s * hw, y0, -hl), A1 = R(s * hw, y0, hl), R0 = R(0, y0 + rise, -hl), R1 = R(0, y0 + rise, hl);
    this.quad(1, A0, A1, R1, R0, N, tint, 0, tile, s * 0.37, 0);
    this.quad(1, R(s * hw, y0 - th, -hl), R(s * hw, y0 - th, hl), A1, A0, ridgeX ? [0, 0, s] : [s, 0, 0], tint, 0, tile);
    var e = ridgeX ? [-1, 0, 0] : [0, 0, -1];
    this.quad(1, R(s * hw, y0 - th, -hl), A0, R0, R(0, y0 + rise - th, -hl), e, tint, 0, tile);
    e = ridgeX ? [1, 0, 0] : [0, 0, 1];
    this.quad(1, A1, R(s * hw, y0 - th, hl), R(0, y0 + rise - th, hl), R1, e, tint, 0, tile);
    this.snowSlope(R, s, hw, hl, y0, rise, len, snowAmp);
    var ni = Math.round(hl * 2 / 0.2);
    for (var i = 0; i < ni; i++) { if (this.rnd() < 0.3) continue; var b = -hl + 0.1 + (i + 0.5) * (hl * 2 - 0.2) / ni, L = 0.05 + this.rnd() * 0.15, p = R(s * (hw + 0.02), y0 - 0.02 - L / 2, b); this.geo(2, GK, p[0], p[1], p[2], 0.022 + this.rnd() * 0.012, L / 2, 0.022, PI, 0, 0, '#e3f3ff', 0.15, 1); }
  }
  var rp = R(0, y0 + rise + 0.01, 0), rl = hl - 0.02;
  this.geo(2, GS, rp[0], rp[1], rp[2], ridgeX ? rl : 0.14, 0.05 + snowAmp * 0.1, ridgeX ? 0.14 : rl, 0, 0, 0, SNOW, 0, 1.2);
};
HB.prototype.snowSlope = function (R, s, hw, hl, y0, rise, len, amp) {
  var S = [-0.06, 0, 0.05, 0.18, 0.4, 0.62, 0.82, 0.96, 1.0], H = [-0.03, 0.055, 0.095, 0.115, 0.12, 0.12, 0.115, 0.105, 0.08];
  var nt = Math.max(7, Math.round(hl * 2 / 0.2)), ns = S.length, nx = [s * rise / len, hw / len], g = [], i, j, seed = this.rs % 997;
  for (i = 0; i < ns; i++) { g[i] = []; for (j = 0; j <= nt; j++) {
    var tt = j / nt, ed = Math.min(tt, 1 - tt) * hl * 2 / 0.14, te = 0.18 + 0.82 * sm(Math.min(1, ed)), nz = 0.82 + 0.4 * hash(i * 13.7 + j * 7.3 + seed + s), h = Math.max(-0.03, H[i] * amp * te * nz);
    var a = s * hw * (1 - S[i]) + nx[0] * h, y = y0 + rise * S[i] + nx[1] * h, b = -hl + hl * 2 * tt; g[i][j] = [a, y, b]; } }
  var c = col(SNOW), nrm = function (i, j) {
    var i0 = Math.max(0, i - 1), i1 = Math.min(ns - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(nt, j + 1), ds = [g[i1][j][0] - g[i0][j][0], g[i1][j][1] - g[i0][j][1], g[i1][j][2] - g[i0][j][2]], dt = [g[i][j1][0] - g[i][j0][0], g[i][j1][1] - g[i][j0][1], g[i][j1][2] - g[i][j0][2]];
    var n = [ds[1] * dt[2] - ds[2] * dt[1], ds[2] * dt[0] - ds[0] * dt[2], ds[0] * dt[1] - ds[1] * dt[0]]; if (n[1] < 0) n = [-n[0], -n[1], -n[2]]; var l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
  var vtx = function (self, i, j) { var p = g[i][j], q = R(p[0], p[1], p[2]), n = nrm(i, j), nn = R(n[0], n[1], n[2]); self.V(2, q[0], q[1], q[2], nn[0], nn[1], nn[2], p[2] / 0.7, S[i] * len / 0.7, c, 0); };
  for (i = 0; i < ns - 1; i++) for (j = 0; j < nt; j++) { vtx(this, i, j); vtx(this, i + 1, j); vtx(this, i + 1, j + 1); vtx(this, i, j); vtx(this, i + 1, j + 1); vtx(this, i, j + 1); }
};
HB.prototype.gable = function (ridgeX, W, along, H, rise, wallTile) {
  var ends = ridgeX ? [[1, 0, 0], [-1, 0, 0]] : [[0, 0, 1], [0, 0, -1]], k;
  for (k = 0; k < 2; k++) {
    var n = ends[k], A, B, C, eu;
    if (ridgeX) { var x = n[0] * along; A = [x, H, -W]; B = [x, H, W]; C = [x, H + rise, 0]; eu = [0, 0, k ? -1 : 1]; } else { var z = n[2] * along; A = [-W, H, z]; B = [W, H, z]; C = [0, H + rise, z]; eu = [k ? -1 : 1, 0, 0]; }
    this.tri(0, A, B, C, n, '#ffffff', 0, wallTile, eu, [0, 1, 0], 0.13 * k, H / wallTile);
  }
};
HB.prototype.build = function () {
  var list = [], self = this;
  this.G.forEach(function (g) {
    var bg = new T3.BufferGeometry(); bg.setAttribute('position', new T3.Float32BufferAttribute(g.p, 3)); bg.setAttribute('normal', new T3.Float32BufferAttribute(g.n, 3)); bg.setAttribute('uv', new T3.Float32BufferAttribute(g.u, 2));
    bg.setAttribute('color', new T3.Float32BufferAttribute(g.c, 3)); bg.setAttribute('aEm', new T3.Float32BufferAttribute(g.e, 1)); list.push(bg);
  });
  var m = T3.mergeGeometries(list, true); list.forEach(function (x) { x.dispose(); }); m.userData.info = this.info; return m;
};
M.HB = HB; M.houseCols = { SNOW: SNOW, GLASS: GLASS };

var DES = [
  { wx: 1.1, wz: 1.0, H: 1.25, rx: false, p: 0.7, ov: 0.3, ovl: 0.35, tex: 'planks', tile: 1.4, roof: '#d09a78', snow: 1 },
  { wx: 1.25, wz: 1.0, H: 1.05, rx: true, p: 0.55, ov: 0.2, ovl: 0.22, tex: 'stone', tile: 1.3, roof: '#ff9a72', snow: 1 },
  { wx: 1.3, wz: 1.0, H: 1.2, rx: true, p: 0.55, ov: 0.22, ovl: 0.25, tex: 'plaster', tile: 1.6, roof: '#9aaac4', snow: 1 },
  { wx: 1.3, wz: 1.05, H: 1.1, rx: true, p: 0.45, ov: 0.3, ovl: 0.3, tex: 'logs', tile: 1.25, roof: '#c8a07c', snow: 1 },
  { wx: 1.05, wz: 1.0, H: 1.2, rx: false, p: 0.72, ov: 0.22, ovl: 0.25, tex: 'clap', tile: 1.2, roof: '#9ab4d8', snow: 1 }
];
M.houseDes = DES;
function woodpile(b, x, z, ry) {
  var bt = b.t; b.t = { c: Math.cos(ry), s: Math.sin(ry), x: x, z: z };
  [[-0.2, 0.08], [0, 0.08], [0.2, 0.08], [-0.1, 0.22], [0.1, 0.22], [0, 0.36]].forEach(function (q, i) {
    b.geo(2, GC, q[0], q[1], 0, 0.085, 0.3, 0.085, PI / 2, 0, 0, i % 2 ? '#8a5e36' : '#74502c', 0, 1); b.geo(2, GC, q[0], q[1], 0.3, 0.07, 0.01, 0.07, PI / 2, 0, 0, '#d2a56c', 0, 1);
  });
  b.lump(0, 0.46, 0, 0.36, 0.08, 0.3); b.t = bt;
}
function lampPost(b, x, z) { b.box(2, x, 0.5, z, 0.06, 1.0, 0.06, '#2c3248', 0, 0.3); b.box(2, x, 1.05, z, 0.14, 0.18, 0.14, '#ffe0a0', 1.6, 0.3); b.box(2, x, 1.17, z, 0.2, 0.05, 0.2, '#2c3248', 0, 0.3); b.lump(x, 1.21, z, 0.12, 0.05, 0.12); }
function common(b, d) {
  var W = d.rx ? d.wz : d.wx, L = d.rx ? d.wx : d.wz, hw = W + d.ov, hl = L + d.ovl, y0 = d.H - d.p * d.ov;
  b.box(0, 0, d.H / 2, 0, d.wx * 2, d.H, d.wz * 2, '#ffffff', 0, d.tile, 16, 0.07, 0);
  b.gable(d.rx, W, L, d.H, d.p * W - 0.06, d.tile);
  b.roof(d.rx, hw, hl, y0, d.p * hw, 0.07, d.roof, d.snow);
}
var BUILD = [
  function (b, d) {
    b.base(d.wx, d.wz); common(b, d); var tr = '#e8dcc6', sh = '#6e4526';
    b.face(0, function () {
      this.door(-0.3, 0.44, 0.88, d.wz, { trim: tr, door: '#5a3a20' }); this.win(0.42, 0.7, 0.42, 0.42, d.wz, { trim: tr, shut: sh });
      var by = d.H, rz = d.wz + 0.32; this.win(0, by + 0.32, 0.3, 0.42, d.wz, { trim: tr, shut: sh });
      this.box(2, 0, by - 0.02, d.wz + 0.17, 1.3, 0.07, 0.34, '#7a4e2c', 0, 0.4, 16); this.box(2, 0, by - 0.12, d.wz + 0.17, 1.2, 0.12, 0.3, '#5e3c20', 0, 0.4);
      this.box(2, -0.62, by / 2, d.wz + 0.26, 0.08, by, 0.08, '#6a4426', 0, 0.4); this.box(2, 0.62, by / 2, d.wz + 0.26, 0.08, by, 0.08, '#6a4426', 0, 0.4);
      this.box(2, 0, by + 0.22, rz, 1.3, 0.04, 0.04, '#8a5a30', 0, 0.4); this.box(2, 0, by + 0.1, rz, 1.3, 0.025, 0.03, '#8a5a30', 0, 0.4);
      for (var i = -3; i <= 3; i++) this.box(2, i * 0.2, by + 0.11, rz, 0.04, 0.2, 0.04, '#8a5a30', 0, 0.4);
      this.box(2, -0.65, by + 0.11, d.wz + 0.17, 0.04, 0.2, 0.32, '#8a5a30', 0, 0.4); this.box(2, 0.65, by + 0.11, d.wz + 0.17, 0.04, 0.2, 0.32, '#8a5a30', 0, 0.4);
      this.lump(0.3, by + 0.03, d.wz + 0.2, 0.3, 0.05, 0.14);
    });
    b.face(1, function () { this.win(-0.35, 0.7, 0.4, 0.42, d.wx, { trim: tr, shut: sh }); this.win(0.4, 0.7, 0.4, 0.42, d.wx, { trim: tr, shut: sh }); });
    b.face(3, function () { this.win(0.1, 0.7, 0.4, 0.42, d.wx, { trim: tr, shut: sh }); });
    b.face(2, function () { this.win(0, 0.7, 0.4, 0.42, d.wz, { trim: tr }); });
    b.chimney(0.55, -0.35, 0.28, 0.28, 1.3, 2.0, '#857b70', 0.45);
    woodpile(b, -d.wx - 0.4, 0.15, PI / 2); b.piles(d.wx, d.wz, 9);
  },
  function (b, d) {
    b.base(d.wx, d.wz, false); common(b, d); var tr = '#cfc9bc', sh = '#3d6b5c';
    b.face(0, function () { this.door(0.35, 0.44, 0.84, d.wz, { trim: tr, door: '#3d5a52', lintel: '#aaa598' }); this.win(-0.55, 0.62, 0.44, 0.44, d.wz, { trim: tr, shut: sh, arch: '#a9a396' }); this.win(1.0, 0.62, 0.36, 0.44, d.wz, { trim: tr, shut: sh, arch: '#a9a396' }); });
    b.face(3, function () { this.win(0, 0.62, 0.44, 0.44, d.wx, { trim: tr, shut: sh }); });
    b.face(2, function () { this.win(0.1, 0.62, 0.44, 0.44, d.wz, { trim: tr }); });
    var cx = d.wx + 0.3, ch = d.H + d.p * d.wz + 0.55;
    b.box(0, cx, ch / 2, 0, 0.44, ch, 0.62, '#ffffff', 0, 1.3, 16, 0.2, 0.1); b.box(2, cx, ch + 0.03, 0, 0.54, 0.07, 0.72, '#6e6f78', 0, 0.5); b.lump(cx, ch + 0.09, 0, 0.3, 0.06, 0.38);
    b.info.chim = [cx, ch + 0.12, 0];
    lampPost(b, -d.wx - 0.15, d.wz + 0.55); b.piles(d.wx, d.wz, 9);
  },
  function (b, d) {
    b.base(d.wx, d.wz); common(b, d); var T = '#3a2515';
    b.face(0, function () {
      this.door(0.82, 0.42, 0.84, d.wz, { trim: T, door: '#4d2f18' });
      this.win(-0.85, 0.38, 0.4, 0.34, d.wz, { trim: T }); this.win(-0.12, 0.38, 0.4, 0.34, d.wz, { trim: T });
      this.win(-0.85, 0.92, 0.36, 0.3, d.wz, { trim: T }); this.win(0.1, 0.92, 0.36, 0.3, d.wz, { trim: T }); this.win(0.82, 0.92, 0.36, 0.3, d.wz, { trim: T });
      var z = d.wz + 0.02, tx = [-d.wx + 0.04, -0.5, 0.35, d.wx - 0.04], i;
      for (i = 0; i < tx.length; i++) this.box(2, tx[i], d.H / 2 + 0.04, z, 0.09, d.H - 0.06, 0.05, T, 0, 0.5);
      this.box(2, 0, d.H - 0.03, z, d.wx * 2, 0.09, 0.05, T, 0, 0.5); this.box(2, 0, 0.62, z, d.wx * 2, 0.07, 0.05, T, 0, 0.5); this.box(2, 0, 0.17, z, d.wx * 2, 0.07, 0.05, T, 0, 0.5);
      this.geo(2, GB, 0.6, 0.38, z, 0.5, 0.06, 0.04, 0, 0, -0.72, T, 0, 1);
    });
    b.face(3, function () { this.win(0, 0.5, 0.42, 0.4, d.wx, { trim: T }); });
    b.face(1, function () { this.win(-0.3, 0.5, 0.42, 0.4, d.wx, { trim: T }); this.win(0.4, 0.5, 0.42, 0.4, d.wx, { trim: T }); });
    b.face(2, function () { this.win(0.1, 0.5, 0.42, 0.4, d.wz, { trim: T }); });
    b.chimney(0.5, -0.15, 0.3, 0.3, 1.5, d.H + d.p * (d.wz - 0.15) + 0.5, '#9b4a38', 0.4);
    lampPost(b, 0.15, d.wz + 0.62); b.piles(d.wx, d.wz, 9);
  },
  function (b, d) {
    b.base(d.wx, d.wz, false); common(b, d); var lc = '#8a5e36', le = '#d2a56c', i, j, tr = '#d8c8a8';
    for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) {
      var sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1, y = 0.13 + j * 0.25;
      if (j % 2 === (i & 1)) { b.geo(2, GC, sx * d.wx, y, sz * d.wz, 0.115, 0.3, 0.115, 0, 0, PI / 2, lc, 0, 1); b.geo(2, GC, sx * (d.wx + 0.3), y, sz * d.wz, 0.095, 0.01, 0.095, 0, 0, PI / 2, le, 0, 1); }
      else { b.geo(2, GC, sx * d.wx, y, sz * d.wz, 0.115, 0.3, 0.115, PI / 2, 0, 0, lc, 0, 1); b.geo(2, GC, sx * d.wx, y, sz * (d.wz + 0.3), 0.095, 0.01, 0.095, PI / 2, 0, 0, le, 0, 1); }
    }
    b.face(0, function () {
      this.door(0, 0.46, 0.88, d.wz, { trim: tr, door: '#4d2f18' }); this.win(-0.78, 0.62, 0.4, 0.42, d.wz, { trim: tr }); this.win(0.78, 0.62, 0.4, 0.42, d.wz, { trim: tr });
      var pz = d.wz + 0.55; this.box(2, 0, 0.07, pz, 1.9, 0.07, 0.9, '#6b4a2c', 0, 0.4, 16);
      this.box(2, -0.88, 0.5, pz + 0.38, 0.09, 0.95, 0.09, '#7a5232', 0, 0.4); this.box(2, 0.88, 0.5, pz + 0.38, 0.09, 0.95, 0.09, '#7a5232', 0, 0.4);
      this.geo(2, GB, 0, 1.0, pz + 0.05, 2.1, 0.07, 1.1, -0.1, 0, 0, '#9a7a58', 0, 0.8); this.lump(0, 1.07, pz + 0.05, 1.0, 0.09, 0.56);
      this.box(2, 0, 0.04, pz + 0.55, 0.9, 0.08, 0.2, '#8f919c', 0, 0.5, 16); this.lump(0, 0.1, pz + 0.55, 0.5, 0.05, 0.12);
    });
    b.face(1, function () { this.win(0, 0.62, 0.4, 0.42, d.wx, { trim: tr }); }); b.face(3, function () { this.win(0.25, 0.62, 0.4, 0.42, d.wx, { trim: tr }); });
    b.chimney(-0.7, -0.15, 0.32, 0.32, 1.3, d.H + d.p * (d.wz - 0.15) + 0.5, '#8a8580', 0.4);
    woodpile(b, d.wx + 0.45, -0.2, PI / 2); b.piles(d.wx, d.wz, 9);
  },
  function (b, d) {
    b.base(d.wx, d.wz); common(b, d); var tr = '#f6f6f0';
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { b.box(2, q[0] * d.wx, d.H / 2, q[1] * d.wz, 0.08, d.H, 0.08, tr, 0, 0.5); });
    b.face(0, function () { this.door(-0.38, 0.44, 0.88, d.wz, { trim: tr, door: '#9e3b32' }); this.win(0.4, 0.66, 0.42, 0.46, d.wz, { trim: tr, shut: '#3e6a8f' }); this.win(0, d.H + 0.3, 0.28, 0.3, d.wz, { trim: tr, arch: tr }); });
    b.face(1, function () { this.win(-0.3, 0.66, 0.42, 0.46, d.wx, { trim: tr, shut: '#3e6a8f' }); this.win(0.45, 0.66, 0.42, 0.46, d.wx, { trim: tr, shut: '#3e6a8f' }); });
    b.face(3, function () { this.win(0.1, 0.66, 0.42, 0.46, d.wx, { trim: tr, shut: '#3e6a8f' }); });
    b.chimney(0.38, -0.3, 0.3, 0.3, 1.5, d.H + d.p * (d.wx - 0.38) + 0.45, '#9b4a38', 0.4);
    b.box(2, 0.85, 0.45, d.wz + 0.7, 0.05, 0.9, 0.05, '#5a3a24', 0, 0.3); b.box(2, 0.85, 0.95, d.wz + 0.7, 0.2, 0.14, 0.32, '#2e4e7a', 0, 0.3); b.lump(0.85, 1.04, d.wz + 0.7, 0.13, 0.04, 0.2);
    b.piles(d.wx, d.wz, 9);
  }
];
var CACHE = {}, INFO = {};
M.house = function (k) {
  k = ((k % 5) + 5) % 5; if (CACHE[k]) return CACHE[k].clone();
  var b = new HB(k + 1); BUILD[k](b, DES[k]); var g = b.build(); CACHE[k] = g; INFO[k] = g.userData.info; return g.clone();
};
M.houseInfo = function (k) { M.house(k); return INFO[((k % 5) + 5) % 5]; };
})(window.SR = window.SR || {});
