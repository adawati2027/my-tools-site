const fs = require('fs');
const path = require('path');
const vm = require('vm');

const OUT = path.join(__dirname, '..');
const TODAY = '2026-12-26';

const CORE = String.raw`
var AR_DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var AR_MONTHS=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
var DAY=86400000;
function dUTC(y,m,d){var t=new Date(0);t.setUTCFullYear(y,m-1,d);t.setUTCHours(0,0,0,0);return t.getTime();}
function pIso(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return null;var y=+m[1],mo=+m[2],d=+m[3];if(y<1000)return null;var t=dUTC(y,mo,d),x=new Date(t);if(x.getUTCFullYear()!==y||x.getUTCMonth()!==mo-1||x.getUTCDate()!==d)return null;return t;}
function ymd(t){var x=new Date(t);return{y:x.getUTCFullYear(),m:x.getUTCMonth()+1,d:x.getUTCDate(),w:x.getUTCDay()};}
function iso(t){var o=ymd(t);return o.y+'-'+('0'+o.m).slice(-2)+'-'+('0'+o.d).slice(-2);}
function fmtShort(t){var o=ymd(t);return o.d+' '+AR_MONTHS[o.m-1]+' '+o.y;}
function fmt(t){return AR_DAYS[ymd(t).w]+' '+fmtShort(t);}
function dd(a,b){return Math.round((b-a)/DAY);}
function isLeap(y){return y%4===0&&(y%100!==0||y%400===0);}
function dim(y,m){return [31,isLeap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m-1];}
function doy(t){return dd(dUTC(ymd(t).y,1,1),t)+1;}
function isoWeek(t){var o=ymd(t),wd=(o.w+6)%7,th=t+(3-wd)*DAY,ty=ymd(th).y;return{week:Math.floor(dd(dUTC(ty,1,1),th)/7)+1,year:ty};}
function isoWeeksInYear(y){return isoWeek(dUTC(y,12,28)).week;}
function isoWeekStart(y,w){var j4=dUTC(y,1,4),wd=(ymd(j4).w+6)%7;return j4-wd*DAY+(w-1)*7*DAY;}
function usWeek(t){var o=ymd(t),j1=ymd(dUTC(o.y,1,1)).w;return Math.floor((doy(t)-1+j1)/7)+1;}
function arUnit(n,f,gen){n=Math.abs(n);if(n===0)return '0 '+f.one;if(n===1)return f.one+' واحد';if(n===2)return gen?f.twoG:f.two;if(n<=10)return n+' '+f.few;return n+' '+f.many;}
var U_DAY={one:'يوم',two:'يومان',twoG:'يومين',few:'أيام',many:'يوماً'};
var U_WEEK={one:'أسبوع',two:'أسبوعان',twoG:'أسبوعين',few:'أسابيع',many:'أسبوعاً'};
var U_MONTH={one:'شهر',two:'شهران',twoG:'شهرين',few:'أشهر',many:'شهراً'};
var U_YEAR={one:'سنة',two:'سنتان',twoG:'سنتين',few:'سنوات',many:'سنة'};
function relText(n){if(n===0)return 'اليوم';if(n===1)return 'غداً';if(n===-1)return 'أمس';return n>0?('بعد '+arUnit(n,U_DAY,true)):('قبل '+arUnit(n,U_DAY,true));}
`;

const ENG = {};

ENG.dow = String.raw`
function sameDayYears(m,d,from,count){var out=[],y=from;while(out.length<count&&y<from+200){if(!(m===2&&d===29&&!isLeap(y)))out.push({y:y,name:AR_DAYS[ymd(dUTC(y,m,d)).w]});y++;}return out;}
function dowInfo(s,todayIso){var t=pIso(s);if(t===null)return null;var o=ymd(t),td=pIso(todayIso),ty=td===null?o.y:ymd(td).y,total=isLeap(o.y)?366:365,n=doy(t),wk=isoWeek(t);return{t:t,name:AR_DAYS[o.w],doy:n,total:total,left:total-n,leap:isLeap(o.y),week:wk.week,weekYear:wk.year,rel:td===null?null:dd(td,t),years:sameDayYears(o.m,o.d,Math.max(o.y,ty),8)};}
`;

ENG.week = String.raw`
function weekInfo(s){var t=pIso(s);if(t===null)return null;var o=ymd(t),wk=isoWeek(t),st=isoWeekStart(wk.year,wk.week);return{t:t,week:wk.week,year:wk.year,weeks:isoWeeksInYear(wk.year),start:st,end:st+6*DAY,us:usWeek(t),doy:doy(t),cal:o.y};}
function weekRange(y,w){if(!(y>=1000&&y<=9999)||!(w>=1)||w!==Math.floor(w))return null;var n=isoWeeksInYear(y);if(w>n)return{err:n};var st=isoWeekStart(y,w);return{start:st,end:st+6*DAY,weeks:n};}
`;

ENG.add = String.raw`
function addCal(t,sign,yy,mo,ww,dd2){var o=ymd(t),nm=(o.m-1)+sign*(yy*12+mo),ny=o.y+Math.floor(nm/12),mm=((nm%12)+12)%12+1;if(ny<1000||ny>9999)return null;var nd=Math.min(o.d,dim(ny,mm)),r=dUTC(ny,mm,nd)+sign*(ww*7+dd2)*DAY,ry=ymd(r).y;if(ry<1000||ry>9999)return null;return r;}
`;

ENG.work = String.raw`
var WK={fs:[5,6],ss:[6,0],f:[5],none:[]};
function normDigits(s){return String(s||'').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632;}).replace(/[۰-۹]/g,function(d){return d.charCodeAt(0)-1776;});}
function parseHols(txt){var s=normDigits(txt),set={},bad=0,list=[];function add(y,m,d){var t=pIso(y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2));if(t===null){bad++;return;}if(!set[t]){set[t]=1;list.push(t);}}
s=s.replace(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/g,function(_,y,m,d){add(y,m,d);return ' ';});
s=s.replace(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/g,function(_,d,m,y){add(y,m,d);return ' ';});
return{set:set,bad:bad,list:list};}
function isOff(t,wk,hols){var w=ymd(t).w;if(WK[wk].indexOf(w)>=0)return 'w';if(hols[t])return 'h';return '';}
function countWork(a,b,wk,hols,inclStart){var first=inclStart?a:a+DAY,cal=0,work=0,wend=0,hol=0;for(var t=first;t<=b;t+=DAY){cal++;var k=isOff(t,wk,hols);if(k==='w')wend++;else if(k==='h')hol++;else work++;}return{cal:cal,work:work,wend:wend,hol:hol};}
function addWork(start,n,dir,wk,hols){var t=start,c=0,wend=0,hol=0;while(c<n){t+=dir*DAY;var y=ymd(t).y;if(y<1000||y>9999)return null;var k=isOff(t,wk,hols);if(k==='w')wend++;else if(k==='h')hol++;else c++;}return{t:t,wend:wend,hol:hol,cal:Math.abs(dd(start,t))};}
`;

function mkCtx(...engs) {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(CORE + engs.join('\n'), ctx);
  return ctx;
}

