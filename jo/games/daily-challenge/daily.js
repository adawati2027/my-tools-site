(function () {
'use strict';
var NL = String.fromCharCode(10);
var BADCH = '<>&"#?=' + String.fromCharCode(39);
var LANGS = ['ar', 'en', 'fr', 'es', 'de', 'ru'];
var LI = 0;
try {
  var sl = localStorage.getItem('lang');
  LI = sl && LANGS.indexOf(sl) > -1 ? LANGS.indexOf(sl) : (sl ? 1 : 0);
} catch (e) { LI = 0; }
var IS_AR = LI === 0;

/* slug, emoji, ar, en, fr, es, de, ru */
var POOL = [
  ['geography-quiz', '🌍', 'الجغرافيا', 'Geography', 'Géographie', 'Geografía', 'Geografie', 'География'],
  ['science-quiz', '🔬', 'العلوم', 'Science', 'Sciences', 'Ciencia', 'Wissenschaft', 'Наука'],
  ['general-quiz', '🌐', 'معلومات عامة', 'General knowledge', 'Culture générale', 'Cultura general', 'Allgemeinwissen', 'Общие знания'],
  ['world-history', '🏛️', 'التاريخ', 'History', 'Histoire', 'Historia', 'Geschichte', 'История'],
  ['space-quiz', '🪐', 'الفضاء', 'Space', 'Espace', 'Espacio', 'Weltraum', 'Космос'],
  ['human-body', '🫀', 'جسم الإنسان', 'Human body', 'Corps humain', 'Cuerpo humano', 'Menschlicher Körper', 'Тело человека'],
  ['animals-quiz', '🦁', 'الحيوانات', 'Animals', 'Animaux', 'Animales', 'Tiere', 'Животные'],
  ['culture-quiz', '🎭', 'الثقافة', 'Culture', 'Culture', 'Cultura', 'Kultur', 'Культура'],
  ['inventions-quiz', '💡', 'الاختراعات', 'Inventions', 'Inventions', 'Inventos', 'Erfindungen', 'Изобретения'],
  ['jordan-quiz', '🇯🇴', 'الأردن', 'Jordan', 'Jordanie', 'Jordania', 'Jordanien', 'Иордания'],
  ['jordan-history-quiz', '🏰', 'تاريخ الأردن', 'Jordan history', 'Histoire de la Jordanie', 'Historia de Jordania', 'Geschichte Jordaniens', 'История Иордании'],
  ['jordan-sites-quiz', '🏜️', 'معالم الأردن', 'Jordan landmarks', 'Sites de Jordanie', 'Lugares de Jordania', 'Orte in Jordanien', 'Места Иордании'],
  ['arabic-language-quiz', '📖', 'اللغة العربية', 'Arabic language', 'Langue arabe', 'Lengua árabe', 'Arabische Sprache', 'Арабский язык'],
  ['math-quiz', '🧮', 'الرياضيات', 'Math', 'Maths', 'Matemáticas', 'Mathe', 'Математика'],
  ['world-capitals', '🏙️', 'العواصم', 'Capitals', 'Capitales', 'Capitales', 'Hauptstädte', 'Столицы'],
  ['tech-internet', '💻', 'التقنية والإنترنت', 'Tech and internet', 'Tech et internet', 'Tecnología e internet', 'Technik und Internet', 'Технологии и интернет'],
  ['chemistry-physics', '⚗️', 'الكيمياء والفيزياء', 'Chemistry and physics', 'Chimie et physique', 'Química y física', 'Chemie und Physik', 'Химия и физика'],
  ['world-football-quiz', '⚽', 'كرة القدم', 'Football', 'Football', 'Fútbol', 'Fußball', 'Футбол'],
  ['world-sports-quiz', '🏆', 'الرياضة', 'Sports', 'Sport', 'Deportes', 'Sport', 'Спорт'],
  ['plants-nature', '🌿', 'النباتات والطبيعة', 'Plants and nature', 'Plantes et nature', 'Plantas y naturaleza', 'Pflanzen und Natur', 'Растения и природа'],
  ['famous-scientists', '🧑‍🔬', 'العلماء', 'Scientists', 'Scientifiques', 'Científicos', 'Wissenschaftler', 'Учёные'],
  ['rivers-mountains', '⛰️', 'الأنهار والجبال', 'Rivers and mountains', 'Fleuves et montagnes', 'Ríos y montañas', 'Flüsse und Berge', 'Реки и горы'],
  ['world-landmarks', '🗼', 'معالم العالم', 'World landmarks', 'Monuments du monde', 'Monumentos del mundo', 'Wahrzeichen der Welt', 'Достопримечательности мира'],
  ['cooking-quiz', '🍳', 'الطبخ', 'Cooking', 'Cuisine', 'Cocina', 'Kochen', 'Кулинария'],
  ['movies-quiz', '🎬', 'الأفلام', 'Movies', 'Films', 'Películas', 'Filme', 'Фильмы'],
  ['ancient-civilizations', '🏺', 'الحضارات القديمة', 'Ancient civilizations', 'Civilisations anciennes', 'Civilizaciones antiguas', 'Antike Kulturen', 'Древние цивилизации'],
  ['video-games', '🎮', 'ألعاب الفيديو', 'Video games', 'Jeux vidéo', 'Videojuegos', 'Videospiele', 'Видеоигры'],
  ['cars-quiz', '🚗', 'السيارات', 'Cars', 'Voitures', 'Coches', 'Autos', 'Автомобили'],
  ['arab-world-quiz', '🗺️', 'العالم العربي', 'Arab world', 'Monde arabe', 'Mundo árabe', 'Arabische Welt', 'Арабский мир']
];

var TX = {
  title: ['تحدي أدواتي اليومي', 'Adawati Daily Challenge', 'Défi quotidien Adawati', 'Reto diario de Adawati', 'Adawati Tages-Challenge', 'Ежедневный челлендж Adawati'],
  sub: ['خمسة أسئلة جديدة كل يوم، والأسئلة نفسها لكل الناس. كم نقطة تجمع؟', 'Five new questions every day, the same for everyone. How many can you get?', 'Cinq nouvelles questions chaque jour, les mêmes pour tout le monde. Combien en aurez-vous ?', 'Cinco preguntas nuevas cada día, las mismas para todos. ¿Cuántas aciertas?', 'Jeden Tag fünf neue Fragen, für alle dieselben. Wie viele schaffst du?', 'Пять новых вопросов каждый день, одинаковых для всех. Сколько наберёте?'],
  note: ['', '(questions are in Arabic)', '(les questions sont en arabe)', '(las preguntas están en árabe)', '(die Fragen sind auf Arabisch)', '(вопросы на арабском)'],
  start: ['ابدأ التحدي 🚀', 'Start the challenge 🚀', 'Lancer le défi 🚀', 'Empezar el reto 🚀', 'Challenge starten 🚀', 'Начать челлендж 🚀'],
  resume: ['تابع التحدي ▶', 'Continue the challenge ▶', 'Reprendre le défi ▶', 'Continuar el reto ▶', 'Challenge fortsetzen ▶', 'Продолжить ▶'],
  preparing: ['جاري تحضير الأسئلة...', 'Getting the questions ready...', 'Préparation des questions...', 'Preparando las preguntas...', 'Fragen werden vorbereitet...', 'Готовим вопросы...'],
  r_q: ['أسئلة', 'questions', 'questions', 'preguntas', 'Fragen', 'вопросов'],
  r_s: ['ثانية لكل سؤال', 'seconds each', 'secondes chacune', 'segundos cada una', 'Sekunden je Frage', 'секунд на вопрос'],
  r_t: ['أقسام مختلفة', 'different topics', 'thèmes différents', 'temas distintos', 'verschiedene Themen', 'разных тем'],
  streak: ['🔥 الأيام المتتالية: {n}', '🔥 Day streak: {n}', '🔥 Série de jours : {n}', '🔥 Racha de días: {n}', '🔥 Tage in Folge: {n}', '🔥 Дней подряд: {n}'],
  best: ['🏅 أفضل سلسلة: {n}', '🏅 Best streak: {n}', '🏅 Meilleure série : {n}', '🏅 Mejor racha: {n}', '🏅 Beste Serie: {n}', '🏅 Лучшая серия: {n}'],
  today: ['اليوم', 'Today', 'Aujourd’hui', 'Hoy', 'Heute', 'Сегодня'],
  friend: ['🏆 {n} حصل على {s}/5 في تحدي {d}. هل تتفوّق عليه؟', '🏆 {n} scored {s}/5 on the {d} challenge. Can you beat it?', '🏆 {n} a obtenu {s}/5 au défi du {d}. Saurez-vous faire mieux ?', '🏆 {n} sacó {s}/5 en el reto del {d}. ¿Puedes superarlo?', '🏆 {n} hat {s}/5 bei der Challenge vom {d} erreicht. Kannst du das schlagen?', '🏆 {n} набрал(а) {s}/5 в челлендже {d}. Сможете лучше?'],
  your_friend: ['صديقك', 'Your friend', 'Votre ami', 'Tu amigo', 'Dein Freund', 'Ваш друг'],
  expired: ['رابط التحدي قديم (نقبل آخر 7 أيام فقط)، لذلك تلعب تحدي اليوم.', 'This challenge link is too old (only the last 7 days work), so you are playing today’s challenge.', 'Ce lien est trop ancien (7 derniers jours seulement) : voici le défi du jour.', 'Este enlace es demasiado antiguo (solo los últimos 7 días), así que juegas el reto de hoy.', 'Dieser Link ist zu alt (nur die letzten 7 Tage), du spielst die heutige Challenge.', 'Ссылка устарела (работают только последние 7 дней), поэтому вы играете сегодняшний челлендж.'],
  q_of: ['سؤال {a} من {b}', 'Question {a} of {b}', 'Question {a} sur {b}', 'Pregunta {a} de {b}', 'Frage {a} von {b}', 'Вопрос {a} из {b}'],
  secs: ['{n} ث', '{n}s', '{n} s', '{n} s', '{n} s', '{n} с'],
  time_up: ['⏱️ انتهى الوقت!', '⏱️ Time’s up!', '⏱️ Temps écoulé !', '⏱️ ¡Se acabó el tiempo!', '⏱️ Zeit abgelaufen!', '⏱️ Время вышло!'],
  right: ['✅ أحسنت!', '✅ Correct!', '✅ Bravo !', '✅ ¡Correcto!', '✅ Richtig!', '✅ Верно!'],
  wrong: ['❌ ليست هذه الإجابة', '❌ Not quite', '❌ Raté', '❌ Casi', '❌ Leider falsch', '❌ Неверно'],
  next: ['التالي ←', 'Next →', 'Suivant →', 'Siguiente →', 'Weiter →', 'Дальше →'],
  see: ['النتيجة 🏁', 'See result 🏁', 'Voir le résultat 🏁', 'Ver resultado 🏁', 'Ergebnis ansehen 🏁', 'Результат 🏁'],
  b0: ['صفر من خمسة! الشجاعة موجودة، والمعلومات في إجازة 😅', 'Zero! Bold of you to even try 😅', 'Zéro ! Le courage y est, les infos sont en vacances 😅', '¡Cero! Valentía sí, conocimientos de vacaciones 😅', 'Null! Mut ist da, das Wissen macht Urlaub 😅', 'Ноль! Смелости хватает, а знания в отпуске 😅'],
  b1: ['نقطة وحيدة… ومن هنا تبدأ الحكاية 🐣', 'One point. Every legend starts somewhere 🐣', 'Un point. Toute légende commence quelque part 🐣', 'Un punto: toda leyenda empieza en alguna parte 🐣', 'Ein Punkt – jede Legende fängt klein an 🐣', 'Один балл — каждая легенда с чего-то начинается 🐣'],
  b2: ['في منتصف الطريق… والقهوة لم يبدأ مفعولها بعد ☕', 'Halfway there… the coffee hasn’t kicked in yet ☕', 'À mi-chemin… le café n’a pas encore fait effet ☕', 'A mitad de camino… el café aún no hizo efecto ☕', 'Halbzeit… der Kaffee wirkt noch nicht ☕', 'Полпути… кофе ещё не подействовал ☕'],
  b3: ['ثلاثة من خمسة! معلوماتك بخير 😎', 'Three out of five! Solid brain 😎', 'Trois sur cinq ! Un cerveau solide 😎', '¡Tres de cinco! Un cerebro sólido 😎', 'Drei von fünf! Ein solider Kopf 😎', 'Три из пяти! Крепкая голова 😎'],
  b4: ['أربعة! موسوعة تمشي على قدمين 📚', 'Four! A walking encyclopedia 📚', 'Quatre ! Une encyclopédie ambulante 📚', '¡Cuatro! Una enciclopedia con patas 📚', 'Vier! Ein wandelndes Lexikon 📚', 'Четыре! Ходячая энциклопедия 📚'],
  b5: ['خمسة من خمسة! عبقري اليوم بلا منازع 🧠👑', 'Perfect five! Brain of the day 🧠👑', 'Cinq sur cinq ! Le cerveau du jour 🧠👑', '¡Cinco de cinco! El cerebro del día 🧠👑', 'Fünf von fünf! Das Hirn des Tages 🧠👑', 'Пять из пяти! Мозг дня 🧠👑'],
  win: ['🎉 تفوّقت على {n}! ({a} مقابل {b})', '🎉 You beat {n}! ({a} vs {b})', '🎉 Vous battez {n} ! ({a} contre {b})', '🎉 ¡Superaste a {n}! ({a} contra {b})', '🎉 Du schlägst {n}! ({a} zu {b})', '🎉 Вы обошли {n}! ({a} против {b})'],
  tie: ['🤝 تعادلت مع {n} ({a} مقابل {b})', '🤝 You tied with {n} ({a} vs {b})', '🤝 Égalité avec {n} ({a} contre {b})', '🤝 Empate con {n} ({a} contra {b})', '🤝 Gleichstand mit {n} ({a} zu {b})', '🤝 Ничья с {n} ({a} против {b})'],
  lose: ['😅 {n} تفوّق عليك ({b} مقابل {a}). جرّب غداً!', '😅 {n} got more ({b} vs {a}). Try again tomorrow!', '😅 {n} a fait mieux ({b} contre {a}). Retentez demain !', '😅 {n} te ganó ({b} contra {a}). ¡Inténtalo mañana!', '😅 {n} war besser ({b} zu {a}). Versuch es morgen wieder!', '😅 {n} набрал(а) больше ({b} против {a}). Попробуйте завтра!'],
  nick_ph: ['لقبك (وليس اسمك الحقيقي)', 'Nickname (not your real name)', 'Pseudo (pas votre vrai nom)', 'Apodo (no tu nombre real)', 'Spitzname (nicht dein echter Name)', 'Псевдоним (не настоящее имя)'],
  wa: ['📲 أرسلها عبر واتساب', '📲 Send on WhatsApp', '📲 Envoyer sur WhatsApp', '📲 Enviar por WhatsApp', '📲 Per WhatsApp senden', '📲 Отправить в WhatsApp'],
  card: ['🖼️ شارك بطاقة النتيجة', '🖼️ Share result card', '🖼️ Partager la carte', '🖼️ Compartir la tarjeta', '🖼️ Ergebnis-Karte teilen', '🖼️ Поделиться карточкой'],
  chal: ['🏆 تحدَّ صديقك بنفس الأسئلة', '🏆 Challenge a friend with the same questions', '🏆 Défiez un ami avec les mêmes questions', '🏆 Reta a un amigo con las mismas preguntas', '🏆 Fordere einen Freund mit denselben Fragen heraus', '🏆 Бросьте вызов другу с теми же вопросами'],
  copy: ['نسخ', 'Copy', 'Copier', 'Copiar', 'Kopieren', 'Копировать'],
  copied: ['✅ تم نسخ الرابط', '✅ Link copied', '✅ Lien copié', '✅ Enlace copiado', '✅ Link kopiert', '✅ Ссылка скопирована'],
  saved: ['تم حفظ الصورة', 'Image saved', 'Image enregistrée', 'Imagen guardada', 'Bild gespeichert', 'Изображение сохранено'],
  back: ['عُد غداً لخمسة أسئلة جديدة ✨', 'Come back tomorrow for five new questions ✨', 'Revenez demain pour cinq nouvelles questions ✨', 'Vuelve mañana para cinco preguntas nuevas ✨', 'Komm morgen für fünf neue Fragen wieder ✨', 'Возвращайтесь завтра за пятью новыми вопросами ✨'],
  past: ['🗓️ تحدّيات الأيام الماضية', '🗓️ Previous days', '🗓️ Jours précédents', '🗓️ Días anteriores', '🗓️ Vorherige Tage', '🗓️ Прошлые дни'],
  load_err: ['تعذّر تحميل الأسئلة. تأكد من اتصالك ثم أعد المحاولة.', 'Couldn’t load the questions. Check your connection and try again.', 'Impossible de charger les questions. Vérifiez votre connexion et réessayez.', 'No se pudieron cargar las preguntas. Revisa tu conexión e inténtalo de nuevo.', 'Fragen konnten nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.', 'Не удалось загрузить вопросы. Проверьте соединение и повторите.'],
  retry: ['🔄 إعادة المحاولة', '🔄 Try again', '🔄 Réessayer', '🔄 Reintentar', '🔄 Nochmal versuchen', '🔄 Повторить'],
  sh_head: ['🧠 تحدي أدواتي اليومي — {d}', '🧠 Adawati Daily Challenge — {d}', '🧠 Défi quotidien Adawati — {d}', '🧠 Reto diario de Adawati — {d}', '🧠 Adawati Tages-Challenge — {d}', '🧠 Ежедневный челлендж Adawati — {d}'],
  sh_score: ['نتيجتي: {s}/5', 'My score: {s}/5', 'Mon score : {s}/5', 'Mi resultado: {s}/5', 'Mein Ergebnis: {s}/5', 'Мой результат: {s}/5'],
  sh_cta: ['هل تتفوّق عليّ؟ نفس الأسئلة 👇', 'Can you beat me? Same questions 👇', 'Saurez-vous me battre ? Mêmes questions 👇', '¿Puedes superarme? Mismas preguntas 👇', 'Kannst du mich schlagen? Dieselben Fragen 👇', 'Сможете обойти меня? Те же вопросы 👇'],
  sh_app: ['📱 حمّل تطبيق Adawati (أدواتي): ', '📱 Get the Adawati (أدواتي) app: ', '📱 Téléchargez l’app Adawati (أدواتي) : ', '📱 Descarga la app Adawati (أدواتي): ', '📱 Hol dir die Adawati-App (أدواتي): ', '📱 Скачайте приложение Adawati (أدواتي): '],
  card_cta: ['هل تتفوّق عليّ؟ نفس الأسئلة اليوم', 'Can you beat me? Same questions today', 'Saurez-vous me battre ? Mêmes questions', '¿Puedes superarme? Mismas preguntas', 'Kannst du mich schlagen? Dieselben Fragen', 'Сможете обойти меня? Те же вопросы'],
  card_app: ['حمّل تطبيق Adawati (أدواتي) من Google Play · App Store', 'Get the Adawati (أدواتي) app · Google Play and App Store', 'Application Adawati (أدواتي) · Google Play et App Store', 'App Adawati (أدواتي) · Google Play y App Store', 'Adawati-App (أدواتي) · Google Play und App Store', 'Приложение Adawati (أدواتي) · Google Play и App Store'],
  cta_h: ['أكمل اللعب في تطبيق Adawati (أدواتي)', 'Keep playing in the Adawati (أدواتي) app', 'Continuez à jouer dans l’app Adawati (أدواتي)', 'Sigue jugando en la app de Adawati (أدواتي)', 'Spiel weiter in der Adawati-App (أدواتي)', 'Продолжайте играть в приложении Adawati (أدواتي)'],
  cta_p: ['اختباراتك وألعابك المفضلة وأكثر من 200 أداة في مكان واحد، مجاناً.', 'Your favourite quizzes, games and 200+ tools in one place, free.', 'Vos quiz et jeux préférés et plus de 200 outils au même endroit, gratuit.', 'Tus quizzes y juegos favoritos y más de 200 herramientas en un solo lugar, gratis.', 'Deine Lieblingsquizze, Spiele und über 200 Tools an einem Ort, kostenlos.', 'Любимые викторины, игры и более 200 инструментов в одном месте, бесплатно.'],
  cta_get: ['حمّل من', 'Get it on', 'Disponible sur', 'Disponible en', 'Jetzt bei', 'Загрузите в'],
  more: ['ألعاب أخرى:', 'More games:', 'Autres jeux :', 'Más juegos:', 'Weitere Spiele:', 'Другие игры:'],
  nav_jordan: ['أدوات الأردن', 'Jordan Tools', 'Outils Jordanie', 'Herramientas de Jordania', 'Jordanien-Tools', 'Инструменты Иордании'],
  nav_global: ['عالمي', 'Global', 'Mondial', 'Global', 'Weltweit', 'Мир'],
  nav_about: ['من نحن', 'About', 'À propos', 'Acerca de', 'Über uns', 'О нас'],
  nav_contact: ['تواصل', 'Contact', 'Contact', 'Contacto', 'Kontakt', 'Контакты'],
  back_home: ['← العودة للرئيسية', '← Back to Home', '← Retour à l’accueil', '← Volver al inicio', '← Zurück zur Startseite', '← На главную']
};
var LETTERS = IS_AR ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

function t(k, v) {
  var a = TX[k];
  var s = (a && (a[LI] != null && a[LI] !== '' ? a[LI] : a[1])) || '';
  if (v) { for (var x in v) { if (Object.prototype.hasOwnProperty.call(v, x)) s = s.split('{' + x + '}').join(String(v[x])); } }
  return s;
}
function catName(c) { return c[2 + LI] || c[3]; }

/* ---------- dates (Asia/Amman) ---------- */
function isDigits(s) { if (!s) return false; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); if (c < 48 || c > 57) return false; } return true; }
function isDate(s) {
  if (typeof s !== 'string' || s.length !== 10 || s.charAt(4) !== '-' || s.charAt(7) !== '-') return false;
  if (!isDigits(s.slice(0, 4)) || !isDigits(s.slice(5, 7)) || !isDigits(s.slice(8, 10))) return false;
  var ms = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return new Date(ms).toISOString().slice(0, 10) === s;
}
function dayNum(s) { return Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000); }
function addDays(s, n) { return new Date((dayNum(s) + n) * 86400000).toISOString().slice(0, 10); }
function todayStr() {
  try {
    var s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    if (isDate(s)) return s;
  } catch (e) {}
  return new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
}
function prettyDate(s) {
  try {
    var loc = ['ar-u-nu-latn', 'en', 'fr', 'es', 'de', 'ru'][LI];
    return new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))).toLocaleDateString(loc, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  } catch (e) { return s; }
}

