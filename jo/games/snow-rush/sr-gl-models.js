(function (SR) {
'use strict';
var T3 = window.THREE; if (!T3) return;
var M = SR.glm = {}, PI = Math.PI;
var tmpM = new T3.Matrix4(), tmpV = new T3.Vector3(), tmpQ = new T3.Quaternion(), tmpE = new T3.Euler(), tmpS = new T3.Vector3(), tmpC = new T3.Color();

var PRIM = {
  box: new T3.BoxGeometry(1, 1, 1), cone4: new T3.ConeGeometry(1, 1, 4, 1), cone6: new T3.ConeGeometry(1, 1, 6, 1), cone8: new T3.ConeGeometry(1, 1, 8, 1),
  cyl6: new T3.CylinderGeometry(1, 1, 1, 6, 1), cyl8: new T3.CylinderGeometry(1, 1, 1, 8, 1), cyl16: new T3.CylinderGeometry(1, 1, 1, 16, 1),
  sph: new T3.SphereGeometry(1, 18, 12), sphL: new T3.SphereGeometry(1, 10, 7), oct: new T3.OctahedronGeometry(1, 0), ico: new T3.IcosahedronGeometry(1, 1)
};
M.PRIM = PRIM;

function B() { this.p = []; }
B.prototype.add = function (geo, o) {
  var g = geo.clone(); g.deleteAttribute('uv'); if (g.index) g = g.toNonIndexed();
  var p = o.p || [0, 0, 0], s = o.s || [1, 1, 1], r = o.r || [0, 0, 0];
  tmpE.set(r[0], r[1], r[2], 'YXZ'); tmpQ.setFromEuler(tmpE); tmpV.set(p[0], p[1], p[2]); tmpS.set(s[0], s[1], s[2]); tmpM.compose(tmpV, tmpQ, tmpS); g.applyMatrix4(tmpM);
  var n = g.attributes.position.count, nrm = g.attributes.normal, col = new T3.Color(o.c || '#ffffff'), sn = o.snow ? new T3.Color(o.snow) : null, ca = new Float32Array(n * 3), ea = new Float32Array(n);
  for (var i = 0; i < n; i++) {
    var c = col, up = nrm.getY(i);
    if (sn && up > (o.st || 0.55)) c = sn;
    var sh = o.shade ? 1 - o.shade * Math.max(0, -nrm.getY(i)) : 1;
    ca[i * 3] = c.r * sh; ca[i * 3 + 1] = c.g * sh; ca[i * 3 + 2] = c.b * sh; ea[i] = o.e || 0;
  }
  g.setAttribute('color', new T3.BufferAttribute(ca, 3)); g.setAttribute('aEm', new T3.BufferAttribute(ea, 1)); this.p.push(g); return this;
};
B.prototype.build = function () { var g = T3.mergeGeometries(this.p, false); this.p.forEach(function (x) { x.dispose(); }); return g; };
M.B = B;
function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

function rockGeom(seed, rx, ry, rz, snow, base, hi) {
  var g = new T3.IcosahedronGeometry(1, 1); g.deleteAttribute('uv');
  var p = g.attributes.position, i, x, y, z, k;
  for (i = 0; i < p.count; i++) {
    x = p.getX(i); y = p.getY(i); z = p.getZ(i); k = 1 + (hash((Math.round(x * 50) * 7 + Math.round(y * 50) * 13 + Math.round(z * 50) * 29) + seed * 17) - 0.5) * 0.46;
    p.setXYZ(i, x * k * rx, Math.max(-0.2, y * k) * ry, z * k * rz);
  }
  g.computeVertexNormals();
  var n = g.attributes.normal, ca = new Float32Array(p.count * 3), ea = new Float32Array(p.count), b = new T3.Color(base), h = new T3.Color(hi), w = new T3.Color(snow), c;
  for (i = 0; i < p.count; i++) {
    var up = n.getY(i), v = (hash(Math.floor(i / 3) + seed * 3) - 0.5) * 0.16;
    c = up > 0.52 ? w : (up > 0.12 ? h : b);
    ca[i * 3] = Math.max(0, c.r + v); ca[i * 3 + 1] = Math.max(0, c.g + v); ca[i * 3 + 2] = Math.max(0, c.b + v * 1.2);
  }
  g.setAttribute('color', new T3.BufferAttribute(ca, 3)); g.setAttribute('aEm', new T3.BufferAttribute(ea, 1));
  return g;
}
M.rockGeom = rockGeom;

M.pine = function () {
  var b = new B(); b.add(PRIM.cyl8, { c: '#5d3b1f', p: [0, 0.25, 0], s: [0.11, 0.5, 0.11] });
  var tiers = [[0.98, 1.05, 0.38], [0.8, 0.98, 1.0], [0.6, 0.9, 1.56], [0.4, 0.8, 2.06]], i;
  for (i = 0; i < tiers.length; i++) {
    var r = tiers[i][0], h = tiers[i][1], y = tiers[i][2];
    b.add(PRIM.cone8, { c: i % 2 ? '#1f6e48' : '#17573a', p: [0, y + h / 2, 0], s: [r, h, r], r: [0, i * 0.6, 0], shade: 0.35 });
    b.add(PRIM.cone8, { c: '#f4faff', p: [0, y + h * 0.69, 0], s: [r * 0.66, h * 0.62, r * 0.66], r: [0, i * 0.6, 0] });
  }
  return b.build();
};
M.rock = function (seed) { return rockGeom(seed || 1, 1, 0.8, 0.9, '#f4f9ff', '#4d5a7c', '#6d7ca0'); };
M.cliff = function (seed) { return rockGeom(seed || 3, 1.6, 2.6, 1.3, '#f2f8ff', '#4b587d', '#6f7fa6'); };
M.mound = function () { var g = new T3.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2); g.deleteAttribute('uv'); g = g.toNonIndexed(); var n = g.attributes.position.count, ca = new Float32Array(n * 3), c = new T3.Color('#f8fcff'); for (var i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; } g.setAttribute('color', new T3.BufferAttribute(ca, 3)); g.setAttribute('aEm', new T3.BufferAttribute(new Float32Array(n), 1)); return g; };
M.snowman = function () {
  var b = new B();
  b.add(PRIM.sph, { c: '#f4faff', p: [0, 0.34, 0], s: [0.4, 0.36, 0.4] }).add(PRIM.sph, { c: '#fbfdff', p: [0, 0.86, 0], s: [0.3, 0.28, 0.3] }).add(PRIM.sph, { c: '#ffffff', p: [0, 1.3, 0], s: [0.22, 0.21, 0.22] });
  b.add(PRIM.cone6, { c: '#ff8a2b', p: [0, 1.28, 0.26], s: [0.045, 0.22, 0.045], r: [PI / 2, 0, 0] });
  b.add(PRIM.sphL, { c: '#222', p: [-0.08, 1.35, 0.2], s: [0.03, 0.03, 0.03] }).add(PRIM.sphL, { c: '#222', p: [0.08, 1.35, 0.2], s: [0.03, 0.03, 0.03] });
  b.add(PRIM.cyl16, { c: '#e53935', p: [0, 1.1, 0], s: [0.24, 0.08, 0.24] });
  b.add(PRIM.cyl16, { c: '#222', p: [0, 1.5, 0], s: [0.2, 0.03, 0.2] }).add(PRIM.cyl16, { c: '#222', p: [0, 1.62, 0], s: [0.13, 0.22, 0.13] });
  b.add(PRIM.cyl6, { c: '#5b3a1e', p: [-0.46, 0.92, 0], s: [0.025, 0.5, 0.025], r: [0, 0, 0.9] }).add(PRIM.cyl6, { c: '#5b3a1e', p: [0.46, 0.92, 0], s: [0.025, 0.5, 0.025], r: [0, 0, -0.9] });
  return b.build();
};
var HOUSE = [['#e0a868', '#a86a3c'], ['#d4806a', '#8f4a3c'], ['#9cc0dc', '#5f87a8'], ['#e6cd86', '#b08f45'], ['#8fc4e8', '#4f86b5']];
M.house = function (k) {
  var pal = HOUSE[k % HOUSE.length], w = 1.25, h = 1.5, d = 1.15, b = new B();
  b.add(PRIM.box, { c: '#7d8497', p: [0, 0.12, 0], s: [w * 2 + 0.1, 0.3, d * 2 + 0.1] });
  b.add(PRIM.box, { c: pal[0], p: [0, h / 2 + 0.05, 0], s: [w * 2, h, d * 2], shade: 0.2 });
  for (var i = 0; i < 6; i++) b.add(PRIM.box, { c: pal[1], p: [0, 0.05 + h * (i + 0.5) / 6, d + 0.005], s: [w * 2.02, h / 6 * 0.9, 0.04] });
  b.add(PRIM.cone4, { c: '#6a4636', p: [0, h + 0.05 + 0.5, 0], s: [(w + 0.3) * 1.4142, 1.0, (d + 0.3) * 1.4142], r: [0, PI / 4, 0] });
  b.add(PRIM.cone4, { c: '#fbfdff', p: [0, h + 0.05 + 0.58, 0], s: [(w + 0.36) * 1.4142 * 0.94, 0.86, (d + 0.36) * 1.4142 * 0.94], r: [0, PI / 4, 0] });
  b.add(PRIM.box, { c: '#9b4a38', p: [0.7, h + 0.75, -0.3], s: [0.3, 0.7, 0.3] }).add(PRIM.box, { c: '#f4faff', p: [0.7, h + 1.12, -0.3], s: [0.38, 0.1, 0.38] });
  b.add(PRIM.box, { c: '#5a3a28', p: [-0.55, 0.62, d + 0.03], s: [0.44, 0.9, 0.06] });
  [[0.3, 0.9], [0.95, 0.9]].forEach(function (q) { b.add(PRIM.box, { c: '#ffd27a', p: [q[0], q[1], d + 0.03], s: [0.38, 0.4, 0.05], e: 1 }); b.add(PRIM.box, { c: '#5a3a28', p: [q[0], q[1] + 0.21, d + 0.035], s: [0.44, 0.04, 0.05] }); });
  b.add(PRIM.box, { c: '#ffd27a', p: [-w - 0.005, 0.95, 0.1], s: [0.05, 0.4, 0.4], e: 1 }).add(PRIM.box, { c: '#ffd27a', p: [w + 0.005, 0.95, 0.1], s: [0.05, 0.4, 0.4], e: 1 });
  return b.build();
};
M.fence = function () {
  var b = new B(); b.add(PRIM.box, { c: '#8a5a2e', p: [0, 0.48, 0], s: [0.13, 0.96, 0.13] }).add(PRIM.box, { c: '#fbfdff', p: [0, 0.99, 0], s: [0.19, 0.1, 0.19] });
  b.add(PRIM.box, { c: '#7a4a26', p: [0, 0.8, -1.5], s: [0.07, 0.08, 3] }).add(PRIM.box, { c: '#7a4a26', p: [0, 0.42, -1.5], s: [0.07, 0.08, 3] });
  b.add(PRIM.box, { c: '#f4faff', p: [0, 0.86, -1.5], s: [0.09, 0.03, 2.6] });
  return b.build();
};
M.lamp = function () {
  var b = new B(); b.add(PRIM.cyl8, { c: '#2c3248', p: [0, 1.25, 0], s: [0.05, 2.5, 0.05] }).add(PRIM.cyl8, { c: '#2c3248', p: [0, 0.1, 0], s: [0.12, 0.2, 0.12] });
  b.add(PRIM.box, { c: '#2c3248', p: [0, 2.62, 0], s: [0.26, 0.05, 0.26] }).add(PRIM.cone4, { c: '#2c3248', p: [0, 2.82, 0], s: [0.26, 0.2, 0.26], r: [0, PI / 4, 0] });
  b.add(PRIM.box, { c: '#fff0b0', p: [0, 2.45, 0], s: [0.18, 0.26, 0.18], e: 1.6 });
  return b.build();
};
M.sign = function () {
  var b = new B(); b.add(PRIM.cyl8, { c: '#5b4a3a', p: [0, 0.85, 0], s: [0.05, 1.7, 0.05] });
  b.add(PRIM.cyl16, { c: '#d83a3a', p: [0, 2.0, 0.02], s: [0.55, 0.05, 0.55], r: [PI / 2, 0, 0] });
  b.add(PRIM.cyl16, { c: '#ffffff', p: [0, 2.0, 0.05], s: [0.44, 0.05, 0.44], r: [PI / 2, 0, 0] });
  b.add(PRIM.box, { c: '#222', p: [0, 2.0, 0.09], s: [0.12, 0.3, 0.02], r: [0, 0, 0.6] });
  return b.build();
};
M.railpost = function () {
  var b = new B(); b.add(PRIM.box, { c: '#8a5a2e', p: [0, 0.56, 0], s: [0.16, 1.12, 0.16] }).add(PRIM.box, { c: '#fbfdff', p: [0, 1.15, 0], s: [0.22, 0.08, 0.22] });
  b.add(PRIM.box, { c: '#a0693a', p: [0, 0.98, -1.2], s: [0.09, 0.09, 2.4] }).add(PRIM.box, { c: '#7a4a26', p: [0, 0.52, -1.2], s: [0.07, 0.07, 2.4] });
  return b.build();
};
var TR = 2.02, TCY = 1.45;
M.tunnelShell = function (ice) {
  var L = 2.62, b = new B(), arc = new T3.CylinderGeometry(TR + 0.1, TR + 0.1, L, 18, 1, true, PI / 2, PI);
  arc.rotateX(PI / 2); arc.translate(0, TCY, -L / 2);
  var c = ice ? '#2f6fa3' : '#2a2f4a';
  b.add(arc, { c: c });
  b.add(PRIM.box, { c: ice ? '#2a6aa0' : '#262b45', p: [-(TR + 0.15), TCY / 2, -L / 2], s: [0.1, TCY, L] }).add(PRIM.box, { c: ice ? '#2a6aa0' : '#262b45', p: [TR + 0.15, TCY / 2, -L / 2], s: [0.1, TCY, L] });
  return b.build();
};
M.tunnelRib = function (ice, lamp) {
  var b = new B(), wc = ice ? '#8fdcff' : '#6a4a30', hc = ice ? '#d6f4ff' : '#9a7048', N = 12, i;
  for (i = 0; i < N; i++) {
    var a0 = PI * i / N, a1 = PI * (i + 1) / N, am = (a0 + a1) / 2, cx = Math.cos(am) * (TR + 0.02), cy = TCY + Math.sin(am) * (TR + 0.02), len = 2 * (TR + 0.02) * Math.sin(PI / N / 2) + 0.05;
    b.add(PRIM.box, { c: i % 2 ? wc : hc, p: [cx, cy, -0.05], s: [len, 0.24, 0.3], r: [0, 0, am + PI / 2] });
  }
  b.add(PRIM.box, { c: wc, p: [-TR, TCY / 2, -0.05], s: [0.3, TCY, 0.3] }).add(PRIM.box, { c: wc, p: [TR, TCY / 2, -0.05], s: [0.3, TCY, 0.3] });
  b.add(PRIM.box, { c: hc, p: [-TR, 0.12, -0.05], s: [0.4, 0.24, 0.4] }).add(PRIM.box, { c: hc, p: [TR, 0.12, -0.05], s: [0.4, 0.24, 0.4] });
  if (lamp) { b.add(PRIM.box, { c: '#2c3248', p: [0, TCY + TR - 0.1, -0.05], s: [0.05, 0.35, 0.05] }); b.add(PRIM.box, { c: ice ? '#bfeaff' : '#ffd27a', p: [0, TCY + TR - 0.42, -0.05], s: [0.22, 0.28, 0.22], e: 1.8 }); }
  return b.build();
};
M.portal = function (k) {
  var b = new B(), xi = 2.12, hh = k === 2 ? 3.4 : 4.1, w = 0.8, th = k === 2 ? 0.5 : 0.95;
  var c0 = k === 1 ? '#7fc4ee' : k === 2 ? '#7a4a26' : '#69738f', c1 = k === 1 ? '#c6ecff' : k === 2 ? '#a8693a' : '#8d98b4';
  [-1, 1].forEach(function (s) {
    if (k === 1) { b.add(PRIM.cone6, { c: c0, p: [s * xi, hh / 2, 0], s: [0.62, hh, 0.62] }); b.add(PRIM.cone6, { c: c1, p: [s * xi, hh * 0.35, 0.15], s: [0.3, hh * 0.7, 0.3] }); }
    else { b.add(PRIM.box, { c: c0, p: [s * xi, hh / 2, 0], s: [w, hh, w], shade: 0.2 }); b.add(PRIM.box, { c: c1, p: [s * xi - w * 0.3, hh / 2, w * 0.45], s: [w * 0.34, hh, w * 0.12] }); }
  });
  b.add(PRIM.box, { c: c0, p: [0, hh + th / 2, 0], s: [xi * 2 + w + 0.5, th, w + 0.1], shade: 0.2 });
  b.add(PRIM.box, { c: c1, p: [0, hh + th * 0.85, w * 0.5], s: [xi * 2 + w + 0.5, th * 0.3, 0.1] });
  b.add(PRIM.box, { c: '#fbfdff', p: [0, hh + th + 0.1, 0], s: [xi * 2 + w + 0.55, 0.22, w + 0.2] });
  if (k === 2) { b.add(PRIM.box, { c: '#ffd86b', p: [0, hh - 0.25, 0.05], s: [0.26, 0.34, 0.26], e: 1.8 }); b.add(PRIM.box, { c: '#3a2a1a', p: [0, hh - 0.04, 0.05], s: [0.04, 0.12, 0.04] }); }
  else if (k === 0) { for (var i = -3; i <= 3; i++) b.add(PRIM.box, { c: '#5d6785', p: [i * 0.7, hh + th * 0.45, w * 0.52], s: [0.5, th * 0.7, 0.05] }); }
  else { b.add(PRIM.cone6, { c: '#bfeaff', p: [-0.9, hh - 0.2, 0], s: [0.18, 0.7, 0.18], r: [PI, 0, 0], e: 0.6 }); b.add(PRIM.cone6, { c: '#bfeaff', p: [0.7, hh - 0.2, 0], s: [0.14, 0.5, 0.14], r: [PI, 0, 0], e: 0.6 }); }
  return b.build();
};
M.ice = function () {
  var b = new B(), cs = [[0, 0, 0.42, 2.2, 0.1, 0], [-0.3, 0.1, 0.28, 1.5, -0.25, 0.3], [0.32, -0.1, 0.26, 1.3, 0.3, -0.4], [0.05, 0.25, 0.2, 1.0, 0.1, 0.8]];
  cs.forEach(function (q) { b.add(PRIM.oct, { c: '#a9e4ff', p: [q[0], q[3] * 0.4, q[1]], s: [q[2], q[3] * 0.5, q[2]], r: [q[5] * 0.3, q[5], q[4]], e: 0.45 }); });
  b.add(PRIM.cyl6, { c: '#e6f8ff', p: [0, 0.08, 0], s: [0.6, 0.16, 0.6], e: 0.2 });
  return b.build();
};
M.barrier = function () {
  var b = new B(); [-0.55, 0.55].forEach(function (s) { b.add(PRIM.box, { c: '#7a4a26', p: [s, 0.9, 0], s: [0.16, 1.8, 0.16] }); b.add(PRIM.box, { c: '#fbfdff', p: [s, 1.82, 0], s: [0.22, 0.08, 0.22] }); });
  for (var i = 0; i < 6; i++) b.add(PRIM.box, { c: i % 2 ? '#fbfdff' : '#e53a30', p: [-0.46 + i * 0.184, 1.2, 0], s: [0.184, 1.2, 0.2], shade: 0.15 });
  b.add(PRIM.box, { c: '#3a2a1a', p: [0, 1.82, 0], s: [1.2, 0.06, 0.24] }).add(PRIM.box, { c: '#f4faff', p: [0, 1.88, 0], s: [1.14, 0.06, 0.2] });
  return b.build();
};
M.ramp = function () {
  var g = new T3.BufferGeometry(), hh = 0.95, hw = 0.5, zn = 1.5, zf = -1.5, v = [];
  function tri(a, b2, c) { v.push(a[0], a[1], a[2], b2[0], b2[1], b2[2], c[0], c[1], c[2]); }
  var a = [-hw, 0, zn], b = [hw, 0, zn], c = [hw, hh, zf], d = [-hw, hh, zf], e = [-hw, 0, zf], f = [hw, 0, zf];
  tri(a, b, c); tri(a, c, d); tri(b, f, c); tri(a, d, e); tri(e, d, c); tri(e, c, f);
  g.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  var n = g.attributes.position.count, nr = g.attributes.normal, ca = new Float32Array(n * 3), cs = new T3.Color('#bfe9ff'), cd = new T3.Color('#3f94cf'), i, c1;
  for (i = 0; i < n; i++) { c1 = nr.getY(i) > 0.5 ? cs : cd; ca[i * 3] = c1.r; ca[i * 3 + 1] = c1.g; ca[i * 3 + 2] = c1.b; }
  g.setAttribute('color', new T3.BufferAttribute(ca, 3)); g.setAttribute('aEm', new T3.BufferAttribute(new Float32Array(n), 1));
  var bb = new B(); bb.p.push(g);
  var sl = Math.atan2(hh, zn - zf);
  for (i = 0; i < 3; i++) { var t = 0.2 + i * 0.28, zc = zn + (zf - zn) * t, yc = hh * t + 0.02; bb.add(PRIM.box, { c: '#ffc928', p: [0, yc, zc], s: [0.9, 0.025, 0.16], r: [-sl, 0, 0], e: 0.5 }); }
  return bb.build();
};
M.coin = function () {
  var b = new B(); b.add(PRIM.cyl16, { c: '#ffd23f', p: [0, 0, 0], s: [0.34, 0.07, 0.34], r: [PI / 2, 0, 0], e: 0.55 });
  b.add(PRIM.cyl16, { c: '#fff1a0', p: [0, 0, 0.045], s: [0.22, 0.03, 0.22], r: [PI / 2, 0, 0], e: 0.7 }); b.add(PRIM.cyl16, { c: '#fff1a0', p: [0, 0, -0.045], s: [0.22, 0.03, 0.22], r: [PI / 2, 0, 0], e: 0.7 });
  return b.build();
};
M.orb = function () {
  var b = new B(); b.add(PRIM.sph, { c: '#ffffff', s: [0.46, 0.46, 0.46], e: 0.35 }); return b.build();
};
M.orbCore = function () { var b = new B(); b.add(PRIM.oct, { c: '#ffffff', s: [0.22, 0.28, 0.22], e: 1.2 }); return b.build(); };

/* ---------- mountains ---------- */
M.mountains = function (seed, n, spread, hMin, hMax, rMin, rMax) {
  var b = new B(), i;
  for (i = 0; i < n; i++) {
    var x = -spread + (i + hash(i + seed) * 0.8) * (spread * 2 / n), h = hMin + hash(i * 3 + seed * 5) * (hMax - hMin), r = rMin + hash(i * 7 + seed) * (rMax - rMin);
    var g = new T3.ConeGeometry(1, 1, 6, 1, true).toNonIndexed(); g.deleteAttribute('uv'); var p = g.attributes.position;
    for (var j = 0; j < p.count; j++) { var px = p.getX(j), py = p.getY(j), pz = p.getZ(j); if (py < 0) { var kk = 1 + (hash(Math.round(px * 40 + pz * 70) + i + seed) - 0.5) * 0.5; p.setXYZ(j, px * kk, py, pz * kk); } else p.setXYZ(j, px + (hash(i + seed) - 0.5) * 0.2, py, pz); }
    g.computeVertexNormals(); g.translate(0, 0.5, 0); g.scale(r, h, r * 0.8); g.translate(x, -8, 0);
    var nr = g.attributes.normal, pp = g.attributes.position, ca = new Float32Array(pp.count * 3);
    for (j = 0; j < pp.count; j++) {
      var yy = (pp.getY(j) + 8) / h, lit = 0.62 + 0.38 * Math.max(0, -nr.getX(j) * 0.55 + nr.getY(j) * 0.4 + nr.getZ(j) * 0.55), snow = yy > 0.52 ? 1 : yy > 0.4 ? (yy - 0.4) / 0.12 : 0, base = 0.72 + 0.28 * yy;
      ca[j * 3] = lit; ca[j * 3 + 1] = snow; ca[j * 3 + 2] = Math.max(0, Math.min(1, yy));
    }
    g.setAttribute('color', new T3.BufferAttribute(ca, 3)); g.setAttribute('aEm', new T3.BufferAttribute(new Float32Array(pp.count), 1)); b.p.push(g);
  }
  return b.build();
};

/* ---------- penguin hero ---------- */
function mat(c, o) { var m = new T3.MeshLambertMaterial(Object.assign({ color: c }, o || {})); return m; }
function mesh(g, m, cast) { var o = new T3.Mesh(g, m); o.castShadow = !!cast; return o; }
function vc(b) { return new T3.MeshLambertMaterial({ vertexColors: true }); }
M.penguin = function (cfg) {
  var root = new T3.Group(), S = cfg.sled, pc = cfg.pen.c || ['#ffa8d0', '#d85fa0', '#7d2455'], par = {};
  var matV = new T3.MeshLambertMaterial({ vertexColors: true });
  var matP = new T3.MeshLambertMaterial({ vertexColors: true }); par.matP = matP; par.matV = matV;
  /* sled */
  var sb = new B();
  sb.add(PRIM.box, { c: S.a, p: [0, 0.2, 0], s: [0.62, 0.1, 1.15], shade: 0.2 });
  sb.add(PRIM.box, { c: S.b, p: [0, 0.14, 0], s: [0.5, 0.06, 1.0] });
  sb.add(PRIM.box, { c: S.b, p: [-0.31, 0.22, 0], s: [0.05, 0.12, 1.15] }).add(PRIM.box, { c: S.b, p: [0.31, 0.22, 0], s: [0.05, 0.12, 1.15] });
  [-0.24, 0.24].forEach(function (x) { sb.add(PRIM.box, { c: '#d9e3f2', p: [x, 0.06, 0.02], s: [0.05, 0.05, 1.3] }); sb.add(PRIM.box, { c: '#d9e3f2', p: [x, 0.11, 0.62], s: [0.05, 0.14, 0.12], r: [-0.6, 0, 0] }); sb.add(PRIM.box, { c: S.b, p: [x, 0.11, 0.3], s: [0.04, 0.1, 0.04] }); sb.add(PRIM.box, { c: S.b, p: [x, 0.11, -0.3], s: [0.04, 0.1, 0.04] }); });
  sb.add(PRIM.box, { c: S.a, p: [0, 0.27, 0.6], s: [0.62, 0.14, 0.12], r: [0.3, 0, 0] });
  sb.add(PRIM.box, { c: '#f4f6ff', p: [0, 0.255, 0.1], s: [0.14, 0.012, 0.9] });
  par.sled = mesh(sb.build(), matV, true); root.add(par.sled);
  /* body */
  var body = new T3.Group(); body.position.y = 0.25; root.add(body); par.body = body;
  var bb = new B();
  bb.add(PRIM.sph, { c: pc[0], p: [0, 0.38, -0.02], s: [0.29, 0.4, 0.25] });
  bb.add(PRIM.sph, { c: pc[1] === pc[0] ? '#ffffff' : '#fbfdff', p: [0, 0.34, 0.1], s: [0.22, 0.33, 0.17] });
  bb.add(PRIM.cone4, { c: pc[1], p: [0, 0.07, -0.29], s: [0.1, 0.2, 0.05], r: [-PI / 2 - 0.2, PI / 4, 0] });
  bb.add(PRIM.sph, { c: '#ff9a2e', p: [-0.14, 0.03, 0.22], s: [0.1, 0.035, 0.15] }).add(PRIM.sph, { c: '#ff9a2e', p: [0.14, 0.03, 0.22], s: [0.1, 0.035, 0.15] });
  par.torso = mesh(bb.build(), matP, true); body.add(par.torso);
  /* head */
  var head = new T3.Group(); head.position.set(0, 0.8, 0.02); body.add(head); par.head = head;
  var hb = new B();
  hb.add(PRIM.sph, { c: pc[0], p: [0, 0.1, 0], s: [0.22, 0.2, 0.2] });
  hb.add(PRIM.sph, { c: '#fbfdff', p: [0, 0.06, 0.1], s: [0.17, 0.14, 0.1] });
  hb.add(PRIM.cone6, { c: '#ff9a2e', p: [0, 0.07, 0.25], s: [0.065, 0.16, 0.05], r: [PI / 2, 0, 0] });
  hb.add(PRIM.sphL, { c: '#ffffff', p: [-0.085, 0.14, 0.17], s: [0.05, 0.055, 0.03] }).add(PRIM.sphL, { c: '#ffffff', p: [0.085, 0.14, 0.17], s: [0.05, 0.055, 0.03] });
  hb.add(PRIM.sphL, { c: '#111522', p: [-0.085, 0.14, 0.195], s: [0.028, 0.034, 0.02] }).add(PRIM.sphL, { c: '#111522', p: [0.085, 0.14, 0.195], s: [0.028, 0.034, 0.02] });
  par.headMesh = mesh(hb.build(), matP, true); head.add(par.headMesh);
  /* flippers */
  var fb = new B(); fb.add(PRIM.sph, { c: pc[1], p: [0, -0.2, 0], s: [0.065, 0.25, 0.13] });
  par.fl = mesh(fb.build(), matP, true); par.fr = mesh(fb.build(), matP, true);
  par.fl.position.set(-0.3, 0.62, 0); par.fr.position.set(0.3, 0.62, 0); body.add(par.fl); body.add(par.fr);
  /* hat */
  var ht = cfg.hat, hbd = new B(), hid = ht.id;
  if (hid === 'beanie') { hbd.add(PRIM.sph, { c: '#e63b3b', p: [0, 0.14, -0.01], s: [0.235, 0.17, 0.215] }); hbd.add(PRIM.cyl16, { c: '#fbfdff', p: [0, 0.06, 0], s: [0.235, 0.05, 0.215] }); hbd.add(PRIM.sph, { c: '#ffffff', p: [0, 0.31, 0], s: [0.06, 0.06, 0.06] }); }
  else if (hid === 'party') { hbd.add(PRIM.cone8, { c: '#ff5fa2', p: [0, 0.26, 0], s: [0.15, 0.36, 0.15] }); hbd.add(PRIM.sph, { c: '#ffe066', p: [0, 0.46, 0], s: [0.05, 0.05, 0.05], e: 0.6 }); hbd.add(PRIM.cyl16, { c: '#6ad8ff', p: [0, 0.1, 0], s: [0.16, 0.04, 0.16] }); }
  else if (hid === 'crown' || hid === 'emperor' || hid === 'icecrown') {
    var cc = hid === 'icecrown' ? '#bfeaff' : '#ffd23f'; hbd.add(PRIM.cyl16, { c: cc, p: [0, 0.14, 0], s: [0.19, 0.1, 0.17], e: 0.5 });
    for (var q = 0; q < 5; q++) { var aa = q / 5 * PI * 2; hbd.add(PRIM.cone4, { c: cc, p: [Math.sin(aa) * 0.18, 0.26, Math.cos(aa) * 0.16], s: [0.05, 0.14, 0.05], e: 0.7 }); }
    hbd.add(PRIM.sphL, { c: hid === 'icecrown' ? '#ffffff' : '#e53a30', p: [0, 0.15, 0.17], s: [0.035, 0.035, 0.035], e: 1 });
    if (hid === 'emperor') { hbd.add(PRIM.cone8, { c: '#c4280c', p: [0, 0.4, 0], s: [0.05, 0.16, 0.05], e: 0.8 }); }
  }
  else if (hid === 'phones') { hbd.add(PRIM.cyl16, { c: '#2a2f45', p: [0, 0.2, 0], s: [0.27, 0.025, 0.22], r: [0, 0, 0], e: 0 }); hbd.add(PRIM.sph, { c: '#e23a5a', p: [-0.23, 0.08, 0], s: [0.075, 0.1, 0.1], e: 0.3 }); hbd.add(PRIM.sph, { c: '#e23a5a', p: [0.23, 0.08, 0], s: [0.075, 0.1, 0.1], e: 0.3 }); hbd.add(PRIM.box, { c: '#2a2f45', p: [-0.2, 0.17, 0], s: [0.025, 0.2, 0.025], r: [0, 0, 0.5] }); hbd.add(PRIM.box, { c: '#2a2f45', p: [0.2, 0.17, 0], s: [0.025, 0.2, 0.025], r: [0, 0, -0.5] }); }
  else if (hid === 'wizard') { hbd.add(PRIM.cyl16, { c: '#3b2a8a', p: [0, 0.1, 0], s: [0.34, 0.03, 0.3] }); hbd.add(PRIM.cone8, { c: '#4a35b0', p: [0, 0.34, 0], s: [0.18, 0.5, 0.17], r: [0.15, 0, 0] }); hbd.add(PRIM.sphL, { c: '#ffe066', p: [0.04, 0.34, 0.16], s: [0.04, 0.04, 0.04], e: 1 }); }
  else if (hid === 'astro') { par.glass = true; hbd.add(PRIM.sph, { c: '#bfe6ff', p: [0, 0.1, 0.02], s: [0.3, 0.3, 0.28], e: 0.25 }); }
  else if (hid === 'halo') { hbd.add(PRIM.cyl16, { c: '#ffe27a', p: [0, 0.42, 0], s: [0.22, 0.02, 0.22], e: 1.4 }); }
  else if (hid === 'horns') { hbd.add(PRIM.cone6, { c: '#e0442a', p: [-0.17, 0.27, 0], s: [0.05, 0.26, 0.05], r: [0, 0, 0.45], e: 0.7 }); hbd.add(PRIM.cone6, { c: '#e0442a', p: [0.17, 0.27, 0], s: [0.05, 0.26, 0.05], r: [0, 0, -0.45], e: 0.7 }); }
  if (hbd.p.length) { par.hat = mesh(hbd.build(), hid === 'astro' ? new T3.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false }) : matV, hid !== 'astro'); head.add(par.hat); }
  /* outfit */
  var ou = cfg.out, ob = new B(), oid = ou.id;
  if (oid === 'blue' || oid === 'goldscarf') { var s0 = ou.sc[0], s1 = ou.sc[1]; ob.add(PRIM.cyl16, { c: s0, p: [0, 0.72, 0.0], s: [0.25, 0.09, 0.22], e: oid === 'goldscarf' ? 0.5 : 0 }); ob.add(PRIM.box, { c: s1, p: [0.12, 0.62, -0.2], s: [0.1, 0.34, 0.04], r: [0.1, 0, 0.1] }); ob.add(PRIM.box, { c: s0, p: [-0.12, 0.64, -0.2], s: [0.1, 0.3, 0.04], r: [0.1, 0, -0.12] }); }
  else if (oid === 'goggles') { par.goggles = true; }
  if (ob.p.length) { par.outfit = mesh(ob.build(), matV, true); body.add(par.outfit); }
  if (oid === 'cape' || oid === 'royal') {
    var cg = new T3.PlaneGeometry(0.62, 0.95, 5, 6); cg.translate(0, -0.475, 0); var royal = oid === 'royal', ca2 = cg.attributes.position, ccol = new Float32Array(ca2.count * 3), c1 = new T3.Color(royal ? '#8a4dff' : '#ef3b3b'), c2 = new T3.Color(royal ? '#3b1a86' : '#8e1414');
    for (var m = 0; m < ca2.count; m++) { var tt = -ca2.getY(m) / 0.95; tmpC.copy(c1).lerp(c2, tt); ccol[m * 3] = tmpC.r; ccol[m * 3 + 1] = tmpC.g; ccol[m * 3 + 2] = tmpC.b; }
    cg.setAttribute('color', new T3.BufferAttribute(ccol, 3)); par.capeGeo = cg; par.capeBase = ca2.array.slice();
    par.cape = mesh(cg, new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide }), true); par.cape.position.set(0, 0.7, -0.22); body.add(par.cape);
  }
  if (oid === 'angel' || oid === 'wings') {
    var wc = oid === 'angel' ? '#fff8d6' : '#c4280c', wb = new B();
    [-1, 1].forEach(function (s) { for (var f = 0; f < 4; f++) wb.add(PRIM.sph, { c: wc, p: [s * (0.3 + f * 0.1), 0.12 + f * 0.09, 0], s: [0.1, 0.34 - f * 0.05, 0.03], r: [0, 0, s * (0.5 + f * 0.25)], e: 0.5 }); });
    par.wings = mesh(wb.build(), matV, false); par.wings.position.set(0, 0.55, -0.24); body.add(par.wings);
  }
  if (par.goggles) { var gb = new B(); gb.add(PRIM.cyl16, { c: '#222a44', p: [0, 0.14, 0.0], s: [0.225, 0.05, 0.205] }); gb.add(PRIM.cyl16, { c: '#6ad8ff', p: [-0.09, 0.14, 0.2], s: [0.07, 0.03, 0.06], r: [PI / 2, 0, 0], e: 0.8 }); gb.add(PRIM.cyl16, { c: '#6ad8ff', p: [0.09, 0.14, 0.2], s: [0.07, 0.03, 0.06], r: [PI / 2, 0, 0], e: 0.8 }); par.gogMesh = mesh(gb.build(), matV, false); head.add(par.gogMesh); }
  /* flame (rocket) */
  var fl = new B(); fl.add(PRIM.cone8, { c: '#ff9a2e', p: [0, 0, 0], s: [0.2, 0.9, 0.2], r: [-PI / 2, 0, 0], e: 1.6 }); fl.add(PRIM.cone8, { c: '#fff3a0', p: [0, 0, 0.05], s: [0.1, 0.5, 0.1], r: [-PI / 2, 0, 0], e: 2 });
  par.flame = new T3.Mesh(fl.build(), new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, blending: T3.AdditiveBlending, depthWrite: false })); par.flame.position.set(0, 0.2, -0.95); par.flame.visible = false; root.add(par.flame);
  root.userData = par; return root;
};

