// Makes a country-neutral /ar/<slug>/ copy of a generic /jo/ page; the /jo/ original keeps working but canonicals to the /ar/ copy.
// usage: node tools/make-global-copy.js jo/students/final-exam-grade [more jo paths...]
const fs = require('fs'), path = require('path');
const BASE = 'https://adawati.space/';
const MAP = {};
const args = process.argv.slice(2);
args.forEach(p => { MAP[p.replace(/\/$/, '')] = 'ar/' + path.basename(p); });
const out = [];
for (const src of args) {
  const from = src.replace(/\/$/, '');
  const to = MAP[from];
  let s = fs.readFileSync(path.join(from, 'index.html'), 'utf8');
  const origUrl = BASE + from + '/', newUrl = BASE + to + '/';
  // /jo original -> canonical to the global copy
  let jo = s.split(origUrl).join(origUrl);
  jo = jo.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + newUrl + '">')
    .replace(/<link rel="alternate" hreflang="x-default"[^>]*>\n?/, '<link rel="alternate" hreflang="x-default" href="' + newUrl + '">\n')
    .replace(/<link rel="alternate" hreflang="ar" href="[^"]*">/, '<link rel="alternate" hreflang="ar" href="' + newUrl + '">')
    .replace(/<link rel="alternate" hreflang="ar-JO"[^>]*>\n?/g, '')
    .replace(/"inLanguage":\s*"ar-JO"/g, '"inLanguage":"ar"');
  fs.writeFileSync(path.join(from, 'index.html'), jo);
  // global copy
  let g = s.split(origUrl).join(newUrl);
  for (const k of Object.keys(MAP)) { g = g.split('href="' + k + '/"').join('href="' + MAP[k] + '/"').split(BASE + k + '/').join(BASE + MAP[k] + '/'); }
  g = g.replace(/<link rel="alternate" hreflang="ar-JO"[^>]*>\n?/g, '')
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, '<link rel="alternate" hreflang="x-default" href="' + newUrl + '">')
    .replace(/"inLanguage":\s*"ar-JO"/g, '"inLanguage":"ar"')
    .replace(/"priceCurrency":\s*"JOD"/g, '"priceCurrency":"USD"')
    .replace(/"name":\s*"أدوات الأردن",\s*"item":\s*"https:\/\/adawati\.space\/jo\/"/g, '"name":"أدواتي","item":"https://adawati.space/"')
    .replace('Adawati 🇯🇴', 'Adawati')
    .replace('<a href="jo/" class="nav-brand">', '<a href="/" class="nav-brand">')
    .replace('<a href="jo/">أدوات الأردن</a>', '<a href="/">كل الأدوات</a>')
    .replace('<a href="jo/">→ العودة لأدوات الأردن</a>', '<a href="/">→ العودة إلى كل الأدوات</a>')
    .replace(/ 🇯🇴(<\/h1>)/, '$1')
    .replace('>🇯🇴 كل أدوات الأردن</a>', '>كل الأدوات</a>')
    .replace('<a href="jo/" style="font-size:13px', '<a href="/" style="font-size:13px')
    .replace('<a href="jo/">أدوات الأردن</a></div>', '<a href="/">كل الأدوات</a></div>');
  fs.mkdirSync(to, { recursive: true });
  fs.writeFileSync(path.join(to, 'index.html'), g);
  out.push(from + ' -> ' + to);
}
console.log(out.join('\n'));
