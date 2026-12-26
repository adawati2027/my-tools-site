// Adds "__have__": [slugs...] to every i18n-dict/<lang>/_common.json so i18n.js only fetches
// per-page dictionaries that exist (no 404s). Idempotent; lang-dict-build.js calls it automatically.
// Manual run after any hand edit of i18n-dict:  node tools/dict-have.js [srcDir] [outDir]   (defaults: ../i18n-dict, in place)
const fs = require('fs'), path = require('path');
function run(srcDir, outDir) {
  const SRC = path.resolve(srcDir || path.join(__dirname, '..', 'i18n-dict'));
  const OUT = path.resolve(outDir || SRC);
  let n = 0;
  for (const lang of fs.readdirSync(SRC)) {
    const dir = path.join(SRC, lang);
    if (!fs.statSync(dir).isDirectory()) continue;
    const common = path.join(dir, '_common.json');
    if (!fs.existsSync(common)) continue;
    const have = fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== '_common.json').map(f => f.slice(0, -5)).sort();
    const data = JSON.parse(fs.readFileSync(common, 'utf8'));
    delete data.__have__;
    data.__have__ = have;
    fs.mkdirSync(path.join(OUT, lang), { recursive: true });
    fs.writeFileSync(path.join(OUT, lang, '_common.json'), JSON.stringify(data));
    n++;
    console.log(lang, 'pages with a dict:', have.length);
  }
  console.log('updated', n, '_common.json files');
}
module.exports = run;
if (require.main === module) run(process.argv[2], process.argv[3]);
