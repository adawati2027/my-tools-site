(function (SR) {
'use strict';
var TAU = Math.PI * 2, PI = Math.PI;
function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgb(a) { return 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')'; }
function ss(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }

var KEYS = ['skyT', 'skyB', 'mF', 'mN', 'gA', 'gB', 'rA', 'rB', 'bank', 'fog', 'tint', 'sun', 'cap'];
var RAW = [
  { skyT: '#3a8fff', skyB: '#bfe9ff', mF: '#a6bfee', mN: '#86a3dc', gA: '#f1f8ff', gB: '#e1eefb', rA: '#ffffff', rB: '#e9f4ff', bank: '#9bbfe9', fog: '#cdeaff', tint: '#ffffff', sun: '#fff1b0', cap: '#ffffff', sunA: 1, starA: 0, sunY: 0.26, cloud: 0.8 },
  { skyT: '#3b2a78', skyB: '#ff9566', mF: '#9a78b8', mN: '#7a5c9e', gA: '#ffe9e2', gB: '#f4d3dc', rA: '#fff3ee', rB: '#f6dbe0', bank: '#c48ab0', fog: '#ffb48f', tint: '#ffc9b0', sun: '#ffd27a', cap: '#ffe6ee', sunA: 1, starA: 0.15, sunY: 0.07, cloud: 0.55 },
  { skyT: '#050a22', skyB: '#1d2d6b', mF: '#33458a', mN: '#26356f', gA: '#b9ccf2', gB: '#a6bce8', rA: '#d3e2ff', rB: '#bdd0f7', bank: '#4c68b0', fog: '#1d2d6b', tint: '#8196d8', sun: '#e8efff', cap: '#c9d8ff', sunA: 0.0, starA: 1, sunY: 0.2, cloud: 0.15 }
];
var MAPS = {
  aurora: [
    { skyT: '#1d4e89', skyB: '#9fe6d8', mF: '#7fb8c8', mN: '#5f9fb5', gA: '#eefcf8', gB: '#d7f3ec', rA: '#ffffff', rB: '#e3faf4', bank: '#7cc2b8', fog: '#b5eee2', tint: '#e6fff8', sun: '#e8ffd0', cap: '#ffffff', sunA: 1, starA: 0.1, sunY: 0.26, cloud: 0.6 },
    { skyT: '#1b1f5e', skyB: '#58d6a6', mF: '#5a7fb8', mN: '#456aa0', gA: '#e3f8ff', gB: '#c8ecf5', rA: '#effcff', rB: '#d4f2f6', bank: '#4aa7a0', fog: '#6fe0b8', tint: '#b8ffe0', sun: '#c8ffb0', cap: '#e0fff4', sunA: 1, starA: 0.4, sunY: 0.08, cloud: 0.4 },
    { skyT: '#020a1c', skyB: '#0e5a55', mF: '#1f5f78', mN: '#174a62', gA: '#b4e8e0', gB: '#9fdcd6', rA: '#cff7f0', rB: '#b6ece6', bank: '#238a82', fog: '#0e5a55', tint: '#74e8c8', sun: '#d8fff0', cap: '#bff5ea', sunA: 0, starA: 1, sunY: 0.2, cloud: 0.1 }
  ],
  gold: [
    { skyT: '#f08a2c', skyB: '#ffe3a0', mF: '#d9a27a', mN: '#c0865f', gA: '#fff6e6', gB: '#f9e6c8', rA: '#fffaf0', rB: '#fbebd0', bank: '#e0a070', fog: '#ffd9a0', tint: '#ffe9c4', sun: '#fff0b0', cap: '#fffaf0', sunA: 1, starA: 0, sunY: 0.2, cloud: 0.6 },
    { skyT: '#5a1f5e', skyB: '#ff7a3c', mF: '#a8587a', mN: '#8a4668', gA: '#ffe8d8', gB: '#f8cdb8', rA: '#fff1e4', rB: '#f8d6c0', bank: '#c8607a', fog: '#ff8f50', tint: '#ffb890', sun: '#ffc860', cap: '#ffe0d0', sunA: 1, starA: 0.2, sunY: 0.06, cloud: 0.5 },
    { skyT: '#1a0a2e', skyB: '#7a2a52', mF: '#5a3070', mN: '#462660', gA: '#d8c0e8', gB: '#c8a8dc', rA: '#ead8f6', rB: '#d6bce8', bank: '#7a3a8a', fog: '#7a2a52', tint: '#c898e0', sun: '#ffd8f0', cap: '#e0c8f2', sunA: 0, starA: 1, sunY: 0.2, cloud: 0.15 }
  ],
  summit: [
    { skyT: '#24408f', skyB: '#b8d4ff', mF: '#8fa4d8', mN: '#7288c4', gA: '#f2f5ff', gB: '#dfe6fb', rA: '#ffffff', rB: '#e8eeff', bank: '#8a9fd6', fog: '#c6d8ff', tint: '#eef2ff', sun: '#f4f0ff', cap: '#ffffff', sunA: 1, starA: 0.1, sunY: 0.28, cloud: 0.7 },
    { skyT: '#1a1650', skyB: '#8a7fe0', mF: '#6a6cb8', mN: '#54569e', gA: '#ecebff', gB: '#d6d4f6', rA: '#f5f3ff', rB: '#dedcf8', bank: '#6e68b8', fog: '#8f86e4', tint: '#d8d2ff', sun: '#ffe2f2', cap: '#ece8ff', sunA: 1, starA: 0.4, sunY: 0.08, cloud: 0.45 },
    { skyT: '#03061a', skyB: '#16245e', mF: '#27387e', mN: '#1d2c68', gA: '#aebbe8', gB: '#9aa9dc', rA: '#c8d4f8', rB: '#b2c0ee', bank: '#34479a', fog: '#16245e', tint: '#7c8ee0', sun: '#dfe6ff', cap: '#bccaff', sunA: 0, starA: 1, sunY: 0.2, cloud: 0.12 }
  ]
};
var XM = {"summit1":[{"sunA":1,"starA":0.1,"sunY":0.28,"cloud":0.5,"skyT":"#0b6aa6","skyB":"#c9f3ff","mF":"#7ec8dc","mN":"#55aac8","gA":"#ebfdff","gB":"#cdf1f9","rA":"#f6ffff","rB":"#d6f5fc","bank":"#5fc0de","fog":"#cff4ff","tint":"#e4fbff","sun":"#fffbe6","cap":"#ffffff"},{"sunA":1,"starA":0.35,"sunY":0.08,"cloud":0.35,"skyT":"#0a4677","skyB":"#7fd6ea","mF":"#4f9fc0","mN":"#3d86ab","gA":"#dff6ff","gB":"#c2e6f3","rA":"#eefcff","rB":"#cfeefa","bank":"#3f9ec4","fog":"#86d8ec","tint":"#cdeeff","sun":"#ffeec8","cap":"#eafcff"},{"sunA":0,"starA":1,"sunY":0.2,"cloud":0.1,"skyT":"#021a2e","skyB":"#0b4166","mF":"#1b5c86","mN":"#144a70","gA":"#9fd3e6","gB":"#86bfd6","rA":"#bfe6f5","rB":"#a3d3e8","bank":"#1f6f9a","fog":"#0b4166","tint":"#6fb8dc","sun":"#dff4ff","cap":"#b6e4f6"}],"summit2":[{"sunA":0.5,"starA":0.1,"sunY":0.28,"cloud":1,"skyT":"#3c4858","skyB":"#b3bfcc","mF":"#7d8a9c","mN":"#66748a","gA":"#e9edf2","gB":"#d2d9e2","rA":"#f3f6f9","rB":"#dde3ea","bank":"#7a8aa0","fog":"#c2ccd8","tint":"#dfe6ee","sun":"#f0f4f8","cap":"#f8fafc"},{"sunA":0.4,"starA":0.25,"sunY":0.1,"cloud":0.9,"skyT":"#262c44","skyB":"#7b84a2","mF":"#555e80","mN":"#454e70","gA":"#dadfec","gB":"#c3cadc","rA":"#e8ecf6","rB":"#ced5e6","bank":"#5a6488","fog":"#7b84a2","tint":"#c6cce0","sun":"#e6e2f2","cap":"#e4e8f4"},{"sunA":0,"starA":0.7,"sunY":0.2,"cloud":0.6,"skyT":"#080b16","skyB":"#222a44","mF":"#2a3352","mN":"#20284a","gA":"#a2abc4","gB":"#8f99b6","rA":"#bcc5dc","rB":"#a6b0ca","bank":"#313c62","fog":"#222a44","tint":"#7d88ac","sun":"#d8deef","cap":"#b4bedb"}],"summit3":[{"sunA":1,"starA":0.05,"sunY":0.28,"cloud":0.55,"skyT":"#5c1c12","skyB":"#ff9a60","mF":"#a8523c","mN":"#8c3e2e","gA":"#f7e7df","gB":"#ead0c4","rA":"#fff1ea","rB":"#f1d9cd","bank":"#b6573b","fog":"#ffb086","tint":"#ffd2b2","sun":"#ffb464","cap":"#fff1e6"},{"sunA":1,"starA":0.3,"sunY":0.08,"cloud":0.4,"skyT":"#3a0e22","skyB":"#e8643e","mF":"#7c2f3a","mN":"#652632","gA":"#efd3cc","gB":"#dbb8b2","rA":"#f8e3de","rB":"#e5c4be","bank":"#8a3440","fog":"#e8643e","tint":"#ffb296","sun":"#ff9a52","cap":"#ffe0d2"},{"sunA":0.35,"starA":0.6,"sunY":0.16,"cloud":0.3,"skyT":"#12040c","skyB":"#4c161c","mF":"#4a1a24","mN":"#3a141c","gA":"#c5a09c","gB":"#ad8682","rA":"#dcbab5","rB":"#c4a09b","bank":"#5e2430","fog":"#4c161c","tint":"#c07060","sun":"#ff7a3c","cap":"#e8c4bc"}],"summit4":[{"sunA":0.6,"starA":0.8,"sunY":0.2,"cloud":0.25,"skyT":"#0b0a26","skyB":"#4a2f8e","mF":"#3f3487","mN":"#31286f","gA":"#d8d2ff","gB":"#bcb4f0","rA":"#e8e4ff","rB":"#cbc5f6","bank":"#4a3da0","fog":"#5a44ad","tint":"#b4a6ff","sun":"#e8d8ff","cap":"#ded8ff"},{"sunA":0.7,"starA":0.9,"sunY":0.1,"cloud":0.2,"skyT":"#0a0624","skyB":"#5a2a9a","mF":"#3a2a80","mN":"#2c2068","gA":"#cfc6f6","gB":"#b2a8e6","rA":"#e0d8fc","rB":"#c0b6ee","bank":"#40309a","fog":"#5a2a9a","tint":"#ac92ff","sun":"#ffc6f0","cap":"#d8ccff"},{"sunA":0,"starA":1,"sunY":0.2,"cloud":0.05,"skyT":"#000007","skyB":"#0a0a3a","mF":"#161a5c","mN":"#10134a","gA":"#8f86d8","gB":"#7b72c6","rA":"#aaa2ec","rB":"#978edc","bank":"#1c2070","fog":"#0a0a3a","tint":"#6a5ed0","sun":"#c8b8ff","cap":"#a6a0f0"}]};
for (var xk in XM) MAPS[xk] = XM[xk];
function parseRaw(raw) { return raw.map(function (r) { var o = {}; KEYS.forEach(function (k) { o[k] = hex(r[k]); }); o.sunA = r.sunA; o.starA = r.starA; o.sunY = r.sunY; o.cloud = r.cloud; return o; }); }
var PARSED = parseRaw(RAW);
function setMap(id) { PARSED = parseRaw(MAPS[id] || RAW); }
var T = { names: ['day', 'dusk', 'night'] };
var CYC = 480, U0 = 0.1, SUNRISE = 0.08, DAYSPAN = 0.72;
var KF = [[0, 2], [SUNRISE, 1], [0.24, 0], [0.56, 0], [SUNRISE + DAYSPAN, 1], [0.9, 2], [1, 2]];
function theme(sec) {
  var u = (((U0 + sec / CYC) % 1) + 1) % 1, k = 0;
  while (k < KF.length - 2 && u >= KF[k + 1][0]) k++;
  var s = ss((u - KF[k][0]) / (KF[k + 1][0] - KF[k][0])), a = PARSED[KF[k][1]], b = PARSED[KF[k + 1][1]];
  KEYS.forEach(function (q) { T[q] = rgb(mix(a[q], b[q], s)); T[q + '_v'] = mix(a[q], b[q], s); });
  T.starA = a.starA + (b.starA - a.starA) * s; T.cloud = a.cloud + (b.cloud - a.cloud) * s;
  var f = (u - SUNRISE) / DAYSPAN, e = Math.max(-0.2, Math.sin(PI * f)), fc = f < 0 ? 0 : f > 1 ? 1 : f;
  T.sunY = -0.09 + 0.35 * e; T.sunFy = 0.95 - 2.0 * (T.sunY + 0.09); T.sunA = ss((e + 0.06) / 0.08); T.sunX = 0.1 + 0.8 * fc;
  var i = KF[k][1], j = KF[k + 1][1];
  T.night = i === 2 && j === 2 ? 1 : i === 2 ? 1 - s : j === 2 ? s : 0;
  return T;
}

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}
function poly(c, pts, fill, ox, oy, s) {
  c.beginPath(); c.moveTo(ox + pts[0] * s, oy + pts[1] * s);
  for (var i = 2; i < pts.length; i += 2) c.lineTo(ox + pts[i] * s, oy + pts[i + 1] * s);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot) {
  c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); }
}

