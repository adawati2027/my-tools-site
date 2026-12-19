(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm; if (!T3 || !M) return;
var PI = Math.PI, TAU = PI * 2;

function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function col(h) { return new T3.Color(h); }
function mixc(a, b, t) { return new T3.Color(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t); }
var SNOW = col('#f6fbff'), SNOWB = col('#dbe9f5');

function MB() { this.p = []; this.n = []; this.c = []; this.u = []; }
MB.prototype.tri = function (a, b, c, ca, cb, cc, ua, ub, uc, hint) {
  var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  nx /= l; ny /= l; nz /= l;
  if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
  var P = [a, b, c], C = [ca, cb, cc], U = [ua, ub, uc], i, sn = ny > 0.62;
  for (i = 0; i < 3; i++) {
    this.p.push(P[i][0], P[i][1], P[i][2]); this.n.push(nx, ny, nz);
    var cl = C[i]; if (sn && this.snowOn) cl = mixc(cl, SNOW, Math.min(1, (ny - 0.62) * 4)); this.c.push(cl.r, cl.g, cl.b); this.u.push(U[i][0], U[i][1]);
  }
};
MB.prototype.build = function () {
  var g = new T3.BufferGeometry(), n = this.p.length / 3;
  g.setAttribute('position', new T3.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(this.n), 3));
  g.setAttribute('color', new T3.BufferAttribute(new Float32Array(this.c), 3)); g.setAttribute('uv', new T3.BufferAttribute(new Float32Array(this.u), 2));
  g.setAttribute('aEm', new T3.BufferAttribute(new Float32Array(n), 1)); return g;
};
MB.prototype.tube = function (p0, p1, r0, r1, sides, ca, cb, v0) {
  var dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= len; dy /= len; dz /= len;
  var ax = Math.abs(dy) > 0.9 ? 1 : 0, ay = ax ? 0 : 1, ux = dy * 0 - dz * ay, uy = dz * ax - dx * 0, uz = dx * ay - dy * ax, ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
  ux /= ul; uy /= ul; uz /= ul;
  var vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux, A = [], Bq = [], k, an, co, si;
  for (k = 0; k <= sides; k++) {
    an = k / sides * TAU; co = Math.cos(an); si = Math.sin(an);
    A.push([p0[0] + (ux * co + vx * si) * r0, p0[1] + (uy * co + vy * si) * r0, p0[2] + (uz * co + vz * si) * r0, co, si]);
    Bq.push([p1[0] + (ux * co + vx * si) * r1, p1[1] + (uy * co + vy * si) * r1, p1[2] + (uz * co + vz * si) * r1]);
  }
  var vl = v0 + len * 0.42;
  for (k = 0; k < sides; k++) {
    var u0 = 0.03 + k / sides * 0.44, u1 = 0.03 + (k + 1) / sides * 0.44, h0 = [ux * A[k][3] + vx * A[k][4], uy * A[k][3] + vy * A[k][4], uz * A[k][3] + vz * A[k][4]];
    this.tri(A[k], A[k + 1], Bq[k], ca, ca, cb, [u0, v0], [u1, v0], [u0, vl], h0);
    this.tri(A[k + 1], Bq[k + 1], Bq[k], ca, cb, cb, [u1, v0], [u1, vl], [u0, vl], h0);
  }
};

function fol(x, y) { return [0.76 + x * 0.17, 0.5 + y * 0.17]; }

