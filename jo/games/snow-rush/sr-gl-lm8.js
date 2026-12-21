/* Snow Rush WebGL — landmarks part 8 (high-detail rebuilds of the most famous landmarks; group 3 = reflective glass/metal) */
(function (SR) {
'use strict';
var M = SR.glm; if (!M || !M.town || !M.town.LM) return;
var T = M.town, L = T.LM, T3 = window.THREE, PI = Math.PI, reg = L.reg, sn = L.sn, line = L.line, win = L.win;
var HC = null, HS = null;
function hs() { return HS || (HS = new T3.CylinderGeometry(1, 1, 1, 10, 1)); }
function hc() { return HC || (HC = new T3.CylinderGeometry(1, 1, 1, 20, 1)); }
function disc(b, gi, x, y, z, r, d, c, em) { b.geo(gi, hc(), x, y, z, r, d, r, PI / 2, 0, 0, c, em || 0, 1); }
function gl(b, x, y, z, w, h, d, c, em) { b.box(3, x, y, z, w, h, d, c, em || 0, 1); }

reg('eiffel', function (b) {
  var Fe = '#8a7459', Fe2 = '#765f48', Pl = '#a08a70', i, k, a, y, r, r2, s;
  function R(y) { return 0.32 + 2.75 * Math.exp(-y / 2.35); }
  function th(y) { return 0.34 * (1 - y / 11) + 0.07; }
  var C = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  function P(c, y) { var q = R(y); return [c[0] * q, y, c[1] * q]; }
  C.forEach(function (c) { for (y = 0; y < 8.9; y += 0.5) { var p = P(c, y), q = P(c, y + 0.5); line(b, p[0], p[1], p[2], q[0], q[1], q[2], th(y), Fe);
    if (y < 6.3) { var f = 0.84, p2 = [p[0] * f, y, p[2] * f], q2 = [q[0] * f, y + 0.5, q[2] * f]; line(b, p2[0], p2[1], p2[2], q2[0], q2[1], q2[2], th(y) * 0.6, Fe2); line(b, p[0], p[1], p[2], q2[0], q2[1], q2[2], 0.035, Fe2); } } });
  for (i = 0; i < 4; i++) {
    var c0 = C[i], c1 = C[(i + 1) % 4];
    for (y = 3.5; y < 8.6; y += 0.5) { var A = P(c0, y), B = P(c1, y); line(b, A[0], y, A[2], B[0], y, B[2], 0.05, Fe2); }
    var ys = [3.2, 4.2, 5.2, 7.0, 8.0];
    ys.forEach(function (y0) { var y1 = y0 + (y0 > 5 ? 1.0 : 1.0); var A0 = P(c0, y0), B0 = P(c1, y0), A1 = P(c0, y1), B1 = P(c1, y1); line(b, A0[0], y0, A0[2], B1[0], y1, B1[2], 0.05, Fe2); line(b, B0[0], y0, B0[2], A1[0], y1, A1[2], 0.05, Fe2); });
    for (k = 0; k < 14; k++) {
      var a0 = k / 14 * PI, a1 = (k + 1) / 14 * PI;
      var ey0 = Math.sin(a0) * 2.65, ey1 = Math.sin(a1) * 2.65, ex0 = Math.cos(a0) * R(ey0), ex1 = Math.cos(a1) * R(ey1), ez0 = R(ey0), ez1 = R(ey1);
      b.face(i, function () { line(b, ex0, ey0, ez0, ex1, ey1, ez1, 0.14 - 0.05 * Math.sin(a0), Fe); });
    }
    b.face(i, function () {
      var zq = R(2.7);
      for (var m = -3; m <= 3; m++) { var xx = m * 0.3; if (Math.abs(xx) > R(2.8) - 0.1) continue; line(b, xx, 2.7 - 0.3 * Math.abs(m) * 0.2, zq, xx, 3.18, R(3.18), 0.04, Fe2); }
    });
  }
  b.box(2, 0, 3.2, 0, 2.7, 0.16, 2.7, Pl, 0, 1); b.box(2, 0, 3.0, 0, 2.5, 0.22, 2.5, Fe2, 0, 1);
  [[0, 1.3], [0, -1.3]].forEach(function (p) { b.box(2, 0, 3.42, p[1], 2.6, 0.2, 0.05, Pl, 0, 1); });
  [[1.3, 0], [-1.3, 0]].forEach(function (p) { b.box(2, p[0], 3.42, 0, 0.05, 0.2, 2.6, Pl, 0, 1); });
  for (i = -3; i <= 3; i++) { b.box(2, i * 0.4, 3.3, 1.3, 0.03, 0.2, 0.03, Fe2, 0, 1); b.box(2, i * 0.4, 3.3, -1.3, 0.03, 0.2, 0.03, Fe2, 0, 1); }
  b.box(2, 0, 6.5, 0, 1.45, 0.16, 1.45, Pl, 0, 1); b.box(2, 0, 6.35, 0, 1.3, 0.2, 1.3, Fe2, 0, 1);
  b.box(2, 0, 6.72, 0.72, 1.45, 0.14, 0.04, Pl, 0, 1); b.box(2, 0, 6.72, -0.72, 1.45, 0.14, 0.04, Pl, 0, 1);
  gl(b, 0, 8.95, 0, 0.75, 0.6, 0.75, '#bcd0dc'); b.box(2, 0, 9.3, 0, 0.9, 0.12, 0.9, Pl, 0, 1);
  b.cyl(2, 0, 9.35, 0, 0.1, 0.22, 1.2, 6, Fe, 0); b.cyl(2, 0, 10.5, 0, 0.03, 0.09, 1.5, 6, Fe2, 0);
  b.ball(2, 0, 10.2, 0, 0.12, '#ffd98f', 1.4);
  for (i = 0; i < 4; i++) { s = C[i]; b.ball(2, s[0] * 1.3, 3.5, s[1] * 1.3, 0.07, '#ffe7b0', 1.3); b.ball(2, s[0] * 0.66, 6.8, s[1] * 0.66, 0.06, '#ffe7b0', 1.3); }
});

reg('bigben', function (b) {
  var S = '#d9c391', S2 = '#c9b07a', G = '#d4b44e', Sl = '#52665f', i, k, a;
  b.box(0, 0, 0.07, 0, 2.5, 0.14, 2.5, S2, 0, 1.6, 16);
  b.box(0, 0, 1.0, 0, 2.2, 1.7, 2.2, S, 0, 1.8, 16);
  b.box(0, 0, 3.9, 0, 1.9, 4.9, 1.9, S, 0, 2.0, 16);
  b.box(2, 0, 1.8, 0, 2.34, 0.12, 2.34, S2, 0, 1);
  for (k = 0; k < 4; k++) b.face(k, function () {
    gl(b, -0.42, 1.0, 1.12, 0.34, 1.0, 0.06, '#38485c'); gl(b, 0.42, 1.0, 1.12, 0.34, 1.0, 0.06, '#38485c');
    b.cone(2, -0.42, 1.5, 1.12, 0.22, 0.34, 3, S2, 0); b.cone(2, 0.42, 1.5, 1.12, 0.22, 0.34, 3, S2, 0);
    for (i = 0; i < 4; i++) { var y = 2.3 + i * 1.15; b.box(2, 0, y + 0.55, 0.96, 1.5, 0.06, 0.06, S2, 0, 1); gl(b, 0, y + 0.1, 0.97, 0.3, 0.8, 0.05, i & 1 ? '#ffd98f' : '#38485c', i & 1 ? 0.9 : 0); b.cone(2, 0, y + 0.55, 0.97, 0.19, 0.3, 3, S, 0); }
    b.box(2, -0.93, 3.9, 0.93, 0.22, 4.9, 0.22, S2, 0, 1.4); b.box(2, 0.93, 3.9, 0.93, 0.22, 4.9, 0.22, S2, 0, 1.4);
    b.box(2, 0, 6.56, 0.98, 2.1, 0.14, 0.18, G, 0.1, 1);
  });
  b.box(2, 0, 6.5, 0, 2.3, 0.22, 2.3, S2, 0, 1, 16);
  b.box(0, 0, 7.75, 0, 2.05, 2.3, 2.05, S, 0, 1.8, 16);
  for (k = 0; k < 4; k++) b.face(k, function () {
    b.box(2, 0, 7.75, 1.02, 1.72, 1.72, 0.05, G, 0.1, 1);
    disc(b, 2, 0, 7.75, 1.06, 0.82, 0.05, '#1d2f55', 0.12);
    disc(b, 3, 0, 7.75, 1.09, 0.7, 0.04, '#f4efdd', 0.5);
    for (i = 0; i < 12; i++) { a = i / 12 * PI * 2; b.box(2, Math.sin(a) * 0.6, 7.75 + Math.cos(a) * 0.6, 1.12, i % 3 === 0 ? 0.08 : 0.04, i % 3 === 0 ? 0.14 : 0.08, 0.02, '#232a38', 0, 1); }
    b.box(2, 0, 7.97, 1.13, 0.05, 0.46, 0.02, '#232a38', 0, 1); b.box(2, 0.19, 7.75, 1.13, 0.34, 0.05, 0.02, '#232a38', 0, 1);
    b.box(2, -0.95, 7.75, 1.0, 0.16, 2.3, 0.16, S2, 0, 1.4); b.box(2, 0.95, 7.75, 1.0, 0.16, 2.3, 0.16, S2, 0, 1.4);
  });
  b.box(2, 0, 9.0, 0, 2.3, 0.18, 2.3, G, 0.1, 1);
  b.box(2, 0, 9.35, 0, 1.6, 0.55, 1.6, S, 0, 1.6);
  for (k = 0; k < 4; k++) b.face(k, function () { for (i = -1; i <= 1; i++) gl(b, i * 0.42, 9.35, 0.82, 0.22, 0.4, 0.04, '#38485c'); });
  b.box(2, 0, 9.7, 0, 1.75, 0.12, 1.75, G, 0.1, 1);
  b.frus(2, 9.75, 11.7, 0.95, 0.95, 0.05, 0.05, Sl, 1.2);
  b.cone(2, 0, 11.7, 0, 0.06, 1.0, 6, G, 0.4); b.ball(2, 0, 12.7, 0, 0.07, G, 0.8);
  for (i = 0; i < 4; i++) { a = i * PI / 2 + PI / 4; var px = Math.sin(a) * 1.08, pz = Math.cos(a) * 1.08; b.box(2, px, 9.6, pz, 0.26, 1.2, 0.26, S, 0, 1.4); b.cone(2, px, 10.2, pz, 0.2, 0.9, 4, Sl, 0); b.ball(2, px, 11.15, pz, 0.05, G, 0.6); }
  for (i = 0; i < 4; i++) { a = i * PI / 2 + PI / 4; b.box(2, Math.sin(a) * 1.06, 6.3, Math.cos(a) * 1.06, 0.24, 0.6, 0.24, S2, 0, 1.4); b.cone(2, Math.sin(a) * 1.06, 6.6, Math.cos(a) * 1.06, 0.18, 0.45, 4, S, 0); }
  b.box(0, 2.9, 1.5, 0.0, 3.6, 3.0, 1.9, '#d7bc84', 0, 2.2, 16);
  for (i = 0; i < 6; i++) { b.box(2, 2.0 + i * 0.52, 3.2, 0.0, 0.18, 0.5, 1.95, S2, 0, 1.2); gl(b, 1.55 + i * 0.57, 1.6, 0.97, 0.26, 0.85, 0.04, i % 2 ? '#38485c' : '#ffd98f', i % 2 ? 0 : 0.8); gl(b, 1.55 + i * 0.57, 2.55, 0.97, 0.26, 0.55, 0.04, '#38485c'); }
  b.box(2, 2.9, 3.18, 0.0, 3.7, 0.12, 2.05, G, 0.08, 1);
  b.frus(2, 3.2, 4.25, 1.75, 0.82, 1.75, 0.04, '#566b64', 1.4);
  for (i = 0; i < 4; i++) { b.box(2, 1.25 + i * 1.12, 3.55, 0.0, 0.2, 0.7, 0.24, S, 0, 1); b.cone(2, 1.25 + i * 1.12, 3.9, 0.0, 0.16, 0.5, 4, Sl, 0); }
});

reg('colosseum', function (b) {
  var S = '#dccaa0', S2 = '#cbb88b', D = '#2f2a24', rx = 5.4, rz = 4.0, n = 26, i, k, a, y, ty = [0.14, 1.34, 2.54], bh = 1.15, tx, tz, yaw, gap0 = 3.6, gap1 = 4.5;
  b.box(0, 0, 0.07, 0, 13.4, 0.14, 10.2, '#e5e0d4', 0, 3, 16);
  function inGap(a) { return a > gap0 && a < gap1; }
  for (k = 0; k < 3; k++) {
    y = ty[k];
    for (i = 0; i < n; i++) {
      a = i / n * PI * 2; if (inGap(a) && k > 0) continue;
      tx = Math.sin(a) * rx; tz = Math.cos(a) * rz; yaw = Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz);
      var inner = inGap(a) ? 1 : 0;
      b.rotbox(2, tx, y + bh / 2, tz, 0.98, bh, 0.42, 0, yaw, 0, k === 0 ? S2 : S, 0);
      var nx = Math.sin(yaw), nz = Math.cos(yaw);
      b.rotbox(3, tx + nx * 0.2, y + 0.46, tz + nz * 0.2, 0.52, 0.72, 0.06, 0, yaw, 0, D, 0);
      b.geo(2, hs(), tx + nx * 0.2, y + 0.82, tz + nz * 0.2, 0.26, 0.1, 0.26, PI / 2, yaw, 0, D, 0, 1);
      b.rotbox(2, tx + nx * 0.23, y + 0.18, tz + nz * 0.23, 0.14, 0.9, 0.12, 0, yaw, 0, S, 0);
    }
    for (i = 0; i < n; i++) {
      a = (i + 0.5) / n * PI * 2; if (inGap(a) && k > 0) continue;
      b.rotbox(2, Math.sin(a) * rx * 1.002, y + bh + 0.06, Math.cos(a) * rz * 1.002, 1.08, 0.13, 0.5, 0, Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz), 0, '#c7b384', 0);
    }
  }
  for (i = 0; i < n; i++) {
    a = (i + 0.25) / n * PI * 2; if (inGap(a)) continue;
    tx = Math.sin(a) * rx; tz = Math.cos(a) * rz; yaw = Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz);
    b.rotbox(2, tx, 3.95, tz, 0.98, 0.9, 0.4, 0, yaw, 0, S, 0);
    if (i % 2) b.rotbox(3, tx + Math.sin(yaw) * 0.2, 4.0, tz + Math.cos(yaw) * 0.2, 0.28, 0.3, 0.05, 0, yaw, 0, D, 0);
    b.rotbox(2, tx, 4.47, tz, 1.06, 0.12, 0.46, 0, yaw, 0, '#c7b384', 0);
  }
  for (i = 0; i < 14; i++) { a = gap0 + (gap1 - gap0) * (i / 13); tx = Math.sin(a) * rx; tz = Math.cos(a) * rz; yaw = Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz); var hh = 0.3 + 0.9 * Math.abs(Math.sin(i * 1.9)); b.rotbox(2, tx, 0.14 + hh / 2, tz, 0.9, hh, 0.4, 0, yaw, 0, S2, 0); }
  for (k = 0; k < 4; k++) {
    var sc = 1 - k * 0.19, h0 = 0.4 + k * 0.5;
    for (i = 0; i < 20; i++) {
      a = i / 20 * PI * 2; if (a > gap0 - 0.2 && a < gap1 + 0.2 && k > 1) continue;
      yaw = Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz);
      b.rotbox(2, Math.sin(a) * rx * 0.78 * sc, h0, Math.cos(a) * rz * 0.78 * sc, 0.98 * sc, 0.5, 0.42, 0, yaw, 0, k & 1 ? '#bfa97b' : '#d3bf93', 0);
    }
  }
  for (i = -3; i <= 3; i++) b.box(2, i * 0.7, 0.2, 0, 0.1, 0.1, 3.9 * Math.sqrt(Math.max(0.05, 1 - Math.pow(i * 0.7 / 3.2, 2))), '#8f7b55', 0, 1);
  sn(b, 0, 4.58, 0, 4.0, 2.7, 0.08);
});

