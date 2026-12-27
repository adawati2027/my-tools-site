/* Adawati Today - deterministic engine (browser: window.TodayEngine, Node: module.exports).
   Every value is computed on the device from the Amman date. No external data, no stored facts. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TodayEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TZ = 'Asia/Amman', MS = 864e5;
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var LRI = '⁦', PDI = '⁩';
  function iso(s) { return LRI + s + PDI; }

  function ammanDate(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date()); }
  function dayNum(s) { var a = s.split('-'); return Math.floor(Date.UTC(+a[0], +a[1] - 1, +a[2]) / MS); }
  function fromDayNum(n) { return new Date(n * MS).toISOString().slice(0, 10); }
  function weekday(date) { return new Date(dayNum(date) * MS).getUTCDay(); }
  function minutesLeftToday(now) {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now || new Date()), h = 0, m = 0;
    p.forEach(function (x) { if (x.type === 'hour') h = +x.value; if (x.type === 'minute') m = +x.value; });
    return 1440 - (h * 60 + m);
  }

  function rng(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function ri(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function shuffle(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- labels ---- */
  function hijriLabel(date) {
    try { return new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(dayNum(date) * MS + 12 * 36e5)); } catch (e) { return ''; }
  }
  function gregLabel(date) {
    try { return new Intl.DateTimeFormat('ar-JO-u-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(dayNum(date) * MS)); } catch (e) { return WD[weekday(date)] + ' ' + date; }
  }

  /* ---- number of the day: five purely calendar-computed kinds ---- */
  function yearStats(date) {
    var y = +date.slice(0, 4), start = dayNum(y + '-01-01'), end = dayNum((y + 1) + '-01-01'), t = dayNum(date);
    var fridays = 0; for (var k = t + 1; k < end; k++) if (new Date(k * MS).getUTCDay() === 5) fridays++;
    return { y: y, left: end - t - 1, passed: t - start + 1, total: end - start, fridays: fridays };
  }
  function unit(n, f) { return n === 1 ? f[0] : n === 2 ? f[1] : n >= 3 && n <= 10 ? f[2] : f[3]; }
  var DAYS = ['يوم', 'يومان', 'أيام', 'يوماً'], WEEKS = ['أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً'], FRI = ['جمعة', 'جمعتان', 'جُمَع', 'جمعة'];
  function numberOfDay(date) {
    var s = yearStats(date), kind = dayNum(date) % 5, wk = Math.ceil(s.left / 7);
    if (kind === 0) return s.left === 0 ? { n: '0', label: 'اليوم هو آخر يوم في ' + s.y } : { n: String(s.left), label: unit(s.left, DAYS) + ' حتى نهاية ' + s.y };
    if (kind === 1) return { n: Math.round(s.passed / s.total * 100) + '%', label: 'مضى من سنة ' + s.y };
    if (kind === 2) return s.fridays === 0 ? { n: '0', label: 'لا جمعة بعد اليوم في ' + s.y } : { n: String(s.fridays), label: unit(s.fridays, FRI) + ' حتى نهاية ' + s.y };
    if (kind === 3) return wk === 0 ? { n: '0', label: 'اليوم هو آخر يوم في ' + s.y } : { n: String(wk), label: unit(wk, WEEKS) + ' تقريباً حتى نهاية ' + s.y };
    return { n: String(s.passed), label: 'اليوم رقم ' + s.passed + ' من أصل ' + s.total + ' يوماً في سنة ' + s.y };
  }

  /* ---- countdowns ---- */
  function hijriParts(n) {
    var p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(n * MS + 12 * 36e5)), o = {};
    p.forEach(function (x) { o[x.type] = parseInt(x.value, 10); });
    return o;
  }
  /* Approximate: Umm al-Qura tables inside Intl. The official start depends on moon sighting. Null if the calendar is missing. */
  function ramadan(date) {
    try {
      var t = dayNum(date), h = hijriParts(t);
      if (!h.month || !h.day) return null;
      if (h.month === 9) return { inside: true, day: h.day };
      for (var i = 1; i <= 400; i++) { var q = hijriParts(t + i); if (q.month === 9 && q.day === 1) return { inside: false, inDays: i, date: fromDayNum(t + i) }; }
    } catch (e) {}
    return null;
  }
  function daysToFriday(date) { return (5 - weekday(date) + 7) % 7; }
  function countdowns(date, now) {
    var m = minutesLeftToday(now), s = yearStats(date), r = ramadan(date), out = [], f = daysToFriday(date);
    out.push({ k: 'midnight', v: Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60), l: 'ساعة:دقيقة متبقية من اليوم' });
    out.push({ k: 'friday', v: f === 0 ? 'اليوم' : String(f), l: f === 0 ? 'هو يوم الجمعة' : (unit(f, DAYS) + ' حتى الجمعة') });
    out.push({ k: 'year', v: String(s.left), l: (s.left === 0 ? 'يوم' : unit(s.left, DAYS)) + ' حتى نهاية ' + s.y });
    if (r) out.push(r.inside ? { k: 'ramadan', v: String(r.day), l: 'اليوم من رمضان (تقريباً)' } : { k: 'ramadan', v: String(r.inDays), l: unit(r.inDays, DAYS) + ' حتى رمضان (تقريباً)', date: r.date });
    return out;
  }

  /* ---- challenge of the day: generated and solved by the engine itself ---- */
  function challengeOfDay(date) {
    var n = dayNum(date), r = rng(Math.imul(n, 2654435761) + 12345), kind = n % 5, q, ans, offs;
    if (kind === 0) {
      var a = ri(r, 21, 89), b = ri(r, 21, 89);
      q = 'كم ناتج ' + iso(a + ' + ' + b) + '؟'; ans = a + b; offs = [-10, 10, -1, 1, -2, 2, -20, 20];
    } else if (kind === 1) {
      var c = ri(r, 12, 19), d = ri(r, 3, 9);
      q = 'كم ناتج ' + iso(c + ' × ' + d) + '؟'; ans = c * d; offs = [c, -c, d, -d, 10, -10, 1, -1];
    } else if (kind === 2) {
      var pct = [10, 15, 20, 25, 30, 40, 50, 60, 75][ri(r, 0, 8)], base = ri(r, 4, 30) * 20;
      q = 'كم يساوي ' + iso(pct + '%') + ' من ' + iso(String(base)) + '؟'; ans = pct * base / 100; offs = [10, -10, 5, -5, 20, -20, 1, -1];
    } else if (kind === 3) {
      var geo = r() < 0.4, st = ri(r, 2, 9), df = geo ? ri(r, 2, 3) : ri(r, 3, 12), seq = [];
      for (var i = 0, v = st; i < 4; i++) { seq.push(v); v = geo ? v * df : v + df; }
      ans = seq[3]; q = 'ما العدد التالي في المتتالية ' + iso(seq.slice(0, 3).join(', ') + ', …') + '؟'; offs = [df, -df, 1, -1, 2, -2, 10, -10];
    } else {
      var w = weekday(date), k = ri(r, 9, 60); if (k % 7 === 0) k += 1;
      var correct = WD[(w + k) % 7];
      var others = shuffle(r, WD.filter(function (x) { return x !== correct; })).slice(0, 3), optsW = shuffle(r, [correct].concat(others));
      return { q: 'اليوم ' + WD[w] + '. ما اليوم بعد ' + k + ' يوماً؟', opts: optsW, correct: optsW.indexOf(correct), kind: kind };
    }
    var pool = shuffle(r, offs).map(function (o) { return ans + o; }).filter(function (x, i2, arr) { return x > 0 && x !== ans && arr.indexOf(x) === i2; }), j = 100;
    while (pool.length < 3) pool.push(ans + (++j));
    var opts = shuffle(r, [ans].concat(pool.slice(0, 3))).map(String);
    return { q: q, opts: opts, correct: opts.indexOf(String(ans)), kind: kind };
  }

  /* ---- tool of the day (list supplied by the caller) ---- */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function pickIndex(date, n, salt) {
    if (!n) return 0;
    var stride = Math.max(1, Math.floor(n * 0.618)) + (salt | 0);
    while (gcd(stride, n) !== 1) stride++;
    return (dayNum(date) * stride + (salt | 0) * 7919) % n;
  }
  function toolOfDay(list, date) { return list.length ? list[pickIndex(date, list.length, 3)] : null; }

  /* ---- streak: a day counts when the challenge is answered; one freeze forgives one missed day; a freeze is earned every 7th day, max 2 ---- */
  function emptyState() { return { last: '', streak: 0, best: 0, freezes: 0, hist: [], pick: -1, pickDay: '' }; }
  function complete(st, today) {
    var r = { counted: false, frozen: false, lost: 0, milestone: 0, gotFreeze: false };
    if (st.last === today) return r;
    var gap = st.last ? dayNum(today) - dayNum(st.last) : 0;
    if (!st.last || gap === 1) st.streak++;
    else if (gap === 2 && st.freezes > 0) { st.freezes--; st.streak++; r.frozen = true; st.hist.push(fromDayNum(dayNum(today) - 1)); }
    else { r.lost = st.streak; st.streak = 1; }
    st.last = today; st.hist.push(today); st.hist = st.hist.slice(-60);
    if (st.streak > st.best) st.best = st.streak;
    if (st.streak % 7 === 0 && st.freezes < 2) { st.freezes++; r.gotFreeze = true; }
    if ([3, 7, 14, 30, 60, 100].indexOf(st.streak) >= 0) r.milestone = st.streak;
    r.counted = true;
    return r;
  }
  /* What to display before completing today: never a fake zero while the streak can still be saved. */
  function liveStreak(st, today) {
    if (!st.last) return 0;
    var gap = dayNum(today) - dayNum(st.last);
    return gap <= 1 || (gap === 2 && st.freezes > 0) ? st.streak : 0;
  }

  /* ---- reminder: recurring calendar event in floating local time (works in every calendar app, no permission) ---- */
  function fold(line) {
    if (typeof TextEncoder === 'undefined') return line;
    var enc = new TextEncoder(), out = [], cur = '', bytes = 0;
    Array.from(line).forEach(function (ch) {
      var b = enc.encode(ch).length;
      if (bytes + b > (out.length ? 72 : 74)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    });
    out.push(cur);
    return out.join('\r\n ');
  }
  function icsReminder(hour, min, nowDate) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; }, nd = nowDate || new Date();
    var stamp = nd.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var url = 'https://adawati.space/jo/today/?utm_source=ics&utm_medium=reminder&utm_campaign=today';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Adawati//Today//AR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:today-adawati@adawati.space',
      'DTSTAMP:' + stamp, 'DTSTART:' + ammanDate(nd).replace(/-/g, '') + 'T' + p(hour) + p(min) + '00', 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
      'SUMMARY:أدواتي اليوم - حافظ على سلسلتك', 'DESCRIPTION:' + url, 'URL:' + url,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:أدواتي اليوم', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }

  var PLAY = 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=utm_source%3Dshare%26utm_medium%3Dstreak%26utm_campaign%3Dtoday', IOS = 'https://apps.apple.com/app/id6824287485';
  function shareText(streak, ok) {
    return 'سلسلتي في «أدواتي اليوم»: ' + streak + (streak > 10 ? ' يوماً' : ' أيام') + ' 🔥' + (ok ? ' وحللت تحدّي اليوم ✅' : '') +
      '\nجرّب أنت: https://adawati.space/jo/today/?utm_source=share&utm_medium=streak&utm_campaign=today' +
      '\n📱 حمّل تطبيق Adawati: Android ' + PLAY + ' | iPhone ' + IOS;
  }

  return { ammanDate: ammanDate, dayNum: dayNum, fromDayNum: fromDayNum, weekday: weekday, hijriLabel: hijriLabel, gregLabel: gregLabel, numberOfDay: numberOfDay,
    countdowns: countdowns, ramadan: ramadan, challengeOfDay: challengeOfDay, toolOfDay: toolOfDay, emptyState: emptyState, complete: complete,
    liveStreak: liveStreak, icsReminder: icsReminder, shareText: shareText, minutesLeftToday: minutesLeftToday };
});
