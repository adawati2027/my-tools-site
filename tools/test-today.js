/* node tools/test-today.js  - engine assertions + HTML wiring check (no browser needed) */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', 'jo', 'today');
const E = require(path.join(root, 'today-engine.js'));

// determinism + answer is solvable + 4 unique options, 3 years of days
for (let i = 0; i < 1100; i++) {
  const d = E.fromDayNum(E.dayNum('2026-12-26') + i), a = E.challengeOfDay(d), b = E.challengeOfDay(d);
  assert.deepStrictEqual(a, b);
  assert.strictEqual(new Set(a.opts).size, 4, d);
  assert(a.correct >= 0 && a.correct < 4, d);
}
// independent re-check of the arithmetic kinds
for (let i = 0; i < 400; i++) {
  const d = E.fromDayNum(E.dayNum('2027-01-01') + i), c = E.challengeOfDay(d), nums = (c.q.match(/\d+/g) || []).map(Number), ans = +c.opts[c.correct];
  if (c.kind === 0) assert.strictEqual(ans, nums[0] + nums[1], d);
  if (c.kind === 1) assert.strictEqual(ans, nums[0] * nums[1], d);
  if (c.kind === 2) assert.strictEqual(ans, nums[0] * nums[1] / 100, d);
  if (c.kind === 3) { const [x, y, z] = nums; assert([z + (y - x), z * (y / x)].includes(ans), d); }
  if (c.kind === 4) { const k = nums[0], wd = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']; assert.strictEqual(c.opts[c.correct], wd[(E.weekday(d) + k) % 7], d); }
}
// streak rules
const T = n => E.fromDayNum(E.dayNum('2027-03-01') + n);
let st = E.emptyState();
for (let i = 0; i < 7; i++) E.complete(st, T(i));
assert.strictEqual(st.streak, 7); assert.strictEqual(st.freezes, 1);
let r = E.complete(st, T(8)); assert(r.frozen); assert.strictEqual(st.streak, 8); assert.strictEqual(st.freezes, 0);
assert.strictEqual(E.complete(st, T(8)).counted, false);
r = E.complete(st, T(16)); assert(r.lost === 8 && st.streak === 1 && st.best === 8);
assert.strictEqual(E.liveStreak({ last: T(0), streak: 5, freezes: 0 }, T(2)), 0);
assert.strictEqual(E.liveStreak({ last: T(0), streak: 5, freezes: 1 }, T(2)), 5);
// numbers, countdowns, ramadan
assert.strictEqual(E.ramadan('2026-12-26').date, '2027-02-08');
assert(E.countdowns('2026-12-26', new Date()).length >= 3);
for (let i = 0; i < 400; i++) { const o = E.numberOfDay(E.fromDayNum(E.dayNum('2026-01-01') + i)); assert(o.n !== undefined && o.label); }
// ics
const ics = E.icsReminder(19, 0, new Date('2026-12-26T10:00:00Z'));
assert(/DTSTART:20261226T190000\r\n/.test(ics) && /RRULE:FREQ=DAILY/.test(ics));
ics.split('\r\n').forEach(l => assert(Buffer.byteLength(l) <= 75, 'ics line too long: ' + l));
assert(E.shareText(3, true).includes('id6824287485') && E.shareText(3, true).includes('space.adawati.app'));

// HTML wiring: every $('id') used in the UI exists in the page, JSON-LD parses, required tags present
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), ui = fs.readFileSync(path.join(root, 'today-ui.js'), 'utf8');
[...ui.matchAll(/\$\('([A-Za-z]+)'\)/g)].forEach(m => assert(html.includes('id="' + m[1] + '"'), 'missing id ' + m[1]));
[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].forEach(m => JSON.parse(m[1]));
['<base href="https://adawati.space/">', 'G-97DQT5FHPF', 'ca-pub-3337905412116301', 'i18n.js?v=82', 'data-install-cta=', 'data-install-placement="today"', 'rel="canonical"'].forEach(s => assert(html.includes(s), 'missing ' + s));
console.log('OK');
