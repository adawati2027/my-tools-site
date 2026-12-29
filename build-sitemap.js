'use strict';
const fs = require('fs');
const path = require('path');

const BASE = 'https://adawati.space';
const { lastmodFor, save } = require('./tools/lastmod');

const TOOLS = [
  'age-calculator','bmi-calculator','compound-interest','currency-converter',
  'date-diff','diet-plan','discount-calculator','end-of-service',
  'file-converter','hijri-converter','image-compressor','loan-calculator',
  'password-generator','percentage-calculator','qr-generator','random-number',
  'salary-calculator','stopwatch','timezone-converter','tip-calculator',
  'unit-converter','vat-calculator','word-counter',
  'kids-learn','memory-game','number-guess','quick-math','reaction-test',
  'car-game','jump-game','video-compressor'
];

const LANGS = ['ar','fr','es','de','ru'];

const EXTRA = {
  'salary-calculator':     [{ hl:'ar-OM', href:`${BASE}/om/salary-calculator/` }],
  'vat-calculator':        [{ hl:'en-AE', href:`${BASE}/ae/vat-calculator/` }, { hl:'ar-SA', href:`${BASE}/sa/vat-calculator/` }],
  'tip-calculator':        [{ hl:'en-US', href:`${BASE}/us/tip-calculator/` }],
  'percentage-calculator': [{ hl:'en-GB', href:`${BASE}/uk/percentage-calculator/` }],
};

function urlEntry(loc, priority, changefreq) {
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmodFor(loc)}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

const entries = [];

// Homepage
entries.push(urlEntry(`${BASE}/`, '1.0', 'weekly'));

// Country pages
for (const code of ['om','ae','sa','us','uk','jo','bd','eg','in','ph','pk']) {
  entries.push(urlEntry(`${BASE}/${code}/`, '0.8', 'weekly'));
}