reg('burj', function (b) {
  var i, j, y = 0.5, n = 13, Gc = ['#86a8c8', '#7a9cbd', '#9ab6d1'], Sl = '#cfd8e0', rr, w, h, a, ends = [8, 10, 12];
  b.box(0, 0, 0.25, 0, 5.4, 0.5, 4.4, '#cfd6dd', 0, 2, 16); sn(b, 1.8, 0.52, 1.2, 0.7, 0.5, 0.06);
  b.cyl(3, 0, 0.5, 0, 0.8, 0.8, 11.8, 6, '#7e9ebb', 0.04);
  for (i = 0; i < n; i++) {
    h = 1.0 - i * 0.015; w = 1.0 * (1 - i * 0.04);
    for (j = 0; j < 3; j++) {
      if (i > ends[j]) continue;
      a = j * PI * 2 / 3 + 0.3; rr = 2.1 * (1 - i * 0.065) + 0.25;
      b.rotbox(3, Math.sin(a) * rr * 0.5, y + h / 2, Math.cos(a) * rr * 0.5, w, h, rr, 0, a, 0, Gc[(i + j) % 3], 0.05);
      b.rotbox(2, Math.sin(a) * rr, y + h / 2, Math.cos(a) * rr, w * 0.16, h * 1.02, w * 0.16, 0, a, 0, Sl, 0.05);
      var a2 = a + 0.55 * (j % 2 ? 1 : -1);
      b.rotbox(3, Math.sin(a2) * rr * 0.35, y + h / 2, Math.cos(a2) * rr * 0.35, w * 0.55, h * 0.96, rr * 0.7, 0, a2, 0, Gc[(i + j + 1) % 3], 0.04);
    }
    b.cyl(2, 0, y + h - 0.04, 0, 0.58 * (1 - i * 0.03) + 0.1, 0.62 * (1 - i * 0.03) + 0.1, 0.09, 6, '#e4ebf1', 0.2);
    y += h * 0.92;
  }
  b.cyl(3, 0, y, 0, 0.34, 0.42, 1.2, 8, '#a8bdd0', 0.05); y += 1.2;
  b.cyl(2, 0, y, 0, 0.22, 0.3, 1.6, 8, '#d8dfe6', 0.1); y += 1.6; b.cyl(2, 0, y, 0, 0.12, 0.22, 1.6, 8, '#e1e7ec', 0.1); y += 1.6;
  b.cone(2, 0, y, 0, 0.12, 2.8, 8, '#eef2f5', 0.1); b.ball(2, 0, y + 2.8, 0, 0.06, '#ff5a4a', 1.4);
  for (i = 0; i < 12; i++) win(b, -0.5 + (i % 2) * 1.0, 1.0 + (i >> 1) * 0.12, 1.6, 0.18, 0.5, 0, i % 3 === 0);
});

