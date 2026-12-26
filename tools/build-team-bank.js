// usage: node tools/build-team-bank.js → jo/games/who-is-smarter/bank/<slug>.json from each quiz page's QUESTIONS array
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const SLUGS = ['general-quiz','science-quiz','geography-quiz','jordan-quiz','islamic-history-quiz','inventions-quiz','animals-quiz','arabic-language-quiz','arabic-proverbs-quiz','culture-quiz','cooking-quiz','english-quiz','math-quiz','world-football-quiz','world-sports-quiz','songs-quiz'];
const out = path.join(root, 'jo/games/who-is-smarter/bank');
fs.mkdirSync(out, { recursive: true });
for (const s of SLUGS) {
  const html = fs.readFileSync(path.join(root, 'jo/games', s, 'index.html'), 'utf8');
  const i = html.indexOf('const QUESTIONS = [');
  if (i < 0) { console.log(s, 'NO QUESTIONS'); continue; }
  let j = html.indexOf('\n];', i);
  const src = html.slice(i + 'const QUESTIONS = '.length, j + 2);
  const arr = vm.runInNewContext('(' + src + ')');
  const clean = arr.filter(q => !q.img && Array.isArray(q.opts) && q.opts.length === 4 && typeof q.correct === 'number')
    .map(q => { const o = { q: q.q, o: q.opts, c: q.correct }; if (q.difficulty) o.d = q.difficulty[0]; return o; });
  fs.writeFileSync(path.join(out, s + '.json'), JSON.stringify(clean));
  const d = {}; clean.forEach(q => d[q.d || '-'] = (d[q.d || '-'] || 0) + 1);
  console.log(s, clean.length, '/', arr.length, JSON.stringify(d));
}