/* ---------- polar bear cub (fur shells) ---------- */
var FUR = { shells: 5 };
function furMat(shell, tipCol, rootCol) {
  var m = new T3.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uShell = { value: shell / (FUR.shells - 1) }; sh.uniforms.uTip = { value: tipCol }; sh.uniforms.uRoot = { value: rootCol }; sh.uniforms.uSky = M.skyU || { value: new T3.Color('#bfe0ff') };
    sh.vertexShader = 'varying vec3 vOP;uniform float uShell;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; transformed += normal * uShell * 0.018;');
    sh.fragmentShader = 'varying vec3 vOP;uniform float uShell;uniform vec3 uTip;uniform vec3 uRoot;uniform vec3 uSky;\nfloat h3(vec3 p){p=fract(p*0.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' +
      sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float fn = vn(vOP*170.)*0.65+vn(vOP*60.)*0.35; if(uShell>0.0 && fn < uShell*0.92+0.04) discard; diffuseColor.rgb = mix(uRoot, uTip, 0.35+uShell*0.65) * (0.82+fn*0.3);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)),0.0,1.0), 2.4); totalEmissiveRadiance += uSky * rim * 0.55;');
  };
  m.customProgramCacheKey = function () { return 'fur'; };
  return m;
}
M.cub = function () {
  var root = new T3.Group(), par = {}, tip = new T3.Color('#fffdf5'), rootC = new T3.Color('#cfc6b0'), mats = [], i;
  for (i = 0; i < FUR.shells; i++) mats.push(furMat(i, tip, rootC));
  function fur(geo, castShadow) { var m0 = new T3.Mesh(geo, mats[0]); m0.castShadow = !!castShadow; for (var s = 1; s < FUR.shells; s++) m0.add(new T3.Mesh(geo, mats[s])); return m0; }
  function ell(rx, ry, rz) { var g = new T3.SphereGeometry(1, 16, 12); g.scale(rx, ry, rz); return g; }
  var body = fur(ell(0.2, 0.19, 0.34), true); body.position.set(0, 0.34, 0); root.add(body); par.body = body;
  var rump = fur(ell(0.21, 0.2, 0.2), true); rump.position.set(0, 0.35, 0.16); root.add(rump);
  var neck = fur(ell(0.14, 0.14, 0.14), false); neck.position.set(0, 0.38, -0.3); root.add(neck);
  var head = new T3.Group(); head.position.set(0, 0.42, -0.4); root.add(head); par.head = head;
  var sk = fur(ell(0.135, 0.12, 0.13), true); head.add(sk);
  var mz = fur(ell(0.07, 0.06, 0.1), false); mz.position.set(0, -0.025, -0.14); head.add(mz);
  var nose = new T3.Mesh(ell(0.026, 0.022, 0.022), new T3.MeshLambertMaterial({ color: 0x14171f })); nose.position.set(0, -0.005, -0.235); head.add(nose);
  [-1, 1].forEach(function (s) { var ear = fur(ell(0.045, 0.045, 0.03), false); ear.position.set(s * 0.1, 0.1, 0.02); head.add(ear); var eye = new T3.Mesh(ell(0.016, 0.016, 0.012), new T3.MeshLambertMaterial({ color: 0x0c0f18 })); eye.position.set(s * 0.058, 0.03, -0.115); head.add(eye); });
  var tail = fur(ell(0.045, 0.04, 0.045), false); tail.position.set(0, 0.42, 0.36); root.add(tail);
  par.legs = [];
  [[-0.11, -0.2, 0], [0.11, -0.2, 1], [-0.12, 0.2, 1], [0.12, 0.2, 0]].forEach(function (q, idx) {
    var leg = new T3.Group(); leg.position.set(q[0], 0.26, q[1]); root.add(leg);
    var up = fur(ell(0.07, 0.15, 0.075), true); up.position.y = -0.1; leg.add(up);
    var paw = fur(ell(0.075, 0.045, 0.09), false); paw.position.set(0, -0.23, -0.015); leg.add(paw);
    var pad = new T3.Mesh(ell(0.05, 0.012, 0.06), new T3.MeshLambertMaterial({ color: 0x3a2e30 })); pad.position.set(0, -0.268, -0.02); leg.add(pad);
    par.legs.push({ g: leg, ph: q[2] });
  });
  root.userData = par; root.scale.setScalar(1.05); return root;
};