const COMMON_UI = String.raw`
function $(i){return document.getElementById(i);}
function todayIso(){var n=new Date();return n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2);}
function stat(v,l){return '<div class="stat-box"><div class="stat-val">'+v+'</div><div class="stat-lbl">'+l+'</div></div>';}
function pn(id){var v=parseFloat($(id).value);return isNaN(v)||v<0?0:Math.floor(v);}
var last=null;
function show(r){last=r;var er=$('rErr'),bx=$('rBox');er.style.display=r&&r.err?'block':'none';if(r&&r.err)er.textContent=r.err;if(!r||r.err){bx.style.display='none';return;}
$('rMain').textContent=r.main;$('rLbl').textContent=r.lbl;$('rExtra').innerHTML=r.html||'';$('rExplain').textContent=r.explain;bx.style.display='block';}
function doExport(){if(!last||last.err||typeof exportResultImage!=='function')return;exportResultImage(document.querySelector('h1').textContent.replace(/[^؀-ۿ\s؟]/g,'').trim(),last.rows);}
`;

const UI = {};

UI.dow = String.raw`
function run(){var r=dowInfo($('fDate').value,todayIso());if(!r){show(null);return;}
var rel=r.rel===null?'':relText(r.rel);
var yrs='<div style="margin-top:12px;"><div style="font-size:13px;font-weight:700;margin-bottom:6px;">نفس اليوم والشهر في السنوات القادمة</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px;">'+r.years.map(function(y){return '<div style="padding:8px;border:1px solid var(--border);border-radius:10px;font-size:13px;text-align:center;"><strong dir="ltr">'+y.y+'</strong><br>'+y.name+'</div>';}).join('')+'</div></div>';
show({main:r.name,lbl:fmtShort(r.t),html:'<div class="stat-grid">'+stat(r.doy+' من '+r.total,'رقم اليوم في السنة')+stat(arUnit(r.left,U_DAY,false).replace(/^0 يوم$/,'لا شيء'),'المتبقي من السنة')+stat(r.week,'رقم الأسبوع (ISO)')+stat(rel,'الفرق عن اليوم')+'</div>'+yrs,
explain:fmt(r.t)+': هو اليوم رقم '+r.doy+' من '+r.total+' في سنة '+ymd(r.t).y+(r.leap?' (سنة كبيسة)':' (سنة عادية)')+'، ويقع في الأسبوع '+r.week+' بحسب معيار ISO.',
rows:[{label:'التاريخ',value:fmtShort(r.t)},{label:'رقم اليوم في السنة',value:r.doy+' من '+r.total},{label:'رقم الأسبوع (ISO)',value:String(r.week)},{label:'اليوم',value:r.name,highlight:true}]});}
document.addEventListener('DOMContentLoaded',function(){$('fDate').value=todayIso();run();document.addEventListener('input',run);document.addEventListener('change',run);$('expBtn').addEventListener('click',doExport);});
`;

UI.week = String.raw`
var mode='date';
function run(){
if(mode==='date'){var r=weekInfo($('fDate').value);if(!r){show(null);return;}
var note=r.year!==r.cal?'هذا اليوم يتبع الأسبوع '+r.week+' من سنة '+r.year+' بحسب ISO رغم أنه في سنة '+r.cal+'.':'';
show({main:'الأسبوع '+r.week,lbl:'بحسب معيار ISO 8601 (الأسبوع يبدأ بالاثنين)'+(note?' — '+note:''),html:'<div class="stat-grid">'+stat(fmtShort(r.start),'بداية الأسبوع (الاثنين)')+stat(fmtShort(r.end),'نهاية الأسبوع (الأحد)')+stat(r.weeks,'عدد أسابيع سنة '+r.year)+stat(r.us,'ترقيم يبدأ بالأحد (إكسل)')+'</div>',
explain:fmt(r.t)+' يقع في الأسبوع '+r.week+' من سنة '+r.year+'، وهو يمتد من '+fmt(r.start)+' إلى '+fmt(r.end)+'. السنة '+r.year+' فيها '+r.weeks+' أسبوعاً.',
rows:[{label:'التاريخ',value:fmtShort(r.t)},{label:'من',value:fmtShort(r.start)},{label:'إلى',value:fmtShort(r.end)},{label:'رقم الأسبوع (ISO)',value:String(r.week),highlight:true}]});
}else{var y=pn('fYear'),w=pn('fWeek');if(!$('fYear').value||!$('fWeek').value){show(null);return;}
var g=weekRange(y,w);if(!g){show({err:'اكتب سنة بين 1000 و9999 ورقم أسبوع صحيحاً أكبر من صفر.'});return;}
if(g.err){show({err:'سنة '+y+' فيها '+g.err+' أسبوعاً فقط، فاكتب رقماً أصغر.'});return;}
show({main:fmtShort(g.start)+' ← '+fmtShort(g.end),lbl:'الأسبوع '+w+' من سنة '+y+' (ISO)',html:'<div class="stat-grid">'+stat(AR_DAYS[1]+' '+fmtShort(g.start),'بداية الأسبوع')+stat(AR_DAYS[0]+' '+fmtShort(g.end),'نهاية الأسبوع')+stat(g.weeks,'عدد أسابيع سنة '+y)+'</div>',
explain:'الأسبوع '+w+' من سنة '+y+' يبدأ '+fmt(g.start)+' وينتهي '+fmt(g.end)+'.',
rows:[{label:'الأسبوع',value:w+' من '+y},{label:'من',value:fmtShort(g.start)},{label:'إلى',value:fmtShort(g.end),highlight:true}]});}}
document.addEventListener('DOMContentLoaded',function(){$('fDate').value=todayIso();var n=new Date();$('fYear').value=n.getFullYear();
document.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-mode');document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('active',x===b);});$('secDate').classList.toggle('active',mode==='date');$('secWeek').classList.toggle('active',mode==='week');run();});});
run();document.addEventListener('input',run);document.addEventListener('change',run);$('expBtn').addEventListener('click',doExport);});
`;

