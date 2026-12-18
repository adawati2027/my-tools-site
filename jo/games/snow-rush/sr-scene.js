(function (SR) {
'use strict';
var A = SR.art, PI = Math.PI, TAU = PI * 2;
var OL = 'rgba(14,30,78,.9)', RW = 1.62;
var HOUSE = [['#e0a868', '#a86a3c'], ['#d4806a', '#8f4a3c'], ['#9cc0dc', '#5f87a8'], ['#e6cd86', '#b08f45'], ['#8fc4e8', '#4f86b5']];

function pj(X, wx, z, h) { var f = X.cam.f / z; return [X.cam.W / 2 + (wx - X.cam.camX + X.cam.curveW(z)) * f, X.cam.hor + (X.cam.camH - h) * f, f]; }
function quad(c, a, b, d, e2, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e2[0], e2[1]); c.closePath(); c.fill(); }
function beam(c, X, wx, z0, z1, h, th, col) {
  var a = pj(X, wx, z0, h), b = pj(X, wx, z1, h); c.strokeStyle = col; c.lineWidth = Math.max(1, th * (a[2] + b[2]) * 0.5); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
}
function glow(c, x, y, r, a, name) { if (a > 0.02) A.drawHalo(c, name || 'yellow', x, y, r, a); }

function house(c, x, y, s, k, X) {
  var pal = HOUSE[k % HOUSE.length], sz = k === 4 ? 0.72 : 1, w = 1.25 * sz, h = 1.5 * sz, night = X.night, lit = 0.8 + night * 0.2;
  A.ell(c, x + 0.3 * s, y, 1.5 * sz * s, 0.2 * s, 'rgba(40,70,130,.3)');
  c.fillStyle = pal[0]; c.fillRect(x - w * s, y - h * s, w * 2 * s, h * s);
  c.fillStyle = pal[1]; c.fillRect(x + w * 0.55 * s, y - h * s, w * 0.45 * s, h * s);
  c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.045 * s); c.strokeRect(x - w * s, y - h * s, w * 2 * s, h * s);
  var cx2 = x + 0.82 * sz * s;
  c.fillStyle = '#9b4a38'; c.fillRect(cx2 - 0.14 * s, y - (h + 1.05) * s, 0.28 * s, 0.7 * s); c.fillStyle = '#f4faff'; c.fillRect(cx2 - 0.18 * s, y - (h + 1.1) * s, 0.36 * s, 0.1 * s);
  c.fillStyle = '#6a4636'; c.beginPath(); c.moveTo(x - (w + 0.22) * s, y - h * s); c.lineTo(x, y - (h + 1.0 * sz) * s); c.lineTo(x + (w + 0.22) * s, y - h * s); c.closePath(); c.fill();
  c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(x - (w + 0.1) * s, y - (h + 0.06) * s); c.lineTo(x, y - (h + 1.0 * sz + 0.1) * s); c.lineTo(x + (w + 0.1) * s, y - (h + 0.06) * s); c.closePath(); c.fill();
  c.strokeStyle = OL; c.beginPath(); c.moveTo(x - (w + 0.22) * s, y - h * s); c.lineTo(x, y - (h + 1.0 * sz) * s); c.lineTo(x + (w + 0.22) * s, y - h * s); c.stroke();
  var ww = 0.38 * sz, wh = 0.42 * sz, wy = y - (h * 0.82) * s;
  [-0.62, 0.34].forEach(function (ox) {
    var wx = x + ox * sz * s;
    glow(c, wx + ww * 0.5 * s, wy + wh * 0.5 * s, 1.1 * s * sz, 0.28 + night * 0.5);
    c.fillStyle = 'rgb(255,' + ((205 + lit * 20) | 0) + ',96)'; c.fillRect(wx, wy, ww * s, wh * s);
    c.strokeStyle = '#5a3a28'; c.lineWidth = Math.max(1, 0.05 * s); c.strokeRect(wx, wy, ww * s, wh * s);
    c.beginPath(); c.moveTo(wx + ww * 0.5 * s, wy); c.lineTo(wx + ww * 0.5 * s, wy + wh * s); c.moveTo(wx, wy + wh * 0.5 * s); c.lineTo(wx + ww * s, wy + wh * 0.5 * s); c.stroke();
  });
  c.fillStyle = '#5a3320'; c.fillRect(x - 0.17 * sz * s, y - 0.72 * sz * s, 0.34 * sz * s, 0.72 * sz * s);
  var t0 = X.time * 0.35 + (k * 0.27);
  for (var i = 0; i < 3; i++) {
    var u = (t0 + i / 3) % 1, px = cx2 + Math.sin(X.time * 1.3 + i * 2) * 0.12 * s + u * 0.55 * s, py = y - (h + 1.2) * s - u * 1.5 * s, r = (0.1 + u * 0.22) * s;
    c.globalAlpha = X.a * (1 - u) * 0.55; c.fillStyle = '#eef3fa'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill();
  }
  c.globalAlpha = X.a;
}
function fence(c, x, y, s, k, X) {
  var z1 = X.z + 3.0; beam(c, X, X.wx, X.z, z1, 0.82, 0.07, '#7a4a26'); beam(c, X, X.wx, X.z, z1, 0.42, 0.07, '#7a4a26');
  c.fillStyle = '#8a5a2e'; c.fillRect(x - 0.06 * s, y - 0.95 * s, 0.12 * s, 0.95 * s);
  c.fillStyle = '#fbfdff'; c.fillRect(x - 0.09 * s, y - 1.0 * s, 0.18 * s, 0.1 * s);
}
function lamp(c, x, y, s, k, X) {
  var night = X.night, a = 0.5 + night * 0.5;
  A.ell(c, x, y, 0.3 * s, 0.06 * s, 'rgba(40,70,130,.3)');
  c.fillStyle = '#2b2f3f'; c.fillRect(x - 0.05 * s, y - 2.2 * s, 0.1 * s, 2.2 * s); c.fillRect(x - 0.12 * s, y - 0.18 * s, 0.24 * s, 0.18 * s);
  glow(c, x, y - 2.3 * s, 1.5 * s, a, 'yellow');
  c.fillStyle = '#2b2f3f'; c.fillRect(x - 0.17 * s, y - 2.42 * s, 0.34 * s, 0.08 * s);
  c.fillStyle = '#ffe58a'; c.fillRect(x - 0.12 * s, y - 2.34 * s, 0.24 * s, 0.3 * s);
  c.strokeStyle = '#2b2f3f'; c.lineWidth = Math.max(1, 0.03 * s); c.strokeRect(x - 0.12 * s, y - 2.34 * s, 0.24 * s, 0.3 * s);
  c.fillStyle = '#f4faff'; c.fillRect(x - 0.18 * s, y - 2.48 * s, 0.36 * s, 0.07 * s);
}
function sign(c, x, y, s, k, X) {
  A.ell(c, x + 0.1 * s, y, 0.35 * s, 0.07 * s, 'rgba(40,70,130,.3)');
  c.fillStyle = '#5b4a3a'; c.fillRect(x - 0.05 * s, y - 1.7 * s, 0.1 * s, 1.7 * s);
  var cy = y - 2.0 * s, r = 0.55 * s, dir = X.wx < 0 ? 1 : -1;
  c.lineJoin = 'round';
  if (k === 1) {
    A.rr(c, x - r, cy - r, r * 2, r * 2, 0.12 * s); c.fillStyle = '#2f7de0'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, 0.06 * s); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, 0.13 * s); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.25 * s * dir, cy - 0.28 * s); c.lineTo(x + 0.15 * s * dir, cy); c.lineTo(x - 0.25 * s * dir, cy + 0.28 * s); c.stroke();
  } else {
    c.fillStyle = '#ffcc1f'; c.beginPath(); c.moveTo(x, cy - r * 1.05); c.lineTo(x + r * 1.1, cy + r * 0.8); c.lineTo(x - r * 1.1, cy + r * 0.8); c.closePath(); c.fill();
    c.strokeStyle = '#161a2c'; c.lineWidth = Math.max(1.5, 0.07 * s); c.stroke();
    c.fillStyle = '#161a2c'; c.fillRect(x - 0.05 * s, cy - 0.3 * s, 0.1 * s, 0.4 * s); c.fillRect(x - 0.05 * s, cy + 0.18 * s, 0.1 * s, 0.1 * s);
  }
}
function rib(c, x, y, s, k, X) {
  var z0 = X.z, z1 = z0 + 2.6, ice = k & 2, night = X.night, hh = 3.5;
  var xi = RW + 0.4, a0 = pj(X, -xi, z0, 0), a1 = pj(X, -xi, z0, hh), b0 = pj(X, -xi, z1, 0), b1 = pj(X, -xi, z1, hh);
  var c0 = pj(X, xi, z0, 0), c1 = pj(X, xi, z0, hh), d0 = pj(X, xi, z1, 0), d1 = pj(X, xi, z1, hh);
  var wallC = ice ? '#2f6fa3' : '#2a2f4a', roofC = ice ? '#1e4d7c' : '#171b30';
  quad(c, a0, a1, b1, b0, wallC); quad(c, c0, c1, d1, d0, wallC); quad(c, a1, c1, d1, b1, roofC);
  var pw = 0.32, postC = ice ? '#8fdcff' : '#6a4a30', postH = ice ? '#d6f4ff' : '#9a7048';
  var s0 = a0[2];
  c.fillStyle = postC; c.fillRect(a0[0] - pw * s0 * 0.5, a1[1], pw * s0, a0[1] - a1[1]); c.fillRect(c0[0] - pw * s0 * 0.5, c1[1], pw * s0, c0[1] - c1[1]);
  c.fillStyle = postH; c.fillRect(a0[0] - pw * s0 * 0.5, a1[1], pw * s0 * 0.3, a0[1] - a1[1]); c.fillRect(c0[0] - pw * s0 * 0.5, c1[1], pw * s0 * 0.3, c0[1] - c1[1]);
  c.fillStyle = ice ? '#bff0ff' : '#7b5638'; c.fillRect(a1[0] - pw * s0 * 0.5, a1[1] - 0.3 * s0, c1[0] - a1[0] + pw * s0, 0.3 * s0);
  c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.035 * s0); c.strokeRect(a1[0] - pw * s0 * 0.5, a1[1] - 0.3 * s0, c1[0] - a1[0] + pw * s0, 0.3 * s0);
  if (ice) {
    c.fillStyle = 'rgba(200,245,255,.85)';
    for (var i = 0; i < 4; i++) { var ix = a1[0] + (c1[0] - a1[0]) * (0.18 + i * 0.22), ln = (0.35 + ((k >> 2) + i) % 3 * 0.18) * s0; c.beginPath(); c.moveTo(ix - 0.1 * s0, a1[1]); c.lineTo(ix + 0.1 * s0, a1[1]); c.lineTo(ix, a1[1] + ln); c.closePath(); c.fill(); }
  }
  if (k & 1) {
    var lx = (a1[0] + c1[0]) / 2, ly = a1[1] + 0.2 * s0;
    glow(c, lx, ly, 2.4 * s0, 0.65 + night * 0.3, ice ? 'blue' : 'orange'); glow(c, lx, ly, 0.8 * s0, 1, 'white');
    c.fillStyle = ice ? '#e8fbff' : '#fff2b0'; c.fillRect(lx - 0.14 * s0, ly - 0.05 * s0, 0.28 * s0, 0.16 * s0);
  }
}
function portal(c, x, y, s, k, X) {
  var xi = RW + 0.5, w = 0.75, hh = k === 2 ? 3.4 : 4.1, L = pj(X, -xi, X.z, 0), R = pj(X, xi, X.z, 0), s0 = L[2];
  var col = k === 1 ? ['#7fc4ee', '#c6ecff'] : k === 2 ? ['#7a4a26', '#a8693a'] : ['#69738f', '#8d98b4'];
  A.ell(c, x, y, xi * s, 0.18 * s, 'rgba(30,50,100,.28)');
  function post(px) { c.fillStyle = col[0]; c.fillRect(px - w * s0 * 0.5, y - hh * s0, w * s0, hh * s0); c.fillStyle = col[1]; c.fillRect(px - w * s0 * 0.5, y - hh * s0, w * s0 * 0.32, hh * s0); c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.04 * s0); c.strokeRect(px - w * s0 * 0.5, y - hh * s0, w * s0, hh * s0); }
  post(L[0]); post(R[0]);
  var th = k === 2 ? 0.45 : 0.9, bx = L[0] - w * s0 * 0.5 - 0.25 * s0, bw = R[0] - L[0] + w * s0 + 0.5 * s0;
  c.fillStyle = col[0]; c.fillRect(bx, y - (hh + th) * s0, bw, th * s0); c.fillStyle = col[1]; c.fillRect(bx, y - (hh + th) * s0, bw, th * s0 * 0.3);
  c.strokeStyle = OL; c.strokeRect(bx, y - (hh + th) * s0, bw, th * s0);
  c.fillStyle = '#fbfdff'; c.fillRect(bx - 0.05 * s0, y - (hh + th + 0.18) * s0, bw + 0.1 * s0, 0.2 * s0);
  if (k === 2) { var mx = (L[0] + R[0]) / 2; glow(c, mx, y - hh * s0, 2.0 * s0, 0.55 + X.night * 0.4, 'orange'); c.fillStyle = '#ffd86b'; c.fillRect(mx - 0.12 * s0, y - hh * s0, 0.24 * s0, 0.3 * s0); }
  else { var cx3 = (L[0] + R[0]) / 2; glow(c, cx3, y - (hh - 0.3) * s0, 3.2 * s0, 0.5 + X.night * 0.3, k === 1 ? 'blue' : 'orange'); }
}
function cliff(c, x, y, s, k, X) {
  var sd = X.wx < 0 ? -1 : 1, sc = 0.9 + (k % 3) * 0.18;
  A.ell(c, x, y, 1.5 * s, 0.2 * s, 'rgba(30,50,100,.3)');
  var P = [-1.3, 0, -1.2, -2.2, -0.7, -3.3, -0.1, -3.0, 0.5, -4.0 * sc, 1.0, -3.0, 1.3, -1.8, 1.3, 0];
  A.poly(c, P, '#56648a', x, y, s * sc); A.poly(c, [0.1, -3.1, 0.5, -4.0 * sc, 1.0, -3.0, 1.3, -1.8, 1.3, 0, 0.35, 0, 0.45, -1.6], '#8191b4', x, y, s * sc);
  A.poly(c, [-1.3, 0, -1.2, -2.2, -0.85, -2.2, -0.9, 0], '#434f72', x, y, s * sc);
  A.poly(c, [-0.7, -3.3, -0.1, -3.0, 0.5, -4.0 * sc, 0.1, -3.4, -0.3, -2.7, -0.75, -2.9], '#f6fbff', x, y, s * sc);
  A.poly(c, [-1.3, 0, -1.2, -2.2, -0.7, -3.3, -0.1, -3.0, 0.5, -4.0 * sc, 1.0, -3.0, 1.3, -1.8, 1.3, 0], null, x, y, s * sc); c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.04 * s); c.stroke();
}
function railpost(c, x, y, s, k, X) {
  var z1 = X.z + 2.4; beam(c, X, X.wx, X.z, z1, 1.0, 0.09, '#a0693a'); beam(c, X, X.wx, X.z, z1, 0.55, 0.07, '#7a4a26');
  c.fillStyle = '#8a5a2e'; c.fillRect(x - 0.08 * s, y - 1.12 * s, 0.16 * s, 1.14 * s); c.fillStyle = '#fbfdff'; c.fillRect(x - 0.11 * s, y - 1.17 * s, 0.22 * s, 0.1 * s);
  c.strokeStyle = OL; c.lineWidth = Math.max(1, 0.02 * s); c.strokeRect(x - 0.08 * s, y - 1.12 * s, 0.16 * s, 1.14 * s);
}
function draw(c, e, x, y, s, X) {
  X.wx = e.x; X.z = e.z;
  switch (e.t) {
    case 5: house(c, x, y, s, e.k | 0, X); break;
    case 6: fence(c, x, y, s, e.k | 0, X); break;
    case 7: lamp(c, x, y, s, e.k | 0, X); break;
    case 8: sign(c, x, y, s, e.k | 0, X); break;
    case 9: rib(c, x, y, s, e.k | 0, X); break;
    case 10: portal(c, x, y, s, e.k | 0, X); break;
    case 11: cliff(c, x, y, s, e.k | 0, X); break;
    case 12: railpost(c, x, y, s, e.k | 0, X); break;
  }
}
SR.scene = { draw: draw };
})(window.SR = window.SR || {});
