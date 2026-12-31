(function() {
  try {
    var capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (capApp) {
      capApp.addListener('appUrlOpen', function(data) {
        if (data && data.url && data.url !== location.href) location.href = data.url;
      });
    }
  } catch (e) {}
})();

firebase.initializeApp({
  apiKey: "AIzaSyAO8ZKfiaKlqTIw8xUfEp5xHFy0ilBztKQ",
  authDomain: "adawati-challenges.firebaseapp.com",
  projectId: "adawati-challenges",
  storageBucket: "adawati-challenges.firebasestorage.app",
  messagingSenderId: "360902823980",
  appId: "1:360902823980:web:bd85f87de77dcfc315c189"
});
const db = firebase.firestore();

// Quiz-page UI language: independent of i18n.js (which would force Arabic on
// any /jo/ path via its path-based cmap check) so a visitor arriving from an
// English country hub (ae/us/uk) sees English chrome. Question/answer content
// stays Arabic-only regardless — no translated question banks exist yet.
const quizLang = (function() {
  try { var l = localStorage.getItem('lang'); return !l ? 'ar' : (/^(ar|en|fr|es|de|ru)$/.test(l) ? l : 'en'); } catch (e) { return 'ar'; }
})();


const QT = {
  ar: {
    enter_name: 'اكتب اسمك الأول 🙂',
    invalid_name: 'هذا الاسم غير مسموح، جرّب اسمًا آخر 🙂',
    creating: 'جاري الإنشاء...',
    create_error: 'حدث خطأ أثناء إنشاء التحدي، حاول مرة أخرى.',
    start_challenge_btn: 'ابدأ تحدي',
    of_word: ' من ',
    players_joined_suffix: ' لاعب انضموا',
    your_friend: 'صديقك',
    and_others: function(n) { return ' و' + n + ' غيرهم'; },
    joining: 'جاري الانضمام...',
    challenge_full: function(max) { return 'للأسف التحدي مكتمل، وصل للحد الأقصى (' + max + ' لاعب).'; },
    accept_btn: 'قبول التحدي ✅',
    generic_error: 'حدث خطأ، تأكد من اتصالك وحاول مرة أخرى.',
    not_found: 'هذا التحدي غير موجود أو انتهى، جرّب رابطًا جديدًا.',
    challenge_full_join: function(max) { return 'التحدي مكتمل! وصل إلى الحد الأقصى (' + max + ' لاعب). اطلب من صديقك إنشاء تحدٍّ جديد.'; },
    already_playing: function(name) { return '🏆 ' + name + ' وأصدقاؤه بدؤوا اللعب! اكتب اسمك وانضم فورًا.'; },
    challenge_intro: function(name, count, max) { return '🏆 ' + name + ' يتحداك! هل أنت مستعد للمنافسة؟ (' + count + '/' + max + ' انضموا)'; },
    load_error: 'حدث خطأ أثناء تحميل التحدي، تأكد من اتصالك وحاول مرة أخرى.',
    copied: '✅ تم النسخ',
    result_copied: 'تم نسخ نتيجتك! الصقها في أي مكان تريد مشاركتها فيه.',
    loading: 'جاري التحميل...',
    no_one_yet: 'لم يلعب أحد بعد',
    leaderboard_error: 'تعذر تحميل لوحة الترتيب حالياً',
    leaderboard_share_header: '\n\n🏆 ترتيب التحدي:\n',
    question_progress: function(cur, total) { return 'سؤال ' + cur + ' من ' + total; },
    time_left: function(s) { return '⏱️ ' + s + ' ثانية'; },
    time_up: '⏱️ انتهى الوقت!',
    score_label: function(score, total, pct) { return score + ' من ' + total + ' (' + pct + '%)'; },
    arabic_note: '(الأسئلة بالعربية)',
    challenge_start_title: '🏆 تحدَّ أصدقاءك بالأسئلة نفسها!',
    challenge_start_subtitle: 'يلزم صديق واحد على الأقل ليشارك (من 2 إلى 20 شخصًا) — اكتب اسمك، وابدأ التحدي، وشارك الرابط.',
    challenge_start_subtitle_songs: 'يلزم صديق واحد على الأقل ليشارك (من 2 إلى 20 شخصًا) — اختر نوع الأغاني، واكتب اسمك، وابدأ التحدي، وشارك الرابط.',
    name_placeholder: 'لقبك (وليس اسمك الحقيقي)',
    joiner_waiting: '⏳ قبلت التحدي! بانتظار أن يبدأ صديقك اللعب... ستبدآن معًا.',
    challenge_ready: '⏳ التحدي جاهز! أرسل الرابط إلى صديقك — بمجرد أن يقبل التحدي ستتمكن أنت أيضًا من البدء.',
    share_btn: '📤 مشاركة',
    copy_link_btn: 'نسخ الرابط',
    start_playing_btn: 'ابدأ اللعب 🚀',
    active_link_label: '🔗 رابط التحدي — شاركه مع صديقك قبل اللعب أو أثناءه:',
    share_result_btn: '📤 شارك نتيجتك',
    try_again_btn: '🔄 جرّب مرة أخرى',
    share_challenge_title: '📤 شارك التحدي مع أصدقائك',
    leaderboard_title: '🏆 لوحة الترتيب',
    leaderboard_name: 'الاسم',
    leaderboard_score: 'النتيجة',
    other_games: 'أدوات الأردن الأخرى:',
    nav_jordan: 'أدوات الأردن',
    nav_global: 'عالمي',
    nav_about: 'من نحن',
    nav_contact: 'تواصل',
    all_jordan_tools: '🇯🇴 كل أدوات الأردن'
  },
  en: {
    enter_name: 'Enter your name first 🙂',
    invalid_name: "This name isn't allowed, try another one 🙂",
    creating: 'Creating...',
    create_error: 'Something went wrong creating the challenge — try again.',
    start_challenge_btn: 'Start Challenge',
    of_word: ' of ',
    players_joined_suffix: ' players joined',
    your_friend: 'your friend',
    and_others: function(n) { return ' and ' + n + ' others'; },
    joining: 'Joining...',
    challenge_full: function(max) { return 'Sorry, this challenge is full (' + max + ' players max).'; },
    accept_btn: 'Accept Challenge ✅',
    generic_error: 'Something went wrong — check your connection and try again.',
    not_found: "This challenge doesn't exist or has expired — try a new link.",
    challenge_full_join: function(max) { return 'This challenge is full! It reached the max of ' + max + ' players. Ask your friend to create a new one.'; },
    already_playing: function(name) { return '🏆 ' + name + ' and friends already started playing! Enter your name and jump right in.'; },
    challenge_intro: function(name, count, max) { return '🏆 ' + name + ' challenged you! Ready to compete? (' + count + '/' + max + ' joined)'; },
    load_error: 'Something went wrong loading the challenge — check your connection and try again.',
    copied: '✅ Copied',
    result_copied: 'Your result was copied! Paste it anywhere you want to share it.',
    loading: 'Loading...',
    no_one_yet: 'No one has played yet',
    leaderboard_error: "Couldn't load the leaderboard right now",
    leaderboard_share_header: '\n\n🏆 Challenge Leaderboard:\n',
    question_progress: function(cur, total) { return 'Question ' + cur + ' of ' + total; },
    time_left: function(s) { return '⏱️ ' + s + 's'; },
    time_up: "⏱️ Time's up!",
    score_label: function(score, total, pct) { return score + ' of ' + total + ' (' + pct + '%)'; },
    arabic_note: '(questions are in Arabic)',
    challenge_start_title: '🏆 Challenge your friends with the same questions!',
    challenge_start_subtitle: 'You need at least one friend to join (2 to 20 people) — enter your name, start the challenge, and share the link.',
    challenge_start_subtitle_songs: 'You need at least one friend to join (2 to 20 people) — pick the song category, enter your name, start the challenge, and share the link.',
    name_placeholder: 'Nickname, not your real name',
    joiner_waiting: "⏳ You're in! Waiting for your friend to start playing... you'll begin together.",
    challenge_ready: "⏳ Challenge ready! Send the link to your friend — once they accept, you'll be able to start playing too.",
    share_btn: '📤 Share',
    copy_link_btn: 'Copy Link',
    start_playing_btn: 'Start Playing 🚀',
    active_link_label: '🔗 Challenge link — share it with your friend before or during the game:',
    share_result_btn: '📤 Share Your Result',
    try_again_btn: '🔄 Try Again',
    share_challenge_title: '📤 Share the Challenge with Your Friends',
    leaderboard_title: '🏆 Leaderboard',
    leaderboard_name: 'Name',
    leaderboard_score: 'Score',
    other_games: 'More trivia games:',
    nav_jordan: 'Jordan Tools',
    nav_global: 'Global',
    nav_about: 'About',
    nav_contact: 'Contact',
    all_jordan_tools: '🇯🇴 All Jordan Tools'
  }
};
const NL = String.fromCharCode(10);
QT.fr = {
  enter_name: "Saisissez d'abord votre pseudo 🙂",
  invalid_name: "Ce nom n'est pas autorisé, essayez-en un autre 🙂",
  creating: 'Création...',
  create_error: 'Une erreur est survenue lors de la création du défi — réessayez.',
  start_challenge_btn: 'Lancer le défi',
  of_word: ' sur ',
  players_joined_suffix: ' joueurs ont rejoint',
  your_friend: 'votre ami',
  and_others: function(n) { return ' et ' + n + ' autres'; },
  joining: 'Connexion...',
  challenge_full: function(max) { return 'Désolé, ce défi est complet (' + max + ' joueurs maximum).'; },
  accept_btn: 'Accepter le défi ✅',
  generic_error: 'Une erreur est survenue — vérifiez votre connexion et réessayez.',
  not_found: "Ce défi n'existe pas ou a expiré — essayez un nouveau lien.",
  challenge_full_join: function(max) { return "Ce défi est complet ! Il a atteint le maximum de " + max + " joueurs. Demandez à votre ami d'en créer un nouveau."; },
  already_playing: function(name) { return '🏆 ' + name + ' et ses amis ont déjà commencé à jouer ! Saisissez votre pseudo et rejoignez-les.'; },
  challenge_intro: function(name, count, max) { return '🏆 ' + name + ' vous défie ! Prêt à relever le défi ? (' + count + '/' + max + ' ont rejoint)'; },
  load_error: 'Erreur lors du chargement du défi — vérifiez votre connexion et réessayez.',
  copied: '✅ Copié',
  result_copied: 'Votre résultat a été copié ! Collez-le où vous voulez pour le partager.',
  loading: 'Chargement...',
  no_one_yet: "Personne n'a encore joué",
  leaderboard_error: 'Impossible de charger le classement pour le moment',
  leaderboard_share_header: NL + NL + '🏆 Classement du défi :' + NL,
  question_progress: function(cur, total) { return 'Question ' + cur + ' sur ' + total; },
  time_left: function(s) { return '⏱️ ' + s + ' s'; },
  time_up: '⏱️ Temps écoulé !',
  score_label: function(score, total, pct) { return score + ' sur ' + total + ' (' + pct + '%)'; },
  arabic_note: '(questions en arabe)',
  challenge_start_title: '🏆 Défiez vos amis avec les mêmes questions !',
  challenge_start_subtitle: 'Il faut au moins un ami pour participer (de 2 à 20 personnes) — saisissez votre pseudo, lancez le défi et partagez le lien.',
  challenge_start_subtitle_songs: 'Il faut au moins un ami pour participer (de 2 à 20 personnes) — choisissez le type de chansons, saisissez votre pseudo, lancez le défi et partagez le lien.',
  name_placeholder: 'Pseudo (pas votre vrai nom)',
  joiner_waiting: "⏳ Vous êtes dans la partie ! En attente que votre ami commence à jouer... vous démarrerez ensemble.",
  challenge_ready: "⏳ Défi prêt ! Envoyez le lien à votre ami — dès qu'il accepte, vous pourrez commencer à jouer aussi.",
  share_btn: '📤 Partager',
  copy_link_btn: 'Copier le lien',
  start_playing_btn: 'Commencer à jouer 🚀',
  active_link_label: '🔗 Lien du défi — partagez-le avec votre ami avant ou pendant la partie :',
  share_result_btn: '📤 Partager mon résultat',
  try_again_btn: '🔄 Réessayer',
  share_challenge_title: '📤 Partagez le défi avec vos amis',
  leaderboard_title: '🏆 Classement',
  leaderboard_name: 'Nom',
  leaderboard_score: 'Score',
  other_games: 'Plus de jeux de culture générale :',
  nav_jordan: 'Outils Jordanie',
  nav_global: 'International',
  nav_about: 'À propos',
  nav_contact: 'Contact',
  all_jordan_tools: '🇯🇴 Tous les outils Jordanie',
  back_home: "← Retour à l'accueil",
  bn_home: 'Accueil',
  bn_tools: 'Outils',
  bn_favs: 'Favoris',
  hist_title: '📜 Mes résultats précédents',
  hist_note: 'Scores uniquement, sans chat. Enregistrés sur cet appareil et synchronisés avec votre compte si vous êtes connecté.',
  canvas_brand: 'Adawati',
  canvas_score: 'Votre score : ',
  canvas_lb: '🏆 Classement du défi',
  shot_hint: "📸 Faites une capture d'écran (volume + marche) pour enregistrer cette image",
  close_btn: '✕ Fermer',
  app_line: "📱 Téléchargez l'app Adawati : "
};
QT.es = {
  enter_name: 'Escribe primero tu apodo 🙂',
  invalid_name: 'Este nombre no está permitido, prueba con otro 🙂',
  creating: 'Creando...',
  create_error: 'Algo salió mal al crear el reto — inténtalo de nuevo.',
  start_challenge_btn: 'Iniciar reto',
  of_word: ' de ',
  players_joined_suffix: ' jugadores se han unido',
  your_friend: 'tu amigo',
  and_others: function(n) { return ' y ' + n + ' más'; },
  joining: 'Uniéndose...',
  challenge_full: function(max) { return 'Lo sentimos, este reto está completo (máximo ' + max + ' jugadores).'; },
  accept_btn: 'Aceptar reto ✅',
  generic_error: 'Algo salió mal — comprueba tu conexión e inténtalo de nuevo.',
  not_found: 'Este reto no existe o ha caducado — prueba con un enlace nuevo.',
  challenge_full_join: function(max) { return '¡Este reto está completo! Alcanzó el máximo de ' + max + ' jugadores. Pide a tu amigo que cree uno nuevo.'; },
  already_playing: function(name) { return '🏆 ¡' + name + ' y sus amigos ya empezaron a jugar! Escribe tu apodo y únete ahora.'; },
  challenge_intro: function(name, count, max) { return '🏆 ¡' + name + ' te ha retado! ¿Listo para competir? (' + count + '/' + max + ' se han unido)'; },
  load_error: 'Algo salió mal al cargar el reto — comprueba tu conexión e inténtalo de nuevo.',
  copied: '✅ Copiado',
  result_copied: '¡Tu resultado se ha copiado! Pégalo donde quieras para compartirlo.',
  loading: 'Cargando...',
  no_one_yet: 'Nadie ha jugado todavía',
  leaderboard_error: 'No se pudo cargar la clasificación en este momento',
  leaderboard_share_header: NL + NL + '🏆 Clasificación del reto:' + NL,
  question_progress: function(cur, total) { return 'Pregunta ' + cur + ' de ' + total; },
  time_left: function(s) { return '⏱️ ' + s + ' s'; },
  time_up: '⏱️ ¡Se acabó el tiempo!',
  score_label: function(score, total, pct) { return score + ' de ' + total + ' (' + pct + '%)'; },
  arabic_note: '(preguntas en árabe)',
  challenge_start_title: '🏆 ¡Reta a tus amigos con las mismas preguntas!',
  challenge_start_subtitle: 'Necesitas al menos un amigo para participar (de 2 a 20 personas) — escribe tu apodo, inicia el reto y comparte el enlace.',
  challenge_start_subtitle_songs: 'Necesitas al menos un amigo para participar (de 2 a 20 personas) — elige el tipo de canciones, escribe tu apodo, inicia el reto y comparte el enlace.',
  name_placeholder: 'Apodo (no tu nombre real)',
  joiner_waiting: '⏳ ¡Ya estás dentro! Esperando a que tu amigo empiece a jugar... empezaréis juntos.',
  challenge_ready: '⏳ ¡Reto listo! Envía el enlace a tu amigo — en cuanto lo acepte, tú también podrás empezar a jugar.',
  share_btn: '📤 Compartir',
  copy_link_btn: 'Copiar enlace',
  start_playing_btn: 'Empezar a jugar 🚀',
  active_link_label: '🔗 Enlace del reto — compártelo con tu amigo antes o durante la partida:',
  share_result_btn: '📤 Compartir mi resultado',
  try_again_btn: '🔄 Intentar de nuevo',
  share_challenge_title: '📤 Comparte el reto con tus amigos',
  leaderboard_title: '🏆 Clasificación',
  leaderboard_name: 'Nombre',
  leaderboard_score: 'Puntuación',
  other_games: 'Más juegos de preguntas:',
  nav_jordan: 'Herramientas de Jordania',
  nav_global: 'Global',
  nav_about: 'Acerca de',
  nav_contact: 'Contacto',
  all_jordan_tools: '🇯🇴 Todas las herramientas de Jordania',
  back_home: '← Volver al inicio',
  bn_home: 'Inicio',
  bn_tools: 'Herramientas',
  bn_favs: 'Favoritos',
  hist_title: '📜 Mis resultados anteriores',
  hist_note: 'Solo puntuaciones, sin chat. Se guardan en este dispositivo y se sincronizan con tu cuenta si has iniciado sesión.',
  canvas_brand: 'Adawati',
  canvas_score: 'Tu puntuación: ',
  canvas_lb: '🏆 Clasificación del reto',
  shot_hint: '📸 Haz una captura de pantalla (volumen + encendido) para guardar esta imagen',
  close_btn: '✕ Cerrar',
  app_line: '📱 Descarga la app de Adawati: '
};
QT.de = {
  enter_name: 'Gib zuerst deinen Spitznamen ein 🙂',
  invalid_name: 'Dieser Name ist nicht erlaubt, versuche einen anderen 🙂',
  creating: 'Wird erstellt...',
  create_error: 'Beim Erstellen der Challenge ist etwas schiefgelaufen — bitte versuche es erneut.',
  start_challenge_btn: 'Challenge starten',
  of_word: ' von ',
  players_joined_suffix: ' Spielern beigetreten',
  your_friend: 'dein Freund',
  and_others: function(n) { return ' und ' + n + ' weitere'; },
  joining: 'Beitritt läuft...',
  challenge_full: function(max) { return 'Leider ist diese Challenge voll (maximal ' + max + ' Spieler).'; },
  accept_btn: 'Challenge annehmen ✅',
  generic_error: 'Etwas ist schiefgelaufen — prüfe deine Verbindung und versuche es erneut.',
  not_found: 'Diese Challenge existiert nicht oder ist abgelaufen — probiere einen neuen Link.',
  challenge_full_join: function(max) { return 'Diese Challenge ist voll! Sie hat das Maximum von ' + max + ' Spielern erreicht. Bitte deinen Freund, eine neue zu erstellen.'; },
  already_playing: function(name) { return '🏆 ' + name + ' und Freunde spielen schon! Gib deinen Spitznamen ein und steig direkt ein.'; },
  challenge_intro: function(name, count, max) { return '🏆 ' + name + ' fordert dich heraus! Bereit für den Wettkampf? (' + count + '/' + max + ' beigetreten)'; },
  load_error: 'Beim Laden der Challenge ist etwas schiefgelaufen — prüfe deine Verbindung und versuche es erneut.',
  copied: '✅ Kopiert',
  result_copied: 'Dein Ergebnis wurde kopiert! Füge es überall ein, wo du es teilen möchtest.',
  loading: 'Wird geladen...',
  no_one_yet: 'Noch niemand hat gespielt',
  leaderboard_error: 'Die Rangliste konnte gerade nicht geladen werden',
  leaderboard_share_header: NL + NL + '🏆 Rangliste der Challenge:' + NL,
  question_progress: function(cur, total) { return 'Frage ' + cur + ' von ' + total; },
  time_left: function(s) { return '⏱️ ' + s + ' s'; },
  time_up: '⏱️ Die Zeit ist um!',
  score_label: function(score, total, pct) { return score + ' von ' + total + ' (' + pct + '%)'; },
  arabic_note: '(Fragen auf Arabisch)',
  challenge_start_title: '🏆 Fordere deine Freunde mit denselben Fragen heraus!',
  challenge_start_subtitle: 'Du brauchst mindestens einen Freund zum Mitspielen (2 bis 20 Personen) — gib deinen Spitznamen ein, starte die Challenge und teile den Link.',
  challenge_start_subtitle_songs: 'Du brauchst mindestens einen Freund zum Mitspielen (2 bis 20 Personen) — wähle die Songkategorie, gib deinen Spitznamen ein, starte die Challenge und teile den Link.',
  name_placeholder: 'Spitzname (nicht dein echter Name)',
  joiner_waiting: '⏳ Du bist dabei! Warte, bis dein Freund anfängt zu spielen... ihr startet zusammen.',
  challenge_ready: '⏳ Challenge bereit! Schicke den Link an deinen Freund — sobald er annimmt, kannst auch du loslegen.',
  share_btn: '📤 Teilen',
  copy_link_btn: 'Link kopieren',
  start_playing_btn: 'Jetzt spielen 🚀',
  active_link_label: '🔗 Challenge-Link — teile ihn mit deinem Freund vor oder während des Spiels:',
  share_result_btn: '📤 Ergebnis teilen',
  try_again_btn: '🔄 Nochmal versuchen',
  share_challenge_title: '📤 Teile die Challenge mit deinen Freunden',
  leaderboard_title: '🏆 Rangliste',
  leaderboard_name: 'Name',
  leaderboard_score: 'Punkte',
  other_games: 'Weitere Quizspiele:',
  nav_jordan: 'Jordanien-Tools',
  nav_global: 'International',
  nav_about: 'Über uns',
  nav_contact: 'Kontakt',
  all_jordan_tools: '🇯🇴 Alle Jordanien-Tools',
  back_home: '← Zurück zur Startseite',
  bn_home: 'Start',
  bn_tools: 'Tools',
  bn_favs: 'Favoriten',
  hist_title: '📜 Meine bisherigen Ergebnisse',
  hist_note: 'Nur Punktestände, kein Chat. Auf diesem Gerät gespeichert und mit deinem Konto synchronisiert, wenn du angemeldet bist.',
  canvas_brand: 'Adawati',
  canvas_score: 'Dein Ergebnis: ',
  canvas_lb: '🏆 Rangliste der Challenge',
  shot_hint: '📸 Mache einen Screenshot (Lautstärke + Ein/Aus), um dieses Bild zu speichern',
  close_btn: '✕ Schließen',
  app_line: '📱 Hol dir die Adawati-App: '
};
QT.ru = {
  enter_name: 'Сначала введите свой никнейм 🙂',
  invalid_name: 'Это имя недопустимо, попробуйте другое 🙂',
  creating: 'Создание...',
  create_error: 'Не удалось создать вызов — попробуйте ещё раз.',
  start_challenge_btn: 'Начать вызов',
  of_word: ' из ',
  players_joined_suffix: ' игроков присоединились',
  your_friend: 'ваш друг',
  and_others: function(n) { return ' и ещё ' + n; },
  joining: 'Подключение...',
  challenge_full: function(max) { return 'К сожалению, этот вызов заполнен (максимум игроков: ' + max + ').'; },
  accept_btn: 'Принять вызов ✅',
  generic_error: 'Что-то пошло не так — проверьте соединение и попробуйте ещё раз.',
  not_found: 'Этот вызов не существует или уже завершён — попробуйте новую ссылку.',
  challenge_full_join: function(max) { return 'Этот вызов заполнен! Достигнут максимум игроков: ' + max + '. Попросите друга создать новый.'; },
  already_playing: function(name) { return '🏆 ' + name + ' и друзья уже начали играть! Введите свой никнейм и присоединяйтесь.'; },
  challenge_intro: function(name, count, max) { return '🏆 ' + name + ' бросает вам вызов! Готовы соревноваться? (присоединились: ' + count + '/' + max + ')'; },
  load_error: 'Не удалось загрузить вызов — проверьте соединение и попробуйте ещё раз.',
  copied: '✅ Скопировано',
  result_copied: 'Ваш результат скопирован! Вставьте его куда угодно, чтобы поделиться.',
  loading: 'Загрузка...',
  no_one_yet: 'Пока никто не играл',
  leaderboard_error: 'Сейчас не удалось загрузить таблицу лидеров',
  leaderboard_share_header: NL + NL + '🏆 Таблица лидеров вызова:' + NL,
  question_progress: function(cur, total) { return 'Вопрос ' + cur + ' из ' + total; },
  time_left: function(s) { return '⏱️ ' + s + ' с'; },
  time_up: '⏱️ Время вышло!',
  score_label: function(score, total, pct) { return score + ' из ' + total + ' (' + pct + '%)'; },
  arabic_note: '(вопросы на арабском)',
  challenge_start_title: '🏆 Бросьте друзьям вызов с теми же вопросами!',
  challenge_start_subtitle: 'Нужен хотя бы один друг для участия (от 2 до 20 человек) — введите никнейм, начните вызов и поделитесь ссылкой.',
  challenge_start_subtitle_songs: 'Нужен хотя бы один друг для участия (от 2 до 20 человек) — выберите категорию песен, введите никнейм, начните вызов и поделитесь ссылкой.',
  name_placeholder: 'Никнейм (не настоящее имя)',
  joiner_waiting: '⏳ Вы в игре! Ждём, пока ваш друг начнёт играть... вы стартуете вместе.',
  challenge_ready: '⏳ Вызов готов! Отправьте ссылку другу — как только он примет вызов, вы тоже сможете начать играть.',
  share_btn: '📤 Поделиться',
  copy_link_btn: 'Копировать ссылку',
  start_playing_btn: 'Начать игру 🚀',
  active_link_label: '🔗 Ссылка на вызов — поделитесь ею с другом до или во время игры:',
  share_result_btn: '📤 Поделиться результатом',
  try_again_btn: '🔄 Попробовать снова',
  share_challenge_title: '📤 Поделитесь вызовом с друзьями',
  leaderboard_title: '🏆 Таблица лидеров',
  leaderboard_name: 'Имя',
  leaderboard_score: 'Результат',
  other_games: 'Ещё игры-викторины:',
  nav_jordan: 'Инструменты Иордании',
  nav_global: 'Мир',
  nav_about: 'О нас',
  nav_contact: 'Контакты',
  all_jordan_tools: '🇯🇴 Все инструменты Иордании',
  back_home: '← На главную',
  bn_home: 'Главная',
  bn_tools: 'Инструменты',
  bn_favs: 'Избранное',
  hist_title: '📜 Мои прошлые результаты',
  hist_note: 'Только результаты, без чата. Хранятся на этом устройстве и синхронизируются с вашей учётной записью, если вы вошли.',
  canvas_brand: 'Adawati',
  canvas_score: 'Ваш результат: ',
  canvas_lb: '🏆 Таблица лидеров вызова',
  shot_hint: '📸 Сделайте скриншот (громкость + питание), чтобы сохранить это изображение',
  close_btn: '✕ Закрыть',
  app_line: '📱 Скачайте приложение Adawati: '
};
QT.ar.back_home = '← العودة للرئيسية';
QT.ar.bn_home = 'الرئيسية';
QT.ar.bn_tools = 'الأدوات';
QT.ar.bn_favs = 'المفضلة';
QT.ar.hist_title = '📜 نتائجي السابقة';
QT.ar.hist_note = 'النتائج فقط من دون الدردشة. تُحفظ على جهازك وتتزامن مع حسابك إن سجّلت دخولك.';
QT.ar.canvas_brand = 'أدواتي';
QT.ar.canvas_score = 'نتيجتك: ';
QT.ar.canvas_lb = '🏆 ترتيب التحدي';
QT.ar.shot_hint = '📸 خذ لقطة شاشة للصورة (زر الصوت + زر التشغيل) لحفظها';
QT.ar.close_btn = '✕ إغلاق';
QT.ar.app_line = '📱 حمّل تطبيق Adawati: ';
QT.en.back_home = '← Back to Home';
QT.en.bn_home = 'Home';
QT.en.bn_tools = 'Tools';
QT.en.bn_favs = 'Favorites';
QT.en.hist_title = '📜 My previous results';
QT.en.hist_note = 'Scores only, no chat. Saved on this device and synced with your account if you are signed in.';
QT.en.canvas_brand = 'Adawati';
QT.en.canvas_score = 'Your score: ';
QT.en.canvas_lb = '🏆 Challenge Leaderboard';
QT.en.shot_hint = '📸 Take a screenshot (volume + power button) to save this image';
QT.en.close_btn = '✕ Close';
QT.en.app_line = '📱 Get the Adawati app: ';
function qt(key) { return QT[quizLang][key]; }