// Country-specific tool pages
const countryTools = [
  `${BASE}/om/salary-calculator/`,
  `${BASE}/ae/vat-calculator/`,
  `${BASE}/sa/vat-calculator/`,
  `${BASE}/us/tip-calculator/`,
  `${BASE}/uk/percentage-calculator/`,
  `${BASE}/jo/calculators/university-gpa/`,
  `${BASE}/jo/calculators/tawjihi-average/`,
  `${BASE}/jo/calculators/tawjihi-target/`,
  `${BASE}/jo/health/water-intake/`,
  `${BASE}/jo/health/pregnancy-due-date/`,
  `${BASE}/jo/health/ideal-weight/`,
  `${BASE}/jo/health/sleep-calculator/`,
  `${BASE}/jo/health/heart-rate-zones/`,
  `${BASE}/jo/calculators/net-salary/`,
  `${BASE}/jo/calculators/sales-tax/`,
  `${BASE}/jo/calculators/car-installment/`,
  `${BASE}/jo/calculators/fuel-trip-cost/`,
  `${BASE}/jo/tools/job-offer-compare/`,
  `${BASE}/jo/tools/cash-vs-installment/`,
  `${BASE}/jo/tools/days-to-payday/`,
  `${BASE}/jo/tools/cheaper-pack/`,
  `${BASE}/jo/tools/hourly-wage/`,
  `${BASE}/jo/tools/savings-goal/`,
  `${BASE}/jo/tools/budget-split/`,
  `${BASE}/jo/tools/pomodoro-timer/`,
  `${BASE}/jo/tools/voice-changer/`,
  `${BASE}/jo/tools/split-bill/`,
  `${BASE}/jo/tools/reading-goal/`,
  `${BASE}/jo/tools/event-countdown/`,
  `${BASE}/jo/tools/todo-list/`,
  `${BASE}/jo/tools/habit-tracker/`,
  `${BASE}/jo/tools/shopping-list/`,
  `${BASE}/jo/tools/outsider-game/`,
  `${BASE}/jo/tools/lucky-wheel/`,
  `${BASE}/jo/tools/which-more/`,
  `${BASE}/jo/tools/hangman-ar/`,
  `${BASE}/jo/tools/xo-game/`,
  `${BASE}/jo/tools/sudoku/`,
  `${BASE}/jo/tools/word-search/`,
  `${BASE}/jo/tools/crossword/`,
  `${BASE}/jo/tools/chinese-gender-chart/`,
  `${BASE}/jo/tools/tafqeet/`,
  `${BASE}/jo/tools/whatsapp-link/`,
  `${BASE}/jo/tools/name-decorator/`,
  `${BASE}/jo/tools/cv-builder/`,
  `${BASE}/jo/tools/typing-speed-ar/`,
  `${BASE}/jo/tools/invoice-generator/`,
  `${BASE}/jo/calculators/package-customs/`,
  `${BASE}/jo/emergency-numbers/`,
  `${BASE}/jo/prayer-times/`,
  `${BASE}/ramadan/`,
  `${BASE}/jo/weather/`,
  `${BASE}/jo/fuel-prices/`,
  `${BASE}/jo/holidays/`,
  `${BASE}/jo/calculators/social-security/`,
  `${BASE}/jo/calculators/social-security-pension/`,
  `${BASE}/jo/calculators/income-tax/`,
  `${BASE}/jo/calculators/car-cost/`,
  `${BASE}/jo/calculators/university-cost/`,
  `${BASE}/jo/tools/government-vs-private/`,
  `${BASE}/jo/tools/jordan-vs-gulf/`,
  `${BASE}/jo/calculators/rent-vs-buy/`,
  `${BASE}/jo/calculators/zakat/`,
  `${BASE}/jo/calculators/wedding-cost/`,
  `${BASE}/jo/games/`,
  `${BASE}/jo/games/jordan-quiz/`,
  `${BASE}/om/games/oman-quiz/`,
  `${BASE}/sa/games/saudi-quiz/`,
  `${BASE}/ae/games/uae-quiz/`,
  `${BASE}/eg/games/egypt-quiz/`,
  `${BASE}/jo/games/world-sports-quiz/`,
  `${BASE}/jo/games/world-football-quiz/`,
  `${BASE}/jo/games/songs-quiz/`,
  `${BASE}/jo/games/cooking-quiz/`,
  `${BASE}/jo/games/makeup-quiz/`,
  `${BASE}/jo/games/math-quiz/`,
  `${BASE}/jo/games/arabic-language-quiz/`,
  `${BASE}/jo/games/english-quiz/`,
  `${BASE}/jo/games/arabic-proverbs-quiz/`,
  `${BASE}/jo/games/general-quiz/`,
  `${BASE}/jo/games/geography-quiz/`,
  `${BASE}/jo/games/islamic-history-quiz/`,
  `${BASE}/jo/games/science-quiz/`,
  `${BASE}/jo/games/inventions-quiz/`,
  `${BASE}/jo/games/animals-quiz/`,
  `${BASE}/jo/games/culture-quiz/`,
  `${BASE}/jo/games/logo-quiz/`,
  `${BASE}/jo/games/wordle/`,
  `${BASE}/jo/games/who-is-smarter/`,
  `${BASE}/jo/games/daily-challenge/`,
  `${BASE}/jo/resources/student-teacher-tools/`,
  `${BASE}/jo/resources/group-trivia-games/`,
  `${BASE}/jo/resources/daily-calculators/`,
  `${BASE}/jo/today/`,
  `${BASE}/jo/tools/weighted-average/`,
  `${BASE}/jo/tools/time-calculator/`,
  `${BASE}/jo/tools/roman-numerals/`,
  `${BASE}/jo/tools/day-of-week/`,
  `${BASE}/jo/tools/week-number/`,
  `${BASE}/jo/tools/add-days/`,
  `${BASE}/jo/tools/working-days/`,
  `${BASE}/jo/tools/tashkeel-remover/`,
  `${BASE}/jo/tools/keyboard-layout-fixer/`,
  `${BASE}/jo/tools/arabic-digits-converter/`,
  `${BASE}/jo/tools/text-cleaner/`,
  `${BASE}/jo/tools/fraction-calculator/`,
  `${BASE}/jo/tools/gcd-lcm-calculator/`,
  `${BASE}/jo/tools/ratio-calculator/`,
  `${BASE}/jo/tools/quadratic-equation-solver/`,
  `${BASE}/jo/games/marble-sort/`,
  `${BASE}/jo/games/snow-rush/`,
  `${BASE}/jo/games/water-sort/`,
  `${BASE}/jo/games/royal-blast/`,
  `${BASE}/app/`,
  `${BASE}/follow/`,
  `${BASE}/family-league/`,
  `${BASE}/jo/gold-price/`,
  `${BASE}/jo/students/scholarships-loans/`,
  `${BASE}/jo/students/masters-guide/`,
  `${BASE}/jo/students/bachelor-guide/`,
  `${BASE}/jo/students/what-can-i-study/`,
  `${BASE}/jo/students/credit-hours-planner/`,
  `${BASE}/jo/students/final-exam-grade/`,
  `${BASE}/jo/students/absence-calculator/`,
  `${BASE}/jo/students/target-gpa/`,
  `${BASE}/jo/students/gpa-semester-vs-cumulative/`,
  `${BASE}/jo/tools/what-to-cook/`,
  `${BASE}/jo/students/parallel-results/`,
  `${BASE}/jo/ads/`,
  `${BASE}/sponsor/`,
  `${BASE}/jo/restaurants/`,
  `${BASE}/quran/`,
  `${BASE}/quran/mushaf/`,
  `${BASE}/quran/hadith/`,
  `${BASE}/quran/nasiha/`,
  `${BASE}/quran/tajweed/`,
  `${BASE}/quran/tajweed/test/`,
  `${BASE}/jo/students/best-tools/`,
  `${BASE}/jo/students/tools/`,
  `${BASE}/om/gold-price/`,
  `${BASE}/om/weather/`,
  `${BASE}/om/prayer-times/`,
  `${BASE}/sa/gold-price/`,
  `${BASE}/sa/weather/`,
  `${BASE}/sa/prayer-times/`,
  `${BASE}/ae/gold-price/`,
  `${BASE}/ae/weather/`,
  `${BASE}/ae/prayer-times/`,
  `${BASE}/us/gold-price/`,
  `${BASE}/us/weather/`,
  `${BASE}/us/prayer-times/`,
  `${BASE}/uk/gold-price/`,
  `${BASE}/uk/weather/`,
  `${BASE}/uk/prayer-times/`,
];