reg('petronas', function (b) {
  var Gc = '#a9bfd3', St = '#d4dde5', St2 = '#b8c4ce', i, k, y, w, h, a, x;
  function tower(x0) {
    b.cyl(2, x0, 0, 0, 1.9, 2.0, 0.4, 16, '#cfd6dd', 0);
    var lv = [[0.4, 3.0, 1.9], [3.4, 2.6, 1.75], [6.0, 2.2, 1.55], [8.2, 1.8, 1.35], [10.0, 1.5, 1.15], [11.5, 1.1, 0.95], [12.6, 0.9, 0.75]];
    lv.forEach(function (l, li) {
      y = l[0]; h = l[1]; w = l[2];
      b.cyl(3, x0, y, 0, w * 0.92, w * 0.92, h, 8, Gc, 0.05);
      for (k = 0; k < 8; k++) { a = k * PI / 4 + PI / 8; b.cyl(2, x0 + Math.sin(a) * w * 0.96, y, Math.cos(a) * w * 0.96, 0.07, 0.07, h, 6, St, 0.1); }
      for (k = 0; k < 4; k++) { a = k * PI / 2; b.rotbox(3, x0 + Math.sin(a) * w * 0.55, y + h / 2, Math.cos(a) * w * 0.55, w * 0.7, h * 0.98, w * 0.95, 0, a, 0, Gc, 0.05); }
      var ny = y + h; b.cyl(2, x0, ny - 0.08, 0, w * 1.02, w * 1.02, 0.1, 8, St2, 0.1);
      for (k = 1; k < 5; k++) b.cyl(2, x0, y + h * k / 5, 0, w * 0.99, w * 0.99, 0.035, 8, St, 0.05);
    });
    b.cyl(2, x0, 13.5, 0, 0.5, 0.65, 0.4, 8, St, 0.1); b.cone(2, x0, 13.9, 0, 0.5, 0.9, 8, '#e8eef3', 0.15);
    b.cyl(2, x0, 14.8, 0, 0.04, 0.1, 1.6, 6, '#e8eef3', 0.1); b.ball(2, x0, 16.4, 0, 0.05, '#ff5a4a', 1.2);
  }
  tower(-2.3); tower(2.3);
  b.box(3, 0, 8.6, 0, 3.0, 0.9, 0.6, '#9fb6cb', 0.08, 1); b.box(2, 0, 9.12, 0, 3.0, 0.1, 0.7, St, 0.1, 1); b.box(2, 0, 8.1, 0, 3.0, 0.1, 0.7, St, 0.1, 1);
  line(b, -1.4, 8.1, 0, -0.55, 6.5, 0, 0.13, St2); line(b, 1.4, 8.1, 0, 0.55, 6.5, 0, 0.13, St2);
});
function archFace(b, cx, y0, hw, hh, c, seg, thick, gi, z) {
  var k, a0, a1, rise = hh - hw, rr = hw - thick / 2; z = z || 0;
  b.box(gi, cx - hw + thick / 2, y0 + rise / 2, z, thick, rise, 0.1, c, 0, 1); b.box(gi, cx + hw - thick / 2, y0 + rise / 2, z, thick, rise, 0.1, c, 0, 1);
  for (k = 0; k < seg; k++) { a0 = k / seg * PI; a1 = (k + 1) / seg * PI; line(b, cx + Math.cos(a0) * rr, y0 + rise + Math.sin(a0) * rr, z, cx + Math.cos(a1) * rr, y0 + rise + Math.sin(a1) * rr, z, thick, c); }
}
reg('arc', function (b) {
  var S = '#d9cdb2', S2 = '#c9bc9e', S3 = '#e6dcc3', D = '#2d2a28', Br = '#a99a78', s, i, f;
  b.box(2, 0, 0.1, 0, 5.8, 0.2, 4.0, S2, 0, 1); b.box(2, 0, 0.3, 0, 5.4, 0.2, 3.6, S3, 0, 1);
  for (s = -1; s <= 1; s += 2) b.box(0, s * 1.8, 2.9, 0, 1.5, 4.8, 2.9, S, 0, 1.4, 16);
  b.box(2, 0, 1.5, 0, 2.1, 2.0, 3.05, D, 0, 1); disc(b, 2, 0, 2.5, 0, 1.05, 3.05, D, 0); b.box(0, 0, 4.4, 0, 2.2, 1.35, 3.1, S, 0, 1.4, 16);
  b.box(0, 0, 5.55, 0, 5.3, 1.0, 3.2, S, 0, 1.6, 16); b.box(2, 0, 5.0, 0, 5.5, 0.16, 3.4, S3, 0, 1);
  b.box(2, 0, 6.14, 0, 5.6, 0.22, 3.5, S3, 0, 1); b.box(2, 0, 6.35, 0, 5.4, 0.22, 3.3, S2, 0, 1);
  b.box(0, 0, 6.8, 0, 5.2, 0.7, 3.1, S, 0, 1.4, 16); b.box(2, 0, 7.2, 0, 5.5, 0.14, 3.4, S3, 0, 1);
  for (f = 0; f < 4; f += 2) b.face(f, function () {
    b.box(2, 0, 4.25, 1.46, 2.3, 0.3, 0.1, S3, 0, 1);
    for (i = -3; i <= 3; i++) b.cyl(2, i * 0.62, 5.05, 1.62, 0.13, 0.13, 0.9, 8, S3, 0);
    b.box(2, 0, 5.52, 1.65, 4.3, 0.04, 0.05, S2, 0, 1);
    for (s = -1; s <= 1; s += 2) {
      b.box(2, s * 1.8, 3.1, 1.5, 1.1, 2.6, 0.1, Br, 0, 1); b.box(2, s * 1.8, 3.1, 1.56, 0.8, 2.3, 0.05, S3, 0, 1);
      b.ball(2, s * 1.8, 3.6, 1.62, 0.28, '#c9b88f', 0); b.box(2, s * 1.8, 2.2, 1.6, 0.14, 1.0, 0.1, S2, 0, 1); b.box(2, s * 1.8, 4.3, 1.55, 1.2, 0.3, 0.12, S2, 0, 1);
    }
    archFace(b, 0, 0.5, 1.2, 3.75, S3, 12, 0.14, 2, 1.62);
  });
  for (f = 1; f < 4; f += 2) b.face(f, function () { b.box(2, 0, 2.8, 2.62, 1.0, 1.7, 0.06, S3, 0, 1); b.box(3, 0, 2.2, 2.66, 0.7, 1.1, 0.05, D, 0, 1); archFace(b, 0, 2.7, 0.35, 0.9, D, 8, 0.16, 3, 2.66); });
  for (i = 0; i < 6; i++) { var sx = -2.0 + i * 0.8; b.box(2, sx, 6.1, 1.52, 0.2, 0.15, 0.05, S2, 0, 1); }
  b.ball(2, 0, 0.55, 0, 0.18, '#ffd98f', 1.4);
  sn(b, 0, 7.3, 0, 2.6, 1.5, 0.07);
});