UI.add = String.raw`
function run(){var t=pIso($('fDate').value);if(t===null){show(null);return;}
var sign=$('fOp').value==='sub'?-1:1,y=pn('fY'),m=pn('fM'),w=pn('fW'),d=pn('fD');
if(!(y||m||w||d)){show({err:'اكتب مدة واحدة على الأقل: سنوات أو أشهر أو أسابيع أو أيام.'});return;}
var r=addCal(t,sign,y,m,w,d);if(r===null){show({err:'النتيجة خارج المدى المدعوم (من سنة 1000 إلى 9999).'});return;}
var parts=[];if(y)parts.push(arUnit(y,U_YEAR,false));if(m)parts.push(arUnit(m,U_MONTH,false));if(w)parts.push(arUnit(w,U_WEEK,false));if(d)parts.push(arUnit(d,U_DAY,false));
var span=parts.join(' و'),total=Math.abs(dd(t,r)),td=pIso(todayIso());
show({main:fmtShort(r),lbl:AR_DAYS[ymd(r).w],html:'<div class="stat-grid">'+stat(arUnit(total,U_DAY,false),'عدد الأيام بين التاريخين')+stat(td===null?'-':relText(dd(td,r)),'الفرق عن اليوم')+stat(iso(r),'بصيغة سنة-شهر-يوم')+'</div>',
explain:fmtShort(t)+(sign>0?' + ':' − ')+span+' = '+fmt(r)+'. لا نحسب يوم البداية نفسه، فاليوم التالي له هو اليوم الأول.',
rows:[{label:'تاريخ البداية',value:fmtShort(t)},{label:sign>0?'المدة المضافة':'المدة المطروحة',value:span},{label:'اليوم',value:AR_DAYS[ymd(r).w]},{label:'التاريخ الناتج',value:fmtShort(r),highlight:true}]});}
document.addEventListener('DOMContentLoaded',function(){$('fDate').value=todayIso();$('fD').value='90';
document.querySelectorAll('[data-add]').forEach(function(b){b.addEventListener('click',function(){$('fY').value='';$('fM').value='';$('fW').value='';$('fD').value=b.getAttribute('data-add');run();});});
run();document.addEventListener('input',run);document.addEventListener('change',run);$('expBtn').addEventListener('click',doExport);});
`;

UI.work = String.raw`
var mode='between';
function run(){var wk=$('fWk').value,H=parseHols($('fHol').value),hn=H.list.length;
var warn=H.bad?'تجاهلنا '+H.bad+' تاريخاً غير صحيح في قائمة العطل.':'';
if(mode==='between'){var a=pIso($('fA').value),b=pIso($('fB').value);if(a===null||b===null){show(null);return;}
if(b<a){show({err:'تاريخ النهاية يجب ألا يسبق تاريخ البداية.'});return;}
if(dd(a,b)>36600){show({err:'المدة أطول من 100 سنة، اختر مدة أقصر.'});return;}
var incl=$('fIncl').checked,r=countWork(a,b,wk,H.set,incl);
show({main:arUnit(r.work,U_DAY,false),lbl:'أيام العمل من '+fmtShort(a)+' إلى '+fmtShort(b),html:'<div class="stat-grid">'+stat(r.cal,'أيام التقويم المحسوبة')+stat(r.wend,'أيام عطلة الأسبوع')+stat(r.hol,'عطل خُصمت')+'</div>'+(warn?'<div style="margin-top:8px;font-size:12px;color:var(--text-muted);">'+warn+'</div>':''),
explain:'عدد الأيام المحسوبة '+r.cal+' ('+(incl?'مع يوم البداية':'بدون يوم البداية')+'). نطرح منها '+r.wend+' من أيام عطلة الأسبوع و'+r.hol+' من العطل المضافة، فيبقى '+r.work+' من أيام العمل.',
rows:[{label:'من',value:fmtShort(a)},{label:'إلى',value:fmtShort(b)},{label:'أيام التقويم',value:String(r.cal)},{label:'أيام العمل',value:String(r.work),highlight:true}]});
}else{var s=pIso($('fS').value);if(s===null||$('fN').value===''){show(null);return;}
var n=pn('fN'),dir=$('fDir').value==='back'?-1:1;
if(n>20000){show({err:'اكتب عدداً أقل من 20000 يوم عمل.'});return;}
var r2=addWork(s,n,dir,wk,H.set);if(r2===null){show({err:'تعذّر الحساب: النتيجة خارج المدى المدعوم أو لا توجد أيام عمل.'});return;}
show({main:fmtShort(r2.t),lbl:AR_DAYS[ymd(r2.t).w]+' — '+(dir>0?'بعد ':'قبل ')+arUnit(n,U_DAY,true)+' عمل',html:'<div class="stat-grid">'+stat(r2.cal,'أيام التقويم المنقضية')+stat(r2.wend,'أيام عطلة الأسبوع المتجاوَزة')+stat(r2.hol,'عطل متجاوَزة')+'</div>'+(warn?'<div style="margin-top:8px;font-size:12px;color:var(--text-muted);">'+warn+'</div>':''),
explain:'نبدأ العدّ من اليوم التالي لـ '+fmt(s)+(dir>0?'':' (إلى الوراء)')+' ونتجاوز أيام العطلة، فيكون يوم العمل رقم '+n+' هو '+fmt(r2.t)+'.',
rows:[{label:'تاريخ البداية',value:fmtShort(s)},{label:dir>0?'بعد':'قبل',value:arUnit(n,U_DAY,true)+' عمل'},{label:'التاريخ الناتج',value:fmtShort(r2.t),highlight:true}]});}}
document.addEventListener('DOMContentLoaded',function(){var t=todayIso();$('fA').value=t;$('fS').value=t;var p=pIso(t)+30*DAY;$('fB').value=iso(p);$('fN').value='10';
document.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-mode');document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('active',x===b);});$('secBetween').classList.toggle('active',mode==='between');$('secAdd').classList.toggle('active',mode==='add');run();});});
run();document.addEventListener('input',run);document.addEventListener('change',run);$('expBtn').addEventListener('click',doExport);});
`;

const dateInput = (id, label) => `<div><label for="${id}">${label}</label><input type="date" id="${id}" dir="ltr" style="text-align:center;"></div>`;
const numInput = (id, label, ph) => `<div><label for="${id}">${label}</label><input type="text" data-num inputmode="numeric" id="${id}" placeholder="${ph}"></div>`;

const HOLS_BLOCK = `<label for="fHol">العطل الرسمية أو الإجازات التي تريد خصمها (اختياري)</label><textarea id="fHol" dir="ltr" rows="3" placeholder="2027-01-14&#10;2027-02-03" style="text-align:left;"></textarea><div style="margin-top:6px;font-size:12px;color:var(--text-muted);line-height:1.7;">اكتب تاريخاً في كل سطر بصيغة 2027-01-14 أو 14/1/2027. العطلة التي تصادف عطلة الأسبوع لا تُخصم مرتين. تجد قائمة العطل في صفحة <a href="jo/holidays/">العطل الرسمية</a>، وتحقق منها من جهة عملك أو من الجهة الرسمية.</div>`;
const WK_BLOCK = `<label for="fWk">عطلة نهاية الأسبوع</label><select id="fWk"><option value="fs">الجمعة والسبت</option><option value="ss">السبت والأحد</option><option value="f">الجمعة فقط</option><option value="none">لا توجد (7 أيام عمل)</option></select>`;