/* ---------- beasts ---------- */
M.beast = function (kind) {
  var yeti = kind === 'yeti', root = new T3.Group(), par = {};
  var fur = yeti ? '#dff0ff' : '#7a5236', fur2 = yeti ? '#a9cdf0' : '#573a26', mt = new T3.MeshLambertMaterial({ vertexColors: true, flatShading: !yeti });
  var b = new B();
  b.add(PRIM.sph, { c: fur, p: [0, 0.95, 0], s: [0.5, 0.62, 0.42], shade: 0.3 }).add(PRIM.sph, { c: fur2, p: [0, 0.68, 0.05], s: [0.46, 0.4, 0.4] });
  b.add(PRIM.sph, { c: fur, p: [0, 1.62, 0.04], s: [0.32, 0.3, 0.3] });
  if (yeti) { b.add(PRIM.sph, { c: '#2a3a66', p: [0, 1.58, 0.28], s: [0.2, 0.17, 0.08] }); b.add(PRIM.sphL, { c: '#ff3b2a', p: [-0.1, 1.68, 0.3], s: [0.045, 0.045, 0.03], e: 1.2 }); b.add(PRIM.sphL, { c: '#ff3b2a', p: [0.1, 1.68, 0.3], s: [0.045, 0.045, 0.03], e: 1.2 }); b.add(PRIM.box, { c: '#ffffff', p: [0, 1.5, 0.34], s: [0.12, 0.04, 0.02] }); for (var i = 0; i < 7; i++) b.add(PRIM.cone4, { c: '#cfe6ff', p: [(i - 3) * 0.1, 1.9, 0], s: [0.07, 0.2, 0.07], r: [0, PI / 4, (i - 3) * 0.12] }); }
  else { b.add(PRIM.sph, { c: '#d9b78f', p: [0, 1.55, 0.3], s: [0.14, 0.11, 0.12] }); b.add(PRIM.sphL, { c: '#111', p: [0, 1.58, 0.42], s: [0.04, 0.03, 0.03] }); b.add(PRIM.sphL, { c: '#111', p: [-0.1, 1.7, 0.3], s: [0.035, 0.035, 0.03] }); b.add(PRIM.sphL, { c: '#111', p: [0.1, 1.7, 0.3], s: [0.035, 0.035, 0.03] }); b.add(PRIM.sph, { c: fur, p: [-0.2, 1.9, 0], s: [0.1, 0.1, 0.07] }); b.add(PRIM.sph, { c: fur, p: [0.2, 1.9, 0], s: [0.1, 0.1, 0.07] }); }
  par.main = new T3.Mesh(b.build(), mt); par.main.castShadow = true; root.add(par.main);
  var lb = new B(); lb.add(PRIM.sph, { c: fur2, p: [0, -0.3, 0], s: [0.16, 0.34, 0.17] }); var ab = new B(); ab.add(PRIM.sph, { c: fur, p: [0, -0.35, 0], s: [0.13, 0.4, 0.14] });
  par.ll = new T3.Mesh(lb.build(), mt); par.lr = new T3.Mesh(lb.build(), mt); par.al = new T3.Mesh(ab.build(), mt); par.ar = new T3.Mesh(ab.build(), mt);
  par.ll.position.set(-0.2, 0.46, 0); par.lr.position.set(0.2, 0.46, 0); par.al.position.set(-0.52, 1.28, 0); par.ar.position.set(0.52, 1.28, 0);
  [par.ll, par.lr, par.al, par.ar].forEach(function (m) { m.castShadow = true; root.add(m); });
  root.scale.setScalar(yeti ? 1.08 : 1.02); root.userData = par; return root;
};
})(window.SR = window.SR || {});