reg('towerbridge', function (b) {
  var S = '#b8b2a4', S2 = '#a39d8f', Bl = '#3a68ad', Bl2 = '#5b86c4', Rf = '#4a6a8a', s, i, j, t, xx, yy, X;
  b.box(2, 0, 0.6, 0, 20, 0.5, 2.2, '#8d97a6', 0, 2); b.box(2, 0, 0.92, 0, 20, 0.14, 2.3, Bl, 0, 1);
  for (i = -9; i <= 9; i++) if (Math.abs(i) > 3.5) { b.box(2, i, 1.2, 1.05, 0.05, 0.4, 0.05, Bl2, 0, 1); b.box(2, i, 1.2, -1.05, 0.05, 0.4, 0.05, Bl2, 0, 1); }
  b.box(2, 0, 1.4, 1.05, 20, 0.05, 0.05, Bl2, 0, 1); b.box(2, 0, 1.4, -1.05, 20, 0.05, 0.05, Bl2, 0, 1);
  for (s = -1; s <= 1; s += 2) {
    X = s * 2.7;
    b.box(0, X, 0.45, 0, 2.7, 0.9, 2.7, S2, 0, 1.4, 16);
    b.box(0, X, 3.9, 0, 2.0, 6.6, 2.0, S, 0, 1.6, 16);
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) b.box(2, X + i * 0.98, 3.9, 0.98 * j, 0.22, 6.6, 0.22, S2, 0, 1);
    for (i = 0; i < 5; i++) { win(b, X, 1.9 + i * 1.1, 1.02, 0.3, 0.55, 0, i % 2); win(b, X, 1.9 + i * 1.1, -1.02, 0.3, 0.55, 0, i % 2); }
    for (i = 0; i < 3; i++) { gl(b, X + 1.02, 2.3 + i * 1.3, 0, 0.04, 0.6, 0.3, '#2e3140'); gl(b, X - 1.02, 2.3 + i * 1.3, 0, 0.04, 0.6, 0.3, '#2e3140'); }
    b.box(2, X, 7.3, 0, 2.3, 0.3, 2.3, S2, 0, 1); b.box(2, X, 7.6, 0, 2.15, 0.28, 2.15, S, 0, 1);
    b.box(2, X, 5.05, 1.0, 1.4, 0.12, 0.08, S2, 0, 1); b.box(2, X, 5.05, -1.0, 1.4, 0.12, 0.08, S2, 0, 1);
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) { b.cyl(2, X + i * 0.95, 7.4, j * 0.95, 0.2, 0.2, 0.9, 8, S, 0); b.cone(2, X + i * 0.95, 8.3, j * 0.95, 0.28, 0.9, 8, Rf, 0.05); }
    b.cone(2, X, 7.88, 0, 0.9, 2.0, 4, Rf, 0.05, PI / 4); b.cone(2, X, 9.8, 0, 0.1, 0.6, 6, '#c9a64a', 0.3);
    sn(b, X, 7.9, 0, 1.2, 1.2, 0.05);
  }
  b.box(2, 0, 5.6, 0, 3.4, 0.3, 1.3, Bl, 0, 1); b.box(2, 0, 5.82, 0, 3.4, 0.07, 1.4, Bl2, 0, 1);
  for (i = -6; i <= 6; i++) { b.box(2, i * 0.25, 6.1, 0.62, 0.04, 0.5, 0.04, Bl2, 0, 1); b.box(2, i * 0.25, 6.1, -0.62, 0.04, 0.5, 0.04, Bl2, 0, 1); }
  b.box(2, 0, 6.36, 0.62, 3.4, 0.05, 0.05, Bl2, 0, 1); b.box(2, 0, 6.36, -0.62, 3.4, 0.05, 0.05, Bl2, 0, 1);
  for (s = -1; s <= 1; s += 2) for (j = -1; j <= 1; j += 2) {
    var px = -1e9, py = 0;
    for (t = 0; t <= 1.001; t += 0.1) {
      xx = s * (3.7 + 6.4 * t); yy = 1.3 + 4.5 * Math.pow(1 - t, 1.8);
      if (px > -1e8) line(b, px, py, j * 0.75, xx, yy, j * 0.75, 0.085, Bl);
      if (t > 0.05 && t < 0.99) line(b, xx, yy, j * 0.75, xx, 1.3, j * 0.75, 0.035, Bl2);
      px = xx; py = yy;
    }
  }
});