const RELATED = {
  dow: [['jo/tools/week-number/', '🗓️', 'رقم الأسبوع في السنة'], ['jo/tools/add-days/', '➕', 'إضافة أيام إلى تاريخ'], ['age-calculator.html', '🎂', 'حاسبة العمر'], ['hijri-converter.html', '🌙', 'محوّل التاريخ الهجري'], ['date-diff.html', '📆', 'الفرق بين تاريخين']],
  week: [['jo/tools/day-of-week/', '📅', 'ما هو اليوم؟'], ['jo/tools/working-days/', '💼', 'حاسبة أيام العمل'], ['date-diff.html', '📆', 'الفرق بين تاريخين'], ['jo/tools/event-countdown/', '⏰', 'عدّاد تنازلي لمناسبتك'], ['jo/holidays/', '🏖️', 'العطل الرسمية']],
  add: [['jo/tools/working-days/', '💼', 'حاسبة أيام العمل'], ['jo/tools/day-of-week/', '📅', 'ما هو اليوم؟'], ['date-diff.html', '📆', 'الفرق بين تاريخين'], ['jo/tools/days-to-payday/', '💰', 'كم تبقّى على الراتب'], ['jo/tools/event-countdown/', '⏰', 'عدّاد تنازلي لمناسبتك']],
  work: [['jo/tools/add-days/', '➕', 'إضافة أيام إلى تاريخ'], ['date-diff.html', '📆', 'الفرق بين تاريخين'], ['jo/holidays/', '🏖️', 'العطل الرسمية'], ['jo/tools/week-number/', '🗓️', 'رقم الأسبوع في السنة'], ['jo/tools/hourly-wage/', '⏱️', 'كم قيمة ساعة عملك؟']]
};

const E1 = (e, s) => e.dowInfo(s, TODAY);
const P = {};

P.dow = (e) => {
  const a = E1(e, '2027-01-01'), b = E1(e, '2005-05-15'), c = E1(e, '2028-02-29'), d = E1(e, '2026-12-31'), f = E1(e, '2000-01-01');
  const leapList = e.sameDayYears(2, 29, 2028, 4).map(x => x.y).join('، ');
  return {
    slug: 'day-of-week', icon: '📅', bg: '#dbeafe',
    title: 'ما هو اليوم؟ اعرف يوم الأسبوع لأي تاريخ | أدواتي',
    h1: 'ما هو اليوم؟ يوم الأسبوع لأي تاريخ',
    desc: 'اكتب أي تاريخ ميلادي لتعرف يومه (السبت، الأحد...) ورقمه في السنة وأسبوعه، ثم شاهد يوم ميلادك في السنوات القادمة.',
    keywords: 'ما هو اليوم, معرفة اليوم من التاريخ, في أي يوم ولدت, يوم الأسبوع لتاريخ, حاسبة يوم الأسبوع, يوم ميلادي, كم رقم اليوم في السنة',
    sub: 'اكتب أي تاريخ ميلادي لتعرف يومه ورقمه في السنة وأسبوعه',
    disclaimer: 'أداة حسابية للتقويم الميلادي فقط. للتاريخ الهجري استعمل محوّل التاريخ الهجري.',
    inputs: `<div class="row">${dateInput('fDate', 'التاريخ الميلادي')}</div>`,
    howto: [
      'نحسب يوم الأسبوع من التقويم الميلادي المعتاد مع مراعاة السنوات الكبيسة، ونعرض اسم اليوم بالعربية.',
      'رقم اليوم في السنة هو عدد الأيام من أول كانون الثاني حتى تاريخك، فيكون أول كانون الثاني هو اليوم رقم 1.',
      'رقم الأسبوع يتبع معيار ISO 8601 الذي يبدأ فيه الأسبوع بالاثنين، والأسبوع الأول هو الذي يضم أول يوم خميس من السنة.',
      'جدول السنوات القادمة يعرض يوم الأسبوع لنفس اليوم والشهر، وهو مفيد لمعرفة متى يصادف عيد ميلادك أو مناسبتك يوم عطلة.',
      'السنة الكبيسة تقبل القسمة على 4، إلا سنوات القرون فلا تكون كبيسة إلا إذا قبلت القسمة على 400، مثل 2000 (كبيسة) و1900 (عادية).'
    ],
    examples: [
      `<strong>رأس السنة:</strong> ${e.fmt(a.t)} هو اليوم رقم ${a.doy} من ${a.total}، ويقع في الأسبوع ${a.week} من سنة ${a.weekYear} بحسب ISO لأن الأسبوع يُنسب إلى السنة التي فيها أغلب أيامه.`,
      `<strong>يوم ميلاد:</strong> من وُلد في ${e.fmtShort(b.t)} وُلد يوم ${b.name}، وكان ترتيب ذلك اليوم ${b.doy} في سنته.`,
      `<strong>يوم نادر:</strong> ${e.fmtShort(c.t)} يصادف يوم ${c.name}، ولا يتكرر هذا التاريخ إلا في السنوات الكبيسة: ${leapList}.`,
      `<strong>آخر يوم في السنة:</strong> ${e.fmtShort(d.t)} هو اليوم رقم ${d.doy} من ${d.total}، أي لم يبقَ من سنة 2026 شيء بعده. ومطلع سنة 2000، ${e.fmtShort(f.t)}، كان يوم ${f.name}.`
    ],
    tips: [
      'لحساب عدد الأيام بين تاريخين استعمل <a href="date-diff.html">حاسبة الفرق بين تاريخين</a>.',
      'لمعرفة العمر بالأيام والأشهر استعمل <a href="age-calculator.html">حاسبة العمر</a>.',
      'للتاريخ الهجري استعمل <a href="hijri-converter.html">محوّل التاريخ الهجري</a>، ثم ضع التاريخ الميلادي الناتج هنا.',
      'أسماء الأشهر في الأردن وبلاد الشام: كانون الثاني (يناير)، شباط (فبراير)، آذار (مارس)، نيسان (أبريل)، أيار (مايو)، حزيران (يونيو)، تموز (يوليو)، آب (أغسطس)، أيلول (سبتمبر)، تشرين الأول (أكتوبر)، تشرين الثاني (نوفمبر)، كانون الأول (ديسمبر).'
    ],
    faqs: [
      ['كيف أعرف يوم الأسبوع لتاريخ ما؟', `اكتب التاريخ الميلادي في الحقل فيظهر اسم اليوم فوراً. مثال: ${e.fmtShort(a.t)} يصادف يوم ${a.name}.`],
      ['في أي يوم وُلدت؟', `اكتب تاريخ ميلادك الميلادي وسترى اليوم. مثال: من وُلد في ${e.fmtShort(b.t)} وُلد يوم ${b.name}.`],
      ['لماذا يتغير يوم عيد الميلاد كل سنة؟', 'لأن السنة العادية 365 يوماً، أي 52 أسبوعاً ويوم واحد، فينتقل التاريخ يوماً واحداً في الأسبوع كل سنة، ويومين بعد شباط في السنة الكبيسة.'],
      ['ما هي السنة الكبيسة؟', 'هي السنة التي فيها 29 شباط، وتكون كبيسة إذا قبلت القسمة على 4، إلا سنوات القرون فيجب أن تقبل القسمة على 400. لذلك 2000 كبيسة و1900 ليست كبيسة.'],
      ['هل تعمل الأداة مع التاريخ الهجري؟', 'لا، هذه الأداة للتقويم الميلادي. للتاريخ الهجري استعمل محوّل التاريخ الهجري في الموقع، ثم أدخل التاريخ الميلادي الناتج هنا.']
    ]
  };
};

