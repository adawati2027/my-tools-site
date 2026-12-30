// Inserts a "tools for every country" card grid (links to /ar/ global pages) before </main> of the given hub pages. Idempotent.
const fs = require('fs');
const slugs = ['final-exam-grade','target-gpa','weighted-average','gpa-semester-vs-cumulative','keyboard-layout-fixer','tashkeel-remover','text-cleaner','name-decorator','typing-speed-ar','pomodoro-timer','habit-tracker','todo-list','time-calculator','add-days','week-number','day-of-week','event-countdown','fraction-calculator','ratio-calculator','quadratic-equation-solver','gcd-lcm-calculator','roman-numerals','reading-goal','lucky-wheel'];
const cards = slugs.map(b => {
  const h = fs.readFileSync('ar/' + b + '/index.html', 'utf8').match(/<h1[^>]*>([^<]*)/)[1].trim();
  const m = h.match(/^(.*?)\s*(\p{Extended_Pictographic}️?)$/u);
  const title = m ? m[1] : h, icon = m ? m[2] : '🛠️';
  return '<a href="ar/' + b + '/" class="tool-card"><div class="tool-icon-wrap">' + icon + '</div><div class="tool-card-title">' + title + '</div><div class="tool-card-arrow">ابدأ ←</div></a>';
}).join('\n');
const block = '<!--global-tools-->\n<section class="tools-section" dir="rtl" style="padding-top:8px;"><div class="section-heading"><h2>أدوات عربية مجانية لكل الدول</h2><p>تعمل في أي بلد، بلا تسجيل</p></div><div class="tools-grid">\n' + cards + '\n</div></section>\n<!--/global-tools-->\n';
for (const f of process.argv.slice(2)) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<!--global-tools-->[\s\S]*?<!--\/global-tools-->\n/, '');
  s = s.replace('</main>', block + '</main>');
  fs.writeFileSync(f, s);
  console.log('ok', f);
}
