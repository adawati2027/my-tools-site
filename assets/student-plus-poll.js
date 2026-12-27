(function () {
  var root = document.getElementById('student-plus-poll');
  if (!root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  var KEY = 'sp_poll_v1';
  var page = location.pathname;

  function track(name, params) {
    params = params || {};
    params.page = page;
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
      else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(['event', name, params]); }
    } catch (e) {}
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var Q1 = [
    ['plan', 'خطة فصل محفوظة (موادي وساعاتي)'],
    ['remind', 'تذكيرات بالامتحانات والمواعيد'],
    ['pdf', 'تصدير خطتي إلى ملف PDF'],
    ['history', 'سجل علاماتي ومعدلي عبر الفصول'],
    ['none', 'لا أحتاج شيئًا من هذه']
  ];
  var Q2 = [['no', 'لا'], ['maybe', 'ربما'], ['yes', 'نعم']];
  var Q3 = [
    ['p_lt3', 'أقل من 3 دنانير'],
    ['p_3_5', 'من 3 إلى 5 دنانير'],
    ['p_6_9', 'من 6 إلى 9 دنانير'],
    ['p_10p', '10 دنانير فأكثر']
  ];

  var css = '' +
    '.spp{margin-top:16px;background:var(--surface,#fff);color:var(--text,#0f172a);border:1px dashed var(--border-focus,#93c5fd);border-radius:14px;padding:16px;font-family:inherit;max-width:100%;box-sizing:border-box}' +
    '.spp *{box-sizing:border-box}' +
    '.spp-badge{display:inline-block;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--amber-bg,#fffbeb);color:var(--amber,#d97706);border:1px solid var(--amber,#d97706)}' +
    'html.dark .spp-badge{background:rgba(217,119,6,.15);color:#f59e0b;border-color:#b45309}' +
    '.spp h2{font-size:17px;font-weight:700;margin:10px 0 6px;line-height:1.5}' +
    '.spp p{font-size:14px;line-height:1.9;color:var(--text-muted,#5c6b83);margin:0 0 10px}' +
    '.spp fieldset{border:0;margin:14px 0 0;padding:0;min-width:0}' +
    '.spp legend{font-size:15px;font-weight:700;padding:0;margin-bottom:8px;line-height:1.6}' +
    '.spp-opts{display:flex;flex-wrap:wrap;gap:8px}' +
    '.spp-opt{position:relative;display:flex;align-items:center;min-height:44px;flex:1 1 140px;max-width:100%}' +
    '.spp-opt input{position:absolute;opacity:0;top:0;left:0;width:100%;height:100%;margin:0;cursor:pointer}' +
    '.spp-opt span{display:flex;align-items:center;width:100%;min-height:44px;padding:8px 12px;border:1px solid var(--border,#e2e8f0);border-radius:10px;background:var(--surface-2,#f8faff);color:var(--text,#0f172a);font-size:14px;font-weight:600;line-height:1.5}' +
    '.spp-opt input:checked+span{border-color:var(--primary,#2563eb);background:var(--primary-light,#eff6ff);box-shadow:0 0 0 1px var(--primary,#2563eb)}' +
    '.spp-opt input:focus-visible+span{outline:2px solid var(--primary,#2563eb);outline-offset:2px}' +
    '.spp-btn{min-height:44px;padding:10px 16px;border:1px solid var(--primary,#2563eb);border-radius:12px;background:var(--primary,#2563eb);color:#fff;font:inherit;font-weight:700;font-size:14px;cursor:pointer;max-width:100%}' +
    '.spp-btn[disabled]{opacity:.6;cursor:default}' +
    '.spp .spp-note{font-size:12.5px;color:var(--text-light,#94a3b8);margin:10px 0 0}' +
    '.spp-thanks{margin-top:14px;padding:12px;border-radius:10px;background:var(--green-bg,#f0fdf4);color:var(--text,#0f172a);border:1px solid var(--green,#16a34a);font-size:14px;line-height:1.9}' +
    'html.dark .spp-thanks{background:rgba(22,163,74,.12)}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var answers = { q1: [], q2: null, q3: null };
  var wrap = document.createElement('section');
  wrap.className = 'spp';
  wrap.setAttribute('aria-labelledby', 'spp-title');
  root.appendChild(wrap);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function group(name, legendText, opts, type, onChange) {
    var fs = el('fieldset');
    fs.appendChild(el('legend', null, legendText));
    var box = el('div', 'spp-opts');
    opts.forEach(function (o) {
      var lab = el('label', 'spp-opt');
      var inp = document.createElement('input');
      inp.type = type;
      inp.name = 'spp_' + name;
      inp.value = o[0];
      inp.addEventListener('change', function () { onChange(o[0], inp.checked); });
      lab.appendChild(inp);
      lab.appendChild(el('span', null, o[1]));
      box.appendChild(lab);
    });
    fs.appendChild(box);
    return fs;
  }

  function answer(q, option) { track('sp_answer', { question: q, option: option }); }

  function clearEnd() {
    var old = wrap.querySelector('.spp-end');
    if (old) wrap.removeChild(old);
  }

  function finish() {
    clearEnd();
    store(KEY, '1');
    var end = el('div', 'spp-end');
    var done = el('div', 'spp-thanks');
    done.setAttribute('role', 'status');
    done.appendChild(el('b', null, 'شكرًا لك! '));
    done.appendChild(document.createTextNode('وصلتنا إجابتك دون أي بيانات شخصية. لم نبدأ العمل على هذه الخدمة بعد، وقرارنا يعتمد على نتيجة هذا الاستطلاع.'));
    end.appendChild(done);

    if (answers.q2 !== 'no') {
      var wl = el('p', null, 'إذا أردت أن نحسبك ضمن المهتمين فاضغط الزر. لا نجمع بريدك ولا اسمك، فهو يزيد عدّاد المهتمين فقط. وإذا أُطلقت الخدمة فسنعلن عنها في هذه الصفحة وعلى تطبيق «أدواتي».');
      wl.style.marginTop = '12px';
      var btn = el('button', 'spp-btn', 'أنا مهتم');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        track('sp_waitlist', { q2: answers.q2 || '', q3: answers.q3 || '' });
        btn.disabled = true;
        btn.textContent = 'تم احتسابك، شكرًا';
      });
      end.appendChild(wl);
      end.appendChild(btn);
    }
    wrap.appendChild(end);
  }

  function build() {
    wrap.textContent = '';
    wrap.appendChild(el('span', 'spp-badge', 'نسخة تجريبية — لا يوجد دفع'));
    var h = el('h2', null, 'استطلاع سريع: ماذا يحتاج الطالب أكثر؟');
    h.id = 'spp-title';
    wrap.appendChild(h);
    wrap.appendChild(el('p', null, 'نفكر في إضافة خدمة اختيارية للطلاب اسمها «Student Plus». هذه الخدمة غير موجودة حاليًا، وأدوات هذه الصفحة ستبقى مجانية. هدف الاستطلاع أن نعرف رأيك قبل أن نبني أي شيء. ثلاثة أسئلة فقط، ولا نطلب بريدًا ولا اسمًا.'));

    wrap.appendChild(group('q1', '1) ما الذي تتمنى أن نوفره لك؟ (يمكن اختيار أكثر من إجابة)', Q1, 'checkbox', function (id, on) {
      var i = answers.q1.indexOf(id);
      if (on && i < 0) { answers.q1.push(id); answer('q1', id); }
      if (!on && i >= 0) answers.q1.splice(i, 1);
    }));

    var q3slot = el('div');
    wrap.appendChild(group('q2', '2) هل كنت ستدفع مقابل ذلك؟', Q2, 'radio', function (id) {
      answers.q2 = id;
      answers.q3 = null;
      answer('q2', id);
      q3slot.textContent = '';
      clearEnd();
      if (id === 'no') { finish(); return; }
      q3slot.appendChild(group('q3', '3) كم ستدفع للفصل الدراسي الواحد (نحو 4 أشهر)؟ هذا سؤال استطلاع وليس سعرًا فعليًا.', Q3, 'radio', function (pid) {
        var first = !answers.q3;
        answers.q3 = pid;
        answer('q3', pid);
        if (first) finish();
      }));
    }));
    wrap.appendChild(q3slot);
    wrap.appendChild(el('p', 'spp-note', 'لا يتم أي دفع ولا حفظ لبيانات شخصية. تُسجَّل الإجابات إحصائيًا دون ربطها بك.'));
  }

  function showAlreadyDone() {
    wrap.appendChild(el('span', 'spp-badge', 'نسخة تجريبية — لا يوجد دفع'));
    var h = el('h2', null, 'شكرًا لمشاركتك في الاستطلاع');
    h.id = 'spp-title';
    wrap.appendChild(h);
    wrap.appendChild(el('p', null, 'وصلتنا إجابتك سابقًا. خدمة «Student Plus» غير موجودة حاليًا، وسنعلن هنا إذا قررنا بناءها.'));
  }

  var viewed = false;
  function view() {
    if (viewed) return;
    viewed = true;
    track('sp_view', { done: load(KEY) ? 1 : 0 });
  }

  if (load(KEY)) showAlreadyDone(); else build();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { view(); io.disconnect(); } });
    }, { threshold: 0.4 });
    io.observe(wrap);
  } else view();
})();