P.week = (e) => {
  const a = e.weekInfo('2026-12-26'), b = e.weekInfo('2027-01-01'), c = e.weekInfo('2027-01-04'), g = e.weekRange(2027, 20);
  return {
    slug: 'week-number', icon: '🗓️', bg: '#dcfce7',
    title: 'رقم الأسبوع في السنة: كم أسبوع نحن فيه؟ | أدواتي',
    h1: 'رقم الأسبوع في السنة',
    desc: 'اعرف رقم الأسبوع لأي تاريخ بحسب معيار ISO مع بدايته ونهايته، أو اكتب رقم الأسبوع والسنة لتعرف تواريخه.',
    keywords: 'رقم الأسبوع, رقم الأسبوع الحالي, كم رقم الأسبوع, رقم الأسبوع من التاريخ, ISO week number, week number, تاريخ الأسبوع رقم, عدد أسابيع السنة',
    sub: 'رقم الأسبوع لأي تاريخ، أو تواريخ أي أسبوع من السنة',
    disclaimer: 'الترقيم هنا بحسب معيار ISO 8601. بعض الجهات تستعمل ترقيماً مختلفاً، فتأكد من نظام الجهة التي تتعامل معها.',
    inputs: `<div class="tabs"><button type="button" class="tab active" data-mode="date">من تاريخ</button><button type="button" class="tab" data-mode="week">من رقم أسبوع</button></div>
<div class="section active" id="secDate"><div class="row">${dateInput('fDate', 'التاريخ')}</div></div>
<div class="section" id="secWeek"><div class="row">${numInput('fWeek', 'رقم الأسبوع', 'مثال: 20')}${numInput('fYear', 'السنة', 'مثال: 2027')}</div></div>`,
    howto: [
      'في معيار ISO 8601 يبدأ الأسبوع يوم الاثنين وينتهي يوم الأحد.',
      'الأسبوع الأول من السنة هو الذي يضم أول يوم خميس، أي الأسبوع الذي فيه 4 كانون الثاني دائماً.',
      'لذلك قد ينتمي أول أيام كانون الثاني إلى الأسبوع الأخير من السنة السابقة، وقد ينتمي آخر أيام كانون الأول إلى الأسبوع الأول من السنة التالية.',
      'السنة فيها 52 أسبوعاً في الغالب و53 أسبوعاً في بعض السنوات، وهي السنوات التي يكون أول يوم فيها خميساً، أو السنة الكبيسة التي يكون أول يوم فيها أربعاء.',
      'نعرض أيضاً الترقيم الذي يبدأ بالأحد ويجعل الأسبوع الأول هو الذي فيه أول كانون الثاني، وهو الترقيم الافتراضي في دالة WEEKNUM في برنامج إكسل.'
    ],
    examples: [
      `<strong>اليوم:</strong> ${e.fmt(a.t)} يقع في الأسبوع ${a.week} من سنة ${a.year}، ويمتد الأسبوع من ${e.fmt(a.start)} إلى ${e.fmt(a.end)}.`,
      `<strong>بين سنتين:</strong> ${e.fmt(b.t)} هو في الأسبوع ${b.week} من سنة ${b.year} بحسب ISO (لأن سنة ${b.year} فيها ${b.weeks} أسبوعاً)، لكنه في الأسبوع ${b.us} بترقيم إكسل.`,
      `<strong>بداية الأسبوع الأول:</strong> ${e.fmt(c.t)} هو أول أيام الأسبوع ${c.week} من سنة ${c.year}.`,
      `<strong>من الرقم إلى التاريخ:</strong> الأسبوع 20 من سنة 2027 يبدأ ${e.fmt(g.start)} وينتهي ${e.fmt(g.end)}.`
    ],
    tips: [
      'في الجداول الدراسية والمشاريع اتفق مع زملائك على نظام الترقيم قبل استعمال الأرقام، لأن النظامين قد يعطيان رقمين مختلفين لنفس اليوم.',
      'لحساب المدة بين تاريخين بالأيام والأسابيع استعمل <a href="date-diff.html">حاسبة الفرق بين تاريخين</a>.',
      'لخطة أسبوعية بأيام العمل فقط استعمل <a href="jo/tools/working-days/">حاسبة أيام العمل</a>.',
      'عدّاد المناسبات في <a href="jo/tools/event-countdown/">العدّ التنازلي</a> يعرض لك الأيام المتبقية على موعد مهم.'
    ],
    faqs: [
      ['كم رقم الأسبوع اليوم؟', `اكتب تاريخ اليوم أو اتركه كما هو في الحقل وسيظهر الرقم فوراً. مثال: ${e.fmtShort(a.t)} هو الأسبوع ${a.week} من سنة ${a.year}.`],
      ['كم أسبوعاً في السنة؟', `في الغالب 52 أسبوعاً، وبعض السنوات 53 أسبوعاً بحسب ISO. مثال: سنة 2026 فيها ${e.isoWeeksInYear(2026)} أسبوعاً وسنة 2027 فيها ${e.isoWeeksInYear(2027)} أسبوعاً.`],
      ['لماذا يكون 1 كانون الثاني أحياناً في الأسبوع 53؟', `لأن الأسبوع الأول يجب أن يضم أول يوم خميس من السنة. ${e.fmtShort(b.t)} يوم جمعة، فهو يتبع الأسبوع الأخير من سنة ${b.year}.`],
      ['من أي يوم يبدأ الأسبوع؟', 'في معيار ISO يبدأ الأسبوع يوم الاثنين. في كثير من الدول العربية يبدأ الأسبوع الدراسي أو العملي بالأحد أو السبت، لذلك نعرض أيضاً ترقيماً يبدأ بالأحد.'],
      ['كيف أعرف تواريخ أسبوع معيّن؟', `افتح تبويب «من رقم أسبوع» واكتب الرقم والسنة. مثال: الأسبوع 20 من سنة 2027 يبدأ ${e.fmtShort(g.start)} وينتهي ${e.fmtShort(g.end)}.`]
    ]
  };
};

