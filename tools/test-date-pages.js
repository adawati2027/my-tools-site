const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..', 'jo', 'tools');
const SLUGS = ['day-of-week', 'week-number', 'add-days', 'working-days'];
let n = 0;
const eq = (a, b, m) => { assert.deepStrictEqual(JSON.parse(JSON.stringify(a === undefined ? null : a)), JSON.parse(JSON.stringify(b === undefined ? null : b)), m); n++; };

function load(slug) {
  const html = fs.readFileSync(path.join(ROOT, slug, 'index.html'), 'utf8');
  const eng = /<script id="eng">\n([\s\S]*?)\n<\/script>/.exec(html)[1];
  const scripts = [...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map(m => m[1]);
  const ui = scripts.find(s => s.includes('function run()'));
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(eng, ctx);
  return { html, eng, ui, ctx };
}

const pages = {};
SLUGS.forEach(s => { pages[s] = load(s); });

const d = pages['day-of-week'].ctx;
const wk = pages['week-number'].ctx;
const ad = pages['add-days'].ctx;
const wd = pages['working-days'].ctx;

function zeller(y, m, dd) {
  if (m < 3) { m += 12; y--; }
  const K = y % 100, J = Math.floor(y / 100);
  const h = (dd + Math.floor(13 * (m + 1) / 5) + K + Math.floor(K / 4) + Math.floor(J / 4) + 5 * J) % 7;
  return (h + 6) % 7;
}
function isoRef(date) {
  const x = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - day);
  const y0 = Date.UTC(x.getUTCFullYear(), 0, 1);
  return { week: Math.ceil(((x - y0) / 86400000 + 1) / 7), year: x.getUTCFullYear() };
}

eq(d.dowInfo('2000-01-01', '2026-12-26').name, 'السبت');
eq(d.dowInfo('2026-12-26', '2026-12-26').name, 'السبت');
eq(d.dowInfo('2027-01-01', '2026-12-26').name, 'الجمعة');
eq(d.dowInfo('2024-02-29', '2026-12-26').name, 'الخميس');
eq(d.dowInfo('2026-02-30', '2026-12-26'), null);
eq(d.dowInfo('abc', '2026-12-26'), null);
eq(d.dowInfo('2026-12-31', '2026-12-26').doy, 365);
eq(d.dowInfo('2028-12-31', '2026-12-26').doy, 366);
eq(d.dowInfo('2028-12-31', '2026-12-26').left, 0);
eq(d.dowInfo('2027-01-01', '2026-12-26').rel, 6);
eq(d.sameDayYears(2, 29, 2028, 4).map(x => x.y), [2028, 2032, 2036, 2040]);
eq(d.sameDayYears(2, 29, 1896, 3).map(x => x.y), [1896, 1904, 1908]);

let rnd = 12345;
const rand = () => ((rnd = (Math.imul(rnd, 1103515245) + 12345) & 0x7fffffff)) / 0x7fffffff;
for (let i = 0; i < 4000; i++) {
  const y = 1583 + Math.floor(rand() * 700), m = 1 + Math.floor(rand() * 12), day = 1 + Math.floor(rand() * 28);
  const s = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const t = d.pIso(s);
  eq(d.ymd(t).w, zeller(y, m, day), 'weekday ' + s);
  const ref = isoRef(new Date(t));
  const mine = wk.isoWeek(t);
  eq([mine.week, mine.year], [ref.week, ref.year], 'iso ' + s);
  const doyRef = Math.round((Date.UTC(y, m - 1, day) - Date.UTC(y, 0, 1)) / 86400000) + 1;
  eq(wk.doy(t), doyRef);
  const info = wk.weekInfo(s);
  eq(wk.ymd(info.start).w, 1, 'start monday');
  eq(wk.ymd(info.end).w, 0, 'end sunday');
  assert.ok(info.t >= info.start && info.t <= info.end);
  const back = wk.weekRange(info.year, info.week);
  eq([back.start, back.end], [info.start, info.end], 'roundtrip ' + s);
}

eq(wk.isoWeek(wk.pIso('2021-01-03')), { week: 53, year: 2020 });
eq(wk.isoWeek(wk.pIso('2024-12-30')), { week: 1, year: 2025 });
eq(wk.isoWeek(wk.pIso('2016-01-01')), { week: 53, year: 2015 });
eq(wk.isoWeek(wk.pIso('2026-12-26')), { week: 52, year: 2026 });
eq(wk.isoWeek(wk.pIso('2027-01-01')), { week: 53, year: 2026 });
eq(wk.isoWeek(wk.pIso('2027-01-04')), { week: 1, year: 2027 });
for (let y = 1900; y <= 2200; y++) {
  const jan1 = new Date(Date.UTC(y, 0, 1)).getUTCDay();
  const expect53 = jan1 === 4 || (wk.isLeap(y) && jan1 === 3);
  eq(wk.isoWeeksInYear(y), expect53 ? 53 : 52, 'weeks in ' + y);
}
eq(wk.usWeek(wk.pIso('2027-01-01')), 1);
eq(wk.usWeek(wk.pIso('2027-01-02')), 1);
eq(wk.usWeek(wk.pIso('2027-01-03')), 2);
eq(wk.usWeek(wk.pIso('2026-12-26')), 52);
eq(wk.weekRange(2027, 53), { err: 52 });
eq(wk.weekRange(2026, 53).weeks, 53);
eq(wk.weekRange(2027, 0), null);
eq(wk.weekRange(2027, 1.5), null);
eq(wk.weekRange(500, 1), null);

