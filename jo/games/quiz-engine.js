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
  try { return localStorage.getItem('lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
})();

const quizStored = (function() { try { return localStorage.getItem('lang') || ''; } catch (e) { return ''; } })();
const QUIZ_NOTE = { fr: '(questions en arabe)', es: '(preguntas en árabe)', de: '(Fragen auf Arabisch)', ru: '(вопросы на арабском)' };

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
function qt(key) { return QT[quizLang][key]; }

function qGetHomeHref() {
  try {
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
  if (quizLang === 'en') {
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
    backLink.textContent = quizLang === 'en' ? '← Back to Home' : '← العودة للرئيسية';
  }
  var arNote = document.getElementById('quizArabicNote');
  if (arNote) arNote.textContent = quizLang === 'en' ? qt('arabic_note') : (QUIZ_NOTE[quizStored] || '');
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
    var label = (quizLang === 'en' && c.labelEn) ? c.labelEn : c.label;
    return '<button type="button" class="cat-select-btn" data-cat="' + c.key + '" style="padding:8px 14px;border-radius:8px;border:2px solid var(--border);background:' + (c.key === selectedCategory ? 'var(--primary)' : 'var(--surface)') + ';color:' + (c.key === selectedCategory ? '#fff' : 'var(--text)') + ';font-size:13px;font-weight:700;cursor:pointer;">' + escapeHtml(label) + '</button>';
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
    var label = (quizLang === 'en' && d.labelEn) ? d.labelEn : d.label;
    return '<button type="button" class="diff-select-btn" data-diff="' + d.key + '" style="padding:8px 14px;border-radius:8px;border:2px solid var(--border);background:' + (d.key === selectedDifficulty ? 'var(--primary)' : 'var(--surface)') + ';color:' + (d.key === selectedDifficulty ? '#fff' : 'var(--text)') + ';font-size:13px;font-weight:700;cursor:pointer;">' + escapeHtml(label) + '</button>';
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
        const shown = names.slice(0, 3).map(escapeHtml).join(quizLang === 'en' ? ', ' : '، ');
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
  var en = quizLang === 'en';
  var o = '<div style="font-weight:700;margin-bottom:8px;">' + (en ? '📜 My previous results' : '📜 نتائجي السابقة') + '</div><table style="width:100%;border-collapse:collapse;font-size:13px;"><tbody>';
  list.slice(0, 10).forEach(function(x) {
    o += '<tr class="chalHistRow" data-cid="' + escapeHtml(String(x.id)) + '" style="border-top:1px solid var(--border);cursor:pointer;"><td style="padding:6px;">' + escapeHtml(String(x.d)) + '</td><td style="padding:6px;">' + escapeHtml(String(x.t)) + '</td><td style="padding:6px;white-space:nowrap;">' + escapeHtml(x.s + '/' + x.n) + ' ▾</td></tr><tr class="chalHistLb" data-lb="' + escapeHtml(String(x.id)) + '" style="display:none;"><td colspan="3" style="padding:4px 6px 10px;"></td></tr>';
  });
  box.onclick = function(ev) { var r = ev.target.closest && ev.target.closest('.chalHistRow'); if (r) toggleHistLeaderboard(r.getAttribute('data-cid')); };
  box.innerHTML = o + '</tbody></table><div style="font-size:12px;color:var(--text-muted);margin-top:6px;">' + (en ? 'Scores only, no chat. Saved on this device and synced with your account if you are signed in.' : 'النتائج فقط من دون الدردشة. تُحفظ على جهازك وتتزامن مع حسابك إن سجّلت دخولك.') + '</div>';
  box.style.display = 'block';
}

function toggleHistLeaderboard(id) {
  var en = quizLang === 'en';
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
  return (quizLang === 'en' && QUIZ_CONFIG.shareTitleEn) ? QUIZ_CONFIG.shareTitleEn : QUIZ_CONFIG.shareTitle;
}
function qChallengeText() {
  return (quizLang === 'en' && QUIZ_CONFIG.challengeTextEn) ? QUIZ_CONFIG.challengeTextEn : QUIZ_CONFIG.challengeText;
}
function qResultText(score, total, pct) {
  const fn = (quizLang === 'en' && QUIZ_CONFIG.resultTextEn) ? QUIZ_CONFIG.resultTextEn : QUIZ_CONFIG.resultText;
  return fn(score, total, pct);
}
function qResultMessages() {
  return (quizLang === 'en' && QUIZ_CONFIG.resultMessagesEn) ? QUIZ_CONFIG.resultMessagesEn : QUIZ_CONFIG.resultMessages;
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
  const isRtl = quizLang !== 'en';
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
  fillDirText('⚡ ' + (isRtl ? 'أدواتي' : 'Adawati'), W / 2, 90);

  ctx.font = '700 32px Tahoma, Arial, sans-serif';
  ctx.globalAlpha = 0.92;
  fillDirText(qShareTitle(), W / 2, 150);
  ctx.globalAlpha = 1;

  ctx.font = '800 50px Tahoma, Arial, sans-serif';
  let y = wrapCentered(caption, W / 2, 250, W - 140, 62);
  y += 90;

  const pct = Math.round((score / activeQuestions.length) * 100);
  ctx.font = '700 38px Tahoma, Arial, sans-serif';
  fillDirText((isRtl ? 'نتيجتك: ' : 'Your score: ') + score + '/' + activeQuestions.length + ' (' + pct + '%)', W / 2, y);
  y += 80;

  if (board.length) {
    ctx.font = '700 32px Tahoma, Arial, sans-serif';
    fillDirText(isRtl ? '🏆 ترتيب التحدي' : '🏆 Challenge Leaderboard', W / 2, y);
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
  const isAr = quizLang !== 'en';
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;';
  const img = document.createElement('img');
  img.src = dataUrl;
  img.style.cssText = 'max-width:100%;max-height:70vh;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.5);';
  const hint = document.createElement('div');
  hint.textContent = isAr ? '📸 خذ لقطة شاشة للصورة (زر الصوت + زر التشغيل) لحفظها' : '📸 Take a screenshot (volume + power button) to save this image';
  hint.style.cssText = 'color:#fff;margin-top:18px;font-size:15px;text-align:center;max-width:320px;line-height:1.6;';
  const closeBtn = document.createElement('button');
  closeBtn.textContent = isAr ? '✕ إغلاق' : '✕ Close';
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
  const c = { tool: QUIZ_CONFIG.gameId || 'quiz', theme: 'glass', format: 'story', lang: quizLang === 'en' ? 'en' : 'ar',
    title: stripEmoji(qShareTitle()), bigNumber: pct + '%', ring: pct / 100, unit: score + ' / ' + total, subtitle: stripEmoji(rm.msg) };
  if (rawText) c.rawText = rawText;
  return c;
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
  const appLine = (quizLang === 'en' ? '\n📱 Get the Adawati app: ' : '\n📱 حمّل تطبيق Adawati: ') + 'https://play.google.com/store/apps/details?id=space.adawati.app&referrer=' + encodeURIComponent(utm) + '\n🍎 App Store: https://apps.apple.com/app/id6824287485';
  text += appLine;

  if (viaCard) {
    AdawatiShareCard.share(qCard(text + ' ' + url)).then(function(r) { if (r === 'failed') legacyShareResult(text, url); }, function() { legacyShareResult(text, url); });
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
      navigator.share({ files: [file], title: qShareTitle(), text: text + ' ' + url }).catch(function(err) {
        if (err && err.name === 'AbortError') return;
        downloadCanvasImage(blob, dataUrl);
      });
      return;
    }
    downloadCanvasImage(blob, dataUrl);
    return;
  } catch (e) { /* fall through to text-only share below */ }
  shareResultTextOnly(text, url);
}

function shareResultTextOnly(text, url) {
  if (navigator.share) {
    navigator.share({ title: qShareTitle(), text: text, url: url }).catch(function() {});
    return;
  }
  const full = text + ' ' + url;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(full).then(function() { alert(qt('result_copied')); }).catch(function() { alert(full); });
  } else {
    alert(full);
  }
}