// Localized quiz content for fr/es/de/ru (question text stays Arabic). Names are keyed by gameId.
const QL = {
  names: {
    'uae-quiz': ['Émirats arabes unis', 'Emiratos Árabes Unidos', 'Vereinigte Arabische Emirate', 'Объединённые Арабские Эмираты', '🇦🇪'],
    'egypt-quiz': ['Égypte', 'Egipto', 'Ägypten', 'Египет', '🇪🇬'],
    'oman-quiz': ['Oman', 'Omán', 'Oman', 'Оман', '🇴🇲'],
    'saudi-quiz': ['Arabie saoudite', 'Arabia Saudí', 'Saudi-Arabien', 'Саудовская Аравия', '🇸🇦'],
    'jordan-quiz': ['Jordanie', 'Jordania', 'Jordanien', 'Иордания', '🇯🇴'],
    'animals-quiz': ['Animaux et nature', 'Animales y naturaleza', 'Tiere und Natur', 'Животные и природа', '🦁'],
    'arabic-language-quiz': ['Langue arabe', 'Lengua árabe', 'Arabische Sprache', 'Арабский язык', '📖'],
    'arabic-proverbs-quiz': ['Proverbes arabes', 'Proverbios árabes', 'Arabische Sprichwörter', 'Арабские пословицы', '💬'],
    'cooking-quiz': ['Cuisine : faits et anecdotes', 'Cocina: datos y curiosidades', 'Kochen: Wissen und Kurioses', 'Кулинария: факты и интересное', '🍳'],
    'culture-quiz': ['Culture', 'Cultura', 'Kultur', 'Культура', '🎭'],
    'english-quiz': ['Anglais', 'Inglés', 'Englisch', 'Английский язык', '🔤'],
    'general-quiz': ['Culture générale', 'Cultura general', 'Allgemeinwissen', 'Общие знания', '🌐'],
    'geography-quiz': ['Géographie du monde', 'Geografía mundial', 'Weltgeografie', 'География мира', '🌍'],
    'inventions-quiz': ['Inventions et découvertes', 'Inventos y descubrimientos', 'Erfindungen und Entdeckungen', 'Изобретения и открытия', '💡'],
    'islamic-history-quiz': ['Histoire islamique', 'Historia islámica', 'Islamische Geschichte', 'История ислама', '☪️'],
    'logo-quiz': ['Devine le logo', 'Adivina el logotipo', 'Errate das Logo', 'Угадай логотип', '🏢'],
    'makeup-quiz': ['Maquillage : faits et anecdotes', 'Maquillaje: datos y curiosidades', 'Make-up: Wissen und Kurioses', 'Макияж: факты и интересное', '💄'],
    'math-quiz': ['Maths : faits et histoire', 'Matemáticas: datos e historia', 'Mathe: Fakten und Geschichte', 'Математика: факты и история', '🧮'],
    'science-quiz': ['Sciences et technologies', 'Ciencia y tecnología', 'Wissenschaft und Technik', 'Наука и технологии', '🔬'],
    'songs-quiz': ['Devine le chanteur', 'Adivina el cantante', 'Errate den Sänger', 'Угадай исполнителя', '🎵'],
    'world-football-quiz': ['Football mondial', 'Fútbol mundial', 'Weltfußball', 'Мировой футбол', '⚽'],
    'world-sports-quiz': ['Sports du monde', 'Deportes del mundo', 'Weltsport', 'Мировой спорт', '🏆']
  },
  idx: { fr: 0, es: 1, de: 2, ru: 3 },
  title: {
    fr: function(n, e) { return 'Quiz : ' + n + ' ' + e; },
    es: function(n, e) { return 'Quiz: ' + n + ' ' + e; },
    de: function(n, e) { return 'Quiz: ' + n + ' ' + e; },
    ru: function(n, e) { return 'Викторина: ' + n + ' ' + e; }
  },
  chal: {
    fr: function(n) { return 'Je te défie au quiz « ' + n + ' » — prêt à jouer ?'; },
    es: function(n) { return 'Te reto al quiz «' + n + '» — ¿listo para competir?'; },
    de: function(n) { return 'Ich fordere dich beim Quiz „' + n + '“ heraus — bist du bereit?'; },
    ru: function(n) { return 'Бросаю тебе вызов в викторине «' + n + '» — готов сразиться?'; }
  },
  res: {
    fr: function(s, t, p, n, e) { return "J'ai obtenu " + s + '/' + t + ' (' + p + '%) au quiz « ' + n + ' » ' + e + " Essaie de me battre !"; },
    es: function(s, t, p, n, e) { return 'Saqué ' + s + '/' + t + ' (' + p + '%) en el quiz «' + n + '» ' + e + ' ¡A ver si me superas!'; },
    de: function(s, t, p, n, e) { return 'Ich habe ' + s + '/' + t + ' (' + p + '%) beim Quiz „' + n + '“ erreicht ' + e + ' Schlag mich, wenn du kannst!'; },
    ru: function(s, t, p, n, e) { return 'Мой результат: ' + s + '/' + t + ' (' + p + '%) в викторине «' + n + '» ' + e + ' Попробуй меня обойти!'; }
  },
  msgs: {
    fr: ['Expert ! Des connaissances impressionnantes.', 'Excellent niveau, bravo !', 'Pas mal, mais tu peux encore progresser.', "C'est le moment d'en apprendre davantage !"],
    es: ['¡Experto! Conocimientos impresionantes.', '¡Excelente nivel, bravo!', 'Nada mal, pero aún puedes mejorar.', '¡Es hora de aprender un poco más!'],
    de: ['Experte! Beeindruckendes Wissen.', 'Sehr starkes Ergebnis, bravo!', 'Nicht schlecht, aber da geht noch mehr.', 'Zeit, noch ein bisschen mehr zu lernen!'],
    ru: ['Эксперт! Впечатляющие знания.', 'Отличный результат, браво!', 'Неплохо, но есть куда расти.', 'Самое время узнать побольше!']
  },
  labels: {
    Mixed: ['Mixte', 'Mixto', 'Gemischt', 'Смешанный'],
    Medium: ['Moyen', 'Medio', 'Mittel', 'Средний'],
    Hard: ['Difficile', 'Difícil', 'Schwer', 'Сложный'],
    Mix: ['Mix', 'Mix', 'Mix', 'Микс'],
    Arabic: ['Arabe', 'Árabe', 'Arabisch', 'Арабские'],
    Foreign: ['Étranger', 'Extranjero', 'Ausländisch', 'Зарубежные']
  }
};
function qlOn() { return !!QL.idx.hasOwnProperty(quizLang); }
function qlName() {
  var n = QL.names[QUIZ_CONFIG.gameId];
  return n ? { name: n[QL.idx[quizLang]], emoji: n[4] } : null;
}
function qLabel(o) {
  var en = o.labelEn;
  if (!en) return o.label;
  if (quizLang === 'ar') return o.label;
  if (qlOn()) {
    var i = en.indexOf(' ');
    var key = i > -1 ? en.slice(i + 1) : en;
    var tr = QL.labels[key];
    if (tr) return (i > -1 ? en.slice(0, i + 1) : '') + tr[QL.idx[quizLang]];
  }
  return en;
}
function qCountryCode() {
  try {
    var seg = location.pathname.split('/')[1];
    if (['om', 'sa', 'ae', 'eg', 'in', 'pk', 'bd', 'ph'].indexOf(seg) > -1) return seg;
    if (window.bcCountry && window.bcCountry()) return window.bcCountry();
  } catch (e) {}
  return '';
}

