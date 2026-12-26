(function () {
  var L = 'ar';
  try { var qp = /[?&]lang=(ar|en|fr|es|de|ru)(?:&|$)/.exec(location.search); if (qp) localStorage.setItem('lang', qp[1]); } catch (e) {}
  try { var sv = localStorage.getItem('lang'); if (/^(en|fr|es|de|ru)$/.test(sv)) L = sv; } catch (e) {}
  try { if (sessionStorage.getItem('sr_lang_rl') === L) sessionStorage.removeItem('sr_lang_rl'); } catch (e) {}
  var SRI = window.SRI = { lang: L, D: null, miss: {}, keep: function (s) { return '⁠' + s; } };
  SRI.t = function (s) { return s; };
  SRI.nm = function (ar, en) { return en; };
  SRI.W = 'Welcome to';
  if (L === 'ar') return;

  var base = (document.currentScript && document.currentScript.src || '').replace(/sr-i18n\.js.*$/, '');
  var ver = (document.currentScript && /[?&]v=(\d+)/.exec(document.currentScript.src) || [0, 1])[1];
  document.write('<script src="' + base + 'sr-i18n-' + L + '.js?v=' + ver + '"><\/script><script src="' + base + 'sr-i18n-go.js?v=' + ver + '"><\/script>');

  var AR = '\\u0600-\\u06FF\\u0750-\\u077F\\u200c\\u200d';
  var RE = new RegExp('[' + AR + ']+(?:[ \\u00a0،؛؟!.:\\-—«»"()/+·%0-9٠-٩]+[' + AR + ']+)*', 'g');
  var HAS = /[؀-ۿ]/;
  var PUNC = { '،': ',', '؛': ';', '؟': '?' };
  var WELCOME = { en: 'Welcome to', fr: 'Bienvenue à', es: 'Bienvenido a', de: 'Willkommen in', ru: 'Добро пожаловать в' };
  SRI.W = WELCOME[L];

  function look(s) { var D = SRI.D; return D && Object.prototype.hasOwnProperty.call(D, s) ? D[s] : undefined; }

  function run(r) {
    var v = look(r); if (v !== undefined) return v;
    var w = r.split(' '), out = [], i = 0, n = w.length;
    while (i < n) {
      var done = false;
      for (var j = Math.min(n, i + 12); j > i; j--) {
        var seg = w.slice(i, j).join(' '), suf = '';
        var m = /^(.*?)([،؛؟!.:]+)$/.exec(seg); if (m && m[1]) { seg = m[1]; suf = m[2]; }
        var t = look(seg);
        if (t !== undefined) { out.push(t + suf); i = j; done = true; break; }
      }
      if (!done) {
        var wd = w[i], core = wd.replace(/^[«"(\-—]+|[»")\-—،؛؟!.:]+$/g, '');
        var tc = core ? look(core) : undefined;
        if (tc !== undefined) out.push(wd.replace(core, tc));
        else { if (HAS.test(wd)) SRI.miss[wd] = 1; out.push(wd); }
        i++;
      }
    }
    return out.join(' ');
  }

  function tr(s) {
    if (!s || !HAS.test(s)) return s;
    s = s.replace(RE, function (r) { return run(r); });
    s = s.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[،؛؟]/g, function (c) { return PUNC[c]; });
    return s.replace(/ {2,}/g, ' ');
  }
  SRI.t = function (s) { return typeof s === 'string' ? tr(s) : s; };
  SRI.nm = function (ar, en) { if (L === 'en') return en; var v = look(ar); return v !== undefined && v !== '' ? v : en; };

  var proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (proto) {
    ['fillText', 'strokeText', 'measureText'].forEach(function (k) {
      var o = proto[k];
      proto[k] = function (s) {
        if (typeof s === 'string') {
          if (s.charCodeAt(0) === 0x2060) s = s.slice(1); else if (HAS.test(s)) s = tr(s);
          arguments[0] = s;
        }
        return o.apply(this, arguments);
      };
    });
  }

  var ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
  function node(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (HAS.test(v)) { var t = tr(v); if (t !== v) n.nodeValue = t; } return; }
    if (n.nodeType !== 1) return;
    var tg = n.nodeName; if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'NAV' || tg === 'FOOTER') return;
    for (var i = 0; i < ATTR.length; i++) { var a = n.getAttribute(ATTR[i]); if (a && HAS.test(a)) n.setAttribute(ATTR[i], tr(a)); }
    for (var c = n.firstChild; c; c = c.nextSibling) node(c);
  }
  var mo = new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === 'characterData') node(r.target);
      else if (r.type === 'attributes') { var a = r.target.getAttribute(r.attributeName); if (a && HAS.test(a)) r.target.setAttribute(r.attributeName, tr(a)); }
      else for (var j = 0; j < r.addedNodes.length; j++) node(r.addedNodes[j]);
    }
  });
  function start() {
    document.documentElement.classList.add('sr-ltr');
    document.title = tr(document.title);
    node(document.body);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  SRI.start = start;

  window.addEventListener('adawati-lang', function (e) {
    var l = e && e.detail;
    if (l && l !== L) { try { if (sessionStorage.getItem('sr_lang_rl') === l) return; sessionStorage.setItem('sr_lang_rl', l); } catch (x) {} location.reload(); }
  });
})();