function spruce(o) {
  var m = new MB(), r = rng(o.seed), N = o.tiers, y0 = o.y0, top = o.top, K = o.K, i, j, bark = col('#6b4a30'), bark2 = col('#4a3220');
  m.tube([0, 0, 0], [0, 0.35, 0], 0.17, 0.115, 7, bark2, bark, 0);
  m.tube([0, 0.35, 0], [0, top * 0.92, 0], 0.115, 0.025, 7, bark, bark2, 0.15);
  for (i = 0; i < N; i++) {
    var t = i / (N - 1), y = y0 + (top - y0 - 0.55) * Math.pow(t, 0.9), hh = (top - y0) / N * (2.3 - t * 0.5) + (i === N - 1 ? 0.2 : 0), R = o.R * Math.pow(1 - t, 0.82) * (0.92 + r() * 0.16) + 0.14;
    var ap = [0, y + hh, 0], bot = [0, y + 0.02, 0], rot = i * 0.83 + r() * 2, tips = [], ins = [], sn = [], gc = mixc(col(o.g[i % o.g.length]), col(o.g[(i + 1) % o.g.length]), r()), tipc = mixc(gc, col('#0c2e22'), 0.45), inc = mixc(gc, col('#5aa070'), 0.28), under = mixc(gc, col('#06150f'), 0.7);
    var tipCol = [], inCol = [];
    for (j = 0; j < K; j++) {
      var an = rot + (j + (r() - 0.5) * 0.55) / K * TAU, rad = R * (j % 2 ? 0.62 + r() * 0.22 : 0.96 + r() * 0.18), dr = o.droop * rad * (j % 2 ? 0.5 : 1) * (0.65 + r() * 0.7);
      tips.push([Math.cos(an) * rad, y - dr, Math.sin(an) * rad]); var q = 0.5 + r() * 0.08;
      ins.push([tips[j][0] * q, ap[1] + (tips[j][1] - ap[1]) * q + 0.06 + r() * 0.05, tips[j][2] * q]); sn.push(r() < o.snow ? 1 : 0);
    }
    for (j = 0; j < K; j++) {
      var j2 = (j + 1) % K, s1 = sn[j] || sn[(j + K - 1) % K], s2 = sn[j2] || sn[j], ci1 = s1 ? SNOW : inc, ci2 = s2 ? SNOW : inc, ct1 = s1 ? mixc(tipc, SNOWB, 0.55) : tipc, ct2 = s2 ? mixc(tipc, SNOWB, 0.55) : tipc;
      var ca = ins[j], cb = ins[j2], ta = tips[j], tb = tips[j2], hint = [(ca[0] + cb[0]) * 0.5, 0.7, (ca[2] + cb[2]) * 0.5];
      m.tri(ap, ca, cb, sn[j] ? SNOW : inc, ci1, ci2, fol(0, 0), fol(ca[0], ca[2]), fol(cb[0], cb[2]), hint);
      m.tri(ca, ta, tb, ci1, ct1, ct2, fol(ca[0], ca[2]), fol(ta[0], ta[2]), fol(tb[0], tb[2]), hint);
      m.tri(ca, tb, cb, ci1, ct2, ci2, fol(ca[0], ca[2]), fol(tb[0], tb[2]), fol(cb[0], cb[2]), hint);
      m.tri(bot, tb, ta, under, tipc, tipc, fol(0, 0), fol(tb[0], tb[2]), fol(ta[0], ta[2]), [0, -1, 0]);
    }
  }
  return m.build();
}

function bare(o) {
  var m = new MB(), r = rng(o.seed), bark = col('#5a4636'), bark2 = col('#7a6552'); m.snowOn = true;
  function br(p, d, len, r0, depth, v0) {
    var q = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len], r1 = r0 * (depth ? 0.6 : 0.4);
    m.tube(p, q, r0, r1, depth > 1 ? 6 : 5, bark2, bark, v0 + r() * 2); if (!depth) return;
    var nc = depth === o.depth ? 3 : 2, k, an0 = r() * TAU;
    for (k = 0; k < nc; k++) {
      var an = an0 + k / nc * TAU + (r() - 0.5) * 0.8, sp = 0.55 + r() * 0.5, nd = [d[0] * 0.8 + Math.cos(an) * sp, d[1] * 0.8 + 0.35 + r() * 0.2, d[2] * 0.8 + Math.sin(an) * sp], nl = Math.sqrt(nd[0] * nd[0] + nd[1] * nd[1] + nd[2] * nd[2]);
      br(q, [nd[0] / nl, nd[1] / nl, nd[2] / nl], len * (0.72 + r() * 0.12), r1 * 0.95, depth - 1, v0);
    }
  }
  br([0, -0.05, 0], [(r() - 0.5) * 0.12, 1, (r() - 0.5) * 0.12], o.trunk, 0.13, o.depth, 0);
  return m.build();
}