function qGetHomeHref() {
  try {
    var pc = qCountryCode();
    if (pc) return pc + '/';
    if (window.bcCountry && window.bcCountry()) return window.bcCountry() + '/';
    var country = sessionStorage.getItem('adawati_country');
    var countryHubMap = { OM: 'om/', SA: 'sa/', JO: 'jo/', AE: 'ae/', US: 'us/', GB: 'uk/', EG: 'eg/', IN: 'in/', PK: 'pk/', BD: 'bd/', PH: 'ph/' };
    if (country && countryHubMap[country]) return countryHubMap[country];
  } catch (e) {}
  return 'index.html';
}

function applyQuizTranslations() {
  document.querySelectorAll('[data-qt]').forEach(function(el) {
    var key = el.getAttribute('data-qt');
    var val = QT[quizLang][key];
    if (typeof val === 'string') el.textContent = val;
  });
  if (quizLang !== 'ar') {
    document.querySelectorAll('[data-en]').forEach(function(el) {
      el.textContent = el.getAttribute('data-en');
    });
  }
  document.querySelectorAll('[data-qt-placeholder]').forEach(function(el) {
    var key = el.getAttribute('data-qt-placeholder');
    var val = QT[quizLang][key];
    if (typeof val === 'string') el.setAttribute('placeholder', val);
  });
  var backLink = document.querySelector('.page-header a');
  if (backLink) {
    backLink.setAttribute('href', qGetHomeHref());
    backLink.textContent = qt('back_home');
  }
  var arNote = document.getElementById('quizArabicNote');
  if (arNote) arNote.textContent = quizLang !== 'ar' ? qt('arabic_note') : '';
}