reg('domerock', function (b) {
  var Tl = '#2e7fb8', Tl2 = '#3f9bd2', W = '#f4efe4', Gd = '#f0c248', i, a, ax, az, w, wx, wz, N = 8, R = 3.1;
  b.cyl(0, 0, 0, 0, 8.0, 8.4, 0.3, 28, '#e6dcc4', 0); b.cyl(0, 0, 0.3, 0, 5.6, 5.8, 0.3, 28, '#e0d6bc', 0); sn(b, 0, 0.62, 0, 5.0, 5.0, 0.08);
  for (i = 0; i < 8; i++) { a = i * PI / 4 + PI / 8; b.rotbox(2, Math.sin(a) * 6.8, 0.65, Math.cos(a) * 6.8, 0.9, 0.7, 0.6, 0, a, 0, '#d8ccb0', 0); }
  for (i = 0; i < 8; i++) {
    a = i * PI / 4;
    b.cyl(2, Math.sin(a) * 5.0, 0.62, Math.cos(a) * 5.0, 0.09, 0.09, 1.0, 6, '#e8dfc8', 0);
    b.cyl(2, Math.sin(a + PI / 8) * 5.0, 0.62, Math.cos(a + PI / 8) * 5.0, 0.09, 0.09, 1.0, 6, '#e8dfc8', 0);
    b.rotbox(2, Math.sin(a + PI / 16) * 5.0, 1.72, Math.cos(a + PI / 16) * 5.0, 1.95, 0.12, 0.16, 0, a + PI / 16, 0, '#e8dfc8', 0);
  }
  b.cyl(0, 0, 0.62, 0, R, R + 0.05, 1.55, 8, W, 0, 1, 16);
  for (i = 0; i < N; i++) {
    a = i * PI / 4 + PI / 8; ax = Math.sin(a) * R * 0.93; az = Math.cos(a) * R * 0.93;
    b.rotbox(2, ax, 1.0, az, 2.0, 0.7, 0.1, 0, a, 0, Tl, 0.05); b.rotbox(2, ax, 1.75, az, 2.0, 0.55, 0.1, 0, a, 0, Tl2, 0.05);
    for (w = -1; w <= 1; w++) { wx = ax + Math.cos(a) * w * 0.52; wz = az - Math.sin(a) * w * 0.52; b.rotbox(3, wx, 1.1, wz, 0.3, 0.5, 0.05, 0, a, 0, '#1f3a5a', 0); b.rotbox(2, wx, 1.4, wz, 0.34, 0.06, 0.08, 0, a, 0, W, 0); }
  }
  b.cyl(2, 0, 2.15, 0, R * 1.04, R * 1.04, 0.14, 8, '#e8d9a0', 0.05);
  b.cyl(2, 0, 2.29, 0, 2.15, 2.4, 0.4, 16, Tl, 0.05);
  b.cyl(2, 0, 2.69, 0, 2.2, 2.2, 0.1, 16, W, 0);
  b.cyl(2, 0, 2.79, 0, 2.0, 2.15, 1.1, 16, '#cdd6dc', 0.05);
  for (i = 0; i < 16; i++) { a = i / 16 * PI * 2; b.rotbox(3, Math.sin(a) * 2.07, 3.35, Math.cos(a) * 2.07, 0.34, 0.55, 0.05, 0, a, 0, '#2e4a6a', 0.05); b.rotbox(2, Math.sin(a) * 2.1, 3.35, Math.cos(a) * 2.1, 0.07, 0.8, 0.07, 0, a, 0, W, 0); }
  b.cyl(2, 0, 3.89, 0, 2.15, 2.15, 0.12, 16, Gd, 0.3);
  b.dome(2, 0, 4.0, 0, 2.15, 1.25, '#e0a820', 0.3);
  b.cyl(2, 0, 5.2, 0, 0.3, 0.3, 0.14, 8, '#d8a82c', 0.3); b.ball(2, 0, 5.45, 0, 0.18, Gd, 0.5); b.cone(2, 0, 5.55, 0, 0.1, 0.9, 6, Gd, 0.5);
  sn(b, 0, 5.1, 0, 0.5, 0.5, 0.1);
});

