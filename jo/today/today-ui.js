(function () {
  'use strict';
  var E = window.TodayEngine, KEY = 'adawati_today_v1', $ = function (id) { return document.getElementById(id); };
  var today = E.ammanDate(), st = load(), ch = E.challengeOfDay(today);

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s.streak === 'number' && Array.isArray(s.hist)) { var e = E.emptyState(); for (var k in e) if (s[k] === undefined) s[k] = e[k]; return s; } } catch (e) {}
    return E.emptyState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (window.__syncPush) window.__syncPush(); }
  function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
  function done() { return st.last === today; }
  function answeredOk() { return st.pickDay === today && st.pick === ch.correct; }

  function renderDates() {
    $('tGreg').textContent = E.gregLabel(today);
    var h = E.hijriLabel(today);
    $('tHijri').textContent = h ? h + ' (تقريبي)' : '';
  }

  function renderStreak(msg) {
    var s = E.liveStreak(st, today);
    $('tStreak').textContent = s;
    $('tFreeze').textContent = st.freezes ? '🧊 × ' + st.freezes : '';
    $('tBest').textContent = st.best ? 'أفضل سلسلة: ' + st.best : '';
    $('tMsg').textContent = msg || (done() ? 'أنجزت تحدّي اليوم. نراك غداً!' : s ? 'حلّ تحدّي اليوم لتحافظ على سلسلتك' : 'ابدأ سلسلتك اليوم بتحدٍّ واحد');
    var hist = {}, h = '';
    st.hist.forEach(function (d) { hist[d] = 1; });
    for (var i = 6; i >= 0; i--) {
      var d = E.fromDayNum(E.dayNum(today) - i);
      h += '<i class="' + (hist[d] ? 'on' : '') + (i === 0 ? ' now' : '') + '"></i>';
    }
    $('tWeek').innerHTML = h;
    var pr = Math.min(100, Math.round(s / 30 * 100));
    $('tBar').style.width = pr + '%';
    $('tBarTxt').textContent = s + ' / 30 يوماً';
    $('tLoss').hidden = !(st.last && !done() && s === 0);
  }

  function renderNumber() { var o = E.numberOfDay(today); $('tNum').textContent = o.n; $('tNumLabel').textContent = o.label; }

  function renderCountdowns() {
    var list = E.countdowns(today), h = '';
    list.forEach(function (c) { h += '<div class="t-cd"><b dir="ltr">' + c.v + '</b><span>' + c.l + '</span></div>'; });
    $('tCd').innerHTML = h;
    var r = list.filter(function (c) { return c.k === 'ramadan'; })[0];
    $('tRamNote').hidden = !r;
  }

  function renderChallenge() {
    $('tQ').textContent = ch.q;
    var box = $('tOpts'); box.innerHTML = '';
    var answered = st.pickDay === today;
    ch.opts.forEach(function (o, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('dir', 'auto');
      if (answered) { b.disabled = true; if (i === ch.correct) b.className = 'ok'; else if (i === st.pick) b.className = 'bad'; }
      b.addEventListener('click', function () { answer(i); });
      box.appendChild(b);
    });
    $('tQHint').textContent = answered ? (answeredOk() ? 'إجابة صحيحة. تحدٍّ جديد غداً.' : 'الإجابة الصحيحة مظلّلة بالأخضر. تحدٍّ جديد غداً.') : '';
    $('tShare').hidden = !done();
    $('tRemind').hidden = !(done() && st.streak >= 2);
  }

  function answer(i) {
    if (st.pickDay === today) return;
    st.pick = i; st.pickDay = today;
    var r = E.complete(st, today); save();
    var ok = i === ch.correct;
    ga('daily_step_done', { step: 'challenge', correct: ok ? 1 : 0 });
    ga('daily_complete', { streak: st.streak, frozen: r.frozen ? 1 : 0 });
    if (r.lost) ga('daily_streak_lost', { was: r.lost });
    if (r.frozen) ga('daily_freeze_used');
    if (r.milestone) ga('daily_streak_milestone', { n: r.milestone });
    renderChallenge();
    renderStreak(r.frozen ? 'أنقذت 🧊 سلسلتك أمس. استمر!' : r.milestone ? 'إنجاز: ' + r.milestone + ' أيام متتالية!' : r.gotFreeze ? 'كسبت 🧊 حماية للسلسلة!' : ok ? 'إجابة صحيحة!' : 'لا بأس، المهم أنك حضرت اليوم');
  }

  function renderTool(list) {
    var t = E.toolOfDay(list, today); if (!t) return;
    var a = $('tTool'), name = String(t.t || t.u).replace(/\s*[|—-]\s*Adawati.*$/i, '');
    a.textContent = name; a.href = t.u;
    $('tToolCard').hidden = false;
  }

  function downloadIcs() {
    var h = +$('tHour').value;
    var blob = new Blob([E.icsReminder(h, 0)], { type: 'text/calendar' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'adawati-today.ics'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    ga('daily_reminder_set', { channel: 'ics', hour: h });
  }

  function share() {
    var txt = E.shareText(st.streak, answeredOk()); ga('daily_share', { streak: st.streak });
    if (navigator.share) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { $('tMsg').textContent = 'تم نسخ النص، الصقه عند أصدقائك'; }).catch(function () {});
  }

  function init() {
    ga('daily_view', { streak: E.liveStreak(st, today), done: done() ? 1 : 0 });
    renderDates(); renderNumber(); renderStreak(); renderCountdowns(); renderChallenge();
    $('tShare').addEventListener('click', share);
    $('tIcs').addEventListener('click', downloadIcs);
    $('tSr').addEventListener('click', function () { ga('daily_to_sr'); });
    $('tTool').addEventListener('click', function () { ga('daily_tool_click', { tool: $('tTool').getAttribute('href') }); });
    fetch('search-index.json').then(function (r) { return r.json(); }).then(function (a) {
      renderTool(a.filter(function (x) { return /^https:\/\/adawati\.space\/jo\/(tools|calculators|students)\//.test(x.u || ''); }));
    }).catch(function () {});
    setInterval(function () {
      if (E.ammanDate() !== today) { location.reload(); return; }
      renderCountdowns();
    }, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && E.ammanDate() !== today) location.reload(); });
  }

  window.__sync = { key: KEY, reload: function () { st = load(); renderStreak(); renderChallenge(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