// 5-module expansion to all 6 countries (holidays, fuel-prices, car-cost,
// wedding-cost, university-cost) — built 2026-09-10, previously jo/om-only.
for (const code of ['om','sa','ae','us','uk']) {
  countryTools.push(
    `${BASE}/${code}/holidays/`,
    `${BASE}/${code}/fuel-prices/`,
    `${BASE}/${code}/calculators/car-cost/`,
    `${BASE}/${code}/calculators/wedding-cost/`,
    `${BASE}/${code}/calculators/university-cost/`,
  );
}

// Emergency numbers extended to all 6 countries — built 2026-09-13, previously jo-only.
for (const code of ['om','sa','ae','us','uk']) {
  countryTools.push(`${BASE}/${code}/emergency-numbers/`);
}

// Oman study-hours planner — built 2026-12-29
countryTools.push(`${BASE}/om/calculators/study-planner/`);

// Saudi GOSI retirement pension calculator — built 2026-09-16
countryTools.push(`${BASE}/sa/calculators/gosi-pension/`);

// UAE + Saudi end-of-service gratuity calculators — built 2026-09-16
countryTools.push(`${BASE}/ae/calculators/end-of-service/`, `${BASE}/sa/calculators/end-of-service/`);
for (const url of countryTools) {
  entries.push(urlEntry(url, '0.7', 'monthly'));
}

