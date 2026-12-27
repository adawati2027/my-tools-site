// usage: node tools/build-team-bank.js [slug...] → jo/games/who-is-smarter/bank/<slug>.json (q,o,c,t=tier 1..3,d,i=img)
// reads `const QUESTIONS` of each quiz page; tier = real-difficulty estimate (tools/team-bank-rules.js: heuristic score + manual rules).
// world-flags is built separately: node tools/build-flags-bank.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./team-bank-rules.js');
const root = path.join(__dirname, '..');
const SRC = { 'oman-quiz': 'om/games/oman-quiz', 'saudi-quiz': 'sa/games/saudi-quiz', 'uae-quiz': 'ae/games/uae-quiz', 'egypt-quiz': 'eg/games/egypt-quiz' };
const SLUGS = ['general-quiz','science-quiz','geography-quiz','jordan-quiz','islamic-history-quiz','inventions-quiz','animals-quiz','arabic-language-quiz','arabic-proverbs-quiz','culture-quiz','cooking-quiz','english-quiz','math-quiz','world-football-quiz','world-sports-quiz','songs-quiz','logo-quiz','oman-quiz','saudi-quiz','uae-quiz','egypt-quiz'];
const out = path.join(root, 'jo/games/who-is-smarter/bank');
fs.mkdirSync(out, { recursive: true });

function load(s) {
  const html = fs.readFileSync(path.join(root, (SRC[s] || 'jo/games/' + s), 'index.html'), 'utf8');
  const i = html.indexOf('const QUESTIONS = [');
  if (i < 0) return null;
  const st = i + 'const QUESTIONS = '.length;
  let j = html.indexOf('\n];', i); if (j < 0) j = html.indexOf('];', st) - 1;
  return vm.runInNewContext('(' + html.slice(st, j + 2) + ')');
}
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const only = process.argv.slice(2);
const loaded = {};
for (const s of SLUGS) { loaded[s] = load(s); }
// document frequency of every word across all banks (fame proxy: names that appear in many questions are well known)
const df = R.buildDF(Object.values(loaded).filter(Boolean).flat());

for (const s of SLUGS) {
  if (only.length && !only.includes(s)) continue;
  seed = 7;
  const arr = loaded[s];
  if (!arr) { console.log(s, 'NO QUESTIONS'); continue; }
  const ok = arr.filter(q => Array.isArray(q.opts) && q.opts.length === 4 && typeof q.correct === 'number' && (s === 'logo-quiz' ? q.img : !q.img));
  let clean = ok.map((q, p) => {
    let o = { q: q.q, o: q.opts, c: q.correct, _p: p };
    if (q.difficulty) o.d = q.difficulty[0];
    if (q.img) o.i = q.img;
    return o;
  });
  if (SRC[s]) clean = clean.map(o => { const a = o.o[o.c]; const sh = o.o.map((x, k) => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return { ...o, o: sh, c: sh.indexOf(a) }; });
  clean = R.tier(s, clean, df);
  clean = clean.filter(o => o.t);
  fs.writeFileSync(path.join(out, s + '.json'), JSON.stringify(clean));
  const d = {}; clean.forEach(q => d[q.t] = (d[q.t] || 0) + 1);
  console.log(s, clean.length, '/', arr.length, JSON.stringify(d));
}
