(function () {
  var CC = ['om', 'sa', 'ae', 'eg', 'in', 'pk', 'bd', 'ph', 'us', 'uk'];
  var KEY = 'srFrom';
  function detect() {
    var cc = '';
    try {
      var r = document.referrer || '';
      var p = r.split('/');
      if (r && r.indexOf(location.host) > -1) {
        var seg = p[3] || '';
        var isGamePage = seg === 'jo' && (p[4] === 'games' || p[4] === 'tools') && !!p[5];
        if (CC.indexOf(seg) > -1) {
          cc = seg;
          sessionStorage.setItem(KEY, cc);
        } else if (isGamePage) {
          cc = sessionStorage.getItem(KEY) || '';
        } else {
          sessionStorage.removeItem(KEY);
        }
      } else {
        cc = sessionStorage.getItem(KEY) || '';
      }
    } catch (e) {}
    return CC.indexOf(cc) > -1 ? cc : '';
  }
  var cc = detect();
  window.bcCountry = function () { return cc; };
  if (!cc) return;
  var target = cc + '/';
  function links() {
    var out = [], i, l = [document.querySelector('.page-header a'), document.querySelector('a[data-i18n="back"]'), document.getElementById('wordleBackLink')];
    for (i = 0; i < l.length; i++) if (l[i] && out.indexOf(l[i]) < 0) out.push(l[i]);
    return out;
  }
  var HAS_GAMES = { om: 1, sa: 1, ae: 1, eg: 1 };
  var ABS = 'https://adawati.space/';
  function hubFor(h) {
    var p = h.indexOf(ABS) === 0 ? h.slice(ABS.length) : h;
    if (p.charAt(0) === '/') p = p.slice(1);
    if (p === 'jo/') return target;
    if (p === 'jo/games/') return HAS_GAMES[cc] ? cc + '/games/' : target;
    if (p === 'jo/tools/') return target;
    return '';
  }
  function navLinks() {
    return document.querySelectorAll('.navbar a[href], footer a[href], .breadcrumb a[href], nav[aria-label] a[href]');
  }
  function fixNav() {
    var l = navLinks(), i, a, h, t;
    for (i = 0; i < l.length; i++) {
      a = l[i];
      h = a.getAttribute('href') || '';
      if (h.indexOf('jo/') < 0) continue;
      t = hubFor(h);
      if (t && t !== h) a.setAttribute('href', t);
    }
  }
  function fix() {
    fixNav();
    var l = links(), i, a;
    for (i = 0; i < l.length; i++) {
      a = l[i];
      if (a.getAttribute('href') !== target) a.setAttribute('href', target);
      var t = a.textContent || '';
      if (t.indexOf('الأردن') > -1) a.textContent = '→ العودة للرئيسية';
    }
  }
  var obs = null;
  function watch(host) {
    var o = { attributes: true, childList: true, subtree: true, characterData: true }, x = document.querySelectorAll('.navbar, footer'), i;
    obs.observe(host, o);
    for (i = 0; i < x.length; i++) if (!host.contains(x[i])) obs.observe(x[i], { attributes: true, attributeFilter: ['href'], childList: true, subtree: true });
  }
  function start() {
    fix();
    if (window.MutationObserver) {
      var host = document.querySelector('.page-header') || document.body;
      obs = new MutationObserver(function () {
        obs.disconnect();
        fix();
        watch(host);
      });
      watch(host);
      setTimeout(function () { if (obs) obs.disconnect(); }, 8000);
    }
    setTimeout(fix, 400);
    setTimeout(fix, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', fix);
})();