// Static pages
for (const page of ['about.html','contact.html']) {
  entries.push(urlEntry(`${BASE}/${page}`, '0.4', 'yearly'));
}

// Root tool pages (English)
for (const tool of TOOLS) {
  entries.push(urlEntry(`${BASE}/${tool}.html`, '0.9', 'monthly'));
}

// Language variant pages
for (const lang of LANGS) {
  for (const tool of TOOLS) {
    entries.push(urlEntry(`${BASE}/${lang}/${tool}/`, '0.7', 'monthly'));
  }
}

// Root-only English pages with no lang variants (not in TOOLS on purpose —
// adding them there would generate {lang}/{tool}/ sitemap entries for pages
// that don't actually exist). Found missing entirely from the sitemap via
// an audit 2026-09-10 — these are all real, substantial pages that simply
// fell through the cracks of the TOOLS list.
const KIDS_ROOT_ONLY = [
  'kids-alphabet','kids-colors-shapes','kids-first-words','kids-clock','kids-flags','kids-math','kids-money',
  'wifi-qr-generator','kids-science','kids-spelling','kids-times-tables','kids-typing',
];
for (const tool of KIDS_ROOT_ONLY) {
  entries.push(urlEntry(`${BASE}/${tool}.html`, '0.7', 'monthly'));
}
for (const tool of ['kids-first-words','kids-colors-shapes']) {
  entries.push(urlEntry(`${BASE}/ar/${tool}/`, '0.7', 'monthly'));
}

const OMAN_GUIDES = [
  'oman-cost-of-living','oman-labour-law-guide','oman-loan-guide',
  'oman-minimum-wage','oman-salary-guide','oman-salary-slip-guide',
  'oman-tax-guide','oman-vat-guide','oman-visa-guide','oman-working-hours-guide',
];
for (const page of OMAN_GUIDES) {
  entries.push(urlEntry(`${BASE}/${page}.html`, '0.6', 'monthly'));
}

const OMR_CONVERTERS = ['omr-to-bdt','omr-to-egp','omr-to-inr','omr-to-php','omr-to-pkr'];
for (const page of OMR_CONVERTERS) {
  entries.push(urlEntry(`${BASE}/${page}.html`, '0.7', 'weekly'));
}

// Root-only generic converters, no lang variants yet — built 2026-09-24
const DATA_CONVERTERS = ['binary-converter','ascii-converter','color-converter','base64-converter','json-formatter','url-encoder-decoder','uuid-generator','regex-tester'];
for (const page of DATA_CONVERTERS) {
  entries.push(urlEntry(`${BASE}/${page}.html`, '0.7', 'monthly'));
}

entries.push(urlEntry(`${BASE}/construction-calculator.html`, '0.7', 'monthly'));
entries.push(urlEntry(`${BASE}/in/epf-calculator/`, '0.7', 'monthly'));
entries.push(urlEntry(`${BASE}/remittance-comparison.html`, '0.7', 'monthly'));
entries.push(urlEntry(`${BASE}/remittance-oman-to-india.html`, '0.6', 'monthly'));
entries.push(urlEntry(`${BASE}/api.html`, '0.5', 'monthly'));
entries.push(urlEntry(`${BASE}/embed.html`, '0.5', 'monthly'));
entries.push(urlEntry(`${BASE}/remittance-uae-to-bangladesh.html`, '0.6', 'monthly'));
entries.push(urlEntry(`${BASE}/flat-vs-reducing-balance-loan-guide.html`, '0.6', 'yearly'));

for (const page of ['privacy.html','terms.html','delete-account.html']) {
  entries.push(urlEntry(`${BASE}/${page}`, '0.3', 'yearly'));
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), xml, 'utf8');
save();
console.log(`Sitemap written: ${entries.length} URL entries`);
