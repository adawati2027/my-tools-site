const fs = require('fs');
const src = fs.readFileSync('../marble-sort/index.html', 'utf8').split('\n');
const head = src.slice(0, 16).join('\n').replace(',2500)', ',800)').replace('html.i18n-wait body{visibility:hidden}', 'html.i18n-wait body{opacity:0}body{transition:opacity .15s}');
const glFiles = (fs.readFileSync('sr-gl-load.js', 'utf8').match(/'[\w-]+\.js\?v=\d+'/g) || []).map(x => x.slice(1, -1));
const preload = glFiles.map(f => '<link rel="preload" as="script" href="jo/games/snow-rush/' + f + '">').join('\n') + '\n';
const nav = src.slice(71, 78).join('\n');
const fStart = src.findIndex(l => l.startsWith('</div></main>')), fEnd = src.findIndex((l, i) => i > fStart && l.startsWith('</footer>'));
const foot = src.slice(fStart + 1, fEnd + 1).join('\n');
const css = fs.readFileSync('sr.css', 'utf8');
const body = fs.readFileSync('sr-body.html', 'utf8');
const ld = {"@context":"https://schema.org","@graph":[{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"الرئيسية","item":"https://adawati.space/jo/"},{"@type":"ListItem","position":2,"name":"الألعاب","item":"https://adawati.space/jo/games/"},{"@type":"ListItem","position":3,"name":"لعبة انزلاق الثلج","item":"https://adawati.space/jo/games/snow-rush/"}]},{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"هل لعبة انزلاق الثلج مجانية؟","acceptedAnswer":{"@type":"Answer","text":"نعم، مجانية بالكامل وتعمل في المتصفح بدون تحميل."}},{"@type":"Question","name":"هل تُحفظ نتيجتي وعملاتي؟","acceptedAnswer":{"@type":"Answer","text":"نعم، تُحفظ أفضل نتيجة وعملاتك ومشترياتك على جهازك."}},{"@type":"Question","name":"هل تعمل اللعبة على الجوال؟","acceptedAnswer":{"@type":"Answer","text":"نعم، صُمّمت للجوال أولاً بالسحب واللمس، وتعمل أيضاً بلوحة المفاتيح على الحاسوب."}}]},{"@type":"VideoGame","name":"لعبة انزلاق الثلج","inLanguage":"ar","genre":"Endless runner","url":"https://adawati.space/jo/games/snow-rush/","isAccessibleForFree":true,"gamePlatform":"Web browser"}]};
const og = fs.existsSync('../../../og/jo_games_snow-rush.jpg') ? '<meta property="og:image" content="https://adawati.space/og/jo_games_snow-rush.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:image" content="https://adawati.space/og/jo_games_snow-rush.jpg">\n' : '';
const meta = `
<title>لعبة انزلاق الثلج — سباق البطريق على التلّ الثلجي | Adawati</title>
<meta name="description" content="لعبة جري لا نهائية مجانية: انزلق مع البطريق على تلّ ثلجي، تفادَ الأشجار والصخور والدببة، واجمع العملات والقوى الخاصة واكسر رقمك القياسي.">
<meta name="keywords" content="لعبة انزلاق الثلج, لعبة البطريق, لعبة جري, لعبة جوال مجانية, لعبة تزلج">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://adawati.space/jo/games/snow-rush/">
<link rel="alternate" hreflang="x-default" href="https://adawati.space/">
<link rel="alternate" hreflang="ar" href="https://adawati.space/jo/games/snow-rush/">
<link rel="alternate" hreflang="ar-JO" href="https://adawati.space/jo/games/snow-rush/">
<meta property="og:title" content="لعبة انزلاق الثلج | Adawati">
<meta property="og:description" content="انزلق مع البطريق، تفادَ العقبات واجمع العملات. لعبة جري مجانية للجوال.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://adawati.space/jo/games/snow-rush/">
<meta name="twitter:card" content="${og ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="لعبة انزلاق الثلج | Adawati">
${og}${preload}<link rel="stylesheet" href="../../../style.css?v=6">
<style>${css}</style>
</head>
<body class="sr-full">`;
const scripts = `
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="jo/games/snow-rush/sr-i18n.js?v=8"></script>
<script src="jo/games/snow-rush/sr-audio.js?v=6"></script>
<script src="jo/games/snow-rush/sr-real.js?v=2"></script>
<script src="jo/games/snow-rush/sr-fx.js?v=4"></script>
<script src="jo/games/snow-rush/sr-trad.js?v=5"></script>
<script src="jo/games/snow-rush/sr-art.js?v=14"></script>
<script src="jo/games/snow-rush/sr-scene.js?v=3"></script>
<script src="jo/games/snow-rush/sr-sync.js?v=13"></script>
<script src="jo/games/snow-rush/sr-gl-load.js?v=31"></script>
<script src="jo/games/snow-rush/sr-missions.js?v=1"></script>
<script src="jo/games/snow-rush/sr-summit.js?v=10"></script>
<script src="jo/games/snow-rush/sr-comm.js?v=5"></script>
<script src="jo/games/snow-rush/sr-game.js?v=70"></script>
<script src="jo/games/snow-rush/sr-board.js?v=5"></script>
<script src="jo/games/snow-rush/sr-race.js?v=5"></script>
<script src="jo/games/snow-rush/sr-ref.js?v=3"></script>
<script src="jo/games/snow-rush/sr-beat.js?v=5"></script>
<script src="jo/games/snow-rush/sr-daily.js?v=1"></script>
<script src="jo/games/snow-rush/sr-menu.js?v=1"></script>
<script src="i18n-lang-ar.js?v=4" defer></script>
<script src="i18n.js?v=80" defer></script>
</body>
</html>
`;
fs.writeFileSync('index.html', head + meta + '\n' + nav + '\n' + body + '\n' + foot + '\n' + scripts);
