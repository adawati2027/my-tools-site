(function (SR) {
'use strict';
var A = SR.art, AU = SR.audio, T = A.T;
function $(id) { return document.getElementById(id); }
var stage = $('srStage'), cv = $('srCanvas'), ctx = cv.getContext('2d', { alpha: false });
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var DEV = /[?&]dev=1/.test(location.search);
var COARSE = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
var PI = Math.PI, TAU = PI * 2, rnd = Math.random;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }

/* ---------- storage ---------- */
function ld(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
function sv(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
var save = { best: +ld('sr_best', 0) || 0, coins: +ld('sr_coins', 0) || 0, sled: +ld('sr_sled', 0) || 0, hat: +ld('sr_hat', 0) || 0, owned: { s0: 1, h0: 1 } };
try { var o = JSON.parse(ld('sr_owned', '{}')); if (o && typeof o === 'object') for (var ok in o) save.owned[ok] = 1; } catch (e) {}
function persist() { sv('sr_best', save.best); sv('sr_coins', save.coins); sv('sr_sled', save.sled); sv('sr_hat', save.hat); sv('sr_owned', JSON.stringify(save.owned)); }

/* ---------- constants ---------- */
var ZP = 3.8, ZFAR = 76, LW = 1.05, RW = 1.62, G = 46, JV = 12.6, RV = 15.8;
var TY = { TREE: 1, ROCK: 2, ICE: 3, BAR: 4, RAMP: 5, YETI: 6, BEAR: 7, COIN: 8, ORB: 9 };
var DIM = {};
DIM[TY.TREE] = { len: 0.9, hw: 0.4, lo: 0, hi: 2.4 }; DIM[TY.ROCK] = { len: 1.0, hw: 0.44, lo: 0, hi: 0.66 };
DIM[TY.ICE] = { len: 1.0, hw: 0.5, lo: 0, hi: 2.2 }; DIM[TY.BAR] = { len: 0.6, hw: 0.5, lo: 0.58, hi: 1.8 };
DIM[TY.RAMP] = { len: 3.0, hw: 0.5, lo: 0, hi: 0 }; DIM[TY.YETI] = { len: 1.0, hw: 0.42, lo: 0, hi: 1.9 };
DIM[TY.BEAR] = { len: 1.1, hw: 0.5, lo: 0, hi: 1.6 };

var cam = {
  W: 0, H: 0, hor: 0, f: 0, camH: 2.4, camX: 0, curve: 0, LW: LW, RW: RW, scroll: 0, unit: 0, fov: 1,
  curveW: function (z) { var d = (z - ZP) / 30; return cam.curve * d * d; }
};
var dpr = 1, vigCv = null;
function resize() {
  var r = stage.getBoundingClientRect(), W = Math.max(240, r.width | 0), H = Math.max(320, r.height | 0);
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  while (W * H * dpr * dpr > 2.4e6 && dpr > 1) dpr = Math.max(1, dpr - 0.25);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cam.W = W; cam.H = H; cam.hor = H * 0.36; cam.unit = Math.min(W, H * 0.7); cam.baseF = cam.unit * 1.12; cam.f = cam.baseF;
  vigCv = document.createElement('canvas'); vigCv.width = 128; vigCv.height = 128;
  var vc = vigCv.getContext('2d'), g = vc.createRadialGradient(64, 64, 34, 64, 64, 92);
  g.addColorStop(0, 'rgba(10,20,60,0)'); g.addColorStop(1, 'rgba(10,20,60,.34)'); vc.fillStyle = g; vc.fillRect(0, 0, 128, 128);
}

/* ---------- game state ---------- */
var state = 'menu', paused = false, time = 0, trav = 0, speed = 8, score = 0, front = 0, nextPower = 220, boostAmt = 0, kick = 0, shake = 0, flash = 0, timeScale = 1, tsHold = 0;
var phase = 0, curveT = 0, curveTimer = 3, introT = 0, dieT = 0, genMode = 'coins', lastTpl = -1, lastScore = 0;
var run = { coins: 0, near: 0, bestCombo: 0, dist: 0, bonus: 0 };
var P = {
  lane: 0, x: 0, y: 0, vy: 0, grounded: true, slideT: 0, sqY: 1, sqV: 0, tilt: 0, blink: 0, bnext: 2, flap: 0, prevX: 0,
  jumpBuf: 0, slideBuf: 0, coyote: 0, fast: false, shield: false, magnet: 0, rocket: 0, dbl: 0, invuln: 0, combo: 0, comboT: 0, chain: 0, chainT: 0,
  lastFrom: 0, lastChange: -9, hw: 0.3, landCd: 0
};
var th = [], NTH = 150, sc = [], NSC = 64, pa = [], NPA = 420, pop = [], NPOP = 10, flk = [], NFLK = 80;
(function () {
  for (var i = 0; i < NTH; i++) th.push({ on: false, t: 0, x: 0, z: 0, pz: 0, y: 0, len: 1, hw: 0.4, lane: 0, a: 0, dir: 1, age: 0, passed: false, hit: false, kind: '' });
  for (i = 0; i < NSC; i++) sc.push({ on: false, t: 0, x: 0, z: 0, a: 0 });
  for (i = 0; i < NPA; i++) pa.push({ on: false, k: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, ml: 1, s: 1, c: '#fff', r: 0, vr: 0 });
  for (i = 0; i < NPOP; i++) pop.push({ on: false, x: 0, y: 0, l: 0, txt: '', c: '#fff', s: 20 });
  for (i = 0; i < NFLK; i++) flk.push({ x: rnd(), y: rnd(), z: 0.6 + rnd() * 2.2, p: rnd() * 6 });
})();
var fall = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, gy: 0, bounces: 0 };
var scenCd = 0, scenSide = 1;

function addThing(type, x, z, y) {
  for (var i = 0; i < NTH; i++) {
    var e = th[i];
    if (!e.on) {
      var d = DIM[type];
      e.on = true; e.t = type; e.x = x; e.z = z; e.pz = z; e.y = y || 0; e.len = d ? d.len : 0.5; e.hw = d ? d.hw : 0.4; e.lane = Math.round(x / LW);
      e.a = rnd() * 6; e.dir = rnd() < 0.5 ? -1 : 1; e.age = 0; e.passed = false; e.hit = false; e.kind = ''; return e;
    }
  }
  return null;
}
function addScen(type, x, z) { for (var i = 0; i < NSC; i++) if (!sc[i].on) { var e = sc[i]; e.on = true; e.t = type; e.x = x; e.z = z; e.a = rnd() * 6; return e; } return null; }
function emit(k, x, y, vx, vy, l, s, c, vr) {
  for (var i = 0; i < NPA; i++) { var p = pa[i]; if (!p.on) { p.on = true; p.k = k; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = p.ml = l; p.s = s; p.c = c; p.r = rnd() * 6; p.vr = vr || 0; return; } }
}
function popup(txt, x, y, c, s) {
  for (var i = 0; i < NPOP; i++) { var p = pop[i]; if (!p.on) { p.on = true; p.x = x; p.y = y; p.l = 1.1; p.txt = txt; p.c = c || '#fff'; p.s = s || 24; return; } }
}

/* ---------- projection ---------- */
function scl(z) { return cam.f / z; }
function sxAt(x, z) { return cam.W / 2 + (x - cam.camX + cam.curveW(z)) * cam.f / z; }
function syAt(z) { return cam.hor + cam.camH * cam.f / z; }
function heroPos() { var s = scl(ZP); return { x: cam.W / 2 + (P.x - cam.camX) * s, y: syAt(ZP) - P.y * s, g: syAt(ZP), s: s }; }

/* ---------- spawn templates ---------- */
var TPL = [
  [0, 3, ['.c.:s', '.c.:s', '.c.:s', '.c.:s', '.c.:s', '...']],
  [0, 3, ['c..:s', 'c..:s', 'c..:s', 'c..:s', 'c..:s', '...']],
  [0, 2, ['c..:s', '.c.:s', '..c:s', '.c.:s', 'c..:s', '...']],
  [0, 3, ['.T.', 'c.c:s', 'c.c:s', 'c.c:s', '...']],
  [0, 3, ['T..', '...', '.T.', '...', '..T', '...']],
  [0, 3, ['R..', '.R.', '..R', '...']],
  [0.02, 3, ['rrr', '...']],
  [0.04, 3, ['BBB', '.c.:s', '.c.:s', '...']],
  [0.06, 2, ['B..', '.B.', '..B', '...']],
  [0.08, 3, ['TT.', '...', '.TT', '...']],
  [0.1, 2, ['.P.', '...']],
  [0.1, 2, ['T.T', '.c.:s', '.c.:s', 'R.R', '...']],
  [0.14, 3, ['II.', '.II', 'II.', '...']],
  [0.16, 2, ['TRT', '...']],
  [0.18, 2, ['BBB:.85', 'RRR', '...']],
  [0.2, 2, ['.R.', 'T.T', '.R.', 'T.T', '...']],
  [0.22, 2, ['I.I', 'BBB', '...']],
  [0.2, 2, ['P..', '...', '.c.:s', '.c.:s', '...']],
  [0.26, 2, ['Y..', '...', '...']],
  [0.3, 3, ['TT.', '.TT', 'TT.', '.TT', '...']],
  [0.34, 2, ['..W', '...', '...']],
  [0.36, 2, ['R.T', '.R.', 'T.R', '...']],
  [0.4, 2, ['.P.', '...', 'BBB', '...']],
  [0.44, 2, ['T.R:.85', 'RBT:.85', 'BBB', 'I.I']],
  [0.5, 2, ['T..:.72', '.T.:.72', '..T:.72', '.T.:.72', 'T..:.72', '...']],
  [0.56, 2, ['RRR:.85', 'BBB:.85', 'RRR', '...']],
  [0.62, 2, ['II.', 'R.R', '.II', 'B.B', '...']],
  [0.66, 1, ['Y..', '...', '..W', '...', '...']]
];
var HARD = 'TIYW';
function speedBase(d) { return 15 + 19 * (1 - Math.exp(-d / 1800)); }
function D() { return Math.min(1, trav / 2800); }
function gapSec() { return 1.18 - 0.52 * D(); }
function rowGap() { return gapSec() * Math.max(17, speed); }
var KINDS = ['shield', 'magnet', 'dbl', 'rocket'];
function pickKind() {
  var cand = [];
  KINDS.forEach(function (k) { if (!(k === 'shield' && P.shield) && !(k === 'magnet' && P.magnet > 3) && !(k === 'dbl' && P.dbl > 3) && !(k === 'rocket' && P.rocket > 0)) cand.push(k); if (k === 'shield' || k === 'magnet') cand.push(k); });
  return cand[(rnd() * cand.length) | 0] || 'shield';
}
function placeRow(cells, z) {
  for (var i = 0; i < 3; i++) {
    var ch = cells.charAt(i), x = (i - 1) * LW, e;
    if (ch === '.') continue;
    if (ch === 'T') addThing(TY.TREE, x, z); else if (ch === 'R') addThing(TY.ROCK, x, z); else if (ch === 'I') addThing(TY.ICE, x, z);
    else if (ch === 'B') addThing(TY.BAR, x, z); else if (ch === 'P') addThing(TY.RAMP, x, z);
    else if (ch === 'Y') { e = addThing(TY.YETI, x, z); if (e) e.kind = 'yeti'; } else if (ch === 'W') { e = addThing(TY.BEAR, x, z); if (e) e.kind = 'bear'; }
    else if (ch === 'c') addThing(TY.COIN, x, z, 0.35); else if (ch === 'A') addThing(TY.COIN, x, z, 1.4);
    else if (ch === 'r') { addThing(TY.ROCK, x, z); addThing(TY.COIN, x, z, 1.45); }
    else if (ch === '*') { e = addThing(TY.ORB, x, z, 1.0); if (e) e.kind = pickKind(); }
  }
}
function spawnChunk() {
  var rows, d = D(), pw = trav >= nextPower && genMode === 'full';
  if (pw) {
    var ln = ['*..', '.*.', '..*'][(rnd() * 3) | 0];
    rows = [ln + ':s', ln.replace('*', 'c') + ':s', ln.replace('*', 'c') + ':s', ln.replace('*', 'c') + ':s', '...']; nextPower = trav + 400 + rnd() * 260;
  } else {
    var cand = [], tot = 0;
    for (var i = 0; i < TPL.length; i++) {
      var tp = TPL[i]; if (tp[0] > d + 0.001 || i === lastTpl) continue;
      if (genMode === 'coins' && tp[2].join('').replace(/[c.:s]/g, '').length > 0) continue;
      cand.push(i); tot += tp[1];
    }
    var r = rnd() * tot, pick = cand[0];
    for (i = 0; i < cand.length; i++) { r -= TPL[cand[i]][1]; if (r <= 0) { pick = cand[i]; break; } }
    lastTpl = pick; rows = TPL[pick][2].slice();
    if (rnd() < 0.5) rows = rows.map(function (s) { var p = s.split(':'); return p[0].split('').reverse().join('') + (p[1] ? ':' + p[1] : ''); });
  }
  var needAir = false;
  for (var j = 0; j < rows.length; j++) {
    var sp = rows[j].split(':'), cells = sp[0], mult = sp[1] === 's' ? 0 : (sp[1] ? parseFloat(sp[1]) : 1);
    if (genMode === 'full' && cells.replace(/[.]/g, '') === '' ) { }
    placeRow(cells, front);
    var pi = cells.indexOf('P');
    if (pi >= 0) {
      var v = Math.max(speed, 17) * 1.02, T0 = 2 * RV / G, zn = front - 1.5;
      for (var q = 1; q <= 7; q++) { var t = T0 * q / 8, yy = RV * t - G * t * t / 2; addThing(TY.COIN, (pi - 1) * LW, zn + v * t, yy + 0.3); }
      front = Math.max(front + rowGap(), zn + v * T0 + 6); continue;
    }
    front += mult === 0 ? 2.9 : rowGap() * mult;
  }
  if (/[YW]/.test(rows.join(''))) front += rowGap() * 0.8;
  front += rowGap() * 0.45;
}
function spawnScenery(ds) {
  scenCd -= ds;
  while (scenCd <= 0) {
    scenCd += 2.6 + rnd() * 3; scenSide = -scenSide;
    var r = rnd(), ty = r < 0.5 ? 0 : r < 0.72 ? 1 : r < 0.84 ? 2 : r < 0.92 ? 3 : 4, sd = rnd() < 0.8 ? scenSide : -scenSide;
    addScen(ty, sd * (RW + 0.9 + rnd() * 5.5), ZFAR + 4 + rnd() * 3);
    if (rnd() < 0.3) addScen(0, sd * (RW + 1.6 + rnd() * 7), ZFAR + 6 + rnd() * 4);
  }
}

/* ---------- actions ---------- */
function curTime() { return time; }
function moveLane(d) {
  if (state !== 'run' && state !== 'menu') return; if (state === 'menu') return;
  var nl = clamp(P.lane + d, -1, 1); if (nl === P.lane) { kick = Math.max(kick, 0.0); return; }
  P.lastFrom = P.lane; P.lastChange = time; P.lane = nl; AU.lane();
  var h = heroPos(); for (var i = 0; i < 6; i++) emit(0, h.x - d * 20, h.g - 4, -d * (60 + rnd() * 120), -(30 + rnd() * 90), 0.4 + rnd() * 0.3, 2 + rnd() * 2.5, '#fff');
}
function doJump() {
  P.vy = JV; P.grounded = false; P.slideT = 0; P.fast = false; P.jumpBuf = 0; P.sqY = 1.28; P.sqV = 0; AU.jump();
  var h = heroPos(); for (var i = 0; i < 10; i++) emit(0, h.x + (rnd() - 0.5) * 60, h.g - 2, (rnd() - 0.5) * 220, -(40 + rnd() * 120), 0.5 + rnd() * 0.3, 2 + rnd() * 3, '#fff');
}
function jump() {
  if (state !== 'run' || P.rocket > 0) return;
  if (P.grounded || P.coyote > 0) doJump(); else P.jumpBuf = 0.15;
}
function slide() {
  if (state !== 'run' || P.rocket > 0) return;
  if (P.grounded) { P.slideT = 0.58; P.sqY = 0.7; P.sqV = 0; AU.slide(); } else { P.fast = true; P.slideBuf = 0.25; }
}
function addPower(kind) {
  AU.power(); var h = heroPos();
  if (kind === 'shield') { P.shield = true; popup('درع!', h.x, h.y - 130, '#7fd6ff', 30); }
  else if (kind === 'magnet') { P.magnet = 9; popup('مغناطيس!', h.x, h.y - 130, '#ff8a8a', 30); }
  else if (kind === 'dbl') { P.dbl = 12; popup('عملات مضاعفة!', h.x, h.y - 130, '#ffe066', 30); }
  else if (kind === 'rocket') { P.rocket = 5.5; P.slideT = 0; P.jumpBuf = 0; P.invuln = Math.max(P.invuln, 0.5); AU.boost(); kick = 1; flash = 0.6; popup('صاروخ!', h.x, h.y - 130, '#ffb05a', 32); }
  for (var i = 0; i < 18; i++) { var a = rnd() * TAU, v = 80 + rnd() * 220; emit(1, h.x, h.y - 50, Math.cos(a) * v, Math.sin(a) * v - 60, 0.7, 5 + rnd() * 5, '#fff3a8', 3); }
  hud.dirty = true;
}
function comboHit(txt, strong) {
  P.combo++; P.comboT = 3.4; run.near++; if (P.combo > run.bestCombo) run.bestCombo = P.combo;
  var pts = 15 * Math.min(P.combo, 10); run.bonus += pts * mult(); AU.near(P.combo);
  var h = heroPos(); popup(txt, h.x, h.y - 120, '#fff', 26); if (P.combo >= 3) popup('كومبو ×' + P.combo, h.x, h.y - 158, '#ffd23f', 22);
  kick = Math.max(kick, strong ? 0.8 : 0.45); if (!RM) flash = Math.max(flash, strong ? 0.35 : 0.2);
  if (strong && tsHold <= -0.8) { timeScale = 0.55; tsHold = 0.16; }
  for (var i = 0; i < 9; i++) { var a = rnd() * TAU; emit(1, h.x, h.y - 60, Math.cos(a) * 160, Math.sin(a) * 160 - 40, 0.5, 3 + rnd() * 4, '#ffe680', 2); }
}
function mult() { return 1 + Math.min(4, Math.floor(P.combo / 3)); }

/* ---------- run control ---------- */
function resetWorld() {
  th.forEach(function (e) { e.on = false; }); sc.forEach(function (e) { e.on = false; }); pa.forEach(function (e) { e.on = false; }); pop.forEach(function (e) { e.on = false; });
}
function seedScenery() { for (var z = 6; z < ZFAR; z += 3 + rnd() * 3) { var sd = rnd() < 0.5 ? -1 : 1, r = rnd(); addScen(r < 0.55 ? 0 : r < 0.8 ? 1 : r < 0.9 ? 2 : 3, sd * (RW + 0.9 + rnd() * 6), z); } }
function resetPlayer() {
  P.lane = 0; P.x = 0; P.y = 0; P.vy = 0; P.grounded = true; P.slideT = 0; P.sqY = 1; P.sqV = 0; P.tilt = 0; P.jumpBuf = P.slideBuf = P.coyote = 0; P.fast = false;
  P.shield = false; P.magnet = P.rocket = P.dbl = P.invuln = 0; P.combo = P.chain = 0; P.comboT = P.chainT = 0; P.lastChange = -9; P.prevX = 0;
}
function toMenu() {
  state = 'menu'; paused = false; resetWorld(); resetPlayer(); seedScenery(); trav = 0; phase = 0; speed = 9; front = 30; genMode = 'coins'; boostAmt = 0; kick = 0; shake = 0; flash = 0; timeScale = 1; tsHold = 0; cam.curve = 0; curveT = 0;
  setUI('menu'); AU.setIntensity(0); updateMenuStats();
}
function startRun() {
  AU.ensure(); AU.startMusic(); AU.ui();
  resetWorld(); resetPlayer(); seedScenery();
  state = 'run'; paused = false; trav = 0; phase = 0; speed = 6; score = 0; front = 44; nextPower = 240; lastTpl = -1; genMode = 'full'; introT = 0; boostAmt = 0; kick = 0.6; shake = 0; flash = 0; timeScale = 1; tsHold = 0;
  run.coins = 0; run.near = 0; run.bestCombo = 0; run.dist = 0; run.bonus = 0; cam.curve = 0; curveT = 0; curveTimer = 6;
  for (var i = 0; i < 6; i++) addThing(TY.COIN, 0, 14 + i * 3.2, 0.35);
  setUI('run'); AU.setIntensity(0.4); hud.dirty = true; var h = heroPos(); popup('انطلق!', cam.W / 2, cam.H * 0.4, '#fff', 40);
}
function crash() {
  state = 'dying'; dieT = 0; AU.hit(); AU.over(); AU.setIntensity(0); kick = 1.4; shake = RM ? 0 : 22; flash = 0.8; timeScale = 0.4; tsHold = 0.35;
  var h = heroPos(); fall.x = h.x; fall.y = h.y; fall.gy = h.g; fall.vx = (rnd() < 0.5 ? -1 : 1) * (80 + rnd() * 140); fall.vy = -520; fall.rot = 0; fall.vr = (rnd() < 0.5 ? -1 : 1) * (6 + rnd() * 4); fall.bounces = 0;
  var cols = ['#58b2ff', '#fff', '#ff9f1c', '#bfe9ff', A.SLEDS[save.sled].a];
  for (var i = 0; i < 40; i++) { var a = rnd() * TAU, v = 120 + rnd() * 460; emit(2, h.x, h.y - 40, Math.cos(a) * v, Math.sin(a) * v - 200, 0.8 + rnd() * 0.5, 4 + rnd() * 7, cols[(rnd() * cols.length) | 0], (rnd() - 0.5) * 14); }
  for (i = 0; i < 30; i++) emit(0, h.x, h.g, (rnd() - 0.5) * 520, -(80 + rnd() * 300), 0.7 + rnd() * 0.5, 3 + rnd() * 4, '#fff');
  score = Math.floor(run.dist + run.bonus + run.coins * 10); lastScore = score;
  window.__lastCrash = { score: score };
}
function gameOver() {
  state = 'over'; var nb = score > save.best; if (nb) save.best = score; save.coins += run.coins; persist();
  $('srOvScore').textContent = '0'; $('srOvBest').hidden = !nb; $('srOvDist').textContent = fmt(run.dist) + ' م'; $('srOvCoins').textContent = fmt(run.coins);
  $('srOvNear').textContent = fmt(run.near); $('srOvCombo').textContent = '×' + fmt(run.bestCombo); $('srOvRecord').textContent = fmt(save.best);
  setUI('over'); countUp($('srOvScore'), score, 900); if (nb) { AU.record(); confettiBurst(); }
  if (SR.board) SR.board.onOver(nb);
  lastShare = score;
}
var lastShare = 0;
function countUp(el, to, ms) { var t0 = performance.now(); (function f(now) { var k = clamp((now - t0) / ms, 0, 1); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
function confettiBurst() { var cols = ['#ffd23f', '#ff5a8a', '#58b2ff', '#4ddc8c', '#fff']; for (var i = 0; i < 70; i++) emit(1, cam.W / 2, cam.H * 0.3, (rnd() - 0.5) * 700, -(100 + rnd() * 500), 1.3 + rnd(), 4 + rnd() * 5, cols[(rnd() * 5) | 0], 4); }
function pause(on) {
  if (state !== 'run') return; paused = on; setUI(on ? 'pause' : 'run'); if (on) AU.stopMusic(); else { AU.startMusic(); last = performance.now(); }
}

/* ---------- update ---------- */
function updateSpring(dt) {
  P.sqV += (-(P.sqY - 1) * 260 - P.sqV * 15) * dt; P.sqY += P.sqV * dt; P.sqY = clamp(P.sqY, 0.5, 1.5);
}
function updatePlayer(dt) {
  var tx = P.lane * LW, ox = P.x;
  P.x += (tx - P.x) * Math.min(1, 1 - Math.exp(-dt * 17)); var vx = (P.x - ox) / Math.max(dt, 0.0001);
  P.tilt += (clamp(vx * 0.075, -0.32, 0.32) - P.tilt) * Math.min(1, dt * 14);
  P.jumpBuf -= dt; P.slideBuf -= dt; P.coyote -= dt; P.invuln -= dt; P.comboT -= dt; P.chainT -= dt; P.landCd -= dt;
  if (P.comboT <= 0 && P.combo) { P.combo = 0; hud.dirty = true; }
  if (P.chainT <= 0) P.chain = 0;
  if (P.magnet > 0) { P.magnet -= dt; if (P.magnet <= 0) hud.dirty = true; }
  if (P.dbl > 0) { P.dbl -= dt; if (P.dbl <= 0) hud.dirty = true; }
  if (P.rocket > 0) {
    P.rocket -= dt; P.y += (2.3 - P.y) * Math.min(1, dt * 5); P.vy = 0; P.grounded = false;
    if (P.rocket <= 0) { P.rocket = 0; P.invuln = 1.3; hud.dirty = true; P.sqY = 1.15; }
  } else if (!P.grounded) {
    P.vy -= (P.fast ? G * 2.6 : G) * dt; P.y += P.vy * dt;
    if (P.y <= 0) {
      P.y = 0; P.vy = 0; P.grounded = true; P.fast = false; P.sqY = 0.62; P.sqV = 0; if (P.landCd <= 0) { AU.land(); P.landCd = 0.12; }
      var h = heroPos(); for (var i = 0; i < 12; i++) emit(0, h.x + (rnd() - 0.5) * 80, h.g - 2, (rnd() - 0.5) * 300, -(40 + rnd() * 160), 0.5 + rnd() * 0.4, 2.5 + rnd() * 3.5, '#fff');
      if (!RM) shake = Math.max(shake, 3);
      if (P.jumpBuf > 0) doJump(); else if (P.slideBuf > 0) { P.slideT = 0.58; AU.slide(); }
    }
  } else { P.coyote = 0.09; }
  if (P.slideT > 0) { P.slideT -= dt; }
  updateSpring(dt);
  P.bnext -= dt; if (P.bnext <= 0) { P.blink = 0.14; P.bnext = 2 + rnd() * 2.6; } if (P.blink > 0) P.blink -= dt;
  P.flap = P.rocket > 0 ? -0.5 + Math.sin(time * 12) * 0.2 : (!P.grounded ? -0.95 : (P.slideT > 0 ? 0.35 : Math.sin(time * 9) * 0.14));
}
function hitThing(e, kind) {
  if (DEV && window.__god) return;
  if (P.rocket > 0 || P.invuln > 0 && P.shield === false && kind !== 'force') {
    if (P.rocket > 0) { smash(e); }
    return;
  }
  if (P.shield) { P.shield = false; P.invuln = 1.1; AU.shieldBreak(); smash(e, true); kick = 0.9; if (!RM) shake = Math.max(shake, 12); flash = 0.5; var h = heroPos(); popup('تحطّم الدرع!', h.x, h.y - 120, '#7fd6ff', 24); hud.dirty = true; return; }
    crash();
}
function smash(e, soft) {
  e.hit = true; e.on = false; if (!soft) { AU.smash(); run.bonus += 20; if (!RM) shake = Math.max(shake, 8); }
  var s = scl(e.z), x = sxAt(e.x, e.z), y = syAt(e.z) - e.y * s, cols = e.t === TY.ICE ? ['#bff0ff', '#7fd9ff', '#fff'] : e.t === TY.TREE ? ['#2f9162', '#1d6a4c', '#fff'] : e.t === TY.BAR ? ['#e8362f', '#fff', '#a56a35'] : ['#93a5c6', '#6f7fa0', '#fff'];
  for (var i = 0; i < 22; i++) { var a = rnd() * TAU, v = 100 + rnd() * 380; emit(2, x, y - s * 0.6, Math.cos(a) * v, Math.sin(a) * v - 180, 0.7 + rnd() * 0.4, 4 + rnd() * 6, cols[(rnd() * cols.length) | 0], (rnd() - 0.5) * 12); }
}
function updateThings(dt, ds) {
  var h = P.rocket > 0 ? 2.8 : 0.95, ptop = P.y + (P.slideT > 0 ? 0.42 : 1.05), mag = P.magnet > 0 || P.rocket > 0;
  for (var i = 0; i < NTH; i++) {
    var e = th[i]; if (!e.on) continue;
    e.pz = e.z; e.z -= ds; e.age += dt;
    if (e.t === TY.YETI || e.t === TY.BEAR) {
      if (e.z < 58) { var sp = e.t === TY.YETI ? 1.7 : 1.1; e.x += e.dir * sp * dt; if (e.x > LW) { e.x = LW; e.dir = -1; } else if (e.x < -LW) { e.x = -LW; e.dir = 1; } }
    }
    if (e.z < -3) { e.on = false; continue; }
    if (e.t === TY.COIN || e.t === TY.ORB) {
      if (mag && e.t === TY.COIN && e.z > ZP - 0.6 && e.z < ZP + (P.rocket > 0 ? 22 : 15) && Math.abs(e.x - P.x) < (P.rocket > 0 ? 5 : 3.6)) {
        var k = Math.min(1, dt * 9); e.x += (P.x - e.x) * k; e.z += (ZP - e.z) * k * 0.9; e.y += (P.y + 0.45 - e.y) * k;
      }
      var z0 = Math.min(e.z, e.pz) , z1 = Math.max(e.z, e.pz);
      if (z1 > ZP - 0.7 && z0 < ZP + 0.7 && Math.abs(e.x - P.x) < (e.t === TY.ORB ? 0.8 : 0.66) && Math.abs(e.y - (P.y + 0.5)) < (e.t === TY.ORB ? 1.6 : h)) {
        e.on = false;
        if (e.t === TY.COIN) collectCoin(e); else addPower(e.kind);
      }
      continue;
    }
    if (e.hit) continue;
    var d = DIM[e.t];
    if (e.t === TY.RAMP) {
      if (!e.passed && e.z - e.len / 2 <= ZP && Math.abs(e.x - P.x) < 0.6) {
        e.passed = true;
        if (P.rocket <= 0 && P.y < 0.6) { P.vy = RV; P.y = 0.05; P.grounded = false; P.fast = false; P.slideT = 0; P.sqY = 1.35; AU.jump(); kick = Math.max(kick, 0.6); flash = Math.max(flash, 0.25); popup('انطلاقة!', heroPos().x, heroPos().y - 120, '#fff', 26); }
      }
      continue;
    }
    var hl = e.len / 2 + 0.3, zlo = Math.min(e.z, e.pz), zhi = Math.max(e.z, e.pz);
    var lat = Math.abs(e.x - P.x);
    if (zhi >= ZP - hl && zlo <= ZP + hl) {
      if (lat < P.hw + e.hw) {
        var lo = d.lo, hi = d.hi, hitV = ptop > lo + 0.04 && P.y < hi - (e.t === TY.ROCK ? 0.14 : 0.06);
        if (hitV) { if (P.invuln > 0 && P.rocket <= 0) { /* grace */ } else { hitThing(e); if (state === 'dying') return; } }
      }
    }
    if (!e.passed && e.z < ZP - hl - 0.15) {
      e.passed = true; var ld = lat;
      if (state === 'run') {
        if (e.t === TY.ROCK && ld < 0.55 && P.y > 0.3) comboHit('قفزة رائعة!', false);
        else if (e.t === TY.BAR && ld < 0.55 && P.slideT > 0) comboHit('انزلاق ماهر!', false);
        else if ((e.t === TY.TREE || e.t === TY.ICE || e.t === TY.YETI || e.t === TY.BEAR) && ld < 1.0 && ld > 0.5 && P.rocket <= 0 && (ld < 0.9 || time - P.lastChange < 0.35)) comboHit('قريب جداً!', true);
        else if ((e.t === TY.TREE || e.t === TY.ICE) && P.lastFrom === e.lane && time - P.lastChange < 0.4 && ld > 0.6) comboHit('قريب جداً!', true);
      }
    }
  }
}
function collectCoin(e) {
  var v = P.dbl > 0 ? 2 : 1; run.coins += v; P.chain++; P.chainT = 0.5; AU.coin(P.chain - 1); hud.coinBump = 1; hud.dirty = true;
  var s = scl(Math.max(e.z, 1)), x = sxAt(e.x, e.z), y = syAt(e.z) - e.y * s; for (var i = 0; i < 5; i++) { var a = rnd() * TAU; emit(1, x, y, Math.cos(a) * 130, Math.sin(a) * 130 - 40, 0.45, 3 + rnd() * 3, '#ffe680', 3); }
  if (P.dbl > 0) popup('+2', x, y - 30, '#ffe680', 20);
}
function updateParticles(dt) {
  for (var i = 0; i < NPA; i++) {
    var p = pa[i]; if (!p.on) continue; p.l -= dt; if (p.l <= 0) { p.on = false; continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.k === 0) { p.vy += 380 * dt; p.vx *= 0.985; } else if (p.k === 2) { p.vy += 900 * dt; } else { p.vy += 120 * dt; }
  }
  for (i = 0; i < NPOP; i++) { var q = pop[i]; if (q.on) { q.l -= dt; q.y -= 46 * dt; if (q.l <= 0) q.on = false; } }
  var fw = cam.W, fh = cam.H, spd = 1 + speed * 0.05;
  for (i = 0; i < NFLK; i++) { var f = flk[i]; f.y += dt * (0.09 + 0.05 * f.z) * spd; f.x += Math.sin(time * 0.8 + f.p) * dt * 0.02 - dt * 0.004 * cam.curve; if (f.y > 1.02) { f.y = -0.02; f.x = rnd(); } if (f.x < -0.02) f.x = 1.02; else if (f.x > 1.02) f.x = -0.02; }
}
function updateScene(dt, ds) {
  for (var i = 0; i < NSC; i++) { var e = sc[i]; if (!e.on) continue; e.z -= ds; if (e.z < -4) e.on = false; }
  spawnScenery(ds);
  curveTimer -= dt; if (curveTimer <= 0) { curveTimer = 3.5 + rnd() * 4.5; var amp = 0.3 + 0.9 * Math.min(1, trav / 900); curveT = rnd() < 0.3 ? 0 : (rnd() * 2 - 1) * amp; }
  cam.curve += (curveT - cam.curve) * Math.min(1, dt * 0.7); cam.scroll += cam.curve * dt * 180 + 4 * dt;
  phase = trav / 560;
}
function updateCam(dt) {
  cam.camX += (P.x * 0.55 - cam.camX) * Math.min(1, dt * 6);
  var th2 = 2.4 + clamp(P.y, 0, 3) * 0.2 - boostAmt * 0.12; cam.camH += (th2 - cam.camH) * Math.min(1, dt * 7);
  kick = Math.max(0, kick - dt * 3.2); boostAmt += ((P.rocket > 0 ? 1 : 0) - boostAmt) * Math.min(1, dt * 4);
  var fv = 1 + 0.2 * boostAmt + 0.055 * kick + 0.04 * Math.min(1, speed / 34); cam.f = cam.baseF * (RM ? 1 + 0.06 * boostAmt : fv);
  shake = Math.max(0, shake - dt * 36); flash = Math.max(0, flash - dt * 2.2);
}
function emitSpray(dt, ds) {
  if (P.grounded && state === 'run' && P.rocket <= 0) {
    var h = heroPos(), n = (speed / 34 * 50 + 14) * dt; if (rnd() < n % 1) n++;
    for (var i = 0; i < n; i++) { var sd = rnd() < 0.5 ? -1 : 1; emit(0, h.x + sd * 36 * (h.s / 110), h.g - 3, sd * (40 + rnd() * 130), -(20 + rnd() * 110), 0.35 + rnd() * 0.4, 1.8 + rnd() * 3, '#fff'); }
  }
  if (P.rocket > 0) { var hh = heroPos(); for (var j = 0; j < 3; j++) emit(1, hh.x + (rnd() - 0.5) * 50, hh.y - 5, (rnd() - 0.5) * 70, 120 + rnd() * 200, 0.45, 3 + rnd() * 4, rnd() < 0.5 ? '#ffd27a' : '#ff9a4a', 0); }
}
function update(rdt) {
  if (tsHold > -1) { tsHold -= rdt; if (tsHold <= 0 && timeScale < 1) timeScale += (1 - timeScale) * Math.min(1, rdt * 9); if (tsHold < -0.8) tsHold = -1; }
  var dt = rdt * timeScale; time += dt;
  if (state === 'menu') {
    var tsp = 9; speed += (tsp - speed) * Math.min(1, dt * 2); var ds0 = speed * dt; trav += ds0 * 0.25;
    th.forEach(function (e) { if (e.on) { e.pz = e.z; e.z -= ds0; if (e.z < -3) e.on = false; } });
    front -= ds0; while (front < ZFAR + 6) spawnChunk(); updateScene(dt, ds0);
    if (((time * 0.4) | 0) % 3 !== (((time - dt) * 0.4) | 0) % 3) P.lane = ((rnd() * 3) | 0) - 1;
    updatePlayer(dt); P.rocket = 0; updateCam(dt); updateParticles(dt); emitSpray(dt, ds0); return;
  }
  if (state === 'run') {
    introT += dt; var target = speedBase(trav) * (P.rocket > 0 ? 1.5 : 1) * Math.min(1, 0.4 + introT * 0.45);
    speed += (target - speed) * Math.min(1, dt * (P.rocket > 0 ? 2 : 3));
    var ds = speed * dt; trav += ds; run.dist = trav; score = Math.floor(run.dist + run.bonus + run.coins * 10);
    run.bonus += ds * (mult() - 1) * 0.0; run.dist = trav;
    front -= ds; while (front < ZFAR + 6) spawnChunk();
    updatePlayer(dt); updateThings(dt, ds); if (state !== 'run') return; updateScene(dt, ds);
    AU.setIntensity(clamp(0.3 + trav / 1500, 0.3, 1));
  } else if (state === 'dying') {
    dieT += rdt; speed *= Math.exp(-dt * 5); var ds2 = speed * dt; trav += ds2;
    th.forEach(function (e) { if (e.on) { e.pz = e.z; e.z -= ds2; if (e.z < -3) e.on = false; } }); updateScene(dt, ds2);
    fall.vy += 1700 * dt; fall.x += fall.vx * dt; fall.y += fall.vy * dt; fall.rot += fall.vr * dt;
    if (fall.y > fall.gy) { fall.y = fall.gy; if (fall.bounces < 3) { fall.vy = -Math.abs(fall.vy) * 0.42; fall.vx *= 0.65; fall.vr *= 0.6; fall.bounces++; if (fall.bounces < 3) { for (var i = 0; i < 10; i++) emit(0, fall.x, fall.gy, (rnd() - 0.5) * 300, -(40 + rnd() * 160), 0.6, 3 + rnd() * 3, '#fff'); } } else { fall.vy = 0; fall.vx *= 0.9; fall.vr *= 0.9; } }
    updateSpring(dt); P.sqY += (0.9 - P.sqY) * 0.1; updateCam(dt);
    if (dieT > 1.15) gameOver();
  } else if (state === 'over') {
    speed *= Math.exp(-dt * 3); updateCam(dt);
  }
  updateParticles(dt); if (state === 'run') emitSpray(dt, 0); hudUpdate(dt);
}

/* ---------- render ---------- */
var dl = [];
function byZ(a, b) { return b.z - a.z; }
function heroState() {
  var h = heroPos(), sl = P.slideT > 0;
  var sy = P.sqY * (sl ? 0.66 : 1), sw = (1 + (1 - P.sqY) * 0.7) * (sl ? 1.16 : 1);
  var ob = P.blink > 0 ? Math.max(0.1, Math.abs(P.blink / 0.07 - 1)) : 1;
  return { x: h.x, y: h.y, k: h.s * 1.15 / 100, tilt: P.tilt + (sl ? 0 : 0), sw: sw, sh: sy, t: time, blink: ob, flap: P.flap, grounded: P.grounded && P.rocket <= 0, speedN: clamp(speed / 34, 0, 1), flame: P.rocket > 0 ? 1 : (state === 'run' ? 0.5 : 0.2), boost: boostAmt, sled: save.sled, hat: save.hat, crashed: false, focus: P.rocket > 0 || sl, mouth: P.rocket > 0 && time % 1 > 0.5, headDip: sl ? 12 : 0, g: h.g };
}
function drawEntity(e, isScen) {
  var z = e.z; if (z < 2.3) return; var s = cam.f / z, x = cam.W / 2 + (e.x - cam.camX + cam.curveW(z)) * s, y = cam.hor + cam.camH * s;
  if (x < -s * 3 || x > cam.W + s * 3) return;
  var a = z > ZFAR - 16 ? clamp((ZFAR - z) / 16, 0, 1) : z < 3.3 ? clamp(z - 2.3, 0, 1) : 1; if (a <= 0.01) return; ctx.globalAlpha = a;
  if (isScen) {
    if (e.t === 0) A.drawPine(ctx, x, y, s, false); else if (e.t === 1) A.drawPine(ctx, x, y, s, true);
    else if (e.t === 2) { ctx.save(); A.drawRock(ctx, x, y, s * 1.5); ctx.restore(); }
    else if (e.t === 3) drawSnowman(x, y, s); else drawMound(x, y, s);
    ctx.globalAlpha = 1; return;
  }
  switch (e.t) {
    case TY.TREE: A.drawPine(ctx, x, y, s * 1.12, true); break;
    case TY.ROCK: A.drawRock(ctx, x, y, s * 1.12); break;
    case TY.ICE: A.drawIce(ctx, x, y, s, time); break;
    case TY.BAR: A.drawBarrier(ctx, x, y, s); break;
    case TY.RAMP: { var zn = Math.max(0.9, z - 1.5), zf = z + 1.5, sn = cam.f / zn, sf = cam.f / zf; A.drawRamp(ctx, cam.W / 2 + (e.x - cam.camX + cam.curveW(zn)) * sn, cam.hor + cam.camH * sn, sn, cam.W / 2 + (e.x - cam.camX + cam.curveW(zf)) * sf, cam.hor + cam.camH * sf, sf); break; }
    case TY.YETI: A.drawBeast(ctx, x, y, s * 1.1, 'yeti', time + e.a, e.dir); break;
    case TY.BEAR: A.drawBeast(ctx, x, y, s * 1.15, 'bear', time + e.a, e.dir); break;
    case TY.COIN: { var cy = y - e.y * s; A.drawCoin(ctx, x, cy, 0.3 * s, time * 6 + e.a); break; }
    case TY.ORB: { var oy = y - (e.y + Math.sin(time * 3 + e.a) * 0.1) * s; A.drawOrb(ctx, x, oy, 0.46 * s, e.kind, time); break; }
  }
  ctx.globalAlpha = 1;
}
function drawSnowman(x, y, s) {
  A.ell(ctx, x + 0.2 * s, y, 0.5 * s, 0.11 * s, 'rgba(40,70,130,.22)');
  A.ell(ctx, x, y - 0.3 * s, 0.38 * s, 0.32 * s, '#f4faff'); A.ell(ctx, x, y - 0.78 * s, 0.28 * s, 0.25 * s, '#fff'); A.ell(ctx, x, y - 1.17 * s, 0.2 * s, 0.19 * s, '#fff');
  A.ell(ctx, x + 0.12 * s, y - 0.3 * s, 0.2 * s, 0.3 * s, 'rgba(120,160,210,.18)');
  ctx.fillStyle = '#222'; ctx.fillRect(x - 0.07 * s, y - 1.2 * s, 0.035 * s, 0.035 * s); ctx.fillRect(x + 0.04 * s, y - 1.2 * s, 0.035 * s, 0.035 * s);
  ctx.fillStyle = '#ff8a2b'; ctx.beginPath(); ctx.moveTo(x, y - 1.14 * s); ctx.lineTo(x + 0.2 * s, y - 1.1 * s); ctx.lineTo(x, y - 1.08 * s); ctx.fill();
  ctx.fillStyle = '#e53935'; ctx.fillRect(x - 0.2 * s, y - 1.0 * s, 0.4 * s, 0.07 * s); ctx.fillStyle = '#222'; ctx.fillRect(x - 0.15 * s, y - 1.42 * s, 0.3 * s, 0.1 * s); ctx.fillRect(x - 0.09 * s, y - 1.6 * s, 0.18 * s, 0.2 * s);
}
function drawMound(x, y, s) { A.ell(ctx, x, y, 0.9 * s, 0.2 * s, 'rgba(40,70,130,.12)'); ctx.fillStyle = '#fbfdff'; ctx.beginPath(); ctx.ellipse(x, y, 0.85 * s, 0.35 * s, 0, PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(120,160,210,.2)'; ctx.beginPath(); ctx.ellipse(x + 0.2 * s, y, 0.6 * s, 0.3 * s, 0, PI * 1.1, 0); ctx.fill(); }
function drawStarShape(x, y, r, rot) {
  ctx.moveTo(x + Math.cos(rot) * r, y + Math.sin(rot) * r);
  for (var i = 1; i < 8; i++) { var rr2 = i % 2 ? r * 0.38 : r, a = rot + i * PI / 4; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  ctx.closePath();
}
function drawParticlesPass(glow) {
  var i, p;
  if (!glow) {
    ctx.fillStyle = '#fff'; ctx.beginPath();
    for (i = 0; i < NPA; i++) { p = pa[i]; if (p.on && p.k === 0) { var r = p.s * clamp(p.l / p.ml * 1.4, 0, 1); ctx.moveTo(p.x + r, p.y); ctx.arc(p.x, p.y, r, 0, TAU); } }
    ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
    for (i = 0; i < NPA; i++) {
      p = pa[i]; if (!p.on || p.k !== 2) continue;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.globalAlpha = clamp(p.l / p.ml * 2, 0, 1);
      ctx.beginPath(); ctx.moveTo(-p.s, p.s * 0.6); ctx.lineTo(p.s * 0.2, -p.s); ctx.lineTo(p.s, p.s * 0.5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < NPA; i++) {
      p = pa[i]; if (!p.on || p.k !== 1) continue; var a2 = clamp(p.l / p.ml * 1.6, 0, 1); ctx.globalAlpha = a2; ctx.fillStyle = p.c; ctx.beginPath(); drawStarShape(p.x, p.y, p.s * (0.5 + a2 * 0.5), p.r); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
}
function drawFlakes() {
  var W = cam.W, H = cam.H; ctx.fillStyle = T.night > 0.5 ? '#dfe9ff' : '#fff'; ctx.globalAlpha = T.night > 0.5 ? 0.85 : 0.9;
  ctx.beginPath(); for (var i = 0; i < NFLK; i++) { var f = flk[i], r = f.z * (H / 560); ctx.moveTo(f.x * W + r, f.y * H); ctx.arc(f.x * W, f.y * H, r, 0, TAU); }
  ctx.fill(); ctx.globalAlpha = 1;
}
function render() {
  var W = cam.W, H = cam.H, sx = 0, sy = 0;
  if (shake > 0.2 && !RM) { sx = (rnd() - 0.5) * shake; sy = (rnd() - 0.5) * shake; }
  ctx.save(); ctx.translate(sx, sy);
  A.theme(phase); A.drawSky(ctx, cam, T, time); A.drawMountains(ctx, cam, T); A.drawGround(ctx, cam, T, trav);
  dl.length = 0;
  var i, e;
  for (i = 0; i < NSC; i++) { e = sc[i]; if (e.on) { e._s = true; dl.push(e); } }
  for (i = 0; i < NTH; i++) { e = th[i]; if (e.on) { e._s = false; dl.push(e); } }
  dl.sort(byZ);
  var n = dl.length, k = 0;
  for (; k < n && dl[k].z > ZP; k++) drawEntity(dl[k], dl[k]._s);
  if (T.night > 0.03 || T.tint !== 'rgb(255,255,255)') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = T.tint; ctx.fillRect(-10, -10, W + 20, H + 20); ctx.globalCompositeOperation = 'source-over';
  }
  // coin & orb halos (glow)
  ctx.globalCompositeOperation = 'lighter';
  for (i = 0; i < k; i++) {
    e = dl[i]; if (e._s || (e.t !== TY.COIN && e.t !== TY.ORB) || e.z < 1) continue;
    var s = cam.f / e.z, x = cam.W / 2 + (e.x - cam.camX + cam.curveW(e.z)) * s, y = cam.hor + cam.camH * s - e.y * s, al = e.z > ZFAR - 16 ? clamp((ZFAR - e.z) / 16, 0, 1) : 1;
    ctx.globalAlpha = al * (T.night > 0.3 ? 0.9 : 0.5); A.drawHalo(ctx, e.t === TY.COIN ? 'gold' : 'blue', x, y, s * (e.t === TY.COIN ? 0.62 : 1.0), 1);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // hero
  var hs, hp = heroPos();
  if (state === 'dying' || state === 'over') {
    hs = heroState(); hs.crashed = true; hs.x = fall.x; hs.y = fall.y; hs.tilt = fall.rot; hs.sw = 1.05; hs.sh = 1; hs.flame = 0; hs.boost = 0; hs.grounded = false;
    A.ell(ctx, fall.x, fall.gy + 2, 52 * hs.k * 1.1, 11 * hs.k * 1.1, 'rgba(30,60,120,.22)');
  } else {
    hs = heroState(); var sh = clamp(1 - P.y * 0.2, 0.45, 1); A.ell(ctx, hp.x, hp.g + 2, 50 * hs.k * sh * 1.1, 11 * hs.k * sh * 1.1, 'rgba(30,60,120,' + (0.28 * sh) + ')');
  }
  var blinkInv = P.invuln > 0 && !P.shield && P.rocket <= 0 && state === 'run' && ((time * 14) | 0) % 2 === 0;
  if (!blinkInv) A.hero(ctx, hs);
  if (P.shield && state === 'run') A.bubble(ctx, hs.x, hs.y, hs.k * 1.1, 0.8 + Math.sin(time * 6) * 0.15, time);
  for (; k < n; k++) drawEntity(dl[k], dl[k]._s);
  // dizzy stars
  if (state === 'dying' || state === 'over') { for (i = 0; i < 3; i++) { var aa = time * 5 + i * TAU / 3; ctx.fillStyle = '#ffe066'; ctx.beginPath(); drawStarShape(fall.x + Math.cos(aa) * 36 * hs.k * 1.2, fall.y - 108 * hs.k + Math.sin(aa) * 8, 7 * hs.k * 1.1, aa); ctx.fill(); } }
  drawParticlesPass(false); drawParticlesPass(true); drawFlakes();
  if (boostAmt > 0.05 && !RM) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * boostAmt) + ')'; ctx.lineWidth = 2; ctx.beginPath();
    for (i = 0; i < 16; i++) { var ang = (i / 16) * TAU + time * 0.3, r0 = Math.min(W, H) * (0.4 + ((i * 37) % 10) / 40 + ((time * 2 + i * 0.37) % 1) * 0.1), r1 = r0 + 70 + boostAmt * 80; ctx.moveTo(W / 2 + Math.cos(ang) * r0, H * 0.5 + Math.sin(ang) * r0 * 1.3); ctx.lineTo(W / 2 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1 * 1.3); }
    ctx.stroke();
  }
  ctx.drawImage(vigCv, -4, -4, W + 8, H + 8);
  if (flash > 0.01 && !RM) { var fg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75); fg.addColorStop(0, 'rgba(255,255,255,0)'); fg.addColorStop(1, 'rgba(255,240,180,' + clamp(flash, 0, 0.7) + ')'); ctx.fillStyle = fg; ctx.fillRect(-6, -6, W + 12, H + 12); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (i = 0; i < NPOP; i++) {
    var q = pop[i]; if (!q.on) continue; var sc2 = 1 + Math.max(0, q.l - 0.85) * 3; ctx.globalAlpha = clamp(q.l * 2.5, 0, 1);
    ctx.font = '800 ' + Math.round(q.s * sc2 * (W < 420 ? 1 : 1.2)) + 'px Cairo,Tahoma,Arial,sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,40,100,.75)'; ctx.strokeText(q.txt, q.x, q.y); ctx.fillStyle = q.c; ctx.fillText(q.txt, q.x, q.y);
  }
  ctx.globalAlpha = 1; ctx.restore();
}

/* ---------- HUD & UI ---------- */
var hud = { dirty: true, coinBump: 0, lastScore: -1, lastCoins: -1, lastCombo: -1, lastPw: '' };
var elScore = $('srScore'), elCoin = $('srCoinN'), elCombo = $('srCombo'), elPw = $('srPw'), elCoinBox = $('srCoinBox');
function hudUpdate(dt) {
  if (state !== 'run') return;
  if (score !== hud.lastScore) { hud.lastScore = score; elScore.textContent = fmt(score); }
  var cc = save.coins + run.coins; if (cc !== hud.lastCoins) { hud.lastCoins = cc; elCoin.textContent = fmt(run.coins); }
  if (hud.coinBump > 0) { hud.coinBump = Math.max(0, hud.coinBump - dt * 6); elCoinBox.style.transform = 'scale(' + (1 + hud.coinBump * 0.18) + ')'; }
  var cm = P.combo >= 2 ? mult() * 1000 + P.combo : 0; if (cm !== hud.lastCombo) { hud.lastCombo = cm; elCombo.textContent = P.combo >= 2 ? 'كومبو ×' + P.combo : ''; elCombo.classList.toggle('on', P.combo >= 2); }
  var pw = ''; if (P.shield) pw += 's'; if (P.magnet > 0) pw += 'm' + Math.ceil(P.magnet); if (P.dbl > 0) pw += 'd' + Math.ceil(P.dbl); if (P.rocket > 0) pw += 'r' + Math.ceil(P.rocket * 2);
  if (pw !== hud.lastPw) {
    hud.lastPw = pw; var h = '';
    if (P.rocket > 0) h += '<span class="sr-chip r">🚀</span>'; if (P.shield) h += '<span class="sr-chip s">🛡️</span>';
    if (P.magnet > 0) h += '<span class="sr-chip m">🧲 <i>' + Math.ceil(P.magnet) + '</i></span>'; if (P.dbl > 0) h += '<span class="sr-chip d">×2 <i>' + Math.ceil(P.dbl) + '</i></span>';
    elPw.innerHTML = h;
  }
}
var uiEls = { menu: $('srMenu'), pause: $('srPausePanel'), over: $('srOver'), shop: $('srShop') }, hudEl = $('srHud'), curUI = '';
function setUI(name) {
  curUI = name;
  uiEls.menu.classList.toggle('on', name === 'menu'); uiEls.pause.classList.toggle('on', name === 'pause'); uiEls.over.classList.toggle('on', name === 'over');
  if (name !== 'shop') uiEls.shop.classList.remove('on'); else uiEls.shop.classList.add('on');
  hudEl.classList.toggle('on', name === 'run' || name === 'pause');
  stage.setAttribute('data-ui', name);
  if (name === 'run') { hud.lastScore = hud.lastCoins = hud.lastCombo = -1; hud.lastPw = '#'; elScore.textContent = '0'; elCoin.textContent = '0'; elCombo.textContent = ''; elCombo.classList.remove('on'); elPw.innerHTML = ''; }
}
function updateMenuStats() { $('srBest').textContent = fmt(save.best); $('srTotal').textContent = fmt(save.coins); }
var toastT = 0;
function toast(msg) { var t = $('srToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 1800); }

/* ---------- shop ---------- */
var shopTab = 'sled', shopFrom = 'menu';
function shopPreview(cvs, kind, idx) {
  var c = cvs.getContext('2d'), w = cvs.width, h = cvs.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  var k = w / 150; c.setTransform(1, 0, 0, 1, 0, 0);
  A.hero(c, { x: w / 2, y: h - 14, k: k * 0.96, tilt: 0, sw: 1, sh: 1, t: 0.4, blink: 1, flap: 0.1, grounded: false, speedN: 0.2, flame: 0.3, boost: 0, sled: kind === 'sled' ? idx : save.sled, hat: kind === 'hat' ? idx : save.hat, crashed: false });
}
function renderShop() {
  $('srShopCoins').textContent = fmt(save.coins);
  document.querySelectorAll('.sr-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === shopTab); });
  var list = shopTab === 'sled' ? A.SLEDS : A.HATS, host = $('srShopGrid'); host.innerHTML = '';
  list.forEach(function (it, idx) {
    var key = (shopTab === 'sled' ? 's' : 'h') + idx, owned = !!save.owned[key], eq = (shopTab === 'sled' ? save.sled : save.hat) === idx;
    var d = document.createElement('div'); d.className = 'sr-item' + (eq ? ' eq' : '');
    var cvs = document.createElement('canvas'); cvs.width = 150; cvs.height = 150; d.appendChild(cvs);
    var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = it.name; d.appendChild(nm);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sr-btn sm' + (owned ? (eq ? ' ghost' : '') : (save.coins >= it.cost ? ' gold' : ' dis'));
    if (eq || owned) b.textContent = eq ? 'مُفعَّل ✓' : 'استخدم'; else b.innerHTML = '<i class="sr-cd"></i>' + fmt(it.cost);
    b.addEventListener('click', function () {
      if (eq) return;
      if (!owned) { if (save.coins < it.cost) { toast('تحتاج إلى ' + fmt(it.cost - save.coins) + ' عملة أخرى'); AU.tick(false); return; } save.coins -= it.cost; save.owned[key] = 1; AU.buy(); }
      else AU.ui();
      if (shopTab === 'sled') save.sled = idx; else save.hat = idx; persist(); updateMenuStats(); renderShop();
    });
    d.appendChild(b); host.appendChild(d); shopPreview(cvs, shopTab, idx);
  });
}
function openShop(from) { shopFrom = from; AU.ensure(); AU.ui(); renderShop(); setUI('shop'); }
function closeShop() { AU.ui(); setUI(shopFrom === 'over' ? 'over' : 'menu'); updateMenuStats(); }

/* ---------- share ---------- */
function shareScore() {
  var url = 'https://adawati.space/jo/games/snow-rush/', txt = '🐧 في لعبة «انزلاق الثلج» وصلت إلى ' + fmt(lastShare) + ' نقطة! هل تستطيع تجاوزي؟';
  if (navigator.share) { navigator.share({ title: 'انزلاق الثلج', text: txt, url: url }).catch(function () {}); return; }
  var full = txt + ' ' + url;
  function fb() { var ta = document.createElement('textarea'); ta.value = full; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('تم نسخ النتيجة ✓'); } catch (e) { toast('تعذّر النسخ'); } document.body.removeChild(ta); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(function () { toast('تم نسخ النتيجة ✓'); }, fb); else fb();
}

/* ---------- input ---------- */
var ptr = null;
cv.addEventListener('pointerdown', function (e) {
  AU.ensure(); if (state !== 'run') return; e.preventDefault();
  ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), fired: false, moved: 0 };
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
});
cv.addEventListener('pointermove', function (e) {
  if (!ptr || e.pointerId !== ptr.id) return;
  var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y, ax = Math.abs(dx), ay = Math.abs(dy); ptr.moved = Math.max(ptr.moved, ax, ay);
  if (ax > 26 || ay > 26) {
    if (ax > ay) moveLane(dx > 0 ? 1 : -1); else if (dy < 0) jump(); else slide();
    ptr.fired = true; ptr.x = e.clientX; ptr.y = e.clientY;
  }
});
function endPtr(e) {
  if (!ptr || e.pointerId !== ptr.id) return;
  if (!ptr.fired && ptr.moved < 14 && performance.now() - ptr.t < 320) jump(); ptr = null;
}
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', function () { ptr = null; });
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
document.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, used = true;
  if ((e.target && e.target.tagName === 'INPUT') || $('srBoard').classList.contains('on')) return;
  AU.ensure();
  if (curUI === 'shop') { if (k === 'Escape') closeShop(); return; }
  if (state === 'run' && !paused) {
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') moveLane(-1); else if (k === 'ArrowRight' || k === 'd' || k === 'D') moveLane(1);
    else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') jump(); else if (k === 'ArrowDown' || k === 's' || k === 'S') slide();
    else if (k === 'p' || k === 'P' || k === 'Escape') pause(true); else used = false;
  } else if (state === 'run' && paused) { if (k === 'p' || k === 'P' || k === 'Escape' || k === 'Enter' || k === ' ') pause(false); else used = false; }
  else if (state === 'menu') { if (k === 'Enter' || k === ' ') startRun(); else used = false; }
  else if (state === 'over') { if (k === 'Enter' || k === ' ') startRun(); else if (k === 'Escape') toMenu(); else used = false; }
  else used = false;
  if (k === 'm' || k === 'M') { toggleMute(); used = true; }
  if (used && (k === ' ' || k.indexOf('Arrow') === 0)) e.preventDefault();
});
function toggleMute() { AU.setMute(!AU.isMuted()); syncMute(); }
var ICON_ON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>', ICON_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
function syncMute() { var m = AU.isMuted(); document.querySelectorAll('.sr-mute').forEach(function (b) { b.innerHTML = m ? ICON_OFF : ICON_ON; b.setAttribute('aria-label', m ? 'تشغيل الصوت' : 'كتم الصوت'); }); }
function bind(id, fn) { var el = $(id); if (el) el.addEventListener('click', function (e) { e.stopPropagation(); AU.ensure(); fn(e); }); }
bind('srPlay', startRun); bind('srAgain', startRun); bind('srShopBtn', function () { openShop('menu'); }); bind('srShopBtn2', function () { openShop('over'); }); bind('srShopClose', closeShop);
bind('srPauseBtn', function () { pause(true); }); bind('srResume', function () { pause(false); }); bind('srRestart', startRun);
bind('srHome', function () { AU.ui(); AU.stopMusic(); toMenu(); AU.startMusic(); }); bind('srHome2', function () { AU.ui(); toMenu(); }); bind('srShare', shareScore);
document.querySelectorAll('.sr-mute').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); AU.ensure(); toggleMute(); AU.ui(); }); });
document.querySelectorAll('.sr-tab').forEach(function (b) { b.addEventListener('click', function () { shopTab = b.getAttribute('data-tab'); AU.ui(); renderShop(); }); });
document.addEventListener('visibilitychange', function () { if (document.hidden && state === 'run' && !paused) pause(true); });
window.addEventListener('blur', function () { if (state === 'run' && !paused) pause(true); });

/* full-screen toggle (same pattern as other games) */
function setFull(on) {
  document.body.classList.toggle('sr-full', on);
  if (state === 'run' && !paused) pause(true);
  setTimeout(resize, 30); if (!on) window.scrollTo(0, 0);
}
$('srFs').addEventListener('click', function (e) { e.stopPropagation(); setFull(false); });
$('srFsOpen').addEventListener('click', function (e) { e.stopPropagation(); setFull(true); });
window.addEventListener('resize', function () { resize(); });
if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(stage);

/* ---------- loop ---------- */
var last = performance.now(), fpsN = 0, fpsT = 0, fps = 60;
function frame(now) {
  requestAnimationFrame(frame);
  var rdt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; fpsN++; fpsT += rdt; if (fpsT > 1) { fps = fpsN / fpsT; fpsN = 0; fpsT = 0; }
  if (!paused && !(DEV && window.__freeze)) update(rdt);
  render();
}
syncMute(); resize(); toMenu(); updateMenuStats();
$('srMenuHint').textContent = COARSE ? 'اسحب يميناً ويساراً لتغيير المسار · اسحب للأعلى أو اضغط للقفز · اسحب للأسفل للانزلاق' : 'الأسهم أو A / D لتغيير المسار · ↑ أو المسافة للقفز · ↓ للانزلاق · P للإيقاف';
requestAnimationFrame(frame);
window.__sr = DEV ? { get state() { return state; }, get score() { return score; }, get fps() { return fps; }, P: P, th: th, run: run, cam: cam, save: save, set god(v) { window.__god = v; }, start: startRun, jump: jump, slide: slide, lane: moveLane, get trav() { return trav; }, set trav(v) { trav = v; }, get paused() { return paused; }, get speed() { return speed; } } : { get fps() { return fps; } };
})(window.SR = window.SR || {});
