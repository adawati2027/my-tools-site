// Replaces the "tools for every country" chip strip with real tool cards (one URL each: /ar/<slug>/) inside each hub's main grid.
// usage: node tools/add-global-cards.js [--write]  (re-run safe: removes earlier ar/ cards first)
const fs = require('fs');
const src = fs.readFileSync('tools/build-ar-tools-hub.js', 'utf8');
const T = eval(src.slice(src.indexOf('const T = ') + 10, src.indexOf('\n];') + 3).replace(/;\s*$/, ''));
const write = process.argv.includes('--write');
const PAGES = ['index.html', 'om/index.html', 'sa/index.html', 'ae/index.html', 'eg/index.html'];
const BG = { education: '#eff6ff', productivity: '#eef2ff' };
function cardsFor(page) {
  const eg = page.startsWith('eg/'), home = page === 'index.html';
  return T.map(t => {
    const cat = eg ? 'productivity' : (t[0] === 'study' || t[0] === 'math') ? 'education' : 'productivity';
    return `        <a href="ar/${t[1]}/" class="tool-card${home ? ' ar-only' : ''}" data-cat="${cat}" data-ar-global="1" data-search="${(t[3] + ' ' + t[4]).replace(/"/g, '')}"><div class="tool-icon-wrap" style="background:${BG[cat]};">${t[2]}</div><div class="tool-card-title">${t[3]}</div><div class="tool-card-desc">${t[4]}</div><div class="tool-card-arrow">ابدأ →</div></a>`;
  }).join('\n') + '\n';
}
for (const p of PAGES) {
  let s = fs.readFileSync(p, 'utf8');
  s = s.replace(/<style>\.gl-box[^\n]*<\/style>\n?/, '').replace(/<div class="gl-box[^\n]*\n?/, '').replace(/<!--\/?global-tools-->\n?/g, '');
  s = s.replace(/^[ \t]*<a href="ar\/[a-z-]+\/" class="tool-card[^\n]*<\/a>\n/gm, '');
  let best = -1, bestN = -1;
  const re = /<div class="tools-grid"[^>]*>/g; let m;
  while ((m = re.exec(s))) {
    const end = closeIdx(s, m.index);
    const n = (s.slice(m.index, end).match(/class="tool-card/g) || []).length;
    if (n > bestN) { bestN = n; best = m.index; }
  }
  if (best < 0) { console.log(p, 'NO GRID'); continue; }
  const end = closeIdx(s, best);
  const lineStart = s.lastIndexOf('\n', end) + 1;
  s = s.slice(0, lineStart) + cardsFor(p) + s.slice(lineStart);
  console.log(p, 'grid cards before:', bestN, 'inserted', T.length);
  if (write) fs.writeFileSync(p, s);
}
function closeIdx(s, from) {
  const re = /<div\b|<\/div>/g; re.lastIndex = from; let d = 0, m;
  while ((m = re.exec(s))) { if (m[0] === '</div>') { d--; if (d === 0) return m.index; } else d++; }
  return -1;
}
