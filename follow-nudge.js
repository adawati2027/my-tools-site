(function(){
var w=window,d=document,L=location,S=d.currentScript,K='adw_follow_nx',card,done=0,pend=0,hs=0,mt='';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
var P=L.pathname;
if(w.Capacitor||(navigator.userAgent||'').indexOf('; wv)')>-1||P==='/app'||P.indexOf('/app/')===0||P.indexOf('/follow')===0)return;
w.__adwFN=1;
var pl=((S&&S.getAttribute('data-placement'))||'site').replace(/[^a-z_]/g,'')||'site';
var ar=(d.documentElement.lang||'').slice(0,2)==='ar';
var T=ar?['تابعنا لتصلك الأدوات والتحديات الجديدة.','اختر قناتك','إغلاق']:['Follow us for new tools and challenges.','Choose your channel','Close'];
if(pl==='notfound')T[0]=ar?'اقترح علينا أداة تحتاجها، وتابعنا لتعرف متى تصبح جاهزة.':'Suggest a tool you need, and follow us to see when it is ready.';
if(pl==='guide_end')T[0]=ar?'هل أفادك هذا الدليل؟ تابعنا لتصلك أدلة وأدوات جديدة.':'Did this guide help? Follow us for new guides and tools.';
var n=(+ss('adw_fn_pv')||0)+1;ss('adw_fn_pv',String(n));
var H='https://',C={whatsapp:[H+'whatsapp.com/channel/0029VbAEHPND38CTX75YYy0w','واتساب','WhatsApp'],instagram:[H+'www.instagram.com/adawati2027/','إنستغرام','Instagram'],telegram:[H+'t.me/adawati_space','تيليغرام','Telegram'],facebook:[H+'www.facebook.com/profile.php?id=61593608377294','فيسبوك','Facebook'],youtube:[H+'www.youtube.com/channel/UCenNot5GKPbz9pNx1q9PXeA','يوتيوب','YouTube'],x:[H+'x.com/adawati20270','إكس','X']},
R=[['whatsapp',/whatsapp|^wa$/],['instagram',/instagram|^ig$/],['telegram',/telegram|^tg$|^t\.me/],['facebook',/facebook|^fb/],['youtube',/youtube|youtu\.be|^yt$/],['x',/^x\b|twitter|^t\.co$/]];
function cls(s){s=String(s||'').toLowerCase();for(var i=0;i<R.length;i++)if(R[i][1].test(s))return R[i][0];return''}
var SK='adw_fn_src';
if(ss(SK)===null)ss(SK,cls((/[?&]utm_source=([^&#]*)/.exec(L.search)||[])[1])||cls((/^https?:\/\/([^\/?#]*)/.exec(d.referrer)||[])[1])||'-');
function pick(m){m=cls(m)||(ss(SK)||'').replace('-','');
if(!m){try{m=cls((JSON.parse(ls('adw_utm'))||{}).s)}catch(e){}}
if(!m&&/^ar/i.test(navigator.language||'')&&w.matchMedia('(pointer:coarse)').matches)m='whatsapp';
return m}
function ga(a){try{var o={placement:pl,action:a,transport_type:'beacon'};if(pl==='share_done')o.method=mt||'generic';if(w.gtag)w.gtag('event','follow_nudge',o)}catch(e){}}
function app(){var c=d.body.children;for(var i=0;i<c.length;i++){var e=c[i];if(e!==card&&e.getAttribute('role')==='complementary'&&e.style.zIndex==='10001')return 1}}
function show(r){
var t=+ls(K),pb=d.getElementById('pwaBanner');
if(done||pend||(t&&Date.now()-t<12096e5)||ss('adw_fn_shown')||d.querySelector('.adwfl')||app()||(pb&&pb.getClientRects().length))return;
if(r!==1&&typeof w.adwNudge==='function'){var an=+ls('adw_nudge_x');if(!(an&&Date.now()-an<12096e5)){pend=1;setTimeout(function(){pend=0;show(1)},1500);return}}
done=1;ss('adw_fn_shown','1');
var dk=d.documentElement.classList.contains('dark'),nav=d.querySelector('.bottom-nav');
function hide(){var c=card;if(!c)return;card=0;c.style.transform='translateY(150%)';setTimeout(function(){c.remove()},300)}
function el(t,c){var e=d.createElement(t);e.style.cssText=c;return e}
card=el('div','position:fixed;z-index:10000;bottom:'+(nav&&nav.getClientRects().length?'calc(76px + env(safe-area-inset-bottom,0px))':'calc(16px + env(safe-area-inset-bottom,0px))')+';inset-inline:12px;max-width:420px;margin:auto;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;font:600 13.5px/1.5 Cairo,system-ui,sans-serif;box-shadow:0 8px 28px #0005;transform:translateY(150%);transition:transform .3s;background:'+(dk?'#1e293b':'#fff')+';color:'+(dk?'#f1f5f9':'#0f172a')+';border:1px solid '+(dk?'#334155':'#e2e8f0'));
card.setAttribute('role','complementary');card.dir=ar?'rtl':'ltr';
var tx=el('div','flex:1;min-width:0');tx.textContent=T[0];
var a=el('a','flex:none;display:flex;align-items:center;min-height:44px;padding:0 14px;border-radius:10px;background:#2563eb;color:#fff;text-decoration:none;font-weight:800;white-space:nowrap');
a.textContent=T[1];a.href='/follow/?utm_source=adawati_site&utm_medium='+pl;
if(mt){a.href=C[mt][0]+(C[mt][0].indexOf('?')>-1?'&':'?')+'utm_source=adawati_site&utm_medium=share_done';a.target='_blank';a.rel='noopener'}
a.addEventListener('click',function(){ga('click');ls(K,String(Date.now()));if(mt)hide()});
var x=el('button','flex:none;width:44px;height:44px;border:0;background:none;color:inherit;opacity:.6;font-size:22px;cursor:pointer');
x.type='button';x.textContent='×';x.setAttribute('aria-label',T[2]);
x.addEventListener('click',function(){ls(K,String(Date.now()));ga('dismiss');hide()});
card.append(tx,a,x);d.body.appendChild(card);var cc=card;setTimeout(function(){if(card&&card===cc)ga('view')},700);
new MutationObserver(function(){if(card&&app()){card.remove();card=0}}).observe(d.body,{childList:true});
setTimeout(function(){if(card)card.style.transform='none'},50);
}
w.addEventListener('adw:shared',function(e){if(done||hs)return;hs=1;pl='share_done';mt=pick(e&&e.detail&&e.detail.method);T[0]=ar?'شكرًا لمشاركتك. تابعنا لتصلك التحديات الجديدة.':'Thanks for sharing. Follow us for new challenges.';T[1]=mt?(ar?'تابعنا على ':'Follow on ')+C[mt][ar?1:2]:ar?'تابعنا':'Follow';setTimeout(function(){hs=0;show()},900)});
if(pl==='notfound'){setTimeout(show,1500);return}
if(n<2)return;
if(pl==='guide_end'){
var t0=Date.now(),chk=function(){var h=d.documentElement.scrollHeight-w.innerHeight;if(!done&&Date.now()-t0>=6e4&&h>0&&w.scrollY/h>=.8)show()};
w.addEventListener('scroll',chk,{passive:true});setInterval(chk,5e3);return}
var tm=setTimeout(show,12000);
w.addEventListener('scroll',function f(){if(w.scrollY>w.innerHeight*.5){w.removeEventListener('scroll',f);clearTimeout(tm);setTimeout(show,2000)}},{passive:true});
})();
