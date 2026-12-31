(function(){
var w=window,d=document,L=location;
var ua=navigator.userAgent||'';
if(w.Capacitor&&w.Capacitor.isNativePlatform&&w.Capacitor.isNativePlatform())return;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
function qp(n){var m=new RegExp('[?&]'+n+'=([^&#]*)').exec(L.search);try{return m?decodeURIComponent(m[1].replace(/\+/g,' ')):''}catch(e){return ''}}
function hp(n){var m=new RegExp('[#&]'+n+'=([^&]*)').exec(L.hash);try{return m?decodeURIComponent(m[1]):''}catch(e){return ''}}
function $(i){return d.getElementById(i)}
function ev(n,p){try{if(w.gtag){p=p||{};p.page_path=L.pathname;p.transport_type='beacon';w.gtag('event',n,p)}}catch(e){}}
function el(t,c,x){var e=d.createElement(t);if(c)e.style.cssText=c;if(x)e.textContent=x;return e}

var SAMPLES={spareL:'hgsghl ugd;l'};
var os=/iPhone|iPad|iPod/.test(ua)?'ios':/Android/.test(ua)?'android':'desktop';
var camp=qp('utm_campaign'),fromReel=qp('utm_medium')==='reel';
var friendText=hp('t').slice(0,160);
var sample=friendText||(SAMPLES[camp]||'');
var mode=friendText?'friend':(fromReel?'reel':'');

if(os!=='desktop'){
var st=d.createElement('style');
st.textContent='[data-app-badge][data-store=apple]{display:'+(os==='android'?'none':'inline-flex')+'!important}[data-app-badge][data-store=play]{display:'+(os==='ios'?'none':'inline-flex')+'!important}';
d.head.appendChild(st);
}
var css=d.createElement('style');
css.textContent='@keyframes rlPulse{0%,100%{box-shadow:0 0 0 0 rgba(37,99,235,.55)}50%{box-shadow:0 0 0 9px rgba(37,99,235,0)}}.rl-pulse{animation:rlPulse 1.1s ease-in-out 3}.rl-card,.rl-strip{font-family:inherit}.rl-chip{display:block;width:100%;text-align:start;padding:9px 12px;margin-top:6px;border:1px solid var(--border,#ddd);border-radius:10px;background:var(--surface-2,#f5f5f7);color:var(--text,#111);font-weight:600;font-size:13px;line-height:1.5;font-family:inherit;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media (prefers-reduced-motion:reduce){.rl-pulse{animation:none}}';
d.head.appendChild(css);

function ready(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(f,0)});else setTimeout(f,0)}