/* ---------- halo sprites ---------- */
var halos = {};
function mkHalo(col) {
  var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d');
  var g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, col.replace('A', '0.95')); g.addColorStop(0.35, col.replace('A', '0.38')); g.addColorStop(1, col.replace('A', '0'));
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return cv;
}
function halo(name) {
  if (!halos[name]) {
    var m = { gold: 'rgba(255,205,70,A)', blue: 'rgba(90,190,255,A)', white: 'rgba(255,255,255,A)', orange: 'rgba(255,140,40,A)', red: 'rgba(255,90,90,A)', yellow: 'rgba(255,230,90,A)' };
    halos[name] = mkHalo(m[name] || m.white);
  }
  return halos[name];
}
function drawHalo(c, name, x, y, r, a) {
  var p = c.globalAlpha; c.globalAlpha = p * (a == null ? 1 : a); c.drawImage(halo(name), x - r, y - r, r * 2, r * 2); c.globalAlpha = p;
}

/* ---------- sky & backdrop ---------- */
var stars = [], clouds = [], profF = [], profN = [];
(function () {
  var s = 12345; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
  for (var i = 0; i < 80; i++) stars.push({ x: rnd(), y: rnd() * 0.9, p: rnd() * 6, r: rnd() < 0.15 ? 1.8 : 1 });
  for (i = 0; i < 6; i++) clouds.push({ x: rnd(), y: 0.08 + rnd() * 0.5, w: 0.18 + rnd() * 0.2, sp: 0.004 + rnd() * 0.006 });
  for (i = 0; i < 16; i++) { profF.push(0.35 + rnd() * 0.65); profN.push(0.25 + rnd() * 0.75); }
})();

function drawSky(c, cam, t, time) {
  var W = cam.W, H = cam.H, hor = cam.hor;
  var g = c.createLinearGradient(0, 0, 0, hor + 4); g.addColorStop(0, t.skyT); g.addColorStop(1, t.skyB);
  c.fillStyle = g; c.fillRect(0, 0, W, hor + 6);
  if (t.starA > 0.02) {
    c.fillStyle = '#fff';
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i]; c.globalAlpha = t.starA * (0.45 + 0.55 * Math.sin(time * 2 + st.p)) * (1 - st.y * 0.5);
      c.fillRect(st.x * W, st.y * hor * 0.95, st.r, st.r);
    }
    c.globalAlpha = 1;
  }
  var sx = W * (t.sunX == null ? 0.35 : t.sunX), sy = hor * (t.sunFy == null ? 0.85 - t.sunY * 1.6 : t.sunFy), sr = Math.min(W, H * 0.7) * 0.085; t.sx = sx; t.sy = sy;
  if (t.sunA > 0.02) {
    c.globalAlpha = t.sunA; drawHalo(c, t.sunY < 0.12 ? 'orange' : 'yellow', sx, sy, sr * 4.2, 0.9);
    ell(c, sx, sy, sr, sr, t.sun); c.globalAlpha = 1;
  }
  if (t.night > 0.05) {
    var mx = W * 0.74, my = hor * 0.3; c.globalAlpha = t.night; drawHalo(c, 'white', mx, my, sr * 3.4, 0.55);
    ell(c, mx, my, sr * 0.8, sr * 0.8, '#f4f7ff'); ell(c, mx + sr * 0.25, my - sr * 0.1, sr * 0.7, sr * 0.7, t.skyB); c.globalAlpha = 1;
  }
  if (t.cloud > 0.05) {
    c.fillStyle = t.fog;
    for (var j = 0; j < clouds.length; j++) {
      var cl = clouds[j], cx = (((cl.x + time * cl.sp - cam.scroll * 0.00012) % 1.3) + 1.3) % 1.3 * W - W * 0.15, cy = cl.y * hor * 0.9, cw = cl.w * W;
      c.globalAlpha = t.cloud * 0.5; c.fillStyle = t.fog;
      ell(c, cx, cy, cw * 0.5, cw * 0.1); ell(c, cx - cw * 0.22, cy + cw * 0.02, cw * 0.28, cw * 0.075); ell(c, cx + cw * 0.2, cy + cw * 0.015, cw * 0.3, cw * 0.08);
      c.fill();
      c.globalAlpha = t.cloud * 0.3; c.fillStyle = 'rgba(70,100,170,1)'; ell(c, cx + cw * 0.04, cy + cw * 0.05, cw * 0.42, cw * 0.04); c.fill();
      c.globalAlpha = t.cloud * 0.55 * (1 - t.night); c.fillStyle = '#fff'; ell(c, cx - cw * 0.12, cy - cw * 0.04, cw * 0.3, cw * 0.05); c.fill();
    }
    c.globalAlpha = 1;
  }
}

function mountainLayer(c, cam, prof, hmul, col, capCol, parallax, fog, yoff) {
  var W = cam.W, hor = cam.hor, span = W * 1.7, n = prof.length, sc = cam.scroll * parallax;
  var base = hor + 3 + yoff, hmax = cam.H * hmul;
  c.fillStyle = col; c.beginPath(); c.moveTo(-10, base);
  var off = ((sc % span) + span) % span, k0 = -1 - Math.floor(off / (span / n));
  var pk = [];
  for (var k = k0; k < k0 + n + 3; k++) {
    var idx = ((k % n) + n) % n, x = k * (span / n) - off + (span / n) * 0.5, h = prof[idx] * hmax;
    if (x < -span / n * 2 || x > W + span / n * 2) { c.lineTo(x, base - h * 0.2); continue; }
    c.lineTo(x - span / n * 0.5, base - prof[(idx + n - 1) % n] * hmax * 0.18); c.lineTo(x, base - h); pk.push(x, base - h, h);
  }
  c.lineTo(W + 10, base); c.closePath(); c.fill();
  c.fillStyle = capCol;
  for (var i = 0; i < pk.length; i += 3) {
    var px = pk[i], py = pk[i + 1], h2 = pk[i + 2], cw = h2 * 0.34, chh = h2 * 0.3;
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + cw, py + chh); c.lineTo(px + cw * 0.5, py + chh * 0.7); c.lineTo(px + cw * 0.15, py + chh * 1.05);
    c.lineTo(px - cw * 0.2, py + chh * 0.75); c.lineTo(px - cw * 0.55, py + chh * 1.0); c.lineTo(px - cw, py + chh); c.closePath(); c.fill();
  }
  var hw = span / n * 0.5;
  for (i = 0; i < pk.length; i += 3) {
    var qx = pk[i], qy = pk[i + 1];
    c.fillStyle = 'rgba(25,45,120,.20)'; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + hw, base); c.lineTo(qx - hw * 0.1, base); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx - hw * 0.1, base); c.lineTo(qx - hw * 0.9, base); c.closePath(); c.fill();
  }
  var g = c.createLinearGradient(0, base - hmax, 0, base);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, fog); c.fillStyle = g; c.globalAlpha = 0.55; c.fillRect(0, base - hmax, W, hmax + 4); c.globalAlpha = 1;
}
function drawMountains(c, cam, t) {
  mountainLayer(c, cam, profF, 0.20, t.mF, t.cap, 0.18, t.fog, 0);
  mountainLayer(c, cam, profN, 0.12, t.mN, t.cap, 0.42, t.fog, 2);
}

