(function(){
var w=window,d=document,L=location,S=d.currentScript,K='adw_nudge_x',DAY=864e5,shown=0,card;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
var ua=navigator.userAgent||'';
if(w.Capacitor||ua.indexOf('; wv)')>-1||L.pathname==='/app'||L.pathname.indexOf('/app/')===0)return;
var page=(L.pathname.split('/').filter(function(x){return x&&x!=='index.html'}).join('_')||'home').toLowerCase().replace(/[^a-z0-9_-]+/g,'_').slice(0,40);
var ar=(d.documentElement.lang||'').slice(0,2)==='ar';
var T=ar?['خلّي أدواتك معك','ألعاب وحاسبات وكويزات في تطبيق أدواتي. مجاني.','حمّل التطبيق','إغلاق']:['Keep your tools with you','Games, calculators and quizzes in the Adawati app. Free.','Get the app','Close'];
function dismissed(){var t=+ls(K);return t&&Date.now()-t<14*DAY}
function el(t,c){var e=d.createElement(t);e.style.cssText=c;return e}
function hide(){if(!card)return;ls(K,String(Date.now()));card.style.transform='translateY(150%)';var c=card;card=0;setTimeout(function(){c.remove()},300)}
function show(why){
if(shown||dismissed())return;
var pb=d.getElementById('pwaBanner');if(pb&&pb.getClientRects().length)return;
shown=1;
var dk=d.documentElement.classList.contains('dark'),nav=d.querySelector('.bottom-nav'),lift=nav&&nav.getClientRects().length?'calc(76px + env(safe-area-inset-bottom,0px))':'16px';
card=el('div','position:fixed;z-index:10001;bottom:'+lift+';inset-inline:12px;max-width:420px;margin-inline:auto;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;font:600 14px/1.45 Cairo,system-ui,sans-serif;box-shadow:0 10px 32px rgba(0,0,0,.28);transform:translateY(150%);transition:transform .3s ease;background:'+(dk?'#1e293b':'#fff')+';color:'+(dk?'#f1f5f9':'#0f172a')+';border:1px solid '+(dk?'#334155':'#e2e8f0'));
card.setAttribute('role','complementary');card.dir=ar?'rtl':'ltr';
var tx=el('div','flex:1;min-width:0');
tx.appendChild(el('b','display:block;font-size:15px')).textContent=T[0];
tx.appendChild(el('span','display:block;font-size:12.5px;font-weight:500;opacity:.75')).textContent=T[1];
var a=el('a','flex:none;padding:9px 14px;border-radius:10px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;text-decoration:none;font-weight:800;font-size:13px;white-space:nowrap');
a.textContent=T[2];a.href='/app/?src='+encodeURIComponent(page);
a.addEventListener('click',function(){if(w.gtag)w.gtag('event','app_nudge_click',{src_page:page,reason:why||'api',transport_type:'beacon'});ls(K,String(Date.now()))});
var x=el('button','flex:none;border:0;background:none;color:inherit;opacity:.6;font-size:22px;line-height:1;padding:4px 6px;cursor:pointer');
x.type='button';x.textContent='×';x.setAttribute('aria-label',T[3]);x.addEventListener('click',hide);
card.append(tx,a,x);d.body.appendChild(card);
requestAnimationFrame(function(){requestAnimationFrame(function(){if(card)card.style.transform='none'})});
}
w.adwNudge=function(why){setTimeout(function(){show(why)},1200)};
d.addEventListener('adw:engaged',function(e){w.adwNudge(e.detail||'event')});
var sel=S&&S.getAttribute('data-hook');
if(sel)d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest(sel))w.adwNudge('hook')});
var n=(+ss('adw_pv')||0)+1;ss('adw_pv',String(n));
if(n>=2)setTimeout(function(){show('pageviews')},5000);
})();
