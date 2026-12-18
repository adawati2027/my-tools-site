(function (SR) {
'use strict';
var TAU = Math.PI * 2, PI = Math.PI;
function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgb(a) { return 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')'; }
function ss(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }

var KEYS = ['skyT', 'skyB', 'mF', 'mN', 'gA', 'gB', 'rA', 'rB', 'bank', 'fog', 'tint', 'sun', 'cap'];
var RAW = [
  { skyT: '#3a8fff', skyB: '#bfe9ff', mF: '#a6bfee', mN: '#86a3dc', gA: '#f1f8ff', gB: '#e1eefb', rA: '#ffffff', rB: '#e9f4ff', bank: '#bfd8f1', fog: '#cdeaff', tint: '#ffffff', sun: '#fff1b0', cap: '#ffffff', sunA: 1, starA: 0, sunY: 0.26, cloud: 0.8 },
  { skyT: '#3b2a78', skyB: '#ff9566', mF: '#9a78b8', mN: '#7a5c9e', gA: '#ffe9e2', gB: '#f4d3dc', rA: '#fff3ee', rB: '#f6dbe0', bank: '#d9a9c2', fog: '#ffb48f', tint: '#ffc9b0', sun: '#ffd27a', cap: '#ffe6ee', sunA: 1, starA: 0.15, sunY: 0.07, cloud: 0.55 },
  { skyT: '#050a22', skyB: '#1d2d6b', mF: '#33458a', mN: '#26356f', gA: '#b9ccf2', gB: '#a6bce8', rA: '#d3e2ff', rB: '#bdd0f7', bank: '#6a86c8', fog: '#1d2d6b', tint: '#8196d8', sun: '#e8efff', cap: '#c9d8ff', sunA: 0.0, starA: 1, sunY: 0.2, cloud: 0.15 }
];
var PARSED = RAW.map(function (r) { var o = {}; KEYS.forEach(function (k) { o[k] = hex(r[k]); }); o.sunA = r.sunA; o.starA = r.starA; o.sunY = r.sunY; o.cloud = r.cloud; return o; });
var T = { names: ['day', 'dusk', 'night'] };
function theme(phase) {
  var n = PARSED.length, p = ((phase % n) + n) % n, i = Math.floor(p), fr = p - i, s = ss((fr - 0.62) / 0.38);
  var a = PARSED[i], b = PARSED[(i + 1) % n];
  KEYS.forEach(function (k) { T[k] = rgb(mix(a[k], b[k], s)); T[k + '_v'] = mix(a[k], b[k], s); });
  T.sunA = a.sunA + (b.sunA - a.sunA) * s; T.starA = a.starA + (b.starA - a.starA) * s;
  T.sunY = a.sunY + (b.sunY - a.sunY) * s; T.cloud = a.cloud + (b.cloud - a.cloud) * s;
  T.night = i === 2 ? 1 - s : (i === 1 ? s : 0);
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
  var sx = W * 0.72 - cam.scroll * 0.05 % W * 0, sy = hor - hor * (0.15 + t.sunY * 1.6), sr = Math.min(W, H * 0.7) * 0.085;
  if (t.sunA > 0.02) {
    c.globalAlpha = t.sunA; drawHalo(c, t.sunY < 0.12 ? 'orange' : 'yellow', sx, sy, sr * 4.2, 0.9);
    ell(c, sx, sy, sr, sr, t.sun); c.globalAlpha = 1;
  }
  if (t.night > 0.05) {
    var mx = W * 0.26, my = hor * 0.3; c.globalAlpha = t.night; drawHalo(c, 'white', mx, my, sr * 3.4, 0.55);
    ell(c, mx, my, sr * 0.8, sr * 0.8, '#f4f7ff'); ell(c, mx + sr * 0.25, my - sr * 0.1, sr * 0.7, sr * 0.7, t.skyB); c.globalAlpha = 1;
  }
  if (t.cloud > 0.05) {
    c.fillStyle = t.fog;
    for (var j = 0; j < clouds.length; j++) {
      var cl = clouds[j], cx = (((cl.x + time * cl.sp - cam.scroll * 0.00012) % 1.3) + 1.3) % 1.3 * W - W * 0.15, cy = cl.y * hor * 0.9, cw = cl.w * W;
      c.globalAlpha = t.cloud * 0.6;
      ell(c, cx, cy, cw * 0.5, cw * 0.1); ell(c, cx - cw * 0.22, cy + cw * 0.02, cw * 0.28, cw * 0.075); ell(c, cx + cw * 0.2, cy + cw * 0.015, cw * 0.3, cw * 0.08);
      c.fill();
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
  var g = c.createLinearGradient(0, base - hmax, 0, base);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, fog); c.fillStyle = g; c.globalAlpha = 0.55; c.fillRect(0, base - hmax, W, hmax + 4); c.globalAlpha = 1;
}
function drawMountains(c, cam, t) {
  mountainLayer(c, cam, profF, 0.20, t.mF, t.cap, 0.18, t.fog, 0);
  mountainLayer(c, cam, profN, 0.12, t.mN, t.cap, 0.42, t.fog, 2);
}

/* ---------- road ---------- */
function drawGround(c, cam, t, trav) {
  var W = cam.W, H = cam.H, hor = cam.hor, f = cam.f, camH = cam.camH, step = 2;
  var lastBand = -1;
  for (var y = Math.floor(hor) + 1; y < H; y += step) {
    var sc = (y - hor) / camH, z = f / sc, band = Math.floor((z + trav) / 3.4) & 1;
    var cx = W / 2 - cam.camX * sc + cam.curveW(z) * sc, rw = cam.RW * sc, bw = 0.42 * sc;
    c.fillStyle = band ? t.gA : t.gB; c.fillRect(0, y, W, step + 0.6);
    c.fillStyle = t.bank; c.fillRect(cx - rw - bw, y, rw * 2 + bw * 2, step + 0.6);
    c.fillStyle = band ? t.rA : t.rB; c.fillRect(cx - rw, y, rw * 2, step + 0.6);
    if (band) {
      c.fillStyle = 'rgba(110,160,215,.5)'; var dw = Math.max(1, 0.045 * sc), d = cam.LW * 0.5 * sc;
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
  var g = c.createLinearGradient(0, hor, 0, hor + (H - hor) * 0.3);
  g.addColorStop(0, t.fog); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, hor - 1, W, (H - hor) * 0.3 + 1);
}

/* ---------- scenery & obstacles ---------- */
function drawPine(c, x, y, s, big) {
  var h = (big ? 2.5 : 1.9) * s;
  ell(c, x + 0.3 * s, y, 0.7 * s, 0.14 * s, 'rgba(40,70,130,.22)');
  c.fillStyle = '#6b4423'; c.fillRect(x - 0.09 * s, y - 0.4 * s, 0.18 * s, 0.42 * s);
  for (var i = 0; i < 3; i++) {
    var by = y - 0.3 * s - i * (h * 0.27), half = (0.52 - i * 0.1) * s * (big ? 1.05 : 0.9), top = by - h * 0.4;
    poly(c, [-half, 0, 0, -h * 0.4, 0, 0], '#1d6a4c', x, by, 1); poly(c, [0, 0, 0, -h * 0.4, half, 0], '#2f9162', x, by, 1);
    c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(x, top); c.lineTo(x + half * 0.58, by - h * 0.4 + h * 0.4 * 0.58);
    c.quadraticCurveTo(x + half * 0.3, by - h * 0.4 * 0.36, x + half * 0.12, by - h * 0.4 * 0.5);
    c.quadraticCurveTo(x - half * 0.18, by - h * 0.4 * 0.34, x - half * 0.58, by - h * 0.4 + h * 0.4 * 0.58); c.closePath(); c.fill();
  }
}
function drawRock(c, x, y, s) {
  ell(c, x + 0.1 * s, y, 0.62 * s, 0.13 * s, 'rgba(40,70,130,.25)');
  poly(c, [-.5, 0, -.48, -.3, -.28, -.58, .08, -.7, .4, -.52, .52, -.2, .5, 0], '#6f7fa0', x, y, s);
  poly(c, [.08, -.7, .4, -.52, .52, -.2, .5, 0, .1, 0, .16, -.34], '#93a5c6', x, y, s);
  poly(c, [-.5, 0, -.48, -.3, -.3, -.2, -.2, 0], '#58688a', x, y, s);
  poly(c, [-.38, -.42, -.28, -.58, .08, -.7, .3, -.58, .1, -.5, -.1, -.46, -.25, -.4], '#f6fbff', x, y, s);
}
function drawIce(c, x, y, s, time) {
  var w = 0.46, h = 1.95;
  ell(c, x + 0.15 * s, y, 0.7 * s, 0.14 * s, 'rgba(40,90,150,.25)');
  poly(c, [-w, 0, -w, -h + 0.25, -w + 0.2, -h, -0.05, -h + 0.18, 0.2, -h - 0.04, w, -h + 0.2, w, 0], '#7fd9ff', x, y, s);
  poly(c, [-w, 0, -w, -h + 0.25, -w + 0.2, -h, -0.05, -h + 0.18, -0.05, 0], '#b6efff', x, y, s);
  poly(c, [w, 0, w, -h + 0.2, 0.2, -h - 0.04, 0.05, -h + 0.5, 0.05, 0], '#4fb7ea', x, y, s);
  poly(c, [-w, 0, w, 0, w, -0.28, -w, -0.28], 'rgba(40,120,200,.35)', x, y, s);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, 0.035 * s); c.beginPath();
  c.moveTo(x - 0.3 * s, y - 0.5 * s); c.lineTo(x - 0.12 * s, y - 1.2 * s); c.moveTo(x - 0.18 * s, y - 1.5 * s); c.lineTo(x - 0.05 * s, y - 1.85 * s);
  c.moveTo(x + 0.18 * s, y - 0.4 * s); c.lineTo(x + 0.28 * s, y - 0.9 * s); c.stroke();
  var sh = (time * 0.7 % 1) * 2.4 - 0.7; c.save(); c.beginPath(); c.rect(x - w * s, y - h * s, w * 2 * s, h * s); c.clip();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x + (sh - 0.4) * s, y); c.lineTo(x + (sh - 0.05) * s, y); c.lineTo(x + (sh + 0.6) * s, y - h * s); c.lineTo(x + (sh + 0.25) * s, y - h * s); c.fill(); c.restore();
}
function drawBarrier(c, x, y, s) {
  ell(c, x, y, 0.58 * s, 0.12 * s, 'rgba(40,70,130,.22)');
  c.fillStyle = '#7a4a22'; c.fillRect(x - 0.46 * s, y - 1.7 * s, 0.11 * s, 1.72 * s); c.fillRect(x + 0.35 * s, y - 1.7 * s, 0.11 * s, 1.72 * s);
  c.fillStyle = '#a56a35'; c.fillRect(x - 0.43 * s, y - 1.7 * s, 0.04 * s, 1.72 * s); c.fillRect(x + 0.38 * s, y - 1.7 * s, 0.04 * s, 1.72 * s);
  var bx = x - 0.5 * s, by = y - 1.62 * s, bw = 1.0 * s, bh = 0.78 * s;
  rr(c, bx, by, bw, bh, 0.08 * s); c.fillStyle = '#e8362f'; c.fill();
  c.save(); rr(c, bx, by, bw, bh, 0.08 * s); c.clip(); c.fillStyle = '#fff';
  for (var i = -1; i < 4; i++) { c.beginPath(); c.moveTo(bx + i * 0.32 * s, by + bh); c.lineTo(bx + i * 0.32 * s + 0.16 * s, by + bh); c.lineTo(bx + i * 0.32 * s + 0.16 * s + 0.4 * s, by); c.lineTo(bx + i * 0.32 * s + 0.4 * s, by); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(bx, by, bw, bh * 0.22); c.restore();
  c.strokeStyle = '#7d1713'; c.lineWidth = Math.max(1, 0.035 * s); rr(c, bx, by, bw, bh, 0.08 * s); c.stroke();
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
  c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, 0.05 * sn); c.beginPath(); c.moveTo(xf - fw, yf - hf); c.lineTo(xf + fw, yf - hf); c.stroke();
}
function drawBeast(c, x, y, s, kind, t, dir) {
  var yeti = kind === 'yeti', bob = Math.abs(Math.sin(t * 7)) * 0.07 * s, sw = Math.sin(t * 7);
  ell(c, x, y, 0.62 * s, 0.13 * s, 'rgba(40,70,130,.25)');
  var body = yeti ? '#dff3ff' : '#fffaf0', shade = yeti ? '#a9d3f0' : '#e9dcc4', dark = yeti ? '#2a4d7a' : '#2a2a30';
  c.fillStyle = shade; rr(c, x - 0.34 * s, y - 0.5 * s + (sw > 0 ? 0 : 0.05 * s), 0.26 * s, 0.5 * s, 0.1 * s); c.fill();
  rr(c, x + 0.08 * s, y - 0.5 * s + (sw > 0 ? 0.05 * s : 0), 0.26 * s, 0.5 * s, 0.1 * s); c.fill();
  c.save(); c.translate(x - 0.5 * s, y - 1.1 * s - bob); c.rotate(0.4 + sw * 0.5); ell(c, 0, 0.25 * s, 0.17 * s, 0.4 * s, body); c.restore();
  c.save(); c.translate(x + 0.5 * s, y - 1.1 * s - bob); c.rotate(-0.4 - sw * 0.5); ell(c, 0, 0.25 * s, 0.17 * s, 0.4 * s, body); c.restore();
  ell(c, x, y - 0.8 * s - bob, 0.5 * s, 0.6 * s, body);
  ell(c, x - 0.12 * s, y - 0.62 * s - bob, 0.28 * s, 0.34 * s, 'rgba(255,255,255,.55)');
  ell(c, x + 0.2 * s, y - 0.6 * s - bob, 0.3 * s, 0.38 * s, 'rgba(120,160,200,.18)');
  var hy = y - 1.5 * s - bob;
  if (yeti) {
    ell(c, x - 0.3 * s, hy - 0.1 * s, 0.1 * s, 0.14 * s, body); ell(c, x + 0.3 * s, hy - 0.1 * s, 0.1 * s, 0.14 * s, body);
  } else {
    ell(c, x - 0.3 * s, hy - 0.26 * s, 0.12 * s, 0.12 * s, body); ell(c, x + 0.3 * s, hy - 0.26 * s, 0.12 * s, 0.12 * s, body);
    ell(c, x - 0.3 * s, hy - 0.26 * s, 0.06 * s, 0.06 * s, shade); ell(c, x + 0.3 * s, hy - 0.26 * s, 0.06 * s, 0.06 * s, shade);
  }
  ell(c, x, hy, 0.38 * s, 0.34 * s, body);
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
  ell(c, x, y, e + r * 0.08, r * 1.04, '#d58a00'); ell(c, x, y, e, r * 0.94, '#ffd23f');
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
  { id: 'gold', name: 'ذهبي ملكي', a: '#ffe066', b: '#e39a00', cost: 600 }
];
var HATS = [
  { id: 'none', name: 'بدون قبعة', cost: 0 },
  { id: 'beanie', name: 'طاقية صوف', cost: 120 },
  { id: 'party', name: 'قبعة احتفال', cost: 200 },
  { id: 'crown', name: 'تاج', cost: 500 }
];
function ribbon(c, x0, y0, len, drop, amp, ph, w0, flip) {
  var N = 8, up = [], lo = [];
  for (var i = 0; i <= N; i++) {
    var u = i / N, px = x0 + flip * (u * len + Math.sin(ph - u * 5) * amp * 0.25), py = y0 + u * drop + Math.sin(ph - u * 5 + 1.2) * amp * u, w = w0 * (1 - u * 0.45);
    up.push(px, py - w / 2); lo.push(px, py + w / 2);
  }
  for (i = 0; i < N; i++) {
    c.fillStyle = i % 2 ? '#fff' : '#ef4444'; c.beginPath(); c.moveTo(up[i * 2], up[i * 2 + 1]); c.lineTo(up[i * 2 + 2], up[i * 2 + 3]); c.lineTo(lo[i * 2 + 2], lo[i * 2 + 3]); c.lineTo(lo[i * 2], lo[i * 2 + 1]); c.closePath(); c.fill();
  }
}
function hero(c, S) {
  var sl = SLEDS[S.sled] || SLEDS[0], t = S.t, k = S.k;
  c.save(); c.translate(S.x, S.y); c.scale(k, k); c.rotate(S.tilt); c.scale(S.sw, S.sh);
  var bobY = S.grounded ? Math.sin(t * 22) * 0.9 * (S.speedN || 0) : 0; c.translate(0, bobY);
  // runners
  c.fillStyle = '#34415b'; rr(c, -42, -7, 11, 8, 4); c.fill(); rr(c, 31, -7, 11, 8, 4); c.fill();
  c.fillStyle = '#9fb0cf'; rr(c, -41, -7, 9, 3, 2); c.fill(); rr(c, 32, -7, 9, 3, 2); c.fill();
  var flap = S.flap;
  // body
  var gb = c.createLinearGradient(-26, 0, 26, 0); gb.addColorStop(0, '#171d33'); gb.addColorStop(0.55, '#2a3453'); gb.addColorStop(1, '#202944');
  ell(c, 0, -52, 25, 30, gb); ell(c, -9, -64, 8, 13, 'rgba(255,255,255,.09)', 0.2);
  [-1, 1].forEach(function (sd) {
    c.save(); c.translate(sd * 25, -56); c.rotate(sd * (0.45 + flap * 0.75)); ell(c, sd * 2, 10, 6.5, 18, '#1a2138'); ell(c, sd * 2.5, 6, 2.6, 9, 'rgba(255,255,255,.1)'); c.restore();
  });
  // plate
  var gp = c.createLinearGradient(0, -32, 0, -3); gp.addColorStop(0, sl.a); gp.addColorStop(1, sl.b);
  c.beginPath(); c.moveTo(-35, -32); c.lineTo(35, -32); c.quadraticCurveTo(47, -32, 45, -19); c.lineTo(43, -7); c.quadraticCurveTo(42, -3, 37, -3); c.lineTo(-37, -3); c.quadraticCurveTo(-42, -3, -43, -7); c.lineTo(-45, -19); c.quadraticCurveTo(-47, -32, -35, -32); c.closePath();
  c.fillStyle = gp; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.5)'; rr(c, -31, -30, 62, 4, 2); c.fill();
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
  var hy = -88 + (S.headDip || 0);
  ell(c, 0, hy, 22, 21.5, '#262e49'); ell(c, -8, hy - 8, 9, 6, 'rgba(255,255,255,.1)', -0.5);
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
  // scarf
  var amp = 5 + (S.speedN || 0) * 9 + fb * 8;
  ribbon(c, 6, -70, 38, 8, amp, t * 14, 9, 1); ribbon(c, -4, -68, 28, 14, amp * 0.8, t * 13 + 2, 8, -1);
  c.fillStyle = '#ef4444'; rr(c, -23, -77, 46, 11, 5.5); c.fill();
  c.fillStyle = '#fff'; [-14, -2, 10].forEach(function (sx2) { c.beginPath(); c.moveTo(sx2, -77); c.lineTo(sx2 + 5, -77); c.lineTo(sx2 + 3, -66); c.lineTo(sx2 - 2, -66); c.closePath(); c.fill(); });
  c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, -21, -76, 42, 3, 1.5); c.fill();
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
  }
  c.restore();
}
function bubble(c, x, y, k, a, t) {
  var rx = 58 * k, ry = 66 * k, cy = y - 52 * k, g = c.createRadialGradient(x - rx * 0.3, cy - ry * 0.3, rx * 0.1, x, cy, ry);
  g.addColorStop(0, 'rgba(160,225,255,.05)'); g.addColorStop(0.75, 'rgba(120,205,255,' + (0.14 * a) + ')'); g.addColorStop(1, 'rgba(140,220,255,' + (0.5 * a) + ')');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(210,245,255,' + (0.8 * a) + ')'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,' + (0.7 * a) + ')'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(x, cy, rx * 0.78, PI * 1.15, PI * 1.4); c.stroke();
}

SR.art = { theme: theme, T: T, SLEDS: SLEDS, HATS: HATS, ORB: ORB, drawSky: drawSky, drawMountains: drawMountains, drawGround: drawGround, drawPine: drawPine, drawRock: drawRock, drawIce: drawIce,
  drawBarrier: drawBarrier, drawRamp: drawRamp, drawBeast: drawBeast, drawCoin: drawCoin, drawOrb: drawOrb, drawIcon: drawIcon, hero: hero, bubble: bubble, drawHalo: drawHalo, ell: ell, rr: rr, poly: poly };
})(window.SR = window.SR || {});
