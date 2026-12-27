'use strict';
// Localizes the JSON-LD of a generated language-variant page (/<lang>/<tool>/).
// Used by build-lang-pages.js and, as a CLI, to patch already generated pages:
//   node tools/lang-jsonld.js [--write]   (dry-run by default)
const fs = require('fs');
const path = require('path');
const BASE_URL = 'https://adawati.space';
const dec = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const LD_RE = /(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g;
const titleOf = h => { const m = h.match(/<title>([^<]*)<\/title>/); return m ? dec(m[1]).trim() : ''; };
const descOf = h => { const m = h.match(/<meta name="description" content="([^"]*)"/); return m ? dec(m[1]).trim() : ''; };
const nameOf = t => { const i = t.lastIndexOf(' | '); return (i > 0 ? t.slice(0, i) : t).trim(); };
const headOf = t => nameOf(t).split(' — ')[0].split(' – ')[0].trim();
function lastCrumb(html) {
  let found = null;
  html.replace(LD_RE, (all, a, body) => {
    try { const j = JSON.parse(body); (j['@graph'] || [j]).forEach(o => { if (o['@type'] === 'BreadcrumbList') found = o.itemListElement[o.itemListElement.length - 1]; }); } catch (e) {}
    return all;
  });
  return found;
}

// html: the variant page; rootHtml: the English root page of the same tool (to detect untranslated names)
function localize(html, code, tool, rootHtml) {
  const own = `${BASE_URL}/${code}/${tool}/`;
  const title = titleOf(html), desc = descOf(html);
  const rootTitle = rootHtml ? titleOf(rootHtml) : '';
  const rootCrumb = rootHtml ? lastCrumb(rootHtml) : null;
  const translated = title && title !== rootTitle;
  return html.replace(LD_RE, (all, a, body, c) => {
    let j;
    try { j = JSON.parse(body); } catch (e) { return all; }
    const fix = o => {
      if (!o || typeof o !== 'object') return;
      if (o['@type'] === 'WebApplication' && typeof o.url === 'string' && o.url.indexOf(BASE_URL + '/' + tool + '.html') === 0) {
        o.url = own;
        if (translated) { o.name = nameOf(title); if (desc) o.description = desc; }
      }
      if (o['@type'] === 'BreadcrumbList' && Array.isArray(o.itemListElement) && o.itemListElement.length) {
        const last = o.itemListElement[o.itemListElement.length - 1];
        if (typeof last.item === 'string' && last.item.indexOf(BASE_URL + '/' + tool + '.html') === 0) {
          last.item = own;
          if (translated && rootCrumb && last.name === rootCrumb.name) last.name = headOf(title);
        }
      }
    };
    (j['@graph'] || [j]).forEach(fix);
    const pre = body.slice(0, body.length - body.trimStart().length), post = body.slice(body.trimEnd().length);
    return a + pre + JSON.stringify(j).replace(/</g, String.fromCharCode(92) + 'u003c') + post + c;
  });
}
module.exports = { localize };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const write = process.argv.includes('--write');
  const src = fs.readFileSync(path.join(root, 'build-lang-pages.js'), 'utf8');
  const tools = (src.match(/const TOOLS = \[([\s\S]*?)\];/)[1].match(/'[^']+'/g) || []).map(s => s.slice(1, -1));
  let changed = 0, bad = 0;
  const list = [];
  for (const code of ['ar', 'fr', 'es', 'de', 'ru']) for (const tool of tools) {
    const f = path.join(root, code, tool, 'index.html');
    if (!fs.existsSync(f)) continue;
    const raw = fs.readFileSync(f, 'utf8');
    const bom = raw.charCodeAt(0) === 0xFEFF;
    const html = bom ? raw.slice(1) : raw;
    const rootF = path.join(root, tool + '.html');
    const out = localize(html, code, tool, fs.existsSync(rootF) ? fs.readFileSync(rootF, 'utf8') : '');
    if (out === html) continue;
    changed++; list.push(`${code}/${tool}/index.html`);
    if (write) fs.writeFileSync(f, (bom ? String.fromCharCode(0xFEFF) : '') + out, 'utf8');
  }
  console.log(`${write ? 'patched' : 'would patch'} ${changed} files`);
  if (write) console.log(list.join(String.fromCharCode(10)));
}