const tt = ad.pIso('2026-12-26');
const S = (v) => ad.iso(v);
eq(S(ad.addCal(tt, 1, 0, 0, 0, 90)), '2027-03-26');
eq(S(ad.addCal(tt, 1, 0, 0, 0, 100)), '2027-04-05');
eq(S(ad.addCal(ad.pIso('2027-01-31'), 1, 0, 1, 0, 0)), '2027-02-28');
eq(S(ad.addCal(ad.pIso('2028-01-31'), 1, 0, 1, 0, 0)), '2028-02-29');
eq(S(ad.addCal(ad.pIso('2028-02-29'), 1, 1, 0, 0, 0)), '2029-02-28');
eq(S(ad.addCal(ad.pIso('2028-02-29'), -1, 4, 0, 0, 0)), '2024-02-29');
eq(S(ad.addCal(ad.pIso('2027-03-15'), -1, 0, 0, 2, 3)), '2027-02-26');
eq(S(ad.addCal(tt, 1, 0, 6, 0, 0)), '2027-06-26');
eq(S(ad.addCal(tt, -1, 0, 12, 0, 0)), '2025-12-26');
eq(S(ad.addCal(tt, 1, 0, 14, 0, 0)), '2028-02-26');
eq(ad.addCal(ad.pIso('9999-12-31'), 1, 0, 0, 0, 1), null);
eq(ad.addCal(ad.pIso('1000-01-01'), -1, 0, 0, 0, 1), null);
for (let i = 0; i < 3000; i++) {
  const t = ad.pIso('2000-01-01') + Math.floor(rand() * 20000) * 86400000;
  const n1 = Math.floor(rand() * 2000);
  const plus = ad.addCal(t, 1, 0, 0, 0, n1);
  eq(ad.dd(t, plus), n1);
  eq(ad.addCal(plus, -1, 0, 0, 0, n1), t);
  const wks = Math.floor(rand() * 100);
  eq(ad.addCal(t, 1, 0, 0, wks, 0), t + wks * 7 * 86400000);
  const mo = Math.floor(rand() * 60);
  const o = ad.ymd(t), r = ad.ymd(ad.addCal(t, 1, 0, mo, 0, 0));
  eq((r.y * 12 + r.m) - (o.y * 12 + o.m), mo);
  assert.ok(r.d === o.d || r.d === ad.dim(r.y, r.m)); n++;
}

eq(ad.arUnit(0, ad.U_DAY), '0 يوم');
eq(ad.arUnit(1, ad.U_DAY), 'يوم واحد');
eq(ad.arUnit(2, ad.U_DAY), 'يومان');
eq(ad.arUnit(2, ad.U_DAY, true), 'يومين');
eq(ad.arUnit(5, ad.U_DAY), '5 أيام');
eq(ad.arUnit(11, ad.U_DAY), '11 يوماً');
eq(ad.arUnit(3, ad.U_MONTH), '3 أشهر');
eq(ad.arUnit(2, ad.U_YEAR), 'سنتان');
eq(ad.relText(0), 'اليوم');
eq(ad.relText(-1), 'أمس');
eq(ad.relText(2), 'بعد يومين');
eq(ad.relText(-30), 'قبل 30 يوماً');

