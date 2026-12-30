(function () {
  var KEY = 'adawati_streak_v1', RKEY = 'adawati_streak_remind_v1', NID = 900;

  function ymd(d) {
    var m = d.getMonth() + 1, x = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x;
  }
  function dayNum(s) { return Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000); }
  function valid(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  function load() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!o || typeof o !== 'object') o = {};
    return { lastDay: valid(o.lastDay) ? o.lastDay : '', streak: o.streak > 0 ? Math.floor(o.streak) : 0, best: o.best > 0 ? Math.floor(o.best) : 0 };
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function apply(s, today) {
    if (s.lastDay === today) return { s: s, changed: false };
    var gap = s.lastDay ? dayNum(today) - dayNum(s.lastDay) : 0;
    if (gap < 0) return { s: s, changed: false };
    var n = (s.lastDay && gap === 1) ? s.streak + 1 : 1;
    return { s: { lastDay: today, streak: n, best: Math.max(s.best, n) }, changed: true };
  }

  function current(now) {
    var s = load(), today = ymd(now || new Date());
    if (!s.lastDay) return 0;
    var gap = dayNum(today) - dayNum(s.lastDay);
    return gap <= 1 ? s.streak : 0;
  }

  function complete(now) {
    var r = apply(load(), ymd(now || new Date()));
    if (r.changed) save(r.s);
    render();
    return r.s.streak;
  }

  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function daysWord(n) {
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومان';
    if (n <= 10) return ar(n) + ' أيام';
    return ar(n) + ' يومًا';
  }
  function arabicPref() {
    try { var l = localStorage.getItem('lang'); if (l) return l === 'ar'; } catch (e) {}
    return (document.documentElement.lang || '').slice(0, 2) === 'ar';
  }

  function render() {
    var nodes = document.querySelectorAll('[data-streak-chip]');
    if (!nodes.length) return;
    var n = current();
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], self = el.getAttribute('data-streak-chip') === 'self';
      if (n >= 1) {
        el.textContent = '🔥 سلسلة ' + daysWord(n);
        el.hidden = false;
      } else if (!self && arabicPref()) {
        el.textContent = '🔥 ابدأ سلسلتك اليوم';
        el.hidden = false;
      } else {
        el.hidden = true;
      }
      if (el.parentNode && el.parentNode.className.indexOf('streak-row') >= 0) el.parentNode.hidden = el.hidden;
    }
  }

  function LN() {
    var C = window.Capacitor;
    return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LocalNotifications || null;
  }
  function remindOn() { try { return localStorage.getItem(RKEY) === '1'; } catch (e) { return false; } }
  function setRemind(v) { try { if (v) localStorage.setItem(RKEY, '1'); else localStorage.removeItem(RKEY); } catch (e) {} }

  function enableReminder(ln) {
    return ln.checkPermissions().then(function (p) {
      if (p.display === 'granted') return p;
      if (p.display === 'prompt' || p.display === 'prompt-with-rationale') return ln.requestPermissions();
      return p;
    }).then(function (p) {
      if (!p || p.display !== 'granted') return false;
      return ln.schedule({ notifications: [{ id: NID, title: 'أدواتي', body: 'تحدّي اليوم جاهز، حافظ على سلسلتك 🔥', schedule: { on: { hour: 20, minute: 0 }, allowWhileIdle: true } }] }).then(function () { setRemind(true); return true; });
    }).catch(function () { return false; });
  }
  function disableReminder(ln) {
    setRemind(false);
    return ln.cancel({ notifications: [{ id: NID }] }).catch(function () {});
  }

  function mountReminder(parent) {
    var ln = LN();
    if (!ln || !parent || parent.querySelector('.streak-remind')) return;
    var box = document.createElement('div'); box.className = 'streak-remind';
    var msg = document.createElement('span');
    var btn = document.createElement('button'); btn.type = 'button';
    function paint() {
      var on = remindOn();
      msg.textContent = on ? 'التذكير اليومي مفعّل الساعة ٨ مساءً' : 'حافظ على سلسلتك: نذكّرك كل يوم بتحدّي اليوم';
      btn.textContent = on ? 'إيقاف التذكير' : 'ذكّرني يوميًا';
      btn.className = on ? 'off' : '';
    }
    btn.addEventListener('click', function () {
      btn.disabled = true;
      var p = remindOn() ? disableReminder(ln) : enableReminder(ln);
      Promise.resolve(p).then(function () { btn.disabled = false; paint(); });
    });
    box.appendChild(msg); box.appendChild(btn); parent.appendChild(box);
    paint();
  }

  window.AdawatiStreak = { complete: complete, current: current, mountReminder: mountReminder, render: render, _apply: apply, _ymd: ymd };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