ready(function(){
var inp=$('tIn'),out=$('tOut'),copy=$('bCopy'),tr=$('bTr'),xb=$('xBtn'),xw=$('xWrap');
if(!inp||!out||!copy)return;
var tool=inp.closest('.card')||inp.parentNode;
function fire(){inp.dispatchEvent(new Event('input',{bubbles:true}))}
function setText(v){inp.value=v;fire()}

if(sample){setText(sample)}
if(mode){
var s=el('div','margin:0 0 12px;padding:10px 14px;border-radius:12px;background:linear-gradient(135deg,rgba(37,99,235,.12),rgba(124,58,237,.12));border:1px solid rgba(37,99,235,.35);font-size:14px;font-weight:700;line-height:1.7;color:var(--text,#111)');
s.className='rl-strip';
s.textContent=mode==='friend'?'صديقك شاركك هذا المثال. جرّب نصّك الآن 👇':'هذا هو المثال الذي شاهدته في الريل. الصق نصّك وجرّبه الآن 👇';
tool.insertBefore(s,tool.firstChild);
copy.classList.add('rl-pulse');
ev('reel_landing_view',{mode:mode,campaign:camp.slice(0,40)});
var main=tool.parentNode,cards=[].slice.call(main.children).filter(function(c){return c!==tool&&c.classList&&c.classList.contains('card')});
cards.forEach(function(c){
var h=c.querySelector('h2');if(!h)return;
var dt=d.createElement('details');dt.className=c.className;dt.setAttribute('style',c.getAttribute('style')||'');
var sm=d.createElement('summary');sm.style.cssText='cursor:pointer;font-size:17px;font-weight:700;list-style-position:inside';sm.textContent=h.textContent;
h.remove();while(c.firstChild)dt.appendChild(c.firstChild);dt.insertBefore(sm,dt.firstChild);c.replaceWith(dt);
});
}

var row=copy.parentNode;

if(navigator.clipboard&&navigator.clipboard.readText){
var pb=el('button','','📥 الصق وصحّح');pb.type='button';pb.id='bPasteFix';pb.className=copy.className.replace('main','').trim();pb.className=(pb.className||'tx-btn');
pb.addEventListener('click',function(){
navigator.clipboard.readText().then(function(t){
t=String(t||'').slice(0,2000);
if(!t){$('tStat').textContent='الحافظة فارغة. انسخ النص الخاطئ أولاً.';return}
setText(t);ev('paste_fix')
}).catch(function(){$('tStat').textContent='لم نتمكن من قراءة الحافظة. الصق النص يدوياً داخل المربع.'});
});
row.insertBefore(pb,copy);
}

var hist=[];try{hist=JSON.parse(ls('adw_fix_hist')||'[]')||[]}catch(e){hist=[]}
var hbox=el('div','margin-top:12px;display:none');hbox.className='rl-hist';
function drawHist(){
hbox.textContent='';
if(!hist.length){hbox.style.display='none';return}
hbox.style.display='block';
var hd=el('div','display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;color:var(--text-muted,#666)');
hd.appendChild(el('span','','آخر ما صحّحته'));
var cl=el('button','border:0;background:none;color:var(--text-muted,#666);font:inherit;font-size:12px;cursor:pointer;text-decoration:underline','مسح السجل');cl.type='button';
cl.addEventListener('click',function(){hist=[];ls('adw_fix_hist','[]');drawHist()});
hd.appendChild(cl);hbox.appendChild(hd);
hist.forEach(function(h){
var b=el('button','','');b.type='button';b.className='rl-chip';b.setAttribute('dir','auto');
b.textContent=h.s.replace(/\s+/g,' ').slice(0,40)+'  ←  '+h.o.replace(/\s+/g,' ').slice(0,40);
b.addEventListener('click',function(){setText(h.s);ev('history_item_click')});
hbox.appendChild(b);
});
}
function remember(){
var s=inp.value.trim(),o=out.value.trim();
if(!s||!o)return;
hist=hist.filter(function(h){return h.s!==s});hist.unshift({s:s.slice(0,200),o:o.slice(0,200)});hist=hist.slice(0,3);
ls('adw_fix_hist',JSON.stringify(hist));drawHist();
}
row.parentNode.insertBefore(hbox,row.nextSibling);
drawHist();

var shareLink=el('button','','🔗 شارك مع صديق');shareLink.type='button';shareLink.id='bShareLink';
shareLink.className='tx-btn';
shareLink.style.cssText='width:100%;margin-top:8px;display:block';
shareLink.addEventListener('click',function(){
var s=inp.value.trim();if(!s)return;
var u='https://adawati.space'+L.pathname+'?utm_source=friend&utm_medium=share&utm_campaign=fixer#t='+encodeURIComponent(s.slice(0,120));
var done=function(m){shareLink.textContent=m;setTimeout(function(){shareLink.textContent='🔗 شارك مع صديق'},1800)};
ev('share_link',{method:navigator.share?'native':'copy'});
if(navigator.share){navigator.share({title:'تصحيح لغة الكتابة | أدواتي',text:'جرّب هذه الأداة: تصلح أي نص كتبته بلغة خاطئة',url:u}).catch(function(){})}
else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){done('✅ نُسخ الرابط')}).catch(function(){})}
});
if(xw)xw.appendChild(shareLink);

var card=null;
function showInstall(why){
if(card||ss('adw_rl_card'))return;
ss('adw_rl_card','1');
card=el('div','margin-top:12px;padding:12px 14px;border:1px solid var(--border,#ddd);border-radius:14px;background:var(--surface-2,#f5f5f7);position:relative');
card.className='rl-card';card.setAttribute('role','complementary');
var x=el('button','position:absolute;top:4px;inset-inline-end:8px;border:0;background:none;color:var(--text-muted,#666);font-size:20px;line-height:1;padding:4px;cursor:pointer','×');x.type='button';x.setAttribute('aria-label','إغلاق');
x.addEventListener('click',function(){card.remove()});
card.appendChild(x);
card.appendChild(el('div','font-weight:800;font-size:15px;line-height:1.7;padding-inline-end:24px','أعجبتك النتيجة؟ ضع أدواتك المفضلة في جيبك'));
card.appendChild(el('div','font-size:13px;color:var(--text-muted,#666);margin-bottom:4px','تطبيق أدواتي مجاني.'));
var stores=os==='ios'?['apple']:os==='android'?['play']:['play','apple'];
stores.forEach(function(s){
var a=el('a','','');a.setAttribute('data-store',s);a.setAttribute('data-placement','cta_result');
a.target='_blank';a.rel='noopener';
a.href=w.adwInstall?w.adwInstall.url(s,'cta_result'):(s==='apple'?'https://apps.apple.com/app/id6824287485':'https://play.google.com/store/apps/details?id=space.adawati.app');
a.style.cssText='display:inline-flex;align-items:center;gap:8px;padding:10px 16px;margin:6px 8px 0 0;border-radius:12px;background:#111;border:1px solid #555;color:#fff;text-decoration:none;font:700 14px/1.3 system-ui,sans-serif';
a.textContent=s==='apple'?'🍎 App Store':'▶ Google Play';
card.appendChild(a);
});
row.parentNode.insertBefore(card,hbox);
if(w.adwInstall)stores.forEach(function(s){w.adwInstall.track('install_view',s,'cta_result')});
ev('result_install_card',{why:why});
}

copy.addEventListener('click',function(){if(!out.value)return;remember();setTimeout(function(){showInstall('copy')},900)});
if(tr)tr.addEventListener('click',function(){if(!out.value)return;remember();setTimeout(function(){showInstall('translate')},900)});
if(xb)xb.addEventListener('click',function(){if(!out.value)return;remember();setTimeout(function(){showInstall('export')},1500)});
});
})();
