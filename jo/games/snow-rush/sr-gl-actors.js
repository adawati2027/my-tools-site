/* Snow Rush WebGL adapter — actors: hero penguin (back view), chasing cub, beasts, breath puffs, glow points */
(function (SR) {
'use strict';
var G = SR.gl; if (!G) return; var T3 = G.T3, M = SR.glm, U = G.uni, clamp = G.clamp, C = G.C, ZP = C.ZP, A = SR.art, PI = Math.PI;
var TY = { YETI: 6, BEAR: 7, DINO: 11 };

/* ---------- glow points (additive) ---------- */
var GL = { max: 420, n: 0, pos: null, col: null, siz: null, pts: null, u: null };
var GL_VS = G.RISE_FN + 'attribute vec4 aC;attribute float aS;uniform float uF,uPx;varying vec4 vC;void main(){vec4 mv=viewMatrix*vec4(position,1.);mv.xy+=riseF(-mv.z);gl_Position=projectionMatrix*mv;float z=max(-mv.z,.6);gl_PointSize=clamp(aS*uF*uPx/z,2.,150.);vC=aC;}';
var GL_FS = 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(clamp(1.-d,0.,1.),2.2)*vC.a;if(a<.004)discard;gl_FragColor=vec4(pow(vC.rgb,vec3(2.2)),a);\n#include <colorspace_fragment>\n}';
G.glow = function (x, y, z, s, r, g, b, a) {
  var n = GL.n; if (n >= GL.max) return; var p = n * 3, c = n * 4; GL.pos[p] = x; GL.pos[p + 1] = y; GL.pos[p + 2] = z;
  GL.col[c] = r; GL.col[c + 1] = g; GL.col[c + 2] = b; GL.col[c + 3] = a; GL.siz[n] = s; GL.n = n + 1;
};
function buildGlow() {
  GL.pos = new Float32Array(GL.max * 3); GL.col = new Float32Array(GL.max * 4); GL.siz = new Float32Array(GL.max);
  var g = new T3.BufferGeometry(), pa = new T3.BufferAttribute(GL.pos, 3), ca = new T3.BufferAttribute(GL.col, 4), sa = new T3.BufferAttribute(GL.siz, 1);
  pa.setUsage(T3.DynamicDrawUsage); ca.setUsage(T3.DynamicDrawUsage); sa.setUsage(T3.DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('aC', ca); g.setAttribute('aS', sa);
  GL.u = { uF: { value: 400 }, uPx: { value: 1 }, uTrav: G.uni.uTrav };
  var m = new T3.ShaderMaterial({ vertexShader: GL_VS, fragmentShader: GL_FS, uniforms: GL.u, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false });
  GL.pts = new T3.Points(g, m); GL.pts.frustumCulled = false; GL.pts.renderOrder = 4; G.scene.add(GL.pts);
}

/* ---------- hero ---------- */
var H = { root: null, outer: null, yawG: null, key: '', par: null, yaw: 0, blob: null, init: false };
var blobTex = null;
function makeBlob() {
  var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(20,40,90,.8)'); g.addColorStop(0.55, 'rgba(20,40,90,.4)'); g.addColorStop(1, 'rgba(20,40,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  blobTex = new T3.CanvasTexture(c); blobTex.colorSpace = T3.SRGBColorSpace;
  var m = new T3.Mesh(new T3.PlaneGeometry(1, 1).rotateX(-PI / 2), new T3.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  m.frustumCulled = false; m.renderOrder = 2; G.scene.add(m); return m;
}
function buildHero(save) {
  if (H.root) { G.scene.remove(H.root); H.root.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
  var cfg = { sled: A.SLEDS[save.sled] || A.SLEDS[0], pen: A.PENS[save.pen || 0] || A.PENS[0], hat: A.HATS[save.hat || 0] || A.HATS[0], out: A.OUTS[save.out || 0] || A.OUTS[0] };
  var td = save.trad && SR.trad ? SR.trad.list[save.trad] : null; if (td && td.hk) { cfg.trad = td; cfg.hat = A.HATS[0]; cfg.out = A.OUTS[0]; }
  var root = M.penguin(cfg), par = root.userData; G.patchRim(par.matP, 0.5); G.patchRim(par.matV, 0.22);
  if (cfg.sled.fx === 'rainbow') { par.sled.material = par.matV.clone(); G.patchRim(par.sled.material, 0.22); }
  H.cfg = cfg; H.par = par; H.inner = root; H.key = [save.sled, save.hat, save.out, save.pen, save.trad].join();
  if (!H.outer) H.outer = new T3.Group(); if (H.outer.parent !== G.scene) G.scene.add(H.outer);
  H.outer.clear(); H.outer.add(root); H.root = H.outer;
  H.glowC = [cfg.sled.g, cfg.hat.g, cfg.pen.g, cfg.out.g].filter(Boolean).map(function (s) { return s.split(',').map(function (v) { return +v / 255; }); });
  par.sled.castShadow = true;
}
var hsl = new T3.Color(), HS = G.HS = 0.58;
function frameHero(S, g, dt) {
  var sv = S.save, key = [sv.sled, sv.hat, sv.out, sv.pen, sv.trad].join(); if (key !== H.key || !H.par) buildHero(sv);
  var P = S.P, cam = S.cam, st = S.state, W = cam.W, Hh = cam.H, f = cam.f, s = f / ZP, gy = cam.hor + cam.camH * s, wx, wy, tilt, sw, sh;
  var run = st === 'run' || st === 'dying', par = H.par, t = S.time, cfg = H.cfg;
  var hx, hy;
  if (st === 'dying' || st === 'over') { hx = S.fall.x; hy = S.fall.y; tilt = S.fall.rot; sw = 1.05; sh = 1; } else { hx = W / 2 + (P.x - cam.camX) * s; hy = gy - P.y * s; tilt = P.tilt; var sl0 = P.slideT > 0; sh = P.sqY * (sl0 ? 0.66 : 1); sw = (1 + (1 - P.sqY) * 0.7) * (sl0 ? 1.16 : 1); }
  wx = cam.camX + (hx - W / 2) / s; wy = (gy - hy) / s;
  var target = run ? PI : 0; H.yaw += (target - H.yaw) * (1 - Math.exp(-dt * 10)); if (Math.abs(target - H.yaw) < 0.002) H.yaw = target;
  var steer = run && st === 'run' ? clamp(-P.tilt * 0.5, -0.4, 0.4) : 0;
  H.inner.rotation.y = H.yaw + steer;
  var o = H.outer; o.position.set(wx, wy, -ZP); o.rotation.set(0, 0, -tilt); var k = 0.9 * HS; o.scale.set(k * sw, k * sh, k * sw);
  var blink = P.invuln > 0 && !P.shield && P.rocket <= 0 && st === 'run' && ((t * 14) | 0) % 2 === 0; o.visible = !blink;
  /* pose */
  var sl = st === 'run' && P.slideT > 0, air = st === 'run' && !(P.grounded && P.rocket <= 0), spN = clamp(S.speed / 34, 0, 1);
  var flap = st === 'dying' ? 1 : (air ? 0.6 + (P.flap || 0) * 0.6 : 0.15 + 0.1 * Math.sin(t * 9) * spN);
  par.fl.rotation.z = -(0.25 + flap * 0.85); par.fr.rotation.z = 0.25 + flap * 0.85;
  par.head.rotation.x += ((sl ? 0.4 : 0) - par.head.rotation.x) * Math.min(1, dt * 14); par.body.rotation.x += ((sl ? 0.28 : air ? -0.08 : 0) - par.body.rotation.x) * Math.min(1, dt * 12);
  par.body.position.y = 0.25 + (P.grounded && st === 'run' ? Math.sin(t * 22) * 0.012 * spN : 0);
  var hvx = (wx - (H.px == null ? wx : H.px)) / Math.max(dt, 0.001); H.px = wx; H.vx = (H.vx || 0) + (clamp(hvx, -14, 14) - (H.vx || 0)) * Math.min(1, dt * 9);
  H.hz = (H.hz || 0) + (clamp(-H.vx * 0.028, -0.3, 0.3) - (H.hz || 0)) * Math.min(1, dt * 7); H.bz = (H.bz || 0) + (clamp(-H.vx * 0.016, -0.18, 0.18) - (H.bz || 0)) * Math.min(1, dt * 5);
  if (run) { par.head.rotation.z = H.hz + Math.sin(t * 17) * 0.012 * spN; par.head.rotation.y = -H.hz * 0.5; par.body.rotation.z = H.bz; par.fl.rotation.z += Math.sin(t * 21) * 0.05 * spN - H.vx * 0.01; par.fr.rotation.z += Math.sin(t * 21 + 1.6) * 0.05 * spN - H.vx * 0.01; }
  else { par.head.rotation.z = 0; par.head.rotation.y = 0; par.body.rotation.z = 0; }
  if (par.flame) { var fl =st === 'run' && P.rocket > 0; par.flame.visible = fl; if (fl) { var fk = 0.85 + 0.25 * Math.sin(t * 40) + 0.1 * Math.sin(t * 23); par.flame.scale.set(1, 1, fk * 1.2); } }
  if (par.wings) { var wf = Math.sin(t * 9) * 0.08 + (air ? 0.25 : 0); par.wings.rotation.z = wf * 0; par.wings.scale.set(1 + wf, 1 + wf * 0.5, 1); }
  if (par.cape && par.capeGeo) {
    var pa = par.capeGeo.attributes.position, b = par.capeBase, i, n = pa.count, fx = spN * 0.55 + (air ? 0.2 : 0);
    for (i = 0; i < n; i++) { var by = b[i * 3 + 1], dn = -by / 0.95; pa.setXYZ(i, b[i * 3] * (1 + dn * 0.1), by, b[i * 3 + 2] - dn * fx * (1 + Math.sin(t * 11 + b[i * 3] * 6 + dn * 3) * 0.3) - dn * 0.05); }
    pa.needsUpdate = true; par.capeGeo.computeVertexNormals();
  }
  if (cfg.pen.id === 'myth') { hsl.setHSL((t * 0.14) % 1, 0.85, 0.65); par.matP.color.copy(hsl).multiplyScalar(1.15); } else par.matP.color.setRGB(1, 1, 1);
  if (cfg.sled.fx === 'rainbow') { hsl.setHSL((t * 0.2) % 1, 0.9, 0.62); par.sled.material.color.copy(hsl).multiplyScalar(1.4); }
  /* blob shadow */
  if (!H.blob) H.blob = makeBlob(); var sk = clamp(1 - Math.max(0, wy) * 0.16, 0.35, 1);
  H.blob.visible = !blink && st !== 'over'; H.blob.position.set(wx + 0.1, 0.025, -ZP); H.blob.scale.set(1.5 * sk * HS, 1, 1.9 * sk * HS); H.blob.material.opacity = 0.55 * sk;
  /* aura glow */
  var gc = H.glowC, ga = (gc.length ? 0.22 + 0.06 * Math.sin(t * 5) : 0) + 0.0;
  if (gc.length && !blink) for (i = 0; i < gc.length; i++) G.glow(wx, wy + 0.6 * HS, -ZP + 0.3, 3.2 * HS, gc[i][0], gc[i][1], gc[i][2], ga * (g.q >= 1 ? 1 : 0.6));
  if (st === 'run' && !blink) G.glow(wx, wy + 0.65 * HS, -ZP + 0.4, 2.6 * HS, 1, 1, 1, 0.06 + S.T.night * 0.12 + S.tun * 0.1);
}

/* ---------- cub ---------- */
var CB = { root: null, legs: null, furs: [], t: 0, x: 0, lastX: 0, on: 0, puffT: 0, vis: 0 };
var puff = { max: 18, n: 0, pos: null, a: null, s: null, life: null, vel: null, pts: null, u: null, age: null, slot: 0 };
var PF_VS = 'attribute float aA;attribute float aSz;uniform float uF,uPx;varying float vA;void main(){vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSz*uF*uPx/max(-mv.z,.6),1.,80.);vA=aA;}';
var PF_FS = 'varying float vA;uniform vec3 uCol;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*vA;if(a<.005)discard;gl_FragColor=vec4(uCol,a);\n#include <colorspace_fragment>\n}';
function buildPuffs() {
  var n = puff.max; puff.pos = new Float32Array(n * 3); puff.a = new Float32Array(n); puff.s = new Float32Array(n); puff.age = new Float32Array(n).fill(9); puff.vel = new Float32Array(n * 3); puff.life = new Float32Array(n).fill(1);
  var g = new T3.BufferGeometry(), pa = new T3.BufferAttribute(puff.pos, 3), aa = new T3.BufferAttribute(puff.a, 1), sa = new T3.BufferAttribute(puff.s, 1);
  pa.setUsage(T3.DynamicDrawUsage); aa.setUsage(T3.DynamicDrawUsage); sa.setUsage(T3.DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('aA', aa); g.setAttribute('aSz', sa);
  puff.u = { uF: { value: 400 }, uPx: { value: 1 }, uCol: { value: new T3.Color(0.92, 0.96, 1) } };
  puff.pts = new T3.Points(g, new T3.ShaderMaterial({ vertexShader: PF_VS, fragmentShader: PF_FS, uniforms: puff.u, transparent: true, depthWrite: false, fog: false })); puff.pts.frustumCulled = false; puff.pts.renderOrder = 5; G.scene.add(puff.pts);
}
function emitPuff(x, y, z, vx) {
  var i = puff.slot; puff.slot = (i + 1) % puff.max; puff.pos[i * 3] = x; puff.pos[i * 3 + 1] = y; puff.pos[i * 3 + 2] = z; puff.vel[i * 3] = vx; puff.vel[i * 3 + 1] = 0.35; puff.vel[i * 3 + 2] = -0.9; puff.age[i] = 0; puff.life[i] = 0.7 + Math.random() * 0.25;
}
function frameCub(S, g, dt) {
  var cub = S.cub, cam = S.cam, on = cub.on && S.state === 'run';
  if (on && !CB.root) {
    M.skyU = M.skyU || { value: new T3.Color('#bfe0ff') }; CB.root = M.cub(); CB.legs = CB.root.userData.legs; CB.root.traverse(function (o) { if (o.isMesh && o.children.length >= 3) CB.furs.push(o); }); G.scene.add(CB.root);
    CB.root.traverse(function (o) { if (o.isMesh) o.receiveShadow = false; });
  }
  if (CB.root) CB.root.visible = on;
  if (M.skyU) g.col(S.T.skyB_v, M.skyU.value);
  if (on) {
    var f = cam.f, z = clamp(G.camHG * f / Math.max(8, cub.y - G.horG), 2.2, ZP), wx = cam.camX + (cub.x - cam.W / 2) * z / f;
    var vx = (wx - CB.x) / Math.max(dt, 0.001); CB.vx = (CB.vx || 0) + (vx - (CB.vx || 0)) * Math.min(1, dt * 8); CB.x = wx;
    var tt = S.time * (7 + S.speed / 5), R = CB.root; R.position.set(wx, 0, -z);
    R.rotation.y = -clamp(CB.vx * 0.12, -0.55, 0.55); R.scale.setScalar(1);
    var ud = R.userData, bob = Math.abs(Math.sin(tt)) * 0.045; ud.body.position.y = 0.34 + bob; ud.head.position.y = 0.42 + bob * 1.2; ud.head.rotation.x = Math.sin(tt * 2) * 0.05 - 0.04; ud.head.rotation.y = Math.sin(tt * 0.5) * 0.12;
    for (var i = 0; i < CB.legs.length; i++) { var L = CB.legs[i]; L.g.rotation.x = Math.sin(tt + L.ph * PI) * 0.85; L.g.position.y = 0.26 + Math.max(0, Math.cos(tt + L.ph * PI)) * 0.05; }
    var q = g.q, ns = q >= 2 ? 4 : q === 1 ? 2 : 0, fi, fj;
    for (fi = 0; fi < CB.furs.length; fi++) { var ch = CB.furs[fi].children; for (fj = 0; fj < ch.length; fj++) ch[fj].visible = q >= 2 ? true : q === 1 ? (fj & 1) === 1 : false; }
    CB.puffT -= dt; if (CB.puffT <= 0 && q >= 1) { CB.puffT = 0.34; emitPuff(wx, 0.62, -z - 0.5, -CB.vx * 0.05); }
  }
  var pu = puff, n = pu.max, alive = false;
  for (var j = 0; j < n; j++) {
    var a = pu.age[j] += dt; if (a > pu.life[j]) { pu.a[j] = 0; continue; } alive = true; var u = a / pu.life[j];
    pu.pos[j * 3] += pu.vel[j * 3] * dt; pu.pos[j * 3 + 1] += pu.vel[j * 3 + 1] * dt; pu.pos[j * 3 + 2] += pu.vel[j * 3 + 2] * dt; pu.vel[j * 3 + 2] -= 0.0; pu.s[j] = 0.1 + u * 0.28; pu.a[j] = (1 - u) * (u < 0.15 ? u / 0.15 : 1) * 0.42;
  }
  pu.pts.visible = alive; pu.pts.geometry.attributes.position.needsUpdate = true; pu.pts.geometry.attributes.aA.needsUpdate = true; pu.pts.geometry.attributes.aSz.needsUpdate = true;
  pu.u.uF.value = cam.f; pu.u.uPx.value = g.renderer.getPixelRatio();
  if (on && g.q >= 1) G.glow(CB.x, 0.4, -clamp(G.camHG * cam.f / Math.max(8, cub.y - G.horG), 2.2, ZP), 1.6, 1, 1, 1, 0.05);
}

/* ---------- beasts ---------- */
var bz = { yeti: [], bear: [] }, dz = [];
function frameBeasts(S, g) {
  var th = S.th, cam = S.cam, ni = 0, nb = 0, i, e, t = S.time, trk = { yeti: 0, bear: 0 };
  for (i = 0; i < th.length; i++) {
    e = th[i]; if (!e.on || (e.t !== TY.YETI && e.t !== TY.BEAR) || e.z < 1.2 || e.z > C.ZFAR) continue;
    var kind = e.t === TY.YETI ? 'yeti' : 'bear', arr = bz[kind], idx = trk[kind]++; if (idx >= 6) continue;
    var b = arr[idx]; if (!b) { b = arr[idx] = M.beast(kind); G.scene.add(b); }
    var z = e.z, a = z > C.ZFAR - 12 ? clamp((C.ZFAR - z) / 12, 0.02, 1) : z < 2.2 ? clamp(z - 1.2, 0.02, 1) : 1, ud = b.userData, ph = t * 8 + e.a;
    b.visible = true; b.position.set(e.x + cam.curveW(z), 0, -z); b.rotation.y = (e.dir || 0) * 0.55; b.scale.setScalar((kind === 'yeti' ? 1.08 : 1.02) * a * 1.05);
    var sw = Math.sin(ph) * 0.65; ud.ll.rotation.x = sw; ud.lr.rotation.x = -sw; ud.al.rotation.x = -sw * 0.9; ud.ar.rotation.x = sw * 0.9;
    ud.main.position.y = Math.abs(Math.sin(ph)) * 0.04;
    if (kind === 'yeti') G.glow(e.x + cam.curveW(z) , 1.7, -z + 0.3, 0.5, 1, 0.2, 0.15, 0.5 * a);
  }
  var nd = 0;
  for (i = 0; i < th.length; i++) {
    e = th[i]; if (!e.on || e.t !== TY.DINO || e.z < 1.2 || e.z > C.ZFAR || nd >= 3) continue;
    var d = dz[nd]; if (!d) { d = dz[nd] = M.dino(); G.scene.add(d); } nd++;
    var zz = e.z, aa = zz > C.ZFAR - 12 ? clamp((C.ZFAR - zz) / 12, 0.02, 1) : zz < 2.2 ? clamp(zz - 1.2, 0.02, 1) : 1, du = d.userData, pp = t * 5.5 + e.a, sw2 = Math.sin(pp);
    d.visible = true; d.position.set(e.x + cam.curveW(zz), 0, -zz); d.rotation.y = (e.dir || 0) * 0.12; d.scale.setScalar(aa);
    du.ll.rotation.x = sw2 * 0.55; du.lr.rotation.x = -sw2 * 0.55; du.main.position.y = Math.abs(sw2) * 0.09;
    du.jaw.position.y = 2.8 + Math.abs(sw2) * 0.09; du.jaw.rotation.x = 0.1 + 0.28 * Math.max(0, Math.sin(t * 2.4));
  }
  for (i = nd; i < dz.length; i++) dz[i].visible = false;
  for (var k in bz) for (i = trk[k]; i < bz[k].length; i++) bz[k][i].visible = false;
}

G.reg({
  init: function () { buildGlow(); buildPuffs(); },
  frame: function (S, g, dt) {
    frameBeasts(S, g); frameCub(S, g, dt); frameHero(S, g, dt);
    var gl = GL, n = gl.n; gl.pts.geometry.setDrawRange(0, n); gl.pts.visible = n > 0;
    var at = gl.pts.geometry.attributes; at.position.needsUpdate = true; at.aC.needsUpdate = true; at.aS.needsUpdate = true;
    gl.u.uF.value = S.cam.f; gl.u.uPx.value = g.renderer.getPixelRatio(); gl.n = 0;
  }
});
})(window.SR = window.SR || {});
