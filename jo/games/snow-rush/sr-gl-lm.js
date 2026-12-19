/* Snow Rush WebGL — landmark models (procedural, low-poly). T.landmark(id) -> {geo, H, tris}. Local frame: +z faces the road, base at y=0. */
(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm; if (!T3 || !M || !M.town) return;
var T = M.town, HB = M.HB, PI = Math.PI, SN = '#f5f9ff', cache = {}, B = {};
/* groups: 0 plaster (tinted), 2 neutral grain (exact colours) */
function sn(b, x, y, z, rx, rz, ry) { b.lump(x, y, z, rx, ry || 0.06, rz); }
function col(b, x, y0, z, h, r, c, seg) { b.cyl(2, x, y0, z, r, r, h, seg || 8, c, 0); }
function step(b, w, d, hs, n, c, y0) { var i; y0 = y0 || 0; for (i = 0; i < n; i++) b.box(0, 0, y0 + hs * (i + 0.5), 0, w - i * 0.5, hs, d - i * 0.5, c, 0, 1.6, 16); return y0 + hs * n; }
function ring(b, cx, cz, r, n, fn) { var i; for (i = 0; i < n; i++) { var a = i / n * PI * 2; fn(cx + Math.sin(a) * r, cz + Math.cos(a) * r, a, i); } }
function win(b, x, y, z, w, h, side, lit) { b.box(2, x, y, z, side ? 0.03 : w, h, side ? w : 0.03, lit ? '#ffd98f' : '#3d4a60', lit ? 1 : 0.05, 0.5); }
function onion(b, x, y0, z, r, c, tip) { b.cyl(2, x, y0, z, r * 0.55, r * 0.55, r * 0.35, 8, '#f2ede2', 0); b.geo(2, new T3.SphereGeometry(1, 10, 8), x, y0 + r * 0.35 + r * 0.55, z, r, r * 0.95, r, 0, 0, 0, c, 0, 1); b.cone(2, x, y0 + r * 1.35, z, r * 0.3, r * 0.7, 8, c, 0); b.ball(2, x, y0 + r * 2.1, z, r * 0.09, tip || '#e8c65a', 0.4); }
function minaret(b, x, z, h, r, c, cap, seg) { b.cyl(2, x, 0, z, r, r * 1.15, h, seg || 8, c, 0); b.cyl(2, x, h * 0.8, z, r * 1.5, r * 1.5, 0.12, seg || 8, '#d8cba8', 0); b.cone(2, x, h, z, r * 1.2, r * 3.2, seg || 8, cap, 0); b.ball(2, x, h + r * 3.3, z, r * 0.25, '#e8c65a', 0.4); }
function gabled(b, gi, y0, y1, hw, hl, c) { b.frus(gi, y0, y1, hw, hl, hw, 0.02, c, 1.2); }
function reg(id, fn) { B[id] = fn; }
function lineBox(b, x0, y0, z0, x1, y1, z1, t, c) { var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dx, dy, dz), ry = Math.atan2(dx, dz), rx = -Math.asin(dy / L); b.rotbox(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, t, t, L, rx, ry, 0, c, 0); }
T.LM = { sn: sn, col: col, step: step, ring: ring, win: win, onion: onion, minaret: minaret, gabled: gabled, reg: reg, line: lineBox };