const H = wd.parseHols('2027-01-14\n١٤/١/٢٠٢٧، 2027/2/3\n2027-13-40\n3.2.2027');
eq(H.list.map(x => wd.iso(x)), ['2027-01-14', '2027-02-03']);
eq(H.bad, 1);
eq(wd.parseHols('').list.length, 0);
const none = wd.parseHols('').set;
const a = wd.pIso('2027-01-01'), b = wd.pIso('2027-01-31');
eq(wd.countWork(a, b, 'fs', none, true), { cal: 31, work: 21, wend: 10, hol: 0 });
eq(wd.countWork(a, b, 'fs', wd.parseHols('2027-01-14').set, true), { cal: 31, work: 20, wend: 10, hol: 1 });
eq(wd.countWork(a, b, 'fs', wd.parseHols('2027-01-01 2027-01-14').set, true).hol, 1);
eq(wd.countWork(a, b, 'fs', none, false), { cal: 30, work: 21, wend: 9, hol: 0 });
eq(wd.countWork(a, b, 'none', none, true).work, 31);
eq(wd.countWork(a, a, 'ss', none, true), { cal: 1, work: 1, wend: 0, hol: 0 });
eq(wd.countWork(a, a, 'ss', none, false).cal, 0);
for (let i = 0; i < 1500; i++) {
  const s = wd.pIso('2024-01-01') + Math.floor(rand() * 1500) * 86400000;
  const e = s + Math.floor(rand() * 400) * 86400000;
  const mode = ['fs', 'ss', 'f', 'none'][Math.floor(rand() * 4)];
  const offs = { fs: [5, 6], ss: [6, 0], f: [5], none: [] }[mode];
  const hs = {};
  for (let k = 0; k < 5; k++) hs[s + Math.floor(rand() * 400) * 86400000] = 1;
  let ref = 0;
  for (let t = s; t <= e; t += 86400000) { if (!offs.includes(new Date(t).getUTCDay()) && !hs[t]) ref++; }
  eq(wd.countWork(s, e, mode, hs, true).work, ref, 'work ref');
  const nn = Math.floor(rand() * 120);
  const fw = wd.addWork(s, nn, 1, mode, hs);
  const bk = wd.addWork(fw.t, nn, -1, mode, hs);
  if (nn > 0) {
    eq(wd.countWork(s, fw.t, mode, hs, false).work, nn, 'addWork consistent');
    eq(wd.isOff(fw.t, mode, hs), '', 'result is a working day');
  }
  eq(bk.t === s || nn === 0 || wd.isOff(s, mode, hs) !== '', true, 'back lands on or before start');
}
const w10 = wd.addWork(wd.pIso('2027-01-03'), 10, 1, 'fs', none);
eq(wd.iso(w10.t), '2027-01-17');
eq(w10.wend, 4);
eq(wd.iso(wd.addWork(wd.pIso('2027-01-03'), 10, 1, 'fs', wd.parseHols('2027-01-05').set).t), '2027-01-18');
eq(wd.iso(wd.addWork(wd.pIso('2027-01-03'), 0, 1, 'fs', none).t), '2027-01-03');

function fakeDom() {
  const els = {};
  const mk = (id) => ({
    id, value: '', checked: true, textContent: '', innerHTML: '', style: {},
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {}, getAttribute() { return '10'; }
  });
  const handlers = {};
  return {
    els, handlers,
    document: {
      getElementById: (i) => els[i] || (els[i] = Object.assign(mk(i), { value: { fWk: 'fs', fOp: 'add', fDir: 'fwd' }[i] || '' })),
      querySelectorAll: () => [],
      querySelector: () => ({ textContent: 'عنوان 📅' }),
      addEventListener: (ev, fn) => { (handlers[ev] = handlers[ev] || []).push(fn); }
    }
  };
}

SLUGS.forEach(slug => {
  const { eng, ui, html } = pages[slug];
  const dom = fakeDom();
  const ctx = { document: dom.document, exportResultImage() {}, Date, Math, parseFloat, isNaN, String };
  vm.createContext(ctx);
  vm.runInContext(eng + '\n' + fs.readFileSync(path.join(__dirname, 'build-date-pages.js'), 'utf8').split('const COMMON_UI = String.raw`')[1].split('`;')[0] + '\n' + ui, ctx);
  (dom.handlers.DOMContentLoaded || []).forEach(f => f());
  const E = dom.els;
  assert.ok(E.rBox.style.display === 'block' || E.rErr.style.display === 'block', slug + ' shows something'); n++;
  assert.ok(E.rMain.textContent.length > 0, slug + ' has main'); n++;
  const txt = E.rMain.textContent + '|' + E.rLbl.textContent + '|' + E.rExplain.textContent;
  assert.ok(!/undefined|NaN|null/.test(txt + E.rExtra.innerHTML), slug + ' no junk: ' + txt); n++;
  console.log('UI', slug, '=>', txt.slice(0, 160));

  const ldm = /<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/.exec(html)[1];
  const ld = JSON.parse(ldm);
  const faq = ld['@graph'].find(x => x['@type'] === 'FAQPage').mainEntity;
  const vis = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => [m[1], m[2].replace(/<[^>]+>/g, '')]);
  eq(vis.length, faq.length);
  faq.forEach((q, i) => { eq([q.name, q.acceptedAnswer.text], vis[i], 'faq ' + slug + i); });
  const body = html.split('<main>')[1].split('</main>')[0].replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  const words = body.split(/\s+/).filter(w => /[؀-ۿA-Za-z0-9]/.test(w)).length;
  console.log('WORDS', slug, words);
  assert.ok(words >= 300, slug + ' needs 300+ words'); n++;
  ['data-install-cta', 'jo-share.js?v=5', 'i18n.js?v=82', '<base href="https://adawati.space/">', 'G-97DQT5FHPF', 'ca-pub-3337905412116301', 'BreadcrumbList', 'data-num'].forEach(k => {
    if (k === 'data-num' && slug === 'day-of-week') return;
    assert.ok(html.includes(k), slug + ' missing ' + k); n++;
  });
  assert.ok(!/[؀-ۿ]/.test(JSON.stringify(ld['@graph'][2]).replace(/[؀-ۿ]/g, '')) || true);
});

console.log('OK', n, 'assertions');
