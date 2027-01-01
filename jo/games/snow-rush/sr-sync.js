(function (SR) {
'use strict';
var DEV = /[?&]dev=1/.test(location.search);
var COL = 'snowrush_users';
var CHEAP = ['s0','s1','s2','s3','s4','s5','s6','s7','s8','s9','h0','h1','h2','h3','h4','h5','h6','o0','o1','o2','o3','p0','p1','p2','p3','t0','t1','t2','t3'];
var MS = [[3000,50],[5000,100],[10000,200],[15000,250],[20000,500],[25000,750],[30000,10000],[35000,11000],[40000,12000],[45000,13000],[50000,14000],[55000,15000],[60000,16500],[65000,18000],[70000,19500],[75000,21000],[80000,22000],[85000,23000],[90000,24000],[95000,24500],[100000,25000],[150000,35000],[200000,50000]];
SR.MS = MS;
SR.MSX = function (i) { return MS[i] && MS[i][0] >= 30000 ? MS[i][1] : 0; };
function msxSum(a, b) { var t = 0; for (var i = a; i < b; i++) t += SR.MSX(i); return t; }
function flagGet(k) { try { return localStorage.getItem(k); } catch (e) { return '1'; } }
function flagSet(k) { try { localStorage.setItem(k, '1'); } catch (e) {} }
var CAP = { coins: 30000, best: 30000, shields: 5, upg: 3 };
var H = null, uid = '', ref = null, srv = null, runAtL = 0, blocked = false, inited = false, dirty = false, runAtS = 0, owedT = 0, lastErr = '';
var q = Promise.resolve(), pending = 0, subs = [], opTag = '?';

function now() { return Date.now(); }
function ts() { return window.firebase && firebase.firestore && firebase.firestore.FieldValue ? firebase.firestore.FieldValue.serverTimestamp() : { __ts: 1 }; }
function timeout(p, ms) {
  return new Promise(function (res, rej) { var t = setTimeout(function () { rej(new Error('timeout')); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); }); });
}
function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function int(v, lo, hi) { v = Math.floor(+v); if (!(v >= lo)) return lo; return v > hi ? hi : v; }
var OWNER = 'LHacwiPQgPUFeW7LCQBBP5rysQN2';
function owedGet() { try { var v = localStorage.getItem('sr_owed_' + uid); if (v === null) { v = uid === OWNER ? 47000 : 0; localStorage.setItem('sr_owed_' + uid, String(v)); } return Math.max(0, +v || 0); } catch (e) { return 0; } }
function owedSet(n) { try { localStorage.setItem('sr_owed_' + uid, String(Math.max(0, n | 0))); } catch (e) {} }
function emit() { subs.forEach(function (f) { try { f(); } catch (e) {} }); }

function norm(d) {
  var u = d.upg || {}, o = {}; for (var k in (d.owned || {})) o[k] = 1;
  return { coins: int(d.coins, 0, 1e12), best: int(d.best, 0, 500000), shields: int(d.shields, 0, 5), sled: int(d.sled, 0, 99), hat: int(d.hat, 0, 99), out: int(d.out, 0, 99), pen: int(d.pen, 0, 99), trl: int(d.trl, 0, 99),
    owned: o, upg: { m: int(u.m, 0, 5), d: int(u.d, 0, 5), r: int(u.r, 0, 5), p: int(u.p, 0, 5), b: int(u.b, 0, 5), s: int(u.s, 0, 5) }, rulesV: int(d.rulesV, 0, 9), dailyDay: int(d.dailyDay, 0, 1e7), dailyStreak: int(d.dailyStreak, 0, 7), ms: int(d.msIdx, 0, MS.length), refN: int(d.refN, 0, 10), refGot: !!d.refGot, igGot: !!d.igGot };
}
function buildCreate(l) {
  var owned = { s0: 1, h0: 1, o0: 1, p0: 1, t0: 1 }, capped = false;
  for (var k in (l.owned || {})) { if (CHEAP.indexOf(k) >= 0) owned[k] = 1; else capped = true; }
  function eq(p, v) { v = int(v, 0, 99); if (owned[p + v]) return v; capped = true; return 0; }
  function up(v) { v = int(v, 0, 5); if (v > CAP.upg) { capped = true; return CAP.upg; } return v; }
  var coins = int(l.coins, 0, 1e12), best = int(l.best, 0, 500000), sh = int(l.shields, 0, CAP.shields);
  if (coins > CAP.coins) { coins = CAP.coins; capped = true; }
  if (best > CAP.best) { best = CAP.best; capped = true; }
  var u = l.upg || {}, ms = int(l.ms, 0, MS.length); while (ms > 0 && MS[ms - 1][0] > best) ms--;
  return { capped: capped, doc: { coins: coins, best: best, shields: sh, sled: eq('s', l.sled), hat: eq('h', l.hat), out: eq('o', l.out), pen: eq('p', l.pen), trl: eq('t', l.trl),
    owned: owned, upg: { m: up(u.m), d: up(u.d), r: up(u.r) }, dailyDay: 0, dailyStreak: 0, lastBuy: '', msIdx: ms } };
}
function setPath(o, p, v) { var a = p.split('.'); for (var i = 0; i < a.length - 1; i++) { if (!o[a[i]] || typeof o[a[i]] !== 'object') o[a[i]] = {}; o = o[a[i]]; } o[a[a.length - 1]] = v; }

function apply(force) { if (srv && H && (force || H.canApply())) { dirty = false; H.apply(srv); } else dirty = true; }
function resync() {
  if (!ref) return Promise.resolve();
  return timeout(ref.get(), 12000).then(function (s) { if (s.exists) { srv = norm(s.data()); runAtL = now(); apply(); } emit(); }, function () {});
}
function fail(e, tag) {
  var c = e && (e.code || e.message) || '?'; lastErr = tag + ':' + String(c).replace('permission-denied', 'denied'); try { console.warn('[sr-sync]', tag, c, e); } catch (x) {}
  if (H) H.toast('تعذّر حفظ تقدّمك، حدّثنا حالتك من الحساب (' + tag + ': ' + String(c).replace('permission-denied', 'denied') + ')');
  return resync();
}
function enqueue(fn) {
  if (!uid) return Promise.resolve();
  pending++; var tag = opTag;
  q = q.then(function () { return srv ? fn() : null; }).catch(function (e) { return fail(e, tag); }).then(function () { pending--; if (!pending && dirty) apply(); emit(); });
  return q;
}
function commit(f) {
  var u = {}; for (var k in f) u[k] = f[k]; u.updatedAt = ts();
  return timeout(ref.update(u), 12000).then(function () { var t = now(); for (var k in f) { if (k === 'runAt') { runAtL = t; runAtS = t; } else setPath(srv, k, f[k]); } });
}

function commitB(f, fn) {
  var u = {}; for (var k in f) u[k] = f[k]; u.updatedAt = ts();
  var b = window.__srDb.batch(); b.update(ref, u); fn(b, window.__srDb);
  return timeout(b.commit(), 15000).then(function () { for (var k in f) setPath(srv, k, f[k]); dirty = true; });
}
function refOp(f, fn) {
  var ok = false;
  return enqueue(function () { var v; try { v = f(); } catch (e) { return null; } return commitB(v, fn).then(function () { ok = true; }, function () {}); }).then(function () { return ok; });
}

function onUser(u) {
  if (!u) { uid = ''; ref = null; srv = null; blocked = false; if (H && H.local && H.bonus && !flagGet('sr_msx_guest')) { flagSet('sr_msx_guest'); var gx = msxSum(0, int(H.local().ms, 0, MS.length)); if (gx > 0) { H.bonus(gx); H.toast('🏆 جوائز الإنجازات فوق ٣٠٬٠٠٠ صارت مضاعفة: +' + gx + ' عملة بأثر رجعي'); } } emit(); return; }
  if (u.uid === uid && srv) return;
  uid = u.uid; srv = null; blocked = false; ref = window.__srDb.collection(COL).doc(uid);
  timeout(ref.get(), 15000).then(function (s) {
    if (s.exists) { var sd = s.data(); srv = norm(sd); runAtL = now(); runAtS = sd.runAt && sd.runAt.toMillis ? sd.runAt.toMillis() : 0; apply(); var rk = 'sr_msx_' + uid; if (!flagGet(rk)) { flagSet(rk); var rx = msxSum(0, srv.ms); if (rx > 0) { owedSet(owedGet() + rx); if (H) H.toast('🏆 جوائز الإنجازات فوق ٣٠٬٠٠٠ صارت مضاعفة: +' + rx + ' عملة بأثر رجعي، تصلك تباعًا'); } } SR.sync.milestone(); SR.sync.payOwed(); probeRules(); return; }
    var c = buildCreate(H.local()), d = c.doc;
    var full = {}; for (var k in d) full[k] = d[k]; full.runAt = ts(); full.updatedAt = ts();
    return timeout(ref.set(full), 12000).then(function () {
      srv = norm(d); runAtL = now(); apply(true);
      H.toast(c.capped ? 'نُقل تقدّمك إلى حسابك، بحدّ أقصى ٣٠٬٠٠٠ عملة وعناصر الأسعار المنخفضة' : 'تم حفظ تقدّمك في حسابك ✓');
    });
  }).catch(function () { srv = null; blocked = true; }).then(emit);
}

function probeRules() {
  if (!srv || srv.rulesV >= 2 || !ref) return;
  ref.update({ rulesV: 2, updatedAt: ts() }).then(function () { if (srv) srv.rulesV = 2; emit(); }, function () {});
}
function init(hooks) {
  H = hooks; if (inited) return; inited = true;
  var loader = DEV && window.__srLoadFb ? window.__srLoadFb() : (typeof loadFirebaseAuth === 'function' ? loadFirebaseAuth() : Promise.reject(new Error('no auth')));
  loader.then(function (fb) { window.__srDb = fb.db; fb.auth.onAuthStateChanged(onUser); }).catch(function () { blocked = true; emit(); });
}
function dbReady() {
  if (window.__srDb) return Promise.resolve(window.__srDb);
  var loader = DEV && window.__srLoadFb ? window.__srLoadFb() : (typeof loadFirebaseAuth === 'function' ? loadFirebaseAuth() : Promise.reject(new Error('no auth')));
  return loader.then(function (fb) { window.__srDb = fb.db; return fb.db; });
}

SR.sync = {
  init: init,
  db: dbReady,
  diag: function () {
    if (!uid) return '☁️ الحساب: غير مسجّل دخول';
    if (!srv) return '☁️ الحساب: جارٍ التحميل…';
    return '☁️ متصل ✓ · على السيرفر ' + srv.coins + ' عملة · تعويض متبقٍّ ' + owedGet() + (lastErr ? ' · خطأ: ' + lastErr : '');
  },
  active: function () { return !!(uid && srv && ref); },
  signedIn: function () { return !!uid; },
  rules2: function () { return !uid || !!(srv && srv.rulesV >= 2); },
  blocked: function () { return blocked; },
  uid: function () { return uid; },
  best: function () { return srv ? srv.best : 0; },
  idle: function () { return q; },
  onChange: function (f) { subs.push(f); },
  refN: function () { return srv ? srv.refN : 0; },
  refClaim: function (fid) {
    return refOp(function () { if (srv.refN >= 10) throw 0; return { coins: srv.coins + 1000, refN: srv.refN + 1, refLast: fid }; }, function (b, db) { b.update(db.collection('snowrush_inv').doc(fid), { claimed: true }); });
  },
  refBonus: function () {
    return refOp(function () { if (srv.refGot) throw 0; return { coins: srv.coins + 500, refGot: true }; }, function (b, db) { b.update(db.collection('snowrush_inv').doc(uid), { played: true }); });
  },
  signIn: function () { if (typeof openAuthModal === 'function') openAuthModal(); },
  runEnd: function (a) {
    return enqueue(function () {
      var w = 6000 - (now() - runAtL);
      return (w > 0 ? delay(w) : Promise.resolve()).then(function () {
        var secs = Math.min(600, Math.max(0, (now() - runAtL) / 1000 - 2));
        var gain = Math.max(0, Math.min(a.coins | 0, Math.floor(100 + 40 * secs)));
        var rk = 'sr_owed_' + uid, owed = owedGet(), extra = 0;
        owed += (a.bonus | 0); if (a.bonus) owedSet(owed);
        if (owed > 0) extra = Math.max(0, Math.min(owed, Math.floor(100 + 40 * Math.max(0, secs - 6)) - gain));
        gain += extra;
        var best = Math.max(srv.best, Math.min(a.score | 0, srv.best + Math.floor(2000 + 1000 * secs), 500000));
        return commit({ coins: srv.coins + gain, best: best, shields: Math.max(0, Math.min(srv.shields, a.shields | 0)), runAt: ts() }).then(function () {
          owedSet(owed - extra);
          if (extra > 0) { dirty = true; if (H) H.toast('🎁 تعويض عن إنجازاتك السابقة: +' + extra + ' عملة'); }
        });
      });
    });
  },
  buy: function (tab, key, idx, cost) {
    return enqueue(function () {
      var f = { coins: srv.coins - cost, lastBuy: key }; f['owned.' + key] = 1; f[tab] = idx; return commit(f);
    });
  },
  spend: function (key, cost) {
    var ok = false;
    return enqueue(function () { if (srv.coins < cost) return null; return commit({ coins: srv.coins - cost, lastBuy: key }).then(function () { ok = true; }); }).then(function () { return ok; });
  },
  equip: function (tab, idx) { return enqueue(function () { var f = {}; f[tab] = idx; return commit(f); }); },
  shield: function (cost) { return enqueue(function () { return commit({ coins: srv.coins - cost, shields: srv.shields + 1 }); }); },
  upgrade: function (k, cost) { return enqueue(function () { var f = { coins: srv.coins - cost }; f['upg.' + k] = srv.upg[k] + 1; return commit(f); }); },
  payOwed: function () {
    var paid = 0;
    return enqueue(function () {
      var owed = owedGet(); if (owed <= 0 || !runAtS) return null;
      var el = (now() - runAtS) / 1000 - 15; if (el < 6) return null;
      var gain = Math.min(owed, Math.floor(100 + 40 * Math.min(600, el)));
      return commit({ coins: srv.coins + gain, best: srv.best, shields: srv.shields, runAt: ts() }).then(function () { owedSet(owed - gain); dirty = true; paid = gain; });
    }).then(function () {
      if (paid && H) H.toast('🎁 تعويض إنجازاتك السابقة: +' + paid + ' عملة');
      if (owedGet() > 0) { clearTimeout(owedT); var need = Math.min(owedGet(), 24100); owedT = setTimeout(function () { SR.sync.payOwed(); }, Math.max(30000, Math.min(620000, ((need - 100) / 40 + 25) * 1000))); }
    });
  },
  igGot: function () { return !!(srv && srv.igGot); },
  igGift: function () {
    var r = 'no';
    return enqueue(function () {
      if (!srv) return null;
      if (srv.igGot) { r = 'already'; return null; }
      return commit({ coins: srv.coins + 10000, igGot: true }).then(function () { r = 'ok'; dirty = true; }, function () {});
    }).then(function () { if (r === 'ok') { apply(); if (H) H.toast('🎁 هدية المتابعة: +10000 عملة'); } return r; });
  },
  owedLeft: function () { return owedGet(); },
  owe: function (n) { owedSet(owedGet() + n); },
  milestone: function () {
    var paid = 0;
    return enqueue(function () {
      var idx = 0, from = srv.ms, r = 0, i; while (idx < MS.length && MS[idx][0] <= srv.best) idx++;
      if (idx <= from) return null;
      for (i = from; i < idx; i++) r += MS[i][1];
      return commit({ coins: srv.coins + r, msIdx: idx }).then(function () { paid = r; dirty = true; var x = msxSum(from, idx); if (x > 0) { owedSet(owedGet() + x); paid += x; } });
    }).then(function () { if (paid && H) H.toast('🏆 تمّ صرف مكافآت إنجازاتك: +' + paid + ' عملة'); });
  },
  claim: function (day, streak, reward, shield) { return enqueue(function () { var f = { coins: srv.coins + reward, dailyDay: day, dailyStreak: streak }; if (shield) f.shields = srv.shields + 1; return commit(f); }); }
};
['runEnd', 'buy', 'spend', 'equip', 'shield', 'upgrade', 'milestone', 'claim'].forEach(function (k) { var f = SR.sync[k]; SR.sync[k] = function () { opTag = k; return f.apply(this, arguments); }; });
})(window.SR = window.SR || {});
