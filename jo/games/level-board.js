(function(){
'use strict';
var cfg = window.LEVEL_BOARD, db = null, col = null, boardEl, listEl, nameIn, msgEl, winRowEl;
if (!cfg) return;
function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
function pid(){
  var k = 'adawati_' + cfg.game + '_pid', p = ls(k);
  if (!p || !/^[a-z0-9]{16,40}$/.test(p)){
    p = ''; var a = new Uint8Array(24);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) p += (a[i] % 36).toString(36);
    ls(k, p);
  }
  return p;
}
function init(){
  if (db) return true;
  if (!window.firebase) return false;
  try {
    if (!firebase.apps.length) firebase.initializeApp({
      apiKey: "AIzaSyAO8ZKfiaKlqTIw8xUfEp5xHFy0ilBztKQ",
      authDomain: "adawati-challenges.firebaseapp.com",
      projectId: "adawati-challenges",
      storageBucket: "adawati-challenges.firebasestorage.app",
      messagingSenderId: "360902823980",
      appId: "1:360902823980:web:bd85f87de77dcfc315c189"
    });
    db = firebase.firestore(); col = db.collection(cfg.col);
  } catch (e) { return false; }
  return true;
}
var NK = 'adawati_' + cfg.game + '_name';
function name(){ return (ls(NK) || '').slice(0, 20); }
function cleanName(s){ return String(s || '').replace(/[<>\n\r]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20); }
function completed(){ return Math.max(0, (parseInt(ls(cfg.levelKey), 10) || 1) - 1); }
function submit(){
  var n = name(), lv = completed();
  if (!n || lv < 1 || !init()) return Promise.resolve(false);
  var sent = parseInt(ls('adawati_' + cfg.game + '_sent'), 10) || 0, sentName = ls('adawati_' + cfg.game + '_sentname');
  if (lv <= sent && sentName === n) return Promise.resolve(true);
  return col.doc(pid()).set({ name: n, level: lv, updatedAt: firebase.firestore.FieldValue.serverTimestamp() })
    .then(function(){ ls('adawati_' + cfg.game + '_sent', String(lv)); ls('adawati_' + cfg.game + '_sentname', n); return true; })
    .catch(function(){ return false; });
}
function saveName(s){
  var n = cleanName(s);
  if (n.length < 2) return false;
  ls(NK, n); submit(); return true;
}
function render(list, mine){
  listEl.textContent = '';
  if (!list.length){ var e0 = document.createElement('li'); e0.textContent = 'لا أحد بعد. كن الأول!'; e0.style.listStyle = 'none'; listEl.appendChild(e0); return; }
  list.forEach(function(d, i){
    var li = document.createElement('li'); li.className = 'lb-row' + (d.id === mine ? ' me' : '');
    var r = document.createElement('span'); r.className = 'lb-rank'; r.textContent = i < 3 ? ['🥇','🥈','🥉'][i] : String(i + 1);
    var nm = document.createElement('span'); nm.className = 'lb-nm'; nm.textContent = d.name;
    var lv = document.createElement('span'); lv.className = 'lb-lv'; lv.textContent = 'م ' + d.level;
    li.appendChild(r); li.appendChild(nm); li.appendChild(lv); listEl.appendChild(li);
  });
}
function load(){
  if (!init()){ listEl.textContent = 'تعذر تحميل الترتيب الآن.'; return; }
  listEl.textContent = 'جارٍ التحميل...';
  var stale = setTimeout(function(){ if (listEl.textContent === 'جارٍ التحميل...') listEl.textContent = 'تعذر تحميل الترتيب الآن.'; }, 8000);
  col.orderBy('level', 'desc').limit(20).get().then(function(snap){
    var arr = []; snap.forEach(function(doc){ var d = doc.data(); arr.push({ id: doc.id, name: String(d.name || ''), level: d.level }); });
    clearTimeout(stale); render(arr, pid());
  }).catch(function(){ clearTimeout(stale); listEl.textContent = 'تعذر تحميل الترتيب الآن.'; });
}
function open(){
  nameIn.value = name(); msgEl.textContent = '';
  boardEl.hidden = false;
  submit().then(load);
  load();
}
function mk(tag, attrs, text){
  var e = document.createElement(tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (text) e.textContent = text;
  return e;
}
function build(){
  var st = document.createElement('style');
  st.textContent = '.lb-btn{padding:10px 16px;border:none;border-radius:14px;background:#fff;color:#233057;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 3px 0 #cfd8ee,0 6px 12px rgba(40,60,120,.14);touch-action:manipulation;}'
    + '.lb-btn.primary{background:linear-gradient(#34d27b,#12b45d);color:#fff;box-shadow:0 3px 0 #0b8a44;}'
    + '.lb-name{width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid #ccd;border-radius:10px;font-family:inherit;font-size:15px;margin:0 0 8px;text-align:center;background:#fff;color:#233057;}'
    + '.lb-modal{position:fixed;inset:0;z-index:10000;background:rgba(10,12,30,.6);display:flex;align-items:center;justify-content:center;padding:16px;}.lb-modal[hidden]{display:none;}'
    + '.lb-card{background:#fff;color:#233057;border-radius:18px;padding:16px;width:100%;max-width:340px;box-sizing:border-box;text-align:center;}.lb-card h2{margin:0 0 10px;font-size:18px;}'
    + '#lbList{list-style:none;margin:8px 0;padding:0;max-height:46vh;overflow:auto;text-align:right;font-size:14px;}'
    + '.lb-row{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;}.lb-row:nth-child(odd){background:#f2f3fb;}.lb-row.me{outline:2px solid #4a5bd6;}'
    + '.lb-rank{width:28px;text-align:center;font-weight:800;}.lb-nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.lb-lv{font-weight:800;color:#4a5bd6;}'
    + '.lb-small{font-size:13px;margin:6px 0;min-height:1em;}';
  document.head.appendChild(st);

  boardEl = mk('div', { 'class': 'lb-modal', id: 'lbModal' }); boardEl.hidden = true;
  var card = mk('div', { 'class': 'lb-card' });
  card.appendChild(mk('h2', {}, '🏆 أفضل ٢٠ لاعباً'));
  nameIn = mk('input', { 'class': 'lb-name', maxlength: '20', placeholder: 'اسمك', autocomplete: 'nickname' });
  var save = mk('button', { 'class': 'lb-btn primary', type: 'button' }, 'حفظ الاسم');
  msgEl = mk('p', { 'class': 'lb-small' });
  listEl = mk('ol', { id: 'lbList' });
  var close = mk('button', { 'class': 'lb-btn', type: 'button' }, 'إغلاق');
  [nameIn, save, msgEl, listEl, close].forEach(function(x){ card.appendChild(x); });
  boardEl.appendChild(card); document.body.appendChild(boardEl);
  close.addEventListener('click', function(){ boardEl.hidden = true; });
  boardEl.addEventListener('click', function(e){ if (e.target === boardEl) boardEl.hidden = true; });
  save.addEventListener('click', function(){
    if (saveName(nameIn.value)){ msgEl.textContent = 'تم حفظ اسمك.'; setTimeout(load, 900); }
    else msgEl.textContent = 'اكتب اسماً من حرفين على الأقل.';
  });

  var bar = document.getElementById(cfg.barId);
  if (bar){ var b = mk('button', { 'class': cfg.btnClass, type: 'button' }, '🏆 الترتيب'); b.addEventListener('click', open); bar.appendChild(b); }

  var oc = document.getElementById(cfg.cardId);
  if (oc){
    winRowEl = mk('div', {}); winRowEl.hidden = true; winRowEl.style.marginTop = '10px';
    var wi = mk('input', { 'class': 'lb-name', maxlength: '20', placeholder: 'اكتب اسمك للترتيب', autocomplete: 'nickname' });
    var ws = mk('button', { 'class': 'lb-btn primary', type: 'button' }, 'سجّل اسمي');
    var wm = mk('p', { 'class': 'lb-small' });
    var wb = mk('button', { 'class': 'lb-btn', type: 'button' }, '🏆 الترتيب');
    winRowEl.appendChild(wi); winRowEl.appendChild(ws);
    oc.appendChild(winRowEl); oc.appendChild(wm); oc.appendChild(wb);
    wb.style.marginTop = '8px'; wb.addEventListener('click', open);
    ws.addEventListener('click', function(){
      if (saveName(wi.value)){ winRowEl.hidden = true; wm.textContent = 'سُجّل اسمك في الترتيب.'; }
      else wm.textContent = 'اكتب اسماً من حرفين على الأقل.';
    });
    winRowEl._input = wi; winRowEl._msg = wm;
  }
}
window.LevelBoard = {
  onLose: function(){ if (winRowEl){ winRowEl.hidden = true; winRowEl._msg.textContent = ''; } },
  onWin: function(){
    if (!winRowEl) return;
    winRowEl._msg.textContent = '';
    winRowEl.hidden = !!name();
    if (!winRowEl.hidden) winRowEl._input.value = '';
    submit();
  }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