/* ---------- deterministic hashing ---------- */
function h53(str) {
  var h1 = 0xdeadbeef, h2 = 0x41c6ce57, ch;
  for (var i = 0; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/* ---------- question selection ---------- */
var SLOT_T = [1, 1, 2, 2, 2];
var BAD = ['صورة', 'الصورة', 'الشعار', 'الأيقونة', 'أدناه', 'الإيموجي', 'الحالي', 'الحالية', 'حاليا', 'حالياً', 'حاليًا', 'الآن', 'اليوم', 'هذا العام', 'هذه السنة', 'الأحدث', 'أحدث', 'آخر'];
function eligible(x) {
  if (!x || x.i || typeof x.q !== 'string' || !x.o || x.o.length !== 4 || typeof x.c !== 'number' || x.c < 0 || x.c > 3) return false;
  if (x.q.length > 140) return false;
  var seen = {};
  for (var i = 0; i < 4; i++) {
    var o = x.o[i];
    if (typeof o !== 'string' || !o || o.length > 45 || seen[o]) return false;
    seen[o] = 1;
  }
  for (var j = 0; j < BAD.length; j++) { if (x.q.indexOf(BAD[j]) > -1) return false; }
  return true;
}
function bankUrl(slug) { return location.origin + '/jo/games/who-is-smarter/bank/' + slug + '.json'; }
function loadBank(slug) {
  return fetch(bankUrl(slug)).then(function (r) { if (!r.ok) throw new Error(slug); return r.json(); });
}
function pickFrom(bank, date, slug, wantT) {
  var best = null, bestH = Infinity, fb = null, fbH = Infinity;
  for (var i = 0; i < bank.length; i++) {
    var x = bank[i];
    if (!eligible(x) || (x.t !== 1 && x.t !== 2)) continue;
    var h = h53(date + '|q|' + slug + '|' + x.q + '|' + x.o[x.c]);
    if (x.t === wantT) { if (h < bestH) { bestH = h; best = x; } }
    else if (h < fbH) { fbH = h; fb = x; }
  }
  return best || fb;
}
function shapeQ(x, date, cat) {
  var correct = x.o[x.c];
  var opts = x.o.slice().sort(function (a, b) { return h53(date + '|o|' + x.q + '|' + a) - h53(date + '|o|' + x.q + '|' + b); });
  return { slug: cat[0], cat: cat, q: x.q, o: opts, c: opts.indexOf(correct) };
}
function buildDay(date) {
  var order = POOL.map(function (c) { return { c: c, h: h53(date + '|cat|' + c[0]) }; }).sort(function (a, b) { return a.h - b.h; }).map(function (z) { return z.c; });
  var out = [];
  var idx = 0;
  function next() {
    if (out.length >= 5) return Promise.resolve(out);
    if (idx >= order.length) return Promise.reject(new Error('pool'));
    var need = 5 - out.length;
    var batch = order.slice(idx, idx + need);
    idx += need;
    return Promise.all(batch.map(function (cat) {
      return loadBank(cat[0]).then(function (b) { return { cat: cat, bank: b }; }, function () { return null; });
    })).then(function (rs) {
      rs.forEach(function (r, i) {
        if (!r) return;
        var slotT = SLOT_T[out.length];
        var x = pickFrom(r.bank, date, r.cat[0], slotT);
        if (x && out.length < 5) out.push(shapeQ(x, date, r.cat));
      });
      return next();
    });
  }
  return next();
}

/* ---------- storage ---------- */
var KEY = 'adw_daily_v1';
var S = { res: {}, n: 0, last: '', best: 0, nick: '', prog: null };
(function () {
  try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') { for (var k in S) { if (o[k] != null) S[k] = o[k]; } } } catch (e) {}
})();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function pruneRes(today) {
  var keep = {};
  for (var d in S.res) { if (isDate(d) && dayNum(today) - dayNum(d) <= 40) keep[d] = S.res[d]; }
  S.res = keep;
}

/* ---------- state ---------- */
var TODAY = todayStr();
var qs = new URLSearchParams(location.search);
var DATE = TODAY, EXPIRED = false, FRIEND = null;
(function () {
  var pd = qs.get('d');
  if (pd) {
    var diff = isDate(pd) ? dayNum(TODAY) - dayNum(pd) : -1;
    if (diff >= 0 && diff <= 7) {
      DATE = pd;
      var ps = qs.get('s');
      if (ps && ps.length === 1 && ps >= '0' && ps <= '5') {
        var nn = (qs.get('n') || '').slice(0, 16);
        var clean = '';
        for (var i = 0; i < nn.length; i++) { var c = nn.charCodeAt(i); if (c >= 32 && c !== 65533 && BADCH.indexOf(nn.charAt(i)) < 0) clean += nn.charAt(i); }
        FRIEND = { s: +ps, n: clean.trim() };
      }
    } else { EXPIRED = true; }
  }
  pruneRes(TODAY);
})();

var Q = null, QERR = false, QPROM = null;
function ensureQ() {
  if (!QPROM) {
    QPROM = buildDay(DATE).then(function (q) { Q = q; QERR = false; return q; }, function (e) { QERR = true; QPROM = null; throw e; });
  }
  return QPROM;
}

/* ---------- dom helpers ---------- */
var app = document.getElementById('dcApp');
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
function show(node) { clear(app); app.appendChild(node); try { window.scrollTo({ top: Math.max(0, app.getBoundingClientRect().top + window.pageYOffset - 70), behavior: 'smooth' }); } catch (e) {} }
function ev(name, p) { try { if (typeof gtag === 'function') gtag('event', name, p || {}); } catch (e) {} }
var toastEl = null, toastT = 0;
function toast(msg) {
  if (!toastEl) { toastEl = el('div', 'dc-toast'); toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
  toastEl.textContent = msg; toastEl.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
}
function liveStreak() {
  if (S.last === TODAY || S.last === addDays(TODAY, -1)) return S.n;
  return 0;
}

/* ---------- screens ---------- */
function hero() {
  var box = el('div', 'dc-hero');
  box.appendChild(el('div', 'dc-emoji', '🧠'));
  var h1 = el('div', 'dc-h1', t('title')); h1.setAttribute('role', 'heading'); h1.setAttribute('aria-level', '2'); box.appendChild(h1);
  box.appendChild(el('p', 'dc-sub', t('sub')));
  if (!IS_AR) box.appendChild(el('div', 'dc-note', t('note')));
  var chips = el('div', 'dc-chips');
  chips.appendChild(el('span', 'dc-chip', '📅 ' + (DATE === TODAY ? t('today') + ' · ' : '') + prettyDate(DATE)));
  var ls = liveStreak();
  if (ls > 0) chips.appendChild(el('span', 'dc-chip fire', t('streak', { n: ls })));
  box.appendChild(chips);
  return box;
}
function friendName() { return FRIEND && FRIEND.n ? FRIEND.n : t('your_friend'); }

function renderIntro() {
  var w = el('div');
  w.appendChild(hero());
  if (EXPIRED) w.appendChild(el('div', 'dc-banner info', t('expired')));
  if (FRIEND) w.appendChild(el('div', 'dc-banner', t('friend', { n: friendName(), s: FRIEND.s, d: prettyDate(DATE) })));
  var rules = el('div', 'dc-rules');
  [['5', 'r_q'], ['20', 'r_s'], ['5', 'r_t']].forEach(function (r) { var b = el('div', 'dc-rule'); b.appendChild(el('b', '', r[0])); b.appendChild(document.createTextNode(t(r[1]))); rules.appendChild(b); });
  w.appendChild(rules);
  var started = S.prog && S.prog.d === DATE && S.prog.a && S.prog.a.length > 0 && S.prog.a.length < 5;
  var btn = el('button', 'dc-btn', t('preparing')); btn.type = 'button'; btn.disabled = true; btn.id = 'dcStart';
  w.appendChild(btn);
  var errBox = el('div'); w.appendChild(errBox);
  show(w);
  function ready() { btn.disabled = false; btn.textContent = started ? t('resume') : t('start'); }
  function fail() {
    clear(errBox);
    errBox.appendChild(el('div', 'dc-banner', t('load_err')));
    var rb = el('button', 'dc-btn sec', t('retry')); rb.type = 'button';
    rb.addEventListener('click', function () { renderIntro(); });
    errBox.appendChild(rb);
    btn.textContent = t('start');
  }
  btn.addEventListener('click', function () { if (!btn.disabled && Q) startQuiz(); });
  ensureQ().then(ready, fail);
}

var CUR = null;
function startQuiz() {
  var a = (S.prog && S.prog.d === DATE && typeof S.prog.a === 'string') ? S.prog.a : '';
  if (a.length >= 5) a = '';
  CUR = { i: a.length, a: a };
  if (!a) { S.prog = { d: DATE, a: '' }; save(); ev('daily_start', { date: DATE }); }
  showQ();
}

var timerId = 0, deadline = 0, locked = false, autoId = 0, keyH = null;
var QSEC = 20;
function stopTimer() { clearInterval(timerId); timerId = 0; }

function showQ() {
  var i = CUR.i, q = Q[i];
  locked = false;
  var w = el('div');
  var top = el('div', 'dc-top');
  top.appendChild(el('span', '', t('q_of', { a: i + 1, b: 5 })));
  top.appendChild(el('span', 'dc-cat', q.cat[1] + ' ' + catName(q.cat)));
  w.appendChild(top);
  var dots = el('div', 'dc-dots');
  for (var k = 0; k < 5; k++) {
    var ch = CUR.a.charAt(k);
    dots.appendChild(el('span', 'dc-dot' + (k === i ? ' cur' : ch === '1' ? ' ok' : ch === '0' ? ' no' : '')));
  }
  w.appendChild(dots);
  var bar = el('div', 'dc-bar'); var fill = el('i'); bar.appendChild(fill); w.appendChild(bar);
  var tm = el('div', 'dc-time', t('secs', { n: QSEC })); w.appendChild(tm);
  var qt = el('div', 'dc-q', q.q); qt.setAttribute('dir', 'rtl'); qt.setAttribute('lang', 'ar'); if (!IS_AR) qt.style.textAlign = 'right'; w.appendChild(qt);
  var opts = el('div', 'dc-opts'); opts.id = 'dcOpts';
  var btns = [];
  q.o.forEach(function (txt, oi) {
    var b = el('button', 'dc-opt'); b.type = 'button';
    b.appendChild(el('span', 'l', LETTERS[oi]));
    var s = el('span', 't', txt); s.setAttribute('dir', 'auto'); b.appendChild(s);
    b.addEventListener('click', function () { answer(oi); });
    opts.appendChild(b); btns.push(b);
  });
  w.appendChild(opts);
  var fb = el('div', 'dc-fb'); fb.setAttribute('aria-live', 'polite'); w.appendChild(fb);
  var nb = el('button', 'dc-btn', i === 4 ? t('see') : t('next')); nb.type = 'button'; nb.hidden = true; w.appendChild(nb);
  show(w);

  deadline = Date.now() + QSEC * 1000;
  stopTimer();
  timerId = setInterval(function () {
    var left = Math.max(0, deadline - Date.now());
    fill.style.width = (left / (QSEC * 1000) * 100) + '%';
    var sec = Math.ceil(left / 1000);
    tm.textContent = t('secs', { n: sec });
    if (left < 6000) bar.classList.add('low');
    if (left <= 0) { answer(-1); }
  }, 100);

  function finishQ(correctIdx, picked) {
    btns.forEach(function (b, bi) {
      b.disabled = true;
      if (bi === correctIdx) b.classList.add('ok');
      else if (bi === picked) b.classList.add('no');
      else b.classList.add('dim');
    });
  }
  function answer(oi) {
    if (locked) return;
    locked = true; stopTimer();
    var ok = oi === q.c;
    finishQ(q.c, oi);
    fb.textContent = oi < 0 ? t('time_up') : (ok ? t('right') : t('wrong'));
    CUR.a += ok ? '1' : '0';
    S.prog = { d: DATE, a: CUR.a }; save();
    nb.hidden = false;
    try { nb.focus({ preventScroll: true }); } catch (e) {}
    clearTimeout(autoId);
    autoId = setTimeout(advance, ok ? 1500 : 2300);
  }
  function advance() {
    clearTimeout(autoId); autoId = 0;
    if (!locked) return;
    if (CUR.i >= 4) { finishDay(); } else { CUR.i++; showQ(); }
  }
  nb.addEventListener('click', advance);
  keyH = function (e) {
    if (e.key >= '1' && e.key <= '4' && !locked) answer(+e.key - 1);
    else if ((e.key === 'Enter' || e.key === ' ') && locked && document.activeElement !== nb) { e.preventDefault(); advance(); }
  };
  document.onkeydown = keyH;
}

function scoreOf(a) { var s = 0; for (var i = 0; i < a.length; i++) if (a.charAt(i) === '1') s++; return s; }

function finishDay() {
  document.onkeydown = null;
  var a = CUR.a;
  var sc = scoreOf(a);
  S.res[DATE] = { s: sc, a: a };
  S.prog = null;
  if (DATE === TODAY) {
    if (S.last !== TODAY) { S.n = (S.last === addDays(TODAY, -1)) ? S.n + 1 : 1; S.last = TODAY; }
    if (S.n > S.best) S.best = S.n;
  }
  save();
  ev('daily_complete', { date: DATE, score: sc });
  renderResult();
}

/* ---------- result ---------- */
function shareLink() {
  var r = S.res[DATE];
  var u = location.origin + location.pathname + '?d=' + DATE + '&s=' + (r ? r.s : 0);
  if (S.nick) u += '&n=' + encodeURIComponent(S.nick);
  return u + '&utm_source=share&utm_medium=daily&utm_campaign=daily-challenge';
}
function playUrl() {
  return 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=' + encodeURIComponent('utm_source=share&utm_medium=daily&utm_campaign=daily-challenge');
}
var IOS_URL = 'https://apps.apple.com/app/id6824287485';
function shareText() {
  var r = S.res[DATE];
  var marks = '';
  for (var i = 0; i < r.a.length; i++) marks += r.a.charAt(i) === '1' ? '✅' : '❌';
  return [t('sh_head', { d: prettyDate(DATE) }), t('sh_score', { s: r.s }) + ' ' + marks, t('b' + r.s), '', t('sh_cta'), shareLink(), '', t('sh_app') + playUrl(), '🍎 App Store: ' + IOS_URL].join(NL);
}

function renderResult() {
  stopTimer(); clearTimeout(autoId);
  var r = S.res[DATE];
  var w = el('div', 'dc-res');
  var hd = el('div', 'dc-hero'); hd.style.margin = '-6px -4px 8px';
  hd.appendChild(el('div', 'dc-emoji', r.s === 5 ? '👑' : r.s >= 3 ? '🎉' : '💪'));
  var big = el('div', 'dc-big'); big.appendChild(document.createTextNode(String(r.s))); big.appendChild(el('small', '', '/5'));
  hd.appendChild(big);
  hd.appendChild(el('div', 'dc-band', t('b' + r.s)));
  var pips = el('div', 'dc-pips');
  for (var i = 0; i < 5; i++) { var ok = r.a.charAt(i) === '1'; pips.appendChild(el('span', 'dc-pip ' + (ok ? 'ok' : 'no'), ok ? '✓' : '✗')); }
  hd.appendChild(pips);
  var chips = el('div', 'dc-chips');
  chips.appendChild(el('span', 'dc-chip', '📅 ' + prettyDate(DATE)));
  var ls = liveStreak();
  if (DATE === TODAY && ls > 0) chips.appendChild(el('span', 'dc-chip fire', t('streak', { n: ls })));
  if (S.best > 1) chips.appendChild(el('span', 'dc-chip', t('best', { n: S.best })));
  hd.appendChild(chips);
  w.appendChild(hd);

  if (FRIEND) {
    var k = r.s > FRIEND.s ? 'win' : r.s === FRIEND.s ? 'tie' : 'lose';
    w.appendChild(el('div', 'dc-vs', t(k, { n: friendName(), a: r.s, b: FRIEND.s })));
  }

  var nickRow = el('div', 'dc-nick');
  var ni = el('input'); ni.type = 'text'; ni.maxLength = 16; ni.placeholder = t('nick_ph'); ni.value = S.nick || ''; ni.setAttribute('autocomplete', 'off'); ni.setAttribute('aria-label', t('nick_ph'));
  nickRow.appendChild(ni); w.appendChild(nickRow);

  var cw = el('div', 'dc-cardwrap'); var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; cw.appendChild(cv); w.appendChild(cw);

  var acts = el('div', 'dc-actions');
  var wa = el('a', 'dc-btn wa', t('wa')); wa.target = '_blank'; wa.rel = 'noopener';
  var cd = el('button', 'dc-btn', t('card')); cd.type = 'button';
  var ch = el('button', 'dc-btn ac', t('chal')); ch.type = 'button';
  acts.appendChild(wa); acts.appendChild(cd); acts.appendChild(ch);
  w.appendChild(acts);
  var lk = el('div', 'dc-link'); var li = el('input'); li.readOnly = true; li.setAttribute('aria-label', 'link');
  var cp = el('button', 'dc-btn sec', t('copy')); cp.type = 'button'; cp.style.width = 'auto'; cp.style.minHeight = '44px'; cp.style.fontSize = '14px';
  lk.appendChild(li); lk.appendChild(cp); w.appendChild(lk);

  function refreshLinks() {
    li.value = shareLink();
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(shareText());
  }
  refreshLinks();
  function sanitizeNick(v) {
    var o = '';
    for (var i = 0; i < v.length; i++) { var c = v.charCodeAt(i); if (c >= 32 && BADCH.indexOf(v.charAt(i)) < 0) o += v.charAt(i); }
    return o.trim().slice(0, 16);
  }
  ni.addEventListener('input', function () {
    S.nick = sanitizeNick(ni.value); save(); refreshLinks();
  });
  ni.addEventListener('change', function () { drawCard(cv); });

  function copyLink() {
    var txt = shareLink();
    function done() { toast(t('copied')); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { legacyCopy(); });
    else legacyCopy();
    function legacyCopy() { li.focus(); li.select(); try { document.execCommand('copy'); done(); } catch (e) {} }
  }
  cp.addEventListener('click', copyLink);
  ch.addEventListener('click', function () {
    ev('daily_share', { how: 'challenge' });
    var txt = t('sh_head', { d: prettyDate(DATE) }) + NL + t('sh_score', { s: r.s }) + NL + t('sh_cta');
    if (navigator.share) navigator.share({ text: txt, url: shareLink() }).catch(function () {});
    else copyLink();
  });
  wa.addEventListener('click', function () { ev('daily_share', { how: 'whatsapp' }); });
  cd.addEventListener('click', function () {
    ev('daily_share', { how: 'card' });
    drawCard(cv).then(function () {
      cv.toBlob(function (blob) {
        if (!blob) return;
        var file = null;
        try { file = new File([blob], 'adawati-daily-' + DATE + '.png', { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: shareText() }).catch(function () {});
        } else {
          var u = URL.createObjectURL(blob);
          var a = document.createElement('a'); a.href = u; a.download = 'adawati-daily-' + DATE + '.png';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
          toast(t('saved'));
        }
      }, 'image/png');
    });
  });
  drawCard(cv);

  if (DATE === TODAY && window.AdawatiStreak) { AdawatiStreak.complete(); AdawatiStreak.mountReminder(w); }
  if (DATE === TODAY) w.appendChild(el('div', 'dc-comeback', t('back')));

  w.appendChild(el('div', 'dc-sec-t', t('past')));
  var days = el('div', 'dc-days');
  for (var d = 0; d <= 7; d++) {
    var ds = addDays(TODAY, -d);
    var rr = S.res[ds];
    var a = el('a', 'dc-day' + (rr ? ' done' : '') + (ds === DATE ? ' cur' : ''));
    a.href = location.pathname + (d === 0 ? '' : '?d=' + ds);
    a.appendChild(el('span', '', d === 0 ? t('today') : ds.slice(8, 10) + '/' + ds.slice(5, 7)));
    a.appendChild(el('b', '', rr ? rr.s + '/5' : '▶'));
    days.appendChild(a);
  }
  w.appendChild(days);

  w.appendChild(ctaCard());
  show(w);
  ev('install_view', { store: 'play', placement: 'daily_end', source: 'daily_end', score: r.s, transport_type: 'beacon' });
}

function isNative() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
function ctaCard() {
  var c = el('div', 'dc-cta'); c.setAttribute('data-hide-native', '');
  if (isNative()) { c.style.display = 'none'; return c; }
  var h = el('div', '', t('cta_h')); h.style.cssText = 'font-weight:800;font-size:16px;line-height:1.6';
  var p = el('div', '', t('cta_p')); p.style.cssText = 'font-size:13px;color:var(--text-muted);line-height:1.7;margin:2px 0 8px';
  c.appendChild(h); c.appendChild(p);
  var row = el('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center'; row.setAttribute('dir', 'ltr');
  var badge = 'display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border-radius:12px;background:#111;border:1px solid #555;color:#fff;text-decoration:none;font:600 14px/1.3 system-ui,sans-serif;margin:4px 6px;';
  function mk(store, icon, name, href) {
    var a = el('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = badge;
    a.setAttribute('data-store', store); a.setAttribute('data-placement', 'daily_end');
    a.appendChild(el('span', '', icon)); a.lastChild.style.fontSize = '22px';
    var sp = el('span'); sp.style.textAlign = 'start';
    var sm = el('small', '', t('cta_get')); sm.style.cssText = 'display:block;font-weight:400;font-size:11px;opacity:.8';
    sp.appendChild(sm); sp.appendChild(document.createTextNode(name)); a.appendChild(sp);
    return a;
  }
  row.appendChild(mk('play', '▶', 'Google Play', 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=utm_source%3Dquiz%26utm_medium%3Dresult%26utm_campaign%3Ddaily'));
  row.appendChild(mk('apple', '🍎', 'App Store', IOS_URL));
  c.appendChild(row);
  c.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-store]') : null;
    if (!a || window.adwInstall) return;
    ev('install_click', { store: a.getAttribute('data-store'), placement: 'daily_end', source: 'daily_end' });
  });
  return c;
}

/* ---------- share card (1080x1350) ---------- */
function wrapText(ctx, text, maxW) {
  var words = text.split(' '), lines = [], cur = '';
  for (var i = 0; i < words.length; i++) {
    var test = cur ? cur + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawCard(cv) {
  var r = S.res[DATE];
  var fontsReady = (document.fonts && document.fonts.load)
    ? Promise.all([document.fonts.load('800 40px Cairo', 'أبجدAa1'), document.fonts.load('600 40px Cairo', 'أبجدAa1')]).catch(function () {})
    : Promise.resolve();
  return fontsReady.then(function () {
    var ctx = cv.getContext('2d');
    var W = 1080, H = 1350, F = 'Cairo, "Segoe UI", Tahoma, sans-serif';
    var rtl = IS_AR;
    ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1e1b4b'); g.addColorStop(0.55, '#2563eb'); g.addColorStop(1, '#7c3aed');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    [[920, 140, 260], [80, 1180, 300], [980, 1100, 160]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill(); });

    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rrect(ctx, 330, 70, 420, 70, 35); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 36px ' + F; ctx.fillText('Adawati · أدواتي', W / 2, 106);

    ctx.fillStyle = '#fff'; ctx.font = '800 78px ' + F;
    var tl = wrapText(ctx, t('title'), 940);
    tl.forEach(function (ln, i) { ctx.fillText(ln, W / 2, 235 + i * 92); });
    var dy = 235 + (tl.length - 1) * 92 + 80;
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '600 38px ' + F; ctx.fillText(prettyDate(DATE), W / 2, dy);

    var py = dy + 60, ph = 640;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    ctx.fillStyle = '#ffffff'; rrect(ctx, 90, py, 900, ph, 56); ctx.fill(); ctx.restore();

    var sc = r.s;
    ctx.fillStyle = sc >= 4 ? '#16a34a' : sc >= 2 ? '#2563eb' : '#ea580c';
    ctx.direction = 'ltr';
    ctx.font = '900 250px ' + F; ctx.fillText(sc + '/5', W / 2, py + 170);
    ctx.direction = rtl ? 'rtl' : 'ltr';

    ctx.fillStyle = '#0f172a'; ctx.font = '800 48px ' + F;
    var bl = wrapText(ctx, t('b' + sc), 780);
    bl.slice(0, 3).forEach(function (ln, i) { ctx.fillText(ln, W / 2, py + 340 + i * 64); });

    var gap = 24, sz = 100, tw = 5 * sz + 4 * gap, sx = (W - tw) / 2, sy = py + ph - 150;
    for (var i = 0; i < 5; i++) {
      var ok = r.a.charAt(i) === '1', x = sx + i * (sz + gap);
      ctx.fillStyle = ok ? '#16a34a' : '#dc2626'; rrect(ctx, x, sy, sz, sz, 26); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
      if (ok) { ctx.moveTo(x + 27, sy + 53); ctx.lineTo(x + 44, sy + 70); ctx.lineTo(x + 75, sy + 33); }
      else { ctx.moveTo(x + 32, sy + 32); ctx.lineTo(x + 68, sy + 68); ctx.moveTo(x + 68, sy + 32); ctx.lineTo(x + 32, sy + 68); }
      ctx.stroke();
    }
    var ls = DATE === TODAY ? liveStreak() : 0;
    if (ls >= 2) {
      ctx.fillStyle = '#fff7ed'; rrect(ctx, 340, py + ph - 30, 400, 70, 35); ctx.fill();
      ctx.fillStyle = '#9a3412'; ctx.font = '800 34px ' + F; ctx.fillText(t('streak', { n: ls }), W / 2, py + ph + 5);
    }

    var ny = py + ph + 105;
    ctx.fillStyle = '#fff'; ctx.font = '800 50px ' + F;
    wrapText(ctx, t('card_cta'), 940).slice(0, 2).forEach(function (ln, i) { ctx.fillText(ln, W / 2, ny + i * 64); });
    var url = 'adawati.space/jo/games/daily-challenge';
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rrect(ctx, 190, H - 190, 700, 74, 37); ctx.fill();
    ctx.direction = 'ltr'; ctx.fillStyle = '#fff'; ctx.font = '700 36px ' + F; ctx.fillText(url, W / 2, H - 153);
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.font = '600 31px ' + F;
    wrapText(ctx, t('card_app'), 980).slice(0, 2).forEach(function (ln, i) { ctx.fillText(ln, W / 2, H - 80 + i * 40); });
  });
}

/* ---------- static chrome translation ---------- */
function applyChrome() {
  document.documentElement.setAttribute('data-dc-lang', LANGS[LI]);
  document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t(n.getAttribute('data-t')); });
  var root = document.getElementById('dc');
  if (root && !IS_AR) { root.setAttribute('dir', 'ltr'); }
  var ab = document.querySelector('.dc-about'); if (ab && !IS_AR) ab.style.display = 'none';
}

function init() {
  applyChrome();
  var r = S.res[DATE];
  if (r && typeof r.s === 'number' && typeof r.a === 'string' && r.a.length === 5) renderResult();
  else renderIntro();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