P.add = (e) => {
  const s = e.pIso('2026-12-26'), r90 = e.addCal(s, 1, 0, 0, 0, 90), r1m = e.addCal(e.pIso('2027-01-31'), 1, 0, 1, 0, 0), r6 = e.addCal(s, 1, 0, 6, 0, 0);
  const m = e.addCal(e.pIso('2027-03-15'), -1, 0, 0, 2, 3), l = e.addCal(e.pIso('2028-02-29'), 1, 1, 0, 0, 0);
  const t100 = e.addCal(s, 1, 0, 0, 0, 100);
  return {
    slug: 'add-days', icon: '➕', bg: '#fef3c7',
    title: 'إضافة أيام أو أشهر إلى تاريخ وطرحها | أدواتي',
    h1: 'إضافة أيام أو أسابيع أو أشهر إلى تاريخ',
    desc: 'احسب التاريخ بعد 30 أو 90 أو 100 يوم من أي تاريخ، أو قبله، بإضافة أو طرح أيام وأسابيع وأشهر وسنوات.',
    keywords: 'إضافة أيام إلى تاريخ, طرح أيام من تاريخ, بعد 90 يوم من اليوم, حساب تاريخ بعد عدد أيام, تاريخ بعد 30 يوم, تاريخ قبل 100 يوم, جمع أشهر إلى تاريخ',
    sub: 'اكتب تاريخ البداية والمدة لتعرف التاريخ الناتج ويومه',
    disclaimer: 'أداة حسابية للأيام التقويمية (كل الأيام بما فيها العطل). لحساب أيام العمل فقط استعمل حاسبة أيام العمل.',
    inputs: `<div class="row">${dateInput('fDate', 'تاريخ البداية')}<div><label for="fOp">العملية</label><select id="fOp"><option value="add">إضافة (+)</option><option value="sub">طرح (−)</option></select></div></div>
<div class="row">${numInput('fY', 'سنوات', '0')}${numInput('fM', 'أشهر', '0')}</div><div class="row">${numInput('fW', 'أسابيع', '0')}${numInput('fD', 'أيام', '0')}</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">${[7, 14, 30, 60, 90, 180, 365].map(n => `<button type="button" data-add="${n}" style="padding:7px 12px;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--text);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;">${n} يوماً</button>`).join('')}</div>`,
    howto: [
      'نضيف السنوات والأشهر أولاً: نزيد رقم الشهر بالعدد المطلوب ونحافظ على رقم اليوم قدر الإمكان.',
      'إذا لم يوجد اليوم نفسه في الشهر الناتج ننتقل إلى آخر يوم فيه، فإضافة شهر إلى 31 كانون الثاني تعطي آخر يوم من شباط.',
      'بعد ذلك نضيف الأسابيع والأيام، وكل أسبوع يساوي 7 أيام.',
      'لا نحسب يوم البداية نفسه، فاليوم التالي له هو اليوم الأول عند الإضافة، واليوم السابق له هو اليوم الأول عند الطرح.',
      'نعرض اسم اليوم الناتج وعدد الأيام الفعلية بين التاريخين وبعده أو قبله عن اليوم.'
    ],
    examples: [
      `<strong>بعد 90 يوماً:</strong> من ${e.fmt(s)} نصل إلى ${e.fmt(r90)}.`,
      `<strong>بعد 100 يوم:</strong> من ${e.fmtShort(s)} نصل إلى ${e.fmt(t100)}.`,
      `<strong>نهاية الشهر:</strong> 31 كانون الثاني 2027 + شهر واحد = ${e.fmt(r1m)}، لأن شباط 2027 فيه 28 يوماً فقط.`,
      `<strong>ستة أشهر:</strong> ${e.fmtShort(s)} + 6 أشهر = ${e.fmt(r6)}.`,
      `<strong>الطرح:</strong> 15 آذار 2027 − أسبوعين و3 أيام = ${e.fmt(m)}.`,
      `<strong>السنة الكبيسة:</strong> 29 شباط 2028 + سنة واحدة = ${e.fmt(l)}، لأن 2029 ليست كبيسة.`
    ],
    tips: [
      'لإضافة أيام عمل فقط (بدون الجمعة والسبت والعطل) استعمل <a href="jo/tools/working-days/">حاسبة أيام العمل</a>.',
      'لمعرفة عدد الأيام بين تاريخين موجودين استعمل <a href="date-diff.html">حاسبة الفرق بين تاريخين</a>.',
      'اضغط أحد أزرار المدد السريعة (7، 30، 90 يوماً...) لتجربة مدد شائعة في ثانية.',
      'عند تحديد موعد تسليم أو مهلة تحقق من طريقة الاحتساب في العقد أو التعليمات، لأن بعض الجهات تحتسب يوم البداية أو تستثني العطل.'
    ],
    faqs: [
      ['كيف أعرف التاريخ بعد 90 يوماً من اليوم؟', `اترك تاريخ البداية على اليوم واضغط زر 90 يوماً. مثال: من ${e.fmtShort(s)} بعد 90 يوماً هو ${e.fmt(r90)}.`],
      ['هل يُحسب يوم البداية؟', 'لا، لا نحسب يوم البداية نفسه. اليوم التالي له هو اليوم الأول عند الإضافة، واليوم السابق له هو اليوم الأول عند الطرح.'],
      ['ماذا يحدث عند إضافة شهر إلى 31 كانون الثاني؟', `ننتقل إلى آخر يوم في الشهر الناتج لأن اليوم 31 غير موجود في شباط. مثال: 31 كانون الثاني 2027 + شهر = ${e.fmtShort(r1m)}.`],
      ['كيف أطرح أيام من تاريخ؟', 'اختر «طرح» من قائمة العملية ثم اكتب المدة. يمكنك طرح سنوات وأشهر وأسابيع وأياماً معاً.'],
      ['هل تحسب الأداة العطل وأيام العمل؟', 'لا، هذه الأداة تحسب الأيام التقويمية كلها. لاستثناء الجمعة والسبت والعطل استعمل حاسبة أيام العمل في الموقع.']
    ]
  };
};

