(function (SR) {
'use strict';
var R = SR.real = { ready: false, n: 0, bk: {}, q: 2, ppuMul: 1, shadowA: 0.5 };
function mkc(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
var sd = 1; function rs(n) { sd = (n >>> 0) || 1; } function rnd() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
function hash(x, y) { var n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function vn(x, y) { var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 7.3, y * 2.1 + 1.7) * 0.3 + vn(x * 4.3 + 3.1, y * 4.3 + 9.2) * 0.15; }
R.fbm = fbm; R.vn = vn; R.hash = hash; R.mkc = mkc;

function blur1(src, dst, w, h, r, hz) {
  var n = 2 * r + 1, i, s, x, y;
  if (hz) { for (y = 0; y < h; y++) { var o = y * w; s = 0; for (i = -r; i <= r; i++) s += src[o + Math.min(w - 1, Math.max(0, i))]; for (x = 0; x < w; x++) { dst[o + x] = s / n; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } } }
  else { for (x = 0; x < w; x++) { s = 0; for (i = -r; i <= r; i++) s += src[Math.min(h - 1, Math.max(0, i)) * w + x]; for (y = 0; y < h; y++) { dst[y * w + x] = s / n; s += src[Math.min(h - 1, y + r + 1) * w + x] - src[Math.max(0, y - r) * w + x]; } } }
}
function blur(a, w, h, r, p) { var t = new Float32Array(a.length); for (var k = 0; k < (p || 1); k++) { blur1(a, t, w, h, r, true); blur1(t, a, w, h, r, false); } return a; }
R.blur = blur;

var LX = -0.5, LY = -0.62, LZ = 0.6, ll = Math.sqrt(LX * LX + LY * LY + LZ * LZ); LX /= ll; LY /= ll; LZ /= ll;
var HX = LX, HY = LY, HZ = LZ + 1, hl = Math.sqrt(HX * HX + HY * HY + HZ * HZ); HX /= hl; HY /= hl; HZ /= hl;

R.bake = function (o) {
  var ppu = o.ppu * R.ppuMul, W = Math.ceil(o.w * ppu), Hh = Math.ceil(o.h * ppu), ax = Math.round(o.ax * ppu), ay = Math.round(o.ay * ppu), m = o.mat || {};
  var cv = mkc(W, Hh), c = cv.getContext('2d'), hv = mkc(W, Hh), hc = hv.getContext('2d');
  c.setTransform(ppu, 0, 0, ppu, ax, ay); hc.setTransform(ppu, 0, 0, ppu, ax, ay);
  o.paint(c, hc, ppu);
  c.setTransform(1, 0, 0, 1, 0, 0); hc.setTransform(1, 0, 0, 1, 0, 0);
  var A = c.getImageData(0, 0, W, Hh), d = A.data, hd = hc.getImageData(0, 0, W, Hh).data, N = W * Hh, i, x, y;
  var al = new Float32Array(N), pil = new Float32Array(N), ht = new Float32Array(N), hb;
  for (i = 0; i < N; i++) { al[i] = d[i * 4 + 3] / 255; pil[i] = al[i]; }
  blur(pil, W, Hh, Math.max(2, Math.round((m.pr || 0.1) * ppu)), 2);
  var hs = m.hs || 0, ps = m.ps || 0, bump = (m.bump || 0.02) * ppu, nf = (m.nf || 14) / ppu, ns = o.seed || 3;
  for (y = 0; y < Hh; y++) for (x = 0; x < W; x++) { i = y * W + x; ht[i] = (hd[i * 4] / 255 * hs + pil[i] * ps) * ppu * al[i] + (fbm(x * nf + ns, y * nf * (m.ny || 1) + ns * 2) - 0.5) * bump * 2 * al[i]; }
  blur(ht, W, Hh, Math.max(1, Math.round(ppu * 0.008)), 1);
  hb = new Float32Array(ht); blur(hb, W, Hh, Math.max(3, Math.round(ppu * 0.09)), 2);
  var sunI = m.sun == null ? 1.0 : m.sun, ambI = m.amb == null ? 0.82 : m.amb, spec = m.spec || 0, sp = m.sp || 24, rim = m.rim == null ? 0.35 : m.rim, aoK = m.ao == null ? 0.7 : m.ao, snowTop = m.snowTop || 0, snowThr = m.snowThr == null ? 0.5 : m.snowThr, sss = m.sss == null ? 1 : m.sss, aoR = 0.1 * ppu, k = m.slope == null ? 1 : m.slope;
  for (y = 0; y < Hh; y++) for (x = 0; x < W; x++) {
    i = y * W + x; var a = al[i]; if (a < 0.004) continue;
    var xl = x > 0 ? i - 1 : i, xr = x < W - 1 ? i + 1 : i, yu = y > 0 ? i - W : i, yd = y < Hh - 1 ? i + W : i;
    var nx = -(ht[xr] - ht[xl]) * 0.5 * k, ny = -(ht[yd] - ht[yu]) * 0.5 * k, nz = 1, nl = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= nl; ny *= nl; nz *= nl;
    var r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), lum = (r + g + b) / 3, up = -ny;
    if (snowTop > 0) { var sm = (up + (fbm(x * nf * 0.7 + 11, y * nf * 0.7 + 5) - 0.5) * 0.5 - (snowThr - 0.2)) / 0.3; sm = sm < 0 ? 0 : sm > 1 ? 1 : sm; sm = sm * sm * (3 - 2 * sm) * snowTop; r += (0.95 - r) * sm; g += (0.97 - g) * sm; b += (1 - b) * sm; mx = Math.max(r, g, b); mn = Math.min(r, g, b); lum = (r + g + b) / 3; }
    var sn = (lum - 0.78) * 7; sn = sn < 0 ? 0 : sn > 1 ? 1 : sn; var sat = (mx - mn) * 3; sn *= 1 - (sat > 1 ? 1 : sat); sn *= sss;
    var dt = nx * LX + ny * LY + nz * LZ, diff = dt > 0 ? dt : 0, wrap = (dt + 0.35) / 1.35; wrap = wrap < 0 ? 0 : wrap > 1 ? 1 : wrap;
    var up01 = 0.5 + 0.5 * up, ao = 1 - aoK * Math.min(1, Math.max(0, (hb[i] - ht[i]) / aoR));
    var lr = (1.0 * diff * sunI + (0.5 + 0.1 * up01) * ambI * ao), lg = (0.96 * diff * sunI + (0.6 + 0.07 * up01) * ambI * ao), lb = (0.86 * diff * sunI + (0.72 + 0.28 * up01) * ambI * ao);
    var R2 = r * lr, G2 = g * lg, B2 = b * lb;
    if (sn > 0) { var sh = 1 - wrap; R2 += sn * (sh * 0.04 + (wrap > 0.25 && wrap < 0.55 ? 0.05 : 0) * 0.6); G2 += sn * sh * 0.1; B2 += sn * sh * 0.2 * ao + sn * sh * 0.05; }
    if (spec > 0) { var dh = nx * HX + ny * HY + nz * HZ; if (dh > 0) { var sv = Math.pow(dh, sp) * spec; R2 += sv * 0.95; G2 += sv; B2 += sv; } }
    if (sn > 0 && diff > 0.45 && hash(x, y) > 0.987) { R2 += 0.5 * sn; G2 += 0.5 * sn; B2 += 0.5 * sn; }
    if (rim > 0) { var rr = 1 - nz; rr = rr * rr * rr * rim * (nx > 0 ? 1 : 0.35); R2 += rr * 0.5; G2 += rr * 0.75; B2 += rr * 1.0; }
    d[i * 4] = R2 > 1 ? 255 : R2 * 255; d[i * 4 + 1] = G2 > 1 ? 255 : G2 * 255; d[i * 4 + 2] = B2 > 1 ? 255 : B2 * 255;
  }
  c.putImageData(A, 0, 0);
  var mips = [cv], lv = cv, nm = 4;
  for (i = 1; i < nm; i++) { var w2 = Math.max(2, lv.width >> 1), h2 = Math.max(2, lv.height >> 1), t = mkc(w2, h2), tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; tc.drawImage(lv, 0, 0, w2, h2); mips.push(t); lv = t; }
  var out = { mips: mips, ppu: ppu, ax: ax, ay: ay, w: W, h: Hh, sh: null };
  if (o.shadow !== false) out.sh = shadow(out, o.shk == null ? 0.5 : o.shk, o.shc == null ? 0.24 : o.shc);
  return out;
};

function shadow(bk, k, cc) {
  var L = Math.min(2, bk.mips.length - 1), src = bk.mips[L], q = 1 << L, sw = src.width, sh = src.height, ax = bk.ax / q, ay = bk.ay / q, p = 4;
  var SW = Math.ceil(sw + k * ay + 2 * p), SH = Math.ceil(cc * ay + 2 * p + 2), cv = mkc(SW, SH), c = cv.getContext('2d');
  c.setTransform(1, 0, -k, -cc, ax + p, p); c.drawImage(src, -ax, -ay); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgb(22,40,96)'; c.fillRect(0, 0, SW, SH);
  var D = c.getImageData(0, 0, SW, SH), d = D.data, a = new Float32Array(SW * SH), i;
  for (i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  blur(a, SW, SH, 2, 2);
  for (i = 0; i < a.length; i++) d[i * 4 + 3] = a[i] * 255;
  c.putImageData(D, 0, 0);
  return { cv: cv, ax: ax + p, ay: p, q: q };
}

R.draw = function (bk, c, x, y, s, shA) {
  if (!bk) return false;
  var l = Math.floor(Math.log(bk.ppu / s) / Math.LN2); l = l < 0 ? 0 : l >= bk.mips.length ? bk.mips.length - 1 : l;
  var q = 1 << l, img = bk.mips[l], kk = s / (bk.ppu / q);
  if (bk.sh && shA > 0) { var ga = c.globalAlpha, S = bk.sh, k2 = s / (bk.ppu / S.q); c.globalAlpha = ga * shA; c.drawImage(S.cv, x - S.ax * k2, y - S.ay * k2, S.cv.width * k2, S.cv.height * k2); c.globalAlpha = ga; }
  c.drawImage(img, x - bk.ax / q * kk, y - bk.ay / q * kk, img.width * kk, img.height * kk);
  return true;
};

function poly(c, p, fill) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
function hg(hc, x0, x1, lo, mid, hi) { var g = hc.createLinearGradient(x0, 0, x1, 0), f = function (v) { v = Math.round(v * 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }; g.addColorStop(0, f(lo)); g.addColorStop(0.5, f(mid)); g.addColorStop(1, f(hi == null ? lo : hi)); return g; }
function gray(v) { v = Math.round(v * 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
R.poly = poly; R.hg = hg; R.gray = gray; R.rs = rs; R.rnd = rnd;

/* ---------- prop painters (world units, anchor at base centre, y up = negative) ---------- */
function tierPoly(half, yb, tip, drop, v) {
  var pts = [0, tip], n = 12, i, t, x, y, R = [], lobes = 4 + (v % 2);
  for (i = 1; i <= n; i++) { t = i / n; x = half * Math.pow(t, 0.9) * (1 + (rnd() - 0.5) * 0.08); y = tip + (yb - tip) * t + t * t * drop * 0.3; pts.push(x, y); }
  for (i = 0; i <= 20; i++) { t = 1 - i / 20; x = half * t; y = yb + drop * 0.3 + drop * 0.9 * Math.pow(Math.abs(Math.sin(t * lobes * 3.1416)), 0.75) * (0.6 + 0.4 * t) + (rnd() - 0.5) * 0.015; pts.push(x, y); R.push(-x, y); }
  for (i = n; i >= 1; i--) { t = i / n; pts.push(-half * Math.pow(t, 0.9) * (1 + (rnd() - 0.5) * 0.08), tip + (yb - tip) * t + t * t * drop * 0.3); }
  var out = pts.slice(0, pts.length), k;
  var L = [0, tip]; for (i = 1; i <= n; i++) { t = i / n; L.push(-half * Math.pow(t, 0.9), tip + (yb - tip) * t + t * t * drop * 0.3); }
  var full = [0, tip];
  for (i = 2; i < 2 + n * 2; i += 2) full.push(pts[i], pts[i + 1]);
  for (i = 0; i <= 20; i++) { t = 1 - i / 20; x = half * t; y = yb + drop * 0.3 + drop * 0.9 * Math.pow(Math.abs(Math.sin(t * lobes * 3.1416)), 0.75) * (0.6 + 0.4 * t); full.push(x, y); }
  for (i = 0; i <= 20; i++) { t = i / 20; x = -half * t; y = yb + drop * 0.3 + drop * 0.9 * Math.pow(Math.abs(Math.sin(t * lobes * 3.1416 + 1.2)), 0.75) * (0.6 + 0.4 * t); full.push(x, y); }
  for (i = n; i >= 1; i--) { t = i / n; full.push(-half * Math.pow(t, 0.9), tip + (yb - tip) * t + t * t * drop * 0.3); }
  return full;
}
function paintPine(v) {
  return function (c, hc, ppu) {
    rs(77 + v * 131);
    var HALF = [0.66, 0.55, 0.43, 0.29], YB = [-0.3, -0.82, -1.3, -1.74], TIP = [-1.4, -1.8, -2.16, -2.5], hue = [[28, 106, 70], [34, 118, 76], [24, 98, 62]][v % 3], i, j;
    c.fillStyle = '#2b1d12'; c.fillRect(-0.11, -0.5, 0.22, 0.52);
    hc.fillStyle = hg(hc, -0.11, 0.11, 0.1, 0.9); hc.fillRect(-0.11, -0.5, 0.22, 0.52);
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 0.012; for (i = 0; i < 9; i++) { var bx = -0.1 + rnd() * 0.2; c.beginPath(); c.moveTo(bx, -0.5 + rnd() * 0.1); c.lineTo(bx + (rnd() - 0.5) * 0.03, -0.02); c.stroke(); }
    c.fillStyle = '#9ab0cc'; c.beginPath(); c.ellipse(0, -0.02, 0.5, 0.085, 0, 0, 6.3); c.fill();
    hc.fillStyle = gray(0.4); hc.beginPath(); hc.ellipse(0, -0.02, 0.5, 0.085, 0, 0, 6.3); hc.fill();
    for (i = 0; i < 4; i++) {
      var P = tierPoly(HALF[i] * (0.97 + v * 0.03), YB[i], TIP[i], 0.1, v + i);
      if (i > 0) { c.save(); poly(c, tierPoly(HALF[i - 1] * 0.97, YB[i - 1], TIP[i - 1], 0.1, v + i - 1)); c.clip(); var sg = c.createRadialGradient(0, YB[i] - 0.05, 0.05, 0, YB[i] - 0.05, HALF[i] * 1.2); sg.addColorStop(0, 'rgba(0,12,8,.62)'); sg.addColorStop(1, 'rgba(0,12,8,0)'); c.fillStyle = sg; c.fillRect(-1, YB[i] - 0.6, 2, 0.9); c.restore(); }
      var g = c.createLinearGradient(0, TIP[i], 0, YB[i]); g.addColorStop(0, 'rgb(' + (hue[0] + 14) + ',' + (hue[1] + 22) + ',' + (hue[2] + 14) + ')'); g.addColorStop(1, 'rgb(' + (hue[0] - 12) + ',' + (hue[1] - 36) + ',' + (hue[2] - 26) + ')');
      poly(c, P, g); poly(hc, P, null); hc.fillStyle = hg(hc, -HALF[i], HALF[i], 0.18, 1, 0.18); hc.fill();
      c.save(); poly(c, P); c.clip(); hc.save(); poly(hc, P); hc.clip();
      var vg = hc.createLinearGradient(0, TIP[i], 0, YB[i] + 0.12); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); hc.fillStyle = vg; hc.fillRect(-1, TIP[i], 2, 1.4);
      c.lineCap = 'round'; for (j = 0; j < 260; j++) {
        var nx = (rnd() * 2 - 1) * HALF[i], ny = TIP[i] + rnd() * (YB[i] - TIP[i] + 0.1), ang = 1.57 + (nx > 0 ? 0.55 : -0.55) * rnd() + (rnd() - 0.5) * 0.5, ln = 0.05 + rnd() * 0.08;
        c.strokeStyle = rnd() < 0.5 ? 'rgba(4,34,22,.55)' : 'rgba(' + (hue[0] + 60) + ',' + (hue[1] + 70) + ',' + (hue[2] + 40) + ',.35)'; c.lineWidth = 0.011 + rnd() * 0.008;
        c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx + Math.cos(ang) * ln, ny + Math.sin(ang) * ln); c.stroke();
      }
      c.restore(); hc.restore();
      var yTop = i < 3 ? YB[i + 1] - 0.1 : TIP[i] - 0.02, yBot0 = i < 3 ? YB[i] - 0.16 : TIP[i] + (YB[i] - TIP[i]) * 0.55, SN = [-1, yTop, 1, yTop];
      for (j = 0; j <= 16; j++) { var tx = 1 - j / 8; SN.push(tx * HALF[i] * 1.05, yBot0 + 0.055 * Math.sin(tx * 13 + v * 2 + i) + 0.035 * Math.sin(tx * 29 + i) + (i < 3 ? 0 : -Math.abs(tx) * 0.3)); }
      c.save(); poly(c, P); c.clip(); hc.save(); poly(hc, P); hc.clip();
      poly(c, SN, '#f3f8ff'); poly(hc, SN, null); hc.fillStyle = hg(hc, -HALF[i], HALF[i], 0.55, 1.05, 0.55); hc.fill();
      c.restore(); hc.restore();
    }
  };
}
function paintRock(v) {
  return function (c, hc, ppu) {
    rs(901 + v * 57);
    var n = 11, cx = 0, cy = -0.3, V = [], i, rx = 0.52, ry = 0.5;
    for (i = 0; i < n; i++) { var an = i / n * 6.2832 + (rnd() - 0.5) * 0.35, rr = 0.82 + rnd() * 0.3; V.push([cx + Math.cos(an) * rx * rr * (1 + v * 0.06), Math.min(0, cy + Math.sin(an) * ry * rr)]); }
    var P = []; V.forEach(function (p) { P.push(p[0], p[1]); });
    var g = c.createLinearGradient(0, -0.8, 0, 0); g.addColorStop(0, '#8a8d98'); g.addColorStop(1, '#575a68'); poly(c, P, g);
    c.save(); poly(c, P); c.clip();
    for (i = 0; i < 90; i++) { var px = (rnd() * 2 - 1) * 0.55, py = -rnd() * 0.85, rz = 0.02 + rnd() * 0.08, L = 70 + rnd() * 80 | 0; c.fillStyle = 'rgba(' + (L - 4) + ',' + (L - 4) + ',' + (L + 6) + ',' + (0.14 + rnd() * 0.2) + ')'; c.beginPath(); c.ellipse(px, py, rz * 1.6, rz, rnd() * 3, 0, 6.3); c.fill(); }
    c.strokeStyle = 'rgba(25,26,38,.45)'; c.lineWidth = 0.01; for (i = 0; i < 7; i++) { var ax = (rnd() * 2 - 1) * 0.4, ay = -0.1 - rnd() * 0.5; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + (rnd() - 0.5) * 0.3, ay + (rnd() - 0.3) * 0.2); c.stroke(); }
    c.restore();
    var rg = hc.createRadialGradient(-0.08, -0.45, 0.02, 0, -0.3, 0.62); rg.addColorStop(0, gray(1)); rg.addColorStop(0.55, gray(0.7)); rg.addColorStop(1, gray(0.12)); poly(hc, P, rg);
  };
}
function paintIce(c, hc, ppu) {
  rs(4242);
  var sh = [[0, 0.5, 1.95, 0, 0.1, 0.1], [-0.36, 0.3, 1.2, -0.12, 0.1, 0.1], [0.34, 0.28, 1.0, 0.1, 0.1, 0.1]], i, j;
  c.fillStyle = '#cfe9fb'; c.beginPath(); c.ellipse(0, -0.02, 0.62, 0.1, 0, 0, 6.3); c.fill(); hc.fillStyle = gray(0.3); hc.beginPath(); hc.ellipse(0, -0.02, 0.62, 0.1, 0, 0, 6.3); hc.fill();
  [1, 2, 0].forEach(function (si) {
    var s = sh[si], cx = s[0], w = s[1] * 0.5, h = s[2], lean = s[3], tip = [cx + lean, -h], x0 = cx - w, x1 = cx + w;
    var sx = [x0, x0 + w * 0.62, x0 + w * 1.42, x1], sy = [-h * 0.8, -h * 0.97, -h * 0.9, -h * 0.74];
    var bands = [[x0, x0 + w * 0.62, 0.45], [x0 + w * 0.62, x0 + w * 1.42, 0.7], [x0 + w * 1.42, x1, 0.4]];
    var cols = [['rgba(190,240,255,.92)', 'rgba(120,205,245,.9)'], ['rgba(140,222,255,.88)', 'rgba(70,170,230,.86)'], ['rgba(90,185,235,.9)', 'rgba(40,120,200,.9)']];
    for (j = 0; j < 3; j++) {
      var b = bands[j], p = [b[0], -0.02, b[0], j === 0 ? sy[0] : sy[j] - 0.0, (j === 1 ? tip[0] - 0.05 : j === 0 ? tip[0] - w * 0.5 : tip[0] + 0.05), j === 1 ? tip[1] : -h * (0.95 - Math.abs(j - 1) * 0.05), b[1], j === 2 ? sy[3] : sy[j + 1], b[1], -0.02];
      var gv = c.createLinearGradient(0, -h, 0, 0); gv.addColorStop(0, cols[j][0]); gv.addColorStop(1, cols[j][1]); poly(c, p, gv);
      var gh = hc.createLinearGradient(b[0], 0, b[1], 0), a0 = j === 0 ? 0.2 : j === 1 ? 0.78 : 1.0, a1 = j === 0 ? 0.8 : j === 1 ? 1.0 : 0.25; gh.addColorStop(0, gray(a0)); gh.addColorStop(1, gray(a1)); poly(hc, p, gh);
    }
    c.save(); poly(c, [x0, -0.02, x0, sy[0], tip[0] - w * 0.5, -h * 0.95, tip[0], tip[1], tip[0] + 0.05, -h * 0.9, x1, sy[3], x1, -0.02]); c.clip();
    var bg = c.createLinearGradient(0, -0.5, 0, 0); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(1, 'rgba(255,255,255,.5)'); c.fillStyle = bg; c.fillRect(x0, -0.6, w * 2, 0.62);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.012; for (j = 0; j < 7; j++) { var fx = x0 + rnd() * w * 2, fy = -rnd() * h * 0.8; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + (rnd() - 0.5) * 0.18, fy - 0.1 - rnd() * 0.3); c.stroke(); }
    c.restore();
  });
}
function paintBarrier(c, hc, ppu) {
  rs(555); var i;
  [-0.43, 0.43].forEach(function (px) {
    c.fillStyle = '#7a4f2a'; c.fillRect(px - 0.055, -1.72, 0.11, 1.74); hc.fillStyle = hg(hc, px - 0.055, px + 0.055, 0.1, 0.95); hc.fillRect(px - 0.055, -1.72, 0.11, 1.74);
    c.strokeStyle = 'rgba(40,20,8,.55)'; c.lineWidth = 0.008; for (i = 0; i < 6; i++) { var gx = px - 0.05 + rnd() * 0.1; c.beginPath(); c.moveTo(gx, -1.7 + rnd() * 0.3); c.lineTo(gx + (rnd() - 0.5) * 0.02, -0.05 - rnd() * 0.4); c.stroke(); }
    c.fillStyle = '#f3f8ff'; c.beginPath(); c.ellipse(px, -1.72, 0.085, 0.045, 0, 0, 6.3); c.fill(); hc.fillStyle = gray(0.7); hc.beginPath(); hc.ellipse(px, -1.72, 0.085, 0.045, 0, 0, 6.3); hc.fill();
  });
  var bx = -0.5, by = -1.62, bw = 1.0, bh = 0.78;
  function rrp(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  rrp(bx, by, bw, bh, 0.06); c.fillStyle = '#d6322a'; c.fill();
  c.save(); rrp(bx, by, bw, bh, 0.06); c.clip(); c.fillStyle = '#f4f4f0';
  for (i = -1; i < 4; i++) { c.beginPath(); c.moveTo(bx + i * 0.32, by + bh); c.lineTo(bx + i * 0.32 + 0.16, by + bh); c.lineTo(bx + i * 0.32 + 0.56, by); c.lineTo(bx + i * 0.32 + 0.4, by); c.fill(); }
  c.fillStyle = 'rgba(60,20,10,.12)'; for (i = 0; i < 40; i++) c.fillRect(bx + rnd() * bw, by + rnd() * bh, 0.02 + rnd() * 0.05, 0.008);
  c.restore();
  hc.fillStyle = gray(0.45); rrpH(hc, bx, by, bw, bh, 0.06); hc.fillStyle = gray(0.75); rrpH(hc, bx + 0.04, by + 0.04, bw - 0.08, bh - 0.08, 0.04);
  [[-0.38, -1.54], [0.38, -1.54], [-0.38, -0.92], [0.38, -0.92]].forEach(function (p) { c.fillStyle = '#9aa3ad'; c.beginPath(); c.arc(p[0], p[1], 0.027, 0, 6.3); c.fill(); hc.fillStyle = gray(1); hc.beginPath(); hc.arc(p[0], p[1], 0.027, 0, 6.3); hc.fill(); });
  c.fillStyle = '#f3f8ff'; c.beginPath(); c.ellipse(0, by - 0.005, 0.47, 0.06, 0, 0, 6.3); c.fill(); hc.fillStyle = gray(0.95); hc.beginPath(); hc.ellipse(0, by - 0.005, 0.47, 0.06, 0, 0, 6.3); hc.fill();
  c.fillStyle = '#dfeaf8'; c.beginPath(); c.ellipse(0, -0.02, 0.62, 0.09, 0, 0, 6.3); c.fill(); hc.fillStyle = gray(0.35); hc.beginPath(); hc.ellipse(0, -0.02, 0.62, 0.09, 0, 0, 6.3); hc.fill();
}
function rrpH(h, x, y, w, hh, r) { h.beginPath(); h.moveTo(x + r, y); h.arcTo(x + w, y, x + w, y + hh, r); h.arcTo(x + w, y + hh, x, y + hh, r); h.arcTo(x, y + hh, x, y, r); h.arcTo(x, y, x + w, y, r); h.closePath(); h.fill(); }

var JOBS = [
  function () { for (var v = 0; v < 3; v++) R.bk['pine' + v] = R.bake({ ppu: 150, w: 1.7, h: 2.7, ax: 0.85, ay: 2.6, paint: paintPine(v), seed: 3 + v * 7, mat: { hs: 0.32, ps: 0.18, pr: 0.1, bump: 0.006, nf: 40, spec: 0.1, sp: 12, rim: 0.3, snowTop: 0, ao: 0.8, slope: 1.1 } }); },
  function () { for (var v = 0; v < 3; v++) R.bk['rock' + v] = R.bake({ ppu: 170, w: 1.3, h: 1.0, ax: 0.65, ay: 0.95, paint: paintRock(v), seed: 9 + v * 5, mat: { hs: 0.5, ps: 0.1, pr: 0.08, bump: 0.05, nf: 9, spec: 0.06, sp: 14, rim: 0.25, snowTop: 1, snowThr: 0.5, ao: 0.8, slope: 1.1 } }); },
  function () { R.bk.ice = R.bake({ ppu: 150, w: 1.5, h: 2.1, ax: 0.75, ay: 2.0, paint: paintIce, seed: 21, mat: { hs: 0.3, ps: 0.1, pr: 0.06, bump: 0.004, nf: 30, spec: 1.1, sp: 34, rim: 0.7, snowTop: 0, sss: 0, ao: 0.3, slope: 1.3, amb: 0.95 } }); },
  function () { R.bk.bar = R.bake({ ppu: 150, w: 1.5, h: 1.85, ax: 0.75, ay: 1.78, paint: paintBarrier, seed: 33, mat: { hs: 0.12, ps: 0.05, pr: 0.04, bump: 0.008, nf: 44, spec: 0.28, sp: 20, rim: 0.3, snowTop: 0.4, ao: 0.6, slope: 1.1 } }); }
];
var jobIdx = 0;
function step() { if (jobIdx >= JOBS.length) { R.ready = true; return; } try { JOBS[jobIdx](); } catch (e) { if (window.console) console.warn('sr-real', e); } jobIdx++; R.n = jobIdx; setTimeout(step, 16); }
R.start = function () { if (R.started) return; R.started = true; setTimeout(step, 30); };
R.addJob = function (f) { JOBS.push(f); if (R.ready) { R.ready = false; setTimeout(step, 16); } };
})(window.SR = window.SR || {});
