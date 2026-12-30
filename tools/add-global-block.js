// Inserts a compact "tools for every country" chip strip (links to /ar/ global pages) right after the hero of the given hub pages. Idempotent.
const fs = require('fs');
const slugs = ['final-exam-grade','target-gpa','weighted-average','keyboard-layout-fixer','typing-speed-ar','pomodoro-timer','tashkeel-remover','text-cleaner','name-decorator','gpa-semester-vs-cumulative','habit-tracker','todo-list','time-calculator','add-days','week-number','day-of-week','event-countdown','fraction-calculator','ratio-calculator','quadratic-equation-solver','gcd-lcm-calculator','roman-numerals','reading-goal','lucky-wheel'];
const ICON = { 'final-exam-grade': '📝', 'target-gpa': '🎯', 'gpa-semester-vs-cumulative': '📊' };
const chip = b => {
  const h = fs.readFileSync('ar/' + b + '/index.html', 'utf8').match(/<h1[^>]*>([^<]*)/)[1].trim();
  const m = h.match(/^(.*?)\s*(\p{Extended_Pictographic}️?)$/u);
  let title = (m ? m[1] : h).replace(/^.*?:\s*/, t => t.length < 26 ? '' : t);
  if (title.length > 30) title = title.slice(0, 28).replace(/\s\S*$/, '') + '…';
  return '<a class="gl-chip" href="ar/' + b + '/"><span>' + (ICON[b] || (m ? m[2] : '🛠️')) + '</span>' + title + '</a>';
};
const all = slugs.map(chip);
const css = '<style>.gl-box{max-width:1160px;margin:0 auto;padding:20px 18px 0}.gl-box h2{font-size:17px;margin:0 0 4px}.gl-box p{font-size:13px;color:var(--text-muted);margin:0 0 10px}.gl-row{display:flex;flex-wrap:wrap;gap:8px}.gl-chip{display:inline-flex;align-items:center;gap:6px;padding:9px 13px;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--text);font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap}.gl-chip:hover{border-color:var(--primary,#2563eb)}.gl-more summary{list-style:none;cursor:pointer;display:inline-flex;margin-top:8px;padding:9px 13px;border-radius:999px;background:var(--primary,#2563eb);color:#fff;font-size:14px;font-weight:700}.gl-more summary::-webkit-details-marker{display:none}.gl-more[open] summary{display:none}.gl-more .gl-row{margin-top:8px}</style>';
const block = '<!--global-tools-->\n' + css + '\n<div class="gl-box" dir="rtl"><h2>أدوات عربية مجانية لكل الدول</h2><p>تعمل في أي بلد، بلا تسجيل</p><div class="gl-row">' + all.slice(0, 8).join('') + '</div><details class="gl-more"><summary>عرض كل الأدوات (' + slugs.length + ')</summary><div class="gl-row">' + all.slice(8).join('') + '</div></details></div>\n<!--/global-tools-->\n';
for (const f of process.argv.slice(2)) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<!--global-tools-->[\s\S]*?<!--\/global-tools-->\n/, '');
  const i = s.indexOf('<section class="hero">'), j = s.indexOf('</section>', i);
  const k = j + '</section>'.length;
  const b = f === 'index.html' ? block.replace('class="gl-box"', 'class="gl-box ar-only"') : block;
  s = s.slice(0, k) + '\n' + b + s.slice(k);
  fs.writeFileSync(f, s);
  console.log('ok', f);
}