/* ---------- road ---------- */
var ZG = { 1: { gA: '#2a63a0', gB: '#1f5189', bank: '#4a2f18', rA: '#c58f58', rB: '#b07a45' }, 2: { gA: '#c9efff', gB: '#b4e3fa', bank: '#6fb6de', rA: '#effbff', rB: '#d9f3ff' } };
function drawGround(c, cam, t, trav, zone) {
  var W = cam.W, H = cam.H, hor = cam.hor, f = cam.f, camH = cam.camH, step = 2;
  var lastBand = -1;
  for (var y = Math.floor(hor) + 1; y < H; y += step) {
    var sc = (y - hor) / camH, z = f / sc, band = Math.floor((z + trav) / 3.4) & 1;
    var cx = W / 2 - cam.camX * sc + cam.curveW(z) * sc, rw = cam.RW * sc, bw = 0.42 * sc;
    var zp = zone ? ZG[zone(z)] : null, cA = zp ? zp.gA : t.gA, cB = zp ? zp.gB : t.gB, cK = zp ? zp.bank : t.bank, cRA = zp ? zp.rA : t.rA, cRB = zp ? zp.rB : t.rB;
    c.fillStyle = zp ? (band ? cA : cB) : cB; c.fillRect(0, y, W, step + 0.6); if (!zp && band) { c.globalAlpha = 0.4; c.fillStyle = cA; c.fillRect(0, y, W, step + 0.6); c.globalAlpha = 1; }
    c.fillStyle = cK; c.fillRect(cx - rw - bw, y, rw * 2 + bw * 2, step + 0.6);
    c.fillStyle = band ? cRA : cRB; c.fillRect(cx - rw, y, rw * 2, step + 0.6);
    var ew = Math.max(1, 0.05 * sc); c.fillStyle = t.night > 0.4 ? 'rgba(150,185,255,.75)' : 'rgba(55,105,185,.8)'; c.fillRect(cx - rw - ew * 0.5, y, ew, step + 0.6); c.fillRect(cx + rw - ew * 0.5, y, ew, step + 0.6);
    if (band) {
      c.fillStyle = t.night > 0.4 ? 'rgba(150,185,255,.55)' : 'rgba(70,125,200,.7)'; var dw = Math.max(1, 0.06 * sc), d = cam.LW * 0.5 * sc;
      c.fillRect(cx - d - dw / 2, y, dw, step + 0.6); c.fillRect(cx + d - dw / 2, y, dw, step + 0.6);
    }
  }
  // ski grooves
  c.lineCap = 'round'; c.strokeStyle = t.night > 0.4 ? 'rgba(60,90,160,.28)' : 'rgba(120,170,225,.3)';
  for (var l = -1; l <= 1; l++) {
    for (var s = -1; s <= 1; s += 2) {
      var xw = l * cam.LW + s * 0.2; c.beginPath();
      for (var zz = 1.8, i = 0; zz < 60; zz *= 1.28, i++) {
        var sc2 = f / zz, px = W / 2 + (xw - cam.camX + cam.curveW(zz)) * sc2, py = hor + camH * sc2;
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.lineWidth = 2; c.stroke();
    }
  }
  var g = c.createLinearGradient(0, hor, 0, hor + (H - hor) * 0.2);
  g.addColorStop(0, t.fog); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.8; c.fillStyle = g; c.fillRect(0, hor - 1, W, (H - hor) * 0.2 + 1); c.globalAlpha = 1;
}

/* ---------- scenery & obstacles ---------- */
var OL = 'rgba(14,30,78,.88)';
function outl(c, s) { c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.045 * s); c.lineJoin = 'round'; c.stroke(); }
function bk(n, c, x, y, s) { var R = SR.real; if (!R || !R.ready || !R.bk[n]) return false; return R.draw(R.bk[n], c, x, y, s, R.shadowA * (1 - T.night * 0.5)); }
function drawPine(c, x, y, s, big, v) {
  if (bk('pine' + ((v | 0) % 3), c, x, y, big ? s : s * 0.76)) return;
  var h = (big ? 2.5 : 1.9) * s;
  ell(c, x + 0.3 * s, y, 0.7 * s, 0.14 * s, 'rgba(40,70,130,.22)');
  c.fillStyle = '#6b4423'; c.fillRect(x - 0.09 * s, y - 0.4 * s, 0.18 * s, 0.42 * s);
  for (var i = 0; i < 3; i++) {
    var by = y - 0.3 * s - i * (h * 0.27), half = (0.52 - i * 0.1) * s * (big ? 1.05 : 0.9), top = by - h * 0.4;
    poly(c, [-half, 0, 0, -h * 0.4, 0, 0], '#1d6a4c', x, by, 1); poly(c, [0, 0, 0, -h * 0.4, half, 0], '#2f9162', x, by, 1);
    c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(x, top); c.lineTo(x + half * 0.58, by - h * 0.4 + h * 0.4 * 0.58);
    c.quadraticCurveTo(x + half * 0.3, by - h * 0.4 * 0.36, x + half * 0.12, by - h * 0.4 * 0.5);
    c.quadraticCurveTo(x - half * 0.18, by - h * 0.4 * 0.34, x - half * 0.58, by - h * 0.4 + h * 0.4 * 0.58); c.closePath(); c.fill();
    poly(c, [-half, 0, 0, -h * 0.4, half, 0], null, x, by, 1); outl(c, s);
  }
}
function drawRock(c, x, y, s, v) {
  if (bk('rock' + ((v | 0) % 3 % 2), c, x, y, s)) return;
  ell(c, x + 0.1 * s, y, 0.62 * s, 0.13 * s, 'rgba(30,55,115,.38)');
  poly(c, [-.5, 0, -.48, -.3, -.28, -.58, .08, -.7, .4, -.52, .52, -.2, .5, 0], '#6f7fa0', x, y, s);
  poly(c, [.08, -.7, .4, -.52, .52, -.2, .5, 0, .1, 0, .16, -.34], '#93a5c6', x, y, s);
  poly(c, [-.5, 0, -.48, -.3, -.3, -.2, -.2, 0], '#58688a', x, y, s);
  poly(c, [-.38, -.42, -.28, -.58, .08, -.7, .3, -.58, .1, -.5, -.1, -.46, -.25, -.4], '#f6fbff', x, y, s);
  poly(c, [-.5, 0, -.48, -.3, -.28, -.58, .08, -.7, .4, -.52, .52, -.2, .5, 0], null, x, y, s); outl(c, s);
}
function sparkleIce(c, x, y, s, time) {
  var sh = (time * 0.6 % 1) * 2.6 - 0.8; c.save(); c.beginPath(); c.rect(x - 0.3 * s, y - 1.95 * s, 0.6 * s, 1.95 * s); c.clip(); c.globalCompositeOperation = 'lighter';
  var g = c.createLinearGradient(x + (sh - 0.4) * s, 0, x + (sh + 0.5) * s, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 0.3 * s, y - 1.95 * s, 0.6 * s, 1.95 * s); c.restore();
}
function drawIce(c, x, y, s, time) {
  if (bk('ice', c, x, y, s)) { sparkleIce(c, x, y, s, time); return; }
  var w = 0.46, h = 1.95;
  ell(c, x + 0.15 * s, y, 0.7 * s, 0.14 * s, 'rgba(40,90,150,.25)');
  poly(c, [-w, 0, -w, -h + 0.25, -w + 0.2, -h, -0.05, -h + 0.18, 0.2, -h - 0.04, w, -h + 0.2, w, 0], '#7fd9ff', x, y, s);
  poly(c, [-w, 0, -w, -h + 0.25, -w + 0.2, -h, -0.05, -h + 0.18, -0.05, 0], '#b6efff', x, y, s);
  poly(c, [w, 0, w, -h + 0.2, 0.2, -h - 0.04, 0.05, -h + 0.5, 0.05, 0], '#4fb7ea', x, y, s);
  poly(c, [-w, 0, w, 0, w, -0.28, -w, -0.28], 'rgba(40,120,200,.35)', x, y, s);
  poly(c, [-w, 0, -w, -h + 0.25, -w + 0.2, -h, -0.05, -h + 0.18, 0.2, -h - 0.04, w, -h + 0.2, w, 0], null, x, y, s); outl(c, s);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, 0.035 * s); c.beginPath();
  c.moveTo(x - 0.3 * s, y - 0.5 * s); c.lineTo(x - 0.12 * s, y - 1.2 * s); c.moveTo(x - 0.18 * s, y - 1.5 * s); c.lineTo(x - 0.05 * s, y - 1.85 * s);
  c.moveTo(x + 0.18 * s, y - 0.4 * s); c.lineTo(x + 0.28 * s, y - 0.9 * s); c.stroke();
  var sh = (time * 0.7 % 1) * 2.4 - 0.7; c.save(); c.beginPath(); c.rect(x - w * s, y - h * s, w * 2 * s, h * s); c.clip();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x + (sh - 0.4) * s, y); c.lineTo(x + (sh - 0.05) * s, y); c.lineTo(x + (sh + 0.6) * s, y - h * s); c.lineTo(x + (sh + 0.25) * s, y - h * s); c.fill(); c.restore();
}
function drawBarrier(c, x, y, s) {
  if (bk('bar', c, x, y, s)) return;
  ell(c, x, y, 0.58 * s, 0.12 * s, 'rgba(40,70,130,.22)');
  c.fillStyle = '#7a4a22'; c.fillRect(x - 0.46 * s, y - 1.7 * s, 0.11 * s, 1.72 * s); c.fillRect(x + 0.35 * s, y - 1.7 * s, 0.11 * s, 1.72 * s);
  c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.03 * s); c.strokeRect(x - 0.46 * s, y - 1.7 * s, 0.11 * s, 1.72 * s); c.strokeRect(x + 0.35 * s, y - 1.7 * s, 0.11 * s, 1.72 * s);
  c.fillStyle = '#a56a35'; c.fillRect(x - 0.43 * s, y - 1.7 * s, 0.04 * s, 1.72 * s); c.fillRect(x + 0.38 * s, y - 1.7 * s, 0.04 * s, 1.72 * s);
  var bx = x - 0.5 * s, by = y - 1.62 * s, bw = 1.0 * s, bh = 0.78 * s;
  rr(c, bx, by, bw, bh, 0.08 * s); c.fillStyle = '#e8362f'; c.fill();
  c.save(); rr(c, bx, by, bw, bh, 0.08 * s); c.clip(); c.fillStyle = '#fff';
  for (var i = -1; i < 4; i++) { c.beginPath(); c.moveTo(bx + i * 0.32 * s, by + bh); c.lineTo(bx + i * 0.32 * s + 0.16 * s, by + bh); c.lineTo(bx + i * 0.32 * s + 0.16 * s + 0.4 * s, by); c.lineTo(bx + i * 0.32 * s + 0.4 * s, by); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(bx, by, bw, bh * 0.22); c.restore();
  c.strokeStyle = OL; c.lineWidth = Math.max(1.5, 0.06 * s); rr(c, bx, by, bw, bh, 0.08 * s); c.stroke();
  c.fillStyle = '#fbfdff'; ell(c, bx + bw * 0.5, by - 0.02 * s, bw * 0.5, 0.07 * s, '#fbfdff');
}
function drawRamp(c, xn, yn, sn, xf, yf, sf) {
  var nw = 0.5 * sn, fw = 0.5 * sf, hf = 0.95 * sf;
  ell(c, (xn + xf) / 2, (yn + yf) / 2, nw * 1.1, (yn - yf) * 0.5 + 2, 'rgba(40,90,150,.2)');
  c.fillStyle = '#4a9fd6'; c.beginPath(); c.moveTo(xn - nw, yn); c.lineTo(xf - fw, yf); c.lineTo(xf - fw, yf - hf); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(xn + nw, yn); c.lineTo(xf + fw, yf); c.lineTo(xf + fw, yf - hf); c.closePath(); c.fill();
  var g = c.createLinearGradient(0, yn, 0, yf - hf); g.addColorStop(0, '#cfeeff'); g.addColorStop(1, '#8fd2fa');
  c.fillStyle = g; c.beginPath(); c.moveTo(xn - nw, yn); c.lineTo(xn + nw, yn); c.lineTo(xf + fw, yf - hf); c.lineTo(xf - fw, yf - hf); c.closePath(); c.fill();
  c.fillStyle = '#ffc928';
  for (var i = 0; i < 3; i++) {
    var u0 = 0.12 + i * 0.28, u1 = u0 + 0.12;
    function P(u, side, off) { var xx = xn + (xf - xn) * u, yy = yn + (yf - hf - yn) * u, ww = (nw + (fw - nw) * u) * side * 0.62; return [xx + ww, yy + off * (nw + (fw - nw) * u)]; }
    var a = P(u0, -1, 0), b = P(u0, 1, 0), cc = P(u1, 1, 0), d = P(u1, -1, 0), m0 = P(u0, 0, -0.35), m1 = P(u1, 0, -0.35);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m0[0], m0[1]); c.lineTo(b[0], b[1]); c.lineTo(cc[0], cc[1]); c.lineTo(m1[0], m1[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill();
  }
  c.strokeStyle = OL; c.lineWidth = Math.max(1.2, 0.04 * sn); c.beginPath(); c.moveTo(xn - nw, yn); c.lineTo(xf - fw, yf - hf); c.lineTo(xf + fw, yf - hf); c.lineTo(xn + nw, yn); c.closePath(); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, 0.05 * sn); c.beginPath(); c.moveTo(xf - fw, yf - hf); c.lineTo(xf + fw, yf - hf); c.stroke();
}
function drawBeast(c, x, y, s, kind, t, dir) {
  var yeti = kind === 'yeti', bob = Math.abs(Math.sin(t * 7)) * 0.07 * s, sw = Math.sin(t * 7);
  ell(c, x, y, 0.62 * s, 0.13 * s, 'rgba(30,55,115,.38)');
  var body = yeti ? '#dff3ff' : '#fffaf0', shade = yeti ? '#a9d3f0' : '#e9dcc4', dark = yeti ? '#2a4d7a' : '#2a2a30';
  c.fillStyle = shade; rr(c, x - 0.34 * s, y - 0.5 * s + (sw > 0 ? 0 : 0.05 * s), 0.26 * s, 0.5 * s, 0.1 * s); c.fill();
  rr(c, x + 0.08 * s, y - 0.5 * s + (sw > 0 ? 0.05 * s : 0), 0.26 * s, 0.5 * s, 0.1 * s); c.fill();
  c.save(); c.translate(x - 0.5 * s, y - 1.1 * s - bob); c.rotate(0.4 + sw * 0.5); ell(c, 0, 0.25 * s, 0.17 * s, 0.4 * s, body); c.restore();
  c.save(); c.translate(x + 0.5 * s, y - 1.1 * s - bob); c.rotate(-0.4 - sw * 0.5); ell(c, 0, 0.25 * s, 0.17 * s, 0.4 * s, body); c.restore();
  ell(c, x, y - 0.8 * s - bob, 0.5 * s, 0.6 * s, body); outl(c, s);
  ell(c, x - 0.12 * s, y - 0.62 * s - bob, 0.28 * s, 0.34 * s, 'rgba(255,255,255,.55)');
  ell(c, x + 0.2 * s, y - 0.6 * s - bob, 0.3 * s, 0.38 * s, 'rgba(120,160,200,.18)');
  var hy = y - 1.5 * s - bob;
  if (yeti) {
    ell(c, x - 0.3 * s, hy - 0.1 * s, 0.1 * s, 0.14 * s, body); ell(c, x + 0.3 * s, hy - 0.1 * s, 0.1 * s, 0.14 * s, body);
  } else {
    ell(c, x - 0.3 * s, hy - 0.26 * s, 0.12 * s, 0.12 * s, body); ell(c, x + 0.3 * s, hy - 0.26 * s, 0.12 * s, 0.12 * s, body);
    ell(c, x - 0.3 * s, hy - 0.26 * s, 0.06 * s, 0.06 * s, shade); ell(c, x + 0.3 * s, hy - 0.26 * s, 0.06 * s, 0.06 * s, shade);
  }
  ell(c, x, hy, 0.38 * s, 0.34 * s, body); outl(c, s);
  if (yeti) {
    ell(c, x, hy + 0.03 * s, 0.27 * s, 0.22 * s, dark);
    c.fillStyle = '#fff'; ell(c, x - 0.11 * s, hy - 0.02 * s, 0.07 * s, 0.07 * s, '#fff'); ell(c, x + 0.11 * s, hy - 0.02 * s, 0.07 * s, 0.07 * s, '#fff');
    ell(c, x - 0.1 * s, hy - 0.01 * s, 0.03 * s, 0.035 * s, '#111'); ell(c, x + 0.1 * s, hy - 0.01 * s, 0.03 * s, 0.035 * s, '#111');
    c.strokeStyle = '#173456'; c.lineWidth = Math.max(1.5, 0.05 * s); c.beginPath();
    c.moveTo(x - 0.2 * s, hy - 0.12 * s); c.lineTo(x - 0.04 * s, hy - 0.06 * s); c.moveTo(x + 0.2 * s, hy - 0.12 * s); c.lineTo(x + 0.04 * s, hy - 0.06 * s); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 0.13 * s, hy + 0.1 * s); c.lineTo(x + 0.13 * s, hy + 0.1 * s); c.lineTo(x + 0.09 * s, hy + 0.2 * s); c.lineTo(x + 0.04 * s, hy + 0.12 * s); c.lineTo(x, hy + 0.2 * s); c.lineTo(x - 0.04 * s, hy + 0.12 * s); c.lineTo(x - 0.09 * s, hy + 0.2 * s); c.closePath(); c.fill();
  } else {
    ell(c, x, hy + 0.1 * s, 0.17 * s, 0.13 * s, shade); ell(c, x, hy + 0.04 * s, 0.07 * s, 0.05 * s, dark);
    ell(c, x - 0.14 * s, hy - 0.05 * s, 0.035 * s, 0.045 * s, dark); ell(c, x + 0.14 * s, hy - 0.05 * s, 0.035 * s, 0.045 * s, dark);
    c.strokeStyle = dark; c.lineWidth = Math.max(1, 0.025 * s); c.beginPath(); c.moveTo(x, hy + 0.06 * s); c.lineTo(x, hy + 0.13 * s); c.stroke();
  }
}
function drawCoin(c, x, y, r, spin) {
  var w = Math.abs(Math.cos(spin)) * r, e = Math.max(0.12 * r, w);
  ell(c, x, y, e + r * 0.2, r * 1.16, '#6b3f00'); ell(c, x, y, e + r * 0.08, r * 1.04, '#d58a00'); ell(c, x, y, e, r * 0.94, '#ffd23f');
  if (w > r * 0.3) { ell(c, x, y, e * 0.66, r * 0.62, '#ffe680'); c.fillStyle = '#e8a300'; var sr = r * 0.34; c.beginPath(); for (var i = 0; i < 10; i++) { var rad = i % 2 ? sr * 0.45 : sr, a = -PI / 2 + i * PI / 5; c.lineTo(x + Math.cos(a) * rad * (e / r), y + Math.sin(a) * rad); } c.closePath(); c.fill(); }
  else { c.fillStyle = '#b87200'; c.fillRect(x - 1, y - r * 0.9, 2, r * 1.8); }
  c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, x - e * 0.35, y - r * 0.4, e * 0.18, r * 0.2, 'rgba(255,255,255,.55)');
}
var ORB = { magnet: '#ff5a5a', rocket: '#ff9a2e', dbl: '#ffd23f', shield: '#4db8ff' };
function drawIcon(c, kind, x, y, r) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
  if (kind === 'magnet') {
    c.lineWidth = r * 0.28; c.strokeStyle = '#ff4747'; c.beginPath(); c.arc(0, 0.05 * r, r * 0.42, 0, PI); c.stroke();
    c.beginPath(); c.moveTo(-r * 0.42, 0.05 * r); c.lineTo(-r * 0.42, -r * 0.38); c.moveTo(r * 0.42, 0.05 * r); c.lineTo(r * 0.42, -r * 0.38); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = r * 0.3; c.beginPath(); c.moveTo(-r * 0.42, -r * 0.3); c.lineTo(-r * 0.42, -r * 0.46); c.moveTo(r * 0.42, -r * 0.3); c.lineTo(r * 0.42, -r * 0.46); c.stroke();
  } else if (kind === 'rocket') {
    c.rotate(0.6); poly(c, [0, -0.62, 0.22, -0.2, 0.2, 0.3, -0.2, 0.3, -0.22, -0.2], '#fff', 0, 0, r); poly(c, [0, -0.62, 0.22, -0.2, -0.22, -0.2], '#ff4747', 0, 0, r);
    poly(c, [0.2, 0.05, 0.42, 0.34, 0.2, 0.3], '#ff4747', 0, 0, r); poly(c, [-0.2, 0.05, -0.42, 0.34, -0.2, 0.3], '#ff4747', 0, 0, r);
    ell(c, 0, -0.05 * r, r * 0.09, r * 0.09, '#4db8ff'); poly(c, [-0.1, 0.3, 0.1, 0.3, 0, 0.62], '#ffb02e', 0, 0, r);
  } else if (kind === 'dbl') {
    c.font = '900 ' + (r * 1.05) + 'px Cairo,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = r * 0.18; c.strokeStyle = '#9a5b00'; c.strokeText('x2', 0, r * 0.04); c.fillStyle = '#fff3a8'; c.fillText('x2', 0, r * 0.04);
  } else {
    poly(c, [0, -0.6, 0.5, -0.38, 0.44, 0.1, 0, 0.62, -0.44, 0.1, -0.5, -0.38], '#fff', 0, 0, r); poly(c, [0, -0.46, 0.36, -0.3, 0.32, 0.06, 0, 0.46, -0.32, 0.06, -0.36, -0.3], '#2f97e6', 0, 0, r);
    poly(c, [0, -0.46, 0.36, -0.3, 0.32, 0.06, 0, 0.1], 'rgba(255,255,255,.25)', 0, 0, r);
  }
  c.restore();
}
function drawOrb(c, x, y, r, kind, t) {
  var col = ORB[kind], p = 1 + Math.sin(t * 5) * 0.06;
  ell(c, x, y, r * p, r * p, 'rgba(255,255,255,.28)'); c.lineWidth = Math.max(2, r * 0.12); c.strokeStyle = col; c.beginPath(); c.arc(x, y, r * p, 0, TAU); c.stroke();
  ell(c, x, y, r * 0.88 * p, r * 0.88 * p, 'rgba(20,40,90,.55)');
  drawIcon(c, kind, x, y, r * 0.72);
  c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, x - r * 0.4, y - r * 0.45, r * 0.16, r * 0.1, 'rgba(255,255,255,.7)', -0.7);
}

