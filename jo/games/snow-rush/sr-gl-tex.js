/* Snow Rush WebGL — procedural textures (walls, roof, feathers). Canvas-generated, tileable, built once on demand. */
(function (SR) {
'use strict';
var T3 = window.THREE; if (!T3) return;
var X = SR.gltex = {}, cache = {};

function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function cv(n) { var c = document.createElement('canvas'); c.width = c.height = n; return c; }
function tex(c, srgb) {
  var t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.anisotropy = X.aniso || 1;
  if (srgb) t.colorSpace = T3.SRGBColorSpace; t.needsUpdate = true; return t;
}
function noise(ctx, n, amp, seed) {
  var r = rng(seed), id = ctx.getImageData(0, 0, n, n), d = id.data;
  for (var i = 0; i < d.length; i += 4) { var v = (r() - 0.5) * amp * 255; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
  ctx.putImageData(id, 0, 0);
}
function wrapAt(n, x, y, w, h, fn) {
  for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
    var px = x + ox * n, py = y + oy * n; if (px + w < 0 || px > n || py + h < 0 || py > n) continue; fn(px, py);
  }
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
}
function hsl(h, s, l) { return 'hsl(' + h + ',' + s + '%,' + l + '%)'; }
function make(name, n, tile, bumpScale, draw) {
  if (cache[name]) return cache[name];
  var c = cv(n), b = cv(n), cx = c.getContext('2d'), bx = b.getContext('2d');
  bx.fillStyle = '#808080'; bx.fillRect(0, 0, n, n); draw(cx, bx, n, rng(name.length * 977 + n));
  return (cache[name] = { map: tex(c, true), bump: tex(b, false), tile: tile, bs: bumpScale });
}

/* horizontal timber boards */
X.planks = function () {
  return make('planks', 512, 1.5, 1.6, function (c, b, n, r) {
    var rows = 8, rh = n / rows;
    for (var i = 0; i < rows; i++) {
      var y = i * rh, x = -r() * 200;
      while (x < n) {
        var w = 190 + r() * 260, hue = 26 + r() * 10, sat = 34 + r() * 16, lt = 30 + r() * 13;
        (function (x0, w0) {
          wrapAt(n, x0, y, w0, rh, function (px, py) {
            var g = c.createLinearGradient(0, py, 0, py + rh); g.addColorStop(0, hsl(hue, sat, lt + 5)); g.addColorStop(0.5, hsl(hue, sat, lt)); g.addColorStop(1, hsl(hue, sat, lt - 5));
            c.fillStyle = g; c.fillRect(px, py, w0, rh);
            b.fillStyle = '#9a9a9a'; b.fillRect(px, py, w0, rh);
          });
          for (var k = 0; k < 26; k++) {
            var gy = y + 3 + r() * (rh - 8), a = 0.05 + r() * 0.16, dark = r() < 0.7, off = (r() - 0.5) * 5, len = w0 * (0.3 + r() * 0.7), gx = x0 + r() * (w0 - len);
            wrapAt(n, gx, gy - 4, len, 8, function (px, py) {
              c.strokeStyle = dark ? 'rgba(25,12,4,' + a + ')' : 'rgba(255,225,170,' + a * 0.8 + ')'; c.lineWidth = 0.6 + r() * 1.3;
              c.beginPath(); c.moveTo(px, py + 4); c.quadraticCurveTo(px + len / 2, py + 4 + off, px + len, py + 4); c.stroke();
              b.strokeStyle = dark ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.1)'; b.lineWidth = 1; b.beginPath(); b.moveTo(px, py + 4); b.quadraticCurveTo(px + len / 2, py + 4 + off, px + len, py + 4); b.stroke();
            });
          }
          if (r() < 0.45) {
            var kx = x0 + w0 * (0.2 + r() * 0.6), ky = y + rh * (0.3 + r() * 0.4), kr = 5 + r() * 5;
            wrapAt(n, kx - kr * 2, ky - kr * 2, kr * 4, kr * 4, function (px, py) {
              var gg = c.createRadialGradient(px + kr * 2, py + kr * 2, 0, px + kr * 2, py + kr * 2, kr * 2); gg.addColorStop(0, 'rgba(30,14,5,.85)'); gg.addColorStop(0.55, 'rgba(60,32,14,.6)'); gg.addColorStop(1, 'rgba(60,32,14,0)');
              c.fillStyle = gg; c.beginPath(); c.ellipse(px + kr * 2, py + kr * 2, kr * 2, kr * 1.2, 0, 0, 7); c.fill();
              b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(px + kr * 2, py + kr * 2, kr * 1.5, kr * 0.9, 0, 0, 7); b.fill();
            });
          }
          wrapAt(n, x0 - 2, y, 3, rh, function (px, py) { c.fillStyle = 'rgba(15,7,2,.8)'; c.fillRect(px, py, 2.5, rh); b.fillStyle = '#101010'; b.fillRect(px, py, 3, rh); });
        })(x, w);
        x += w;
      }
      c.fillStyle = 'rgba(12,6,2,.78)'; c.fillRect(0, y + rh - 3, n, 3); c.fillStyle = 'rgba(255,225,170,.18)'; c.fillRect(0, y + 1, n, 2);
      b.fillStyle = '#080808'; b.fillRect(0, y + rh - 4, n, 4); b.fillStyle = '#c8c8c8'; b.fillRect(0, y + 1, n, 3);
    }
    noise(c, n, 0.05, 3);
  });
};

/* horizontal round logs */
X.logs = function () {
  return make('logs', 512, 1.4, 2.2, function (c, b, n, r) {
    var rows = 5, rh = n / rows;
    for (var i = 0; i < rows; i++) {
      var y = i * rh, hue = 24 + r() * 8, sat = 38 + r() * 14, lt = 33 + r() * 9;
      var g = c.createLinearGradient(0, y, 0, y + rh);
      g.addColorStop(0, hsl(hue, sat, lt - 14)); g.addColorStop(0.22, hsl(hue, sat, lt + 9)); g.addColorStop(0.5, hsl(hue, sat, lt)); g.addColorStop(0.85, hsl(hue, sat, lt - 10)); g.addColorStop(1, hsl(hue, sat, lt - 20));
      c.fillStyle = g; c.fillRect(0, y, n, rh);
      var gb = b.createLinearGradient(0, y, 0, y + rh); gb.addColorStop(0, '#101010'); gb.addColorStop(0.45, '#f0f0f0'); gb.addColorStop(0.55, '#f0f0f0'); gb.addColorStop(1, '#101010'); b.fillStyle = gb; b.fillRect(0, y, n, rh);
      for (var k = 0; k < 55; k++) {
        var gy = y + 4 + r() * (rh - 8), a = 0.05 + r() * 0.17, len = 70 + r() * 340, gx = r() * n, dark = r() < 0.72;
        wrapAt(n, gx, gy - 3, len, 6, function (px, py) { c.strokeStyle = dark ? 'rgba(25,12,4,' + a + ')' : 'rgba(255,222,165,' + a * 0.7 + ')'; c.lineWidth = 0.6 + r() * 1.6; c.beginPath(); c.moveTo(px, py + 3); c.lineTo(px + len, py + 3 + (r() - 0.5) * 3); c.stroke(); });
      }
      for (k = 0; k < 2; k++) { var cy = y + rh * (0.25 + r() * 0.5), cx0 = r() * n, cl = 40 + r() * 120; wrapAt(n, cx0, cy - 3, cl, 6, function (px, py) { c.strokeStyle = 'rgba(15,7,2,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px, py + 3); c.lineTo(px + cl, py + 3 + (r() - 0.5) * 4); c.stroke(); b.strokeStyle = 'rgba(0,0,0,.5)'; b.lineWidth = 2; b.beginPath(); b.moveTo(px, py + 3); b.lineTo(px + cl, py + 3); b.stroke(); }); }
      c.fillStyle = 'rgba(8,4,1,.85)'; c.fillRect(0, y + rh - 2, n, 3);
    }
    noise(c, n, 0.05, 5);
  });
};

/* fieldstone with mortar */
X.stone = function () {
  return make('stone', 512, 1.3, 2.6, function (c, b, n, r) {
    c.fillStyle = '#6c675f'; c.fillRect(0, 0, n, n); b.fillStyle = '#0a0a0a'; b.fillRect(0, 0, n, n);
    var pal = ['#8f8b82', '#a59f92', '#7c7971', '#9d927e', '#6f7075', '#b3ab9b', '#8a7f70', '#98968c'];
    var rows = [], sum = 0; while (sum < n) { var h = 46 + r() * 40; rows.push(h); sum += h; } var sc = n / sum;
    var y = 0;
    for (var i = 0; i < rows.length; i++) {
      var rh = rows[i] * sc, x = -r() * 60, cols = [], s2 = 0;
      while (s2 < n) { var w = 70 + r() * 80; cols.push(w); s2 += w; }
      var sx = n / s2; x = 0;
      for (var j = 0; j < cols.length; j++) {
        var w2 = cols[j] * sx, pad = 3, sy = y + pad + (r() - 0.5) * 3, sh = rh - pad * 2, sw = w2 - pad * 2, col = pal[(r() * pal.length) | 0];
        var g = c.createLinearGradient(x, sy, x + sw * 0.4, sy + sh); g.addColorStop(0, col); g.addColorStop(1, '#4e4b47');
        c.fillStyle = col; rr(c, x + pad, sy, sw, sh, 13); c.fill();
        var rg = c.createRadialGradient(x + pad + sw * 0.4, sy + sh * 0.35, 2, x + pad + sw * 0.5, sy + sh * 0.5, Math.max(sw, sh) * 0.7); rg.addColorStop(0, 'rgba(255,255,255,.18)'); rg.addColorStop(1, 'rgba(0,0,0,.34)');
        c.fillStyle = rg; rr(c, x + pad, sy, sw, sh, 13); c.fill();
        for (var k = 0; k < 40; k++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.12)'; c.fillRect(x + pad + 4 + r() * (sw - 8), sy + 4 + r() * (sh - 8), 1 + r() * 2, 1 + r() * 2); }
        var bg = b.createRadialGradient(x + pad + sw * 0.5, sy + sh * 0.5, 2, x + pad + sw * 0.5, sy + sh * 0.5, Math.max(sw, sh) * 0.62); bg.addColorStop(0, '#f2f2f2'); bg.addColorStop(0.7, '#9a9a9a'); bg.addColorStop(1, '#3a3a3a');
        b.fillStyle = bg; rr(b, x + pad, sy, sw, sh, 13); b.fill();
        x += w2;
      }
      y += rh;
    }
    noise(c, n, 0.07, 7);
  });
};

/* stucco / plaster */
X.plaster = function () {
  return make('plaster', 512, 1.6, 0.9, function (c, b, n, r) {
    c.fillStyle = '#eadfc8'; c.fillRect(0, 0, n, n);
    for (var i = 0; i < 160; i++) {
      var x = r() * n, y = r() * n, rad = 30 + r() * 90, a = 0.025 + r() * 0.05, dark = r() < 0.55;
      wrapAt(n, x - rad, y - rad, rad * 2, rad * 2, function (px, py) { var g = c.createRadialGradient(px + rad, py + rad, 0, px + rad, py + rad, rad); g.addColorStop(0, dark ? 'rgba(110,90,60,' + a + ')' : 'rgba(255,252,240,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(px, py, rad * 2, rad * 2); });
    }
    for (i = 0; i < 6; i++) { var cx = r() * n, cy = r() * n; c.strokeStyle = 'rgba(70,55,40,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); for (var k = 0; k < 7; k++) { cx += (r() - 0.4) * 28; cy += r() * 22; c.lineTo(cx, cy); } c.stroke(); }
    noise(c, n, 0.1, 9); noise(b, n, 0.5, 11);
  });
};

/* cut limestone / ashlar courses — crisp joints, per-block tone, pores and weathering streaks */
X.ashlar = function () {
  return make('ashlar', 512, 1.6, 1.8, function (c, b, n, r) {
    c.fillStyle = '#d9d3c6'; c.fillRect(0, 0, n, n); b.fillStyle = '#6a6a6a'; b.fillRect(0, 0, n, n);
    var rows = 8, rh = n / rows, i, j, k;
    for (i = 0; i < rows; i++) {
      var y = i * rh, cols = 3 + ((r() * 2) | 0), bw = n / cols, off = (i & 1) ? bw * 0.5 : 0;
      for (j = 0; j < cols + 1; j++) {
        var x0 = j * bw - off, tone = 0.9 + r() * 0.16, v = (r() - 0.5) * 7;
        (function (x, tn, vv) {
          wrapAt(n, x, y, bw, rh, function (px, py) {
            c.fillStyle = 'rgb(' + ((236 * tn + vv) | 0) + ',' + ((230 * tn + vv) | 0) + ',' + ((216 * tn + vv) | 0) + ')'; c.fillRect(px, py, bw, rh);
            var g = c.createLinearGradient(0, py, 0, py + rh); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,45,30,.13)');
            c.fillStyle = g; c.fillRect(px, py, bw, rh);
            b.fillStyle = 'rgb(' + ((150 + tn * 40) | 0) + ',' + ((150 + tn * 40) | 0) + ',' + ((150 + tn * 40) | 0) + ')'; b.fillRect(px, py, bw, rh);
            c.fillStyle = 'rgba(70,56,40,.6)'; c.fillRect(px, py, 2, rh); c.fillRect(px, py + rh - 2, bw, 2);
            c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(px + 2, py + 2, bw - 2, 1.5);
            b.fillStyle = '#0c0c0c'; b.fillRect(px, py, 3, rh); b.fillRect(px, py + rh - 3, bw, 3);
            b.fillStyle = '#d0d0d0'; b.fillRect(px + 3, py + 3, bw - 3, 2);
          });
        })(x0, tone, v);
        for (k = 0; k < 26; k++) {
          var px2 = x0 + 4 + r() * (bw - 8), py2 = y + 4 + r() * (rh - 8), sz = 0.8 + r() * 2.2;
          wrapAt(n, px2, py2, sz, sz, function (ax, ay) { c.fillStyle = r() < 0.7 ? 'rgba(80,66,48,.28)' : 'rgba(255,255,250,.3)'; c.fillRect(ax, ay, sz, sz); b.fillStyle = 'rgba(20,20,20,.5)'; b.fillRect(ax, ay, sz, sz); });
        }
      }
    }
    for (i = 0; i < 18; i++) {
      var sx = r() * n, sl = 50 + r() * 140, sy = r() * n * 0.8;
      wrapAt(n, sx - 3, sy, 6, sl, function (ax, ay) { var g2 = c.createLinearGradient(0, ay, 0, ay + sl); g2.addColorStop(0, 'rgba(70,58,44,.16)'); g2.addColorStop(1, 'rgba(70,58,44,0)'); c.fillStyle = g2; c.fillRect(ax, ay, 4 + r() * 3, sl); });
    }
    noise(c, n, 0.06, 13);
  });
};

/* painted clapboard siding */
X.clap = function () {
  return make('clap', 512, 1.3, 1.5, function (c, b, n, r) {
    var rows = 10, rh = n / rows;
    for (var i = 0; i < rows; i++) {
      var y = i * rh, lt = 66 + r() * 5;
      var g = c.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, hsl(205, 22, lt + 6)); g.addColorStop(0.8, hsl(205, 24, lt - 2)); g.addColorStop(1, hsl(207, 28, lt - 22));
      c.fillStyle = g; c.fillRect(0, y, n, rh);
      var gb = b.createLinearGradient(0, y, 0, y + rh); gb.addColorStop(0, '#404040'); gb.addColorStop(0.92, '#e0e0e0'); gb.addColorStop(1, '#0a0a0a'); b.fillStyle = gb; b.fillRect(0, y, n, rh);
      for (var k = 0; k < 24; k++) { c.strokeStyle = 'rgba(40,50,60,' + (0.03 + r() * 0.06) + ')'; c.lineWidth = 0.7; var gx = r() * n, gy = y + 3 + r() * (rh - 6); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 40 + r() * 200, gy + (r() - 0.5) * 2); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(0, y, n, 2);
    }
    noise(c, n, 0.045, 13);
  });
};

/* roof shingles (grayscale, tinted by vertex colour) */
X.shingle = function () {
  return make('shingle', 512, 1.0, 2.4, function (c, b, n, r) {
    var rows = 8, rh = n / rows, cw = n / 8;
    c.fillStyle = '#242424'; c.fillRect(0, 0, n, n); b.fillStyle = '#101010'; b.fillRect(0, 0, n, n);
    for (var i = rows - 1; i >= 0; i--) {
      var y = i * rh, off = (i % 2) * cw * 0.5;
      for (var j = 0; j < 8; j++) {
        var x = j * cw + off + (r() - 0.5) * 2, v = 150 + r() * 95, w = cw - 4, h = rh + 14;
        wrapAt(n, x, y - 4, w + 6, h + 18, function (px, py) {
          var sg = c.createLinearGradient(0, py + h - 4, 0, py + h + 16); sg.addColorStop(0, 'rgba(0,0,0,.62)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(px, py + h - 4, w, 20);
          var g = c.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, 'rgb(' + (v * 0.86 | 0) + ',' + (v * 0.86 | 0) + ',' + (v * 0.86 | 0) + ')'); g.addColorStop(1, 'rgb(' + v + ',' + v + ',' + v + ')');
          c.fillStyle = g; rr(c, px, py, w, h, 9); c.fill();
          c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; rr(c, px, py, w, h, 9); c.stroke();
          for (var k = 0; k < 12; k++) { c.strokeStyle = 'rgba(0,0,0,' + (0.04 + r() * 0.07) + ')'; c.lineWidth = 0.7; var gx = px + 3 + r() * (w - 6); c.beginPath(); c.moveTo(gx, py + 2); c.lineTo(gx + (r() - 0.5) * 3, py + h - 3); c.stroke(); }
          var bg = b.createLinearGradient(0, py, 0, py + h); bg.addColorStop(0, '#9a9a9a'); bg.addColorStop(1, '#e6e6e6'); b.fillStyle = bg; rr(b, px, py, w, h, 9); b.fill();
          b.strokeStyle = '#000'; b.lineWidth = 2; rr(b, px, py, w, h, 9); b.stroke();
        });
      }
    }
    noise(c, n, 0.06, 17);
  });
};

/* fine grain for snow, trims, doors */
X.grain = function () {
  return make('grain', 128, 1.0, 0.9, function (c, b, n, r) {
    c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, n, n); noise(c, n, 0.13, 19);
    b.fillStyle = '#808080'; b.fillRect(0, 0, n, n); noise(b, n, 0.7, 23);
  });
};

/* feather scales for the penguin (grayscale multiplier) */
X.feather = function () {
  return make('feather', 256, 1, 1.4, function (c, b, n, r) {
    var s = 16, rows = 20;
    c.fillStyle = '#d6d6d6'; c.fillRect(0, 0, n, n); b.fillStyle = '#707070'; b.fillRect(0, 0, n, n);
    for (var j = rows; j >= -1; j--) {
      for (var i = 0; i < n / s + 1; i++) {
        var x = i * s + (j & 1 ? s / 2 : 0), y = j * s * 0.8, v = 238 + r() * 17 | 0;
        wrapAt(n, x - s / 2, y - s / 2, s, s * 1.4, function (px, py) {
          var g = c.createLinearGradient(0, py, 0, py + s * 1.1); g.addColorStop(0, 'rgb(' + (v - 30) + ',' + (v - 30) + ',' + (v - 30) + ')'); g.addColorStop(0.55, 'rgb(' + v + ',' + v + ',' + v + ')'); g.addColorStop(1, 'rgb(' + (v - 22) + ',' + (v - 22) + ',' + (v - 22) + ')');
          c.fillStyle = g; c.beginPath(); c.moveTo(px - s / 2 + 1, py); c.lineTo(px + s / 2 - 1, py); c.lineTo(px + s / 2 - 1, py + s * 0.45); c.quadraticCurveTo(px + s / 2 - 2, py + s * 0.95, px, py + s * 1.05); c.quadraticCurveTo(px - s / 2 + 2, py + s * 0.95, px - s / 2 + 1, py + s * 0.45); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 1; c.stroke();
          var bg = b.createLinearGradient(0, py, 0, py + s * 1.1); bg.addColorStop(0, '#606060'); bg.addColorStop(0.6, '#c8c8c8'); bg.addColorStop(1, '#f4f4f4'); b.fillStyle = bg; b.fill();
        });
      }
    }
    noise(c, n, 0.05, 29);
  });
};

/* running-bond brick */
X.brick = function () {
  return make('brick', 512, 1.4, 2.2, function (c, b, n, r) {
    var rows = 14, rh = n / rows, cw = n / 6;
    c.fillStyle = '#b8b2a6'; c.fillRect(0, 0, n, n); b.fillStyle = '#0c0c0c'; b.fillRect(0, 0, n, n);
    for (var i = 0; i < rows; i++) for (var j = 0; j < 7; j++) {
      var x = j * cw + (i % 2 ? cw / 2 : 0) - cw / 2 + 0, y = i * rh, hue = 8 + r() * 10, sat = 38 + r() * 18, lt = 33 + r() * 14;
      (function (x0) {
        wrapAt(n, x0 + 2, y + 2, cw - 4, rh - 4, function (px, py) {
          var g = c.createLinearGradient(0, py, 0, py + rh); g.addColorStop(0, hsl(hue, sat, lt + 5)); g.addColorStop(1, hsl(hue, sat, lt - 5));
          c.fillStyle = g; c.fillRect(px, py, cw - 4, rh - 4);
          for (var k = 0; k < 14; k++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,220,190,.1)'; c.fillRect(px + r() * (cw - 8), py + r() * (rh - 8), 1 + r() * 3, 1 + r() * 2); }
          b.fillStyle = '#d0d0d0'; b.fillRect(px, py, cw - 4, rh - 4);
        });
      })(x);
    }
    noise(c, n, 0.07, 31);
  });
};

/* concrete panels with joints and stains */
X.panel = function () {
  return make('panel', 512, 2.0, 1.2, function (c, b, n, r) {
    c.fillStyle = '#c9c8c2'; c.fillRect(0, 0, n, n); b.fillStyle = '#8a8a8a'; b.fillRect(0, 0, n, n);
    for (var i = 0; i < 90; i++) { var x = r() * n, y = r() * n, rad = 20 + r() * 70, a = 0.03 + r() * 0.05; wrapAt(n, x - rad, y - rad, rad * 2, rad * 2, function (px, py) { var g = c.createRadialGradient(px + rad, py + rad, 0, px + rad, py + rad, rad); g.addColorStop(0, r() < 0.5 ? 'rgba(70,70,64,' + a + ')' : 'rgba(255,255,250,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(px, py, rad * 2, rad * 2); }); }
    for (i = 0; i < 24; i++) { var sx = r() * n; c.fillStyle = 'rgba(60,60,56,' + (0.04 + r() * 0.06) + ')'; c.fillRect(sx, 0, 3 + r() * 6, n); }
    c.fillStyle = 'rgba(40,40,38,.55)'; b.fillStyle = '#101010';
    for (i = 0; i < 2; i++) { c.fillRect(i * n / 2, 0, 3, n); c.fillRect(0, i * n / 2, n, 3); b.fillRect(i * n / 2, 0, 4, n); b.fillRect(0, i * n / 2, n, 4); }
    noise(c, n, 0.08, 33); noise(b, n, 0.4, 35);
  });
};

/* barrel clay roof tiles (grayscale, tinted by vertex colour) */
X.clay = function () {
  return make('clay', 512, 1.0, 2.6, function (c, b, n, r) {
    var cols = 12, cw = n / cols, rows = 9, rh = n / rows;
    c.fillStyle = '#303030'; c.fillRect(0, 0, n, n); b.fillStyle = '#101010'; b.fillRect(0, 0, n, n);
    for (var i = rows - 1; i >= -1; i--) for (var j = 0; j < cols; j++) {
      var x = j * cw, y = i * rh, v = 170 + r() * 70 | 0, h = rh * 1.5;
      var g = c.createLinearGradient(x, 0, x + cw, 0); g.addColorStop(0, 'rgb(' + (v * 0.55 | 0) + ',' + (v * 0.55 | 0) + ',' + (v * 0.55 | 0) + ')'); g.addColorStop(0.5, 'rgb(' + v + ',' + v + ',' + v + ')'); g.addColorStop(1, 'rgb(' + (v * 0.6 | 0) + ',' + (v * 0.6 | 0) + ',' + (v * 0.6 | 0) + ')');
      var sg = c.createLinearGradient(0, y + h - 6, 0, y + h + 14); sg.addColorStop(0, 'rgba(0,0,0,.6)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(x, y + h - 6, cw, 20);
      c.fillStyle = g; c.fillRect(x + 1, y, cw - 2, h);
      var bg = b.createLinearGradient(x, 0, x + cw, 0); bg.addColorStop(0, '#202020'); bg.addColorStop(0.5, '#f0f0f0'); bg.addColorStop(1, '#202020'); b.fillStyle = bg; b.fillRect(x + 1, y, cw - 2, h);
    }
    noise(c, n, 0.06, 37);
  });
};

X.foliage = function () {
  return make('foliage', 256, 1, 1.6, function (c, b, n, r) {
    var h = n / 2, i, x, y, a, l;
    c.fillStyle = '#c4bcb0'; c.fillRect(0, 0, h, n); c.fillStyle = '#e3efe4'; c.fillRect(h, 0, h, n);
    for (i = 0; i < 70; i++) { x = r() * (h - 4); l = 50 + r() * 190; y = r() * n - 20; var w = 1 + r() * 3.5; c.fillStyle = 'rgba(55,40,30,' + (0.22 + r() * 0.35) + ')'; c.fillRect(x, y, w, l); b.fillStyle = 'rgba(0,0,0,.55)'; b.fillRect(x, y, w, l); }
    for (i = 0; i < 50; i++) { x = r() * (h - 4); l = 30 + r() * 120; y = r() * n - 10; c.fillStyle = 'rgba(255,248,235,' + (0.15 + r() * 0.2) + ')'; c.fillRect(x, y, 1 + r() * 2, l); b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(x, y, 1 + r() * 2, l); }
    c.lineCap = b.lineCap = 'round';
    for (i = 0; i < 2600; i++) {
      x = h + 4 + r() * (h - 8); y = 2 + r() * (n - 4); a = -1.9 + r() * 1.2 + (r() < 0.5 ? 0 : 1.1); l = 5 + r() * 10; var d = r() < 0.5;
      c.strokeStyle = d ? 'rgba(40,70,55,' + (0.16 + r() * 0.22) + ')' : 'rgba(255,255,255,' + (0.12 + r() * 0.2) + ')'; c.lineWidth = 0.9 + r() * 0.8;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      b.strokeStyle = d ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.5)'; b.lineWidth = 1.1; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); b.stroke();
    }
  });
};

X.init = function (aniso) { X.aniso = aniso || 1; };
})(window.SR = window.SR || {});
