(function (SR) {
'use strict';
var A = SR.art, AU = SR.audio, T = A.T;
function $(id) { return document.getElementById(id); }
var stage = $('srStage'), cv = $('srCanvas');
var GLQ = /[?&]gl=force/.test(location.search), GLON = false, glReady = false;
try { GLON = !!(SR.glWant && SR.gl && SR.glm && window.THREE && SR.gl.probe()); } catch (e) { GLON = false; }
var ctx = cv.getContext('2d', { alpha: GLON });
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var CALM = true; try { CALM = localStorage.getItem('sr_calm') !== '0'; } catch (e) {}
function SK(v) { return v * (CALM ? 1 : 2.2); }
function buzz(p) { try { if (!RM && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
var DEV = /[?&]dev=1/.test(location.search);
var COARSE = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
var PI = Math.PI, TAU = PI * 2, rnd = Math.random;
var grnd = rnd, raceSeed = 0, raceChunk = 0;
function mkRnd(a) { a = a >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }

/* ---------- storage ---------- */
function ld(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
function sv(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
var MS = SR.MS || [], MSN = MS.length;
var save = { best: +ld('sr_best', 0) || 0, coins: +ld('sr_coins', 0) || 0, sled: +ld('sr_sled', 0) || 0, hat: +ld('sr_hat', 0) || 0, out: +ld('sr_out', 0) || 0, pen: +ld('sr_pen', 0) || 0, trl: +ld('sr_trl', 0) || 0, ms: Math.max(0, Math.min(MSN, +ld('sr_ms', 0) || 0)),
  shields: Math.max(0, Math.min(5, +ld('sr_shields', 0) || 0)), lives: Math.max(0, Math.min(99, +ld('sr_lives', 0) || 0)), xs: Math.max(0, Math.min(99, +ld('sr_xs', 0) || 0)), cubT: Math.max(0, +ld('sr_cubT', 0) || 0), upg: { m: 0, d: 0, r: 0, p: 0, b: 0, s: 0 }, owned: { s0: 1, h0: 1, o0: 1, p0: 1, t0: 1 } };
try { var o = JSON.parse(ld('sr_owned', '{}')); if (o && typeof o === 'object') for (var ok in o) save.owned[ok] = 1; } catch (e) {}
try { var uj = JSON.parse(ld('sr_upg', '{}')); if (uj && typeof uj === 'object') ['m', 'd', 'r', 'p', 'b', 's'].forEach(function (k) { save.upg[k] = Math.max(0, Math.min(5, uj[k] | 0)); }); } catch (e) {}
save.trad = 0; save.tradOwn = {};
try { var tj = JSON.parse(ld('sr_tradown', '{}')); if (tj && typeof tj === 'object' && SR.trad) SR.trad.list.forEach(function (it, i) { if (i > 0 && tj[it.id]) save.tradOwn[it.id] = 1; }); var te = +ld('sr_trad', 0) || 0, tid = ld('sr_tradid', ''); if (SR.trad) { var tix = -1; if (tid) tix = SR.trad.list.findIndex(function (it) { return it.id === tid; }); else if (te > 0) { var olp = SR.trad.list.filter(function (it) { return !/^(mr|so|dj|km)+?$/.test(it.id); })[te]; if (olp) tix = SR.trad.list.indexOf(olp); } if (tix > 0) te = tix; } if (SR.trad && SR.trad.list[te] && te > 0 && (save.tradOwn[SR.trad.list[te].id] || (SR.comm && SR.comm.has(SR.trad.list[te].id)))) save.trad = te; } catch (e) {}
save.usdOwn = {}; save.usdEq = {};
try { var uo = JSON.parse(ld('sr_usdown', '{}')), ue = JSON.parse(ld('sr_usdeq', '{}')); if (uo && typeof uo === 'object') for (var uk in uo) if (/^[shopt]d{1,2}$/.test(uk)) save.usdOwn[uk] = 1; if (ue && typeof ue === 'object') ['sled', 'hat', 'out', 'pen', 'trl'].forEach(function (k) { var v = ue[k] | 0; if (v > 0 && save.usdOwn[{ sled: 's', hat: 'h', out: 'o', pen: 'p', trl: 't' }[k] + v]) { save.usdEq[k] = v; save[k] = v; } }); } catch (e) {}
save.cities = {};
try { var cj = JSON.parse(ld('sr_cities', '{}')); if (cj && typeof cj === 'object') for (var ck in cj) if (/^[A-Z]{2}:[a-z0-9]{2,20}$/.test(ck)) save.cities[ck] = 1; } catch (e) {}
var daily = { last: '', streak: 0, max: '' };
try { var dj = JSON.parse(ld('sr_daily', '{}')), DRE = /^\d{4}-\d{2}-\d{2}$/; if (dj && typeof dj === 'object') { if (DRE.test(dj.last)) daily.last = dj.last; if (DRE.test(dj.max)) daily.max = dj.max; daily.streak = Math.max(0, Math.min(7, dj.streak | 0)); } } catch (e) {}
function persist() { sv('sr_best', save.best); sv('sr_coins', save.coins); sv('sr_sled', save.sled); sv('sr_hat', save.hat); sv('sr_out', save.out); sv('sr_pen', save.pen); sv('sr_trl', save.trl); sv('sr_ms', save.ms); sv('sr_shields', save.shields); sv('sr_xs', save.xs); sv('sr_lives', save.lives); sv('sr_cubT', Math.floor(save.cubT)); sv('sr_upg', JSON.stringify(save.upg)); sv('sr_owned', JSON.stringify(save.owned)); sv('sr_trad', save.trad); sv('sr_tradid', save.trad && SR.trad && SR.trad.list[save.trad] ? SR.trad.list[save.trad].id : ''); sv('sr_tradown', JSON.stringify(save.tradOwn)); sv('sr_usdown', JSON.stringify(save.usdOwn)); sv('sr_usdeq', JSON.stringify(save.usdEq)); sv('sr_cities', JSON.stringify(save.cities)); }

/* ---------- constants ---------- */
var ZP = 3.8, ZFAR = 76, LW = 1.05, RW = 1.62, G = 46, JV = 12.6, RV = 14, RG = 21;
var TY = { TREE: 1, ROCK: 2, ICE: 3, BAR: 4, RAMP: 5, YETI: 6, BEAR: 7, COIN: 8, ORB: 9, BALL: 10, DINO: 11, SX: 12 };
var DIM = {};
DIM[TY.TREE] = { len: 0.9, hw: 0.4, lo: 0, hi: 2.4 }; DIM[TY.ROCK] = { len: 1.0, hw: 0.44, lo: 0, hi: 0.66 };
DIM[TY.ICE] = { len: 1.0, hw: 0.5, lo: 0, hi: 2.2 }; DIM[TY.BAR] = { len: 0.6, hw: 0.5, lo: 0.58, hi: 1.8 };
DIM[TY.RAMP] = { len: 3.0, hw: 0.5, lo: 0, hi: 0 }; DIM[TY.YETI] = { len: 1.0, hw: 0.42, lo: 0, hi: 1.9 };
DIM[TY.SX] = { len: 1, hw: 0.4, lo: 0, hi: 1 }; DIM[TY.BEAR] = { len: 1.1, hw: 0.5, lo: 0, hi: 1.6 }; DIM[TY.BALL] = { len: 1.2, hw: 0.56, lo: 0, hi: 1.25 }; DIM[TY.DINO] = { len: 2.2, hw: 0.95, lo: 0, hi: 4 };
function ballV() { return 8 + 0.5 * Math.min(tier, TIERMAX) + 1.2 * ST; }

var cam = {
  W: 0, H: 0, hor: 0, f: 0, camH: 2.4, camX: 0, curve: 0, LW: LW, RW: RW, scroll: 0, unit: 0, fov: 1,
  curveW: function (z) { var d = (z - ZP) / 30; return cam.curve * d * d; }
};
var dpr = 1, vigCv = null, glRetry = false;
function glFail(why) {
  if (!GLON) return; GLON = false;
  try { if (SR.gl.canvas) SR.gl.canvas.style.display = 'none'; SR.gl.dispose(); } catch (e) {}
  if (why === 'slow') { try { localStorage.setItem('sr_gl', '0:' + Date.now()); } catch (e) {} } else glRetry = true;
  if (DEV) console.warn('GL fallback: ' + why);
}
function glSetup(W, H) {
  var gd = Math.min(dpr, 2);
  if (!glReady) {
    glReady = true;
    try {
      SR.gl.q = SR.fx ? SR.fx.q : 2; SR.gl.onFail = glFail; SR.gl.init(stage, cv, gd);
      if (SR.fx) { var oc = SR.fx.onChange; SR.fx.onChange = function (q) { SR.gl.setQuality(q); if (oc) oc(q); }; }
    } catch (e) { if (DEV) console.warn(e); glFail('init'); return; }
  }
  SR.gl.resize(W, H, gd);
}
function resize() {
  var r = stage.getBoundingClientRect(), W = Math.max(240, r.width | 0), H = Math.max(320, r.height | 0);
  dpr = Math.min(window.devicePixelRatio || 1, SR.fx ? SR.fx.dprCap : 2.5);
  while (W * H * dpr * dpr > 2.4e6 && dpr > 1) dpr = Math.max(1, dpr - 0.25);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cam.W = W; cam.H = H; cam.hor = H * 0.36; cam.unit = Math.min(W, H * 0.7); cam.baseF = cam.unit * 1.12; cam.f = cam.baseF;
  if (GLON) glSetup(W, H);
  vigCv = document.createElement('canvas'); vigCv.width = 128; vigCv.height = 128;
  var vc = vigCv.getContext('2d'), g = vc.createRadialGradient(64, 64, 34, 64, 64, 92);
  g.addColorStop(0, 'rgba(10,20,60,0)'); g.addColorStop(1, 'rgba(10,20,60,.34)'); vc.fillStyle = g; vc.fillRect(0, 0, 128, 128);
}

/* ---------- game state ---------- */
var state = 'menu', paused = false, time = 0, trav = 0, speed = 8, score = 0, front = 0, nextPower = 220, boostAmt = 0, kick = 0, shake = 0, flash = 0, timeScale = 1, tsHold = 0;
var SUM = false, SUMREQ = false, SL = 0, SUMST = -1, runN = 0, deathCause = '', TYN = ['', 'tree', 'rock', 'ice', 'bar', 'ramp', 'yeti', 'bear', 'coin', 'orb', 'ball', 'dino'], tOff = 0, NEWB = false, bestPop = false, runBest = 0, phase = 0, curveT = 0, curveTimer = 3, introT = 0, dieT = 0, genMode = 'coins', lastTpl = -1, lastScore = 0;
var run = { coins: 0, near: 0, bestCombo: 0, dist: 0, bonus: 0, pw: 0, sd: 0 };
var BOOST_BTN = 7, BOOST_DUR = 120, BOOST_EASE = 14, BOOST_MUL = 2, boost = { btn: 0, on: false, t: 0, mul: 1, top: 2 };
function boostUI() {
  var b = $('srBoostBtn'), b2 = $('srBoostBtn15'), t = $('srBoostTimer'); if (!b || !t) return;
  b.hidden = !(state === 'run' && boost.btn > 0 && !boost.on); if (b2) b2.hidden = b.hidden; t.hidden = !(boost.on && boost.t < BOOST_DUR);
  if (!t.hidden) { var r = Math.ceil(BOOST_DUR - boost.t); $('srBoostT').textContent = ((r / 60) | 0) + ':' + (r % 60 < 10 ? '0' : '') + (r % 60); }
}
function boostStep(dt) {
  if (boost.btn > 0) { boost.btn -= dt; if (boost.btn <= 0) { boost.btn = 0; boostUI(); } }
  if (boost.on) {
    boost.t += dt; var e = (boost.t - BOOST_DUR) / BOOST_EASE;
    boost.mul = e <= 0 ? boost.top : e >= 1 ? 1 : 1 + (boost.top - 1) * (1 - e * e * (3 - 2 * e));
    if (boost.t >= BOOST_DUR + BOOST_EASE) { boost.on = false; boost.mul = 1; }
    boostUI();
  }
}
function boostGo(m) { if (boost.on || boost.btn <= 0 || state !== 'run') return; boost.top = m === 1.5 ? 1.5 : BOOST_MUL; boost.on = true; boost.t = 0; boost.mul = boost.top; boost.btn = 0; kick = 0.7; flash = 0.25; AU.ui(); popup(boost.top === 1.5 ? 'تسريع ×1.5' : 'تسريع ×2', cam.W / 2, cam.H * 0.4, '#ffd24a', 34); boostUI(); }
var ST = 0, runT = 0, tier = 0, spawnN = { haz: 0, mov: 0, coin: 0 }, simHits = 0, TIERMAX = 8;
var cub = { on: false, t: 0, x: 0, y: 0, side: 1, puff: 0 }, CUB_EVERY = 120, CUB_LIFE = 15;
var P = {
  lane: 0, x: 0, y: 0, vy: 0, grounded: true, slideT: 0, sqY: 1, sqV: 0, tilt: 0, blink: 0, bnext: 2, flap: 0, prevX: 0,
  jumpBuf: 0, slideBuf: 0, coyote: 0, fast: false, shield: false, magnet: 0, rocket: 0, dbl: 0, invuln: 0, combo: 0, comboT: 0, chain: 0, chainT: 0,
  lastFrom: 0, lastChange: -9, hw: 0.3, landCd: 0
};
var th = [], NTH = 150, sc = [], NSC = 320, pa = [], NPA = 420, pop = [], NPOP = 10, flk = [], NFLK = 80;
(function () {
  for (var i = 0; i < NTH; i++) th.push({ on: false, t: 0, x: 0, z: 0, pz: 0, y: 0, len: 1, hw: 0.4, lane: 0, a: 0, dir: 1, age: 0, passed: false, hit: false, kind: '' });
  for (i = 0; i < NSC; i++) sc.push({ on: false, t: 0, x: 0, z: 0, a: 0, k: 0, c: 0, w: 0, sh: 0 });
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
      e.a = rnd() * 6; e.dir = rnd() < 0.5 ? -1 : 1; e.age = 0; e.passed = false; e.hit = false; e._sh = 0; e.kind = ''; e.dl = d ? d.lo : 0; e.dh = d ? d.hi : 0; e.mx = 0; e.go = 0;
      if (type === TY.COIN) spawnN.coin++; else if ((type <= TY.BEAR && type !== TY.RAMP) || type === TY.BALL || type === TY.SX) { spawnN.haz++; if (type >= TY.YETI) spawnN.mov++; }
      return e;
    }
  }
  return null;
}
function addScen(type, x, z, k) { for (var i = 0; i < NSC; i++) if (!sc[i].on) { var e = sc[i]; e.on = true; e.t = type; e.x = x; e.z = z; e.a = rnd() * 6; e.k = k || 0; e.c = cityIdx; e.w = 0; e.sh = 0; return e; } return null; }
var CD = SR.cityData, TW = SR.glm && SR.glm.town, cityStart = 0, cityIdx = 0, lmCd = 200, lmI = 0, lmSide = 1, signSide = 1, bannerEl = null, bannerT = 0;
if (CD) { var cdv = CD.devIdx(); cityStart = cdv >= 0 ? cdv : CD.startIdx(); cityIdx = cityStart; }
function cityGeo() { return !!(!SUM && GLON && CD && TW && TW.style && TW.landmark); }
function cityAt(t) { return (cityStart + Math.floor(t / CD.SEC)) % CD.list.length; }
function blocked(side, z, half) {
  for (var i = 0; i < NSC; i++) { var e = sc[i]; if (e.on && (e.t === 13 || e.t === 14) && (e.x < 0 ? -1 : 1) === side && Math.abs(e.z - z) < e.w + half) return true; }
  return false;
}
function clearZone(side, z, half, depth) {
  for (var i = 0; i < NSC; i++) { var e = sc[i]; if (!e.on || e.t === 13 || e.t === 14 || e.t > 7 || (e.x < 0 ? -1 : 1) !== side) continue; if (Math.abs(e.z - z) < half + (e.t === 5 ? 3 : 1) && Math.abs(e.x) < RW + depth) e.on = false; }
}
function spawnLandmark(z0) {
  var c = CD.list[cityIdx], id = c.lm[lmI % c.lm.length], lm = TW.landmark(id); if (!lm) return false;
  var side = lmSide, half = lm.w * Math.cos(CD.TILT_L) + lm.d * Math.sin(CD.TILT_L), z = z0 + half;
  if (z0 > ZFAR) { var sg = segAt(z, 6); if (sg && sg.kind !== 'village') return false; }
  var e = addScen(14, side * (RW + 0.9 + lm.d * Math.cos(CD.TILT_L) + lm.w * Math.sin(CD.TILT_L)), z, lmI % c.lm.length); if (!e) return false;
  e.w = half; lmI++; lmSide = -side; clearZone(side, z, half + 1.5, RW + 0.9 + lm.d * 2 + 3); return true;
}
function spawnSign(ci, z, shown) {
  var side = signSide; signSide = -signSide; lmSide = -side;
  var e = addScen(13, side * (RW + CD.EDGE + 2.9), z, ci); if (!e) return; e.c = ci; e.w = 4; e.sh = shown ? 1 : 0; clearZone(side, z, 5, 9);
  lmCd = Math.min(lmCd, 24); lmI = 0;
  if (shown) cityBanner(ci);
}
function cityBanner(ci) {
  var c = CD.list[ci]; if (!c) return;
  if (!bannerEl) {
    var st = $('srToast').parentNode; bannerEl = document.createElement('div'); bannerEl.id = 'srCity'; bannerEl.setAttribute('role', 'status');
    bannerEl.style.cssText = 'position:absolute;left:12px;top:60%;transform:translate(0,-14px);max-width:62%;text-align:left;pointer-events:none;opacity:0;transition:opacity .35s,transform .35s;z-index:19;padding:10px 22px 12px;border-radius:18px;color:#fff;font-weight:800;text-shadow:0 2px 6px rgba(0,0,0,.45);box-shadow:0 6px 22px rgba(0,0,0,.28);';
    st.appendChild(bannerEl);
  }
  bannerEl.style.background = c.ac; bannerEl.style.border = '2px solid rgba(255,255,255,.85)';
  bannerEl.innerHTML = '<div style="font:700 13px/1.2 system-ui,sans-serif;opacity:.9;letter-spacing:.3px" dir="ltr">Welcome to</div><div style="font:800 26px/1.15 system-ui,sans-serif" dir="ltr"></div><div style="font:700 15px/1.4 system-ui,Tahoma,sans-serif;color:#ffe9a6;margin-top:2px" dir="rtl"></div>';
  bannerEl.children[1].textContent = c.en; bannerEl.children[2].textContent = 'مرحباً بكم في ' + c.ar;
  bannerEl.style.opacity = '1'; bannerEl.style.transform = 'translate(0,0)'; clearTimeout(bannerT);
  bannerT = setTimeout(function () { bannerEl.style.opacity = '0'; bannerEl.style.transform = 'translate(0,-14px)'; }, 3400);
}
function hideBanner() { clearTimeout(bannerT); if (bannerEl) { bannerEl.style.opacity = '0'; } }
function passCount() { var n = 0; for (var k in save.cities) n++; return n; }
function discover(ci) {
  if (!CD || state !== 'run' || raceSeed) return;
  var c = CD.list[ci]; if (!c) return; var key = c.cc + ':' + c.k; if (save.cities[key]) return;
  save.cities[key] = 1; var n = passCount(), r = 10, msg = '🛂 مدينة جديدة: ' + c.ar + ' · +10';
  if (n % 5 === 0) { r += 50; if (save.shields < SHIELD_MAX) save.shields++; msg = '🛂 ختم جديد ' + n + '/' + CD.list.length + ' · +60 وعملة ودرع'; }
  save.coins += r; persist(); setTimeout(function () { if (state === 'run') { AU.gift(); toast(msg); } }, 900);
}
function cityTick(ds) {
  if (!CD || SUM) return;
  if (state === 'run') {
    var ci = cityAt(runT);
    if (ci !== cityIdx) { cityIdx = ci; discover(ci); if (cityGeo()) spawnSign(ci, ZFAR + 4, false); else cityBanner(ci); }
    for (var i = 0; i < NSC; i++) { var e = sc[i]; if (e.on && e.t === 13 && !e.sh && e.z < 20) { e.sh = 1; cityBanner(e.c); } }
  }
  if (cityGeo() && state !== 'menu') { lmCd -= ds; if (lmCd <= 0) lmCd = spawnLandmark(ZFAR + 2) ? 170 + rnd() * 90 : 12; }
}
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
  [0.66, 1, ['Y..', '...', '..W', '...', '...']],
  [0.5, 2, ['.Y.', '...', 'TRT:.85', '...'], 1],
  [0.6, 2, ['TT.:.8', '.TT:.8', 'TT.:.8', '.TT:.8', 'TT.', '...'], 2],
  [0.7, 2, ['Y.W', '...', '...'], 2],
  [0.7, 2, ['I.I:.8', 'BBB:.8', 'R.R:.8', 'BBB', '...'], 3],
  [0.7, 2, ['T.T:.72', '.T.:.72', 'T.T:.72', '.T.:.72', '...'], 3],
  [0.7, 2, ['RRR:.7', 'BBB:.7', 'RRR:.7', '...'], 4],
  [0.75, 2, ['W..', '...', '.Y.', '...', '..W', '...'], 5],
  [0.42, 1.4, ['.O.', '...', '...', '...'], 1],
  [0.5, 1.4, ['O.T', '...', '.R.', '...'], 2],
  [0.62, 1.2, ['O..', '...', '..O', '...', 'BBB'], 3],
  [0.8, 2, ['TRT:.7', 'BBB:.7', 'TRT:.7', 'I.I', '...'], 6],
  [0.7, 2, ['Y..', '...', '..W', '...', 'Y..', '...'], 0, 0.3],
  [0.7, 2, ['O.T:.8', '...', '.O.', '...', 'T.O', '...'], 0, 0.3],
  [0.7, 2, ['RBR:.75', 'TRT:.75', 'BBB:.75', '...'], 0, 0.3],
  [0.8, 2, ['Y..', '.W.', '..Y', '...'], 0, 1],
  [0.8, 2, ['O.O', '...', 'TRT:.7', 'I.I', '...'], 0, 1],
  [0.8, 2, ['T.T:.7', '.TI:.7', 'RB.:.7', 'T.T:.7', '...'], 0, 1],
  [0.8, 2, ['W..', '.Y.', '..W', '.Y.', 'W..', '...'], 0, 2],
  [0.8, 2, ['O..', '.O.', '..O', '...', 'O..', '...'], 0, 2],
  [0.8, 2, ['O.O', 'TRT:.6', 'O.O', 'RBR:.6', '...'], 0, 2],
  [0.8, 2, ['.O.', 'Y..', '...', '..O', 'W..', '...'], 0, 2.5]
];
function tw(tp, rush) {
  var w = tp[1] * (rush ? 1 + tp[0] * 2.5 : 1), rows = tp[2].join(''), tn = Math.min(tier, TIERMAX);
  if (rows.replace(/[c.:s]/g, '').length === 0) w *= Math.max(0.2, 1 - 0.09 * tn - 0.1 * ST) * (runT < 120 ? 1.6 : 1); else if (/[YWO]/.test(rows) || tp[3]) w *= 1 + 0.2 * (tn + 1.5 * ST);
  return w;
}
var HARD = 'TIYW';
function tierStart(n) { return 110 * n + 12 * n * n; }
function tierOf(t) { var n = 0; while (n < TIERMAX && t >= tierStart(n + 1)) n++; return n; }
function stg(s) { return s < 20000 ? 0 : s < 30000 ? (s - 20000) / 10000 : s < 40000 ? 1 + (s - 30000) / 10000 : s < 60000 ? 2 : s < 90000 ? 2 + (s - 60000) / 30000 : 3; }
function speedBase(d) { return 13 + 17 * (1 - Math.exp(-d / 2600)) + 0.5 * Math.min(tier, TIERMAX) + 2.4 * ST + (SUM ? 0.8 * SL : 0); }
function D() { return Math.min(1, Math.max(trav / 4000, runT / 200)); }
var ev = { k: '', t: 0, quiet: false, sp: 0, n: 0, last: -1, avCd: null, blCd: null, dnCd: null, ann: 0, bliz: 0, blizEl: null, herd: 0, dn: 0 };
function evReset() { ev.k = ''; ev.t = 0; ev.quiet = false; ev.sp = 0; ev.n = 0; ev.last = -1; ev.avCd = ev.blCd = ev.dnCd = null; ev.ann = 0; ev.bliz = 0; ev.dn = 0; ST = 0; if (ev.blizEl) ev.blizEl.style.opacity = 0; }
function evMsg(txt, c, s) { popup(txt, cam.W / 2, cam.H * 0.3, c || '#fff', s || 30); }
function startEv(k) {
  ev.k = k; ev.t = 0; ev.n = 0; ev.sp = 0;
  if (k === 'av') { ev.t = -2.2; ev.quiet = true; AU.rumble(); evMsg('⚠ انهيار ثلجي! ⚠', '#ffd23f', 34); if (!RM) shake = Math.max(shake, SK(5)); }
  else if (k === 'bl') { AU.wind(); evMsg('❄ عاصفة ثلجية!', '#bfe4ff', 32); }
  else { ev.quiet = true; ev.herd = score >= 90000 || (SUM && SL >= 4) ? 2 : 1; AU.roar(); evMsg('🦖 ديناصور! 🦖', '#7dff8a', 36); if (!RM) shake = Math.max(shake, SK(7)); flash = Math.max(flash, 0.2); }
}
function endEv() {
  var k = ev.k; ev.k = ''; ev.quiet = false;
  var cm = SUM ? 1 - 0.14 * SL : 1;
  if (k === 'av') { ev.avCd = (2400 + rnd() * 1200) * cm; run.bonus += 150; hud.dirty = true; evMsg('نجوت من الانهيار! +150', '#7fffa8', 26); AU.cheer(); }
  else if (k === 'bl') ev.blCd = (3000 + rnd() * 1400) * cm;
  else { ev.dnCd = (2000 + rnd() * 1400) * cm; }
}
function spawnVolley() {
  var lanes = [-1, 0, 1], a = rnd() < 0.62 ? P.lane : lanes[(rnd() * 3) | 0];
  if (a === ev.last && rnd() < 0.6) a = lanes[(rnd() * 3) | 0];
  ev.last = a; var b = null; if (rnd() < 0.4) { b = lanes[(rnd() * 3) | 0]; if (b === a) b = null; }
  [a, b].forEach(function (l) { if (l === null) return; var e = addThing(TY.BALL, l * LW, ZFAR + 32); if (e) e.kind = 'ball'; });
}
function evTick(dt, ds) {
  var A2 = ST >= 2, B2 = ST >= 2.5, C2 = ST >= 3;
  if (SUM) { A2 = true; B2 = SL >= 2; C2 = SL >= 3; }
  if (A2 && ev.avCd === null) ev.avCd = 350; if (B2 && ev.blCd === null) ev.blCd = 1800; if (C2 && ev.dnCd === null) ev.dnCd = 500;
  var msgs = [[20000, '⚡ تسارعت الوتيرة!'], [30000, '🔥 صعوبة أعلى!'], [40000, '❄ مفاجآت جديدة!'], [70000, '🦖 عصر الديناصورات!']];
  if (ev.ann < msgs.length && score >= msgs[ev.ann][0]) { evMsg(msgs[ev.ann][1], '#fff', 34); AU.tier(); ev.ann++; }
  if (ev.k === '') {
    {
      if (C2) ev.dnCd -= ds; if (B2) ev.blCd -= ds; if (A2) ev.avCd -= ds;
      if (C2 && ev.dnCd <= 0) startEv('dino'); else if (B2 && ev.blCd <= 0) startEv('bl'); else if (A2 && ev.avCd <= 0) startEv('av');
    }
  } else {
    ev.t += dt;
    if (ev.k === 'av') {
      if (ev.t >= 0 && ev.t < 7.5) { ev.sp -= dt; if (ev.sp <= 0) { ev.sp = 0.85 - 0.1 * Math.min(1, (ST - 2)); spawnVolley(); } }
      if (!RM && ev.t > -1.2 && ev.t < 6) shake = Math.max(shake, SK(1.6));
      if (ev.t > 9.9) endEv();
    } else if (ev.k === 'bl') { if (ev.t > 11) endEv(); }
    else {
      if (ev.n < ev.herd && ev.t >= ev.n * 1.7) {
        var side = ev.n % 2 ? -ev.dn : (ev.dn = rnd() < 0.5 ? -1 : 1), e = addThing(TY.DINO, side * LW * 0.5, front + 10);
        if (e) { e.kind = 'dino'; e.dir = side; front = Math.max(front, e.z + 8); }
        if (ev.n) { AU.roar(); } ev.n++;
      }
      if (ev.n >= ev.herd && ev.t > (ev.herd - 1) * 1.7 + 4.4) endEv();
    }
  }
  var tg = ev.k === 'bl' ? (ev.t < 1.5 ? ev.t / 1.5 : ev.t > 9.5 ? Math.max(0, (11 - ev.t) / 1.5) : 1) : 0;
  if (SUM && SL === 2) tg = Math.max(tg, 0.32);
  ev.bliz += (tg - ev.bliz) * Math.min(1, dt * 3);
  if (ev.bliz > 0.01 && !ev.blizEl) {
    var st = $('srToast').parentNode, el = document.createElement('div'); el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;z-index:3;background:radial-gradient(ellipse at 50% 72%,rgba(238,246,255,.12) 0%,rgba(238,246,255,.55) 45%,rgba(238,246,255,.9) 100%)';
    st.insertBefore(el, $('srToast')); ev.blizEl = el;
  }
  if (ev.blizEl) ev.blizEl.style.opacity = (ev.bliz * (RM ? 0.45 : 0.8)).toFixed(3);
}
function gapSec() { return Math.max(0.58, 1.45 - 0.5 * D() - 0.015 * Math.min(tier, TIERMAX) - 0.04 * ST - (SUM ? 0.03 + 0.025 * SL : 0)); }
function rowGap() { return gapSec() * Math.max(17, speed); }
var KINDS = ['shield', 'magnet', 'dbl', 'rocket'];
function pickKind() {
  var cand = [];
  KINDS.forEach(function (k) { if (!(k === 'shield' && P.shield) && !(k === 'magnet' && P.magnet > 3) && !(k === 'dbl' && P.dbl > 3) && !(k === 'rocket' && P.rocket > 0)) cand.push(k); if (k === 'shield' || k === 'magnet') cand.push(k); });
  return cand[(grnd() * cand.length) | 0] || 'shield';
}
var OB = SR.summit && SR.summit.obs;
function sxAdd(kind, x, z) {
  var K = OB.k[kind], e = addThing(TY.SX, x, z); if (!e) return null;
  e.kind = kind; e.len = K.d[0]; e.hw = K.d[1]; e.dl = K.d[2]; e.dh = K.d[3]; return e;
}
function sumCell(ch, x, z) {
  var role = ch === 'T' || ch === 'I' ? 'blk' : ch === 'R' || ch === 'r' ? 'low' : ch === 'B' ? 'ovh' : ch === 'Y' ? 'fast' : 'slow', kind = OB.map[SL - 1][role], K = OB.k[kind], e, sd;
  if (K.m === 'c') {
    sd = rnd() < 0.5 ? -1 : 1; e = sxAdd(kind, sd * (K.tr ? 2.7 : 2.3), z); if (e) e.mx = -sd;
    if (kind === 'ped' && e) { var e2 = sxAdd(kind, e.x + sd * 0.5, z + 1.0); if (e2) e2.mx = -sd; }
  } else e = sxAdd(kind, K.m === 's' ? 0 : x, z);
  if (OB.deco[kind]) sxAdd(OB.deco[kind], 0, z);
  if (ch === 'r') addThing(TY.COIN, x, z, 1.45);
}
function sxCombo(e, ld) {
  var rl = OB.k[e.kind].role; if (!e.dh) return;
  if (rl === 'low' && ld < 0.55 && P.y > 0.3) comboHit('قفزة رائعة!', false);
  else if (rl === 'ovh' && ld < 0.55 && P.slideT > 0) comboHit('انزلاق ماهر!', false);
  else if (rl !== 'low' && rl !== 'ovh' && ld < 1.0 && ld > 0.5 && P.rocket <= 0 && (ld < 0.9 || time - P.lastChange < 0.35)) comboHit('قريب جداً!', true);
}
function placeRow(cells, z) {
  for (var i = 0; i < 3; i++) {
    var ch = cells.charAt(i), x = (i - 1) * LW, e;
    if (ch === '.') continue;
    if (SUM && OB && SL && 'TIRrBYW'.indexOf(ch) >= 0) { sumCell(ch, x, z); continue; }
    if (ch === 'T') addThing(TY.TREE, x, z); else if (ch === 'R') addThing(TY.ROCK, x, z); else if (ch === 'I') addThing(TY.ICE, x, z);
    else if (ch === 'B') addThing(TY.BAR, x, z); else if (ch === 'P') addThing(TY.RAMP, x, z);
    else if (ch === 'Y') { e = addThing(TY.YETI, x, z); if (e) e.kind = 'yeti'; } else if (ch === 'W') { e = addThing(TY.BEAR, x, z); if (e) e.kind = 'bear'; }
    else if (ch === 'O') { e = addThing(TY.BALL, x, z + 26); if (e) e.kind = 'ball'; } else if (ch === 'c') addThing(TY.COIN, x, z, 0.35); else if (ch === 'A') addThing(TY.COIN, x, z, 1.4);
    else if (ch === 'r') { addThing(TY.ROCK, x, z); addThing(TY.COIN, x, z, 1.45); }
    else if (ch === '*') { e = addThing(TY.ORB, x, z, 1.0); if (e) e.kind = pickKind(); }
  }
}
function spawnChunk() {
  if (raceSeed) grnd = mkRnd(raceSeed + 7919 * (raceChunk++));
  var rows, d = D(), pw = trav >= nextPower && genMode === 'full';
  if (pw) {
    var ln = ['*..', '.*.', '..*'][(grnd() * 3) | 0];
    rows = [ln + ':s', ln.replace('*', 'c') + ':s', ln.replace('*', 'c') + ':s', ln.replace('*', 'c') + ':s', '...']; nextPower = trav + (400 + grnd() * 260) * (1 + 0.06 * Math.min(tier, TIERMAX)) * (1 - 0.08 * save.upg.p);
  } else {
    var cand = [], tot = 0, wf = (trav % 520) / 520, calm = genMode === 'full' && trav > 200 && tier < 5 && wf > 0.78 && wf < 0.88 || NEWB && runT < 4, rush = genMode === 'full' && wf >= 0.9;
    for (var i = 0; i < TPL.length; i++) {
      var tp = TPL[i]; if (tp[0] > d + 0.001 || i === lastTpl || (tp[3] && tier < tp[3]) || (tp[4] && ST < tp[4])) continue;
      if ((genMode === 'coins' || calm || ev.quiet) && tp[2].join('').replace(/[c.:s]/g, '').length > 0) continue;
      cand.push(i); tot += tw(tp, rush);
    }
    var r = grnd() * tot, pick = cand[0];
    for (i = 0; i < cand.length; i++) { r -= tw(TPL[cand[i]], rush); if (r <= 0) { pick = cand[i]; break; } }
    lastTpl = pick; rows = TPL[pick][2].slice();
    if (grnd() < 0.5) rows = rows.map(function (s) { var p = s.split(':'); return p[0].split('').reverse().join('') + (p[1] ? ':' + p[1] : ''); });
  }
  var needAir = false;
  for (var j = 0; j < rows.length; j++) {
    var sp = rows[j].split(':'), cells = sp[0], mult = sp[1] === 's' ? 0 : (sp[1] ? parseFloat(sp[1]) : 1);
    if (genMode === 'full' && cells.replace(/[.]/g, '') === '' ) { }
    placeRow(cells, front);
    var pi = cells.indexOf('P');
    if (pi >= 0) {
      var v = Math.max(speed, 14) * 1.03, T0 = 2 * RV / RG, zn = front - 1.5;
      for (var q = 1; q <= 7; q++) { var t = T0 * q / 8, yy = RV * t - RG * t * t / 2; addThing(TY.COIN, (pi - 1) * LW, zn + v * t, yy + 0.3); }
      front = Math.max(front + rowGap(), zn + v * T0 + 8); continue;
    }
    front += mult === 0 ? 2.9 : rowGap() * mult;
  }
  if (/[YWO]/.test(rows.join(''))) front += rowGap() * 0.8;
  front += rowGap() * (0.45 - 0.17 * d);
}
var segs = [], segCd = 110, lastSeg = '', tun = 0, tunSent = 0, zoneNow = '', lastPlank = 0;
var SEGDEF = {
  village: { L: 96, g: 0, w: 3 }, tunnel: { L: 84, g: 3, w: 3 }, bridge: { L: 72, g: 1, w: 3 },
  lake: { L: 90, g: 2, w: 2 }, cave: { L: 84, g: 3, w: 2 }, canyon: { L: 84, g: 0, w: 2 }
};
var SEGKEYS = Object.keys(SEGDEF);
function segAt(z, pad) { for (var i = 0; i < segs.length; i++) if (z >= segs[i].a - pad && z <= segs[i].b + pad) return segs[i]; return null; }
function zoneAtZ(z) { for (var i = 0; i < segs.length; i++) if (z >= segs[i].a && z <= segs[i].b) return segs[i].g; return 0; }
function newSeg(force, aAt) {
  var tot = 0, i, k, pick = force, vw = SUM ? 0 : cityGeo() ? 16 : SEGDEF.village.w;
  for (i = 0; i < SEGKEYS.length; i++) if (SEGKEYS[i] !== lastSeg) tot += SEGKEYS[i] === 'village' ? vw : SEGDEF[SEGKEYS[i]].w;
  var r = rnd() * tot;
  if (!pick) for (i = 0; i < SEGKEYS.length; i++) { k = SEGKEYS[i]; if (k === lastSeg) continue; r -= k === 'village' ? vw : SEGDEF[k].w; if (r <= 0) { pick = k; break; } }
  pick = pick || 'village'; lastSeg = pick;
  var d = SEGDEF[pick], a = aAt != null ? aAt : ZFAR + 22, cg = cityGeo();
  for (i = 0; i < NSC; i++) { var e = sc[i]; if (e.on && e.t < 5 && e.z > a - 24) e.on = false; }
  segs.push({ kind: pick, g: d.g, a: a, b: a + d.L, L: d.L, n: 0, i: 0 });
  if (!(cg && pick === 'village')) addScen(8, (rnd() < 0.5 ? -1 : 1) * (RW + 0.55), a - 12, pick === 'village' ? 1 : 0);
  segCd = SUM ? d.L + 20 + rnd() * 40 : cg ? d.L + 15 + rnd() * 50 : d.L + 130 + rnd() * 120;
}
function emitRow(sg) {
  var c = CD.list[cityIdx], si, s, z, st, hw, fd, half, x, e, v;
  sg.i++; if (!sg.cz) sg.cz = [0, 0];
  for (si = 0; si < 2; si++) {
    s = si ? 1 : -1; z = sg.a + sg.cz[si]; if (z > ZFAR + 3 || sg.cz[si] > sg.L) continue;
    if (!sg.pv) sg.pv = [-1, -1]; v = (rnd() * (TW.NV || 2)) | 0; if (v === sg.pv[si]) v = (v + 1 + ((rnd() * ((TW.NV || 2) - 1)) | 0)) % (TW.NV || 2); sg.pv[si] = v; st = TW.style(c.hs, v); hw = st.hw; fd = st.fd; half = hw * Math.cos(CD.TILT_H) + fd * Math.sin(CD.TILT_H);
    if (blocked(s, z + half, half)) { sg.cz[si] += 1.5; continue; }
    x = s * (RW + CD.EDGE + fd * Math.cos(CD.TILT_H) + hw * Math.sin(CD.TILT_H));
    e = addScen(5, x, z + half, v);
    if (e && rnd() < 0.42) addScen(7, s * (RW + 0.3), z + half * 2 + 0.2);
    if (rnd() < 0.18) addScen(rnd() < 0.5 ? 0 : 1, s * (RW + 0.55 + fd * 2 + 1.2 + rnd() * 3), z + half + (rnd() - 0.5) * 3);
    sg.cz[si] += 2 * half + 0.22 + rnd() * 0.5;
  }
  sg.n = Math.min(sg.cz[0], sg.cz[1]); if (sg.n > sg.L) sg.n = 1e9;
}
function emitSeg(sg) {
  var z = sg.a + sg.n, i = sg.i++, side = i % 2 ? 1 : -1, kd = sg.kind;
  if (kd === 'village' && cityGeo()) { sg.i--; emitRow(sg); return; }
  if (kd === 'village') {
    sg.n += 3;
    var hs = i % 2 === 0 ? ((i >> 1) % 2 ? 1 : -1) : 0;
    if (hs !== -1) addScen(6, -(RW + 1.05), z); if (hs !== 1) addScen(6, RW + 1.05, z);
    if (i % 4 === 1) addScen(7, side * (RW + 0.45), z);
    if (hs) addScen(5, hs * (RW + 2.8 + rnd() * 0.4), z + 1, (rnd() * 4) | 0);
    if (rnd() < 0.5) addScen(rnd() < 0.5 ? 0 : 1, (rnd() < 0.5 ? -1 : 1) * (RW + 6.5 + rnd() * 3), z + rnd() * 2);
    if (rnd() < 0.12) addScen(3, side * (RW + 2.0), z + 1);
  } else if (kd === 'tunnel' || kd === 'cave') {
    var ice = kd === 'cave' ? 2 : 0;
    if (i === 0) { addScen(10, 0, z, ice ? 1 : 0); sg.n += 2.6; return; }
    if (z + 2.6 > sg.b + 0.01) { addScen(10, 0, sg.b, ice ? 1 : 0); sg.n = 1e9; return; }
    addScen(9, 0, z, ice | (i % 3 === 0 ? 1 : 0) | ((i % 7) << 2)); sg.n += 2.6;
  } else if (kd === 'bridge') {
    if (i === 0) { addScen(10, 0, z, 2); sg.n += 2.4; return; }
    if (z + 2.4 > sg.b + 0.01) { addScen(10, 0, sg.b, 2); sg.n = 1e9; return; }
    addScen(12, -(RW + 0.18), z); addScen(12, RW + 0.18, z); sg.n += 2.4;
  } else if (kd === 'lake') {
    sg.n += 6;
    if (i % 3 === 1) addScen(5, side * (RW + 3.4 + rnd() * 1.4), z, 4);
    else if (rnd() < 0.5) addScen(4, side * (RW + 2 + rnd() * 5), z);
    if (rnd() < 0.3) addScen(3, -side * (RW + 3 + rnd() * 3), z + 1);
  } else {
    sg.n += 2.2;
    addScen(11, -(RW + 1.55 + rnd() * 0.25), z, (rnd() * 3) | 0); addScen(11, RW + 1.55 + rnd() * 0.25, z + 1.1, (rnd() * 3) | 0);
  }
}
function updateSegs(dt, ds) {
  var i;
  for (i = segs.length - 1; i >= 0; i--) { var sg = segs[i]; sg.a -= ds; sg.b -= ds; if (sg.n < 1e8 && sg.a + sg.n <= ZFAR + 3) emitSeg(sg); if (sg.b < -8) segs.splice(i, 1); }
  if (state !== 'menu') { segCd -= ds; if (segCd <= 0 && segs.length < 2) newSeg(); }
  var target = 0;
  for (i = 0; i < segs.length; i++) {
    var q = segs[i]; if (q.g !== 3) continue;
    var f = clamp(1 - (q.a - ZP - 1) / 12, 0, 1), g2 = clamp((q.b - ZP) / 8, 0, 1); target = Math.max(target, Math.min(f, g2));
  }
  tun += (target - tun) * Math.min(1, dt * 5);
  if (Math.abs(tun - tunSent) > 0.03) { tunSent = tun; AU.setZone(tun); }
  var zk = 0, kind = ''; for (i = 0; i < segs.length; i++) if (ZP >= segs[i].a && ZP <= segs[i].b) { zk = segs[i].g; kind = segs[i].kind; }
  if (kind !== zoneNow) { zoneNow = kind; if (state === 'run' && kind && kind !== 'village' && kind !== 'canyon') AU.zoneIn(kind === 'cave' ? 'tunnel' : kind); }
  if (zk === 1 && state === 'run' && P.grounded) { var pl = (trav / 2.4) | 0; if (pl !== lastPlank) { lastPlank = pl; AU.plank(); } }
}
function spawnScenery(ds) {
  scenCd -= ds;
  while (scenCd <= 0) {
    scenCd += 2.6 + rnd() * 3; scenSide = -scenSide;
    if (segAt(ZFAR + 6, 4)) continue;
    var r = rnd(), ty = r < 0.5 ? 0 : r < 0.72 ? 1 : r < 0.84 ? 2 : r < 0.92 ? 3 : 4, sd = rnd() < 0.8 ? scenSide : -scenSide;
    if (!blocked(sd, ZFAR + 5, 6)) addScen(ty, sd * (RW + 0.9 + rnd() * 5.5), ZFAR + 4 + rnd() * 3);
    if (rnd() < 0.3 && !blocked(sd, ZFAR + 7, 6)) addScen(0, sd * (RW + 1.6 + rnd() * 7), ZFAR + 6 + rnd() * 4);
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
  P.vy = JV; P.ramp = false; P.grounded = false; P.slideT = 0; P.fast = false; P.jumpBuf = 0; P.sqY = 1.28; P.sqV = 0; AU.jump();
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
  run.pw++;
  AU.power(); var h = heroPos();
  if (kind === 'shield') { P.shield = true; popup('درع!', h.x, h.y - 130, '#7fd6ff', 30); }
  else if (kind === 'magnet') { P.magnet = upgDur('m'); popup('مغناطيس!', h.x, h.y - 130, '#ff8a8a', 30); }
  else if (kind === 'dbl') { P.dbl = upgDur('d'); popup('عملات مضاعفة!', h.x, h.y - 130, '#ffe066', 30); }
  else if (kind === 'rocket') { P.rocket = upgDur('r'); P.ramp = false; P.slideT = 0; P.jumpBuf = 0; P.invuln = Math.max(P.invuln, 0.5); AU.boost(); kick = 1; flash = 0.6; popup('صاروخ!', h.x, h.y - 130, '#ffb05a', 32); }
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
  if (SR.fx) SR.fx.trailReset();
  evReset(); segs.length = 0; segCd = 110; lastSeg = ''; cityIdx = cityStart; lmCd = 200; lmI = 0; lmSide = 1; signSide = 1; hideBanner(); tun = 0; tunSent = 0; zoneNow = ''; if (AU.setZone) AU.setZone(0);
  th.forEach(function (e) { e.on = false; }); sc.forEach(function (e) { e.on = false; }); pa.forEach(function (e) { e.on = false; }); pop.forEach(function (e) { e.on = false; });
}
function seedScenery() { for (var z = 6; z < ZFAR; z += 3 + rnd() * 3) { var sd = rnd() < 0.5 ? -1 : 1, r = rnd(); addScen(r < 0.55 ? 0 : r < 0.8 ? 1 : r < 0.9 ? 2 : 3, sd * (RW + 0.9 + rnd() * 6), z); } }
function resetPlayer() {
  P.lane = 0; P.x = 0; P.y = 0; P.vy = 0; P.grounded = true; P.slideT = 0; P.sqY = 1; P.sqV = 0; P.tilt = 0; P.jumpBuf = P.slideBuf = P.coyote = 0; P.fast = false;
  P.shield = false; P.ramp = false; P.magnet = P.rocket = P.dbl = P.invuln = 0; P.combo = P.chain = 0; P.comboT = P.chainT = 0; P.lastChange = -9; P.prevX = 0;
}
function appNudge() {
  var fire = function () { document.dispatchEvent(new CustomEvent('adw:engaged', { detail: 'sr_run_end' })); setTimeout(function () { var c = document.querySelector('[role=complementary]'); if (c && c.querySelector('a[href^="/app/"]')) c.remove(); }, 10000); };
  if (nudgeLoaded) return fire();
  nudgeLoaded = true; var s = document.createElement('script'); s.src = '/app-nudge.js?v=2'; s.onload = fire; document.head.appendChild(s);
}
function toMenu() {
  if (glRetry) { try { var rk = +sessionStorage.getItem('sr_glr') || 0; if (Date.now() - rk > 120000) { sessionStorage.setItem('sr_glr', String(Date.now())); location.reload(); return; } } catch (e) {} }
  SUMREQ = false; SUM = false; SL = 0; applyMap(); raceSeed = 0; grnd = rnd; if (SR.race) SR.race.left(); cub.on = false; evReset(); runT = 0; tier = 0; state = 'menu'; paused = false; resetWorld(); resetPlayer(); seedScenery(); trav = 0; phase = 0; speed = 9; front = 30; genMode = 'coins'; boostAmt = 0; kick = 0; shake = 0; flash = 0; timeScale = 1; tsHold = 0; cam.curve = 0; curveT = 0;
  setUI('menu'); AU.setIntensity(0); updateMenuStats(); setTimeout(autoDaily, 650);
  if (ranOnce) { ranOnce = false; appNudge(); }
}
function startRun() { raceSeed = 0; grnd = rnd; if (SR.race) SR.race.left(); beginRun(); }
function freshRun() { snapBank(); SUMREQ = false; startRun(); }
function summitRun() { snapBank(); SUMREQ = true; startRun(); }
function startRace(seed) { raceSeed = seed | 0 || 1; raceChunk = 0; grnd = mkRnd(raceSeed); beginRun(); }
function beginRun() {
  AU.ensure(); AU.startMusic(); AU.ui();
  resetWorld(); resetPlayer(); if (save.upg.b) P.magnet = 2.5 * save.upg.b; seedScenery();
  $('srDaily').classList.remove('on'); runT = 0; tier = 0; cub.on = false; simHits = 0; state = 'run'; reviveOffer = false; paused = false; trav = 0; phase = 0; speed = 6; score = 0; front = 44; nextPower = 150; lastTpl = -1; genMode = 'full'; introT = 0; boostAmt = 0; kick = 0.6; shake = 0; flash = 0; timeScale = 1; tsHold = 0;
  boost.btn = raceSeed ? 0 : BOOST_BTN; boost.on = false; boost.t = 0; boost.mul = 1; run.sd = 0; boostUI();
  run.coins = 0; run.pw = 0; run.near = 0; run.bestCombo = 0; run.dist = 0; run.bonus = 0; cam.curve = 0; curveT = 0; curveTimer = 6;
  SUM = !raceSeed && SUMREQ && !!SR.summit && save.best >= 30000; SUMST = SUM ? SR.summit.pick(save.best) : -1; SL = SUM ? SUMST + 1 : 0; applyMap(); if (SUM) segCd = 30;
  for (var i = 0; i < 6; i++) addThing(TY.COIN, 0, 14 + i * 3.2, 0.35);
  if (cityGeo()) { newSeg('village', 8); var sg0 = segs[0], gq = 0; while (sg0.n < 1e8 && sg0.a + sg0.n <= ZFAR + 3 && gq++ < 80) emitSeg(sg0); spawnSign(cityIdx, 24, true); spawnLandmark(38); lmCd = 150 + rnd() * 60; }
  else if (CD && !SUM) cityBanner(cityIdx);
  if (!SUM) discover(cityIdx);
  setUI('run'); AU.setIntensity(0.4); hud.dirty = true; var h = heroPos(); popup('انطلق!', cam.W / 2, cam.H * 0.4, '#fff', 40);
  if (SUM && SR.summit) setTimeout(function () { if (SUM && state === 'run') evMsg('🏔️ ' + SR.summit.names[SL - 1], '#e4dcff', 30); }, 900);
  runN++; deathCause = ''; ga('sr_run_start', { run_n: runN, mode: raceSeed ? 'race' : 'solo', new_p: save.best < 1500 ? 1 : 0 });
  NEWB = !raceSeed && save.best < 1500; tOff = NEWB ? 60 - time : 0; phase = time + tOff; bestPop = false; runBest = save.best;
  if (NEWB) setTimeout(function () { if (state === 'run' && runT < 9) popup(COARSE ? 'اسحب يميناً أو يساراً' : 'استخدم الأسهم ← →', cam.W / 2, cam.H * 0.32, '#ffe27a', 30); }, 1100);
}
function crash() {
  snapClear();
  crashSpeed = speed; reviveOffer = false; cub.on = false; state = 'dying'; dieT = 0; AU.hit(); AU.over(); AU.setIntensity(0); buzz([70,40,140]); kick = 0.8; shake = RM ? 0 : SK(9); flash = 0.8; timeScale = 0.4; tsHold = 0.35;
  var h = heroPos(); fall.x = h.x; fall.y = h.y; fall.gy = h.g; fall.vx = (rnd() < 0.5 ? -1 : 1) * (80 + rnd() * 140); fall.vy = -520; fall.rot = 0; fall.vr = (rnd() < 0.5 ? -1 : 1) * (6 + rnd() * 4); fall.bounces = 0;
  var cols = ['#58b2ff', '#fff', '#ff9f1c', '#bfe9ff', A.SLEDS[save.sled].a];
  for (var i = 0; i < 40; i++) { var a = rnd() * TAU, v = 120 + rnd() * 460; emit(2, h.x, h.y - 40, Math.cos(a) * v, Math.sin(a) * v - 200, 0.8 + rnd() * 0.5, 4 + rnd() * 7, cols[(rnd() * cols.length) | 0], (rnd() - 0.5) * 14); }
  for (i = 0; i < 30; i++) emit(0, h.x, h.g, (rnd() - 0.5) * 520, -(80 + rnd() * 300), 0.7 + rnd() * 0.5, 3 + rnd() * 4, '#fff');
  score = Math.floor(run.sd + run.bonus + run.coins * 10); lastScore = score;
  window.__lastCrash = { score: score };
  if (raceSeed && SR.race) SR.race.finish(score);
}
function gameOver() {
  state = 'over'; var pb = save.best, nb = score > save.best; if (nb) save.best = score;
  ga('sr_run_end', { run_n: runN, mode: raceSeed ? 'race' : 'solo', score: score, dist: Math.round(run.dist), dur: Math.round(runT), tier: tier, cause: deathCause || 'unknown', near: run.near, rec: nb ? 1 : 0 });
  if (!raceSeed) perkToast(pb, save.best);
  var rc0 = run.coins;
  var mr = !raceSeed && SR.msn ? SR.msn.endRun({ coins: run.coins, dist: run.dist, near: run.near, combo: run.bestCombo, score: score, pw: run.pw }) : null; if (mr && mr.total) run.coins += mr.total;
  var sm = SUM && !raceSeed && SR.summit ? SR.summit.endRun({ coins: rc0, near: run.near, combo: run.bestCombo, score: score }, save.best, SUMST) : null;
  if (sm && sm.reward) { if (SR.sync && SR.sync.signedIn()) SR.sync.owe(sm.reward); else run.coins += sm.reward; }
  var hiB = 0; if (!raceSeed) { var hi = -1; for (var hq = 0; hq < MSN; hq++) if (score >= MS[hq][0]) hi = hq; if (hi >= 0 && hi < save.ms) hiB = MS[hi][1] + SR.MSX(hi); }
  if (hiB) { if (SR.sync && SR.sync.signedIn()) SR.sync.owe(hiB); else run.coins += hiB; }
  save.coins += run.coins; var msR = 0, msX = 0, msN = save.ms; while (msN < MSN && save.best >= MS[msN][0]) { msX += SR.MSX(msN); msR += MS[msN++][1]; } if (msR) { save.ms = msN; save.coins += msR; if (msX && !(SR.sync && SR.sync.signedIn())) save.coins += msX; } persist();
  if (SR.sync) { SR.sync.runEnd({ coins: run.coins, score: score, shields: save.shields }); if (msR) SR.sync.milestone(msN, msR); }
  if (raceSeed && SR.race) { setUI('race'); SR.race.over(score); return; }
  $('srOvScore').textContent = '0'; $('srOvBest').hidden = !nb; $('srOvDist').textContent = fmt(run.dist) + ' م'; $('srOvCoins').textContent = fmt(run.coins);
  $('srOvNear').textContent = fmt(run.near); $('srOvCombo').textContent = '×' + fmt(run.bestCombo); $('srOvRecord').textContent = fmt(save.best); nextGoal();
  if (SR.msn) SR.msn.render(); var osm = $('srOvSm'); if (osm) osm.innerHTML = SUM && SR.summit ? SR.summit.live(save.best, { score: score, near: run.near, coins: rc0, combo: run.bestCombo }, SUMST) : ''; if (mr && mr.total) setTimeout(function () { AU.gift(); toast('🎯 مهمة مكتملة! +' + mr.total + ' عملة'); }, 1100);
  if (!SUM && sm && (sm.fail || sm.reward)) setTimeout(function () { AU.gift(); toast(sm.reward ? '🏔️ أنهيتَ مرحلة ' + sm.done.join('، ') + ' من القمة! +' + sm.reward.toLocaleString('en-US') + ' عملة' : '🏔️ لم تكتمل مهام المرحلة ' + sm.fail + ' — تبدأ من الصفر'); }, 2600);
  if (hiB) setTimeout(function () { AU.gift(); toast('🔥 مكافأة نتيجة عالية! +' + fmt(hiB) + ' عملة'); }, 2200);
  if (msR) setTimeout(function () { AU.gift(); confettiBurst(); toast('🏆 إنجاز ' + fmt(MS[msN - 1][0]) + ' نقطة! +' + fmt(msR + msX) + ' عملة'); }, mr && mr.total ? 3100 : 1300);
  if (SUM) {
    var smm = sm && sm.reward ? '🏔️ أنهيتَ مرحلة ' + sm.done.join('، ') + '! +' + sm.reward.toLocaleString('en-US') + ' عملة' : sm && sm.fail ? '🏔️ لم تكتمل مهام المرحلة ' + sm.fail + ' — تبدأ من الصفر' : '🏔️ رحلة القمة';
    if (nb) { AU.record(); confettiBurst(); }
    lastShare = score; ranOnce = false; toMenu();
    setTimeout(function () { AU.gift(); toast(smm + ' · ' + fmt(score) + ' نقطة'); }, 1700);
    return;
  }
  setUI('over'); countUp($('srOvScore'), score, 900); if (nb) { AU.record(); confettiBurst(); }
  if (SR.board) SR.board.onOver(nb, score);
  lastShare = score;
  if (SR.beat) SR.beat.onOver(score);
  if (run.dist > 150) ranOnce = true;
}
var ranOnce = false, nudgeLoaded = false, lastShare = 0, reviveOffer = false, reviveT = 0, crashSpeed = 8;
function countUp(el, to, ms) { var t0 = performance.now(); (function f(now) { var k = clamp((now - t0) / ms, 0, 1); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
function confettiBurst() { var cols = ['#ffd23f', '#ff5a8a', '#58b2ff', '#4ddc8c', '#fff']; for (var i = 0; i < 70; i++) emit(1, cam.W / 2, cam.H * 0.3, (rnd() - 0.5) * 700, -(100 + rnd() * 500), 1.3 + rnd(), 4 + rnd() * 5, cols[(rnd() * 5) | 0], 4); }
function pause(on) {
  if (state !== 'run') return; paused = on; setUI(on ? 'pause' : 'run'); if (on) { AU.stopMusic(); snapSave(); } else { AU.startMusic(); last = performance.now(); }
}
var SNAP_KEY = 'sr_snap', SNAP_TTL = 7 * 864e5;
function snapSave() {
  if (state !== 'run' || raceSeed || SUM || trav < 60) return;
  try { localStorage.setItem(SNAP_KEY, JSON.stringify({ t: Date.now(), trav: Math.round(trav), runT: Math.round(runT * 10) / 10, bonus: Math.round(run.bonus), coins: run.coins, near: run.near, combo: run.bestCombo, speed: Math.round(speed * 10) / 10, score: score })); } catch (e) {}
}
function snapClear() { try { localStorage.removeItem(SNAP_KEY); } catch (e) {} }
function snapGet() {
  try { var s = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null'); if (s && s.trav > 0 && Date.now() - s.t < SNAP_TTL) return s; } catch (e) {} return null;
}
function snapBank() {
  var s = snapGet(); snapClear(); if (!s) return;
  if (s.coins > 0) { save.coins += s.coins; if (SR.sync) SR.sync.runEnd({ coins: s.coins, score: 0, shields: save.shields }); }
  if (s.score > save.best) save.best = s.score; persist();
}
function resumeSnap() {
  var s = snapGet(); if (!s) return; snapClear(); SUMREQ = false; startRun();
  trav = s.trav; run.sd = s.trav; boost.btn = 0; boost.on = false; boost.mul = 1; boostUI(); runT = s.runT; tier = tierOf(runT); run.bonus = s.bonus; run.coins = s.coins; run.near = s.near || 0; run.bestCombo = s.combo || 0; run.dist = trav; speed = s.speed || speed; introT = 2; score = s.score || 0;
  if (CD) { cityIdx = cityAt(runT); if (cityGeo()) spawnSign(cityIdx, 24, true); else cityBanner(cityIdx); }
  hud.dirty = true; pause(true); toast('أكمل رحلتك من ' + fmt(trav) + ' م');
}
function updateContinue() {
  var b = $('srContinue'); if (!b) return; var s = snapGet(); b.hidden = !s;
  if (s) { var m = Math.max(1, Math.round((Date.now() - s.t) / 60000)); b.textContent = '▶ تابع رحلتك · ' + fmt(s.trav) + ' م' + (m >= 120 ? ' · قبل ' + Math.round(m / 60) + ' ساعة' : ''); }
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
    P.vy -= (P.fast ? G * 2.6 : P.ramp ? RG : G) * dt; P.y += P.vy * dt;
    if (P.y <= 0) {
      P.y = 0; P.vy = 0; P.grounded = true; P.fast = false; P.ramp = false; P.sqY = 0.62; P.sqV = 0; if (P.landCd <= 0) { AU.land(); P.landCd = 0.12; }
      var h = heroPos(); for (var i = 0; i < 12; i++) emit(0, h.x + (rnd() - 0.5) * 80, h.g - 2, (rnd() - 0.5) * 300, -(40 + rnd() * 160), 0.5 + rnd() * 0.4, 2.5 + rnd() * 3.5, '#fff');
      if (!RM && !CALM) shake = Math.max(shake, 2);
      if (P.jumpBuf > 0) doJump(); else if (P.slideBuf > 0) { P.slideT = 0.58; AU.slide(); }
    }
  } else { P.coyote = 0.09; }
  if (P.slideT > 0) { P.slideT -= dt; }
  updateSpring(dt);
  P.bnext -= dt; if (P.bnext <= 0) { P.blink = 0.14; P.bnext = 2 + rnd() * 2.6; } if (P.blink > 0) P.blink -= dt;
  P.flap = P.rocket > 0 ? -0.5 + Math.sin(time * 12) * 0.2 : (!P.grounded ? -0.95 : (P.slideT > 0 ? 0.35 : Math.sin(time * 9) * 0.14));
}
function hitThing(e, kind) {
  if (DEV && window.__god) { if (!e._sh && !(P.rocket > 0) && !(P.invuln > 0)) { e._sh = 1; simHits++; } return; }
  if (P.rocket > 0 || P.invuln > 0 && P.shield === false && kind !== 'force') {
    if (P.rocket > 0) { smash(e); }
    return;
  }
  if (P.shield) { P.shield = false; P.invuln = 1.1 + 0.4 * save.upg.s; AU.shieldBreak(); buzz(60); smash(e, true); kick = 0.5; if (!RM) shake = Math.max(shake, SK(5)); flash = 0.5; var h = heroPos(); popup('تحطّم الدرع!', h.x, h.y - 120, '#7fd6ff', 24); hud.dirty = true; return; }
  deathCause = e && (e.t === TY.SX ? 'sx_' + e.kind : TYN[e.t]) || 'other'; crash();
}
function smash(e, soft) {
  e.hit = true; e.on = false; if (!soft) { AU.smash(); buzz(18); run.bonus += 20; if (!RM) shake = Math.max(shake, SK(3)); }
  var s = scl(e.z), x = sxAt(e.x, e.z), y = syAt(e.z) - e.y * s, cols = e.t === TY.ICE ? ['#bff0ff', '#7fd9ff', '#fff'] : e.t === TY.TREE ? ['#2f9162', '#1d6a4c', '#fff'] : e.t === TY.BAR ? ['#e8362f', '#fff', '#a56a35'] : ['#93a5c6', '#6f7fa0', '#fff'];
  for (var i = 0; i < 22; i++) { var a = rnd() * TAU, v = 100 + rnd() * 380; emit(2, x, y - s * 0.6, Math.cos(a) * v, Math.sin(a) * v - 180, 0.7 + rnd() * 0.4, 4 + rnd() * 6, cols[(rnd() * cols.length) | 0], (rnd() - 0.5) * 12); }
}
function updateThings(dt, ds) {
  var h = P.rocket > 0 ? 2.8 : 0.95, ptop = P.y + (P.slideT > 0 ? 0.42 : 1.05), mag = P.magnet > 0 || P.rocket > 0;
  for (var i = 0; i < NTH; i++) {
    var e = th[i]; if (!e.on) continue;
    e.pz = e.z; e.z -= ds + (e.t === TY.BALL ? ballV() * dt : 0); e.age += dt;
    if (e.t === TY.YETI || e.t === TY.BEAR) {
      if (e.z < 58) { var tn2 = Math.min(tier, TIERMAX), sp = (e.t === TY.YETI ? 1.7 + 0.12 * tn2 : 1.1 + 0.1 * tn2) + 0.25 * ST; e.x += e.dir * sp * dt; if (e.x > LW) { e.x = LW; e.dir = -1; } else if (e.x < -LW) { e.x = -LW; e.dir = 1; } }
    }
    if (e.t === TY.SX) {
      var OK = OB.k[e.kind];
      if (OK.m === 'c') { if (e.z < 60 && !e.go && (!OK.tr || e.z < ZP + speed * (0.8 + (e.a % 1) * 0.9))) e.go = 1; if (e.go && Math.abs(e.x) < 3.1) e.x += e.mx * (OK.s + 0.25 * ST) * dt; }
      else if (OK.m === 's') e.x = Math.sin((e.age + e.a) * 1.7) * 1.05;
    }
    if (e.z < -3) { e.on = false; continue; }
    if (e.t === TY.DINO && e.z < 24 && !RM) shake = Math.max(shake, SK(2.4));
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
        if (P.rocket <= 0 && P.y < 0.6) { P.vy = RV; P.ramp = true; P.y = 0.05; P.grounded = false; P.fast = false; P.slideT = 0; P.sqY = 1.35; AU.jump(); kick = Math.max(kick, 0.6); flash = Math.max(flash, 0.25); popup('انطلاقة!', heroPos().x, heroPos().y - 120, '#fff', 26); }
      }
      continue;
    }
    var hl = e.len / 2 + 0.2, zlo = Math.min(e.z, e.pz), zhi = Math.max(e.z, e.pz);
    var lat = Math.abs(e.x - P.x);
    if (zhi >= ZP - hl && zlo <= ZP + hl) {
      if (lat < P.hw + e.hw - 0.05 - 0.1 * Math.max(0, 1 - runT / 150) && !(e.kind === 'vent' && e.t === TY.SX && SR.summit.ventPh(e) < 2)) {
        var lo = e.dl, hi = e.dh, hitV = ptop > lo + 0.04 && P.y < hi - (e.t === TY.ROCK ? 0.14 : 0.06);
        if (hitV) { if (P.invuln > 0 && P.rocket <= 0) { /* grace */ } else { hitThing(e); if (state === 'dying') return; } }
      }
    }
    if (!e.passed && e.z < ZP - hl - 0.15) {
      e.passed = true; var ld = lat;
      if (e.t === TY.DINO && state === 'run') { run.bonus += 300; hud.dirty = true; AU.cheer(); evMsg('نجوت من الديناصور! +300', '#7dff8a', 26); }
      if (state === 'run') {
        if (e.t === TY.SX) sxCombo(e, ld);
        else if (e.t === TY.ROCK && ld < 0.55 && P.y > 0.3) comboHit('قفزة رائعة!', false);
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
function upgDur(id) { return id === 'm' ? 9 + 2 * save.upg.m : id === 'd' ? 12 + 3 * save.upg.d : 5.5 + 0.7 * save.upg.r; }
function startCub() {
  save.cubT -= CUB_EVERY; cub.on = true; cub.t = 0; cub.puff = 0; cub.side = P.lane > 0 ? -1 : 1; cub.x = cub.side > 0 ? cam.W + 70 : -70; cub.y = cam.H * 0.82; AU.cub();
  popup('دبّ صغير يطاردك!', cam.W / 2, cam.H * 0.3, '#fff', 26);
}
function updateCub(dt) {
  if (!cub.on) return;
  cub.t += dt; var h = heroPos(), leaving = cub.t > CUB_LIFE - 0.9;
  if (P.x > 0.5) cub.side = -1; else if (P.x < -0.5) cub.side = 1;
  var tx = leaving ? (cub.side > 0 ? cam.W + 110 : -110) : clamp(h.x + cub.side * cam.W * 0.27, cam.W * 0.1, cam.W * 0.9), ty = Math.min(cam.H - 70, h.g + cam.H * 0.1);
  cub.x += (tx - cub.x) * Math.min(1, dt * (leaving ? 3.2 : 2.3)); cub.y += (ty - cub.y) * Math.min(1, dt * 4);
  cub.puff -= dt; if (cub.puff <= 0 && !GLON && (!SR.fx || SR.fx.q >= 1)) { cub.puff = 0.3; var ck = h.s * 0.0092; emit(0, cub.x + cub.side * -10 * ck, cub.y - 46 * ck, cub.side * -22, -26, 0.55, 2.6 + rnd() * 1.4, '#fff'); }
  if (cub.t >= CUB_LIFE) {
    cub.on = false; run.coins += 5; hud.dirty = true; hud.coinBump = 1; AU.cheer(); popup('الدبّ يودّعك! +5', cam.W / 2, cam.H * 0.32, '#ffe066', 26);
    for (var i = 0; i < 12; i++) emit(3, cam.W / 2 + (rnd() - 0.5) * 120, cam.H * 0.34, (rnd() - 0.5) * 180, -(60 + rnd() * 120), 1 + rnd() * 0.6, 7 + rnd() * 5, '#ff7aa5', 0);
  }
}
function emitCosmetics(dt) {
  var q = SR.fx ? SR.fx.q : 2, qs = q === 0 ? 0.35 : q === 1 ? 0.7 : 1, h = heroPos(), hk = h.s * 0.0115, tr = A.TRAILS[save.trl], n, c, i;
  if (tr && tr.rate) {
    n = tr.rate * qs * dt; c = Math.floor(n); if (rnd() < n - c) c++;
    for (i = 0; i < c; i++) emit(tr.k, h.x + (rnd() - 0.5) * 46 * hk, h.y - 6 * hk, (rnd() - 0.5) * 110 - P.tilt * 80, 30 + rnd() * 120, 0.5 + rnd() * 0.5, (3.5 + rnd() * 4) * Math.max(0.8, hk / 1.2), tr.cols[(rnd() * tr.cols.length) | 0], 0);
  }
  var gl = [A.SLEDS[save.sled].g, A.HATS[save.hat].g, A.PENS[save.pen].g, A.OUTS[save.out].g].filter(Boolean);
  if (gl.length) {
    n = (6 + gl.length * 3) * qs * dt; c = Math.floor(n); if (rnd() < n - c) c++;
    for (i = 0; i < c; i++) emit(1, h.x + (rnd() - 0.5) * 80 * hk, h.y - rnd() * 105 * hk, (rnd() - 0.5) * 44, -(8 + rnd() * 40), 0.6 + rnd() * 0.5, 2.2 + rnd() * 3, 'rgb(' + gl[(rnd() * gl.length) | 0] + ')', 2);
  }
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
  updateSegs(dt, ds); cityTick(ds);
  for (var i = 0; i < NSC; i++) { var e = sc[i]; if (!e.on) continue; e.z -= ds; if (e.z < -4 - e.w) e.on = false; }
  spawnScenery(ds);
  curveTimer -= dt; if (curveTimer <= 0) { curveTimer = 3.5 + rnd() * 4.5; var amp = 0.3 + 0.9 * Math.min(1, trav / 900); curveT = rnd() < 0.3 ? 0 : (rnd() * 2 - 1) * amp; }
  cam.curve += (curveT - cam.curve) * Math.min(1, dt * 0.7); cam.scroll += cam.curve * dt * 180 + 4 * dt;
  phase = time + tOff;
}
function updateCam(dt) {
  cam.camX += (P.x * 0.55 - cam.camX) * Math.min(1, dt * 6);
  var th2 = 2.4 + clamp(P.y, 0, 6) * 0.2 - boostAmt * 0.12; cam.camH += (th2 - cam.camH) * Math.min(1, dt * 7);
  kick = Math.max(0, kick - dt * 3.2); boostAmt += ((P.rocket > 0 ? 1 : 0) - boostAmt) * Math.min(1, dt * 4);
  var fv = 1 + SK(0.12) * boostAmt + SK(0.03) * kick + SK(0.025) * Math.min(1, speed / 34); cam.f = cam.baseF * (RM ? 1 + 0.06 * boostAmt : fv);
  shake = Math.max(0, shake - dt * 44); flash = Math.max(0, flash - dt * 2.2);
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
    updatePlayer(dt); P.rocket = 0; updateCam(dt); updateParticles(dt); emitSpray(dt, ds0); emitCosmetics(dt); return;
  }
  if (state === 'run') {
    introT += dt; runT += dt; if (((runT * 0.25) | 0) !== (((runT - dt) * 0.25) | 0)) snapSave(); var nt = tierOf(runT); if (nt !== tier) { tier = nt; }
    save.cubT += dt; if (!cub.on && save.cubT >= CUB_EVERY) startCub();
    boostStep(dt);
    ST = stg(score + (SUM ? 12000 + 6000 * SL : 0)); evTick(dt, speed * dt);
    var target = speedBase(trav) * Math.max(P.rocket > 0 ? 1.5 : 1, boost.mul) * Math.min(1, 0.4 + introT * 0.45);
    speed += (target - speed) * Math.min(1, dt * (P.rocket > 0 ? 2 : 3));
    var ds = speed * dt; trav += ds; run.sd += ds / boost.mul; if (SR.fx) SR.fx.trailPush(trav, P.x, P.grounded); run.dist = trav; score = Math.floor(run.sd + run.bonus + run.coins * 10); if (!bestPop && !raceSeed && runBest >= 300 && score > runBest) { bestPop = true; popup('رقم قياسي جديد!', cam.W / 2, cam.H * 0.32, '#ffe27a', 34); AU.gift && AU.gift(); }
    run.bonus += ds * (mult() - 1) * 0.0; run.dist = trav;
    front -= ds; while (front < ZFAR + 6) spawnChunk();
    updatePlayer(dt); updateThings(dt, ds); if (state !== 'run') return; updateScene(dt, ds); updateCub(dt); emitCosmetics(dt);
    AU.setIntensity(clamp(0.3 + trav / 1500, 0.3, 1));
  } else if (state === 'dying') {
    dieT += rdt; speed *= Math.exp(-dt * 5); var ds2 = speed * dt; trav += ds2;
    th.forEach(function (e) { if (e.on) { e.pz = e.z; e.z -= ds2; if (e.z < -3) e.on = false; } }); updateScene(dt, ds2);
    fall.vy += 1700 * dt; fall.x += fall.vx * dt; fall.y += fall.vy * dt; fall.rot += fall.vr * dt;
    if (fall.y > fall.gy) { fall.y = fall.gy; if (fall.bounces < 3) { fall.vy = -Math.abs(fall.vy) * 0.42; fall.vx *= 0.65; fall.vr *= 0.6; fall.bounces++; if (fall.bounces < 3) { for (var i = 0; i < 10; i++) emit(0, fall.x, fall.gy, (rnd() - 0.5) * 300, -(40 + rnd() * 160), 0.6, 3 + rnd() * 3, '#fff'); } } else { fall.vy = 0; fall.vx *= 0.9; fall.vr *= 0.9; } }
    updateSpring(dt); P.sqY += (0.9 - P.sqY) * 0.1; updateCam(dt);
    if (dieT > 1.15) { if (reviveOffer) { reviveT -= rdt; var rs = Math.max(0, Math.ceil(reviveT)); if ($('srReviveT').textContent !== String(rs)) $('srReviveT').textContent = rs; if (reviveT <= 0) { reviveOffer = false; gameOver(); } } else if (!raceSeed && (save.lives > 0 || shN() > 0)) offerRevive(); else gameOver(); }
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
  return { x: h.x, y: h.y, k: h.s * 1.15 / 100, tilt: P.tilt + (sl ? 0 : 0), sw: sw, sh: sy, t: time, blink: ob, flap: P.flap, grounded: P.grounded && P.rocket <= 0, speedN: clamp(speed / 34, 0, 1), flame: P.rocket > 0 ? 1 : (state === 'run' ? 0.5 : 0.2), boost: boostAmt, sled: save.sled, hat: save.hat, out: save.out, pen: save.pen, trad: save.trad, lq: SR.fx ? SR.fx.q : 2, crashed: false, back: heroTurn, focus: P.rocket > 0 || sl, mouth: P.rocket > 0 && time % 1 > 0.5, headDip: sl ? 12 : 0, g: h.g };
}
var sceneX = { cam: cam, time: 0, night: 0, a: 1, wx: 0, z: 0 };
var MARK = {}; MARK[TY.DINO] = 4.2; MARK[TY.TREE] = 2.9; MARK[TY.ROCK] = 1.0; MARK[TY.ICE] = 2.2; MARK[TY.BAR] = 2.0; MARK[TY.YETI] = 2.2; MARK[TY.BEAR] = 2.3; MARK[TY.BALL] = 1.7; MARK[TY.SX] = 1;
function telegraph(e, x, y, s, z) {
  var hgt = e.t === TY.SX ? OB.k[e.kind].d[3] : MARK[e.t]; if (!hgt || z < 6 || z > 58) return;
  var al = clamp((58 - z) / 20, 0, 1) * clamp((z - 6) / 6, 0, 1), pul = 0.75 + 0.25 * Math.sin(time * 8 + e.a);
  ctx.fillStyle = 'rgba(255,50,35,' + (0.28 * al) + ')'; ctx.beginPath(); ctx.ellipse(x, y, 0.62 * s, 0.17 * s, 0, 0, TAU); ctx.fill();
  var m = Math.max(7, 0.3 * s) * pul, my = y - (hgt + 0.35) * s - Math.sin(time * 6 + e.a) * m * 0.2;
  ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(x - m, my - m); ctx.lineTo(x + m, my - m); ctx.lineTo(x, my + m * 0.7); ctx.closePath();
  ctx.fillStyle = '#ff3b2a'; ctx.fill(); ctx.lineWidth = Math.max(1.5, m * 0.22); ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
}
function drawEntity(e, isScen) {
  var z = e.z; if (z < 2.3) return; var s = cam.f / z, x = cam.W / 2 + (e.x - cam.camX + cam.curveW(z)) * s, y = cam.hor + cam.camH * s;
  if (x < -s * 3 || x > cam.W + s * 3) return;
  var a = z > ZFAR - 12 ? clamp((ZFAR - z) / 12, 0, 1) : z < 3.3 ? clamp(z - 2.3, 0, 1) : 1; if (a <= 0.01) return; ctx.globalAlpha = a;
  if (isScen) {
    if (e.t >= 5) { sceneX.a = a; SR.scene.draw(ctx, e, x, y, s, sceneX); ctx.globalAlpha = 1; return; }
    if (e.t === 0) A.drawPine(ctx, x, y, s, false, e.a | 0); else if (e.t === 1) A.drawPine(ctx, x, y, s, true, e.a | 0);
    else if (e.t === 2) { ctx.save(); A.drawRock(ctx, x, y, s * 1.5, e.a | 0); ctx.restore(); }
    else if (e.t === 3) drawSnowman(x, y, s); else drawMound(x, y, s);
    ctx.globalAlpha = 1; return;
  }
  telegraph(e, x, y, s, z); ctx.globalAlpha = a;
  switch (e.t) {
    case TY.TREE: A.drawPine(ctx, x, y, s * 1.12, true, e.a | 0); break;
    case TY.ROCK: A.drawRock(ctx, x, y, s * 1.12, e.a | 0); break;
    case TY.ICE: A.drawIce(ctx, x, y, s, time); break;
    case TY.BAR: A.drawBarrier(ctx, x, y, s); break;
    case TY.RAMP: { var zn = Math.max(0.9, z - 1.5), zf = z + 1.5, sn = cam.f / zn, sf = cam.f / zf; A.drawRamp(ctx, cam.W / 2 + (e.x - cam.camX + cam.curveW(zn)) * sn, cam.hor + cam.camH * sn, sn, cam.W / 2 + (e.x - cam.camX + cam.curveW(zf)) * sf, cam.hor + cam.camH * sf, sf); break; }
    case TY.YETI: A.drawBeast(ctx, x, y, s * 1.1, 'yeti', time + e.a, e.dir); break;
    case TY.BEAR: A.drawBeast(ctx, x, y, s * 1.15, 'bear', time + e.a, e.dir); break;
    case TY.BALL: drawBall(x, y, s, e.age); break;
    case TY.SX: SR.summit.draw2d(ctx, e, x, y, s); break;
    case TY.DINO: drawDino(x, y, s, time + e.a); break;
    case TY.COIN: { var cy = y - e.y * s; A.drawCoin(ctx, x, cy, 0.34 * s, time * 6 + e.a); break; }
    case TY.ORB: { var oy = y - (e.y + Math.sin(time * 3 + e.a) * 0.1) * s; A.drawOrb(ctx, x, oy, 0.46 * s, e.kind, time); break; }
  }
  ctx.globalAlpha = 1;
}
function drawDino(x, y, s, t) {
  var sw = Math.sin(t * 6), bob = Math.abs(sw) * 0.07 * s, mo = (0.16 + 0.17 * Math.max(0, Math.sin(t * 2.4))) * s, i;
  A.ell(ctx, x, y, 1.2 * s, 0.2 * s, 'rgba(30,55,115,.4)');
  ctx.fillStyle = '#2e6e3c'; A.rr(ctx, x - 0.85 * s, y - 1.35 * s + (sw > 0 ? 0 : 0.09 * s), 0.6 * s, 1.35 * s, 0.22 * s); ctx.fill(); A.rr(ctx, x + 0.25 * s, y - 1.35 * s + (sw > 0 ? 0.09 * s : 0), 0.6 * s, 1.35 * s, 0.22 * s); ctx.fill();
  A.ell(ctx, x - 0.55 * s, y - 0.08 * s, 0.42 * s, 0.14 * s, '#245a31'); A.ell(ctx, x + 0.55 * s, y - 0.08 * s, 0.42 * s, 0.14 * s, '#245a31');
  ctx.fillStyle = '#fff'; for (i = -1; i <= 1; i += 2) for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + i * 0.55 * s + k * 0.17 * s - 0.05 * s, y - 0.1 * s); ctx.lineTo(x + i * 0.55 * s + k * 0.17 * s + 0.05 * s, y - 0.1 * s); ctx.lineTo(x + i * 0.55 * s + k * 0.17 * s, y + 0.07 * s); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#f0a93a'; for (i = -2; i <= 2; i++) { var px = x + i * 0.3 * s, py = y - 3.05 * s - bob - (2 - Math.abs(i)) * 0.06 * s; ctx.beginPath(); ctx.moveTo(px - 0.13 * s, py + 0.15 * s); ctx.lineTo(px, py - 0.22 * s); ctx.lineTo(px + 0.13 * s, py + 0.15 * s); ctx.closePath(); ctx.fill(); }
  A.ell(ctx, x, y - 1.85 * s - bob, 1.0 * s, 1.15 * s, '#4fa35d'); A.ell(ctx, x, y - 1.7 * s - bob, 0.6 * s, 0.9 * s, '#d6e9a8'); A.ell(ctx, x + 0.45 * s, y - 2.0 * s - bob, 0.45 * s, 0.7 * s, 'rgba(20,80,40,.18)');
  A.ell(ctx, x - 0.8 * s, y - 1.9 * s - bob, 0.13 * s, 0.26 * s, '#4fa35d'); A.ell(ctx, x + 0.8 * s, y - 1.9 * s - bob, 0.13 * s, 0.26 * s, '#4fa35d');
  var hy = y - 3.0 * s - bob;
  A.ell(ctx, x, hy, 0.8 * s, 0.62 * s, '#5cb86a'); A.ell(ctx, x, hy + 0.2 * s, 0.62 * s, 0.3 * s + mo * 0.4, '#7fd48a');
  ctx.fillStyle = '#8f2a2a'; ctx.beginPath(); ctx.ellipse(x, hy + 0.3 * s + mo * 0.3, 0.5 * s, 0.08 * s + mo * 0.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; for (i = -3; i <= 3; i++) { var tx = x + i * 0.14 * s, ty = hy + 0.27 * s + mo * 0.3 - (0.04 * s + mo * 0.45); ctx.beginPath(); ctx.moveTo(tx - 0.05 * s, ty); ctx.lineTo(tx + 0.05 * s, ty); ctx.lineTo(tx, ty + 0.12 * s); ctx.closePath(); ctx.fill(); }
  A.ell(ctx, x, hy + 0.1 * s, 0.07 * s, 0.045 * s, '#2a5a35');
  for (i = -1; i <= 1; i += 2) { A.ell(ctx, x + i * 0.32 * s, hy - 0.2 * s, 0.14 * s, 0.14 * s, '#fff'); A.ell(ctx, x + i * 0.31 * s, hy - 0.19 * s, 0.05 * s, 0.09 * s, '#111'); ctx.strokeStyle = '#1f4a2a'; ctx.lineWidth = Math.max(2, 0.06 * s); ctx.beginPath(); ctx.moveTo(x + i * 0.5 * s, hy - 0.4 * s); ctx.lineTo(x + i * 0.14 * s, hy - 0.27 * s); ctx.stroke(); }
}
function drawBall(x, y, s, age) {
  var r = 0.64 * s, cy = y - r, rot = -age * 7, i;
  A.ell(ctx, x + 0.12 * s, y, 0.7 * s, 0.14 * s, 'rgba(40,70,130,.28)');
  var g = ctx.createRadialGradient(x - r * 0.35, cy - r * 0.4, r * 0.1, x, cy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#dbe7f8'); g.addColorStop(1, '#9db3d6');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, cy, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(95,120,165,.6)';
  for (i = 0; i < 5; i++) { var a = rot + i * 1.256, px = Math.cos(a) * r * 0.62, py = Math.sin(a) * r * 0.62; ctx.beginPath(); ctx.ellipse(x + px * 0.5, cy + py, r * 0.14, r * 0.11, 0, 0, TAU); ctx.fill(); }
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
    for (i = 0; i < NPA; i++) {
      p = pa[i]; if (!p.on || p.k !== 3) continue;
      var hs3 = p.s * clamp(p.l / p.ml * 1.6, 0, 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.r + p.l * 3) * 0.3); ctx.globalAlpha = clamp(p.l / p.ml * 2, 0, 1); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.moveTo(0, hs3 * 0.35); ctx.bezierCurveTo(-hs3 * 1.1, -hs3 * 0.35, -hs3 * 0.5, -hs3 * 1.05, 0, -hs3 * 0.4); ctx.bezierCurveTo(hs3 * 0.5, -hs3 * 1.05, hs3 * 1.1, -hs3 * 0.35, 0, hs3 * 0.35); ctx.fill(); ctx.restore();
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
function softShadow(x, y, rx, ry, a) {
  var g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, 'rgba(24,44,110,' + a + ')'); g.addColorStop(0.55, 'rgba(24,44,110,' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(24,44,110,0)');
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore();
}
var heroTurn = 0;
var S3 = { cam: cam, T: T, segs: null, th: th, sc: sc, P: P, fall: fall, cub: cub, save: save, RM: RM };
function renderGL() {
  var W = cam.W, H = cam.H, G3 = SR.gl, i, e;
  A.theme(phase);
  S3.cityGeo = cityGeo(); S3.city = cityIdx; S3.cityNext = CD ? (cityIdx + 1) % CD.list.length : 0; S3.time = time; S3.trav = trav; S3.tun = tun; S3.shake = shake; S3.segs = segs; S3.state = state; S3.speed = speed; S3.boostAmt = boostAmt; S3.kick = kick;
  var ok = false; try { ok = G3.render(S3); } catch (er) { if (DEV) console.error(er); glFail('err'); return; }
  if (!ok) { glFail('lost'); return; }
  ctx.save(); ctx.clearRect(0, 0, W, H); ctx.translate(G3.dx, G3.dy);
  for (i = 0; i < NTH; i++) {
    e = th[i]; if (!e.on || !MARK[e.t]) continue; var z = e.z; if (z < 6 || z > 58) continue;
    var s = cam.f / z, pj = G3.proj(cam, e.x + cam.curveW(z), 0, z, trav), x = pj[0], y = pj[1]; if (x < -s * 3 || x > W + s * 3) continue; telegraph(e, x, y, s, z);
  }
  var hs = heroState(); if (state === 'dying' || state === 'over') { hs.x = fall.x; hs.y = fall.y; }
  var blinkInv = P.invuln > 0 && !P.shield && P.rocket <= 0 && state === 'run' && ((time * 14) | 0) % 2 === 0;
  if (P.shield && state === 'run') A.bubble(ctx, hs.x, hs.y, hs.k * 1.1, 0.8 + Math.sin(time * 6) * 0.15, time);
  else if (shN() > 0 && state === 'run' && !blinkInv) A.bubble(ctx, hs.x, hs.y, hs.k * 1.1, 0.38 + Math.sin(time * 5) * 0.08, time);
  if (state === 'dying' || state === 'over') { for (i = 0; i < 3; i++) { var aa = time * 5 + i * TAU / 3; ctx.fillStyle = '#ffe066'; ctx.beginPath(); drawStarShape(fall.x + Math.cos(aa) * 36 * hs.k * 1.2, fall.y - 108 * hs.k + Math.sin(aa) * 8, 7 * hs.k * 1.1, aa); ctx.fill(); } }
  drawParticlesPass(false); drawParticlesPass(true);
  if (boostAmt > 0.05 && !RM) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * boostAmt) + ')'; ctx.lineWidth = 2; ctx.beginPath();
    for (i = 0; i < 16; i++) { var ang = (i / 16) * TAU + time * 0.3, r0 = Math.min(W, H) * (0.4 + ((i * 37) % 10) / 40 + ((time * 2 + i * 0.37) % 1) * 0.1), r1 = r0 + 70 + boostAmt * 80; ctx.moveTo(W / 2 + Math.cos(ang) * r0, H * 0.5 + Math.sin(ang) * r0 * 1.3); ctx.lineTo(W / 2 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1 * 1.3); }
    ctx.stroke();
  }
  ctx.restore();
  ctx.drawImage(vigCv, 0, 0, W, H);
  if (flash > 0.01 && !RM) { var fg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75); fg.addColorStop(0, 'rgba(255,255,255,0)'); fg.addColorStop(1, 'rgba(255,240,180,' + clamp(flash, 0, 0.7) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (i = 0; i < NPOP; i++) {
    var q = pop[i]; if (!q.on) continue; var sc2 = 1 + Math.max(0, q.l - 0.85) * 3; ctx.globalAlpha = clamp(q.l * 2.5, 0, 1);
    ctx.font = '800 ' + Math.round(q.s * sc2 * (W < 420 ? 1 : 1.2)) + 'px Cairo,Tahoma,Arial,sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,40,100,.75)'; ctx.strokeText(q.txt, q.x, q.y); ctx.fillStyle = q.c; ctx.fillText(q.txt, q.x, q.y);
  }
  ctx.globalAlpha = 1;
}
function render() {
  var W = cam.W, H = cam.H, sx = 0, sy = 0;
  if (shake > 0.2 && !RM) { sx = (rnd() - 0.5) * shake; sy = (rnd() - 0.5) * shake; }
  ctx.save(); ctx.translate(sx, sy);
  if (!RM && state !== 'menu') { var roll = -P.tilt * SK(0.016); ctx.translate(W / 2, H * 0.6); ctx.rotate(roll); ctx.translate(-W / 2, -H * 0.6); }
  A.theme(phase); sceneX.time = time; sceneX.night = T.night; A.drawSky(ctx, cam, T, time); A.drawMountains(ctx, cam, T); A.drawGround(ctx, cam, T, trav, segs.length ? zoneAtZ : null);
  var FX = SR.fx; if (FX) { FX.groundTex(ctx, cam, T, trav, segs.length ? zoneAtZ : null); if (state !== 'menu') FX.trailDraw(ctx, cam, trav, ZP, T); }
  if (tun > 0.01) {
    var tv = 255 - 185 * tun; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(' + (tv | 0) + ',' + ((tv + 6) | 0) + ',' + Math.min(255, (tv + 28) | 0) + ')'; ctx.fillRect(-10, -10, W + 20, H + 20); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(8,12,30,' + (0.88 * tun) + ')'; ctx.fillRect(-10, -10, W + 20, cam.hor + 12);
  }
  dl.length = 0;
  var i, e;
  for (i = 0; i < NSC; i++) { e = sc[i]; if (e.on) { e._s = true; dl.push(e); } }
  for (i = 0; i < NTH; i++) { e = th[i]; if (e.on) { e._s = false; dl.push(e); } }
  dl.sort(byZ);
  var n = dl.length, k = 0;
  for (; k < n && dl[k].z > ZP; k++) drawEntity(dl[k], dl[k]._s);
  if (FX) FX.haze(ctx, cam, T);
  if (T.night > 0.03 || T.tint !== 'rgb(255,255,255)') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = T.tint; ctx.fillRect(-10, -10, W + 20, H + 20); ctx.globalCompositeOperation = 'source-over';
  }
  // coin & orb halos (glow)
  ctx.globalCompositeOperation = 'lighter';
  for (i = 0; i < k; i++) {
    e = dl[i]; if (e._s || (e.t !== TY.COIN && e.t !== TY.ORB) || e.z < 1) continue;
    var s = cam.f / e.z, x = cam.W / 2 + (e.x - cam.camX + cam.curveW(e.z)) * s, y = cam.hor + (cam.camH - e.y) * s, al = e.z > ZFAR - 16 ? clamp((ZFAR - e.z) / 16, 0, 1) : 1;
    ctx.globalAlpha = al * (T.night > 0.3 ? 0.9 : 0.5); A.drawHalo(ctx, e.t === TY.COIN ? 'gold' : 'blue', x, y, s * (e.t === TY.COIN ? 0.62 : 1.0), 1);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // hero
  var hs, hp = heroPos();
  if (state === 'dying' || state === 'over') {
    hs = heroState(); hs.crashed = true; hs.x = fall.x; hs.y = fall.y; hs.tilt = fall.rot; hs.sw = 1.05; hs.sh = 1; hs.flame = 0; hs.boost = 0; hs.grounded = false;
    softShadow(fall.x, fall.gy + 2, 52 * hs.k * 1.1, 11 * hs.k * 1.1, 0.3);
  } else {
    hs = heroState(); var sh = clamp(1 - P.y * 0.2, 0.45, 1); softShadow(hp.x + 6 * hs.k, hp.g + 2, 52 * hs.k * sh * 1.1, 12 * hs.k * sh * 1.1, 0.4 * sh);
  }
  var blinkInv = P.invuln > 0 && !P.shield && P.rocket <= 0 && state === 'run' && ((time * 14) | 0) % 2 === 0;
  if (!blinkInv) { A.drawHalo(ctx, 'white', hs.x, hs.y - 52 * hs.k, 92 * hs.k, 0.14 + T.night * 0.34 + tun * 0.3); A.hero(ctx, hs); }
  if (P.shield && state === 'run') A.bubble(ctx, hs.x, hs.y, hs.k * 1.1, 0.8 + Math.sin(time * 6) * 0.15, time);
  else if (shN() > 0 && state === 'run' && !blinkInv) A.bubble(ctx, hs.x, hs.y, hs.k * 1.1, 0.38 + Math.sin(time * 5) * 0.08, time);
  if (cub.on && state === 'run') A.cub(ctx, { x: cub.x, y: cub.y, k: hs.k * 0.82, t: time * (0.85 + speed / 70) });
  for (; k < n; k++) drawEntity(dl[k], dl[k]._s);
  // dizzy stars
  if (state === 'dying' || state === 'over') { for (i = 0; i < 3; i++) { var aa = time * 5 + i * TAU / 3; ctx.fillStyle = '#ffe066'; ctx.beginPath(); drawStarShape(fall.x + Math.cos(aa) * 36 * hs.k * 1.2, fall.y - 108 * hs.k + Math.sin(aa) * 8, 7 * hs.k * 1.1, aa); ctx.fill(); } }
  drawParticlesPass(false); drawParticlesPass(true); drawFlakes();
  if (boostAmt > 0.05 && !RM) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * boostAmt) + ')'; ctx.lineWidth = 2; ctx.beginPath();
    for (i = 0; i < 16; i++) { var ang = (i / 16) * TAU + time * 0.3, r0 = Math.min(W, H) * (0.4 + ((i * 37) % 10) / 40 + ((time * 2 + i * 0.37) % 1) * 0.1), r1 = r0 + 70 + boostAmt * 80; ctx.moveTo(W / 2 + Math.cos(ang) * r0, H * 0.5 + Math.sin(ang) * r0 * 1.3); ctx.lineTo(W / 2 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1 * 1.3); }
    ctx.stroke();
  }
  if (!RM && FX && FX.q >= 1 && state === 'run' && speed > 21) {
    var sl = clamp((speed - 21) / 14, 0, 1) * 0.5; ctx.strokeStyle = 'rgba(255,255,255,' + sl * 0.55 + ')'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (i = 0; i < 14; i++) { var u = ((time * 2.2 + i * 0.173) % 1), sd2 = i % 2 ? 1 : -1, ex = W / 2 + sd2 * W * (0.34 + ((i * 29) % 13) / 40), ey = H * (0.35 + ((i * 17) % 9) / 30); var k2 = 0.12 + u * 0.5; ctx.moveTo(W / 2 + (ex - W / 2) * k2 * 2, H * 0.4 + (ey - H * 0.4) * k2 * 2); ctx.lineTo(W / 2 + (ex - W / 2) * (k2 + 0.12) * 2, H * 0.4 + (ey - H * 0.4) * (k2 + 0.12) * 2); }
    ctx.stroke();
  }
  if (FX) FX.post(ctx, cam, T, time, speed);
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
var elSm = $('srSmHud'), elScore = $('srScore'), elCoin = $('srCoinN'), elCombo = $('srCombo'), elPw = $('srPw'), elCoinBox = $('srCoinBox');
function hudUpdate(dt) {
  if (state !== 'run') return;
  if (score !== hud.lastScore) { hud.lastScore = score; elScore.textContent = fmt(score); }
  if (elSm) { var sh = SUM && SR.summit ? SR.summit.live(save.best, { score: score, near: run.near, coins: run.coins, combo: run.bestCombo }, SUMST) : ''; if (sh !== hud.lastSm) { hud.lastSm = sh; elSm.innerHTML = sh; elSm.classList.toggle('on', !!sh); } }
  var cc = save.coins + run.coins; if (cc !== hud.lastCoins) { hud.lastCoins = cc; elCoin.textContent = fmt(run.coins); }
  if (hud.coinBump > 0) { hud.coinBump = Math.max(0, hud.coinBump - dt * 6); elCoinBox.style.transform = 'scale(' + (1 + hud.coinBump * 0.18) + ')'; }
  var cm = P.combo >= 2 ? mult() * 1000 + P.combo : 0; if (cm !== hud.lastCombo) { hud.lastCombo = cm; elCombo.textContent = P.combo >= 2 ? 'كومبو ×' + P.combo : ''; elCombo.classList.toggle('on', P.combo >= 2); }
  var pw = ''; if (P.shield) pw += 's'; if (P.magnet > 0) pw += 'm' + Math.ceil(P.magnet); if (P.dbl > 0) pw += 'd' + Math.ceil(P.dbl); if (P.rocket > 0) pw += 'r' + Math.ceil(P.rocket * 2); if (shN() > 0) pw += 'k' + shN();
  if (pw !== hud.lastPw) {
    hud.lastPw = pw; var h = '';
    if (P.rocket > 0) h += '<span class="sr-chip r">🚀</span>'; if (P.shield) h += '<span class="sr-chip s">🛡️</span>';
    if (P.magnet > 0) h += '<span class="sr-chip m">🧲 <i>' + Math.ceil(P.magnet) + '</i></span>'; if (P.dbl > 0) h += '<span class="sr-chip d">×2 <i>' + Math.ceil(P.dbl) + '</i></span>'; if (shN() > 0) h += '<span class="sr-chip k">🛡️ ×' + shN() + '</span>';
    elPw.innerHTML = h;
  }
}
var uiEls = { menu: $('srMenu'), pause: $('srPausePanel'), over: $('srOver'), shop: $('srShop'), revive: $('srRevive') }, hudEl = $('srHud'), curUI = '';
function setUI(name) {
  curUI = name;
  uiEls.menu.classList.toggle('on', name === 'menu'); uiEls.pause.classList.toggle('on', name === 'pause'); uiEls.over.classList.toggle('on', name === 'over'); uiEls.revive.classList.toggle('on', name === 'revive');
  if (name !== 'shop') uiEls.shop.classList.remove('on'); else uiEls.shop.classList.add('on');
  hudEl.classList.toggle('on', name === 'run' || name === 'pause');
  stage.setAttribute('data-ui', name);
  if (name === 'run') { hud.lastScore = hud.lastCoins = hud.lastCombo = -1; hud.lastSm = '#'; hud.lastPw = '#'; elScore.textContent = '0'; elCoin.textContent = '0'; elCombo.textContent = ''; elCombo.classList.remove('on'); elPw.innerHTML = ''; }
}
function updatePass() { var el = $('srPass'); if (el && CD) { var n = passCount(); el.innerHTML = '<b>🛂 جواز السفر</b><span>' + n + '/' + CD.list.length + '</span><div class="sr-mb"><i style="width:' + Math.round(n / CD.list.length * 100) + '%"></i></div>'; } }
function flag(cc) { try { return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65); } catch (e) { return ''; } }
var PMAPS = [['def', 'الافتراضية', 0], ['aurora', 'الشفق القطبي', 6500], ['gold', 'الغروب الذهبي', 16000], ['summit', 'قمة الجبل', 30000, 1]];
function nextGoal() { var e = $('srOvNext'); if (!e) return; var bst = 1e9, nm = '', i; for (i = 0; i < PMAPS.length; i++) if (PMAPS[i][2] > save.best && PMAPS[i][2] < bst) { bst = PMAPS[i][2]; nm = 'خريطة ' + PMAPS[i][1]; } for (i = 0; i < MSN; i++) if (MS[i][0] > save.best && MS[i][0] < bst) { bst = MS[i][0]; nm = 'مكافأة ' + fmt(MS[i][1]) + ' عملة'; break; } e.hidden = bst === 1e9 || save.best < bst * 0.3; if (!e.hidden) e.textContent = 'باقي ' + fmt(bst - save.best) + ' نقطة على ' + nm; }
function picksLeft() { return (save.best >= 6500 ? 3 : 0) + (save.best >= 16000 ? 5 : 0) - (+ld('sr_picks', 0) || 0); }
function curMap() { var m = ld('sr_map', 'def'), i; for (i = 0; i < PMAPS.length; i++) if (PMAPS[i][0] === m && !PMAPS[i][3] && save.best >= PMAPS[i][2]) return m; return 'def'; }
function applyMap() { if (A.setMap) A.setMap(SUM ? 'summit' + (SL || 1) : curMap()); }
function perkToast(pb, nbst) {
  var t = pb < 6500 && nbst >= 6500 ? '🗺️ خريطة «الشفق القطبي» + اختيار 3 دول لجواز السفر' : pb < 16000 && nbst >= 16000 ? '🗺️ خريطة «الغروب الذهبي» + اختيار 5 دول إضافية لجواز السفر' : pb < 30000 && nbst >= 30000 ? '🏔️ فُتحت «بعثة القمة»: عالم جبلي صعب بلا مدن — من القائمة الرئيسية' : pb < 40000 && nbst >= 40000 ? '🏔️ فُتحت خريطة «ممر العاصفة»' : pb < 50000 && nbst >= 50000 ? '🏔️ فُتحت خريطة «فوهة الجمر»' : pb < 60000 && nbst >= 60000 ? '🏔️ فُتحت خريطة «القمة السوداء»' : '';
  if (t) setTimeout(function () { AU.gift(); toast(t + ' — من 🛂 جواز السفر'); }, 4200);
}
function regionName(cc) { try { return new Intl.DisplayNames(['ar'], { type: 'region' }).of(cc) || cc; } catch (e) { return cc; } }
function perksHtml() {
  var cur = curMap(), h = '<div class="pk-h">🗺️ الخريطة</div><div class="pk-row">', i, m, left = picksLeft(), seen = {}, miss = {}, c, cc, k;
  for (i = 0; i < PMAPS.length; i++) { m = PMAPS[i]; if (m[3]) continue; h += save.best >= m[2] ? '<button type="button" class="pk-b' + (cur === m[0] ? ' on' : '') + '" data-map="' + m[0] + '">' + m[1] + '</button>' : '<span class="pk-b lock">🔒 ' + m[1] + ' · ' + fmt(m[2]) + '</span>'; }
  h += '</div><div class="pk-h">🎁 اختيار دول لإكمال الجواز</div>';
  for (i = 0; i < CD.list.length; i++) { c = CD.list[i]; if (!save.cities[c.cc + ':' + c.k]) miss[c.cc] = (miss[c.cc] || 0) + 1; }
  if (left > 0) {
    h += '<div class="pk-n">متبقّي لك ' + left + ' اختيار — اضغط على دولة لتختم كل مدنها</div><div class="pk-row cc">';
    for (cc in miss) h += '<button type="button" class="pk-b" data-cc="' + cc + '">' + flag(cc) + ' ' + regionName(cc) + ' (' + miss[cc] + ')</button>';
    if (!Object.keys(miss).length) h += '<span class="pk-n">جوازك مكتمل 🎉</span>';
    h += '</div>';
  } else h += '<div class="pk-n">عند ' + fmt(6500) + ' نقطة: 3 دول · عند ' + fmt(16000) + ': 5 دول</div>';
  if (SR.summit) h += SR.summit.html(save.best);
  return h;
}
function perkClick(e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
  var mp = b.getAttribute('data-map'), cc = b.getAttribute('data-cc'), i, c, n = 0;
  if (mp) { sv('sr_map', mp); applyMap(); AU.ui(); openPass(true); return; }
  if (cc && picksLeft() > 0) {
    for (i = 0; i < CD.list.length; i++) { c = CD.list[i]; if (c.cc === cc && !save.cities[c.cc + ':' + c.k]) { save.cities[c.cc + ':' + c.k] = 1; n++; } }
    if (!n) return; sv('sr_picks', (+ld('sr_picks', 0) || 0) + 1); persist(); AU.gift(); updatePass(); openPass(true); toast('🛂 ختمتَ ' + n + ' مدن من ' + regionName(cc));
  }
}
function openPass(quiet) {
  if (!CD) return; if (quiet !== true) AU.ui();
  var have = [], miss = [], i, c, n = CD.list.length; $('srPassX').innerHTML = perksHtml() + '<div class="pk-n" dir="rtl" style="margin-top:8px;opacity:.7">' + (SR.sync && SR.sync.diag ? SR.sync.diag() : '') + '</div>';
  for (i = 0; i < n; i++) { c = CD.list[i]; (save.cities[c.cc + ':' + c.k] ? have : miss).push(c); }
  $('srPassSum').textContent = 'زرتَ ' + have.length + ' من ' + n + ' مدينة · المتبقي ' + miss.length;
  function row(c, ok) { return '<li class="' + (ok ? 'yes' : 'no') + '"><span>' + flag(c.cc) + '</span><span>' + c.ar + '</span><span class="st">' + (ok ? 'ختم ✓' : 'لم تُزَر') + '</span></li>'; }
  var h = '';
  if (have.length) h += '<li class="hd">✅ مدن زرتها (' + have.length + ')</li>' + have.map(function (x) { return row(x, true); }).join('');
  if (miss.length) h += '<li class="hd">🧭 المتبقي (' + miss.length + ')</li>' + miss.map(function (x) { return row(x, false); }).join('');
  $('srPassList').innerHTML = h; $('srPassOv').classList.add('on');
}
function closePass() { AU.ui(); $('srPassOv').classList.remove('on'); }
function updateSummitBtn() {
  var b = $('srSummit'), pk = $('srSumPick'); if (!b) return; b.hidden = !(SR.summit && save.best >= 30000); if (pk) pk.hidden = b.hidden; if (b.hidden) return;
  var o = SR.summit.idx(save.best), c = SR.summit.pick(save.best), D = SR.summit.done(), h = '', i;
  b.innerHTML = '🏔️ ' + SR.summit.names[c] + ' · ' + ['صعبة', 'أصعب', 'صعبة جداً', 'الأقسى'][c] + (D[c] ? ' · إعادة ✓' : ' · مرحلة ' + (c + 1)) + '<small>' + (D[c] ? 'جائزتك أخذتها ✓' : 'الجائزة 🪙 ' + fmt(SR.summit.stages[c].r)) + '</small>';
  if (pk) { for (i = 0; i < 4; i++) h += '<button type="button" class="' + (i === c ? 'on ' : '') + (D[i] ? 'dn' : '') + '" data-st="' + i + '"' + (i >= o ? ' disabled' : '') + '>' + (i >= o ? '🔒' : i + 1) + (D[i] ? '✓' : '') + '<small>🪙 ' + (SR.summit.stages[i].r / 1000) + 'k</small></button>'; pk.innerHTML = h; }
}
function updateMenuStats() { updateSummitBtn(); updatePass(); if (SR.msn) SR.msn.render(); updateContinue(); $('srBest').textContent = fmt(save.best); $('srTotal').textContent = fmt(save.coins); updateShieldRow(); updateLivesRow(); updateGift(); }
var SHIELD_COST = 5000, SHIELD_MAX = 5, XS_MAX = 99;
function shN() { return save.shields + save.xs; }
function updateShieldRow() {
  var b = $('srShieldBuy'), full = save.shields >= SHIELD_MAX, poor = save.coins < SHIELD_COST;
  $('srShieldN').textContent = 'لديك ' + fmt(shN()); updateShieldUsd();
  b.innerHTML = full ? 'مكتمل ✓' : '<i class="sr-cd"></i><span>' + fmt(SHIELD_COST) + '</span>';
  b.disabled = full || poor; b.classList.toggle('dis', full || poor); b.classList.toggle('gold', !(full || poor));
  b.setAttribute('aria-label', full ? 'لديك الحد الأقصى من الدروع' : 'شراء درع احتياطي بـ ' + fmt(SHIELD_COST) + ' عملة');
}
function buyShield() {
  if (state !== 'menu' || save.shields >= SHIELD_MAX || save.coins < SHIELD_COST) { AU.tick(false); return; }
  save.coins -= SHIELD_COST; save.shields++; persist(); if (SR.sync) SR.sync.shield(SHIELD_COST); AU.buy(); updateMenuStats(); toast('تم شراء درع احتياطي 🛡️');
}

/* ---------- paid shield packs ---------- */
var SHIELD_PACKS = [
  { n: 1, usd: '$1', iap: 'sr_shield1', tier: 'sh1', link: 'https://alamawi7.gumroad.com/l/snowrush-shield1' },
  { n: 5, usd: '$3', iap: 'sr_shield5', tier: 'sh5', link: 'https://alamawi7.gumroad.com/l/snowrush-shield5' },
  { n: 10, usd: '$5', iap: 'sr_shield10', tier: 'sh10', link: 'https://alamawi7.gumroad.com/l/snowrush-shield10' }
], shPick = null;
(function () { var t = ld('sr_shpick', ''); SHIELD_PACKS.forEach(function (p) { if (p.tier === t) shPick = p; }); })();
function shUsdOk() { var nat = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); return nat ? !!iapP() : SHIELD_PACKS.every(function (p) { return !!p.link; }); }
function updateShieldUsd() { var b = $('srShieldUsd'); if (b) b.hidden = !shUsdOk(); }
function updateShieldsOv() {
  var ip = !!iapP(); if (ip) iapLoad();
  SHIELD_PACKS.forEach(function (p, i) { var b = $('srShPack' + i); if (b) b.textContent = (p.n === 1 ? 'درع واحد' : p.n + ' دروع') + ' — ' + ((ip && iapPrice[p.iap]) || p.usd); });
  $('srShKeyT').hidden = ip; $('srShN').textContent = fmt(shN());
}
function openShields() { AU.ui(); updateShieldsOv(); $('srShKey').hidden = !(shPick && !iapP()); ga('sr_shop_open', { place: 'shields' }); $('srShieldsOv').classList.add('on'); }
function closeShields() { AU.ui(); $('srShieldsOv').classList.remove('on'); }
function grantShields(n) { save.xs = Math.min(XS_MAX, save.xs + n); persist(); AU.buy(); updateShieldRow(); updateShieldsOv(); toast('تمت إضافة ' + n + ' ' + (n === 1 ? 'درع' : 'دروع') + ' 🛡️'); }
function buyShieldPack(i) {
  var p = SHIELD_PACKS[i]; shPick = p; if (!iapP()) sv('sr_shpick', p.tier);
  ga('sr_buy_click', { item: p.tier, via: iapP() ? 'iap' : 'web' });
  if (iapP()) { iapBuy(p.iap, function () { grantShields(p.n); }); return; }
  try { window.open(p.link, '_blank', 'noopener'); } catch (e) {} $('srShKey').hidden = false;
}
function redeemShields() {
  var inp = $('srShIn'), btn = $('srShRedeem'), key = inp.value.trim();
  if (!key) { toast('الصق المفتاح أولًا'); return; }
  if (!shPick) { toast('اختر الباقة التي اشتريتها أولًا'); return; }
  btn.disabled = true; ga('sr_key_submit', { item: shPick.tier });
  fetch('/api/sr-license', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key, tier: shPick.tier }) })
    .then(function (r) { return r.json().catch(function () { return { ok: false, err: 'net' }; }); })
    .then(function (d) {
      btn.disabled = false;
      if (d && d.ok) { ga('sr_key_success', { item: shPick.tier }); sv('sr_shpick', ''); inp.value = ''; grantShields(shPick.n); return; }
      ga('sr_key_fail', { item: shPick.tier, err: String(d && d.err || 'unknown').slice(0, 20) });
      var m = { invalid: 'المفتاح غير صحيح لهذه الباقة', used: 'هذا المفتاح استُخدم من قبل', refunded: 'هذا المفتاح غير صالح', format: 'شكل المفتاح غير صحيح' };
      toast((d && m[d.err]) || 'تعذّر التحقق، حاول لاحقًا'); AU.tick(false);
    })
    .catch(function () { btn.disabled = false; ga('sr_key_fail', { item: shPick.tier, err: 'net' }); toast('تعذّر الاتصال، حاول لاحقًا'); });
}

/* ---------- extra lives (paid) ---------- */
var LIVES_LINK = 'https://alamawi7.gumroad.com/l/snowrush-lives', LIVES_PACK = 10, LIVES_MAX = 99, LIVES_ON = true;
var IAP_IDS = { std: 'sr_outfit', royal: 'sr_royal', lives: 'sr_lives10' }, iapBusy = false, iapPrice = {}, iapLoaded = false;
function iapP() { var C = window.Capacitor; try { return C && C.isNativePlatform && C.isNativePlatform() && C.isPluginAvailable && C.isPluginAvailable('NativePurchases') ? C.Plugins.NativePurchases : null; } catch (e) { return null; } }
function iapLoad() {
  var P = iapP(); if (!P || iapLoaded) return; iapLoaded = true;
  P.getProducts({ productIdentifiers: [IAP_IDS.std, IAP_IDS.royal, IAP_IDS.lives].concat(SHIELD_PACKS.map(function (p) { return p.iap; })), productType: 'inapp' })
    .then(function (r) { (r.products || []).forEach(function (p) { iapPrice[p.identifier] = p.priceString; }); updateLivesRow(); updateShieldsOv(); if ($('srShop') && $('srShop').classList.contains('on')) renderShop(); })
    .catch(function () { iapLoaded = false; });
}
function iapBuy(pid, granted) {
  var P = iapP(); if (!P) { toast('الشراء غير متاح الآن'); AU.tick(false); return; }
  if (iapBusy) { toast('جارٍ فتح نافذة الشراء…'); return; } iapBusy = true; toast('جارٍ الاتصال بالمتجر، قد يستغرق بضع ثوانٍ…');
  var bt = setTimeout(function () { iapBusy = false; }, 45000);
  P.purchaseProduct({ productIdentifier: pid, productType: 'inapp', quantity: 1, isConsumable: true })
    .then(function () { clearTimeout(bt); iapBusy = false; granted(); })
    .catch(function (e) { clearTimeout(bt); iapBusy = false; var m = String(e && (e.message || e.code) || ''); if (!/cancel/i.test(m)) toast('تعذّر إتمام الشراء، حاول لاحقًا'); AU.tick(false); });
}
var COIN_PRICE = { std: 20000, royal: 60000 }, spendBusy = false;
function spendCoins(key, cost, done) {
  if (save.coins < cost) { toast('تحتاج إلى ' + fmt(cost - save.coins) + ' عملة أخرى'); AU.tick(false); return; }
  var sy = SR.sync;
  if (sy && sy.signedIn() && !sy.active()) { toast('انتظر لحظة حتى يُحمَّل حسابك'); AU.tick(false); return; }
  if (sy && sy.active()) {
    if (spendBusy) return; spendBusy = true;
    sy.spend(key, cost).then(function (ok) { spendBusy = false; if (ok) { save.coins -= cost; persist(); updateMenuStats(); done(); } else AU.tick(false); });
    return;
  }
  save.coins -= cost; persist(); updateMenuStats(); done();
}
function grantLives(n) { save.lives = Math.min(LIVES_MAX, save.lives + n); persist(); AU.buy(); updateLivesRow(); toast('تمت إضافة ' + n + ' فرص ♥'); }
function updateLivesRow() {
  var r = $('srLivesRow'); if (!r) return;
  var nat = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()), ip = !!iapP();
  r.hidden = !LIVES_ON; var usdOk = !nat || ip;
  if ($('srLivesBuy')) $('srLivesBuy').hidden = !usdOk; if ($('srLivesKeyT')) $('srLivesKeyT').hidden = !usdOk || ip;
  if (ip) { iapLoad(); if ($('srLivesBuy')) $('srLivesBuy').textContent = 'اشترِ 10 فرص — ' + (iapPrice[IAP_IDS.lives] || '$3'); }
  if ($('srLivesOpen2')) $('srLivesOpen2').hidden = r.hidden;
  $('srLivesCount').textContent = 'لديك ' + fmt(save.lives) + ' · كمّل من مكان السقوط';
  if ($('srLivesN')) $('srLivesN').textContent = fmt(save.lives);
}
function openLives() { AU.ui(); updateLivesRow(); $('srLivesKey').hidden = true; $('srLives').classList.add('on'); }
function closeLives() { AU.ui(); $('srLives').classList.remove('on'); }
function buyLives() { ga('sr_buy_click', { item: 'lives', via: iapP() ? 'iap' : 'web' }); if (iapP()) { iapBuy(IAP_IDS.lives, function () { grantLives(LIVES_PACK); }); return; } try { window.open(LIVES_LINK, '_blank', 'noopener'); } catch (e) {} $('srLivesKey').hidden = false; }
function redeemLives() {
  var inp = $('srLivesIn'), btn = $('srLivesRedeem'), key = inp.value.trim();
  if (!key) { toast('الصق المفتاح أولًا'); return; }
  btn.disabled = true; ga('sr_key_submit', { item: 'lives' });
  fetch('/api/sr-license', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key, tier: 'lives' }) })
    .then(function (r) { return r.json().catch(function () { return { ok: false, err: 'net' }; }); })
    .then(function (d) {
      btn.disabled = false;
      if (d && d.ok) { ga('sr_key_success', { item: 'lives' }); inp.value = ''; grantLives(Math.max(1, Math.min(50, +d.lives || LIVES_PACK))); return; }
      ga('sr_key_fail', { item: 'lives', err: String(d && d.err || 'unknown').slice(0, 20) });
      var m = { invalid: 'المفتاح غير صحيح، تأكد أنه لنفس نوع الطقم (عادي أو ملكي)', used: 'هذا المفتاح استُخدم من قبل. إن لم يُفتح الطقم راسلنا من صفحة اتصل بنا', refunded: 'هذا المفتاح غير صالح', format: 'شكل المفتاح غير صحيح' };
      toast((d && m[d.err]) || 'تعذّر التحقق، حاول لاحقًا'); AU.tick(false);
    })
    .catch(function () { btn.disabled = false; ga('sr_key_fail', { item: 'lives', err: 'net' }); toast('تعذّر الاتصال، حاول لاحقًا'); });
}
function offerRevive() { reviveOffer = true; reviveT = 6; $('srReviveGo').hidden = save.lives < 1; $('srReviveShield').hidden = shN() < 1; $('srReviveS').textContent = fmt(shN()); $('srReviveN').textContent = fmt(save.lives); $('srReviveT').textContent = '6'; setUI('revive'); }
function declineRevive() { if (!reviveOffer) return; reviveOffer = false; gameOver(); }
function doRevive(useShield) {
  if (!reviveOffer || (useShield ? shN() < 1 : save.lives < 1)) return;
  reviveOffer = false; if (useShield) { if (save.shields > 0) save.shields--; else save.xs--; } else save.lives--; persist();
  resetPlayer(); P.invuln = 2.6; state = 'run'; dieT = 0; timeScale = 1; tsHold = -1; speed = Math.max(9, Math.min(26, crashSpeed * 0.8)); flash = 0.35; shake = 0;
  th.forEach(function (e) { if (e.on && e.z < 36) e.on = false; });
  setUI('run'); AU.ui(); AU.startMusic(); AU.setIntensity(0.5); hud.dirty = true; last = performance.now();
  var h = heroPos(); if (useShield) popup('درع احتياطي! 🛡️', h.x, h.y - 130, '#7fd6ff', 32); else popup('فرصة ثانية! ♥', h.x, h.y - 130, '#ff7a9c', 32);
}

/* ---------- daily reward ---------- */
var LADDER = [100, 200, 300, 300, 300, 400, 500], dailyAuto = false;
function dayShield(d, i) { if (d !== 7) return false; return i && i.claimed && i.day === 7 ? !!daily.sh : save.shields < SHIELD_MAX; }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function todayStr() { if (DEV && window.__sr_today) return window.__sr_today; if (SR.sync && SR.sync.active()) return new Date().toISOString().slice(0, 10); var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function dayNum(x) { var p = x.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
function dailyInfo() {
  var eff = todayStr(); if (daily.max > eff) eff = daily.max; if (daily.last > eff) eff = daily.last;
  var claimed = daily.last === eff, day, reset = false;
  if (claimed) day = daily.streak || 1;
  else if (daily.last && dayNum(eff) - dayNum(daily.last) === 1) day = daily.streak % 7 + 1;
  else { day = 1; reset = !!daily.last; }
  return { eff: eff, claimed: claimed, day: day, reset: reset, reward: LADDER[day - 1], gotShield: claimed && !!daily.sh };
}
function saveDaily() { sv('sr_daily', JSON.stringify(daily)); }
function updateGift() { var b = $('srGiftBtn'), i = dailyInfo(); if (i.eff > daily.max) { daily.max = i.eff; saveDaily(); } b.classList.toggle('done', i.claimed); }
function renderDaily(burst) {
  var i = dailyInfo(), host = $('srDays'), html = '';
  for (var d = 1; d <= 7; d++) {
    var done = d < i.day || (d === i.day && i.claimed);
    html += '<div class="sr-day' + (done ? ' past' : '') + (d === i.day ? ' cur' : '') + (d === 7 ? ' d7' : '') + '">' + (done ? '<span class="ck">✓</span>' : '') + '<small>اليوم ' + d + '</small><b>' + (dayShield(d, i) ? '🛡️ درع' : '<i class="sr-cd"></i>' + fmt(LADDER[d - 1])) + '</b></div>';
  }
  host.innerHTML = html;
  $('srDLead').textContent = i.claimed ? 'استلمت مكافأة اليوم! عُد غداً لتحصل على ' + (i.day % 7 === 6 && save.shields < SHIELD_MAX ? 'درع احتياطي هدية 🛡️' : fmt(LADDER[i.day % 7]) + ' عملة') + '.' : i.reset ? 'انقطعت سلسلتك فنبدأ من اليوم الأول. ادخل كل يوم لتزداد المكافأة!' : i.day > 1 ? 'سلسلتك ' + (i.day - 1) + ' أيام. ادخل كل يوم ولا تفوّت يوماً!' : 'ادخل كل يوم لتزداد مكافأتك. إن فاتك يوم تبدأ السلسلة من جديد.';
  var cb = $('srClaim'); cb.disabled = i.claimed; cb.classList.toggle('dis', i.claimed); cb.classList.toggle('go', !i.claimed); cb.textContent = i.claimed ? (burst ? 'تم الاستلام ' + (i.day === 7 && i.gotShield ? '🛡️' : '+' + fmt(i.reward)) + ' ✓' : 'تم الاستلام ✓') : 'استلم';
}
function openDaily() { AU.ensure(); AU.ui(); renderDaily(false); $('srDaily').classList.add('on'); }
function closeDaily() { $('srDaily').classList.remove('on'); AU.ui(); }
function claimDaily() {
  var i = dailyInfo(); if (i.claimed) return false;
  var sh = dayShield(i.day, i); if (sh) save.shields++; else save.coins += i.reward;
  daily.last = i.eff; daily.max = i.eff; daily.streak = i.day; daily.sh = sh ? 1 : 0; saveDaily(); persist(); if (SR.sync) SR.sync.claim(dayNum(i.eff), i.day, sh ? 0 : i.reward, sh); return { coins: sh ? 0 : i.reward, shield: sh };
}
function claimClick() {
  var r = claimDaily(); if (!r) return;
  AU.gift(); renderDaily(true); updateMenuStats();
  if (!RM) { var pn = $('srDaily').firstChild; for (var n = 0; n < 24; n++) { var c = document.createElement('i'); c.className = 'sr-bc sr-cd'; var a = rnd() * TAU, v = 90 + rnd() * 150; c.style.setProperty('--dx', Math.cos(a) * v + 'px'); c.style.setProperty('--dy', (Math.sin(a) * v - 40) + 'px'); c.style.animationDelay = (rnd() * 0.15) + 's'; pn.appendChild(c); setTimeout((function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(c), 1500); } }
}
function autoDaily() { if (dailyAuto || save.best < 1 || state !== 'menu' || curUI !== 'menu' || $('srBoard').classList.contains('on') || $('srRace').classList.contains('on')) return; var i = dailyInfo(); if (i.claimed) return; dailyAuto = true; openDaily(); }
var toastT = 0;
function toast(msg) { var t = $('srToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, Math.max(1800, msg.length * 55)); }

/* ---------- shop ---------- */
var shopTab = 'sled', shopFrom = 'menu', shopAnim = [], shopTimer = 0;
var SHOP = { sled: { list: A.SLEDS, p: 's' }, hat: { list: A.HATS, p: 'h' }, out: { list: A.OUTS, p: 'o' }, pen: { list: A.PENS, p: 'p' }, trl: { list: A.TRAILS, p: 't' } };
var UPG = [{ id: 'm', ic: '🧲', nm: 'مغناطيس أقوى', unit: 'ث', v: function (l) { return 9 + 2 * l; } }, { id: 'd', ic: '×2', nm: 'عملات مضاعفة أطول', unit: 'ث', v: function (l) { return 12 + 3 * l; } }, { id: 'r', ic: '🚀', nm: 'صاروخ أطول', unit: 'ث', v: function (l) { return 5.5 + 0.7 * l; } }, { id: 'p', ic: '✨', nm: 'طاقات أكثر', pre: 'تظهر أسرع بنسبة', unit: '٪', v: function (l) { return 8 * l; }, nw: 1 }, { id: 'b', ic: '🏁', nm: 'انطلاقة بمغناطيس', pre: 'مغناطيس أول الجولة', unit: 'ث', v: function (l) { return 2.5 * l; }, nw: 1 }, { id: 's', ic: '🛡️', nm: 'درع صامد', pre: 'حماية بعد كسر الدرع', unit: 'ث', v: function (l) { return 1.1 + 0.4 * l; }, nw: 1 }];
var UCOST = [500, 2000, 10000, 50000, 150000], LUX = 10000;
var TIERC = ['150,175,230', '150,200,255', '110,230,170', '190,130,255', '255,205,80'], ZOOM = { hat: [1.7, -90], out: [1.35, -62], sled: [1.15, -58], pen: [1.0, -62], trad: [1.2, -66] };
function shopTier(kind, idx) {
  if (!idx) return 0;
  if (kind === 'trad') return SR.trad.list[idx].royal ? 4 : 3;
  var cs = SHOP[kind].list[idx].cost; return cs <= 300 ? 1 : cs < 3000 ? 2 : cs < LUX ? 3 : 4;
}
function shopBg(c, w, h, tier, t) {
  var tc = TIERC[tier], g = c.createRadialGradient(w / 2, h * 0.55, 4, w / 2, h * 0.55, w * 0.62);
  g.addColorStop(0, 'rgba(' + tc + ',' + (tier ? 0.6 : 0.42) + ')'); g.addColorStop(1, 'rgba(' + tc + ',0.05)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (tier >= 3) {
    c.save(); c.translate(w / 2, h * 0.55); c.rotate(t * 0.3);
    for (var i = 0; i < 10; i++) { c.rotate(TAU / 10); c.fillStyle = 'rgba(' + tc + ',0.11)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w * 0.08, -w * 0.8); c.lineTo(w * 0.08, -w * 0.8); c.fill(); }
    c.restore();
  }
}
function shopStars(c, w, tier, t) {
  var s = w / 150;
  for (var i = 0; i < tier; i++) {
    var cx = (11 + i * 12) * s, cy = 12 * s, r = 5.2 * s; c.fillStyle = '#ffd54a'; c.strokeStyle = 'rgba(80,40,0,.55)'; c.lineWidth = 1.2 * s; c.beginPath();
    for (var q = 0; q < 10; q++) { var rr = q % 2 ? r * 0.45 : r, an = -Math.PI / 2 + q * Math.PI / 5; c[q ? 'lineTo' : 'moveTo'](cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
    c.closePath(); c.stroke(); c.fill();
  }
}
function shopSpark(c, w, h, tier, t) {
  var tc = TIERC[tier]; c.save(); c.globalCompositeOperation = 'lighter';
  for (var i = 0; i < 7; i++) {
    var ph = (t * 0.7 + i * 0.37) % 1, a = Math.sin(ph * Math.PI), x = w * (0.12 + ((i * 53) % 77) / 100 * 0.8), y = h * (0.12 + ((i * 37) % 71) / 100 * 0.7), r = (3 + (i % 3) * 1.6) * (w / 150) * a;
    c.fillStyle = 'rgba(255,255,255,' + (0.9 * a) + ')'; c.beginPath();
    c.moveTo(x, y - r * 2); c.lineTo(x + r * 0.45, y - r * 0.45); c.lineTo(x + r * 2, y); c.lineTo(x + r * 0.45, y + r * 0.45); c.lineTo(x, y + r * 2); c.lineTo(x - r * 0.45, y + r * 0.45); c.lineTo(x - r * 2, y); c.lineTo(x - r * 0.45, y - r * 0.45); c.closePath(); c.fill();
  }
  c.restore();
}
function shopPreview(cvs, kind, idx, t) {
  var c = cvs.getContext('2d'), w = cvs.width, h = cvs.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  var tier = shopTier(kind, idx); shopBg(c, w, h, tier, t == null ? 0.4 : t);
  var k = w / 150, tt = t == null ? 0.4 : t, hs = { x: w / 2, y: h - 14, k: k * 0.96, tilt: 0, sw: 1, sh: 1, t: tt, blink: 1, flap: 0.1, grounded: false, speedN: 0.2, flame: 0.3, boost: 0, sled: save.sled, hat: save.hat, out: save.out, pen: save.pen, trad: (kind === 'hat' || kind === 'out' || kind === 'pen') ? 0 : save.trad, lq: SR.fx ? SR.fx.q : 2, crashed: false };
  if (kind !== 'trl') hs[kind] = idx; else hs.y = h * 0.62;
  var zm = ZOOM[kind]; if (zm) { var K = hs.k * zm[0]; hs.k = K; hs.x = w / 2; hs.y = h * 0.5 - K * zm[1]; }
  if (kind === 'trl' && idx > 0) {
    var tr = A.TRAILS[idx], N = 22; if (tr.k === 1) c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < N; i++) {
      var u = ((tt * 0.8 + i / N) % 1), px = w / 2 + Math.sin(i * 2.7 + tt) * w * 0.15 * (0.4 + u), py = h * 0.6 + u * h * 0.36, r = (1 - u) * 6 * k + 1.2, col = tr.cols[i % tr.cols.length];
      c.globalAlpha = 1 - u * 0.9; c.fillStyle = col; c.beginPath();
      if (tr.k === 3) { c.moveTo(px, py + r * 0.35); c.bezierCurveTo(px - r * 1.1, py - r * 0.35, px - r * 0.5, py - r * 1.05, px, py - r * 0.4); c.bezierCurveTo(px + r * 0.5, py - r * 1.05, px + r * 1.1, py - r * 0.35, px, py + r * 0.35); }
      else if (tr.k === 1) { for (var q = 0; q < 8; q++) { var rr = q % 2 ? r * 0.38 : r * 1.2, an = q * Math.PI / 4; c[q ? 'lineTo' : 'moveTo'](px + Math.cos(an) * rr, py + Math.sin(an) * rr); } c.closePath(); }
      else c.arc(px, py, r, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  A.hero(c, hs);
  if (tier >= 3) shopSpark(c, w, h, tier, tt);
  shopStars(c, w, tier, tt);
}
function shopTick() {
  var t = performance.now() / 1000; for (var i = 0; i < shopAnim.length; i++) { var a = shopAnim[i]; if (a.cvs.isConnected !== false) shopPreview(a.cvs, a.kind, a.idx, t); }
}
function shopStop() { if (shopTimer) { clearInterval(shopTimer); shopTimer = 0; } shopAnim = []; }
function renderShop() {
  $('srShopCoins').textContent = fmt(save.coins); shopStop();
  document.querySelectorAll('.sr-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === shopTab); });
  var host = $('srShopGrid'); host.innerHTML = '';
  var onTab = document.querySelector('.sr-tab.on'); if (onTab && onTab.scrollIntoView) { try { onTab.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  if (shopTab === 'upg') { renderUpg(host); return; }
  if (shopTab === 'trad') { renderTrad(host); return; }
  var cat = SHOP[shopTab], list = cat.list;
  list.forEach(function (it, idx) {
    var key = cat.p + idx, usdItem = !save.owned[key] && !!save.usdOwn[key], owned = !!save.owned[key] || usdItem, eq = save[shopTab] === idx, poor = !owned && save.coins < it.cost, lux = it.cost >= LUX;
    var d = document.createElement('div'); d.className = 'sr-item t' + shopTier(shopTab, idx) + (eq ? ' eq' : '') + (lux ? ' lux' : '');
    var cvs = document.createElement('canvas'); cvs.width = 220; cvs.height = 220; d.appendChild(cvs);
    var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = it.name; d.appendChild(nm);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sr-btn sm' + (owned ? (eq ? ' ghost' : '') : (poor ? ' dis' : ' gold'));
    if (owned) b.textContent = eq ? 'مُفعَّل ✓' : 'استخدم'; else b.innerHTML = (poor ? '🔒 ' : '') + '<i class="sr-cd"></i>' + fmt(it.cost);
    b.addEventListener('click', function () {
      if (eq) return;
      if (!owned) { if (save.coins < it.cost) { toast('تحتاج إلى ' + fmt(it.cost - save.coins) + ' عملة أخرى'); AU.tick(false); return; } save.coins -= it.cost; save.owned[key] = 1; AU.buy(); if (SR.sync) SR.sync.buy(shopTab, key, idx, it.cost); }
      else { AU.ui(); if (usdItem) save.usdEq[shopTab] = idx; else { delete save.usdEq[shopTab]; if (SR.sync) SR.sync.equip(shopTab, idx); } }
      save[shopTab] = idx; persist(); updateMenuStats(); renderShop();
    });
    d.appendChild(b);
    if (!owned && iapP()) {
      var tr = it.cost >= 50000 ? 'royal' : 'std', ub = document.createElement('button'); ub.type = 'button'; ub.className = 'sr-btn sm usd'; ub.textContent = iapPrice[IAP_IDS[tr]] || (tr === 'royal' ? '$5' : '$2');
      ub.addEventListener('click', function () { ga('sr_buy_click', { item: tr, via: 'iap' }); iapBuy(IAP_IDS[tr], function () { save.usdOwn[key] = 1; save.usdEq[shopTab] = idx; save[shopTab] = idx; persist(); AU.buy(); toast('تم فتح ' + it.name); renderShop(); }); });
      d.appendChild(ub);
    }
    host.appendChild(d); shopPreview(cvs, shopTab, idx);
    if (shopTier(shopTab, idx) >= 3) shopAnim.push({ cvs: cvs, kind: shopTab, idx: idx });
  });
  if (shopAnim.length && !RM) shopTimer = setInterval(shopTick, 55);
}
var TRAD_NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
function buyTradCoins(it, idx) { var tier = it.royal ? 'royal' : 'std'; spendCoins('x_' + tier, COIN_PRICE[tier], function () { save.tradOwn[it.id] = 1; save.trad = idx; persist(); AU.buy(); toast('تم فتح زي ' + it.name); renderShop(); }); }
function buyTrad(it, idx) {
  ga('sr_buy_click', { item: it && it.royal ? 'royal' : 'std', via: iapP() ? 'iap' : 'web' });
  if (iapP()) { iapBuy(it && it.royal ? IAP_IDS.royal : IAP_IDS.std, function () { save.tradOwn[it.id] = 1; save.trad = idx; persist(); AU.buy(); toast('تم فتح زي ' + it.name); renderShop(); }); return; }
  var P = { link: it && it.royal ? SR.trad.pay.linkRoyal : SR.trad.pay.link };
  if (!P.link) { toast('الشراء غير مفعّل بعد — قريبًا'); AU.tick(false); return; }
  try { window.open(P.link, '_blank', 'noopener'); } catch (e) {}
  return true;
}
function redeemTrad(it, idx, key, btn) {
  if (!key) { toast('الصق المفتاح أولًا'); return; }
  btn.disabled = true; ga('sr_key_submit', { item: it.royal ? 'royal' : 'std' });
  fetch('/api/sr-license', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key, tier: it.royal ? 'royal' : 'std' }) })
    .then(function (r) { return r.json().catch(function () { return { ok: false, err: 'net' }; }); })
    .then(function (d) {
      btn.disabled = false;
      if (d && !d.ok) ga('sr_key_fail', { item: it.royal ? 'royal' : 'std', err: String(d.err || 'unknown').slice(0, 20) });
      if (d && d.ok) { ga('sr_key_success', { item: it.royal ? 'royal' : 'std' }); save.tradOwn[it.id] = 1; save.trad = idx; persist(); AU.ui(); toast('تم فتح زي ' + it.name); renderShop(); return; }
      var m = { invalid: 'المفتاح غير صحيح', used: 'هذا المفتاح استُخدم من قبل', refunded: 'هذا المفتاح غير صالح', format: 'شكل المفتاح غير صحيح' };
      toast((d && m[d.err]) || 'تعذّر التحقق، حاول لاحقًا'); AU.tick(false);
    })
    .catch(function () { btn.disabled = false; ga('sr_key_fail', { item: it.royal ? 'royal' : 'std', err: 'net' }); toast('تعذّر الاتصال، حاول لاحقًا'); });
}
function renderTrad(host) {
  iapLoad();
  if (!TRAD_NATIVE && !iapP()) { var nt = document.createElement('div'); nt.className = 'sr-sec'; nt.style.cssText = 'font-size:12.5px;font-weight:700;color:#fff;margin:4px 0'; nt.textContent = 'دفع لمرة واحدة في تبويب جديد، ثم يصلك مفتاح بالبريد لفتح الطقم'; host.appendChild(nt); }
  SR.trad.list.forEach(function (it, idx) {
    var row = null;
    var owned = idx === 0 || !!save.tradOwn[it.id] || !!(SR.comm && SR.comm.has(it.id)), eq = save.trad === idx;
    if (it.royal && !SR.trad.list[idx - 1].royal) { var hd = document.createElement('div'); hd.className = 'sr-sec'; hd.textContent = '✦ الأطقم الملكية — ذهب وجواهر وعباءة ✦'; host.appendChild(hd); }
    var d = document.createElement('div'); d.className = 'sr-item t' + shopTier('trad', idx) + (eq ? ' eq' : '') + (idx ? ' lux' : '') + (it.royal ? ' royal' : '');
    var cvs = document.createElement('canvas'); cvs.width = 220; cvs.height = 220; d.appendChild(cvs);
    var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = it.name; d.appendChild(nm);
    var sb = document.createElement('div'); sb.className = 'sb'; sb.textContent = it.sub; d.appendChild(sb);
    var tier = it.royal ? 'royal' : 'std', cp = COIN_PRICE[tier], usdOk = !TRAD_NATIVE || iapP();
    var b = document.createElement('div'); b.className = 'sr-pay';
    if (owned) {
      var ub = document.createElement('button'); ub.type = 'button'; ub.className = 'sr-btn sm' + (eq ? ' ghost' : ''); ub.textContent = eq ? 'مُفعَّل ✓' : 'استخدم';
      ub.addEventListener('click', function () { if (eq) return; AU.ui(); save.trad = idx; persist(); renderShop(); });
      b.appendChild(ub);
      if (idx > 0 && !save.tradOwn[it.id] && SR.comm) d.appendChild(SR.comm.badge());
    } else {
      var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'sr-btn sm ' + (save.coins >= cp ? 'gold' : 'dis'); cb.innerHTML = (save.coins >= cp ? '' : '🔒 ') + '<i class="sr-cd"></i>' + fmt(cp);
      cb.addEventListener('click', function () { buyTradCoins(it, idx); }); b.appendChild(cb);
      if (usdOk) {
        var db = document.createElement('button'); db.type = 'button'; db.className = 'sr-btn sm usd'; db.textContent = (iapP() && iapPrice[IAP_IDS[tier]]) || 'اشترِ ‎$' + it.usd;
        db.addEventListener('click', function () { if (buyTrad(it, idx) && row) { row.hidden = false; var ki = row.querySelector('input'); if (ki) ki.focus(); } }); b.appendChild(db);
      }
    }
    d.appendChild(b);
    if (!owned && !TRAD_NATIVE && usdOk) {
      row = document.createElement('div'); row.className = 'sr-key'; row.hidden = true;
      var inp = document.createElement('input'); inp.type = 'text'; inp.placeholder = 'الصق المفتاح هنا'; inp.setAttribute('dir', 'ltr'); inp.autocomplete = 'off'; inp.maxLength = 64;
      var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'sr-btn sm'; ok.textContent = 'تفعيل';
      ok.addEventListener('click', function () { redeemTrad(it, idx, inp.value.trim(), ok); });
      var hn = document.createElement('div'); hn.className = 'sr-hint'; hn.innerHTML = 'بعد الشراء يصلك مفتاح بالبريد. الصقه هنا.<br>إن لم يصلك البريد فافحص البريد المزعج'; row.appendChild(hn);
      row.appendChild(inp); row.appendChild(ok);
      var hk = document.createElement('button'); hk.type = 'button'; hk.className = 'sr-lnk'; hk.textContent = 'عندي مفتاح';
      hk.addEventListener('click', function () { row.hidden = !row.hidden; if (!row.hidden) inp.focus(); });
      d.appendChild(hk); d.appendChild(row);
    }
    host.appendChild(d); shopPreview(cvs, 'trad', idx);
    if (it.royal) shopAnim.push({ cvs: cvs, kind: 'trad', idx: idx });
  });
  if (shopAnim.length && !RM) shopTimer = setInterval(shopTick, 55);
}
function renderUpg(host) {
  var r2 = !SR.sync || SR.sync.rules2();
  UPG.forEach(function (u) {
    var lv = save.upg[u.id], full = lv >= 5, cost = UCOST[Math.min(lv, 4)], poor = save.coins < cost, hold = u.nw && !r2;
    var d = document.createElement('div'); d.className = 'sr-item sr-up' + (full ? ' eq' : '');
    var cur = u.v(lv), nxt = u.v(Math.min(5, lv + 1)), rd = function (x) { return Math.round(x * 10) / 10; };
    var pips = ''; for (var i = 0; i < 5; i++) pips += '<i' + (i < lv ? ' class="on"' : '') + '></i>';
    d.innerHTML = '<div class="ic">' + u.ic + '</div><div class="tx"><div class="nm">' + u.nm + '</div><div class="sr-pips">' + pips + '</div><small>' + (u.pre || 'المدة الآن') + ' ' + rd(cur) + ' ' + u.unit + (full ? ' · أقصى مستوى' : ' ← ' + rd(nxt) + ' ' + u.unit) + '</small></div>';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sr-btn sm ' + (full ? 'ghost' : hold || poor ? 'dis' : 'gold');
    if (full) b.textContent = '✓'; else if (hold) b.textContent = 'قريبًا'; else b.innerHTML = (poor ? '🔒 ' : '') + '<i class="sr-cd"></i>' + fmt(cost);
    b.addEventListener('click', function () {
      if (full || hold) return; if (save.coins < cost) { toast('تحتاج إلى ' + fmt(cost - save.coins) + ' عملة أخرى'); AU.tick(false); return; }
      save.coins -= cost; save.upg[u.id]++; persist(); AU.buy(); if (SR.sync) SR.sync.upgrade(u.id, cost); updateMenuStats(); renderShop();
    });
    d.appendChild(b); host.appendChild(d);
  });
}
function openShop(from) { ga('sr_shop_open', { place: from || 'menu' }); shopFrom = from; AU.ensure(); AU.ui(); renderShop(); setUI('shop'); }
function closeShop() { shopStop(); AU.ui(); setUI(shopFrom === 'over' ? 'over' : 'menu'); updateMenuStats(); }

/* ---------- share ---------- */
function shareScore() {
  if (SR.beat) { SR.beat.share(lastShare); return; }
  var url = 'https://adawati.space/jo/games/snow-rush/', txt = SRI.t('🐧 في لعبة «انزلاق الثلج» وصلت إلى ') + fmt(lastShare) + SRI.t(' نقطة! هل تستطيع تجاوزي؟');
  if (navigator.share) { navigator.share({ title: SRI.t('انزلاق الثلج'), text: txt, url: url }).catch(function () {}); return; }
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
  if ((e.target && e.target.tagName === 'INPUT') || $('srBoard').classList.contains('on') || $('srRace').classList.contains('on')) return;
  AU.ensure();
  if ($('srDaily').classList.contains('on')) { if (k === 'Escape') closeDaily(); else if (k === 'Enter' && !dailyInfo().claimed) claimClick(); return; }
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
bind('srPlay', freshRun); bind('srSummit', summitRun); var spk = $('srSumPick'); if (spk) spk.addEventListener('click', function (ev) { var t = ev.target.closest && ev.target.closest('button[data-st]'); if (!t || t.disabled) return; SR.summit.setSel(+t.getAttribute('data-st'), save.best); updateSummitBtn(); }); bind('srContinue', resumeSnap); bind('srAgain', startRun); bind('srShopBtn', function () { openShop('menu'); }); bind('srShopBtn2', function () { openShop('over'); }); bind('srShopClose', closeShop); bind('srShopBack', closeShop);
bind('srGiftBtn', openDaily); bind('srPass', openPass); $('srPassX').addEventListener('click', perkClick); applyMap(); bind('srPassClose', closePass); bind('srClaim', claimClick); bind('srDailyClose', closeDaily); bind('srShieldBuy', buyShield); bind('srShieldUsd', openShields); bind('srShieldsClose', closeShields); bind('srShPack0', function () { buyShieldPack(0); }); bind('srShPack1', function () { buyShieldPack(1); }); bind('srShPack2', function () { buyShieldPack(2); }); bind('srShKeyT', function () { var k = $('srShKey'); k.hidden = !k.hidden; }); bind('srShRedeem', redeemShields); bind('srLivesOpen', openLives); bind('srLivesOpen2', openLives); bind('srLivesClose', closeLives); bind('srLivesBuy', buyLives); bind('srLivesKeyT', function () { var k = $('srLivesKey'); k.hidden = !k.hidden; }); bind('srLivesRedeem', redeemLives); bind('srReviveGo', function () { doRevive(false); }); bind('srReviveShield', function () { doRevive(true); }); bind('srReviveNo', declineRevive);
bind('srPauseBtn', function () { pause(true); }); bind('srBoostBtn', function () { boostGo(2); }); bind('srBoostBtn15', function () { boostGo(1.5); }); bind('srResume', function () { pause(false); }); bind('srRestart', freshRun); bind('srCalm', function () { CALM = !CALM; try { localStorage.setItem('sr_calm', CALM ? '1' : '0'); } catch (e) {} syncCalm(); });
function syncCalm() { var b = $('srCalm'); if (b) { b.textContent = CALM ? 'تقليل الاهتزاز: مفعّل' : 'تقليل الاهتزاز: متوقف'; b.setAttribute('aria-pressed', CALM ? 'true' : 'false'); } } syncCalm();
bind('srHome', function () { AU.ui(); AU.stopMusic(); toMenu(); AU.startMusic(); }); bind('srHome2', function () { AU.ui(); toMenu(); }); bind('srShare', shareScore);
document.querySelectorAll('.sr-mute').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); AU.ensure(); toggleMute(); AU.ui(); }); });
document.querySelectorAll('.sr-tab').forEach(function (b) { b.addEventListener('click', function () { shopTab = b.getAttribute('data-tab'); AU.ui(); renderShop(); }); });
document.addEventListener('visibilitychange', function () { if (document.hidden && state === 'run') { if (!paused) pause(true); else snapSave(); } });
window.addEventListener('pagehide', function () { if (state === 'run') snapSave(); });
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

/* ---------- sim (dev) ---------- */
function simBot() {
  if (state !== 'run') return;
  var LA = Math.max(10, speed * 0.55), info = [], L, i, e;
  for (L = -1; L <= 1; L++) {
    var dist = 99, act = '';
    for (i = 0; i < NTH; i++) {
      e = th[i]; if (!e.on || (e.t >= TY.COIN && e.t !== TY.BALL && e.t !== TY.DINO && e.t !== TY.SX) || e.t === TY.RAMP || (e.t === TY.SX && OB.k[e.kind].role === 'deco')) continue;
      var dz = e.z - ZP, lat = Math.abs(e.x - L * LW), mv = e.t === TY.YETI || e.t === TY.BEAR || e.t === TY.BALL || e.t === TY.DINO || (e.t === TY.SX && !!OB.k[e.kind].m);
      if (lat > (mv ? 1.15 : 0.8) || dz < -0.9 || dz > LA * 1.7) continue;
      if (dz < dist) { dist = dz; var sr = e.t === TY.SX ? OB.k[e.kind].role : ''; act = e.t === TY.ROCK || sr === 'low' ? 'j' : e.t === TY.BAR || sr === 'ovh' ? 's' : 'x'; }
    }
    info[L + 1] = { d: dist, a: act };
  }
  var cur = info[P.lane + 1];
  if (cur.a === 'x' && cur.d < LA * 1.4) {
    var best = P.lane, bv = -1;
    [-1, 0, 1].forEach(function (l2) { if (Math.abs(l2 - P.lane) > 1) return; var v = info[l2 + 1].a === 'x' ? info[l2 + 1].d : 60 + (info[l2 + 1].a ? 0 : 30) + (l2 === P.lane ? 0 : 1); if (v > bv) { bv = v; best = l2; } });
    if (best !== P.lane) moveLane(best - P.lane);
  } else if (cur.a === 'j' && cur.d < speed * 0.22 && P.grounded) jump();
  else if (cur.a === 's' && cur.d < speed * 0.2 && P.grounded) slide();
  else if (cur.a === 'j' && cur.d < 3) { var alt = [-1, 0, 1].filter(function (l3) { return Math.abs(l3 - P.lane) === 1 && info[l3 + 1].a !== 'x'; })[0]; if (alt != null && !P.grounded) moveLane(alt - P.lane); }
}
function simRun(secs, god) {
  var cps = [0, 15, 30, 45, 60, 90, 120, 150, 180, 240], rows = [], ci = 0, prev = { haz: 0, mov: 0, coin: 0, t: 0, hits: 0 }, dtS = 1 / 60;
  window.__god = !!god; startRun(); spawnN.haz = spawnN.mov = spawnN.coin = 0; simHits = 0;
  for (var st = 0; st < secs * 60; st++) {
    simBot(); update(dtS); frameSink();
    if (state !== 'run') { rows.push({ t: +runT.toFixed(1), died: true, tier: tier }); break; }
    if (ci < cps.length && runT >= cps[ci]) {
      var win = Math.max(0.001, runT - prev.t), ahead = 0, mov = 0, coinsAhead = 0;
      for (var i = 0; i < NTH; i++) { var e = th[i]; if (!e.on || e.z < ZP || e.z > ZP + 60) continue; if (e.t === TY.COIN) coinsAhead++; else if (e.t !== TY.RAMP) { ahead++; if (e.t >= TY.YETI) mov++; } }
      rows.push({ t: cps[ci], tier: tier, speed: +speed.toFixed(1), D: +D().toFixed(2), gapS: +gapSec().toFixed(2), rowM: +rowGap().toFixed(1), hazPerS: +((spawnN.haz - prev.haz) / win).toFixed(2), movPerS: +((spawnN.mov - prev.mov) / win).toFixed(2), coinPerS: +((spawnN.coin - prev.coin) / win).toFixed(2), hazAhead60m: ahead, movAhead: mov, coinsAhead: coinsAhead, hits: simHits - prev.hits });
      prev = { haz: spawnN.haz, mov: spawnN.mov, coin: spawnN.coin, t: runT, hits: simHits }; ci++;
    }
  }
  window.__god = false; return rows;
}
function frameSink() { if (state === 'run') { P.coyote = Math.max(P.coyote, 0); } }

/* ---------- loop ---------- */
var slowT = 0, last = performance.now(), fpsN = 0, fpsT = 0, fps = 60;
function frame(now) {
  requestAnimationFrame(frame);
  var rdt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; fpsN++; fpsT += rdt; if (fpsT > 1) { fps = fpsN / fpsT; fpsN = 0; fpsT = 0; }
  if (!paused && !(DEV && window.__freeze)) { update(rdt); if (state === 'run' && SR.fx) SR.fx.tick(rdt); }
  heroTurn = state === 'run' ? Math.min(1, heroTurn + rdt / 0.4) : 0;
  if (GLON && state === 'run' && SR.fx && SR.fx.q === 0 && !GLQ) { if (rdt > 0.036) slowT += rdt; else slowT = Math.max(0, slowT - rdt * 3); if (slowT > 12) glFail('slow'); }
  if (GLON) renderGL(); else render();
}
if (SR.real) SR.real.start(); if (SR.fx) { var qm = /[?&]q=([012])/.exec(location.search); SR.fx.init(); if (qm) { SR.fx.q = SR.fx.max = +qm[1]; } if (GLQ) SR.fx.tick = function () {}; SR.fx.onChange = function () { resize(); }; }
function applyServer(s) {
  var d = s.dailyDay ? new Date(s.dailyDay * 864e5).toISOString().slice(0, 10) : '', ok = Object.keys(s.owned), same = save.coins === s.coins && save.ms === s.ms && save.best === s.best && save.shields === s.shields && daily.last === d && daily.streak === s.dailyStreak && Object.keys(save.owned).length === ok.length && ok.every(function (k) { return save.owned[k]; });
  ['sled', 'hat', 'out', 'pen', 'trl'].forEach(function (k) { if (save[k] !== s[k]) same = false; }); ['m', 'd', 'r', 'p', 'b', 's'].forEach(function (k) { if (save.upg[k] !== s.upg[k]) same = false; });
  if (same) return;
  save.coins = s.coins; save.ms = s.ms; save.best = s.best; save.shields = s.shields; ['sled', 'hat', 'out', 'pen', 'trl'].forEach(function (k) { save[k] = s[k]; });
  save.owned = {}; ok.forEach(function (k) { save.owned[k] = 1; }); save.upg = { m: s.upg.m, d: s.upg.d, r: s.upg.r, p: s.upg.p, b: s.upg.b, s: s.upg.s };
  for (var ek in save.usdEq) save[ek] = save.usdEq[ek];
  daily.last = d; daily.max = d; daily.streak = s.dailyStreak; saveDaily(); persist(); updateMenuStats();
  if (curUI === 'shop') renderShop(); if ($('srDaily').classList.contains('on')) renderDaily(false);
}
setTimeout(iapLoad, 1200);
if (SR.sync) setTimeout(function () { SR.sync.init({ local: function () { return { coins: save.coins, ms: save.ms, best: save.best, shields: save.shields, sled: save.sled, hat: save.hat, out: save.out, pen: save.pen, trl: save.trl, owned: save.owned, upg: save.upg }; }, apply: applyServer, canApply: function () { return state !== 'run' && state !== 'dying'; }, toast: toast, bonus: function (n) { save.coins += n; persist(); updateMenuStats(); } }); }, DEV ? 300 : 2500);
syncMute(); resize(); toMenu(); updateMenuStats();
$('srMenuHint').textContent = COARSE ? 'اسحب يميناً ويساراً لتغيير المسار · اسحب للأعلى أو اضغط للقفز · اسحب للأسفل للانزلاق' : 'الأسهم أو A / D لتغيير المسار · ↑ أو المسافة للقفز · ↓ للانزلاق · P للإيقاف';
requestAnimationFrame(frame);
SR.game = { grantRef: function (xs, lives) { save.xs = Math.min(XS_MAX, save.xs + xs); save.lives = Math.min(LIVES_MAX, save.lives + lives); persist(); AU.buy(); updateShieldRow(); updateLivesRow(); updateMenuStats(); }, startRace: startRace, toMenu: function () { AU.ensure(); toMenu(); }, score: function () { return Math.floor(run.sd + run.bonus + run.coins * 10); }, running: function () { return state === 'run'; }, isRace: function () { return !!raceSeed; } };
window.__sr = DEV ? { sx: function (k, x, z) { return sxAdd(k, x, z); }, get ev() { return ev; }, get ST() { return ST; }, bot: simBot, boost: boost, ball: function (x, z) { return addThing(TY.BALL, x || 0, z || 24); }, get gl() { return GLON; }, get state() { return state; }, get score() { return score; }, get fps() { return fps; }, P: P, th: th, run: run, cam: cam, save: save, set god(v) { window.__god = v; }, start: startRun, jump: jump, slide: slide, lane: moveLane, get trav() { return trav; }, set trav(v) { trav = v; }, get paused() { return paused; }, seg: function (k, a) { segs.length = 0; newSeg(k); if (a != null) { var q = segs[0]; q.b = a + q.L; q.a = a; } return segs[0] && segs[0].kind; }, get tun() { return tun; }, get nseg() { return segs.length; }, get nsc() { return sc.filter(function (e) { return e.on; }).length; }, get speed() { return speed; }, get tier() { return tier; }, sc: sc, get city() { return cityIdx; }, set city(v) { cityStart = cityIdx = v; }, get cityStart() { return cityStart; }, lm: function () { return spawnLandmark(ZFAR - 10); }, get runT() { return runT; }, set runT(v) { runT = v; }, get cub() { return cub; }, update: update, sim: simRun, over: function (sc, c) { score = sc; run.coins = c; gameOver(); }, daily: { info: dailyInfo, claim: claimDaily, data: daily, setToday: function (v) { window.__sr_today = v; }, open: function () { renderDaily(false); $('srDaily').classList.add('on'); }, claimClick: claimClick, upd: updateMenuStats } } : { get fps() { return fps; } };
})(window.SR = window.SR || {});