P.work = (e) => {
  const a = e.pIso('2027-01-01'), b = e.pIso('2027-01-31');
  const none = e.parseHols(''), one = e.parseHols('2027-01-14');
  const r1 = e.countWork(a, b, 'fs', none.set, true), r2 = e.countWork(a, b, 'fs', one.set, true), r3 = e.countWork(e.pIso('2027-01-03'), e.pIso('2027-01-07'), 'fs', none.set, true), r3b = e.countWork(e.pIso('2027-01-03'), e.pIso('2027-01-07'), 'ss', none.set, true), r4 = e.countWork(e.pIso('2027-01-03'), e.pIso('2027-01-07'), 'fs', none.set, false);
  const s = e.pIso('2027-01-03'), w10 = e.addWork(s, 10, 1, 'fs', none.set), w10h = e.addWork(s, 10, 1, 'fs', e.parseHols('2027-01-05').set);
  return {
    slug: 'working-days', icon: '💼', bg: '#fee2e2',
    title: 'حاسبة أيام العمل بين تاريخين مع العطل | أدواتي',
    h1: 'حاسبة أيام العمل بين تاريخين',
    desc: 'احسب عدد أيام العمل بين تاريخين مع اختيار عطلة نهاية الأسبوع وخصم العطل، أو اعرف التاريخ بعد عدد من أيام العمل.',
    keywords: 'حاسبة أيام العمل, عدد أيام العمل بين تاريخين, حساب أيام الدوام, كم يوم عمل في الشهر, تاريخ بعد 10 أيام عمل, أيام العمل بدون الجمعة والسبت, استثناء العطل الرسمية',
    sub: 'عدد أيام العمل بين تاريخين، أو التاريخ بعد عدد من أيام العمل',
    disclaimer: 'أداة حسابية: لا تحدد العطل الرسمية ولا تطبّق قانوناً أو عقداً بعينه. اكتب العطل بنفسك وتحقق من طريقة الاحتساب لدى جهتك.',
    inputs: `<div class="tabs"><button type="button" class="tab active" data-mode="between">بين تاريخين</button><button type="button" class="tab" data-mode="add">بعد عدد أيام عمل</button></div>
<div class="section active" id="secBetween"><div class="row">${dateInput('fA', 'من تاريخ')}${dateInput('fB', 'إلى تاريخ')}</div>
<div class="switch-row" style="border-bottom:none;padding-bottom:0;"><label for="fIncl" style="margin:0;">احتسب يوم البداية</label><label class="switch"><input type="checkbox" id="fIncl" checked><span class="slider"></span></label></div></div>
<div class="section" id="secAdd"><div class="row">${dateInput('fS', 'تاريخ البداية')}${numInput('fN', 'عدد أيام العمل', 'مثال: 10')}</div>
<label for="fDir">الاتجاه</label><select id="fDir"><option value="fwd">بعد تاريخ البداية</option><option value="back">قبل تاريخ البداية</option></select></div>
${WK_BLOCK}${HOLS_BLOCK}`,
    howto: [
      'نمرّ على كل يوم في الفترة، ونستبعد أيام عطلة الأسبوع التي تختارها، ثم نستبعد العطل التي كتبتها.',
      'الخيار الافتراضي هو الجمعة والسبت، ويمكنك تغييره إلى السبت والأحد أو الجمعة فقط أو بدون عطلة.',
      'في وضع «بين تاريخين» نحتسب يوم البداية ويوم النهاية معاً، ويمكنك إلغاء احتساب يوم البداية بإطفاء المفتاح.',
      'في وضع «بعد عدد أيام عمل» نبدأ العدّ من اليوم التالي لتاريخ البداية، ونتجاوز أيام العطلة حتى نصل إلى العدد المطلوب.',
      'العطلة التي تصادف عطلة الأسبوع لا تُخصم مرتين، ونعرض لك عدد العطل التي خُصمت فعلاً.'
    ],
    examples: [
      `<strong>شهر كامل:</strong> من 1 إلى 31 كانون الثاني 2027 فيه ${r1.cal} يوماً، منها ${r1.wend} أيام عطلة (الجمعة والسبت) فيبقى ${r1.work} يوم عمل.`,
      `<strong>مع عطلة إضافية:</strong> إذا أضفت 14 كانون الثاني 2027 (يوم خميس) كعطلة افتراضية يصبح الناتج ${r2.work} يوم عمل.`,
      `<strong>اختيار عطلة الأسبوع:</strong> من الأحد 3 إلى الخميس 7 كانون الثاني 2027 يوجد ${r3.work} أيام عمل إذا كانت العطلة الجمعة والسبت، و${r3b.work} أيام فقط إذا كانت العطلة السبت والأحد لأن الأحد 3 كانون الثاني يصبح عطلة.`,
      `<strong>بدون يوم البداية:</strong> في الفترة نفسها (من الأحد 3 إلى الخميس 7 كانون الثاني) ينزل الناتج من ${r3.work} إلى ${r4.work} إذا أطفأت مفتاح «احتسب يوم البداية».`,
      `<strong>بعد 10 أيام عمل:</strong> من ${e.fmt(s)} نصل إلى ${e.fmt(w10.t)} بعد تجاوز ${w10.wend} من أيام الجمعة والسبت. وإذا كان ${e.fmtShort(e.pIso('2027-01-05'))} عطلة افتراضية فنصل إلى ${e.fmt(w10h.t)}.`
    ],
    tips: [
      'اكتب العطل الرسمية من مصدر موثوق لديك، وللاطلاع على قائمة عامة راجع صفحة <a href="jo/holidays/">العطل الرسمية</a> ثم تحقق منها.',
      'إذا كانت جهتك تعمل ستة أيام في الأسبوع اختر «الجمعة فقط»، وإذا كانت تعمل سبعة أيام اختر «لا توجد».',
      'للمدد التقويمية العادية (بدون استثناء العطل) استعمل <a href="jo/tools/add-days/">إضافة أيام إلى تاريخ</a>.',
      'لحساب أجر الساعة أو قيمة وقتك بعد معرفة عدد أيام العمل جرّب <a href="jo/tools/hourly-wage/">حاسبة أجر الساعة</a>.'
    ],
    faqs: [
      ['كيف أحسب أيام العمل بين تاريخين؟', `اكتب تاريخ البداية والنهاية واختر عطلة الأسبوع. مثال: من 1 إلى 31 كانون الثاني 2027 يوجد ${r1.work} يوم عمل عند اعتماد الجمعة والسبت عطلة.`],
      ['هل يُحتسب يوم البداية ويوم النهاية؟', 'نعم، الخيار الافتراضي يحتسب اليومين معاً إن لم يكونا عطلة. يمكنك إطفاء مفتاح «احتسب يوم البداية» فيبدأ العدّ من اليوم التالي.'],
      ['كيف أضيف العطل الرسمية؟', 'اكتب كل عطلة في سطر مستقل بصيغة 2027-01-14 أو 14/1/2027. التواريخ التي تقع خارج الفترة أو في عطلة الأسبوع لا تؤثر في النتيجة.'],
      ['كيف أعرف التاريخ بعد 10 أيام عمل؟', `افتح تبويب «بعد عدد أيام عمل» واكتب 10. مثال: من ${e.fmt(s)} بعد 10 أيام عمل هو ${e.fmt(w10.t)} عند اعتماد الجمعة والسبت عطلة.`],
      ['هل تكفي الأداة لمعرفة مدة قانونية أو تعاقدية؟', 'لا، هي أداة حسابية فقط. لا نحدد العطل ولا نطبّق قانوناً أو عقداً بعينه، فارجع إلى نص العقد أو الجهة الرسمية لمعرفة طريقة الاحتساب.']
    ]
  };
};