function shareOrCopy(inputId, btnId) {
  const url = document.getElementById(inputId).value;
  if (navigator.share) {
    navigator.share({ title: qShareTitle(), text: qChallengeText(), url: url }).catch(function() {});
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
  ar: { h: 'أكمل اللعب في تطبيق Adawati', p: 'اختباراتك وألعابك المفضلة وأكثر من 300 أداة في مكان واحد — مجاني.', get: 'حمّل من', play: 'Google Play', ios: 'App Store' },
  en: { h: 'Keep playing in the Adawati app', p: 'Your favourite quizzes, games and 300+ tools in one place — free.', get: 'Get it on', play: 'Google Play', ios: 'App Store' }
};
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
  btn.onclick = startSolo;
  box.appendChild(btn);
  area.parentNode.insertBefore(box, area);
  const sep = document.createElement('div');
  sep.id = 'soloSep';
  sep.style.cssText = 'font-size:13px;color:var(--text-muted);text-align:center;margin:0 0 8px;';
  sep.textContent = st('or');
  area.parentNode.insertBefore(sep, area);
}

function startSolo() {
  soloMode = true; challengeMode = false; challengeId = null;
  pickQuestions();
  ['soloBox', 'soloSep', 'challengeStartArea', 'resultArea'].forEach(function(id) {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  currentQ = 0; score = 0; quizStartTime = Date.now();
  document.getElementById('quizArea').style.display = 'block';
  loadQuestion();
  if (typeof gtag === 'function') gtag('event', 'quiz_solo_start', { game_id: QUIZ_CONFIG.gameId });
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
      '<a href="' + (window.bcCountry && window.bcCountry() ? '/' + window.bcCountry() + '/' : '/jo/games/') + '" style="' + b + 'background:var(--surface-2);color:var(--text);border:1px solid var(--border);">' + st('more') + '</a></div>';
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
      '<a class="bottom-nav-item" href="' + home + '"><span class="bn-icon">🏠</span>' + (quizLang === 'en' ? 'Home' : 'الرئيسية') + '</a>' +
      '<a class="bottom-nav-item" href="' + home + '#toolsGrid"><span class="bn-icon">🧰</span>' + (quizLang === 'en' ? 'Tools' : 'الأدوات') + '</a>' +
      '<a class="bottom-nav-item" href="' + home + '#favSection"><span class="bn-icon">⭐</span>' + (quizLang === 'en' ? 'Favorites' : 'المفضلة') + '</a>' +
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
  renderChallengeHistory();
  startChallengeHistorySync();
}

if ((siteCfg().chat || {}).enabled !== false) (function() { var s = document.createElement("script"); s.src = "/jo/games/challenge-chat.js?v=10"; s.defer = true; document.body.appendChild(s); })();
