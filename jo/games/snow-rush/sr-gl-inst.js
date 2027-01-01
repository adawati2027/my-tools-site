/* Snow Rush WebGL adapter — instanced scenery + obstacles/pickups */
(function (SR) {
'use strict';
var G = SR.gl; if (!G) return; var T3 = G.T3, M = SR.glm, clamp = G.clamp, C = G.C, ZP = C.ZP, ZFAR = C.ZFAR, RW = C.RW;
var TY = { TREE: 1, ROCK: 2, ICE: 3, BAR: 4, RAMP: 5, YETI: 6, BEAR: 7, COIN: 8, ORB: 9, BALL: 10, SX: 12 };
var ORBC = { magnet: [255, 90, 90], rocket: [255, 154, 46], dbl: [255, 210, 63], shield: [77, 184, 255] };
var WHITE = new T3.Color(1, 1, 1), mat, matGlass, pools = {}, orbCol = {}, tc = new T3.Color();
var CD = SR.cityData, TW = M && M.town, XM = null, CP = {}, SGN = null, warmQ = [], PI = Math.PI;

function Pool(name, geo, m, cap, cast) {
  var im = new T3.InstancedMesh(geo, m, cap); im.instanceMatrix.setUsage(T3.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = !!cast; im.receiveShadow = true; im.count = 0;
  this.m = im; this.a = im.instanceMatrix.array; this.n = 0; this.cap = cap; this.col = null; G.scene.add(im); pools[name] = this;
}
Pool.prototype.useColor = function () { this.col = new T3.InstancedBufferAttribute(new Float32Array(this.cap * 3), 3); this.col.setUsage(T3.DynamicDrawUsage); this.m.instanceColor = this.col; return this; };
Pool.prototype.push = function (x, y, z, sx, sy, sz, yaw, c) {
  if (this.n >= this.cap) return; var a = this.a, o = this.n * 16, cs = Math.cos(yaw), sn = Math.sin(yaw);
  a[o] = cs * sx; a[o + 1] = 0; a[o + 2] = -sn * sx; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 7] = 0;
  a[o + 8] = sn * sz; a[o + 9] = 0; a[o + 10] = cs * sz; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
  if (c && this.col) { var q = this.col.array, p = this.n * 3; q[p] = c.r; q[p + 1] = c.g; q[p + 2] = c.b; }
  this.n++;
};
Pool.prototype.pushR = function (x, y, z, s, roll) {
  if (this.n >= this.cap) return; var a = this.a, o = this.n * 16, c = Math.cos(roll) * s, sn = Math.sin(roll) * s;
  a[o] = s; a[o + 1] = 0; a[o + 2] = 0; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = c; a[o + 6] = sn; a[o + 7] = 0;
  a[o + 8] = 0; a[o + 9] = -sn; a[o + 10] = c; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1; this.n++;
};
Pool.prototype.flush = function () { this.m.visible = this.n > 0; this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; if (this.col) this.col.needsUpdate = true; this.n = 0; };

var CHIM = [], SM = { max: 64, n: 0, pos: null, a: null, s: null, pts: null, u: null };
var SM_VS = G.RISE_FN + 'attribute float aA;attribute float aSz;uniform float uF,uPx;varying float vA;void main(){vec4 mv=viewMatrix*vec4(position,1.);mv.xy+=riseF(-mv.z);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSz*uF*uPx/max(-mv.z,.6),1.,90.);vA=aA;}';
var SM_FS = 'varying float vA;uniform vec3 uCol;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,d)*vA;if(a<.005)discard;gl_FragColor=vec4(uCol,a);\n#include <colorspace_fragment>\n}';
function buildSmoke() {
  var n = SM.max; SM.pos = new Float32Array(n * 3); SM.a = new Float32Array(n); SM.s = new Float32Array(n);
  var g = new T3.BufferGeometry(), pa = new T3.BufferAttribute(SM.pos, 3), aa = new T3.BufferAttribute(SM.a, 1), sa = new T3.BufferAttribute(SM.s, 1); pa.setUsage(T3.DynamicDrawUsage); aa.setUsage(T3.DynamicDrawUsage); sa.setUsage(T3.DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('aA', aa); g.setAttribute('aSz', sa); g.setDrawRange(0, 0);
  SM.u = { uF: { value: 400 }, uPx: { value: 1 }, uTrav: G.uni.uTrav, uCol: { value: new T3.Color(0.86, 0.89, 0.94) } };
  SM.pts = new T3.Points(g, new T3.ShaderMaterial({ vertexShader: SM_VS, fragmentShader: SM_FS, uniforms: SM.u, transparent: true, depthWrite: false, fog: false })); SM.pts.frustumCulled = false; SM.pts.renderOrder = 5; G.scene.add(SM.pts); SM.g = g;
}
function smoke(ch, x, y, z, a, yw, seed, time) {
  if (!ch || SM.n + 4 > SM.max) return; var cs = Math.cos(yw), sn = Math.sin(yw), bx = x + cs * ch[0] + sn * ch[2], bz = z - sn * ch[0] + cs * ch[2], by = y + ch[1] * a;
  for (var i = 0; i < 4; i++) { var ph = (time * 0.3 + i * 0.25 + hash(seed)) % 1, p = SM.n * 3; SM.pos[p] = bx + ph * 0.9 + Math.sin(ph * 5 + i + seed) * 0.12; SM.pos[p + 1] = by + ph * 1.7; SM.pos[p + 2] = bz + Math.cos(ph * 4 + i) * 0.08;
    SM.a[SM.n] = Math.sin(Math.min(1, ph * 1.15) * 3.1416) * 0.5 * a; SM.s[SM.n] = 0.16 + ph * 0.46; SM.n++; }
}
function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

function build() {
  mat = G.lambert({}); var matDS = G.lambert({ side: T3.DoubleSide }); matGlass = G.lambert({ transparent: true, opacity: 0.5, depthWrite: false });
  var P = function (n, g, cap, cast, m) { return new Pool(n, g, m || mat, cap, cast); };
  P('rock0', M.rock(1), 40, 1); P('rock1', M.rock(2), 40, 1); P('snowman', M.snowman(), 16, 1); P('mound', M.mound(), 40, 0);
  var X = SR.gltex, DS = T3.DoubleSide, tm = function (t) { return G.lambert({ map: t.map, bumpMap: t.bump, bumpScale: t.bs, side: DS }); };
  X.init(Math.min(4, G.renderer.capabilities.getMaxAnisotropy()));
  var roofM = tm(X.shingle()), miscM = tm(X.grain()), tmc = {}, folM = tm(X.foliage());
  var TC = { sp0: 170, sp1: 170, sp2: 150, bare0: 80, bare1: 80, palm: 90 }; for (var tk in TC) P('t_' + tk, M.tree(tk), TC[tk], 1, folM);
  XM = { X: X, miscM: miscM, roofM: roofM, tmc: tmc, tm: tm };
  for (var k = 0; k < 5; k++) { P('house' + k, M.house(k), 40, 1, [tm(X[M.houseDes[k].tex]()), roofM, miscM]); CHIM[k] = M.houseInfo(k).chim; }
  buildSmoke();
  P('fence', M.fence(), 64, 0); P('lamp', M.lamp(), 24, 1); P('sign', M.sign(), 16, 0); P('railpost', M.railpost(), 90, 0);
  for (k = 0; k < 4; k++) P('rib' + k, M.tunnelRib(k >> 1, k & 1), 36, 0, matDS);
  P('shell0', M.tunnelShell(false), 36, 0, matDS); P('shell1', M.tunnelShell(true), 36, 0, matDS);
  for (k = 0; k < 3; k++) { P('portal' + k, M.portal(k), 6, 1, matDS); P('cliff' + k, M.cliff(3 + k), 70, 1); }
  P('tTree', M.tree('sp1'), 40, 1, folM); P('tRock', M.rock(5), 40, 1); P('tIce', M.ice(), 24, 1); P('tBar', M.barrier(), 24, 1); P('tRamp', M.ramp(), 8, 1); P('tBall', M.snowball(), 8, 1);
  var OBS = SR.summit && SR.summit.obs;
  if (OBS) for (var kn in OBS.k) {
    var kb = OBS.k[kn].bx, mb = new M.B(), qi, qq;
    for (qi = 0; qi < kb.length; qi++) { qq = kb[qi]; mb.add(M.PRIM[qq[0] === 'b' ? 'box' : qq[0] === 'y' ? 'cyl8' : qq[0] === 's' ? 'sphL' : 'cone6'], { c: qq[1], p: [qq[2], qq[3], qq[4]], s: [qq[5], qq[6], qq[7]], r: qq[0] === 'v' ? [PI, 0, 0] : [0, 0, 0], e: qq[8] || 0 }); }
    P('sx_' + kn, mb.build(), OBS.k[kn].role === 'deco' ? 8 : 14, OBS.k[kn].role === 'deco' ? 0 : 1);
  }
  P('coin', M.coin(), 128, 0); P('orb', M.orb(), 8, 0, matGlass).useColor(); P('orbCore', M.orbCore(), 8, 0).useColor();
  for (var n in ORBC) orbCol[n] = G.col(ORBC[n], new T3.Color());
}

function tmat(n) { return XM.tmc[n] || (XM.tmc[n] = XM.tm(XM.X[n]())); }
var TINT = [new T3.Color(1, 1, 1), new T3.Color(1.06, 1.02, 0.95), new T3.Color(0.94, 0.97, 1.05), new T3.Color(1.04, 0.98, 0.98), new T3.Color(0.96, 1.03, 0.96), new T3.Color(0.9, 0.9, 0.92)];
function cityPool(key, v) {
  var id = 'ch:' + key + ':' + v; if (pools[id]) return pools[id];
  var st = TW.style(key, v), p = new Pool(id, st.geo, [tmat(st.tex), tmat(st.rtex || 'shingle'), XM.miscM], 40, 0).useColor(); p.st = st; return p;
}
G.lmMats = function () { return [tmat('ashlar'), XM.roofM, XM.miscM, glossM()]; };
var GLM = null;
function glossM() { return GLM || (GLM = G.glossy({ side: T3.DoubleSide })); }
function lmPool(id) {
  var nm = 'lm:' + id; if (pools[nm]) return pools[nm];
  var lm = TW.landmark(id); if (!lm) return null;
  var p = new Pool(nm, lm.geo, [tmat('ashlar'), XM.roofM, XM.miscM, glossM()], 4, 0); p.lm = lm; return p;
}
function lmSignTex(n) {
  var top = SRI.nm(n[1], n[0]), ar = SRI.keep(n[1]);
  var cv = document.createElement('canvas'); cv.width = 768; cv.height = 192; var g = cv.getContext('2d'), W = 768, H = 192;
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#23303d'; g.fillRect(8, 8, W - 16, H - 16);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  var fs = 64; g.font = '800 ' + fs + 'px "Segoe UI",Arial,sans-serif'; while (g.measureText(top).width > W - 60 && fs > 28) { fs -= 3; g.font = '800 ' + fs + 'px "Segoe UI",Arial,sans-serif'; }
  g.fillText(top, W / 2, 62);
  g.direction = 'rtl'; g.fillStyle = '#ffe9a6'; fs = 58; g.font = '700 ' + fs + 'px Tahoma,"Segoe UI",Arial,sans-serif'; while (g.measureText(ar).width > W - 60 && fs > 26) { fs -= 3; g.font = '700 ' + fs + 'px Tahoma,"Segoe UI",Arial,sans-serif'; }
  g.fillText(ar, W / 2, 135);
  var t = new T3.CanvasTexture(cv); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t;
}
function lmSignPool(id, lm) {
  var nm = 'ls:' + id; if (pools[nm]) return pools[nm]; var n = CD.LMN && CD.LMN[id]; if (!n) return null;
  var geo = new T3.PlaneGeometry(3.4, 0.85); geo.rotateX(-0.12); geo.translate(0, 0.78, lm.d + 0.25);
  return new Pool(nm, geo, G.patchRise(new T3.MeshBasicMaterial({ map: lmSignTex(n), side: T3.DoubleSide })), 4, 0);
}
function signTex(c) {
  var nm = SRI.nm(c.ar, c.en);
  var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; var g = cv.getContext('2d'), W = 1024, H = 512;
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  g.fillStyle = '#f7f9fc'; rr(0, 0, W, H, 46); g.fill(); g.fillStyle = c.ac; rr(18, 18, W - 36, H - 36, 34); g.fill();
  var gr = g.createLinearGradient(0, 18, 0, H - 18); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = gr; rr(18, 18, W - 36, H - 36, 34); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4;
  g.font = '600 66px "Segoe UI",Arial,sans-serif'; g.fillText(SRI.W, W / 2, 105);
  var fs = 150; g.font = '800 ' + fs + 'px "Segoe UI",Arial,sans-serif'; while (g.measureText(nm).width > W - 120 && fs > 50) { fs -= 6; g.font = '800 ' + fs + 'px "Segoe UI",Arial,sans-serif'; }
  g.fillText(nm, W / 2, 238);
  g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(W / 2 - 230, 318, 460, 4);
  g.direction = 'rtl'; g.fillStyle = '#ffe9a6'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6;
  var at = SRI.keep('مرحباً بكم في ' + c.ar); fs = 92; g.font = '700 ' + fs + 'px Tahoma,"Segoe UI",Arial,sans-serif'; while (g.measureText(at).width > W - 110 && fs > 40) { fs -= 4; g.font = '700 ' + fs + 'px Tahoma,"Segoe UI",Arial,sans-serif'; }
  g.fillText(at, W / 2, 408);
  var t = new T3.CanvasTexture(cv); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t;
}
function signPool(ci) {
  var id = 'sg:' + ci; if (pools[id]) return pools[id];
  if (!SGN) {
    var b = new M.HB(7), wood = '#5a4636', i; for (i = -1; i <= 1; i += 2) { b.box(2, i * 1.55, 0.85, -0.02, 0.16, 1.7, 0.16, wood, 0, 0.5); b.box(2, i * 1.55, 1.74, -0.02, 0.24, 0.06, 0.24, '#e8f0f8', 0, 0.5); }
    b.box(2, 0, 2.45, -0.07, 4.16, 2.16, 0.1, '#f2f6fa', 0, 0.5); b.lump(0, 3.56, -0.04, 1.8, 0.08, 0.1);
    SGN = { post: new Pool('sgPost', b.build(), [tmat('plaster'), XM.roofM, XM.miscM], 4, 0), plane: new T3.PlaneGeometry(4.0, 2.0) };
  }
  var c = CD.list[ci], m = G.patchRise(new T3.MeshBasicMaterial({ map: signTex(c), side: T3.DoubleSide, transparent: false })), p = new Pool(id, SGN.plane, m, 3, 0); p.m.position.y = 2.45 * 1.35; return p;
}
function warm(S) {
  if (!CD || !TW || !TW.style) return;
  if (!warmQ.length && S.warmKey !== S.city + ':' + S.cityNext) { S.warmKey = S.city + ':' + S.cityNext; [S.city, S.cityNext].forEach(function (ci) { var c = CD.list[ci]; if (!c) return; var wi; for (wi = 0; wi < (TW.NV || 2); wi++) (function (q) { warmQ.push(function () { cityPool(c.hs, q); }); })(wi); warmQ.push(function () { signPool(ci); }); c.lm.forEach(function (id) { warmQ.push(function () { var p = lmPool(id); if (p) lmSignPool(id, p.lm); }); }); }); }
  if (warmQ.length) warmQ.shift()();
}
var TMIX = { pine: [0.38, 0.76, 1, 1.01, 1.02], mix: [0.2, 0.4, 0.55, 0.8, 1], bare: [0.1, 0.2, 0.3, 0.65, 1], palm: [0.1, 0.2, 0.4, 0.45, 0.5] };
var TKIND = ['t_sp0', 't_sp1', 't_sp2', 't_bare0', 't_bare1', 't_palm'];
function treeKind(S, e) {
  var c = S.cityGeo && CD && CD.list[e.c], tb = TMIX[c ? c.tr : 'pine'] || TMIX.pine, u = hash(e.a * 7.3 + 2), i;
  if (!c && u > 0.9) return 't_bare0';
  for (i = 0; i < 5; i++) if (u < tb[i]) return TKIND[i];
  return 't_palm';
}
function hgt(x, z, trav) { return G.terrH(x, z + trav, z); }

function scen(S, cam, trav, time) {
  var sc = S.sc, i, e, z, a, x, y, h, k, v, cw;
  for (i = 0; i < sc.length; i++) {
    e = sc[i]; if (!e.on) continue; z = e.z; if (z > ZFAR) continue; var big = e.t === 13 || e.t === 14; if (z < (big ? 2.3 - e.w : 2.3)) continue;
    a = z > ZFAR - 12 ? clamp((ZFAR - z) / 12, 0.02, 1) : big ? 1 : z < 3.3 ? clamp(z - 2.3, 0.02, 1) : 1;
    cw = cam.curveW(z); x = e.x + cw; h = hgt(e.x, z, trav); k = e.k | 0; v = hash(e.a * 3.1 + 1);
    switch (e.t) {
      case 0: pools[treeKind(S, e)].push(x, h - 0.04, -z, 0.8 * (0.9 + v * 0.25), 0.8 * (0.9 + v * 0.3) * a, 0.8 * (0.9 + v * 0.25), v * 6.28); break;
      case 1: pools[treeKind(S, e)].push(x, h - 0.04, -z, 1.1 * (0.92 + v * 0.2), 1.1 * (0.95 + v * 0.2) * a, 1.1 * (0.92 + v * 0.2), v * 6.28); break;
      case 2: pools[(e.a | 0) & 1 ? 'rock1' : 'rock0'].push(x, h - 0.08, -z, 0.8 + v * 0.35, (0.7 + v * 0.3) * a, 0.8 + v * 0.3, v * 6.28); break;
      case 3: pools.snowman.push(x, h - 0.04, -z, 1, a, 1, e.x < 0 ? 0.35 : -0.35); break;
      case 4: pools.mound.push(x, h - 0.05, -z, 0.85 + v * 0.2, 0.35 * a, 0.6, 0); break;
      case 5:
        if (S.cityGeo && e.c != null && k !== 4) { var cc = CD.list[e.c], cp = cityPool(cc.hs, k), hy2 = h - 0.2, yw2 = e.x < 0 ? PI / 2 - CD.TILT_H : -PI / 2 + CD.TILT_H; if (G.q < 1 && z > 34) break; var tv = hash(e.a * 5.7 + 3), tw = hash(e.a * 9.1 + 7), ts = 0.92 + tv * 0.26; cp.push(x, hy2, -z, 1, a * ts, 1, yw2, TINT[(tw * TINT.length) | 0]); if (G.q >= 1 && z < 40 && cp.st.chim) smoke(cp.st.chim, x, hy2, -z, a, yw2, e.a, time); break; }
        k = clamp(k, 0, 4); var hy = h - (k === 4 ? 0.04 : 0.15), yw = e.x < 0 ? 0.6 : -0.6; pools['house' + k].push(x, hy, -z, 1, a, 1, yw); if (G.q >= 1 && z < 58) smoke(CHIM[k], x, hy, -z, a, yw, e.a, time); break;
      case 6: pools.fence.push(x, h, -z, 1, a, 1, 0); break;
      case 7: pools.lamp.push(x, h, -z, 1, a, 1, 0); if (z < 50 && (S.T.night > 0.2 || S.tun > 0.3)) G.glow(x, h + 2.45, -z, 1.1, 1, 0.9, 0.55, 0.55 * a); break;
      case 8: pools.sign.push(x, h, -z, 1, a, 1, e.x < 0 ? 0.25 : -0.25); break;
      case 9: pools['rib' + (k & 3)].push(x, 0, -z, 1, 1, 1, 0); pools['shell' + ((k >> 1) & 1)].push(x, 0, -z, 1, 1, 1, 0); if (k & 1 && z < 45) G.glow(x, 2.9, -z, 1.4, (k & 2) ? 0.75 : 1, (k & 2) ? 0.92 : 0.82, (k & 2) ? 1 : 0.5, 0.6 * a); break;
      case 10: pools['portal' + clamp(k, 0, 2)].push(x, 0, -z, 1, a, 1, 0); break;
      case 11: pools['cliff' + clamp(k, 0, 2)].push(x, h - 0.2, -z, 1.15, 1.3 * a, 1.5, e.x < 0 ? 3.14 : 0); break;
      case 12: pools.railpost.push(x, h, -z, 1, a, 1, 0); break;
      case 13: if (!S.cityGeo) break; var sp = signPool(k), swy = e.x < 0 ? PI / 2 - 0.35 : -PI / 2 + 0.35; sp.push(x, h - 0.05, -z, 1.35, a * 1.35, 1.35, swy); SGN.post.push(x, h - 0.05, -z, 1.35, a * 1.35, 1.35, swy); break;
      case 14: if (!S.cityGeo) break; var lid = CD.list[e.c].lm[k], lp = lmPool(lid), lyw = e.x < 0 ? PI / 2 - CD.TILT_L : -PI / 2 + CD.TILT_L; if (lp) { lp.push(x, h - 0.12, -z, 1, a, 1, lyw); var ls = lmSignPool(lid, lp.lm); if (ls) ls.push(x, h - 0.12, -z, 1, a, 1, lyw); } break;
    }
  }
}

function zoneBad(S, z) { var sg = S.segs, i; for (i = 0; i < sg.length; i++) if (sg[i].g >= 1 && z >= sg[i].a - 6 && z <= sg[i].b + 6) return true; return false; }
function env(S, cam, trav) {
  if (S.tun > 0.02) return; var q = G.q, city = S.cityGeo && CD && CD.list[S.city], j, j0, j1, z, w, a, h, x, s, v, n, k, cw, zm = q >= 2 ? ZFAR : q === 1 ? 62 : 46, DS = q >= 2 ? 2.3 : q === 1 ? 3.4 : 5.5, fk = { a: 0, c: S.city };
  j0 = Math.ceil((trav + 3) / DS); j1 = Math.floor((trav + zm) / DS);
  for (j = j0; j <= j1; j++) {
    w = j * DS; z = w - trav; if (zoneBad(S, z)) continue; a = z > ZFAR - 12 ? clamp((ZFAR - z) / 12, 0.02, 1) : 1; cw = cam.curveW(z);
    for (s = -1; s <= 1; s += 2) {
      v = hash(j * 1.7 + s * 9.1); n = q >= 2 ? 3 : q === 1 ? 2 : 1;
      for (k = 0; k < n; k++) {
        var u = hash(j * 3.3 + s * 5.7 + k * 17.9), u2 = hash(j * 7.9 + k * 2.3 + s), ex = s * ((city ? RW + 12 : RW + 9.5) + u * 30), sy = 1.6 + u2 * 1.9;
        h = hgt(ex, z + (u - 0.5) * DS, trav); fk.a = j * 5 + k * 3 + s; pools[treeKind(S, fk)].push(ex + cw, h - 0.06, -z - (u2 - 0.5) * DS, sy * 0.78, sy * a, sy * 0.78, u * 6.28);
      }
      if (!city && (j & 1) === (s > 0 ? 0 : 1) && q >= 1) { ex = s * (RW + 15 + v * 9); h = hgt(ex, z, trav); pools['cliff' + ((v * 3) | 0)].push(ex + cw, h - 0.3, -z, 2.1 + v * 1.4, (2 + hash(j + 4) * 2.2) * a, 2.4 + v, s < 0 ? 3.14 : 0); }
      if (!city && (j % 3) === 0 && q >= 1) { ex = s * (RW + 3.2 + v * 2.2); h = hgt(ex, z, trav); pools.railpost.push(ex + cw, h, -z, 1, a, 1, 0); }
      if (!city && (j % 5) === (s > 0 ? 1 : 3)) { ex = s * (RW + 4 + v * 3); h = hgt(ex, z, trav); fk.a = j * 11 + s; pools[treeKind(S, fk)].push(ex + cw, h - 0.06, -z, 1.15, 1.35 * a, 1.15, v * 6.28); }
    }
  }
  if (!city) return;
  if (!TWR) buildTowers(); var row, jj, TH = 1;
  for (row = 0; row < (q >= 1 ? 2 : 1); row++) {
    var D2 = row ? 7.2 : 6.4, j2a = Math.ceil((trav + 4) / D2), j2b = Math.floor((trav + (row ? zm : Math.min(zm, 62))) / D2);
    for (jj = j2a; jj <= j2b; jj++) {
      z = jj * D2 - trav; if (zoneBad(S, z)) continue; a = z > ZFAR - 14 ? clamp((ZFAR - z) / 14, 0.02, 1) : 1; cw = cam.curveW(z);
      for (s = -1; s <= 1; s += 2) {
        v = hash(jj * 2.9 + s * 4.1 + row * 31); var u3 = hash(jj * 5.3 + s * 1.9 + row * 7), sw = 0.85 + u3 * 0.35;
        ex = s * (RW + CD.EDGE + (row ? 15.5 : 8) + v * 2.2 + sw * 2.6); h = hgt(ex, z, trav);
        TWR.push(ex + cw, h - 0.3, -z, sw, (row ? 1.15 : 0.8) * (0.8 + v * 1.1) * a, sw, 0, TCOL[(v * 7.99) | 0]);
      }
    }
  }
}
var TWR = null, TCOL = null;
function buildTowers() {
  var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; var g = cv.getContext('2d'), i;
  g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, 64, 7);
  g.fillStyle = '#c4bcad'; g.fillRect(0, 7, 64, 3);
  for (i = 0; i < 2; i++) { var wx = 9 + i * 29; g.fillStyle = '#e9e3d6'; g.fillRect(wx - 2, 17, 24, 30); g.fillStyle = i ? '#ffd88a' : '#26324f'; g.fillRect(wx, 19, 20, 26); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(wx, 19, 20, 5); g.fillStyle = '#dfe9f3'; g.fillRect(wx - 3, 46, 26, 4); }
  var t = new T3.CanvasTexture(cv); t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4;
  var W = 5.2, H = 16, ng = new T3.BoxGeometry(W, H, W), uv = ng.attributes.uv, pos = ng.attributes.position, nrm = ng.attributes.normal, k;
  for (k = 0; k < uv.count; k++) { if (Math.abs(nrm.getY(k)) > 0.5) uv.setXY(k, 0.5, 0.97); else uv.setXY(k, uv.getX(k) * 2.5, uv.getY(k) * 8); }
  ng.translate(0, H / 2, 0);
  var ca = new Float32Array(uv.count * 3).fill(1); ng.setAttribute('color', new T3.BufferAttribute(ca, 3));
  TWR = new Pool('twr', ng, G.lambert({ map: t }), 120, 0).useColor();
  TCOL = ['#ffffff', '#f2e3d0', '#dfe6f2', '#e8d8d4', '#d6dce6', '#f0eadc', '#cfd8d0', '#ebe0e8'].map(function (c) { return new T3.Color(c); });
}
var SXG = { wisp: [0.75, 1.8, 0.4, 0.95, 1], laser: [1.1, 2.4, 1, 0.25, 0.85], pend: [0.85, 1.7, 1, 0.25, 0.85], lava: [0.3, 1.7, 1, 0.4, 0.1], pillar: [1.3, 1.8, 1, 0.4, 0.15], crystal: [1.0, 1.8, 0.5, 0.35, 1], pipe: [0.7, 1.6, 1, 0.5, 0.1] };
function sxDraw(e, x, z, a, time, q) {
  var OB = SR.summit.obs, k = OB.k[e.kind], pk = pools['sx_' + e.kind], ph, g; if (!pk) return;
  pk.push(x, 0, -z, 1, a, 1, k.m === 'c' && e.mx < 0 ? PI : 0);
  if (e.kind === 'vent') {
    ph = SR.summit.ventPh(e);
    if (ph) { pools.sx_fire.push(x, 0, -z, 1, (ph === 2 ? 1 : 0.22) * a, 1, time * 3); if (q >= 1) G.glow(x, 0.9, -z, ph === 2 ? 3.2 : 1.6, 1, 0.45, 0.1, (ph === 2 ? 0.5 : 0.25) * a); }
  } else if (q >= 1 && z < 36 && (g = SXG[e.kind])) G.glow(x, g[0], -z, g[1], g[2], g[3], g[4], 0.3 * a);
}
function things(S, cam, trav, time) {
  var th = S.th, i, e, z, a, x, y, cw, q = G.q;
  for (i = 0; i < th.length; i++) {
    e = th[i]; if (!e.on) continue; z = e.z; if (z < 1.2 || z > ZFAR) continue;
    a = z > ZFAR - 12 ? clamp((ZFAR - z) / 12, 0.02, 1) : z < 2.2 ? clamp(z - 1.2, 0.02, 1) : 1;
    cw = cam.curveW(z); x = e.x + cw;
    switch (e.t) {
      case TY.TREE: pools.tTree.push(x, -0.04, -z, 0.7, 0.95 * a, 0.7, e.a); break;
      case TY.ROCK: pools.tRock.push(x, -0.05, -z, 0.62, 0.8 * a, 0.56, e.a * 2); break;
      case TY.ICE: pools.tIce.push(x, 0, -z, 1.05, 1.05 * a, 1.05, e.a); break;
      case TY.BAR: pools.tBar.push(x, 0, -z, 1, a, 1, 0); break;
      case TY.RAMP: pools.tRamp.push(x, 0, -z, 1, 1, 1, 0); break;
      case TY.SX: sxDraw(e, x, z, a, time, q); break;
      case TY.BALL: pools.tBall.pushR(x, 0.64 * a, -z, a, -e.age * 7); if (q >= 1 && z < 30) G.glow(x, 0.4, -z, 1.6, 0.85, 0.92, 1, 0.12 * a); break;
      case TY.COIN:
        y = e.y; pools.coin.push(x, y, -z, 1, 1, 1, time * 6 + e.a);
        if (q >= 1 && z < 48) G.glow(x, y, -z, 0.8, 1, 0.8, 0.25, 0.32 * a); break;
      case TY.ORB:
        y = e.y + Math.sin(time * 3 + e.a) * 0.1; var c = orbCol[e.kind] || orbCol.dbl;
        pools.orb.push(x, y, -z, 1, 1, 1, 0, c); tc.copy(c).lerp(WHITE, 0.35);
        pools.orbCore.push(x, y, -z, 1, 1, 1, time * 2.5 + e.a, tc);
        var oc = ORBC[e.kind] || ORBC.dbl; G.glow(x, y, -z, 2.3, oc[0] / 255, oc[1] / 255, oc[2] / 255, 0.5 * a); break;
    }
  }
}

G.reg({
  init: build,
  frame: function (S, g) {
    var cam = S.cam, trav = S.trav;
    SM.n = 0; if (S.cityGeo) warm(S); scen(S, cam, trav, S.time); env(S, cam, trav); things(S, cam, trav, S.time);
    SM.u.uF.value = cam.f; SM.u.uPx.value = g.renderer.getPixelRatio(); SM.g.setDrawRange(0, SM.n); SM.g.attributes.position.needsUpdate = true; SM.g.attributes.aA.needsUpdate = true; SM.g.attributes.aSz.needsUpdate = true;
    for (var n in pools) pools[n].flush();
  }
});
})(window.SR = window.SR || {});
