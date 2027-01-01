(function (SR) {
'use strict';
var T3 = window.THREE, M = SR.glm; if (!T3 || !M) return;
var PI = Math.PI, PRIM = M.PRIM, B = M.B;
var YT = 0.7, YB = 0.1, RT = 0.235, RB = 0.4, ZS = 0.9, CZ = -0.02;

function rAt(y) { return RT + (RB - RT) * (YT - y) / (YT - YB); }
function seg(b, y0, y1, c, o) {
  o = o || {}; var off = o.off == null ? 0.012 : o.off, g = new T3.CylinderGeometry(rAt(y1) + off, rAt(y0) + off, y1 - y0, 28, 1, !!o.open, o.th0 || 0, o.thL == null ? PI * 2 : o.thL);
  b.add(g, { c: c, p: [0, (y0 + y1) / 2, CZ], s: [1, 1, o.zs || ZS], e: o.e || 0 }); g.dispose();
}
function cyl(b, c, p, s, r) { b.add(PRIM.cyl16, { c: c, p: p, s: s, r: r }); }
function ring(b, cols, y, rx, rz, n, rad, a0, a1, zc) {
  for (var i = 0; i < n; i++) { var a = a0 + (a1 - a0) * i / (n - 1); b.add(PRIM.sphL, { c: cols[i % cols.length], p: [Math.sin(a) * rx, y, (zc || 0) + Math.cos(a) * rz], s: [rad, rad, rad] }); }
}

function bodyOf(T) {
  var b = new B(), x = T.ex, fl = T.flare || 0, k;
  var g = new T3.CylinderGeometry(RT + 0.004, RB + fl * 0.1, YT - YB, 28, 1);
  b.add(g, { c: T.robe, p: [0, (YT + YB) / 2, CZ], s: [1, 1, ZS] }); g.dispose();
  if (x.poncho) { var pg = new T3.CylinderGeometry(RT + 0.01, 0.5, 0.46, 28, 1); b.add(pg, { c: x.poncho[0], p: [0, 0.5, CZ], s: [1, 1, 0.95] }); pg.dispose(); cyl(b, T.trim, [0, 0.285, CZ], [0.495, 0.02, 0.47]); }
  if (x.stripes) for (var y = 0.16; y < 0.62; y += 0.12) seg(b, y, y + 0.045, x.stripes[0], { off: 0.016 });
  if (x.vest) { seg(b, 0.28, YT - 0.02, x.vest[0], { off: 0.02, th0: 0.45, thL: PI - 0.5 }); seg(b, 0.28, YT - 0.02, x.vest[0], { off: 0.02, th0: PI + 0.05, thL: PI - 0.5 }); }
  if (x.cloak) {
    var CG = x.cloak[1] || '#f2c94c', c0 = PI * 0.5 - 0.72, cL = PI + 1.44;
    seg(b, 0.13, YT - 0.03, x.cloak[0], { off: 0.032, th0: c0, thL: cL, zs: 0.98 });
    seg(b, 0.13, 0.19, CG, { off: 0.036, th0: c0, thL: cL, zs: 0.98, e: 0.3 });
    seg(b, 0.13, YT - 0.03, CG, { off: 0.036, th0: c0, thL: 0.05, zs: 0.98, e: 0.3 }); seg(b, 0.13, YT - 0.03, CG, { off: 0.036, th0: c0 + cL - 0.05, thL: 0.05, zs: 0.98, e: 0.3 });
    seg(b, YT - 0.09, YT - 0.03, CG, { off: 0.036, th0: c0, thL: cL, zs: 0.98, e: 0.3 });
    b.add(PRIM.box, { c: CG, p: [0, 0.4, -0.368], s: [0.012, 0.5, 0.02], e: 0.3 });
  }
  if (x.tatreez) { b.add(PRIM.box, { c: x.tatreez[0], p: [0, 0.5, CZ + rAt(0.5) * ZS + 0.01], s: [0.14, 0.3, 0.02] }); b.add(PRIM.box, { c: x.tatreez[1] || x.tatreez[0], p: [0, 0.5, CZ + rAt(0.5) * ZS + 0.02], s: [0.07, 0.2, 0.02] }); }
  if (x.tatreez) { b.add(PRIM.box, { c: x.tatreez[0], p: [0, 0.5, CZ - rAt(0.5) * ZS - 0.01], s: [0.2, 0.3, 0.02] }); b.add(PRIM.box, { c: '#fff3e2', p: [0, 0.5, CZ - rAt(0.5) * ZS - 0.02], s: [0.15, 0.24, 0.02] }); b.add(PRIM.box, { c: x.tatreez[1] || x.tatreez[0], p: [0, 0.5, CZ - rAt(0.5) * ZS - 0.03], s: [0.07, 0.15, 0.02] }); }
  if (x.diag) b.add(PRIM.box, { c: x.diag[0], p: [0, 0.45, CZ + rAt(0.45) * ZS - 0.01], s: [0.62, 0.075, 0.05], r: [0, 0, 0.85] });
  if (x.sash) seg(b, 0.28, 0.35, x.sash[0], { off: 0.02 });
  if (x.obi) { seg(b, 0.27, 0.42, x.obi[0], { off: 0.022 }); b.add(PRIM.box, { c: x.obi[0], p: [-0.1, 0.35, -0.38], s: [0.16, 0.2, 0.05], r: [0, 0, 0.4] }); b.add(PRIM.box, { c: x.obi[0], p: [0.1, 0.35, -0.38], s: [0.16, 0.2, 0.05], r: [0, 0, -0.4] }); }
  if (x.dagger) { seg(b, 0.28, 0.34, x.dagger[0], { off: 0.02 }); b.add(PRIM.cone4, { c: '#e0e0e0', p: [0.05, 0.28, CZ + rAt(0.3) * ZS + 0.04], s: [0.045, 0.2, 0.025], r: [PI, 0, 0.35] }); b.add(PRIM.sphL, { c: x.dagger[0], p: [0.0, 0.38, CZ + rAt(0.34) * ZS + 0.05], s: [0.03, 0.03, 0.03], e: 0.5 }); }
  if (x.neck) { b.add(PRIM.cone4, { c: x.neck[0], p: [0, 0.6, CZ + rAt(0.66) * ZS + 0.02], s: [0.1, 0.17, 0.03], r: [PI, 0.78, 0] }); }
  if (x.bow) { b.add(PRIM.cone4, { c: x.bow[0], p: [-0.07, 0.67, 0.2], s: [0.05, 0.08, 0.03], r: [0, 0, PI / 2] }); b.add(PRIM.cone4, { c: x.bow[0], p: [0.07, 0.67, 0.2], s: [0.05, 0.08, 0.03], r: [0, 0, -PI / 2] }); }
  if (x.tassel) { b.add(PRIM.cyl8, { c: x.tassel[0], p: [0, 0.6, CZ + rAt(0.6) * ZS + 0.02], s: [0.008, 0.16, 0.008] }); b.add(PRIM.sphL, { c: x.tassel[0], p: [0, 0.5, CZ + rAt(0.5) * ZS + 0.025], s: [0.03, 0.04, 0.03] }); }
  if (x.embroid) { seg(b, YT - 0.14, YT - 0.03, x.embroid[0], { off: 0.03, e: 0.3 }); b.add(PRIM.box, { c: x.embroid[0], p: [0, 0.6, -0.27], s: [0.14, 0.14, 0.012], e: 0.3 }); }
  if (x.hood) { b.add(PRIM.sph, { c: x.hood[0], p: [0, 0.6, -0.21], s: [0.27, 0.11, 0.1] }); b.add(PRIM.cone4, { c: x.hood[0], p: [0, 0.5, -0.27], s: [0.16, 0.22, 0.05], r: [PI, 0.78, 0] }); seg(b, YT - 0.1, YT - 0.02, x.hood[1] || T.trim, { off: 0.04, th0: PI * 0.5, thL: PI }); }
  if (x.plaid) { var pn2, pr; for (pr = 0; pr < 2; pr++) for (pn2 = 0; pn2 < 14; pn2++) seg(b, 0.1 + pr * 0.13, 0.23 + pr * 0.13, (pn2 + pr) % 2 ? x.plaid[1] : x.plaid[0], { off: 0.016, th0: pn2 * PI * 2 / 14, thL: PI * 2 / 14 }); }
  if (x.bead) ring(b, x.bead, 0.7, RT + 0.03, (RT + 0.03) * ZS, 18, 0.03, 0, PI * 2, CZ);
  if (T.royal) {
    var GD = '#f2c94c', cp = { off: 0.05, th0: PI * 0.5 + 0.3, thL: PI - 0.6, zs: 1.0 };
    seg(b, 0.06, YT - 0.03, T.cape, cp); seg(b, 0.06, 0.12, GD, { off: 0.056, th0: PI * 0.5 + 0.3, thL: PI - 0.6, zs: 1.0, e: 0.4 });
    seg(b, 0.06, YT - 0.03, GD, { off: 0.052, th0: PI * 0.5 + 0.3, thL: 0.05, zs: 1.0, e: 0.4 }); seg(b, 0.06, YT - 0.03, GD, { off: 0.052, th0: PI * 1.5 - 0.35, thL: 0.05, zs: 1.0, e: 0.4 });
    seg(b, YB, YB + 0.1, GD, { off: 0.026, e: 0.45 });
    for (var d = -0.3; d <= 0.31; d += 0.1) b.add(PRIM.sphL, { c: '#fff2b0', p: [Math.sin(d * 2.6) * (rAt(0.16) + 0.03), 0.145, CZ + Math.cos(d * 2.6) * (rAt(0.16) + 0.03) * ZS], s: [0.022, 0.022, 0.022], e: 0.6 });
    b.add(PRIM.box, { c: GD, p: [0, 0.4, CZ + rAt(0.4) * ZS + 0.022], s: [0.07, 0.6, 0.012], e: 0.5 });
    for (var j = 0; j < 4; j++) b.add(PRIM.sphL, { c: j % 2 ? '#c8102e' : '#2f6fd0', p: [0, 0.6 - j * 0.1, CZ + rAt(0.6 - j * 0.1) * ZS + 0.04], s: [0.03, 0.03, 0.03], e: 0.5 });
    cyl(b, GD, [0, 0.52, CZ + rAt(0.52) * ZS + 0.025], [0.07, 0.012, 0.07], [PI / 2, 0, 0]);
    b.add(PRIM.sphL, { c: '#c8102e', p: [0, 0.52, CZ + rAt(0.52) * ZS + 0.045], s: [0.045, 0.045, 0.045], e: 0.8 });
    ring(b, [GD, '#c8102e', '#2f6fd0'], 0.7, RT + 0.035, (RT + 0.035) * ZS, 20, 0.03, 0, PI * 2, CZ);
  }
  seg(b, YB, YB + 0.07, T.trim, { off: 0.016 + fl * 0.0 });
  seg(b, YT - 0.045, YT + 0.02, T.trim, { off: 0.02 });
  b.add(PRIM.box, { c: T.trim, p: [0, 0.4, CZ + rAt(0.4) * ZS + 0.012], s: [0.025, 0.58, 0.01] });
  return b.build();
}

function headOf(T) {
  var b = new B(), k = T.hk, a = T.h1, c2 = T.h2, i;
  if (k === 'no' && !T.royal) return null;
  if (k === 'gh') {
    if (c2) {
      var pc = c2, AG = '#151515', cx, cz, ci, cj, cy;
      b.add(PRIM.sph, { c: a, p: [0, 0.2, -0.05], s: [0.232, 0.14, 0.215] });
      for (ci = -3; ci <= 3; ci++) for (cj = -3; cj <= 3; cj++) { if ((ci + cj) & 1) continue; cx = ci * 0.062; cz = -0.05 + cj * 0.058; cy = 1 - (cx / 0.232) * (cx / 0.232) - ((cz + 0.05) / 0.215) * ((cz + 0.05) / 0.215); if (cy < 0.12) continue; b.add(PRIM.box, { c: pc, p: [cx, 0.2 + 0.14 * Math.sqrt(cy) + 0.004, cz], s: [0.052, 0.012, 0.05], r: [-(cz + 0.05) * 0.9, 0, cx * 0.9] }); }
      b.add(PRIM.cyl16, { c: AG, p: [0, 0.205, -0.035], s: [0.243, 0.03, 0.228] }); b.add(PRIM.cyl16, { c: AG, p: [0, 0.255, -0.035], s: [0.228, 0.026, 0.213] });
      [-1, 1].forEach(function (sd) {
        b.add(PRIM.box, { c: a, p: [sd * 0.21, 0.02, -0.05], s: [0.05, 0.28, 0.18], r: [0, 0, sd * -0.1] });
        for (cj = 0; cj < 5; cj++) for (ci = 0; ci < 3; ci++) if ((ci + cj) & 1) b.add(PRIM.box, { c: pc, p: [sd * 0.238, -0.1 + cj * 0.055, -0.1 + ci * 0.055], s: [0.012, 0.05, 0.05], r: [0, 0, sd * -0.1] });
      });
      b.add(PRIM.box, { c: a, p: [0, 0.02, -0.2], s: [0.34, 0.3, 0.05] });
      for (cj = 0; cj < 6; cj++) for (ci = -3; ci <= 3; ci++) if ((ci + cj) & 1) b.add(PRIM.box, { c: pc, p: [ci * 0.045, 0.14 - cj * 0.047, -0.229], s: [0.043, 0.045, 0.012] });
      for (ci = -3; ci <= 3; ci++) b.add(PRIM.cyl8, { c: pc, p: [ci * 0.047, -0.15, -0.225], s: [0.012, 0.04, 0.012] });
      b.add(PRIM.box, { c: AG, p: [0, 0.12, -0.002], s: [0.34, 0.02, 0.02] });
      if (T.hv === 'tail') b.add(PRIM.box, { c: a, p: [0.17, -0.12, -0.17], s: [0.1, 0.3, 0.05], r: [0.12, 0, -0.18] });
    } else {
    var AG2 = '#151515';
    b.add(PRIM.sph, { c: a, p: [0, 0.2, -0.05], s: [0.232, 0.14, 0.215] });
    b.add(PRIM.cyl16, { c: AG2, p: [0, 0.205, -0.035], s: [0.243, 0.03, 0.228] }); b.add(PRIM.cyl16, { c: AG2, p: [0, 0.255, -0.035], s: [0.228, 0.026, 0.213] });
    b.add(PRIM.box, { c: a, p: [-0.21, 0.02, -0.05], s: [0.05, 0.28, 0.18], r: [0, 0, 0.1] }); b.add(PRIM.box, { c: a, p: [0.21, 0.02, -0.05], s: [0.05, 0.28, 0.18], r: [0, 0, -0.1] });
    b.add(PRIM.box, { c: a, p: [0, 0.02, -0.2], s: [0.34, 0.3, 0.05] });
    if (T.hv === 'tail') b.add(PRIM.box, { c: a, p: [0.17, -0.12, -0.17], s: [0.1, 0.3, 0.05], r: [0.12, 0, -0.18] });
    }
  } else if (k === 'tb') {
    var imT = T.hv === 'imma', muT = T.hv === 'mussar';
    b.add(PRIM.sph, { c: a, p: [0, 0.235, -0.03], s: [0.235, 0.075, 0.22] }); b.add(PRIM.sph, { c: imT || muT ? a : c2, p: [0, 0.285, -0.03], s: [0.2, 0.07, 0.19] }); b.add(PRIM.sph, { c: a, p: [0, 0.335, -0.03], s: [0.15, 0.075, 0.14] });
    if (muT) { var mc3 = ['#e8c15a', '#2a8a8a', '#ffffff', '#c8102e']; for (i = 0; i < 4; i++) b.add(PRIM.cyl16, { c: mc3[i], p: [0, 0.225 + i * 0.03, -0.03], s: [0.236 - i * 0.012, 0.009, 0.221 - i * 0.012] }); }
    if (imT || muT) { b.add(PRIM.box, { c: muT ? '#e8c15a' : a, p: [0.15, 0.08, -0.2], s: [0.09, 0.4, 0.035], r: [0.08, 0, -0.1] }); b.add(PRIM.box, { c: imT ? c2 : a, p: [0.0, 0.2, -0.22], s: [0.3, 0.03, 0.03] }); }
    else b.add(PRIM.sphL, { c: '#ffd23f', p: [0, 0.28, 0.17], s: [0.032, 0.032, 0.032], e: 0.8 });
  } else if (k === 'fz') {
    var g = new T3.CylinderGeometry(0.125, 0.165, 0.2, 18); b.add(g, { c: a, p: [0, 0.34, -0.035] }); g.dispose();
    b.add(PRIM.cyl16, { c: '#000000', p: [0, 0.44, -0.035], s: [0.125, 0.004, 0.125], e: 0 });
    b.add(PRIM.cyl8, { c: c2, p: [0.1, 0.38, -0.14], s: [0.012, 0.16, 0.012], r: [0, 0, -0.25] }); b.add(PRIM.sphL, { c: c2, p: [0.13, 0.28, -0.14], s: [0.03, 0.03, 0.03] });
  } else if (k === 'cp') {
    var tall = T.hv === 'tall'; b.add(PRIM.sph, { c: a, p: [0, 0.2, -0.04], s: [0.2, tall ? 0.19 : 0.12, 0.19] }); b.add(PRIM.cyl16, { c: c2, p: [0, 0.19, -0.03], s: [0.208, 0.035, 0.198] });
  } else if (k === 'ct') {
    b.add(PRIM.cone8, { c: a, p: [0, 0.34, -0.02], s: [0.34, 0.2, 0.33] }); b.add(PRIM.cyl16, { c: c2, p: [0, 0.255, -0.02], s: [0.165, 0.012, 0.16] });
    b.add(PRIM.box, { c: c2, p: [-0.19, 0.1, 0.0], s: [0.012, 0.2, 0.012] }); b.add(PRIM.box, { c: c2, p: [0.19, 0.1, 0.0], s: [0.012, 0.2, 0.012] });
  } else if (k === 'bt') {
    b.add(PRIM.sph, { c: a, p: [0.03, 0.27, -0.03], s: [0.255, 0.07, 0.235], r: [0, 0, -0.18] }); b.add(PRIM.cyl8, { c: a, p: [0.03, 0.34, -0.03], s: [0.018, 0.04, 0.018] });
  } else if (k === 'us') {
    b.add(PRIM.sph, { c: a, p: [0, 0.2, -0.04], s: [0.235, 0.14, 0.22] }); b.add(PRIM.cyl16, { c: c2, p: [0, 0.18, -0.03], s: [0.245, 0.04, 0.23] });
    b.add(PRIM.box, { c: a, p: [-0.215, 0.07, -0.03], s: [0.05, 0.18, 0.15] }); b.add(PRIM.box, { c: a, p: [0.215, 0.07, -0.03], s: [0.05, 0.18, 0.15] });
  } else if (k === 'sb') {
    b.add(PRIM.cyl16, { c: a, p: [0, 0.24, -0.02], s: [0.47, 0.014, 0.45] }); var cg = new T3.CylinderGeometry(0.1, 0.16, 0.15, 16); b.add(cg, { c: a, p: [0, 0.32, -0.03] }); cg.dispose();
    b.add(PRIM.cyl16, { c: c2, p: [0, 0.285, -0.03], s: [0.15, 0.025, 0.145] }); b.add(PRIM.cyl16, { c: c2, p: [0, 0.245, -0.02], s: [0.47, 0.008, 0.45], e: 0 });
  } else if (k === 'br') {
    var gt = T.hv === 'gat';
    b.add(PRIM.cyl16, { c: a, p: [0, 0.24, -0.02], s: [gt ? 0.3 : 0.31, 0.014, gt ? 0.29 : 0.3], r: gt ? [0, 0, 0] : [0, 0, 0] });
    b.add(PRIM.cyl16, { c: a, p: [0, gt ? 0.4 : 0.31, -0.03], s: [gt ? 0.16 : 0.17, gt ? 0.17 : 0.085, gt ? 0.155 : 0.16] });
    if (!gt) b.add(PRIM.cyl16, { c: c2, p: [0, 0.275, -0.03], s: [0.175, 0.02, 0.165] });
  } else if (k === 'lw' || k === 'bd') {
    var cols = k === 'lw' ? ['#3f8a3a', '#2f7a30', '#6aa84a'] : ['#c8102e', '#ffffff', '#1f5fa8', '#f08a1a'];
    ring(b, cols, 0.22, 0.21, 0.2, 20, 0.032, 0.0, PI * 2, -0.02);
  } else if (k === 'ft') {
    b.add(PRIM.cyl16, { c: '#e8c15a', p: [0, 0.22, -0.03], s: [0.21, 0.035, 0.2], e: 0.4 });
    var fc = ['#009c3b', '#f2d200', '#1f5fa8', '#c8102e', '#ffffff'];
    for (i = 0; i < 11; i++) { var an = -1.25 + i * 0.25; b.add(PRIM.cone4, { c: fc[i % fc.length], p: [Math.sin(an) * 0.2, 0.3 + Math.cos(an) * 0.2, -0.1], s: [0.035, 0.26, 0.02], r: [0, 0, -an] }); }
  } else if (k === 'tg') {
    var tg = new T3.CylinderGeometry(0.11, 0.165, 0.17, 16); b.add(tg, { c: a, p: [0, 0.31, -0.03] }); tg.dispose(); b.add(PRIM.cyl16, { c: a, p: [0, 0.235, -0.02], s: [0.25, 0.012, 0.24] }); b.add(PRIM.cyl16, { c: c2, p: [0, 0.27, -0.03], s: [0.145, 0.02, 0.14] });
    b.add(PRIM.cone4, { c: '#f4f4f4', p: [0.12, 0.42, -0.03], s: [0.025, 0.2, 0.012], r: [0, 0, -0.5] });
  } else if (k === 'ba') {
    b.add(PRIM.cyl16, { c: a, p: [0, 0.43, -0.04], s: [0.15, 0.23, 0.145] }); b.add(PRIM.sph, { c: a, p: [0, 0.66, -0.04], s: [0.15, 0.055, 0.145] }); b.add(PRIM.box, { c: c2, p: [0.1, 0.67, -0.04], s: [0.03, 0.14, 0.03] });
    b.add(PRIM.cyl16, { c: '#e8c15a', p: [0, 0.22, -0.04], s: [0.153, 0.012, 0.148], e: 0.4 });
  } else if (k === 'sp') {
    b.add(PRIM.cyl16, { c: c2, p: [0, 0.22, -0.03], s: [0.195, 0.03, 0.185], e: 0.3 }); b.add(PRIM.cone8, { c: a, p: [0, 0.48, -0.03], s: [0.15, 0.5, 0.14], e: 0.5 }); b.add(PRIM.sphL, { c: '#fff6b0', p: [0, 0.74, -0.03], s: [0.02, 0.02, 0.02], e: 1 });
  } else if (k !== 'no') return null;
  if (T.royal) {
    if (k === 'no') {
      cyl(b, '#f2c94c', [0, 0.22, -0.03], [0.17, 0.045, 0.16], [0, 0, 0]);
      for (i = 0; i < 7; i++) { var ca = i / 7 * PI * 2; b.add(PRIM.cone4, { c: '#f2c94c', p: [Math.sin(ca) * 0.15, 0.31, -0.03 + Math.cos(ca) * 0.14], s: [0.04, 0.12, 0.04], e: 0.5 }); b.add(PRIM.sphL, { c: i % 2 ? '#c8102e' : '#2f6fd0', p: [Math.sin(ca) * 0.15, 0.37, -0.03 + Math.cos(ca) * 0.14], s: [0.022, 0.022, 0.022], e: 0.7 }); }
    } else {
      b.add(PRIM.sphL, { c: '#f2c94c', p: [0, 0.26, 0.19], s: [0.05, 0.05, 0.05], e: 0.6 }); b.add(PRIM.sphL, { c: '#c8102e', p: [0, 0.26, 0.225], s: [0.032, 0.032, 0.032], e: 0.9 });
      b.add(PRIM.cone4, { c: '#fff2b0', p: [0.1, 0.4, 0.1], s: [0.03, 0.22, 0.015], r: [0, 0, -0.3], e: 0.4 });
    }
  }
  return b.build();
}

M.tradBuild = function (T) { return { body: bodyOf(T), head: headOf(T) }; };
})(window.SR = window.SR || {});
