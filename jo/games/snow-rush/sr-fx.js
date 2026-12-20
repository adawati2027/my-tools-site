(function (SR) {
'use strict';
var fx = SR.fx = { q: 2, max: 2, rs: 1, ready: false, avg: 0, onChange: null, ev: [] };
var mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
if (mem <= 2 || cores <= 4) { fx.q = 1; fx.max = 1; }
try { var sv = JSON.parse(localStorage.getItem('sr_fxq') || 'null'); if (sv && Date.now() - sv.t < 864e5 && sv.m < fx.max) { fx.max = sv.m; fx.q = Math.min(fx.q, sv.m); } } catch (e) {}
function saveQ() { try { localStorage.setItem('sr_fxq', JSON.stringify({ m: fx.max, t: Date.now() })); } catch (e) {} }
Object.defineProperty(fx, 'dprCap', { get: function () { return fx.q >= 2 ? 2.5 : fx.q === 1 ? 1.6 : 1; } });
var acc = 0, cnt = 0, up = 0, lastUp = -99, clock = 0;
function glOn() { return !!(SR.gl && SR.gl.on); }
fx.applyRs = function () { if (SR.gl && SR.gl.on) SR.gl.setQuality(fx.q); };
fx.tick = function (dt) {
  if (dt > 0.2 || dt <= 0) return; clock += dt; acc += dt; cnt++;
  if (cnt < 40) return; var avg = acc / cnt; acc = 0; cnt = 0; fx.avg = avg;
  if (avg > 0.0215 && glOn() && fx.rs > 0.7001) { fx.rs = Math.max(0.7, fx.rs - 0.1); up = 0; fx.ev.push('rs' + fx.rs.toFixed(1)); fx.applyRs(); }
  else if (avg > 0.0215 && fx.q > 0) { if (clock - lastUp < 14) fx.max = Math.min(fx.max, fx.q - 1); fx.q--; fx.rs = glOn() ? 0.9 : 1; up = 0; fx.ev.push('dn' + fx.q); if (clock > 8 && fx.q < fx.max) { fx.max = fx.q; saveQ(); } if (fx.onChange) fx.onChange(fx.q); }
  else if (avg < 0.0125 && (fx.rs < 1 || fx.q < fx.max)) { if (++up >= 4) { up = 0; if (fx.rs < 0.9999) { fx.rs = Math.min(1, fx.rs + 0.1); fx.applyRs(); } else { fx.q++; fx.rs = glOn() ? 0.8 : 1; lastUp = clock; fx.ev.push('up' + fx.q); if (fx.onChange) fx.onChange(fx.q); } } }
  else up = 0;
};

function ss(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
function vnp(x, y, px, py) {
  var xi = Math.floor(x), yi = Math.floor(y), fx_ = x - xi, fy = y - yi; fx_ = fx_ * fx_ * (3 - 2 * fx_); fy = fy * fy * (3 - 2 * fy);
  var H = SR.real.hash, x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  var a = H(x0, y0), b = H(x1, y0), c = H(x0, y1), d = H(x1, y1); return a + (b - a) * fx_ + (c - a) * fy + (a - b - c + d) * fx_ * fy;
}
var TEX = [], grain = null, TW = [3.2, 12, 48];
function mkTex(wU, w, h, fxs, fys, spark) {
  var cv = SR.real.mkc(w, h), c = cv.getContext('2d'), im = c.createImageData(w, h), d = im.data, x, y, i;
  var kx = fxs * 8, ky = fys * 4;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    i = (y * w + x) * 4; var u = x / w, v = y / h;
    var n = vnp(u * kx, v * ky, kx, ky) * 0.6 + vnp(u * kx * 2.3 + 5, v * ky * 2.3, kx * 2.3 | 0 || 1, ky * 2.3 | 0 || 1) * 0.25 + vnp(u * kx * 5, v * ky * 5, kx * 5, ky * 5) * 0.15;
    var g = SR.real.hash(x + 17, y * 3 + 5), r, gg, b, a;
    if (n > 0.52) { r = 255; gg = 255; b = 255; a = (n - 0.52) * 1.5; } else { r = 120; gg = 150; b = 215; a = (0.52 - n) * 0.9; }
    a += (g - 0.5) * 0.08;
    if (g > 1 - spark) { r = gg = b = 255; a = 0.7 + g * 0.3 - (1 - spark); }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = Math.max(0, Math.min(1, a)) * 255;
  }
  c.putImageData(im, 0, 0); return cv;
}
fx.init = function () {
  if (fx.started) return; fx.started = true;
  setTimeout(function () {
    try {
      TEX[0] = mkTex(TW[0], 512, 256, 5, 2.2, 0.0035);
      setTimeout(function () {
        try {
          TEX[1] = mkTex(TW[1], 512, 256, 12, 4, 0.0012); TEX[2] = mkTex(TW[2], 512, 256, 20, 6, 0);
          grain = SR.real.mkc(160, 160); var gc = grain.getContext('2d'), im = gc.createImageData(160, 160), d = im.data;
          for (var i = 0; i < d.length; i += 4) { var v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
          gc.putImageData(im, 0, 0); fx.ready = true;
        } catch (e) { }
      }, 30);
    } catch (e) { }
  }, 60);
};

fx.groundTex = function (c, cam, T, trav, zone) {
  if (!fx.ready || fx.q < 1) return;
  var W = cam.W, H = cam.H, hor = cam.hor, f = cam.f, camH = cam.camH, step = fx.q >= 2 ? 2 : 4, y, ga = c.globalAlpha;
  var zmax = fx.q >= 2 ? 60 : 34, ymin = Math.max(Math.floor(hor) + 4, hor + camH * f / zmax);
  var nightK = 1 - T.night * 0.55;
  for (y = Math.floor(ymin); y < H; y += step) {
    var sc = (y - hor) / camH, z = f / sc;
    if (zone && zone(z) !== 0) continue;
    var ti = sc > 105 ? 0 : sc > 28 ? 1 : 2, tw = TW[ti], tex = TEX[ti], ppu = 512 / tw;
    var cw = cam.curveW(z), wx0 = -W / (2 * sc) + cam.camX - cw, wx1 = W / (2 * sc) + cam.camX - cw;
    var dz = z * z / (f * camH) * step, sy0 = (((z + trav) % tw) / tw) * 256, sh = Math.max(1, dz / tw * 256);
    if (sy0 + sh > 256) sh = 256 - sy0;
    c.globalAlpha = ga * nightK * Math.min(1, (60 - z) / 30) * (ti === 0 ? 0.55 : 0.7);
    var k0 = Math.floor(wx0 / tw), k1 = Math.floor(wx1 / tw), k, span = wx1 - wx0, cnt = 0;
    for (k = k0; k <= k1 && cnt < 5; k++, cnt++) {
      var a0 = Math.max(wx0, k * tw), a1 = Math.min(wx1, (k + 1) * tw); if (a1 <= a0) continue;
      var sx = (a0 - k * tw) / tw * 512, sw = (a1 - a0) / tw * 512, dx = (a0 - wx0) / span * W, dw = (a1 - a0) / span * W;
      if (sw < 0.5) continue;
      c.drawImage(tex, sx, sy0, sw, sh, dx, y, dw + 0.5, step + 0.5);
    }
  }
  c.globalAlpha = ga;
};

fx.haze = function (c, cam, T) {
  if (fx.q < 1) return;
  var hor = cam.hor, hh = (cam.H - hor) * 0.3, g = c.createLinearGradient(0, hor - 6, 0, hor + hh), f = T.fog_v;
  var col = 'rgba(' + (f[0] | 0) + ',' + (f[1] | 0) + ',' + (f[2] | 0) + ',';
  g.addColorStop(0, col + '0.82)'); g.addColorStop(0.35, col + '0.42)'); g.addColorStop(1, col + '0)');
  c.fillStyle = g; c.fillRect(0, hor - 6, cam.W, hh + 6);
};

var sunSpr = null;
fx.post = function (c, cam, T, time, sp) {
  if (fx.q < 2) return;
  var W = cam.W, H = cam.H, sx = T.sx, sy = T.sy, i;
  c.save();
  if (T.sunA > 0.05 && sx != null) {
    c.globalCompositeOperation = 'lighter';
    var R = Math.max(W, H) * 0.95, g = c.createRadialGradient(sx, sy, 0, sx, sy, R), a = T.sunA * (T.sunY < 0.12 ? 0.3 : 0.2);
    g.addColorStop(0, 'rgba(255,236,190,' + a + ')'); g.addColorStop(0.25, 'rgba(255,220,170,' + a * 0.4 + ')'); g.addColorStop(1, 'rgba(255,220,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var n = 7, len = Math.max(W, H) * 1.3;
    for (i = 0; i < n; i++) {
      var an = 1.25 + i * 0.27 + Math.sin(time * 0.15 + i * 1.7) * 0.05, w0 = 0.05 + 0.03 * Math.sin(i * 2.3), al = (0.045 + 0.02 * Math.sin(time * 0.4 + i)) * T.sunA;
      var gr = c.createLinearGradient(sx, sy, sx + Math.cos(an) * len, sy + Math.sin(an) * len); gr.addColorStop(0, 'rgba(255,235,190,' + al + ')'); gr.addColorStop(1, 'rgba(255,235,190,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(an - w0) * len, sy + Math.sin(an - w0) * len); c.lineTo(sx + Math.cos(an + w0) * len, sy + Math.sin(an + w0) * len); c.closePath(); c.fill();
    }
  }
  c.globalCompositeOperation = 'soft-light';
  var gg = c.createLinearGradient(0, 0, 0, H);
  if (T.night > 0.4) { gg.addColorStop(0, 'rgba(70,100,220,.5)'); gg.addColorStop(1, 'rgba(120,150,255,.25)'); } else { gg.addColorStop(0, 'rgba(70,130,255,.38)'); gg.addColorStop(0.55, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(255,196,140,.34)'); }
  c.fillStyle = gg; c.fillRect(0, 0, W, H);
  if (grain) {
    c.globalAlpha = 0.05; var ox = (Math.random() * 160) | 0, oy = (Math.random() * 160) | 0, tile = 160 * (cam.dpr ? 1 : 1);
    for (var gx = -ox; gx < W; gx += tile) for (var gy = -oy; gy < H; gy += tile) c.drawImage(grain, gx, gy, tile, tile);
  }
  c.restore();
};

var tr = [], trLast = 0;
fx.trailReset = function () { tr.length = 0; trLast = 0; };
fx.trailPush = function (trav, x, on) {
  if (trav - trLast < 0.2) return; trLast = trav; tr.push(trav, on ? x : NaN); if (tr.length > 120) tr.splice(0, 2);
};
fx.trailDraw = function (c, cam, trav, zp, T) {
  if (fx.q < 1 || tr.length < 6) return;
  var f = cam.f, camH = cam.camH, hor = cam.hor, W = cam.W, side, i, pass;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (pass = 0; pass < 2; pass++) for (side = -1; side <= 1; side += 2) {
    c.beginPath(); var started = false;
    for (i = tr.length - 2; i >= 0; i -= 2) {
      var back = trav - tr[i], z = zp - back, x = tr[i + 1];
      if (z < 1.2) break; if (x !== x) { started = false; continue; }
      var sc = f / z, px = W / 2 + (x + side * 0.17 - cam.camX + cam.curveW(z)) * sc + (pass ? 1.2 : 0), py = hor + camH * sc;
      if (!started) { c.moveTo(px, py); started = true; } else c.lineTo(px, py);
    }
    var wd = Math.max(1.2, 0.05 * f / zp);
    if (pass === 0) { c.strokeStyle = T.night > 0.4 ? 'rgba(25,40,100,.34)' : 'rgba(55,95,170,.3)'; c.lineWidth = wd * 1.5; } else { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = wd * 0.5; }
    c.stroke();
  }
};
})(window.SR = window.SR || {});
