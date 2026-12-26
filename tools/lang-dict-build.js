// Emits i18n-dict/<lang>/_common.json and i18n-dict/<lang>/<slug>.json from a worklist + tools/lang-dict/master.json.
// Usage: node tools/lang-dict-build.js work.json [--common=5]
const fs = require('fs'), path = require('path');
const work = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const COMMON = +((process.argv.find(a => a.startsWith('--common=')) || '--common=5').slice(9));
const master = JSON.parse(fs.readFileSync(path.join(__dirname, 'lang-dict', 'master.json'), 'utf8'));
const OUT = path.join(__dirname, '..', 'i18n-dict');
const slug = f => { const p = f.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '').replace(/^\/+|\/+$/g, ''); return p ? p.replace(/\//g, '__') : 'index'; };
fs.rmSync(OUT, { recursive: true, force: true });
const files = {}; let n = 0, missing = 0;
const put = (lang, name, k, v) => { ((files[lang + '/' + name] = files[lang + '/' + name] || {}))[k] = v; };
for (const [f, byLang] of Object.entries(work.perPage)) {
  for (const [lang, arr] of Object.entries(byLang)) {
    for (const t of arr) {
      const tr = master[t] && master[t][lang];
      if (!tr) { missing++; continue; }
      put(lang, work.strings[t].pages >= COMMON ? '_common' : slug(f), t, tr); n++;
    }
  }
}
for (const [k, v] of Object.entries(files)) {
  const p = path.join(OUT, k + '.json'); fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(v));
}
console.log('entries', n, 'files', Object.keys(files).length, 'untranslated', missing);
require('./dict-have.js')();