let currentQ = 0;
let score = 0;
let answered = false;
function siteCfg() {
  try { var r = JSON.parse(localStorage.getItem('adawati_cfg_v1')); return (r && r.v) || {}; } catch (e) { return {}; }
}
function questionsPerGame() {
  var n = parseInt((siteCfg().quiz || {}).questionsPerGame, 10);
  return n >= 5 && n <= 20 ? n : 12;
}
(function() {
  try { var r = JSON.parse(localStorage.getItem('adawati_cfg_v1')); if (r && r.v && Date.now() - r.t < 1800000) return; } catch (e) {}
  db.collection('config').doc('site').get().then(function(d) {
    try { localStorage.setItem('adawati_cfg_v1', JSON.stringify({ v: d.exists ? d.data() : {}, t: Date.now() })); } catch (e) {}
  }).catch(function() {});
})();
let activeQuestions = [];

let challengeId = null;
let challengeMode = false;
let challengeSubmitted = false;
let playerName = '';
let quizStartTime = 0;
let selectedCategory = 'mix';
let selectedDifficulty = 'mix';
const MIN_PLAYERS = 2;
const MAX_PLAYERS = (function() { var n = parseInt((siteCfg().challenge || {}).maxPlayers, 10); return n >= 2 && n <= 100 ? n : 20; })();

function initCategorySelector() {
  const area = document.getElementById('categorySelectArea');
  if (!area || !QUIZ_CONFIG.categories) return;
  area.style.display = 'flex';
  area.innerHTML = QUIZ_CONFIG.categories.map(function(c) {
    var label = qLabel(c);
    return '<button type="button" class="cat-select-btn" data-cat="' + c.key + '" style="padding:8px 14px;min-height:44px;border-radius:8px;border:2px solid var(--border);background:' + (c.key === selectedCategory ? 'var(--primary)' : 'var(--surface)') + ';color:' + (c.key === selectedCategory ? '#fff' : 'var(--text)') + ';font-size:13px;font-weight:700;cursor:pointer;">' + escapeHtml(label) + '</button>';
  }).join('');
  area.querySelectorAll('.cat-select-btn').forEach(function(btn) {
    btn.onclick = function() {
      selectedCategory = btn.getAttribute('data-cat');
      area.querySelectorAll('.cat-select-btn').forEach(function(b) {
        const active = b.getAttribute('data-cat') === selectedCategory;
        b.style.background = active ? 'var(--primary)' : 'var(--surface)';
        b.style.color = active ? '#fff' : 'var(--text)';
      });
    };
  });
}

function initDifficultySelector() {
  const area = document.getElementById('difficultySelectArea');
  if (!area || !QUIZ_CONFIG.difficulties) return;
  area.style.display = 'flex';
  area.innerHTML = QUIZ_CONFIG.difficulties.map(function(d) {
    var label = qLabel(d);
    return '<button type="button" class="diff-select-btn" data-diff="' + d.key + '" style="padding:8px 14px;min-height:44px;border-radius:8px;border:2px solid var(--border);background:' + (d.key === selectedDifficulty ? 'var(--primary)' : 'var(--surface)') + ';color:' + (d.key === selectedDifficulty ? '#fff' : 'var(--text)') + ';font-size:13px;font-weight:700;cursor:pointer;">' + escapeHtml(label) + '</button>';
  }).join('');
  area.querySelectorAll('.diff-select-btn').forEach(function(btn) {
    btn.onclick = function() {
      selectedDifficulty = btn.getAttribute('data-diff');
      area.querySelectorAll('.diff-select-btn').forEach(function(b) {
        const active = b.getAttribute('data-diff') === selectedDifficulty;
        b.style.background = active ? 'var(--primary)' : 'var(--surface)';
        b.style.color = active ? '#fff' : 'var(--text)';
      });
    };
  });
}

function getChallengeIdFromUrl() {
  return new URLSearchParams(location.search).get('challenge');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}

const BLOCKED_NAME_WORDS = [
  'fuck','shit','bitch','cunt','asshole','nigger','nigga','whore','slut','dick','pussy','rape','porn','faggot','retard',
  'كس','طيز','زب','شرموط','شرموطة','عرص','قحبة','قحب','منيك','منيوك','خول','متناك','كسمك'
];
function nameHasBlockedWord(raw) {
  const s = String(raw).toLowerCase();
  return BLOCKED_NAME_WORDS.some(function(w) { return s.indexOf(w) !== -1; });
}