function palm(o) {
  var m = new MB(), r = rng(o.seed), pts = [], i, k, S = 7, lean = o.lean, b1 = col('#8d7050'), b2 = col('#6e553a'), top;
  for (i = 0; i <= S; i++) { var t = i / S; pts.push([Math.sin(t * 1.4) * lean * t, t * o.h, Math.cos(t * 1.1) * 0.0 + t * t * 0.1]); }
  for (i = 0; i < S; i++) m.tube(pts[i], pts[i + 1], 0.14 - i * 0.011, 0.14 - (i + 1) * 0.011, 7, i % 2 ? b1 : b2, i % 2 ? b2 : b1, i * 0.3);
  top = pts[S]; m.snowOn = true;
  var gA = col('#2c7447'), gB = col('#58a35f');
  for (k = 0; k < o.fr; k++) {
    var an = k / o.fr * TAU + r() * 0.4, ox = Math.cos(an), oz = Math.sin(an), sx = -oz, sz = ox, rib = [], seg = 6, L = 1.35 + r() * 0.35, up = 0.9 + r() * 0.5;
    for (i = 0; i <= seg; i++) { var s = i / seg; rib.push([top[0] + ox * s * L, top[1] + up * s - 1.35 * s * s * (0.8 + r() * 0.3) + 0.08, top[2] + oz * s * L]); }
    for (i = 0; i < seg; i++) {
      var s0 = i / seg, s1 = (i + 1) / seg, w0 = 0.34 * Math.sin(PI * (0.12 + 0.82 * s0)), w1 = 0.34 * Math.sin(PI * (0.12 + 0.82 * s1)), a = rib[i], b = rib[i + 1], c0 = mixc(gA, gB, s0), c1 = mixc(gA, gB, s1);
      var la = [a[0] + sx * w0, a[1] - w0 * 0.6, a[2] + sz * w0], lb = [b[0] + sx * w1, b[1] - w1 * 0.6, b[2] + sz * w1], ra = [a[0] - sx * w0, a[1] - w0 * 0.6, a[2] - sz * w0], rb = [b[0] - sx * w1, b[1] - w1 * 0.6, b[2] - sz * w1], h = [0, 1, 0];
      m.tri(a, la, b, c0, c0, c1, fol(0, 0), fol(0.3, s0), fol(0, s1), h); m.tri(la, lb, b, c0, c1, c1, fol(0.3, s0), fol(0.3, s1), fol(0, s1), h);
      m.tri(a, b, ra, c0, c1, c0, fol(0, 0), fol(0, s1), fol(-0.3, s0), h); m.tri(ra, b, rb, c0, c1, c1, fol(-0.3, s0), fol(0, s1), fol(-0.3, s1), h);
    }
  }
  return m.build();
}

var cache = {};
function mk(key, fn) { return cache[key] || (cache[key] = fn()); }
var GR = ['#1b5e3b', '#216a43', '#17503a', '#2a7048'];
M.tree = function (kind) {
  switch (kind) {
    case 'sp0': return mk(kind, function () { return spruce({ seed: 11, tiers: 8, y0: 0.45, top: 3.1, R: 0.95, K: 10, droop: 0.2, snow: 0.45, g: GR }); });
    case 'sp1': return mk(kind, function () { return spruce({ seed: 23, tiers: 7, y0: 0.4, top: 2.85, R: 1.02, K: 10, droop: 0.26, snow: 0.55, g: ['#17573a', '#1f6e48', '#1b5e3b'] }); });
    case 'sp2': return mk(kind, function () { return spruce({ seed: 37, tiers: 6, y0: 0.3, top: 2.25, R: 1.0, K: 9, droop: 0.32, snow: 0.6, g: ['#1f6e48', '#2a7a50', '#245f46'] }); });
    case 'bare0': return mk(kind, function () { return bare({ seed: 5, trunk: 0.95, depth: 3 }); });
    case 'bare1': return mk(kind, function () { return bare({ seed: 17, trunk: 0.75, depth: 3 }); });
    case 'palm': return mk(kind, function () { return palm({ seed: 9, h: 2.5, lean: 0.35, fr: 9 }); });
  }
};
M.tree.kinds = ['sp0', 'sp1', 'sp2', 'bare0', 'bare1', 'palm'];
})(window.SR = window.SR || {});