/* ---- Amman ---- */
reg('romanTheatre', function (b) {
  var i, a, r, S = '#d9c29a', z0 = 3.2;
  b.box(0, 0, 0.05, 0.3, 13, 0.1, 9, '#e8e8f0', 0, 3, 16);
  for (i = 0; i < 7; i++) { r = 1.6 + i * 0.5; for (a = -1.35; a <= 1.36; a += 0.27) { b.rotbox(2, Math.sin(a) * r * 1.2, 0.2 + i * 0.26, z0 - Math.cos(a) * r, 0.55 * r / 1.8 + 0.2, 0.26 * (i + 1) + 0.1, 0.5, 0, -a, 0, i & 1 ? '#d2b88c' : S, 0); } }
  b.box(2, 0, 0.55, z0 + 0.9, 7.2, 1.1, 0.5, '#cdb48a', 0, 1, 16);
  for (i = -3; i <= 3; i++) { col(b, i * 1.05, 1.1, z0 + 0.9, 1.5, 0.2, '#e4d2ac'); }
  b.box(2, 0, 2.7, z0 + 0.9, 7.6, 0.3, 0.6, '#d9c29a', 0, 1, 16); sn(b, 0, 2.88, z0 + 0.9, 3.6, 0.3, 0.1);
  for (i = 0; i < 7; i++) sn(b, Math.sin((i - 3) * 0.4) * (1.6 + i * 0.5) * 1.2, 0.2 + i * 0.26 + 0.2, z0 - Math.cos((i - 3) * 0.4) * (1.6 + i * 0.5), 0.5, 0.3, 0.07);
});
reg('hercules', function (b) {
  var i, S = '#e6d3ae'; step(b, 7, 4.4, 0.25, 3, '#d8c49a');
  for (i = 0; i < 6; i++) { col(b, -2.5 + i, 0.75, 1.3, 2.8, 0.27, S, 10); b.box(2, -2.5 + i, 0.8, 1.3, 0.62, 0.12, 0.62, '#d4c094', 0, 1); b.box(2, -2.5 + i, 3.6, 1.3, 0.7, 0.28, 0.7, '#cdb68a', 0, 1); }
  for (i = 0; i < 3; i++) { col(b, -2.5, 0.75, -0.2 - i * 0.9, 2.8, 0.27, S, 10); col(b, 2.5, 0.75, -0.2 - i * 0.9, 2.8, 0.27, S, 10); }
  b.box(2, -1.3, 3.9, 1.3, 4.1, 0.4, 0.8, '#d4bf94', 0, 1, 16); sn(b, -1.3, 4.12, 1.3, 2, 0.4, 0.1); sn(b, 0, 0.78, 2.4, 3, 0.4, 0.12);
});
/* ---- Muscat ---- */
reg('qaboos', function (b) {
  var i, S = '#efe4cc', G = '#e8c65a', x;
  step(b, 15, 12, 0.18, 2, '#e8dcc0');
  b.box(0, 0, 1.2, 0, 6, 2.1, 5, S, 0, 2.2, 16); b.box(2, 0, 2.3, 0, 6.3, 0.25, 5.3, '#d9c9a2', 0, 1, 16);
  b.cyl(2, 0, 2.4, 0, 1.5, 1.8, 1.2, 16, '#f6edd8', 0); b.dome(2, 0, 3.55, 0, 1.55, 0.9, '#e8c065', 0.12); sn(b, 0, 4.7, 0, 0.9, 0.9, 0.2); b.ball(2, 0, 5.1, 0, 0.12, G, 0.5);
  for (i = -3; i <= 3; i++) { b.box(0, i * 1.1, 0.8, 3.3, 0.5, 1.4, 0.5, S, 0, 1.6, 16); b.geo(2, new T3.CylinderGeometry(1, 1, 1, 10, 1), i * 1.1 + 0.55, 1.55, 3.3, 0.55, 0.5, 0.5, PI / 2, 0, 0, '#d9c9a2', 0, 1); }
  b.box(2, 0, 1.6, 3.3, 8, 0.2, 0.7, '#e6d8b8', 0, 1, 16); sn(b, 0, 1.76, 3.3, 3.9, 0.4, 0.07);
  minaret(b, -5.4, -4.2, 6.8, 0.38, '#f1e6cf', '#c9a35a', 8); minaret(b, 5.4, -4.2, 6.8, 0.38, '#f1e6cf', '#c9a35a', 8); minaret(b, -5.4, 3.8, 4.5, 0.32, '#f1e6cf', '#c9a35a', 8); minaret(b, 5.4, 3.8, 4.5, 0.32, '#f1e6cf', '#c9a35a', 8);
  for (x = -1; x <= 1; x += 2) { b.box(0, x * 4, 0.9, -3, 1.6, 1.6, 1.6, S, 0, 2, 16); b.dome(2, x * 4, 1.7, -3, 0.9, 0.85, '#e0d4b4', 0); }
  win(b, 0, 1.3, 2.52, 0.6, 1.0, 0, 1); win(b, -1.6, 1.3, 2.52, 0.6, 1.0, 0, 1); win(b, 1.6, 1.3, 2.52, 0.6, 1.0, 0, 1);
});
/* ---- Riyadh ---- */
reg('kingdom', function (b) {
  var G = '#aebfcc', i, y;
  b.box(0, 0, 0.5, 0, 3.4, 1, 2.4, '#8d9aa6', 0, 1.6, 16);
  b.box(2, 0, 5.2, 0, 2.6, 8.4, 1.9, G, 0.05, 1, 16);
  b.box(2, -0.6, 8.8, 0.0, 0.9, 2.6, 1.9, '#9fb2c2', 0.05, 1, 16); b.box(2, 0.6, 8.8, 0.0, 0.9, 2.6, 1.9, '#9fb2c2', 0.05, 1, 16);
  b.box(2, -0.95, 11, 0, 0.5, 2.4, 1.9, '#9fb2c2', 0.05, 1, 16); b.box(2, 0.95, 11, 0, 0.5, 2.4, 1.9, '#9fb2c2', 0.05, 1, 16);
  b.box(2, 0, 12.2, 0, 2.4, 0.28, 1.9, '#7e8d9a', 0.05, 1, 16); b.box(2, 0, 12.2, 1.0, 2.2, 0.08, 0.1, '#e0d8c8', 0.3, 1);
  b.box(2, 0, 8.5, 0, 2.6, 0.15, 1.95, '#788696', 0, 1, 16);
  for (y = 0.7; y < 11; y += 0.55) { b.box(2, 0, y + 0.8, 0.96, 2.5, 0.05, 0.02, '#6f7f8f', 0, 1); }
  for (i = 0; i < 6; i++) win(b, -1.05 + (i % 3) * 1.05, 2 + (i / 3 | 0) * 1.3, 0.98, 0.35, 0.5, 0, i % 3 === 1);
  b.box(2, 0, 0.12, 1.8, 3.8, 0.24, 1.2, '#cfcac0', 0, 1, 16); sn(b, 0, 0.26, 1.8, 1.8, 0.6, 0.06);
});
/* ---- Abu Dhabi ---- */
reg('zayed', function (b) {
  var i, W = '#faf8f2', x, z;
  step(b, 19, 14, 0.18, 2, '#ece9e2');
  b.box(0, 0, 1.4, -1, 7, 2.4, 5, W, 0, 2.6, 16); b.cyl(2, 0, 2.6, -1, 2.0, 2.2, 0.9, 20, W, 0); b.dome(2, 0, 3.5, -1, 2.0, 0.95, W, 0.08); sn(b, 0, 5.3, -1, 1.2, 1.2, 0.25); b.ball(2, 0, 5.55, -1, 0.14, '#e8c65a', 0.4); b.cone(2, 0, 5.3, -1, 0.05, 0.5, 4, '#e8c65a', 0.4);
  for (x = -1; x <= 1; x += 2) for (z = -1; z <= 1; z += 2) { if (z > 0 && false) continue; b.dome(2, x * 3.4, 2.5, -1 + z * 1.8, 0.8, 0.9, W, 0.05); b.cyl(2, x * 3.4, 2.1, -1 + z * 1.8, 0.75, 0.75, 0.45, 10, W, 0); }
  for (i = -5; i <= 5; i++) { b.box(0, i * 1.3, 0.7, 4.6, 0.26, 1.3, 0.5, W, 0, 1.6, 16); if (i < 5) { b.dome(2, i * 1.3 + 0.65, 1.38, 4.6, 0.62, 0.8, W, 0.05); } }
  b.box(2, 0, 1.45, 4.6, 14.2, 0.14, 0.7, '#e6e2d6', 0, 1, 16);
  for (x = -1; x <= 1; x += 2) { minaret(b, x * 8, 5.2, 9, 0.35, '#fbf9f4', '#e8e4da', 8); minaret(b, x * 8, -6, 9, 0.35, '#fbf9f4', '#e8e4da', 8); }
  for (i = -4; i <= 4; i++) win(b, i * 0.7, 1.5, 1.52, 0.35, 0.9, 0, i & 1);
});
/* ---- Dubai ---- */
reg('burj', function (b) {
  var i, k, S = ['#b8cce0', '#a9bfd6', '#9db6d0'], y = 0.5, h = [3.2, 2.6, 2.2, 1.8, 1.5, 1.2, 1], sc = [2.4, 2.0, 1.7, 1.45, 1.2, 0.95, 0.75];
  b.box(0, 0, 0.25, 0, 5, 0.5, 4, '#cfd6dd', 0, 2, 16); sn(b, 1.6, 0.52, 1.2, 0.7, 0.5, 0.06);
  for (i = 0; i < 7; i++) {
    for (k = 0; k < 3; k++) b.rotbox(2, 0, y + h[i] / 2, 0, sc[i], h[i], sc[i] * 0.42, 0, k * PI / 3 + i * 0.16, 0, S[(i + k) % 3], 0.06);
    b.box(2, 0, y + h[i] + 0.04, 0, sc[i] * 0.5, 0.1, sc[i] * 0.5, '#e8eef4', 0.2, 1); y += h[i] * 0.92;
  }
  b.cyl(2, 0, y, 0, 0.2, 0.32, 1.3, 8, '#c8d2dc', 0.05); y += 1.3; b.cone(2, 0, y, 0, 0.2, 3.2, 8, '#d8e0e8', 0.1); b.ball(2, 0, y + 3.2, 0, 0.06, '#ff5a4a', 1.4);
  for (i = 0; i < 14; i++) win(b, -0.4 + (i % 2) * 0.8, 1 + (i >> 1) * 1.3, 1.2, 0.3, 0.7, 0, i % 3 === 0);
});
/* ---- Kuwait ---- */
reg('kuwait', function (b) {
  var Bl = '#2b78c8', Wh = '#eef3f8', i;
  function tower(x, H, bulbY, br, topY, tr) {
    b.cyl(2, x, 0, 0, 0.5, 0.75, bulbY, 12, '#cfd6dd', 0); b.cone(2, x, bulbY, 0, 0.5, H - bulbY, 12, '#b9c3cc', 0.05);
    b.ball(2, x, bulbY, 0, br, Bl, 0.1); b.cyl(2, x, bulbY - br * 0.1, 0, br * 1.01, br * 1.01, br * 0.16, 14, Wh, 0.1); b.cyl(2, x, bulbY + br * 0.45, 0, br * 0.88, br * 0.88, br * 0.12, 14, Wh, 0.1); b.cyl(2, x, bulbY - br * 0.6, 0, br * 0.72, br * 0.72, br * 0.12, 14, Wh, 0.1);
    b.cyl(2, x, topY - tr, 0, tr * 1.1, tr * 1.1, 0.1, 12, '#cfd6dd', 0); b.ball(2, x, topY, 0, tr, Bl, 0.1); b.cyl(2, x, topY - 0.03, 0, tr * 1.01, tr * 1.01, 0.08, 12, Wh, 0.1);
    b.cone(2, x, topY + tr * 0.6, 0, 0.12, 1.5, 6, '#d8dee4', 0.1);
  }
  tower(-1.6, 11, 6.4, 1.1, 9.5, 0.42); tower(1.6, 8.8, 4.4, 0.9, 7.4, 0.36);
  b.cyl(2, 3.4, 0, 0, 0.14, 0.26, 7.5, 8, '#e0e6ec', 0); b.cone(2, 3.4, 7.5, 0, 0.14, 1.4, 8, '#e0e6ec', 0.1); b.ball(2, 3.4, 7.5, 0, 0.18, '#ff5a4a', 0.6);
  b.cyl(0, 0, 0, 0.5, 4.8, 5.4, 0.26, 24, '#e0dcd0', 0); sn(b, 0, 0.3, 0.5, 4.2, 1.7, 0.05);
});
/* ---- Doha ---- */
reg('aspire', function (b) {
  var i, y = 0, rs = [0.9, 0.82, 0.72, 0.64, 0.58, 0.55, 0.58, 0.66, 0.76, 0.9, 1.05], Wc = '#9fb3c4';
  b.cyl(0, 0, 0, 0, 2, 2.4, 0.5, 18, '#e0dcd0', 0); b.cyl(2, 0, 0.5, 0, 1.3, 1.6, 1.0, 16, '#b8c4ce', 0.03); sn(b, 0, 0.55, 0, 1.8, 1.8, 0.06);
  y = 1.4; for (i = 0; i < 11; i++) { b.cyl(2, 0, y, 0, rs[i], i ? rs[i - 1] : 1.2, 0.8, 12, i & 1 ? Wc : '#b4c6d6', i % 3 ? 0.05 : 0.2); y += 0.8; }
  b.cyl(2, 0, y, 0, 1.25, 1.1, 0.3, 14, '#6f7f8f', 0.05); b.cyl(2, 0, y + 0.3, 0, 1.0, 1.25, 0.5, 14, '#c0d0de', 0.2); b.cone(2, 0, y + 0.8, 0, 0.7, 2.2, 10, '#d9e2ea', 0.1); b.cone(2, 0, y + 2.9, 0, 0.1, 1.1, 6, '#f0a040', 1.2);
  for (i = 0; i < 12; i++) b.rotbox(2, Math.sin(i / 12 * PI * 2) * 0.82, 4.6, Math.cos(i / 12 * PI * 2) * 0.82, 0.05, 6.5, 0.05, 0.08 * Math.cos(i), 0, 0.08 * Math.sin(i), '#8396a8', 0);
});
/* ---- Manama ---- */
reg('bwtc', function (b) {
  var x, i, Wh = '#cfd7df', Sd = '#aab6c2';
  b.box(0, 0, 0.5, 0, 12, 1, 4.5, '#8a96a2', 0, 2, 16); sn(b, 0, 1.0, 1.7, 5.6, 1.4, 0.06);
  for (x = -1; x <= 1; x += 2) {
    b.frus(2, 1, 9.5, 1.1, 1.0, 0.16, 0.5, Wh, 1, 0.05, x * 3.0, 0); b.frus(2, 1, 9.5, 1.0, 0.9, 0.12, 0.4, Sd, 1, 0.0, x * 3.0 + 0.02, 0.1);
    for (i = 0; i < 6; i++) win(b, x * 3.0 + (i % 2 ? 0.45 : -0.45) * (1 - i * 0.12), 2 + i * 1.1, 0.99 - i * 0.07, 0.3, 0.55, 0, i % 3 === 0);
  }
  for (i = 0; i < 3; i++) {
    var y = 3.2 + i * 2.2; b.box(2, 0, y, 0, 6.0, 0.35, 0.8, '#b5c0cb', 0.05, 1, 16); b.cyl(2, 0, y, 0.5, 0.1, 0.1, 0.9, 6, '#d8dde2', 0);
    [0, 2.1, 4.2].forEach(function (a) { b.rotbox(2, Math.sin(a) * 0.55, y + 0.95 + Math.cos(a) * 0.55, 0.55, 0.1, 1.1, 0.04, 0, 0, a, '#f2f4f6', 0); });
  }
  b.cyl(2, -3, 9.5, 0, 0.04, 0.12, 1.4, 6, '#dde3e8', 0); b.cyl(2, 3, 9.5, 0, 0.04, 0.12, 1.4, 6, '#dde3e8', 0);
});
T.LM.B = B;
})(window.SR = window.SR || {});