async function createChallenge() {
  const name = document.getElementById('creatorNameInput').value.trim();
  if (!name) { alert(qt('enter_name')); return; }
  if (nameHasBlockedWord(name)) { alert(qt('invalid_name')); return; }
  const btn = document.querySelector('#challengeStartArea button');
  document.getElementById('creatorNameInput').disabled = true;
  btn.disabled = true; btn.textContent = qt('creating');
  try {
    pickQuestions();
    const ref = await db.collection('challenges').add({
      creatorName: name,
      questions: activeQuestions,
      game: QUIZ_CONFIG.gameId,
      acceptedCount: 0,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    challengeId = ref.id;
    challengeMode = true;
    challengeSubmitted = false;
    playerName = name;
    document.getElementById('challengeStartArea').style.display = 'none';
    document.getElementById('quizArea').style.display = 'none';
    document.getElementById('resultArea').style.display = 'none';
    document.getElementById('challengeWaitingLinkInput').value = location.origin + location.pathname + '?challenge=' + challengeId;
    document.getElementById('challengeWaitingArea').style.display = 'block';
    listenForAcceptance();
  } catch (e) {
    alert(qt('create_error'));
    document.getElementById('creatorNameInput').disabled = false;
    btn.disabled = false; btn.textContent = qt('start_challenge_btn');
  }
}

let acceptsUnsub = null;

function listenForAcceptance() {
  if (acceptsUnsub) acceptsUnsub();
  acceptsUnsub = db.collection('challenges').doc(challengeId).collection('accepts')
    .onSnapshot(function(snap) {
      if (!snap.empty) {
        const names = snap.docs.map(function(d) { return d.data().name || qt('your_friend'); });
        const totalPlayers = names.length + 1; // +1 for the creator
        const shown = names.slice(0, 3).map(escapeHtml).join(quizLang !== 'ar' ? ', ' : '، ');
        const extra = names.length > 3 ? qt('and_others')(names.length - 3) : '';
        document.getElementById('accepterNameSpan').textContent = shown + extra;
        const countLabel = document.getElementById('acceptCountLabel');
        if (countLabel) countLabel.textContent = totalPlayers + qt('of_word') + MAX_PLAYERS + qt('players_joined_suffix');
        document.getElementById('challengeAcceptedBox').style.display = 'block';
        const startBtn = document.getElementById('creatorStartBtn');
        if (startBtn) startBtn.disabled = totalPlayers < MIN_PLAYERS;
      }
    }, function() { /* listener error: link still works manually, no UI change needed */ });
}

async function creatorStartPlaying() {
  if (acceptsUnsub) { acceptsUnsub(); acceptsUnsub = null; }
  document.getElementById('challengeWaitingArea').style.display = 'none';
  currentQ = 0; score = 0; quizStartTime = Date.now();
  document.getElementById('quizArea').style.display = 'block';
  loadQuestion();
  try {
    await db.collection('challenges').doc(challengeId).collection('starts').add({
      startedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) { /* non-critical: friend's own click can't force-start, but their tab may need a manual refresh */ }
}

let startUnsub = null;

function beginJoinerPlay() {
  if (startUnsub) { startUnsub(); startUnsub = null; }
  document.getElementById('joinerWaitingArea').style.display = 'none';
  currentQ = 0; score = 0; quizStartTime = Date.now();
  document.getElementById('quizArea').style.display = 'block';
  loadQuestion();
}

function listenForStart() {
  if (startUnsub) startUnsub();
  startUnsub = db.collection('challenges').doc(challengeId).collection('starts')
    .onSnapshot(function(snap) {
      if (!snap.empty) beginJoinerPlay();
    }, function() { /* listener error: nothing to do, joiner stays in waiting state */ });
}

// Mobile browsers throttle background tabs' WebSocket delivery, so a joiner
// who locks their phone while waiting can miss the live onSnapshot update for
// many seconds after the creator actually starts — re-check with a direct
// fetch the moment the tab becomes visible again, as a fallback.
document.addEventListener('visibilitychange', function() {
  if (document.visibilityState !== 'visible' || !startUnsub || !challengeId) return;
  db.collection('challenges').doc(challengeId).collection('starts').limit(1).get()
    .then(function(snap) { if (!snap.empty) beginJoinerPlay(); })
    .catch(function() {});
});

function challengeStorageKey(id) {
  return 'adawati_quiz_played_' + id;
}

function getPlayedRecord(id) {
  try { return JSON.parse(localStorage.getItem(challengeStorageKey(id))); } catch (e) { return null; }
}

function savePlayedRecord(id, data) {
  try { localStorage.setItem(challengeStorageKey(id), JSON.stringify(data)); } catch (e) {}
}

async function showChallengeJoinIntro(id) {
  challengeId = id;
  try {
    // Fire all three reads together instead of chaining them one after another —
    // accepts/starts don't depend on the challenge doc's own data, so running them
    // sequentially was paying for 3 full network round-trips back to back on every
    // page load of a challenge link, when the slowest of the three is all that
    // actually gates showing the intro message.
    const docRef = db.collection('challenges').doc(id);
    const [doc, acceptsSnap, startsSnap] = await Promise.all([
      docRef.get(),
      docRef.collection('accepts').get(),
      docRef.collection('starts').get().catch(function() { return null; })
    ]);
    if (!doc.exists) {
      document.getElementById('challengeJoinMsg').textContent = qt('not_found');
      document.getElementById('challengeJoinForm').style.display = 'none';
      return;
    }
    const data = doc.data();
    activeQuestions = data.questions;

    const played = getPlayedRecord(id);
    if (played) {
      playerName = played.name;
      score = played.score;
      challengeMode = true;
      challengeSubmitted = true;
      document.getElementById('challengeJoinArea').style.display = 'none';
      document.getElementById('quizArea').style.display = 'none';
      showResult();
      return;
    }

    const joinedCount = acceptsSnap.size + 1; // +1 for the creator
    if (joinedCount >= MAX_PLAYERS) {
      document.getElementById('challengeJoinMsg').textContent = qt('challenge_full_join')(MAX_PLAYERS);
      document.getElementById('challengeJoinForm').style.display = 'none';
      return;
    }

    // startsSnap is null if that read failed (e.g. transient permissions/network
    // blip) — treat that the same as "not started yet" and show the normal
    // pre-start message rather than failing the whole intro screen over it.
    const alreadyStarted = !!(startsSnap && !startsSnap.empty);

    document.getElementById('challengeJoinMsg').textContent = alreadyStarted
      ? qt('already_playing')(escapeHtml(data.creatorName))
      : qt('challenge_intro')(escapeHtml(data.creatorName), joinedCount, MAX_PLAYERS);
  } catch (e) {
    document.getElementById('challengeJoinMsg').textContent = qt('load_error');
    document.getElementById('challengeJoinForm').style.display = 'none';
  }
}

async function joinChallenge() {
  const name = document.getElementById('joinerNameInput').value.trim();
  if (!name) { alert(qt('enter_name')); return; }
  if (nameHasBlockedWord(name)) { alert(qt('invalid_name')); return; }
  const btn = document.querySelector('#challengeJoinForm button');
  if (btn.disabled) return;
  document.getElementById('joinerNameInput').disabled = true;
  btn.disabled = true; btn.textContent = qt('joining');

  try {
    try {
      await db.runTransaction(async function(t) {
        const challengeRef = db.collection('challenges').doc(challengeId);
        const snap = await t.get(challengeRef);
        const current = (snap.exists && snap.data().acceptedCount) || 0;
        if (current + 1 >= MAX_PLAYERS) throw new Error('CHALLENGE_FULL');
        t.update(challengeRef, { acceptedCount: current + 1 });
        const newAcceptRef = challengeRef.collection('accepts').doc();
        t.set(newAcceptRef, { name: name, acceptedAt: firebase.firestore.FieldValue.serverTimestamp() });
      });
    } catch (e) {
      if (e.message === 'CHALLENGE_FULL') {
        alert(qt('challenge_full')(MAX_PLAYERS));
        document.getElementById('joinerNameInput').disabled = false;
        btn.disabled = false; btn.textContent = qt('accept_btn');
        return;
      }
      /* transaction failed for another reason (e.g. old challenge doc predating acceptedCount): non-critical, still let them play */
    }

    playerName = name;
    challengeMode = true;
    challengeSubmitted = false;
    document.getElementById('challengeJoinArea').style.display = 'none';

    // No separate "already started?" read here — onSnapshot always delivers the
    // current state on first subscription (not just future changes), so
    // listenForStart() already fires beginJoinerPlay() immediately if the creator
    // started before this joiner accepted. A prior version did an extra .get() on
    // the starts collection here first, which just duplicated that same read as a
    // second Firestore round-trip (~400-800ms) on every single join.
    document.getElementById('joinerWaitingArea').style.display = 'block';
    listenForStart();
  } catch (e) {
    alert(qt('generic_error'));
    document.getElementById('joinerNameInput').disabled = false;
    btn.disabled = false; btn.textContent = qt('accept_btn');
  }
}

async function submitChallengeScore() {
  try {
    const timeMs = Date.now() - quizStartTime;
    await db.collection('challenges').doc(challengeId).collection('players').add({
      name: playerName,
      score: score,
      total: activeQuestions.length,
      timeMs: timeMs,
      submittedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    savePlayedRecord(challengeId, { name: playerName, score: score, total: activeQuestions.length });
    addChallengeHistory({ id: challengeId, g: QUIZ_CONFIG.gameId, t: QUIZ_CONFIG.shareTitle || QUIZ_CONFIG.gameId, d: new Date().toISOString().slice(0, 10), s: score, n: activeQuestions.length });
  } catch (e) { /* still render leaderboard best-effort below */ }
  renderLeaderboard();
  renderChallengeHistory();
  startChallengeHistorySync();
}

var CHAL_HIST_KEY = 'adawati_chal_hist_v1';

function readChallengeHistory(s) {
  try { var a = JSON.parse(s === undefined ? localStorage.getItem(CHAL_HIST_KEY) : s); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}

function mergeChallengeHistory(l, r) {
  var seen = {}, all = readChallengeHistory(l).concat(readChallengeHistory(r)).filter(function(x) {
    if (!x || !x.id || seen[x.id]) return false;
    seen[x.id] = 1; return true;
  });
  all.sort(function(a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  return JSON.stringify(all.slice(0, 50));
}

function addChallengeHistory(e) {
  try { localStorage.setItem(CHAL_HIST_KEY, mergeChallengeHistory(JSON.stringify([e]), localStorage.getItem(CHAL_HIST_KEY))); } catch (err) {}
}

function renderChallengeHistory() {
  var list = readChallengeHistory();
  var box = document.getElementById('chalHistBox');
  if (!list.length) { if (box) box.style.display = 'none'; return; }
  if (!box) {
    box = document.createElement('div');
    box.id = 'chalHistBox';
    box.style.cssText = 'margin-top:16px;text-align:right;';
  }
  var startArea = document.getElementById('challengeStartArea');
  var anchor = (startArea && startArea.style.display !== 'none') ? startArea : document.getElementById('leaderboardArea');
  anchor.parentNode.insertBefore(box, anchor.nextSibling);
  var en = quizLang !== 'ar';
  var o = '<div style="font-weight:700;margin-bottom:8px;">' + qt('hist_title') + '</div><table style="width:100%;border-collapse:collapse;font-size:13px;"><tbody>';
  list.slice(0, 10).forEach(function(x) {
    o += '<tr class="chalHistRow" data-cid="' + escapeHtml(String(x.id)) + '" style="border-top:1px solid var(--border);cursor:pointer;"><td style="padding:6px;">' + escapeHtml(String(x.d)) + '</td><td style="padding:6px;">' + escapeHtml(String(x.t)) + '</td><td style="padding:6px;white-space:nowrap;">' + escapeHtml(x.s + '/' + x.n) + ' ▾</td></tr><tr class="chalHistLb" data-lb="' + escapeHtml(String(x.id)) + '" style="display:none;"><td colspan="3" style="padding:4px 6px 10px;"></td></tr>';
  });
  box.onclick = function(ev) { var r = ev.target.closest && ev.target.closest('.chalHistRow'); if (r) toggleHistLeaderboard(r.getAttribute('data-cid')); };
  box.innerHTML = o + '</tbody></table><div style="font-size:12px;color:var(--text-muted);margin-top:6px;">' + qt('hist_note') + '</div>';
  box.style.display = 'block';
}

function toggleHistLeaderboard(id) {
  var en = quizLang !== 'ar';
  var rows = document.querySelectorAll('#chalHistBox .chalHistLb');
  var row = null;
  for (var i = 0; i < rows.length; i++) if (rows[i].getAttribute('data-lb') === id) row = rows[i];
  if (!row) return;
  if (row.style.display !== 'none') { row.style.display = 'none'; return; }
  row.style.display = '';
  var cell = row.firstChild;
  cell.innerHTML = '<span style="color:var(--text-muted);">' + qt('loading') + '</span>';
  db.collection('challenges').doc(id).collection('players').orderBy('score', 'desc').orderBy('timeMs', 'asc').get().then(function(snap) {
    var h = '<table style="width:100%;border-collapse:collapse;font-size:13px;background:var(--bg-card,transparent);"><tbody>', n = 1;
    snap.forEach(function(doc) {
      var d = doc.data(), mine = d.name === playerName;
      h += '<tr' + (mine ? ' style="font-weight:800;color:var(--primary);"' : '') + '><td style="padding:4px 6px;width:28px;">' + n + '</td><td style="padding:4px 6px;">' + escapeHtml(d.name) + '</td><td style="padding:4px 6px;white-space:nowrap;">' + d.score + '/' + d.total + '</td></tr>';
      n++;
    });
    cell.innerHTML = n === 1 ? qt('no_one_yet') : h + '</tbody></table>';
  }).catch(function() { cell.innerHTML = qt('leaderboard_error'); });
}

var chalSyncStarted = false;
function startChallengeHistorySync() {
  var uid = null;
  try { uid = localStorage.getItem('adawati_uid'); } catch (e) {}
  if (!uid || chalSyncStarted) return;
  chalSyncStarted = true;
  window.__sync = { key: CHAL_HIST_KEY, merge: mergeChallengeHistory, reload: renderChallengeHistory };
  var a = document.createElement('script');
  a.src = 'https://www.gstatic.com/firebasejs/10.13.2/firebase-auth-compat.js';
  a.onload = function() {
    var s = document.createElement('script');
    s.src = '/tool-sync.js?v=3';
    document.body.appendChild(s);
  };
  document.body.appendChild(a);
}

let leaderboardUnsub = null;
let latestLeaderboard = [];

function renderLeaderboard() {
  document.getElementById('leaderboardArea').style.display = 'block';
  document.getElementById('leaderboardBody').innerHTML = '<tr><td colspan="3" style="padding:8px;text-align:center;color:var(--text-muted);">' + qt('loading') + '</td></tr>';
  if (leaderboardUnsub) { leaderboardUnsub(); leaderboardUnsub = null; }
  leaderboardUnsub = db.collection('challenges').doc(challengeId).collection('players')
    .orderBy('score', 'desc').orderBy('timeMs', 'asc')
    .onSnapshot(function(snap) {
      const rows = [];
      const board = [];
      let rank = 1;
      snap.forEach(function(doc) {
        const d = doc.data();
        const mine = d.name === playerName;
        rows.push('<tr' + (mine ? ' style="font-weight:800;color:var(--primary);"' : '') + '><td style="padding:6px;">' + rank + '</td><td style="padding:6px;">' + escapeHtml(d.name) + '</td><td style="padding:6px;">' + d.score + '/' + d.total + '</td></tr>');
        board.push({ name: d.name, score: d.score, total: d.total });
        rank++;
      });
      document.getElementById('leaderboardBody').innerHTML = rows.join('') || '<tr><td colspan="3" style="padding:8px;text-align:center;">' + qt('no_one_yet') + '</td></tr>';
      latestLeaderboard = board;
    }, function() {
      document.getElementById('leaderboardBody').innerHTML = '<tr><td colspan="3" style="padding:8px;text-align:center;">' + qt('leaderboard_error') + '</td></tr>';
    });
  document.getElementById('challengeShareArea').style.display = 'block';
  document.getElementById('challengeShareLink').value = location.origin + location.pathname + '?challenge=' + challengeId;
}

function copyChallengeLink() {
  copyLinkGeneric('challengeShareLink', 'copyLinkBtn');
}

function buildLeaderboardShareText() {
  if (!latestLeaderboard.length) return '';
  const medals = ['🥇', '🥈', '🥉'];
  const lines = latestLeaderboard.slice(0, 5).map(function(p, i) {
    return (medals[i] || (i + 1) + '.') + ' ' + p.name + ': ' + p.score + '/' + p.total;
  });
  return qt('leaderboard_share_header') + lines.join('\n');
}

function qShareTitle() {
  if (qlOn() && qlName()) { var nn = qlName(); return QL.title[quizLang](nn.name, nn.emoji); }
  return (quizLang !== 'ar' && QUIZ_CONFIG.shareTitleEn) ? QUIZ_CONFIG.shareTitleEn : QUIZ_CONFIG.shareTitle;
}
function qChallengeText() {
  if (qlOn() && qlName()) return QL.chal[quizLang](qlName().name);
  return (quizLang !== 'ar' && QUIZ_CONFIG.challengeTextEn) ? QUIZ_CONFIG.challengeTextEn : QUIZ_CONFIG.challengeText;
}
function qResultText(score, total, pct) {
  if (qlOn() && qlName()) { var rn = qlName(); return QL.res[quizLang](score, total, pct, rn.name, rn.emoji); }
  const fn = (quizLang !== 'ar' && QUIZ_CONFIG.resultTextEn) ? QUIZ_CONFIG.resultTextEn : QUIZ_CONFIG.resultText;
  return fn(score, total, pct);
}
function qResultMessages() {
  if (qlOn() && QUIZ_CONFIG.resultMessagesEn) {
    return QUIZ_CONFIG.resultMessagesEn.map(function(r, i) { return { min: r.min, emoji: r.emoji, msg: QL.msgs[quizLang][Math.min(i, 3)] }; });
  }
  return (quizLang !== 'ar' && QUIZ_CONFIG.resultMessagesEn) ? QUIZ_CONFIG.resultMessagesEn : QUIZ_CONFIG.resultMessages;
}

// Rank/margin-based trash-talk captions for the shared result image — deliberately
// separate from QUIZ_CONFIG.resultMessages (which is absolute-score-tier feedback
// shown on the result screen itself); this is relative to the other real players
// in the same challenge, since "you won" and "you won by a landslide" call for
// different jokes than a fixed score threshold can express.
const RESULT_CAPTIONS = {
  ar: {
    solo: 'ما زلت وحدك في التحدي! شارك الرابط ودع أصدقاءك يتحدونك 🎮',
    winBig: 'انتصرت بجدارة أيها البطل 👹🏆',
    winMid: 'الفارق في المستوى كبير هنا 😎🏆',
    winClose: 'فزت... لكن بالكاد! 😅🏆',
    tie: 'تعادلتما في النتيجة، لكنك فزت بالوقت! ⏱️🏆',
    lastBig: 'تحتاج إلى مزيد من التدريب 💪😂',
    lastSoft: 'في المرة القادمة ستكون أفضل 💪',
    middle: 'لست الأول... لكنك لست الأخير أيضًا! 😄'
  },
  en: {
    solo: "You're still on your own — share the link and let your friends take you on 🎮",
    winBig: 'You crushed them, you absolute monster 👹🏆',
    winMid: 'The skill gap is real here 😎🏆',
    winClose: 'You won... but just barely! 😅🏆',
    tie: 'Tied on score, but you won on time! ⏱️🏆',
    lastBig: 'You need some serious training 💪😂',
    lastSoft: 'Next round, you got this 💪',
    middle: "Not first... but not last either! 😄"
  }
};


RESULT_CAPTIONS.fr = {
  solo: 'Vous êtes encore seul dans ce défi — partagez le lien et laissez vos amis vous affronter 🎮',
  winBig: 'Vous les avez écrasés, quelle bête de compétition 👹🏆',
  winMid: "L'écart de niveau est bien réel ici 😎🏆",
  winClose: "Vous avez gagné... mais de justesse ! 😅🏆",
  tie: "Égalité au score, mais vous gagnez au temps ! ⏱️🏆",
  lastBig: "Il va falloir s'entraîner sérieusement 💪😂",
  lastSoft: 'La prochaine fois sera la bonne 💪',
  middle: "Pas premier... mais pas dernier non plus ! 😄"
};
RESULT_CAPTIONS.es = {
  solo: 'Sigues solo en el reto — comparte el enlace y deja que tus amigos te desafíen 🎮',
  winBig: 'Los has aplastado, eres una máquina 👹🏆',
  winMid: 'Aquí la diferencia de nivel es real 😎🏆',
  winClose: '¡Ganaste... pero por los pelos! 😅🏆',
  tie: '¡Empate en puntos, pero ganaste en tiempo! ⏱️🏆',
  lastBig: 'Necesitas entrenar en serio 💪😂',
  lastSoft: 'La próxima vez te irá mejor 💪',
  middle: '¡No eres el primero... pero tampoco el último! 😄'
};
RESULT_CAPTIONS.de = {
  solo: 'Du bist noch allein in der Challenge — teile den Link und lass deine Freunde antreten 🎮',
  winBig: 'Du hast sie völlig zerlegt, eine echte Maschine 👹🏆',
  winMid: 'Der Leistungsunterschied ist hier deutlich 😎🏆',
  winClose: 'Gewonnen... aber nur knapp! 😅🏆',
  tie: 'Punktgleich, aber du warst schneller! ⏱️🏆',
  lastBig: 'Du brauchst ernsthaftes Training 💪😂',
  lastSoft: 'Nächstes Mal klappt es besser 💪',
  middle: 'Nicht Erster... aber auch nicht Letzter! 😄'
};
RESULT_CAPTIONS.ru = {
  solo: 'Вы пока один в этом вызове — поделитесь ссылкой, и пусть друзья попробуют вас обойти 🎮',
  winBig: 'Вы разгромили соперников, настоящий монстр 👹🏆',
  winMid: 'Разница в уровне налицо 😎🏆',
  winClose: 'Победа... но еле-еле! 😅🏆',
  tie: 'Ничья по очкам, но вы выиграли по времени! ⏱️🏆',
  lastBig: 'Нужно серьёзно потренироваться 💪😂',
  lastSoft: 'В следующий раз получится лучше 💪',
  middle: 'Не первый... но и не последний! 😄'
};

function getResultCaption() {
  const t = RESULT_CAPTIONS[quizLang] || RESULT_CAPTIONS.ar;
  const total = activeQuestions.length;
  const board = latestLeaderboard;
  if (!board.length || board.length === 1) return t.solo;
  let myIndex = board.findIndex(function(p) { return p.name === playerName; });
  if (myIndex === -1) myIndex = 0;
  const myRank = myIndex + 1;
  const myScore = board[myIndex].score;
  const n = board.length;
  if (myRank === 1) {
    const rival = board[1].score;
    if (rival === myScore) return t.tie;
    const gap = (myScore - rival) / total;
    if (gap >= 0.34) return t.winBig;
    if (gap >= 0.12) return t.winMid;
    return t.winClose;
  }
  if (myRank === n) {
    const leader = board[0].score;
    const gap = (leader - myScore) / total;
    return gap >= 0.34 ? t.lastBig : t.lastSoft;
  }
  return t.middle;
}

// Same visual language as i18n.js's exportResultImage() (brand gradient card,
// bidi-aware per-string text direction) but self-contained here since jo/games/*
// pages don't load i18n.js — see the "In-page English translation system" note
// in CLAUDE.md for why that's a deliberate choice, not an oversight.
function wrapLineCount(ctx, text, maxWidth) {
  const words = text.split(' ');
  let line = '';
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) { count++; line = words[i]; }
    else line = test;
  }
  if (line) count++;
  return count;
}

function buildResultShareCanvas() {
  const isRtl = quizLang === 'ar';
  const W = 1080;
  const board = latestLeaderboard.slice(0, 6);
  const caption = getResultCaption();

  // Height must be derived from real measured content, not guessed upfront —
  // a fixed/minimum height leaves a large empty gradient block below short
  // results (solo player, no leaderboard yet), the same lesson already
  // documented in i18n.js's exportResultImage() for calculator result cards.
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = '800 50px Tahoma, Arial, sans-serif';
  const captionLines = wrapLineCount(measure, caption, W - 140);

  const topBlock = 250;
  const captionBlock = captionLines * 62 + 90;
  const scoreBlock = 80;
  const leaderboardBlock = board.length ? (54 + board.length * 50) : 0;
  const footerBlock = 90;
  const H = topBlock + captionBlock + scoreBlock + leaderboardBlock + footerBlock;

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#2563eb');
  bg.addColorStop(1, '#7c3aed');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  function fillDirText(str, x, y) {
    ctx.direction = /[؀-ۿ]/.test(str) ? 'rtl' : 'ltr';
    ctx.fillText(str, x, y);
  }
  function wrapCentered(text, cx, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    lines.forEach(function(l, i) { fillDirText(l, cx, y + i * lineHeight); });
    return y + (lines.length - 1) * lineHeight;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '700 40px Tahoma, Arial, sans-serif';
  fillDirText('⚡ ' + qt('canvas_brand'), W / 2, 90);

  ctx.font = '700 32px Tahoma, Arial, sans-serif';
  ctx.globalAlpha = 0.92;
  fillDirText(qShareTitle(), W / 2, 150);
  ctx.globalAlpha = 1;

  ctx.font = '800 50px Tahoma, Arial, sans-serif';
  let y = wrapCentered(caption, W / 2, 250, W - 140, 62);
  y += 90;

  const pct = Math.round((score / activeQuestions.length) * 100);
  ctx.font = '700 38px Tahoma, Arial, sans-serif';
  fillDirText(qt('canvas_score') + score + '/' + activeQuestions.length + ' (' + pct + '%)', W / 2, y);
  y += 80;

  if (board.length) {
    ctx.font = '700 32px Tahoma, Arial, sans-serif';
    fillDirText(qt('canvas_lb'), W / 2, y);
    y += 54;
    const medals = ['🥇', '🥈', '🥉'];
    board.forEach(function(p, i) {
      const mine = p.name === playerName;
      ctx.fillStyle = mine ? '#fde047' : '#fff';
      ctx.font = (mine ? '800 ' : '600 ') + '30px Tahoma, Arial, sans-serif';
      const label = (medals[i] || (i + 1) + '.') + ' ' + p.name + ': ' + p.score + '/' + p.total;
      fillDirText(label, W / 2, y);
      y += 50;
    });
  }

  ctx.fillStyle = '#fff';
  ctx.font = '600 26px Tahoma, Arial, sans-serif';
  fillDirText('adawati.space', W / 2, H - 50);

  return canvas;
}

function dataURLtoBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)[1];
  const binary = atob(parts[1]);
  const arr = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

function showImagePreviewOverlay(dataUrl) {
  const isAr = quizLang === 'ar';
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;';
  const img = document.createElement('img');
  img.src = dataUrl;
  img.style.cssText = 'max-width:100%;max-height:70vh;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.5);';
  const hint = document.createElement('div');
  hint.textContent = qt('shot_hint');
  hint.style.cssText = 'color:#fff;margin-top:18px;font-size:15px;text-align:center;max-width:320px;line-height:1.6;';
  const closeBtn = document.createElement('button');
  closeBtn.textContent = qt('close_btn');
  closeBtn.style.cssText = 'margin-top:22px;padding:10px 28px;background:#fff;color:#111;border:none;border-radius:999px;font-weight:700;font-size:14px;cursor:pointer;';
  closeBtn.onclick = function() { overlay.remove(); };
  overlay.appendChild(img);
  overlay.appendChild(hint);
  overlay.appendChild(closeBtn);
  document.body.appendChild(overlay);
}

function downloadCanvasImage(blob, dataUrl) {
  // A blob: <a download> click is reliably a silent no-op inside the Android
  // app's bare WebView (no DownloadListener registered on the native side to
  // catch it) even though it works fine in real browsers — so inside the app,
  // show the image instead and let the user save it via the WebView's own
  // native long-press "Save image" context menu, which doesn't depend on any
  // JS download/share bridge at all.
  if (window.Capacitor) { showImagePreviewOverlay(dataUrl); return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'adawati-result.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
}

// Premium share card (/share-card.js, loaded lazily; same-origin so CSP-safe). Any failure falls back to the old canvas/text path.
function loadShareCard(cb) {
  if (window.AdawatiShareCard) { cb(); return; }
  if (loadShareCard.q) { loadShareCard.q.push(cb); return; }
  loadShareCard.q = [cb];
  const sc = document.createElement('script');
  sc.src = '/share-card.js?v=1';
  sc.onload = function() { const q = loadShareCard.q; loadShareCard.q = null; q.forEach(function(f) { f(); }); };
  sc.onerror = function() { loadShareCard.q = null; };
  document.head.appendChild(sc);
}
function cardOk() { return !!(window.AdawatiShareCard && AdawatiShareCard.supported && AdawatiShareCard.supported()); }
function stripEmoji(t) { return String(t || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim(); }
function qCard(rawText) {
  const total = activeQuestions.length, pct = Math.round((score / total) * 100);
  const rml = qResultMessages(), rm = rml.find(function(r) { return pct >= r.min; }) || rml[rml.length - 1];
  const c = { tool: QUIZ_CONFIG.gameId || 'quiz', theme: 'glass', format: 'story', lang: quizLang === 'ar' ? 'ar' : 'en',
    title: stripEmoji(qShareTitle()), bigNumber: pct + '%', ring: pct / 100, unit: score + ' / ' + total, subtitle: stripEmoji(rm.msg) };
  if (rawText) c.rawText = rawText;
  return c;
}

function adwShared() {
  try { var e = function() { window.dispatchEvent(new CustomEvent('adw:shared')); }; if (window.__adwFN) return e(); window.__adwFN = 1; var s = document.createElement('script'); s.src = '/follow-nudge.js?v=5'; s.onload = e; document.head.appendChild(s); } catch (x) {}
}

function adwSharedAfterPreview() {
  try {
    var ov = [].slice.call(document.body.children).filter(function(e) { return e.getAttribute('role') === 'dialog'; }).pop();
    if (!ov) return;
    var mo = new MutationObserver(function() { if (!document.body.contains(ov)) { mo.disconnect(); adwShared(); } });
    mo.observe(document.body, { childList: true });
  } catch (x) {}
}

function shareResult() {
  const pct = Math.round((score / activeQuestions.length) * 100);
  let text = qResultText(score, activeQuestions.length, pct);
  if (challengeMode && challengeId) text += buildLeaderboardShareText();
  const gid = encodeURIComponent(QUIZ_CONFIG.gameId || 'quiz');
  const viaCard = cardOk();
  const utm = 'utm_source=share&utm_medium=' + (viaCard ? 'card' : 'result') + '&utm_campaign=' + gid;
  const url = (challengeMode && challengeId)
    ? (location.origin + location.pathname + '?challenge=' + challengeId + '&' + utm)
    : (location.origin + location.pathname + '?' + utm);
  const appLine = NL + qt('app_line') + 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=' + encodeURIComponent(utm) + '\n🍎 App Store: https://apps.apple.com/app/id6824287485';
  text += appLine;

  if (viaCard) {
    AdawatiShareCard.share(qCard(text + ' ' + url)).then(function(r) { if (r === 'failed') legacyShareResult(text, url); else if (r === 'shared') adwShared(); else if (r === 'preview') adwSharedAfterPreview(); }, function() { legacyShareResult(text, url); });
    return;
  }
  legacyShareResult(text, url);
}

function legacyShareResult(text, url) {
  try {
    const canvas = buildResultShareCanvas();
    // toDataURL is synchronous, unlike toBlob — calling navigator.share() from
    // inside toBlob's async callback loses the click's transient user-activation
    // in the Android app's WebView (stricter than mobile browsers), so share()
    // silently rejects and the old swallowed .catch(()=>{}) looked like a dead button.
    const dataUrl = canvas.toDataURL('image/png');
    const blob = dataURLtoBlob(dataUrl);
    const file = new File([blob], 'adawati-result.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: qShareTitle(), text: text + ' ' + url }).then(adwShared, function(err) {
        if (err && err.name === 'AbortError') return;
        downloadCanvasImage(blob, dataUrl);
        adwShared();
      });
      return;
    }
    downloadCanvasImage(blob, dataUrl);
    adwShared();
    return;
  } catch (e) { /* fall through to text-only share below */ }
  shareResultTextOnly(text, url);
}

function shareResultTextOnly(text, url) {
  if (navigator.share) {
    navigator.share({ title: qShareTitle(), text: text, url: url }).then(adwShared, function() {});
    return;
  }
  const full = text + ' ' + url;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(full).then(function() { adwShared(); alert(qt('result_copied')); }).catch(function() { alert(full); });
  } else {
    alert(full);
  }
}

function shareOrCopy(inputId, btnId) {
  const url = document.getElementById(inputId).value;
  if (navigator.share) {
    navigator.share({ title: qShareTitle(), text: qChallengeText(), url: url }).then(adwShared, function() {});
  } else {
    copyLinkGeneric(inputId, btnId);
  }
}

function copyLinkGeneric(inputId, btnId) {
  const input = document.getElementById(inputId);
  input.select();
  input.setSelectionRange(0, 99999);
  const btn = document.getElementById(btnId);
  const done = function() {
    const old = btn.textContent;
    btn.textContent = qt('copied');
    adwShared();
    setTimeout(function(){ btn.textContent = old; }, 1500);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(input.value).then(done).catch(function(){ try { document.execCommand('copy'); } catch(e){} done(); });
  } else {
    try { document.execCommand('copy'); } catch(e) {}
    done();
  }
}

function showActiveChallengeLink() {
  document.getElementById('challengeActiveLinkInput').value = location.origin + location.pathname + '?challenge=' + challengeId;
  document.getElementById('challengeActiveLink').style.display = 'block';
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickQuestions() {
  let pool = QUESTIONS;
  if (QUIZ_CONFIG.categories && selectedCategory !== 'mix') {
    pool = pool.filter(function(q) { return q.cat === selectedCategory; });
  }
  if (QUIZ_CONFIG.difficulties && selectedDifficulty !== 'mix') {
    pool = pool.filter(function(q) { return q.difficulty === selectedDifficulty; });
  }
  const selected = shuffle(pool).slice(0, questionsPerGame());
  activeQuestions = selected.map(function(q) {
    const order = shuffle(q.opts.map(function(_, i) { return i; }));
    const item = {
      q: q.q,
      opts: order.map(function(i) { return q.opts[i]; }),
      correct: order.indexOf(q.correct)
    };
    if (q.img) item.img = q.img;
    return item;
  });
}

function questionSeconds() {
  var q = siteCfg().quiz || {}, per = q.seconds && parseInt(q.seconds[QUIZ_CONFIG.gameId], 10), all = parseInt(q.secondsDefault, 10);
  if (per >= 5 && per <= 60) return per;
  if (all >= 5 && all <= 60) return all;
  return QUIZ_CONFIG.questionSeconds || 10;
}
let timerInterval = null;

function clearQuestionTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
}

function getTimerEl() {
  let el = document.getElementById('questionTimer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'questionTimer';
    el.style.cssText = 'font-size:13px;font-weight:700;color:var(--text-muted);margin-bottom:8px;text-align:center;';
    const progressLabel = document.getElementById('progressLabel');
    progressLabel.parentNode.insertBefore(el, progressLabel.nextSibling);
  }
  return el;
}

function startQuestionTimer() {
  clearQuestionTimer();
  let remaining = questionSeconds();
  const el = getTimerEl();
  el.textContent = qt('time_left')(remaining);
  el.style.color = 'var(--text-muted)';
  timerInterval = setInterval(function() {
    remaining--;
    if (remaining <= 0) {
      clearQuestionTimer();
      el.textContent = qt('time_up');
      el.style.color = '#dc2626';
      handleTimeout();
      return;
    }
    el.textContent = qt('time_left')(remaining);
    el.style.color = remaining <= 3 ? '#dc2626' : 'var(--text-muted)';
  }, 1000);
}

function handleTimeout() {
  if (answered) return;
  answered = true;
  const q = activeQuestions[currentQ];
  const allButtons = document.querySelectorAll('#optionsArea button');
  allButtons.forEach(function(b, idx) {
    b.disabled = true;
    if (idx === q.correct) { b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a'; }
  });
  setTimeout(function() {
    currentQ++;
    if (currentQ < activeQuestions.length) loadQuestion();
    else showResult();
  }, 900);
}

function getQuestionImageEl() {
  let el = document.getElementById('questionImage');
  if (!el) {
    el = document.createElement('img');
    el.id = 'questionImage';
    el.alt = '';
    el.loading = 'lazy';
    // Explicit width/height (not just CSS max-width/max-height) are required —
    // many Commons SVGs carry no intrinsic size, and Safari/iOS renders such an
    // <img> at 0x0 when it only has CSS-based sizing to lay out from.
    el.width = 220;
    el.height = 140;
    el.style.cssText = 'display:none;width:220px;height:140px;max-width:100%;margin:0 auto 12px;object-fit:contain;';
    const questionText = document.getElementById('questionText');
    questionText.parentNode.insertBefore(el, questionText);
  }
  return el;
}

function loadQuestion() {
  answered = false;
  clearQuestionTimer();
  const q = activeQuestions[currentQ];
  document.getElementById('progressLabel').textContent = qt('question_progress')(currentQ + 1, activeQuestions.length);
  document.getElementById('questionText').textContent = q.q;
  document.getElementById('questionText').setAttribute('dir', 'rtl');
  const imgEl = getQuestionImageEl();
  if (q.img) {
    imgEl.src = q.img;
    imgEl.style.display = 'block';
  } else {
    imgEl.removeAttribute('src');
    imgEl.style.display = 'none';
  }
  const optionsArea = document.getElementById('optionsArea');
  optionsArea.innerHTML = '';
  q.opts.forEach(function(opt, i) {
    const btn = document.createElement('button');
    btn.textContent = opt;
    btn.style.cssText = 'padding:12px;border:2px solid var(--border);border-radius:8px;background:var(--surface);font-size:15px;cursor:pointer;text-align:right;';
    btn.onclick = function() { selectAnswer(i, btn); };
    optionsArea.appendChild(btn);
  });
  startQuestionTimer();
}

function selectAnswer(i, btn) {
  if (answered) return;
  answered = true;
  if (soloStartPending) { soloStartPending = false; if (typeof gtag === 'function') gtag('event', 'quiz_solo_start', { game_id: QUIZ_CONFIG.gameId, auto_open: 1 }); }
  clearQuestionTimer();
  const q = activeQuestions[currentQ];
  const allButtons = document.querySelectorAll('#optionsArea button');
  allButtons.forEach(function(b, idx) {
    b.disabled = true;
    if (idx === q.correct) { b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a'; }
    else if (idx === i) { b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626'; }
  });
  if (i === q.correct) score++;
  // Prefetch the next question's image (if any) during this 900ms feedback pause,
  // so by the time loadQuestion() actually sets it as the visible <img>'s src, it's
  // already sitting in the browser's HTTP cache — logo-quiz's per-question images
  // were measurably taking 400-900ms to pop in otherwise (each one a fresh,
  // uncached request), which is the flavor of "بطء" this project's other games
  // (no images) don't have. A bare `new Image()` with no DOM insertion is enough
  // to trigger the fetch without it ever becoming visible.
  const nextQ = activeQuestions[currentQ + 1];
  if (nextQ && nextQ.img) { const pre = new Image(); pre.src = nextQ.img; }
  setTimeout(function() {
    currentQ++;
    if (currentQ < activeQuestions.length) loadQuestion();
    else showResult();
  }, 900);
}

function showResult() {
  document.dispatchEvent(new Event("adw:engaged"));
  document.getElementById('quizArea').style.display = 'none';
  document.getElementById('challengeActiveLink').style.display = 'none';
  document.getElementById('resultArea').style.display = 'block';
  const pct = Math.round((score / activeQuestions.length) * 100);
  const rmList = qResultMessages();
  const rm = rmList.find(function(r) { return pct >= r.min; }) || rmList[rmList.length - 1];
  document.getElementById('resultEmoji').textContent = rm.emoji;
  document.getElementById('resultScore').textContent = qt('score_label')(score, activeQuestions.length, pct);
  document.getElementById('resultMessage').textContent = rm.msg;
  loadShareCard(function() { if (cardOk()) AdawatiShareCard.prepare(qCard()); });

  if (typeof gtag === 'function') gtag('event', 'quiz_completed', { game_id: QUIZ_CONFIG.gameId, score_pct: pct });

  if (challengeMode && challengeId) {
    if (!challengeSubmitted) {
      challengeSubmitted = true;
      submitChallengeScore();
    } else {
      renderLeaderboard();
    }
  } else {
    document.getElementById('challengeShareArea').style.display = 'none';
    document.getElementById('leaderboardArea').style.display = 'none';
    if (soloMode) showSoloExtras();
  }
  showEndCta(pct);
}

// End-of-quiz install card (same look/placement scheme as the calculator CTA in i18n.js).
// Not shown inside the Capacitor app. Click is tracked by i18n.js's global listener
// (install_click, placement=quiz_end); we only fall back to our own gtag if it isn't loaded.
const ENDCTA_T = {
  ar: { h: 'أكمل اللعب في تطبيق Adawati', p: 'اختباراتك وألعابك المفضلة وأكثر من 200 أداة في مكان واحد — مجاني.', get: 'حمّل من', play: 'Google Play', ios: 'App Store' },
  en: { h: 'Keep playing in the Adawati app', p: 'Your favourite quizzes, games and 200+ tools in one place — free.', get: 'Get it on', play: 'Google Play', ios: 'App Store' }
};

ENDCTA_T.fr = { h: "Continuez à jouer dans l'app Adawati", p: 'Vos quiz et jeux préférés et plus de 200 outils au même endroit — gratuit.', get: 'Disponible sur', play: 'Google Play', ios: 'App Store' };
ENDCTA_T.es = { h: 'Sigue jugando en la app de Adawati', p: 'Tus quizzes y juegos favoritos y más de 200 herramientas en un solo lugar — gratis.', get: 'Disponible en', play: 'Google Play', ios: 'App Store' };
ENDCTA_T.de = { h: 'Spiel weiter in der Adawati-App', p: 'Deine Lieblingsquizze, Spiele und über 200 Tools an einem Ort — kostenlos.', get: 'Jetzt bei', play: 'Google Play', ios: 'App Store' };
ENDCTA_T.ru = { h: 'Продолжайте играть в приложении Adawati', p: 'Любимые викторины, игры и более 200 инструментов в одном месте — бесплатно.', get: 'Загрузите в', play: 'Google Play', ios: 'App Store' };
function endCtaIsNative() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}
function showEndCta(pct) {
  if (endCtaIsNative()) return;
  const area = document.getElementById('resultArea');
  if (!area) return;
  let card = document.getElementById('quizEndCta');
  const first = !card;
  if (first) {
    const t = ENDCTA_T[quizLang] || ENDCTA_T.ar;
    const badge = 'display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border-radius:12px;background:#111;border:1px solid #555;color:#fff;text-decoration:none;font:600 14px/1.3 system-ui,sans-serif;margin:4px 6px;';
    const lbl = function(icon, name) {
      return '<span style="font-size:22px">' + icon + '</span><span style="text-align:start"><small style="display:block;font-weight:400;font-size:11px;opacity:.8">' + t.get + '</small>' + name + '</span>';
    };
    card = document.createElement('div');
    card.id = 'quizEndCta';
    card.setAttribute('data-hide-native', '');
    card.style.cssText = 'margin:22px auto 4px;max-width:560px;padding:16px;border:1px solid var(--border,#ddd);border-radius:14px;text-align:center;background:var(--surface-2,#f3f4f6);color:var(--text,#111);';
    card.innerHTML =
      '<div style="font-weight:800;font-size:16px;line-height:1.6;">' + t.h + '</div>' +
      '<div style="font-size:13px;color:var(--text-muted,#6b7280);line-height:1.7;margin:2px 0 8px;">' + t.p + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;" dir="ltr">' +
      '<a data-store="play" data-placement="quiz_end" target="_blank" rel="noopener" href="https://play.google.com/store/apps/details?id=space.adawati.app&referrer=utm_source%3Dquiz%26utm_medium%3Dresult%26utm_campaign%3Dendcard" style="' + badge + '">' + lbl('▶', t.play) + '</a>' +
      '<a data-store="apple" data-placement="quiz_end" target="_blank" rel="noopener" href="https://apps.apple.com/app/id6824287485" style="' + badge + '">' + lbl('🍎', t.ios) + '</a>' +
      '</div>';
    card.addEventListener('click', function(e) {
      const a = e.target && e.target.closest ? e.target.closest('a[data-store]') : null;
      if (!a || window.adwInstall) return;
      try { if (typeof gtag === 'function') gtag('event', 'install_click', { store: a.getAttribute('data-store'), placement: 'quiz_end', source: 'quiz_end', game_id: QUIZ_CONFIG.gameId }); } catch (err) {}
    });
  }
  area.appendChild(card);
  card.style.display = '';
  try {
    if (typeof gtag === 'function') gtag('event', 'install_view', { store: 'play', placement: 'quiz_end', source: 'quiz_end', game_id: QUIZ_CONFIG.gameId, score_pct: pct, transport_type: 'beacon' });
  } catch (err) {}
}

let soloMode = false;
const SOLO_T = {
  ar: { title: '🎮 العب الآن', sub: 'بدون تسجيل — ابدأ مباشرة', btn: 'ابدأ الاختبار ▶', or: 'أو تحدَّ أصحابك على الأسئلة نفسها 👇', next: 'اختبار آخر ▶', again: '🔄 العب مرة ثانية', chal: '🏆 تحدَّ أصحابك', more: '🎯 اختبارات أخرى', app: '📲 حمّل تطبيق Adawati مجاناً', play: 'Google Play', ios: 'App Store' },
  en: { title: '🎮 Play now', sub: 'No sign-up — start right away', btn: 'Start the quiz ▶', or: 'Or challenge your friends on the same questions 👇', next: 'Next quiz ▶', again: '🔄 Play again', chal: '🏆 Challenge friends', more: '🎯 More quizzes', app: '📲 Get the Adawati app free', play: 'Google Play', ios: 'App Store' }
};
SOLO_T.fr = { title: '🎮 Jouer maintenant', sub: 'Sans inscription — commencez tout de suite', btn: 'Lancer le quiz ▶', or: 'Ou défiez vos amis sur les mêmes questions 👇', next: 'Quiz suivant ▶', again: '🔄 Rejouer', chal: '🏆 Défier des amis', more: '🎯 Plus de quiz', app: "📲 Téléchargez l'app Adawati gratuitement", play: 'Google Play', ios: 'App Store' };
SOLO_T.es = { title: '🎮 Jugar ahora', sub: 'Sin registro — empieza al instante', btn: 'Empezar el quiz ▶', or: 'O reta a tus amigos con las mismas preguntas 👇', next: 'Siguiente quiz ▶', again: '🔄 Jugar de nuevo', chal: '🏆 Retar a amigos', more: '🎯 Más quizzes', app: '📲 Descarga gratis la app de Adawati', play: 'Google Play', ios: 'App Store' };
SOLO_T.de = { title: '🎮 Jetzt spielen', sub: 'Ohne Anmeldung — sofort loslegen', btn: 'Quiz starten ▶', or: 'Oder fordere deine Freunde mit denselben Fragen heraus 👇', next: 'Nächstes Quiz ▶', again: '🔄 Nochmal spielen', chal: '🏆 Freunde herausfordern', more: '🎯 Weitere Quizze', app: '📲 Adawati-App kostenlos holen', play: 'Google Play', ios: 'App Store' };
SOLO_T.ru = { title: '🎮 Играть сейчас', sub: 'Без регистрации — начните прямо сейчас', btn: 'Начать викторину ▶', or: 'Или бросьте друзьям вызов с теми же вопросами 👇', next: 'Следующая викторина ▶', again: '🔄 Сыграть ещё раз', chal: '🏆 Бросить вызов друзьям', more: '🎯 Другие викторины', app: '📲 Скачайте приложение Adawati бесплатно', play: 'Google Play', ios: 'App Store' };
const DAILY_LBL = { ar: '🔥 تحدي اليوم', en: '🔥 Daily challenge', fr: '🔥 Défi du jour', es: '🔥 Reto del día', de: '🔥 Tageschallenge', ru: '🔥 Задача дня' };
function st(k) { return SOLO_T[quizLang][k]; }
const QUIZ_ORDER = ['science-quiz','english-quiz','inventions-quiz','culture-quiz','geography-quiz','jordan-quiz','general-quiz','arabic-language-quiz','animals-quiz','cooking-quiz','islamic-history-quiz','math-quiz','world-football-quiz','world-sports-quiz','songs-quiz','arabic-proverbs-quiz','logo-quiz','makeup-quiz'];
function nextQuizHref() {
  const m = location.pathname.match(/\/games\/([a-z-]+)\//); if (!m) return '/jo/games/';
  const i = QUIZ_ORDER.indexOf(m[1]); return '/jo/games/' + QUIZ_ORDER[(i + 1) % QUIZ_ORDER.length] + '/';
}

function initSoloMode() {
  const area = document.getElementById('challengeStartArea');
  if (!area || document.getElementById('soloBox')) return;
  const box = document.createElement('div');
  box.id = 'soloBox';
  box.style.cssText = 'margin-bottom:12px;padding:14px;background:var(--surface-2);border-radius:10px;text-align:center;';
  box.innerHTML = '<div style="font-weight:800;font-size:17px;">' + st('title') + '</div>' +
    '<div style="font-size:13px;color:var(--text-muted);margin:4px 0 10px;">' + st('sub') + '</div>';
  const diffEl = document.getElementById('difficultySelectArea');
  const lbl = diffEl && diffEl.previousElementSibling;
  if (QUIZ_CONFIG.difficulties && lbl && !lbl.id) box.appendChild(lbl);
  else if (lbl && !lbl.id && !QUIZ_CONFIG.difficulties && !QUIZ_CONFIG.categories) lbl.style.display = 'none';
  ['categorySelectArea', 'difficultySelectArea'].forEach(function(id) {
    const el = document.getElementById(id);
    if (el) { el.style.justifyContent = 'center'; box.appendChild(el); }
  });
  const btn = document.createElement('button');
  btn.id = 'soloStartBtn';
  btn.textContent = st('btn');
  btn.style.cssText = 'width:100%;padding:14px;background:var(--primary);color:#fff;border:none;border-radius:10px;font-size:17px;font-weight:800;cursor:pointer;';
  btn.onclick = function() { startSolo(); };
  box.appendChild(btn);
  area.parentNode.insertBefore(box, area);
  const sep = document.createElement('div');
  sep.id = 'soloSep';
  sep.style.cssText = 'font-size:13px;color:var(--text-muted);text-align:center;margin:0 0 8px;';
  sep.textContent = st('or');
  area.parentNode.insertBefore(sep, area);
}

let soloStartPending = false;
const AUTO_OPEN_QUIZZES = ['science-quiz', 'english-quiz', 'animals-quiz', 'culture-quiz', 'arabic-proverbs-quiz'];
function pinQuestionFromUrl() {
  const m = /[?&]q=([0-9]+)/.exec(location.search); if (!m) return;
  const src = QUESTIONS[parseInt(m[1], 10) - 1]; if (!src) return;
  const order = shuffle(src.opts.map(function(_, i) { return i; }));
  const item = { q: src.q, opts: order.map(function(i) { return src.opts[i]; }), correct: order.indexOf(src.correct) };
  if (src.img) item.img = src.img;
  activeQuestions = [item].concat(activeQuestions.filter(function(a) { return a.q !== src.q; })).slice(0, activeQuestions.length);
}

function startSolo(auto) {
  soloMode = true; challengeMode = false; challengeId = null;
  pickQuestions();
  if (auto === true) pinQuestionFromUrl();
  ['soloBox', 'soloSep', 'challengeStartArea', 'resultArea'].forEach(function(id) {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  currentQ = 0; score = 0; quizStartTime = Date.now();
  document.getElementById('quizArea').style.display = 'block';
  loadQuestion();
  if (auto === true) {
    soloStartPending = true;
    if (typeof gtag === 'function') gtag('event', 'quiz_q1_view', { game_id: QUIZ_CONFIG.gameId, transport_type: 'beacon' });
  } else if (typeof gtag === 'function') gtag('event', 'quiz_solo_start', { game_id: QUIZ_CONFIG.gameId });
}

function showSoloExtras() {
  let ex = document.getElementById('soloExtras');
  if (!ex) {
    ex = document.createElement('div');
    ex.id = 'soloExtras';
    ex.style.cssText = 'margin-top:18px;display:flex;flex-direction:column;gap:10px;align-items:center;';
    const row = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;';
    const b = 'padding:10px 18px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer;';
    ex.innerHTML =
      '<div style="' + row + '"><a id="soloNextBtn" href="' + nextQuizHref() + '" style="' + b + 'background:var(--primary);color:#fff;">' + st('next') + '</a><button id="soloAgainBtn" style="' + b + 'background:var(--surface-2);color:var(--text);border:1px solid var(--border);">' + st('again') + '</button>' +
      '<button id="soloChalBtn" style="' + b + 'background:var(--surface-2);color:var(--text);border:1px solid var(--border);">' + st('chal') + '</button>' +
      '<a href="' + (qCountryCode() ? '/' + qCountryCode() + '/' : '/jo/games/') + '" style="' + b + 'background:var(--surface-2);color:var(--text);border:1px solid var(--border);">' + st('more') + '</a><a href="/jo/games/daily-challenge/" style="' + b + 'background:var(--surface-2);color:var(--text);border:1px solid var(--border);">' + DAILY_LBL[quizLang] + '</a></div>';
    document.getElementById('resultArea').appendChild(ex);
    document.getElementById('soloAgainBtn').onclick = restart;
    document.getElementById('soloChalBtn').onclick = function() {
      soloMode = false;
      document.getElementById('resultArea').style.display = 'none';
      ['soloBox', 'soloSep', 'challengeStartArea'].forEach(function(id) { const el = document.getElementById(id); if (el) el.style.display = ''; });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }
  ex.style.display = 'flex';
}

function restart() {
  if (soloMode) { startSolo(); return; }
  location.href = location.origin + location.pathname;
}

// Game pages don't load i18n.js (see the translation-system note above), so they
// never got initPWA()'s service-worker registration / manifest link either — meaning
// a visitor whose *first ever* site visit is a shared challenge link (a common entry
// point for this feature) got no offline support or install prompt. The service worker
// itself still applies site-wide once any page registers it (default root scope), but
// nothing did that for a game-page-first visit. Register it here too so it doesn't
// depend on the visitor having loaded some other page first.
// Game pages don't load i18n.js, so they never picked up the site-wide dark-mode
// preference either — a visitor who turned dark mode on elsewhere on the site got
// forced back to light mode on every game page. No toggle button here (that's a
// bigger UX addition left for later), just honoring whatever they already chose.
try { if (localStorage.getItem('dark') === '1') document.documentElement.classList.add('dark'); } catch (e) {}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'}).catch(function(){});
  if (!document.querySelector('link[rel="manifest"]')) {
    const l = document.createElement('link');
    l.rel = 'manifest'; l.href = '/manifest.json';
    document.head.appendChild(l);
  }
}

// Same mobile bottom nav as the rest of the site (i18n.js's initBottomNav()) —
// duplicated here for the same reason as the SW/dark-mode snippets above: game
// pages don't load i18n.js. Style classes (.bottom-nav etc.) already exist in
// the shared style.css, loaded by every game page.
(function initGameBottomNav() {
  if (document.getElementById('bottomNav')) return;
  const home = qGetHomeHref();
  const nav = document.createElement('nav');
  nav.id = 'bottomNav';
  nav.className = 'bottom-nav';
  nav.innerHTML =
    '<div class="bottom-nav-inner">' +
      '<a class="bottom-nav-item" href="' + home + '"><span class="bn-icon">🏠</span>' + qt('bn_home') + '</a>' +
      '<a class="bottom-nav-item" href="' + home + '#toolsGrid"><span class="bn-icon">🧰</span>' + qt('bn_tools') + '</a>' +
      '<a class="bottom-nav-item" href="' + home + '#favSection"><span class="bn-icon">⭐</span>' + qt('bn_favs') + '</a>' +
    '</div>';
  document.body.appendChild(nav);
  document.body.classList.add('has-bottom-nav');
})();

applyQuizTranslations();
const urlChallengeId = getChallengeIdFromUrl();
document.getElementById('quizArea').style.display = 'none';
if (urlChallengeId) {
  document.getElementById('challengeStartArea').style.display = 'none';
  document.getElementById('challengeJoinArea').style.display = 'block';
  showChallengeJoinIntro(urlChallengeId);
} else {
  initCategorySelector();
  initDifficultySelector();
  initSoloMode();
  if (AUTO_OPEN_QUIZZES.indexOf(QUIZ_CONFIG.gameId) !== -1 && document.getElementById('soloBox')) startSolo(true);
  renderChallengeHistory();
  startChallengeHistorySync();
}

if ((siteCfg().chat || {}).enabled !== false) (function() { var s = document.createElement("script"); s.src = "/jo/games/challenge-chat.js?v=10"; s.defer = true; document.body.appendChild(s); })();