/* ---------- hero ---------- */
var SLEDS = [
  { id: 'blue', name: 'أزرق جليدي', a: '#58b2ff', b: '#1f6fd6', cost: 0 },
  { id: 'red', name: 'أحمر ناري', a: '#ff7466', b: '#d22f2f', cost: 150 },
  { id: 'green', name: 'أخضر الغابة', a: '#58dd8d', b: '#1d9a55', cost: 250 },
  { id: 'gold', name: 'ذهبي ملكي', a: '#ffe066', b: '#e39a00', cost: 600 },
  { id: 'purple', name: 'بنفسجي ملكي', a: '#b894ff', b: '#6a35d8', cost: 500 },
  { id: 'pink', name: 'وردي الحلوى', a: '#ff9cc9', b: '#d6397f', cost: 500 },
  { id: 'aqua', name: 'فيروزي متوهج', a: '#6ff7e4', b: '#0aa89a', cost: 2000, fx: 'glow', g: '95,255,230' },
  { id: 'night', name: 'أسود ليلي', a: '#5b6685', b: '#141a2e', cost: 2000, fx: 'glow', g: '120,150,255' },
  { id: 'fire', name: 'لهب البركان', a: '#ffb347', b: '#e02a12', cost: 10000, fx: 'flame', g: '255,120,30' },
  { id: 'rainbow', name: 'قوس قزح', a: '#ff6b6b', b: '#6b8bff', cost: 10000, fx: 'rainbow', g: '255,255,255' },
  { id: 'crystal', name: 'كريستال الجليد', a: '#e6fbff', b: '#6cc6f2', cost: 50000, fx: 'sparkle', g: '170,235,255' },
  { id: 'diamond', name: 'ماس ملكي', a: '#fff7c2', b: '#e8a800', cost: 150000, fx: 'sparkle', g: '255,225,120' },
  { id: 'galaxy', name: 'المجرّة', a: '#7a5cff', b: '#1a0f4a', cost: 400000, fx: 'galaxy', g: '170,130,255' },
  { id: 'dragon', name: 'التنين الأسطوري', a: '#ffd54a', b: '#c4280c', cost: 1000000, fx: 'aura', g: '255,190,60' }
];
var HATS = [
  { id: 'none', name: 'بدون قبعة', cost: 0 },
  { id: 'beanie', name: 'طاقية صوف', cost: 120 },
  { id: 'party', name: 'قبعة احتفال', cost: 200 },
  { id: 'crown', name: 'تاج', cost: 500 },
  { id: 'phones', name: 'سماعات رأس', cost: 500 },
  { id: 'wizard', name: 'قبعة الساحر', cost: 2000 },
  { id: 'astro', name: 'خوذة الفضاء', cost: 10000 },
  { id: 'icecrown', name: 'تاج الجليد', cost: 50000, g: '150,225,255' },
  { id: 'halo', name: 'هالة ذهبية', cost: 150000, g: '255,226,120' },
  { id: 'horns', name: 'قرون التنين', cost: 400000, g: '255,110,60' },
  { id: 'emperor', name: 'تاج الإمبراطور', cost: 1000000, g: '255,220,110' }
];
var PENS = [
  { id: 'classic', name: 'الكلاسيكي', cost: 0, c: ['#47537d', '#2a3453', '#10152a'] },
  { id: 'silver', name: 'فضّي', cost: 500, c: ['#c3cde2', '#7f8aa3', '#3a4259'] },
  { id: 'choco', name: 'بني الشوكولاتة', cost: 2000, c: ['#9a6a49', '#63402a', '#2b170c'] },
  { id: 'rose', name: 'وردي', cost: 10000, c: ['#ffa8d0', '#d85fa0', '#7d2455'] },
  { id: 'gold', name: 'ذهبي لامع', cost: 50000, c: ['#fff2a8', '#e8b422', '#8c5c00'], g: '255,215,90' },
  { id: 'ice', name: 'جليدي بلّوري', cost: 150000, c: ['#e2f9ff', '#86d0f3', '#2f84bd'], g: '170,235,255' },
  { id: 'neon', name: 'نيون', cost: 400000, c: ['#8fffee', '#19b0c8', '#0a2c55'], g: '90,255,235' },
  { id: 'myth', name: 'الأسطوري', cost: 1000000, c: null, g: '255,160,255' }
];
var OUTS = [
  { id: 'none', name: 'بدون', cost: 0 },
  { id: 'blue', name: 'وشاح أزرق', cost: 500, sc: ['#2f7bff', '#e6f1ff'] },
  { id: 'goggles', name: 'نظارة تزلّج', cost: 2000 },
  { id: 'cape', name: 'عباءة حمراء', cost: 10000 },
  { id: 'goldscarf', name: 'وشاح الذهب', cost: 50000, sc: ['#ffcf3a', '#fff3b0'], g: '255,215,90' },
  { id: 'angel', name: 'جناحا الملاك', cost: 150000, g: '255,248,210' },
  { id: 'wings', name: 'جناحا التنين', cost: 400000, g: '255,90,60' },
  { id: 'royal', name: 'العباءة الإمبراطورية', cost: 1000000, g: '190,120,255' }
];
var TRAILS = [
  { id: 'none', name: 'بدون أثر', cost: 0 },
  { id: 'snow', name: 'رذاذ الثلج', cost: 500, cols: ['#ffffff', '#dff3ff'], rate: 26, k: 0 },
  { id: 'stars', name: 'نجوم ذهبية', cost: 2000, cols: ['#ffe680', '#fff3b8'], rate: 9, k: 1 },
  { id: 'hearts', name: 'قلوب', cost: 10000, cols: ['#ff6b9a', '#ff9cc2'], rate: 7, k: 3 },
  { id: 'fire', name: 'أثر النار', cost: 50000, cols: ['#ff9a2a', '#ffd25a', '#ff5a1f'], rate: 22, k: 1 },
  { id: 'rainbow', name: 'قوس قزح', cost: 150000, cols: ['#ff5a5a', '#ffb347', '#ffe84a', '#4ddc8c', '#4db8ff', '#b07aff'], rate: 30, k: 1 },
  { id: 'spark', name: 'شرارات كهربائية', cost: 400000, cols: ['#7ffcff', '#ffffff', '#b8f5ff'], rate: 28, k: 1 },
  { id: 'cosmic', name: 'الأثر الكوني', cost: 1000000, cols: ['#c59bff', '#ffd86b', '#ff8ad8', '#7fe8ff'], rate: 38, k: 1 }
];
function aura(c, col, x, y, r, a) {
  var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + col + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
var CUBF = (function () { var a = [], s = 7; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (var i = 0; i < 46; i++) a.push([r(), r(), r()]); return a; })();
function furBody(c, t, cx, cy, rx, ry, n, off) {
  c.lineCap = 'round';
  for (var i = 0; i < n; i++) {
    var f = CUBF[(i + off) % CUBF.length], an = f[0] * 6.2832, d = Math.sqrt(f[1]) * 0.9, px = cx + Math.cos(an) * rx * d, py = cy + Math.sin(an) * ry * d;
    var sw = Math.sin(t * 7 + i) * 0.7, ln = 2.6 + f[2] * 3, dx = (px - cx) / rx, dy = (py - cy) / ry;
    c.strokeStyle = f[2] > 0.5 ? 'rgba(150,178,220,.55)' : 'rgba(255,255,255,.75)'; c.lineWidth = f[2] > 0.5 ? 1.1 : 1.3;
    c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + dx * ln * 0.6 + sw, py + dy * ln * 0.4 + ln * 0.5, px + dx * ln + sw * 1.4, py + dy * ln * 0.5 + ln); c.stroke();
  }
}
function cub(c, S) {
  var t = S.t, k = S.k, ph = Math.sin(t * 11), b = Math.abs(ph);
  c.save(); c.translate(S.x, S.y); c.scale(k, k * (1 + (1 - b) * 0.04)); c.translate(0, -b * 8);
  ell(c, 0, -2, 23 - b * 3, 5.2, 'rgba(30,60,130,.24)');
  [[-10, 1], [10, -1]].forEach(function (p) {
    var lift = Math.max(0, ph * p[1]) * 7, pg = c.createLinearGradient(0, -12 - lift, 0, 0 - lift); pg.addColorStop(0, '#f2f7ff'); pg.addColorStop(1, '#b9cbe6');
    ell(c, p[0], -8 - lift, 7.6, 7.6, pg); ell(c, p[0] * 1.05, -2.5 - lift, 6.6, 3.6, '#c9d8ee');
    if (lift > 1.5) { ell(c, p[0], -3.6 - lift, 3.6, 2.5, '#8497b8'); [-2.2, 0, 2.2].forEach(function (q) { ell(c, p[0] + q, -6 - lift, 0.9, 1, '#8497b8'); }); }
  });
  var gb = c.createRadialGradient(-7, -31, 2, 1, -20, 30); gb.addColorStop(0, '#ffffff'); gb.addColorStop(0.45, '#f1f6ff'); gb.addColorStop(0.8, '#cfdcf1'); gb.addColorStop(1, '#9fb4d6');
  ell(c, 0, -19, 22.5, 17.5, gb);
  var sh = c.createLinearGradient(0, -34, 0, 0); sh.addColorStop(0, 'rgba(120,150,200,0)'); sh.addColorStop(1, 'rgba(98,126,178,.38)'); ell(c, 0, -19, 22.5, 17.5, sh);
  furBody(c, t, 0, -19, 21, 16, 26, 0);
  ell(c, 0, -10, 5.6, 4.6, '#fdfeff'); ell(c, 0.6, -9.2, 3.2, 2.4, 'rgba(255,255,255,.95)'); ell(c, 0, -6.6, 4.2, 1.6, 'rgba(120,150,200,.35)');
  var hy = -41 + Math.sin(t * 11 + 1) * 1.2;
  ell(c, 0, hy + 11, 12, 5, 'rgba(105,135,188,.4)');
  [-1, 1].forEach(function (sd) {
    ell(c, sd * 13.5, hy - 10.5, 7.2, 7, '#f1f6ff'); ell(c, sd * 13.2, hy - 9.6, 4.6, 4.2, '#d6e2f4'); ell(c, sd * 13.8, hy - 11.6, 2.6, 2, 'rgba(255,255,255,.9)');
  });
  var gh = c.createRadialGradient(-6, hy - 7, 2, 0, hy, 21); gh.addColorStop(0, '#ffffff'); gh.addColorStop(0.55, '#f0f5ff'); gh.addColorStop(0.85, '#cbd9ef'); gh.addColorStop(1, '#a3b8d9');
  ell(c, 0, hy, 17.2, 15.2, gh);
  var hs = c.createLinearGradient(0, hy - 12, 0, hy + 15); hs.addColorStop(0, 'rgba(120,150,200,0)'); hs.addColorStop(1, 'rgba(98,126,178,.3)'); ell(c, 0, hy, 17.2, 15.2, hs);
  furBody(c, t, 0, hy, 16, 14, 20, 23);
  c.strokeStyle = 'rgba(190,210,240,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, hy - 13); c.quadraticCurveTo(0.8, hy - 6, 0, hy + 1); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, hy, 16.2, Math.PI * 1.06, Math.PI * 1.38); c.stroke();
  c.restore();
}
function glowSprite(c, col, x, y, r, a) { c.save(); c.globalCompositeOperation = 'lighter'; aura(c, col, x, y, r, a); c.restore(); }
function ribbon(c, x0, y0, len, drop, amp, ph, w0, flip, ca, cb) {
  var N = 8, up = [], lo = [];
  for (var i = 0; i <= N; i++) {
    var u = i / N, px = x0 + flip * (u * len + Math.sin(ph - u * 5) * amp * 0.25), py = y0 + u * drop + Math.sin(ph - u * 5 + 1.2) * amp * u, w = w0 * (1 - u * 0.45);
    up.push(px, py - w / 2); lo.push(px, py + w / 2);
  }
  for (i = 0; i < N; i++) {
    c.fillStyle = i % 2 ? (cb || '#fff') : (ca || '#ef4444'); c.beginPath(); c.moveTo(up[i * 2], up[i * 2 + 1]); c.lineTo(up[i * 2 + 2], up[i * 2 + 3]); c.lineTo(lo[i * 2 + 2], lo[i * 2 + 3]); c.lineTo(lo[i * 2], lo[i * 2 + 1]); c.closePath(); c.fill();
  }
}
function hero(c, S) {
  var td = S.trad && SR.trad ? SR.trad.list[S.trad] : null; if (td && td.hk) { var S2 = {}; for (var sk in S) S2[sk] = S[sk]; S2.hat = 0; S2.out = 0; S = S2; } else td = null;
  var sl = SLEDS[S.sled] || SLEDS[0], t = S.t, k = S.k, pn = PENS[S.pen || 0] || PENS[0], ou = OUTS[S.out || 0] || OUTS[0], pc = pn.c;
  if (sl.fx === 'rainbow') { var hh0 = (t * 70) % 360; sl = { a: 'hsl(' + hh0 + ',95%,68%)', b: 'hsl(' + ((hh0 + 70) % 360) + ',85%,52%)', fx: 'rainbow', g: sl.g }; }
  if (!pc) { var hp = (t * 50) % 360; pc = ['hsl(' + hp + ',90%,78%)', 'hsl(' + ((hp + 60) % 360) + ',80%,58%)', 'hsl(' + ((hp + 140) % 360) + ',70%,28%)']; }
  c.save(); c.translate(S.x, S.y); c.scale(k, k); c.rotate(S.tilt); c.scale(S.sw, S.sh);
  var bobY = S.grounded ? Math.sin(t * 22) * 0.9 * (S.speedN || 0) : 0; c.translate(0, bobY);
  var lq = S.lq == null ? 2 : S.lq;
  if (lq > 0) {
    if (sl.fx) { c.save(); c.globalCompositeOperation = 'lighter'; aura(c, sl.g || '255,255,255', 0, -16, 78, sl.fx === 'aura' ? 0.5 : 0.3 + 0.08 * Math.sin(t * 6)); c.restore(); }
    if (pn.g) { c.save(); c.globalCompositeOperation = 'lighter'; aura(c, pn.g, 0, -52, 62, 0.28 + 0.06 * Math.sin(t * 5)); c.restore(); }
    if (ou.g) { c.save(); c.globalCompositeOperation = 'lighter'; aura(c, ou.g, 0, -52, 70, 0.2); c.restore(); }
  }
  var wf = Math.sin(t * 9) * 0.12 + (S.grounded ? 0 : 0.25);
  if (ou.id === 'cape' || ou.id === 'royal') {
    var cg0 = c.createLinearGradient(0, -78, 0, 6), royal = ou.id === 'royal'; cg0.addColorStop(0, royal ? '#8a4dff' : '#ef3b3b'); cg0.addColorStop(1, royal ? '#3b1a86' : '#8e1414');
    var fl0 = (S.speedN || 0) * 16 + Math.sin(t * 13) * 3; c.fillStyle = cg0; c.beginPath(); c.moveTo(-20, -74); c.lineTo(20, -74);
    c.quadraticCurveTo(34 + fl0 * 0.4, -40, 42 + fl0, -10 + Math.sin(t * 10) * 3); c.quadraticCurveTo(0, 2 + Math.sin(t * 11 + 1) * 3, -42 - fl0, -10 + Math.cos(t * 10) * 3); c.quadraticCurveTo(-34 - fl0 * 0.4, -40, -20, -74); c.closePath(); c.fill();
    c.strokeStyle = royal ? '#ffd86b' : 'rgba(255,255,255,.55)'; c.lineWidth = royal ? 2.6 : 1.6; c.stroke();
  }
  if (ou.id === 'angel' || ou.id === 'wings') {
    var dr = ou.id === 'wings';
    [-1, 1].forEach(function (sd) {
      c.save(); c.translate(sd * 18, -62); c.rotate(sd * (0.5 + wf * 1.2));
      for (var wi = 0; wi < 5; wi++) { var wa = -0.2 + wi * 0.28; c.save(); c.rotate(sd * wa); var wl = 54 - wi * 4;
        var wg = c.createLinearGradient(0, 0, sd * wl, 0); wg.addColorStop(0, dr ? '#7a1010' : '#ffffff'); wg.addColorStop(1, dr ? '#ff5a3c' : '#e8f1ff');
        c.fillStyle = wg; c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(sd * wl * 0.6, -14, sd * wl, -2); c.quadraticCurveTo(sd * wl * 0.6, 8, 0, 6); c.closePath(); c.fill(); c.strokeStyle = dr ? '#4a0808' : 'rgba(120,150,200,.5)'; c.lineWidth = 1; c.stroke(); c.restore(); }
      c.restore();
    });
  }
  // runners
  c.fillStyle = '#34415b'; rr(c, -42, -7, 11, 8, 4); c.fill(); rr(c, 31, -7, 11, 8, 4); c.fill();
  c.fillStyle = '#9fb0cf'; rr(c, -41, -7, 9, 3, 2); c.fill(); rr(c, 32, -7, 9, 3, 2); c.fill();
  var flap = S.flap, tb = S.back ? ss(S.back) : 0, bkv = tb > 0.5, tsx = Math.max(0.12, Math.abs(Math.cos(tb * PI)));
  c.save(); c.scale(tsx, 1);
  // body
  var gb = c.createRadialGradient(-11, -66, 3, -4, -54, 40); gb.addColorStop(0, pc[0]); gb.addColorStop(0.45, pc[1]); gb.addColorStop(1, pc[2]);
  ell(c, 0, -52, 25, 30, gb); c.strokeStyle = 'rgba(190,220,255,.35)'; c.lineWidth = 1.2; c.stroke();
  c.save(); c.beginPath(); c.ellipse(0, -52, 25, 30, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(190,210,255,.09)'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
  for (var fi = 0; fi < 34; fi++) { var fx0 = ((fi * 37) % 50) - 25, fy0 = -80 + ((fi * 53) % 56); c.moveTo(fx0, fy0); c.quadraticCurveTo(fx0 + 2.5, fy0 + 3, fx0 + 1, fy0 + 6.5); }
  c.stroke();
  c.strokeStyle = 'rgba(255,236,196,.6)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, -52, 24.2, 29.2, 0, PI * 0.62, PI * 1.02); c.stroke();
  c.strokeStyle = 'rgba(140,190,255,.4)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -52, 24.2, 29.2, 0, -PI * 0.28, PI * 0.2); c.stroke();
  var gs = c.createLinearGradient(0, -80, 0, -22); gs.addColorStop(0, 'rgba(10,16,40,0)'); gs.addColorStop(1, 'rgba(10,16,40,.35)'); c.fillStyle = gs; c.fillRect(-26, -82, 52, 60);
  c.restore(); ell(c, -9, -64, 7, 12, 'rgba(255,255,255,.1)', 0.2);
  [-1, 1].forEach(function (sd) {
    c.save(); c.translate(sd * 25, -56); c.rotate(sd * (0.45 + flap * 0.75)); ell(c, sd * 2, 10, 6.5, 18, pn.id === 'classic' ? '#1a2138' : pc[2]); ell(c, sd * 2.5, 6, 2.6, 9, 'rgba(255,255,255,.1)'); c.restore();
  });
  if (td) SR.trad.body2d(c, td);
  c.restore();
  // plate
  var gp = c.createLinearGradient(0, -32, 0, -3); gp.addColorStop(0, sl.a); gp.addColorStop(1, sl.b);
  c.beginPath(); c.moveTo(-35, -32); c.lineTo(35, -32); c.quadraticCurveTo(47, -32, 45, -19); c.lineTo(43, -7); c.quadraticCurveTo(42, -3, 37, -3); c.lineTo(-37, -3); c.quadraticCurveTo(-42, -3, -43, -7); c.lineTo(-45, -19); c.quadraticCurveTo(-47, -32, -35, -32); c.closePath();
  c.fillStyle = gp; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke();
  c.save(); c.clip(); var gv = c.createLinearGradient(0, -32, 0, -3); gv.addColorStop(0, 'rgba(255,255,255,.3)'); gv.addColorStop(0.35, 'rgba(255,255,255,0)'); gv.addColorStop(1, 'rgba(10,20,60,.34)'); c.fillStyle = gv; c.fillRect(-48, -33, 96, 31);
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(-40, -30); c.lineTo(-22, -30); c.lineTo(-30, -4); c.lineTo(-44, -4); c.closePath(); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.5)'; rr(c, -31, -30, 62, 4, 2); c.fill();
  if (sl.fx === 'galaxy') { for (var gi = 0; gi < 14; gi++) { var gx = ((gi * 29) % 80) - 40, gy = -30 + ((gi * 17) % 24), tw = 0.5 + 0.5 * Math.sin(t * 5 + gi * 1.7); ell(c, gx, gy, 1.1 + tw, 1.1 + tw, 'rgba(255,255,255,' + (0.5 + tw * 0.5) + ')'); } }
  else if (sl.fx === 'sparkle' || sl.fx === 'aura') { var sp0 = ((t * 0.9) % 1) * 110 - 55; c.save(); c.beginPath(); c.rect(-46, -33, 92, 31); c.clip(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(sp0, -33); c.lineTo(sp0 + 12, -33); c.lineTo(sp0 + 4, -2); c.lineTo(sp0 - 8, -2); c.closePath(); c.fill(); c.restore(); }
  else if (sl.fx === 'flame') { c.fillStyle = 'rgba(255,220,90,.7)'; for (var fi2 = 0; fi2 < 5; fi2++) { var fx2 = -34 + fi2 * 17, fh = 5 + 3 * Math.sin(t * 14 + fi2 * 2); c.beginPath(); c.moveTo(fx2 - 4, -3); c.quadraticCurveTo(fx2, -3 - fh * 1.4, fx2 + 1, -3 - fh * 2); c.quadraticCurveTo(fx2 + 3, -3 - fh, fx2 + 4, -3); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,.88)'; rr(c, -43, -19, 86, 5, 2); c.fill();
  c.fillStyle = sl.b; c.beginPath(); for (var si = 0; si < 10; si++) { var rad = si % 2 ? 2 : 5, a = -PI / 2 + si * PI / 5; c.lineTo(Math.cos(a) * rad, -11 + Math.sin(a) * rad * 0.9); } c.closePath(); c.fill();
  [-24, 24].forEach(function (nx) { ell(c, nx, -12, 7, 7, '#232b45'); ell(c, nx, -12, 4.5, 4.5, '#ffb04d'); });
  // flames
  var fl = (S.flame || 0), fb = S.boost || 0;
  if (fl > 0.02 || fb > 0.02) {
    var L = (10 + fl * 16 + fb * 46);
    c.globalCompositeOperation = 'lighter';
    [-24, 24].forEach(function (nx, ni) {
      var fl2 = L * (0.8 + 0.2 * Math.sin(t * 46 + ni * 2)), w = 6 + fb * 3.2;
      c.fillStyle = 'rgba(255,110,20,.85)'; c.beginPath(); c.moveTo(nx - w, -8); c.quadraticCurveTo(nx - w * 0.6, -8 + fl2 * 0.5, nx + Math.sin(t * 30) * 2, -8 + fl2); c.quadraticCurveTo(nx + w * 0.6, -8 + fl2 * 0.5, nx + w, -8); c.fill();
      c.fillStyle = 'rgba(255,225,90,.95)'; c.beginPath(); c.moveTo(nx - w * 0.55, -8); c.quadraticCurveTo(nx, -8 + fl2 * 0.6, nx + Math.sin(t * 36) * 1.5, -8 + fl2 * 0.62); c.quadraticCurveTo(nx + w * 0.3, -8 + fl2 * 0.3, nx + w * 0.55, -8); c.fill();
      drawHalo(c, 'orange', nx, -8 + fl2 * 0.35, 14 + fb * 14, 0.7);
    });
    c.globalCompositeOperation = 'source-over';
  }
  // head
  c.save(); c.scale(tsx, 1);
  var hy = -88 + (S.headDip || 0);
  var gh = c.createRadialGradient(-8, hy - 9, 2, 0, hy, 26); gh.addColorStop(0, pc[0]); gh.addColorStop(0.5, pc[1]); gh.addColorStop(1, pc[2]);
  ell(c, 0, hy, 22, 21.5, gh); c.strokeStyle = 'rgba(255,236,196,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, hy, 21.3, 20.8, 0, PI * 0.7, PI * 1.12); c.stroke();
  c.strokeStyle = 'rgba(140,190,255,.35)'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(0, hy, 21.3, 20.8, 0, -PI * 0.25, PI * 0.12); c.stroke();
  ell(c, -8, hy - 8, 8, 5, 'rgba(255,255,255,.1)', -0.5);
  if (bkv) { ell(c, 0, hy + 3, 15, 13, 'rgba(10,16,40,.16)'); ell(c, -6, hy - 6, 6, 3.4, 'rgba(255,255,255,.12)', -0.4); } else {
  ell(c, -8.2, hy + 4, 11, 11.5, '#f7fbff'); ell(c, 8.2, hy + 4, 11, 11.5, '#f7fbff'); ell(c, 0, hy + 9, 13, 9, '#f7fbff');
  ell(c, -15.5, hy + 8, 4.2, 3, 'rgba(255,130,160,.5)'); ell(c, 15.5, hy + 8, 4.2, 3, 'rgba(255,130,160,.5)');
  if (S.crashed) {
    c.strokeStyle = '#1a1f33'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath();
    [-9, 9].forEach(function (ex) { c.moveTo(ex - 4, hy - 2); c.lineTo(ex + 4, hy + 6); c.moveTo(ex + 4, hy - 2); c.lineTo(ex - 4, hy + 6); }); c.stroke();
  } else {
    var ob = S.blink;
    [-9, 9].forEach(function (ex) {
      ell(c, ex, hy + 2, 5.3, 5.8 * ob, '#141a2b');
      if (ob > 0.4) { ell(c, ex - 1.6, hy - 0.4, 1.9, 1.9, '#fff'); ell(c, ex + 1.7, hy + 4, 0.9, 0.9, 'rgba(255,255,255,.8)'); }
    });
    if (S.focus) { c.strokeStyle = '#141a2b'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, hy - 7); c.lineTo(-4, hy - 4); c.moveTo(14, hy - 7); c.lineTo(4, hy - 4); c.stroke(); }
  }
  c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(-5.5, hy + 8); c.quadraticCurveTo(0, hy + 6, 5.5, hy + 8); c.quadraticCurveTo(3, hy + 15, 0, hy + 16); c.quadraticCurveTo(-3, hy + 15, -5.5, hy + 8); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -1.5, hy + 8.8, 2, 1, 'rgba(255,255,255,.4)');
  if (S.mouth) { ell(c, 0, hy + 12, 3, 3.4, '#8a1d1d'); }
  }
  // scarf
  if (!td) {
  var amp = 5 + (S.speedN || 0) * 9 + fb * 8;
  var sca = ou.sc ? ou.sc[0] : '#ef4444', scb = ou.sc ? ou.sc[1] : '#fff';
  ribbon(c, 6, -70, 38, 8, amp, t * 14, 9, 1, sca, scb); ribbon(c, -4, -68, 28, 14, amp * 0.8, t * 13 + 2, 8, -1, sca, scb);
  c.fillStyle = sca; rr(c, -23, -77, 46, 11, 5.5); c.fill();
  c.fillStyle = scb; [-14, -2, 10].forEach(function (sx2) { c.beginPath(); c.moveTo(sx2, -77); c.lineTo(sx2 + 5, -77); c.lineTo(sx2 + 3, -66); c.lineTo(sx2 - 2, -66); c.closePath(); c.fill(); });
  c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, -21, -76, 42, 3, 1.5); c.fill();
  }
  if (ou.id === 'goggles' && !bkv) {
    c.strokeStyle = '#1c2540'; c.lineWidth = 4.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, hy + 1); c.lineTo(22, hy + 1); c.stroke();
    [-9, 9].forEach(function (ex) { ell(c, ex, hy + 2, 9.6, 8.4, '#1c2540'); var gl = c.createLinearGradient(ex - 8, hy - 6, ex + 8, hy + 10); gl.addColorStop(0, '#9fe8ff'); gl.addColorStop(0.55, '#3aa0e0'); gl.addColorStop(1, '#ff9f5a'); ell(c, ex, hy + 2, 7.6, 6.6, gl); ell(c, ex - 2.6, hy - 0.6, 2.6, 1.6, 'rgba(255,255,255,.75)', -0.5); });
  }
  // hat
  if (S.hat === 1) {
    c.fillStyle = '#e8473f'; c.beginPath(); c.moveTo(-21.5, hy - 5); c.bezierCurveTo(-24, hy - 28, 24, hy - 28, 21.5, hy - 5); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(-14, hy - 14); c.quadraticCurveTo(-8, hy - 24, 4, hy - 22); c.lineTo(0, hy - 17); c.closePath(); c.fill();
    c.fillStyle = '#fff6ea'; rr(c, -23.5, hy - 9, 47, 9, 4.5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1; c.beginPath(); for (var q = -18; q < 22; q += 6) { c.moveTo(q, hy - 8); c.lineTo(q, hy - 1); } c.stroke();
    ell(c, 0, hy - 25, 6.5, 6.5, '#fff'); ell(c, -1.5, hy - 26.5, 3, 3, 'rgba(0,0,0,.05)');
  } else if (S.hat === 2) {
    c.save(); c.translate(3, hy - 18); c.rotate(0.18); poly(c, [-12, 10, 12, 10, 0, -30], '#8b5cf6', 0, 0, 1); poly(c, [-12, 10, -3, 10, 0, -30], '#a98bf9', 0, 0, 1);
    c.fillStyle = '#ffd23f'; [[-4, 2], [4, -8], [-1, -16]].forEach(function (d) { ell(c, d[0], d[1], 2.4, 2.4, '#ffd23f'); }); ell(c, 0, -31, 4.5, 4.5, '#ff5a8a'); c.restore();
  } else if (S.hat === 3) {
    var cg = c.createLinearGradient(0, hy - 38, 0, hy - 14); cg.addColorStop(0, '#ffe780'); cg.addColorStop(1, '#e8a000');
    c.fillStyle = cg; c.strokeStyle = '#b87500'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, hy - 15); c.lineTo(-18, hy - 36); c.lineTo(-8, hy - 27); c.lineTo(0, hy - 40); c.lineTo(8, hy - 27); c.lineTo(18, hy - 36); c.lineTo(15, hy - 15); c.closePath(); c.fill(); c.stroke();
    ell(c, 0, hy - 22, 3, 3, '#ff4d6d'); ell(c, -9, hy - 21, 2.2, 2.2, '#4db8ff'); ell(c, 9, hy - 21, 2.2, 2.2, '#4ddc8c');
  } else if (S.hat === 4) {
    c.strokeStyle = '#2a2f45'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(0, hy - 2, 21, PI * 1.08, PI * 1.92); c.stroke();
    c.strokeStyle = '#7a86ad'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, hy - 2, 21, PI * 1.12, PI * 1.5); c.stroke();
    [-1, 1].forEach(function (sd) { c.fillStyle = '#e8473f'; rr(c, sd * 21 - 6, hy - 9, 12, 18, 5); c.fill(); c.fillStyle = '#2a2f45'; rr(c, sd * 21 - 4, hy - 7, 8, 14, 4); c.fill(); });
  } else if (S.hat === 5) {
    ell(c, 0, hy - 14, 29, 6.5, '#4a2a9a'); c.beginPath(); c.moveTo(-17, hy - 15); c.quadraticCurveTo(-8, hy - 40, 4, hy - 56); c.quadraticCurveTo(14, hy - 44, 17, hy - 15); c.closePath(); c.fillStyle = '#5b34b8'; c.fill();
    c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(-12, hy - 17); c.quadraticCurveTo(-6, hy - 38, 3, hy - 50); c.lineTo(0, hy - 20); c.closePath(); c.fill();
    c.fillStyle = '#ffd23f'; rr(c, -17, hy - 20, 34, 5, 2); c.fill();
    c.beginPath(); for (var wsi = 0; wsi < 10; wsi++) { var wr = wsi % 2 ? 1.6 : 4, wa2 = -PI / 2 + wsi * PI / 5; c.lineTo(-5 + Math.cos(wa2) * wr, hy - 32 + Math.sin(wa2) * wr); } c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); ell(c, 8, hy - 41, 1.6, 1.6, '#fff');
  } else if (S.hat === 6) {
    var ag = c.createRadialGradient(-8, hy - 10, 2, 0, hy, 30); ag.addColorStop(0, 'rgba(210,240,255,.55)'); ag.addColorStop(0.7, 'rgba(120,190,240,.28)'); ag.addColorStop(1, 'rgba(70,130,210,.5)');
    c.fillStyle = ag; c.beginPath(); c.ellipse(0, hy - 1, 27, 27, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(230,246,255,.95)'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, hy - 1, 20.5, PI * 1.12, PI * 1.38); c.stroke();
    c.fillStyle = '#c8d0e0'; rr(c, -26, hy + 14, 52, 7, 3.5); c.fill(); ell(c, 20, hy + 17.5, 2.4, 2.4, '#e8473f');
  } else if (S.hat === 7) {
    var ig = c.createLinearGradient(0, hy - 40, 0, hy - 14); ig.addColorStop(0, '#f2fdff'); ig.addColorStop(1, '#6cc6f2');
    c.fillStyle = ig; c.strokeStyle = '#2f84bd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-17, hy - 14); c.lineTo(-19, hy - 38); c.lineTo(-10, hy - 26); c.lineTo(-4, hy - 46); c.lineTo(2, hy - 27); c.lineTo(9, hy - 44); c.lineTo(13, hy - 26); c.lineTo(20, hy - 36); c.lineTo(17, hy - 14); c.closePath(); c.fill(); c.stroke();
    if (lq > 0) glowSprite(c, '150,225,255', 0, hy - 28, 30, 0.35 + 0.1 * Math.sin(t * 5));
  } else if (S.hat === 8) {
    c.strokeStyle = '#ffd84a'; c.lineWidth = 4.4; c.beginPath(); c.ellipse(0, hy - 30, 17, 5, 0, 0, TAU); c.stroke(); c.strokeStyle = '#fff6b0'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, hy - 31, 17, 5, 0, PI, TAU); c.stroke();
    if (lq > 0) glowSprite(c, '255,226,120', 0, hy - 30, 36, 0.4 + 0.1 * Math.sin(t * 4));
  } else if (S.hat === 9) {
    [-1, 1].forEach(function (sd) { var hg = c.createLinearGradient(0, hy - 10, 0, hy - 40); hg.addColorStop(0, '#5a1010'); hg.addColorStop(1, '#ff6a3c'); c.fillStyle = hg; c.beginPath(); c.moveTo(sd * 8, hy - 14); c.quadraticCurveTo(sd * 20, hy - 20, sd * 17, hy - 40); c.quadraticCurveTo(sd * 12, hy - 26, sd * 3, hy - 17); c.closePath(); c.fill(); c.strokeStyle = '#2a0808'; c.lineWidth = 1; c.stroke(); });
    if (lq > 0) glowSprite(c, '255,110,60', 0, hy - 28, 30, 0.25);
  } else if (S.hat === 10) {
    var eg = c.createLinearGradient(0, hy - 46, 0, hy - 14); eg.addColorStop(0, '#fff2a0'); eg.addColorStop(0.5, '#ffd23f'); eg.addColorStop(1, '#c98400');
    c.fillStyle = eg; c.strokeStyle = '#8a5a00'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-18, hy - 14); c.lineTo(-21, hy - 38); c.lineTo(-11, hy - 28); c.lineTo(-5, hy - 46); c.lineTo(0, hy - 32); c.lineTo(5, hy - 46); c.lineTo(11, hy - 28); c.lineTo(21, hy - 38); c.lineTo(18, hy - 14); c.closePath(); c.fill(); c.stroke();
    ell(c, 0, hy - 22, 4, 4, '#ff3d6a'); ell(c, -10, hy - 20, 2.6, 2.6, '#4db8ff'); ell(c, 10, hy - 20, 2.6, 2.6, '#4ddc8c'); ell(c, -5, hy - 44, 2, 2, '#fff'); ell(c, 5, hy - 44, 2, 2, '#fff');
    if (lq > 0) { glowSprite(c, '255,220,110', 0, hy - 30, 40, 0.4 + 0.1 * Math.sin(t * 5)); c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 7)) + ')'; var sx0 = -14 + ((t * 20) % 28); c.fillRect(sx0, hy - 36, 2, 10); }
  }
  if (td) SR.trad.head2d(c, td, hy, t);
  c.restore();
  c.restore();
}
function bubble(c, x, y, k, a, t) {
  var rx = 58 * k, ry = 66 * k, cy = y - 52 * k, g = c.createRadialGradient(x - rx * 0.3, cy - ry * 0.3, rx * 0.1, x, cy, ry);
  g.addColorStop(0, 'rgba(160,225,255,.05)'); g.addColorStop(0.75, 'rgba(120,205,255,' + (0.14 * a) + ')'); g.addColorStop(1, 'rgba(140,220,255,' + (0.5 * a) + ')');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(210,245,255,' + (0.8 * a) + ')'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,' + (0.7 * a) + ')'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(x, cy, rx * 0.78, PI * 1.15, PI * 1.4); c.stroke();
}

SR.art = { theme: theme, setMap: setMap, T: T, SLEDS: SLEDS, HATS: HATS, PENS: PENS, OUTS: OUTS, TRAILS: TRAILS, cub: cub, aura: aura, ORB: ORB, drawSky: drawSky, drawMountains: drawMountains, drawGround: drawGround, drawPine: drawPine, drawRock: drawRock, drawIce: drawIce,
  drawBarrier: drawBarrier, drawRamp: drawRamp, drawBeast: drawBeast, drawCoin: drawCoin, drawOrb: drawOrb, drawIcon: drawIcon, hero: hero, bubble: bubble, drawHalo: drawHalo, ell: ell, rr: rr, poly: poly };
})(window.SR = window.SR || {});