reg('kuwait', function (b) {
  var Bl = '#2b78c8', Bl2 = '#e8f1f8', Gn = '#3d9a7a', k, a;
  function tower(x, H, bulbY, br, topY, tr) {
    var q;
    b.cyl(2, x, 0, 0, 0.5, 0.8, bulbY, 12, '#cfd6dd', 0); b.cone(2, x, bulbY, 0, 0.5, H - bulbY, 12, '#b9c3cc', 0.05);
    b.cyl(2, x, 0.6, 0, 0.85, 0.85, 0.12, 14, '#e8edf1', 0.05);
    b.ball(3, x, bulbY, 0, br, Bl, 0.1);
    for (k = 0; k < 10; k++) { q = br * Math.sqrt(Math.max(0.02, 1 - Math.pow(k * 0.2 - 0.9, 2))) * 1.01; b.cyl(2, x, bulbY - br * 0.9 + k * br * 0.2, 0, q, q, 0.045, 18, k & 1 ? Bl2 : Gn, 0.15); }
    for (k = 0; k < 6; k++) { a = k * PI / 3; b.cyl(2, x + Math.sin(a) * br * 0.99, bulbY - br * 0.1, Math.cos(a) * br * 0.99, 0.03, 0.03, br * 0.2, 4, '#e8f1f8', 0.1); }
    b.cyl(2, x, bulbY + br * 0.98, 0, br * 0.3, br * 0.12, 0.2, 10, '#cfd6dd', 0);
    b.cyl(2, x, topY - tr, 0, tr * 1.1, tr * 1.1, 0.1, 12, '#cfd6dd', 0); b.ball(3, x, topY, 0, tr, Bl, 0.1);
    for (k = 0; k < 5; k++) b.cyl(2, x, topY - tr * 0.7 + k * tr * 0.35, 0, tr * 0.98, tr * 0.98, 0.035, 14, k & 1 ? Bl2 : Gn, 0.15);
    b.cone(2, x, topY + tr * 0.6, 0, 0.12, 1.6, 6, '#d8dee4', 0.1); b.ball(2, x, topY + tr * 0.6 + 1.6, 0, 0.05, '#ff5a4a', 1.3);
  }
  tower(-1.6, 11.2, 6.4, 1.1, 9.6, 0.42); tower(1.6, 8.8, 4.4, 0.9, 7.4, 0.36);
  b.cyl(2, 3.4, 0, 0, 0.14, 0.26, 7.5, 8, '#e0e6ec', 0); b.cone(2, 3.4, 7.5, 0, 0.14, 1.4, 8, '#e0e6ec', 0.1); b.ball(2, 3.4, 7.5, 0, 0.18, '#ff5a4a', 0.6);
  b.cyl(0, 0, 0, 0.5, 4.8, 5.4, 0.26, 24, '#e0dcd0', 0); sn(b, 0, 0.3, 0.5, 4.2, 1.7, 0.05);
});
})(window.SR = window.SR || {});
