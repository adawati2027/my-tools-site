// usage: node tools/build-team-bank.js → jo/games/who-is-smarter/bank/<slug>.json (q,o,c,t=tier 1..3, d, i=img) from each quiz page's QUESTIONS array
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const SLUGS = ['general-quiz','science-quiz','geography-quiz','jordan-quiz','islamic-history-quiz','inventions-quiz','animals-quiz','arabic-language-quiz','arabic-proverbs-quiz','culture-quiz','cooking-quiz','english-quiz','math-quiz','world-football-quiz','world-sports-quiz','songs-quiz','logo-quiz'];
const out = path.join(root, 'jo/games/who-is-smarter/bank');
fs.mkdirSync(out, { recursive: true });
const avg = a => a.reduce((s, x) => s + String(x).length, 0) / a.length;
const score = q => String(q.q).length / 50 + avg(q.opts) / 25 + (/\d/.test(q.opts[q.correct]) ? 1 : 0) + (/[A-Za-z]/.test(q.opts[q.correct]) && /[؀-ۿ]/.test(q.q) ? 0.5 : 0);
for (const s of SLUGS) {
  const html = fs.readFileSync(path.join(root, 'jo/games', s, 'index.html'), 'utf8');
  const i = html.indexOf('const QUESTIONS = [');
  if (i < 0) { console.log(s, 'NO QUESTIONS'); continue; }
  const st = i + 'const QUESTIONS = '.length;
  let j = html.indexOf('\n];', i); if (j < 0) j = html.indexOf('];', st) - 1;
  const arr = vm.runInNewContext('(' + html.slice(st, j + 2) + ')');
  const ok = arr.filter(q => Array.isArray(q.opts) && q.opts.length === 4 && typeof q.correct === 'number' && (s === 'logo-quiz' ? q.img : !q.img));
  const clean = ok.map((q, idx) => {
    const o = { q: q.q, o: q.opts, c: q.correct };
    if (q.difficulty) o.d = q.difficulty[0];
    if (q.img) o.i = q.img;
    o._s = score(q); o._p = idx; return o;
  });
  if (s === 'logo-quiz') clean.forEach(o => { o.t = o._p < clean.length * 0.34 ? 1 : o._p < clean.length * 0.67 ? 2 : 3; });
  else {
    const m = clean.filter(o => o.d !== 'h').sort((a, b) => a._s - b._s), h = clean.filter(o => o.d === 'h').sort((a, b) => a._s - b._s);
    m.forEach((o, k) => o.t = k < m.length * 0.5 ? 1 : 2);
    h.forEach((o, k) => o.t = k < h.length * 0.35 ? 2 : 3);
  }
  clean.forEach(o => { delete o._s; delete o._p; });
  fs.writeFileSync(path.join(out, s + '.json'), JSON.stringify(clean));
  const d = {}; clean.forEach(q => d[q.t] = (d[q.t] || 0) + 1);
  console.log(s, clean.length, '/', arr.length, JSON.stringify(d));
}