const SHARED_HEAD = (p) => {
  const url = `https://adawati.space/jo/tools/${p.slug}/`;
  const og = `https://adawati.space/og/jo_tools_${p.slug}.png`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Adawati', item: 'https://adawati.space/' },
        { '@type': 'ListItem', position: 2, name: 'أدوات الأردن', item: 'https://adawati.space/jo/' },
        { '@type': 'ListItem', position: 3, name: p.h1, item: url }] },
      { '@type': 'WebApplication', name: p.h1, url, description: p.desc, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: 'ar-JO', dateModified: TODAY, offers: { '@type': 'Offer', price: '0', priceCurrency: 'JOD' } },
      { '@type': 'FAQPage', mainEntity: p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }
    ]
  };
  const t = p.title.replace(' | أدواتي', ' | أدواتي');
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"><script>(function(){try{var d=document.documentElement,s=localStorage,l=s.getItem("lang");if(s.getItem("dark")==="1")d.classList.add("dark");if(/^(ar|fr|es|de|ru|en)$/.test(l)&&l!==(d.lang||"en").slice(0,2)&&!/^[/](ar|fr|es|de|ru)[/]/.test(location.pathname)){d.classList.add("i18n-wait");setTimeout(function(){d.classList.remove("i18n-wait")},2500)}}catch(e){}})()</script><style>html.i18n-wait body{visibility:hidden}</style>
<link rel="preload" as="font" type="font/woff2" href="../../../fonts/cairo-latin.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="../../../fonts/cairo-arabic.woff2" crossorigin>
<base href="https://adawati.space/">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-97DQT5FHPF"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-97DQT5FHPF');</script>
<script>try{(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=(localStorage.getItem("adawati_ad_consent")==="personalized")?0:1;}catch(e){}</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3337905412116301" crossorigin="anonymous"></script>
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<link rel="icon" href="/icon-192.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#2563eb">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>${t}</title>
<meta name="description" content="${p.desc}">
<meta name="keywords" content="${p.keywords}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="x-default" href="https://adawati.space/">
<link rel="alternate" hreflang="ar" href="${url}">
<link rel="alternate" hreflang="ar-JO" href="${url}">
<meta property="og:title" content="${p.h1}">
<meta property="og:description" content="${p.desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${og}">
<meta name="twitter:title" content="${p.h1}">
<meta name="twitter:description" content="${p.desc}">
<script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
</script>
<link rel="stylesheet" href="../../../style.css?v=5">
</head>`;
};

const relCard = (list) => `<!--related--><div class="card" style="margin-top:16px;"><h2 style="font-size:17px;font-weight:700;margin-bottom:10px;">🔗 أدوات ذات صلة</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;">${list.map(([h, i, t]) => `<a href="${h}" style="display:flex;gap:8px;align-items:center;padding:10px 12px;border:1px solid var(--border);border-radius:10px;text-decoration:none;color:var(--text);font-size:14px;font-weight:600;"><span>${i}</span><span>${t}</span></a>`).join('')}</div></div><!--/related-->`;

const P_STYLE = 'font-size:14px;color:var(--text-muted);line-height:1.9;';
const CARD_H = 'font-size:17px;font-weight:700;margin-bottom:10px;';

function page(key, p, engSrc, uiSrc) {
  const faqHtml = p.faqs.map(([q, a]) => `    <details style="margin-top:10px;">
      <summary style="font-weight:700;cursor:pointer;font-size:14px;">${q}</summary>
      <p style="margin-top:8px;font-size:14px;color:var(--text-muted);line-height:1.7;">${a}</p>
    </details>`).join('\n');
  return `${SHARED_HEAD(p)}
<body>
<nav class="navbar"><div class="nav-container">
  <a href="jo/" class="nav-brand">Adawati 🇯🇴</a>
  <div class="nav-links">
    <a href="jo/">أدوات الأردن</a>
    <a href="/">عالمي</a>
  </div>
</div></nav>

<main><div class="tool-page">
  <div class="page-header"><a href="jo/">→ العودة لأدوات الأردن</a></div>

  <div class="card">
    <div class="card-icon" style="background:${p.bg};">${p.icon}</div>
    <h1 class="card-title">${p.h1} ${p.icon}</h1>
    <div class="card-subtitle">${p.sub}</div>
    <div class="divider"></div>
    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:var(--radius-sm);padding:10px 14px;font-size:13px;color:#92400e;line-height:1.7;margin-bottom:14px;">⚠️ ${p.disclaimer}</div>

    ${p.inputs}
    <div id="rErr" style="display:none;margin-top:14px;padding:10px 14px;background:#fef2f2;border:1px solid #fecaca;border-radius:var(--radius-sm);font-size:13px;color:#991b1b;line-height:1.7;"></div>
    <div id="rBox" style="display:none;margin-top:20px;">
      <div class="result-box show" style="margin-top:0;">
        <div class="result-value" id="rMain" style="font-size:clamp(24px,7vw,40px);"></div>
        <div class="result-label" id="rLbl">النتيجة</div>
      </div>
      <div id="rExtra" style="margin-top:12px;"></div>
      <div style="margin-top:12px;padding:12px;background:var(--surface-2);border-radius:var(--radius-sm);font-size:13px;line-height:1.9;">
        <strong>كيف حُسب الرقم؟</strong><br>
        <span id="rExplain"></span>
      </div>
      <button type="button" id="expBtn" data-i18n="export_img_btn" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;padding:13px;background:linear-gradient(135deg,#2563eb,#7c3aed);border:none;border-radius:12px;font-size:15px;font-weight:800;font-family:inherit;cursor:pointer;color:#fff;box-shadow:0 4px 14px rgba(37,99,235,0.28);">📸 صدّر النتيجة كصورة</button>
    </div>
  </div>

  <div class="card" style="margin-top:16px;">
    <h2 style="${CARD_H}">💡 كيف نحسب؟</h2>
    <ul style="${P_STYLE}padding-inline-start:20px;">
${p.howto.map(x => `      <li>${x}</li>`).join('\n')}
    </ul>
  </div>
  <div class="card" style="margin-top:16px;">
    <h2 style="${CARD_H}">🎯 أمثلة محسوبة</h2>
${p.examples.map(x => `    <p style="${P_STYLE}margin-bottom:8px;">${x}</p>`).join('\n')}
  </div>
  <div class="card" style="margin-top:16px;">
    <h2 style="${CARD_H}">✅ نصائح للاستفادة</h2>
    <ul style="${P_STYLE}padding-inline-start:20px;">
${p.tips.map(x => `      <li>${x}</li>`).join('\n')}
    </ul>
  </div>

  <div class="card" style="margin-top:16px;">
    <div class="card-title" style="font-size:15px;">❓ أسئلة شائعة</div>
${faqHtml}
  </div>

  <div data-install-cta="حمّل تطبيق Adawati مجانًا واحتفظ بأدواتك المفضلة في جيبك" data-install-placement="newtool"></div>

${relCard(RELATED[key])}
</div></main>

<footer class="footer" style="padding:28px;">
  <div style="max-width:1160px;margin:0 auto;">
    <div class="footer-links"><a href="about.html">من نحن</a><a href="contact.html">تواصل</a><a href="jo/">أدوات الأردن</a></div>
    <div class="footer-copy-simple">© 2026 أدواتي</div>
  </div>
</footer>

<script id="eng">
${(CORE + engSrc).trim()}
</script>
<script>
${(COMMON_UI + uiSrc).trim()}
</script>
<script src="i18n-lang-ar.js?v=4" defer></script>
<script src="i18n.js?v=82" defer></script>
<script src="jo-share.js?v=5" defer></script>
<script>
(function () {
  function fix(s) {
    s = s.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; })
         .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; })
         .replace(/[٫،]/g, '.')
         .replace(/,(?=\\d{1,2}$)/, '.').replace(/,/g, '');
    return s.replace(/[^0-9.\\-]/g, '');
  }
  function h(e) {
    var t = e.target;
    if (!t || t.tagName !== 'INPUT' || !t.hasAttribute('data-num')) return;
    var v = fix(t.value);
    if (v !== t.value) t.value = v;
  }
  document.addEventListener('input', h, true);
  document.addEventListener('change', h, true);
})();
</script>
</body></html>
`;
}

const CONF = {
  dow: ['dow'], week: ['week'], add: ['add'], work: ['work']
};

if (require.main === module) {
  for (const key of Object.keys(CONF)) {
    const eng = ENG[key];
    const ctx = mkCtx(ENG.dow, ENG.week, ENG.add, ENG.work);
    const p = P[key](ctx);
    const html = page(key, p, eng, UI[key]);
    const dir = path.join(OUT, 'jo', 'tools', p.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    console.log('wrote', path.join('jo/tools', p.slug, 'index.html'), html.length);
  }
}

module.exports = { CORE, ENG, mkCtx };
