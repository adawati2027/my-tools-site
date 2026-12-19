/* Snow Rush WebGL adapter — instanced scenery + obstacles/pickups */
(function (SR) {
'use strict';
var G = SR.gl; if (!G) return; var T3 = G.T3, M = SR.glm, clamp = G.clamp, C = G.C, ZP = C.ZP, ZFAR = C.ZFAR, RW = C.RW;
var TY = { TREE: 1, ROCK: 2, ICE: 3, BAR: 4, RAMP: 5, YETI: 6, BEAR: 7, COIN: 8, ORB: 9 };
var ORBC = { magnet: [255, 90, 90], rocket: [255, 154, 46], dbl: [255, 210, 63], shield: [77, 184, 255] };
var WHITE = new T3.Color(1, 1, 1), mat, matGlass, pools = {}, orbCol = {}, tc = new T3.Color();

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
Pool.prototype.flush = function () { this.m.visible = this.n > 0; this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; if (this.col) this.col.needsUpdate = true; this.n = 0; };

var CHIM = [], SM = { max: 64, n: 0, pos: null, a: null, s: null, pts: null, u: null };
var SM_VS = 'attribute float aA;attribute float aSz;uniform float uF,uPx;varying float vA;void main(){vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSz*uF*uPx/max(-mv.z,.6),1.,90.);vA=aA;}';
var SM_FS = 'varying float vA;uniform vec3 uCol;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,d)*vA;if(a<.005)discard;gl_FragColor=vec4(uCol,a);\n#include <colorspace_fragment>\n}';
function buildSmoke() {
  var n = SM.max; SM.pos = new Float32Array(n * 3); SM.a = new Float32Array(n); SM.s = new Float32Array(n);
  var g = new T3.BufferGeometry(), pa = new T3.BufferAttribute(SM.pos, 3), aa = new T3.BufferAttribute(SM.a, 1), sa = new T3.BufferAttribute(SM.s, 1); pa.setUsage(T3.DynamicDrawUsage); aa.setUsage(T3.DynamicDrawUsage); sa.setUsage(T3.DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('aA', aa); g.setAttribute('aSz', sa); g.setDrawRange(0, 0);
  SM.u = { uF: { value: 400 }, uPx: { value: 1 }, uCol: { value: new T3.Color(0.86, 0.89, 0.94) } };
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
  P('pine', M.pine(), 120, 1); P('rock0', M.rock(1), 40, 1); P('rock1', M.rock(2), 40, 1); P('snowman', M.snowman(), 16, 1); P('mound', M.mound(), 40, 0);
  var X = SR.gltex, DS = T3.DoubleSide, tm = function (t) { return G.lambert({ map: t.map, bumpMap: t.bump, bumpScale: t.bs, side: DS }); };
  X.init(Math.min(4, G.renderer.capabilities.getMaxAnisotropy()));
  var roofM = tm(X.shingle()), miscM = tm(X.grain());
  for (var k = 0; k < 5; k++) { P('house' + k, M.house(k), 14, 1, [tm(X[M.houseDes[k].tex]()), roofM, miscM]); CHIM[k] = M.houseInfo(k).chim; }
  buildSmoke();
  P('fence', M.fence(), 64, 0); P('lamp', M.lamp(), 24, 1); P('sign', M.sign(), 16, 0); P('railpost', M.railpost(), 64, 0);
  for (k = 0; k < 4; k++) P('rib' + k, M.tunnelRib(k >> 1, k & 1), 36, 0, matDS);
  P('shell0', M.tunnelShell(false), 36, 0, matDS); P('shell1', M.tunnelShell(true), 36, 0, matDS);
  for (k = 0; k < 3; k++) { P('portal' + k, M.portal(k), 6, 1, matDS); P('cliff' + k, M.cliff(3 + k), 24, 1); }
  P('tTree', M.pine(), 40, 1); P('tRock', M.rock(5), 40, 1); P('tIce', M.ice(), 24, 1); P('tBar', M.barrier(), 24, 1); P('tRamp', M.ramp(), 8, 1);
  P('coin', M.coin(), 128, 0); P('orb', M.orb(), 8, 0, matGlass).useColor(); P('orbCore', M.orbCore(), 8, 0).useColor();
  for (var n in ORBC) orbCol[n] = G.col(ORBC[n], new T3.Color());
}

function hgt(x, z, trav) { return G.terrH(x, z + trav, z); }

function scen(S, cam, trav, time) {
  var sc = S.sc, i, e, z, a, x, y, h, k, v, cw;
  for (i = 0; i < sc.length; i++) {
    e = sc[i]; if (!e.on) continue; z = e.z; if (z < 2.3 || z > ZFAR) continue;
    a = z > ZFAR - 12 ? clamp((ZFAR - z) / 12, 0.02, 1) : z < 3.3 ? clamp(z - 2.3, 0.02, 1) : 1;
    cw = cam.curveW(z); x = e.x + cw; h = hgt(e.x, z, trav); k = e.k | 0; v = hash(e.a * 3.1 + 1);
    switch (e.t) {
      case 0: pools.pine.push(x, h - 0.04, -z, 0.8 * (0.9 + v * 0.25), 0.8 * (0.9 + v * 0.3) * a, 0.8 * (0.9 + v * 0.25), v * 6.28); break;
      case 1: pools.pine.push(x, h - 0.04, -z, 1.1 * (0.92 + v * 0.2), 1.1 * (0.95 + v * 0.2) * a, 1.1 * (0.92 + v * 0.2), v * 6.28); break;
      case 2: pools[(e.a | 0) & 1 ? 'rock1' : 'rock0'].push(x, h - 0.08, -z, 0.8 + v * 0.35, (0.7 + v * 0.3) * a, 0.8 + v * 0.3, v * 6.28); break;
      case 3: pools.snowman.push(x, h - 0.04, -z, 1, a, 1, e.x < 0 ? 0.35 : -0.35); break;
      case 4: pools.mound.push(x, h - 0.05, -z, 0.85 + v * 0.2, 0.35 * a, 0.6, 0); break;
      case 5: k = clamp(k, 0, 4); var hy = h - (k === 4 ? 0.04 : 0.15), yw = e.x < 0 ? 0.6 : -0.6; pools['house' + k].push(x, hy, -z, 1, a, 1, yw); if (G.q >= 1 && z < 58) smoke(CHIM[k], x, hy, -z, a, yw, e.a, time); break;
      case 6: pools.fence.push(x, h, -z, 1, a, 1, 0); break;
      case 7: pools.lamp.push(x, h, -z, 1, a, 1, 0); if (z < 50 && (S.T.night > 0.2 || S.tun > 0.3)) G.glow(x, h + 2.45, -z, 1.1, 1, 0.9, 0.55, 0.55 * a); break;
      case 8: pools.sign.push(x, h, -z, 1, a, 1, e.x < 0 ? 0.25 : -0.25); break;
      case 9: pools['rib' + (k & 3)].push(x, 0, -z, 1, 1, 1, 0); pools['shell' + ((k >> 1) & 1)].push(x, 0, -z, 1, 1, 1, 0); if (k & 1 && z < 45) G.glow(x, 2.9, -z, 1.4, (k & 2) ? 0.75 : 1, (k & 2) ? 0.92 : 0.82, (k & 2) ? 1 : 0.5, 0.6 * a); break;
      case 10: pools['portal' + clamp(k, 0, 2)].push(x, 0, -z, 1, a, 1, 0); break;
      case 11: pools['cliff' + clamp(k, 0, 2)].push(x, h - 0.2, -z, 1.15, 1.3 * a, 1.5, e.x < 0 ? 3.14 : 0); break;
      case 12: pools.railpost.push(x, h, -z, 1, a, 1, 0); break;
    }
  }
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
    SM.n = 0; scen(S, cam, trav, S.time); things(S, cam, trav, S.time);
    SM.u.uF.value = cam.f; SM.u.uPx.value = g.renderer.getPixelRatio(); SM.g.setDrawRange(0, SM.n); SM.g.attributes.position.needsUpdate = true; SM.g.attributes.aA.needsUpdate = true; SM.g.attributes.aSz.needsUpdate = true;
    for (var n in pools) pools[n].flush();
  }
});
})(window.SR = window.SR || {});
