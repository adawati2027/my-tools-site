(function(){
'use strict';
var SC=document.currentScript,CFG=null;
try{CFG=JSON.parse(SC.getAttribute('data-cs'))}catch(e){}
if(!CFG||!CFG.results||!CFG.results.length)return;

var W=1080,H=1350,FONT="Cairo,'Segoe UI',Tahoma,Arial,sans-serif";
var T={
ar:{ins:'خذ حاسباتك معك في تطبيق Adawati (أدواتي) المجاني:',btn:'شارك نتيجتك 📤',hint:'أرسل نتيجتك لصديق، وتحدَّه أن يحسب نتيجته ويقارنها بنتيجتك.',nameL:'اسمك (اختياري)',nameP:'مثال: أحمد',nat:'مشاركة',wa:'واتساب',copy:'نسخ الرابط',save:'حفظ الصورة',busy:'جارٍ تجهيز البطاقة…',copied:'تم نسخ الرابط ✓',saved:'تم حفظ الصورة ✓',err:'تعذّر إنشاء البطاقة',alt:'بطاقة نتيجتك',friend:'صديقك',
 bannerA:'عمر صديقك {v} — احسب عمرك وقارن',bannerAN:'عمر {n}: {v} — احسب عمرك وقارن',banner:'صديقك حصل على {v} — احسب نتيجتك وقارن',bannerN:'نتيجة {n}: {v} — احسب نتيجتك وقارن',go:'احسب نتيجتك',
 cmpHi:'مقارنةً بنتيجة {w}، نتيجتك أعلى بمقدار {d} 🎉',cmpLo:'مقارنةً بنتيجة {w}، نتيجتك أقل بمقدار {d}',cmpTie:'تعادلتما! نتيجتكما {v} 🤝',cmpDiff:'الفرق بين نتيجتك ونتيجة {w}: {d}',
 mine:'نتيجتي',mineN:'نتيجة {n}',chal:'احسب نتيجتك وقارنها بنتيجتي',cta:'حمّل تطبيق Adawati (أدواتي)',shareT:'نتيجتي في «{t}»: {v}. احسب نتيجتك وقارنها بنتيجتي على Adawati:'},
en:{ins:'Keep your calculators in the free Adawati (أدواتي) app:',btn:'Share your result 📤',hint:'Send your result to a friend and challenge them to calculate theirs and compare.',nameL:'Your name (optional)',nameP:'e.g. Sam',nat:'Share',wa:'WhatsApp',copy:'Copy link',save:'Save image',busy:'Preparing the card…',copied:'Link copied ✓',saved:'Image saved ✓',err:'Could not create the card',alt:'Your result card',friend:'your friend',
 bannerA:'Your friend is {v} — calculate your age and compare',bannerAN:'{n} is {v} — calculate your age and compare',banner:'Your friend got {v} — calculate yours and compare',bannerN:'{n}’s result: {v} — calculate yours and compare',go:'Calculate mine',
 cmpHi:'Compared with {w}’s result, yours is higher by {d} 🎉',cmpLo:'Compared with {w}’s result, yours is lower by {d}',cmpTie:'It’s a tie! You both got {v} 🤝',cmpDiff:'Difference between your result and {w}’s: {d}',
 mine:'My result',mineN:'Result by {n}',chal:'Calculate yours and compare with mine',cta:'Get the Adawati (أدواتي) app',shareT:'My result in “{t}”: {v}. Calculate yours and compare with mine on Adawati:'},
fr:{ins:'Gardez vos calculateurs dans l’appli gratuite Adawati (أدواتي) :',btn:'Partager votre résultat 📤',hint:'Envoyez votre résultat à un ami et défiez-le de calculer le sien pour comparer.',nameL:'Votre prénom (facultatif)',nameP:'ex. Sam',nat:'Partager',wa:'WhatsApp',copy:'Copier le lien',save:'Enregistrer l’image',busy:'Préparation de la carte…',copied:'Lien copié ✓',saved:'Image enregistrée ✓',err:'Impossible de créer la carte',alt:'Votre carte de résultat',friend:'votre ami',
 bannerA:'Votre ami a {v} — calculez votre âge et comparez',bannerAN:'{n} a {v} — calculez votre âge et comparez',banner:'Votre ami a obtenu {v} — calculez le vôtre et comparez',bannerN:'Résultat de {n} : {v} — calculez le vôtre et comparez',go:'Calculer le mien',
 cmpHi:'Par rapport au résultat de {w}, le vôtre est plus élevé de {d} 🎉',cmpLo:'Par rapport au résultat de {w}, le vôtre est plus bas de {d}',cmpTie:'Égalité ! Vous avez tous les deux {v} 🤝',cmpDiff:'Écart entre votre résultat et celui de {w} : {d}',
 mine:'Mon résultat',mineN:'Résultat de {n}',chal:'Calculez le vôtre et comparez avec le mien',cta:'Téléchargez l’appli Adawati (أدواتي)',shareT:'Mon résultat pour « {t} » : {v}. Calculez le vôtre et comparez avec le mien sur Adawati :'},
es:{ins:'Lleva tus calculadoras en la app gratuita Adawati (أدواتي):',btn:'Comparte tu resultado 📤',hint:'Envía tu resultado a un amigo y rétalo a calcular el suyo y comparar.',nameL:'Tu nombre (opcional)',nameP:'p. ej. Sam',nat:'Compartir',wa:'WhatsApp',copy:'Copiar enlace',save:'Guardar imagen',busy:'Preparando la tarjeta…',copied:'Enlace copiado ✓',saved:'Imagen guardada ✓',err:'No se pudo crear la tarjeta',alt:'Tu tarjeta de resultado',friend:'tu amigo',
 bannerA:'Tu amigo tiene {v} — calcula tu edad y compara',bannerAN:'{n} tiene {v} — calcula tu edad y compara',banner:'Tu amigo obtuvo {v} — calcula el tuyo y compara',bannerN:'Resultado de {n}: {v} — calcula el tuyo y compara',go:'Calcular el mío',
 cmpHi:'Comparado con el resultado de {w}, el tuyo es mayor por {d} 🎉',cmpLo:'Comparado con el resultado de {w}, el tuyo es menor por {d}',cmpTie:'¡Empate! Los dos tienen {v} 🤝',cmpDiff:'Diferencia entre tu resultado y el de {w}: {d}',
 mine:'Mi resultado',mineN:'Resultado de {n}',chal:'Calcula el tuyo y compáralo con el mío',cta:'Descarga la app Adawati (أدواتي)',shareT:'Mi resultado en «{t}»: {v}. Calcula el tuyo y compáralo con el mío en Adawati:'},
de:{ins:'Deine Rechner in der kostenlosen Adawati-App (أدواتي):',btn:'Ergebnis teilen 📤',hint:'Schick dein Ergebnis einem Freund und fordere ihn heraus, seins zu berechnen und zu vergleichen.',nameL:'Dein Name (optional)',nameP:'z. B. Sam',nat:'Teilen',wa:'WhatsApp',copy:'Link kopieren',save:'Bild speichern',busy:'Karte wird erstellt…',copied:'Link kopiert ✓',saved:'Bild gespeichert ✓',err:'Karte konnte nicht erstellt werden',alt:'Deine Ergebniskarte',friend:'deinem Freund',
 bannerA:'Dein Freund ist {v} alt — berechne dein Alter und vergleiche',bannerAN:'{n} ist {v} alt — berechne dein Alter und vergleiche',banner:'Dein Freund hat {v} — berechne deins und vergleiche',bannerN:'Ergebnis von {n}: {v} — berechne deins und vergleiche',go:'Meins berechnen',
 cmpHi:'Im Vergleich zum Ergebnis von {w} ist deins um {d} höher 🎉',cmpLo:'Im Vergleich zum Ergebnis von {w} ist deins um {d} niedriger',cmpTie:'Gleichstand! Ihr habt beide {v} 🤝',cmpDiff:'Unterschied zwischen deinem Ergebnis und dem von {w}: {d}',
 mine:'Mein Ergebnis',mineN:'Ergebnis von {n}',chal:'Berechne deins und vergleiche mit meinem',cta:'Lade die Adawati-App (أدواتي) herunter',shareT:'Mein Ergebnis bei „{t}“: {v}. Berechne deins und vergleiche mit meinem auf Adawati:'},
ru:{ins:'Калькуляторы в бесплатном приложении Adawati (أدواتي):',btn:'Поделиться результатом 📤',hint:'Отправь результат другу и предложи ему посчитать свой и сравнить.',nameL:'Твоё имя (по желанию)',nameP:'напр. Саша',nat:'Поделиться',wa:'WhatsApp',copy:'Копировать ссылку',save:'Сохранить картинку',busy:'Готовим карточку…',copied:'Ссылка скопирована ✓',saved:'Картинка сохранена ✓',err:'Не удалось создать карточку',alt:'Твоя карточка с результатом',friend:'друг',
 bannerA:'Твоему другу {v} — посчитай свой возраст и сравни',bannerAN:'Возраст {n}: {v} — посчитай свой и сравни',banner:'Твой друг получил {v} — посчитай свой результат и сравни',bannerN:'Результат {n}: {v} — посчитай свой и сравни',go:'Посчитать мой',
 cmpHi:'Сравнение с результатом ({w}): твой выше на {d} 🎉',cmpLo:'Сравнение с результатом ({w}): твой ниже на {d}',cmpTie:'Ничья! У вас обоих {v} 🤝',cmpDiff:'Разница между твоим результатом и результатом ({w}): {d}',
 mine:'Мой результат',mineN:'Результат: {n}',chal:'Посчитай свой и сравни с моим',cta:'Скачай приложение Adawati (أدواتي)',shareT:'Мой результат в «{t}»: {v}. Посчитай свой и сравни с моим на Adawati:'}
};
var NATIVE=!!window.Capacitor||(navigator.userAgent||'').indexOf('; wv)')>-1;
function lang(){var l=(document.documentElement.lang||'en').slice(0,2);return T[l]?l:'en'}
function tx(){return T[lang()]}
function fmt(s,o){for(var k in o)s=s.split('{'+k+'}').join(o[k]);return s}
function qs(s){try{return document.querySelector(s)}catch(e){return null}}
function ga(n,p){try{if(window.gtag)window.gtag('event',n,p||{})}catch(e){}}
function adwShared(m){try{var e=function(){window.dispatchEvent(new CustomEvent('adw:shared',m?{detail:{method:m}}:undefined))};if(window.__adwFN)return e();window.__adwFN=1;var s=document.createElement('script');s.src='/follow-nudge.js?v=4';s.onload=e;document.head.appendChild(s)}catch(x){}}
function pick(o,l){if(!o)return'';if(typeof o==='string')return o;return o[l]||o.en||''}

/* ---------- number parsing / formatting ---------- */
function normDigits(s){
  var o='';
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c>=0x660&&c<=0x669)o+=String.fromCharCode(c-0x660+48);
    else if(c>=0x6F0&&c<=0x6F9)o+=String.fromCharCode(c-0x6F0+48);
    else if(c===0x66B)o+='.';
    else if(c===0x66C)o+=',';
    else o+=s.charAt(i);
  }
  return o;
}
function tokenToNum(tok){
  var hasD=tok.indexOf('.')>-1,hasC=tok.indexOf(',')>-1;
  if(hasD&&hasC){
    var dec=tok.lastIndexOf('.')>tok.lastIndexOf(',')?'.':',',th=dec==='.'?',':'.';
    return parseFloat(tok.split(th).join('').replace(dec,'.'));
  }
  if(hasC){
    var parts=tok.split(',');
    if(parts.length>2||parts[1].length===3)return parseFloat(parts.join(''));
    return parseFloat(parts[0]+'.'+parts[1]);
  }
  if(hasD&&tok.split('.').length>2)return parseFloat(tok.split('.').join(''));
  return parseFloat(tok);
}
function parseNum(text,which){
  var s=normDigits(String(text||'')),re=/[0-9]+([.,][0-9]+)*/g,m,last=null;
  while((m=re.exec(s))){
    var pre=s.charAt(m.index-1),neg=(pre==='-'||pre===String.fromCharCode(8722));
    var n=tokenToNum(m[0]);if(!isFinite(n))continue;
    last={n:neg?-n:n};
    if(which!=='last')break;
  }
  return last?last.n:null;
}
function round2(n){return Math.round(n*100)/100}
function fmtNum(n){var r=round2(n);return String(r)}
function fmtVal(n,res){
  var u=pick(res.unit,lang()),s=fmtNum(n);
  if(!u)return s;
  return u==='%'?s+'%':s+' '+u;
}

/* ---------- name sanitising (never injected as HTML) ---------- */
function cleanName(s){
  s=String(s||'');var o='';
  for(var i=0;i<s.length&&o.length<20;i++){
    var c=s.charCodeAt(i),ok=(c>=48&&c<=57)||(c>=65&&c<=90)||(c>=97&&c<=122)||c===32||c===45||c===46||c===95||
      (c>=0xC0&&c<=0x24F&&c!==0xD7&&c!==0xF7)||(c>=0x400&&c<=0x4FF)||(c>=0x600&&c<=0x6FF&&c!==0x60C&&c!==0x61B&&c!==0x61F)||(c>=0x750&&c<=0x77F)||(c>=0xFB50&&c<=0xFDFF)||(c>=0xFE70&&c<=0xFEFF);
    if(ok)o+=s.charAt(i);
  }
  o=o.split('  ').join(' ');
  return o.trim();
}

/* ---------- incoming challenge ---------- */
var INC=null;
(function(){
  try{
    var p=new URLSearchParams(location.search),r=p.get('r');
    if(r===null||!/^-?[0-9]{1,9}([.][0-9]{1,4})?$/.test(r))return;
    var k=p.get('k')||CFG.results[0].key,found=null;
    CFG.results.forEach(function(x){if(x.key===k)found=x});
    if(!found)return;
    INC={num:parseFloat(r),key:found.key,res:found,name:cleanName(p.get('n'))};
  }catch(e){}
})();

/* ---------- state ---------- */
var items=[];
CFG.results.forEach(function(res){items.push({res:res,el:null,wrap:null,model:null,blobKey:'',blob:null,busy:false,lang:''})});

function stripEmoji(s){
  var o='';
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c>=0xD800&&c<=0xDBFF){i++;continue}
    if((c>=0x2190&&c<=0x2BFF)||c===0xFE0F||c===0x200D)continue;
    o+=s.charAt(i);
  }
  return o.split('  ').join(' ').trim();
}
function pageTitle(){
  var t=pick(CFG.title,lang());if(t)return t;
  var h=qs('h1');return stripEmoji(h?h.textContent:document.title);
}
function nameVal(it){return cleanName(it.wrap&&it.wrap.querySelector('.cs-name')?it.wrap.querySelector('.cs-name').value:'')}
function linkFor(it,name){
  var base=(location.protocol==='http:'||location.protocol==='https:')?location.origin+location.pathname:'https://adawati.space/';
  var q='r='+String(Math.round(it.model.num*10000)/10000)+'&k='+encodeURIComponent(it.res.key);
  if(name)q+='&n='+encodeURIComponent(name);
  return base+'?'+q+'&utm_source=calcshare&utm_medium=result';
}
function shortUrl(){
  var p=location.pathname;if(p.slice(-11)==='/index.html')p=p.slice(0,-10);
  return 'adawati.space'+(p==='/'?'':p);
}

/* ---------- canvas card ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function isAr(c){return(c>=0x600&&c<=0x6FF)||(c>=0x750&&c<=0x77F)||(c>=0xFB50&&c<=0xFDFF)||(c>=0xFE70&&c<=0xFEFF)}
function hasAr(s){for(var i=0;i<s.length;i++)if(isAr(s.charCodeAt(i)))return true;return false}
function hasLat(s){for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if((c>=65&&c<=90)||(c>=97&&c<=122)||(c>=0xC0&&c<=0x24F)||(c>=0x400&&c<=0x4FF))return true}return false}
function dirFor(s,rtl){return(hasAr(s)||(rtl&&!hasLat(s)))?'rtl':'ltr'}
function setFont(c,size,wt){c.font=wt+' '+size+'px '+FONT}
function fit(c,s,size,wt,maxW,minSize){setFont(c,size,wt);while(size>minSize&&c.measureText(s).width>maxW){size-=2;setFont(c,size,wt)}return size}
function text(c,s,x,y,o){
  c.save();
  var size=o.fit?fit(c,s,o.size,o.wt||800,o.fit,Math.round(o.size*.45)):o.size;
  setFont(c,size,o.wt||800);
  c.direction=o.dir||dirFor(s,o.rtl);c.textAlign=o.align||'center';c.textBaseline='middle';
  if(o.shadow){c.shadowColor='rgba(0,0,20,.35)';c.shadowBlur=14;c.shadowOffsetY=4}
  c.fillStyle=o.color||'#fff';c.fillText(s,x,y);
  c.restore();
}
function backdrop(c){
  var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1e1b4b');g.addColorStop(.55,'#1d4ed8');g.addColorStop(1,'#7c3aed');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  var r1=c.createRadialGradient(W*.8,H*.12,10,W*.8,H*.12,520);r1.addColorStop(0,'rgba(255,255,255,.18)');r1.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=r1;c.fillRect(0,0,W,H);
  var r2=c.createRadialGradient(W*.12,H*.9,10,W*.12,H*.9,560);r2.addColorStop(0,'rgba(236,72,153,.28)');r2.addColorStop(1,'rgba(236,72,153,0)');
  c.fillStyle=r2;c.fillRect(0,0,W,H);
  var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var cols=['#fde68a','#93c5fd','#fff','#c4b5fd','#6ee7b7'];
  for(var i=0;i<40;i++){
    var x=rnd()*W,y=rnd()*H;
    if(x>60&&x<1020&&y>340&&y<1010)continue;
    c.save();c.globalAlpha=.2+rnd()*.28;c.translate(x,y);c.rotate(rnd()*3.14);c.fillStyle=cols[i%cols.length];
    c.fillRect(-6-rnd()*6,-4-rnd()*8,12+rnd()*12,8+rnd()*14);c.restore();
  }
}
function wrapLines(c,s,maxW){
  var words=s.split(' '),lines=[],cur='';
  for(var i=0;i<words.length;i++){
    var tr=cur?cur+' '+words[i]:words[i];
    if(cur&&c.measureText(tr).width>maxW){lines.push(cur);cur=words[i]}else cur=tr;
  }
  if(cur)lines.push(cur);return lines;
}
function buildCard(it,name){
  var t=tx(),L=lang(),rtl=(L==='ar'),m=it.model;
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');
  backdrop(c);var cx=W/2;
  text(c,'Adawati · أدواتي',cx,96,{size:60,wt:900,shadow:true,dir:'ltr'});

  var title=pageTitle(),tsz=70,lines;
  for(;;){setFont(c,tsz,900);c.direction=dirFor(title,rtl);lines=wrapLines(c,title,900);if(lines.length<=2||tsz<=44)break;tsz-=4}
  if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')];
  var ty=lines.length>1?236:262;
  lines.forEach(function(ln,k){text(c,ln,cx,ty+k*tsz*1.2,{size:tsz,wt:900,fit:940,shadow:true,rtl:rtl})});
  var after=ty+(lines.length-1)*tsz*1.2+tsz*.9;

  var who=name?fmt(t.mineN,{n:name}):t.mine;
  setFont(c,38,800);c.direction=dirFor(who,rtl);
  var pw=Math.min(860,c.measureText(who).width+90),py=Math.max(after+10,350);
  c.save();rr(c,cx-pw/2,py,pw,70,35);c.fillStyle='rgba(251,191,36,.18)';c.fill();c.lineWidth=2.5;c.strokeStyle='rgba(253,224,71,.85)';c.stroke();c.restore();
  text(c,who,cx,py+36,{size:38,wt:800,color:'#fde68a',fit:pw-50,rtl:rtl});

  var by=py+110,bh=m.sub?430:360;
  c.save();c.shadowColor='rgba(0,0,30,.4)';c.shadowBlur=40;c.shadowOffsetY=16;
  rr(c,70,by,W-140,bh,48);c.fillStyle='#ffffff';c.fill();c.restore();
  c.save();rr(c,70,by,W-140,bh,48);c.clip();
  var sg=c.createLinearGradient(70,0,W-70,0);sg.addColorStop(0,'#2563eb');sg.addColorStop(1,'#7c3aed');
  c.fillStyle=sg;c.fillRect(70,by,W-140,14);c.restore();
  var vy=by+(m.sub?190:bh/2+6);
  var vs=m.text;
  var g2=c.createLinearGradient(200,0,W-200,0);g2.addColorStop(0,'#1d4ed8');g2.addColorStop(1,'#7c3aed');
  text(c,vs,cx,vy,{size:190,wt:900,color:g2,fit:W-260,rtl:rtl});
  if(m.sub)text(c,m.sub,cx,by+bh-92,{size:44,wt:700,color:'#475569',fit:W-260,rtl:rtl});

  var cy=by+bh+92;
  text(c,t.chal,cx,cy,{size:56,wt:900,color:'#fde68a',fit:960,shadow:true,rtl:rtl});
  var up=shortUrl(),uw=900,uy=cy+58;
  c.save();rr(c,cx-uw/2,uy,uw,72,36);c.fillStyle='rgba(255,255,255,.16)';c.fill();c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.55)';c.stroke();c.restore();
  text(c,up,cx,uy+37,{size:36,wt:800,fit:uw-60,dir:'ltr'});

  var fy=H-122;
  c.save();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2;c.beginPath();c.moveTo(150,fy-44);c.lineTo(W-150,fy-44);c.stroke();c.restore();
  text(c,t.cta,cx,fy,{size:46,wt:900,fit:940,shadow:true,dir:L==='ar'?'rtl':'ltr'});
  text(c,'Google Play   •   App Store',cx,fy+62,{size:30,wt:700,color:'rgba(255,255,255,.8)',dir:'ltr'});
  return cv;
}
function fontsReady(it,name){
  if(!document.fonts||!document.fonts.load)return Promise.resolve();
  var t=tx(),sample=t.chal+t.cta+t.mine+(it.model?it.model.text+(it.model.sub||''):'')+pageTitle()+name+'Adawati أدواتي';
  var w=['700','800','900'].map(function(wt){return document.fonts.load(wt+' 40px Cairo',sample).catch(function(){})});
  return Promise.all(w).then(function(){return document.fonts.ready}).catch(function(){});
}
function toBlob(cv){return new Promise(function(res,rej){cv.toBlob(function(b){b?res(b):rej(new Error('blob'))},'image/png')})}
function keyOf(it,name){return lang()+'|'+it.model.text+'|'+(it.model.sub||'')+'|'+name+'|'+pageTitle()}
function ensureCard(it){
  var name=nameVal(it),key=keyOf(it,name);
  if(it.blob&&it.blobKey===key)return Promise.resolve(it.blob);
  if(it.pending&&it.pendingKey===key)return it.pending;
  it.pendingKey=key;
  it.pending=fontsReady(it,name).then(function(){
    var cv=buildCard(it,name);
    var box=it.wrap.querySelector('.cs-prev');
    if(box&&!it.wrap.querySelector('.cs-panel').hidden){
      cv.className='cs-canvas';cv.setAttribute('role','img');cv.setAttribute('aria-label',tx().alt);
      box.textContent='';box.appendChild(cv);
    }
    return toBlob(cv);
  }).then(function(b){it.blob=b;it.blobKey=key;it.pending=null;return b},function(e){it.pending=null;throw e});
  return it.pending;
}

/* ---------- actions ---------- */
function msg(it,s){var m=it.wrap.querySelector('.cs-msg');m.textContent=s||''}
function shareTextFor(it){
  var t=tx();return fmt(t.shareT,{t:pageTitle(),v:it.model.text});
}
function copyText(s){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s);
  return new Promise(function(res,rej){
    var ta=document.createElement('textarea');ta.value=s;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    var ok=false;try{ok=document.execCommand('copy')}catch(e){}
    document.body.removeChild(ta);ok?res():rej(new Error('copy'));
  });
}
function saveBlob(b){
  var u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download='adawati-result.png';document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(u)},4000);
}
function doNative(it){
  var t=tx(),name=nameVal(it),link=linkFor(it,name),text=shareTextFor(it)+' '+link;
  msg(it,t.busy);
  ensureCard(it).then(function(blob){
    var file=new File([blob],'adawati-result.png',{type:'image/png'});
    var canFile=navigator.canShare&&navigator.canShare({files:[file]});
    ga('share',{method:canFile?'native_file':'native_text',content_type:'calc_result',item_id:it.res.key});
    var p=canFile?navigator.share({files:[file],text:text,title:pageTitle()}):navigator.share({text:text,title:pageTitle()});
    return p.then(function(){msg(it,'');adwShared()},function(e){if(e&&e.name==='AbortError'){msg(it,'');return}saveBlob(blob);msg(it,t.saved)});
  }).catch(function(){msg(it,t.err)});
}
function doWa(it){
  var name=nameVal(it);
  ga('share',{method:'whatsapp_text',content_type:'calc_result',item_id:it.res.key});
  window.open('https://wa.me/?text='+encodeURIComponent(shareTextFor(it)+' '+linkFor(it,name)),'_blank','noopener');adwShared('whatsapp');
}
function doCopy(it){
  var t=tx();ga('share',{method:'copy',content_type:'calc_result',item_id:it.res.key});
  var link=linkFor(it,nameVal(it));
  copyText(link).then(function(){msg(it,t.copied);adwShared()},function(){msg(it,link)});
}
function doSave(it){
  var t=tx();msg(it,t.busy);
  ensureCard(it).then(function(b){ga('share',{method:'save_image',content_type:'calc_result',item_id:it.res.key});saveBlob(b);msg(it,t.saved)}).catch(function(){msg(it,t.err)});
}

/* ---------- UI ---------- */
var CSS='.cs-wrap{margin-top:14px}.cs-wrap[hidden],.cs-panel[hidden],.cs-cmp[hidden],.cs-banner[hidden],.cs-nat[hidden]{display:none!important}'+
'.cs-open{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 16px;border:2px solid var(--primary,#2563eb);background:var(--primary-light,#eff6ff);color:var(--primary,#2563eb);border-radius:var(--radius-sm,10px);font:700 15px/1.4 inherit;font-family:inherit;cursor:pointer;transition:background .18s,transform .18s}'+
'.cs-open:hover{background:var(--primary,#2563eb);color:#fff}.cs-open:focus-visible,.cs-btn:focus-visible,.cs-bn-go:focus-visible{outline:3px solid var(--primary-glow,rgba(37,99,235,.35));outline-offset:2px}'+
'.cs-panel{margin-top:12px;padding:16px;border:1.5px solid var(--border,#e2e8f0);border-radius:var(--radius,14px);background:var(--surface-2,#f8faff);text-align:start}'+
'.cs-hint{font-size:13px;line-height:1.7;color:var(--text-muted,#5c6b83);margin:0 0 4px}.cs-panel label{margin-top:10px}'+
'.cs-prev{margin-top:14px}.cs-canvas{display:block;width:100%;max-width:340px;height:auto;margin:0 auto;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.18)}'+
'.cs-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.cs-btn{padding:11px 8px;border:1.5px solid var(--border,#e2e8f0);background:var(--surface,#fff);color:var(--text,#0f172a);border-radius:var(--radius-sm,10px);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;min-height:44px}'+
'.cs-btn:hover{border-color:var(--primary,#2563eb);color:var(--primary,#2563eb)}.cs-btn.cs-main{grid-column:1/-1;background:linear-gradient(135deg,#2563eb,#7c3aed);border-color:transparent;color:#fff}.cs-btn.cs-main:hover{color:#fff;opacity:.92}'+
'.cs-msg{min-height:20px;margin-top:8px;font-size:13px;font-weight:700;color:var(--green,#16a34a);text-align:center;overflow-wrap:anywhere}'+
'.cs-ins{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:10px 0 0;font-size:12.5px;line-height:1.6;color:var(--text-muted,#5c6b83)}.cs-ins-a{padding:3px 10px;border:1px solid var(--border,#e2e8f0);border-radius:999px;color:var(--primary,#2563eb);font-weight:700;text-decoration:none;white-space:nowrap}.cs-ins-a:hover{border-color:var(--primary,#2563eb)}'+
'.cs-cmp{margin-bottom:10px;padding:12px 14px;border-radius:var(--radius-sm,10px);background:var(--primary-light,#eff6ff);border:1.5px solid var(--border-focus,#93c5fd);color:var(--text,#0f172a);font-size:14px;font-weight:700;line-height:1.7;text-align:center;overflow-wrap:anywhere}'+
'.cs-banner{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 16px;padding:14px 16px;border-radius:var(--radius,14px);background:linear-gradient(135deg,#1e1b4b,#1d4ed8 60%,#7c3aed);color:#fff;box-shadow:0 8px 24px rgba(29,78,216,.28)}'+
'.cs-bn-t{flex:1 1 200px;font-size:15px;font-weight:800;line-height:1.7;overflow-wrap:anywhere}.cs-bn-go{flex:0 0 auto;padding:10px 16px;border:none;border-radius:var(--radius-sm,10px);background:#fde68a;color:#1e1b4b;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;min-height:44px}';
function addCss(){var s=document.createElement('style');s.id='csCss';s.textContent=CSS;document.head.appendChild(s)}

function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
function buildWrap(it,idx){
  var w=mk('div','cs-wrap');w.hidden=true;
  var cmp=mk('div','cs-cmp');cmp.hidden=true;cmp.setAttribute('role','status');cmp.setAttribute('aria-live','polite');
  var open=mk('button','cs-open');open.type='button';open.setAttribute('aria-expanded','false');
  var panel=mk('div','cs-panel');panel.hidden=true;
  var hint=mk('p','cs-hint');
  var lbl=mk('label','cs-lbl');var inpId='csName'+idx;lbl.setAttribute('for',inpId);
  var inp=mk('input','cs-name');inp.type='text';inp.id=inpId;inp.maxLength=20;inp.autocomplete='off';
  try{var sv=localStorage.getItem('cs_name');if(sv)inp.value=cleanName(sv)}catch(e){}
  var prev=mk('div','cs-prev');
  var acts=mk('div','cs-actions');
  var bn=mk('button','cs-btn cs-main cs-nat');bn.type='button';
  var bw=mk('button','cs-btn cs-wa');bw.type='button';
  var bc=mk('button','cs-btn cs-cp');bc.type='button';
  var bs=mk('button','cs-btn cs-sv');bs.type='button';
  if(!navigator.share)bn.hidden=true;
  acts.appendChild(bn);acts.appendChild(bw);acts.appendChild(bc);acts.appendChild(bs);
  var m=mk('div','cs-msg');m.setAttribute('role','status');
  [hint,lbl,inp,prev,acts,m].forEach(function(e){panel.appendChild(e)});
  w.appendChild(cmp);w.appendChild(open);w.appendChild(panel);
  if(!NATIVE){var ins=mk('p','cs-ins');ins.appendChild(mk('span','cs-ins-t'));[['play','Google Play','https://play.google.com/store/apps/details?id=space.adawati.app'],['apple','App Store','https://apps.apple.com/app/id6824287485']].forEach(function(x){var a=mk('a','cs-ins-a',x[1]);a.href=x[2];a.target='_blank';a.rel='noopener';a.setAttribute('data-store',x[0]);a.setAttribute('data-placement','calc_share');ins.appendChild(a)});w.appendChild(ins)}
  var timer=null;
  open.addEventListener('click',function(){
    var show=panel.hidden;panel.hidden=!show;open.setAttribute('aria-expanded',String(show));
    if(show){ga('share_open',{content_type:'calc_result',item_id:it.res.key});msg(it,'');ensureCard(it).catch(function(){msg(it,tx().err)})}
  });
  inp.addEventListener('input',function(){
    clearTimeout(timer);
    try{localStorage.setItem('cs_name',cleanName(inp.value))}catch(e){}
    timer=setTimeout(function(){ensureCard(it).catch(function(){})},350);
  });
  bn.addEventListener('click',function(){doNative(it)});
  bw.addEventListener('click',function(){doWa(it)});
  bc.addEventListener('click',function(){doCopy(it)});
  bs.addEventListener('click',function(){doSave(it)});
  return w;
}
function labelWrap(it){
  var t=tx(),w=it.wrap;it.lang=lang();
  w.querySelector('.cs-open').textContent=t.btn;
  w.querySelector('.cs-hint').textContent=t.hint;
  var ib=w.querySelector('.cs-ins-t');if(ib)ib.textContent=t.ins;
  w.querySelector('.cs-lbl').textContent=t.nameL;
  w.querySelector('.cs-name').placeholder=t.nameP;
  w.querySelector('.cs-nat').textContent=t.nat+' 📤';
  w.querySelector('.cs-wa').textContent=t.wa;
  w.querySelector('.cs-cp').textContent=t.copy;
  w.querySelector('.cs-sv').textContent=t.save;
}
function visible(el){return !!(el&&(el.getClientRects().length>0))}
function readModel(it){
  var el=qs(it.res.sel);if(!el||!visible(el))return null;
  var raw=el.textContent.trim();if(!raw||raw.length>40)return null;
  var n=parseNum(raw,it.res.pick);if(n===null||!isFinite(n)||Math.abs(n)>=1e9)return null;
  var sub='';
  if(it.res.sub){var se=qs(it.res.sub);if(se&&visible(se))sub=se.textContent.trim().slice(0,60)}
  return{num:n,text:raw,sub:sub};
}
function ensureWrap(it,idx){
  if(it.wrap&&it.wrap.isConnected)return;
  var el=qs(it.res.sel);if(!el)return;
  var anchor=it.res.anchor?qs(it.res.anchor):(el.closest('.result-box')||el.parentNode);
  if(!anchor||!anchor.parentNode)return;
  it.el=el;it.wrap=buildWrap(it,idx);labelWrap(it);
  anchor.parentNode.insertBefore(it.wrap,anchor.nextSibling);
}
function compareLine(it){
  var cmp=it.wrap.querySelector('.cs-cmp');
  if(!INC||INC.key!==it.res.key||!it.model){cmp.hidden=true;return}
  var t=tx(),a=it.model.num,b=INC.num,d=round2(Math.abs(a-b)),w=INC.name||t.friend,s;
  if(d<0.005)s=fmt(t.cmpTie,{v:fmtVal(a,it.res)});
  else if(it.res.mode==='higher')s=fmt(a>b?t.cmpHi:t.cmpLo,{w:w,d:fmtVal(d,it.res)});
  else s=fmt(t.cmpDiff,{w:w,d:fmtVal(d,it.res)});
  if(cmp.textContent!==s)cmp.textContent=s;
  cmp.hidden=false;
}
var pendingFrame=0;
function refresh(){
  pendingFrame=0;
  items.forEach(function(it,idx){
    ensureWrap(it,idx);if(!it.wrap)return;
    if(it.lang!==lang()){labelWrap(it);it.blob=null}
    var m=readModel(it);
    if(!m){it.model=null;if(!it.wrap.hidden)it.wrap.hidden=true;return}
    var changed=!it.model||it.model.text!==m.text||it.model.sub!==m.sub;
    it.model=m;
    if(it.wrap.hidden)it.wrap.hidden=false;
    compareLine(it);
    if(changed&&!it.wrap.querySelector('.cs-panel').hidden){msg(it,'');ensureCard(it).catch(function(){})}
  });
}
function schedule(){if(!pendingFrame)pendingFrame=requestAnimationFrame(refresh)}
function inOurs(n){
  while(n){if(n.nodeType===1&&n.classList&&(n.classList.contains('cs-wrap')||n.classList.contains('cs-banner')))return true;n=n.parentNode}
  return false;
}
function bannerText(t,v){
  var age=INC.res.kind==='age';
  if(INC.name)return fmt(age?t.bannerAN:t.bannerN,{n:INC.name,v:v});
  return fmt(age?t.bannerA:t.banner,{v:v});
}
function banner(){
  if(!INC)return;
  var res=INC.res,el=qs(res.sel);if(!el)return;
  var card=el.closest('.card')||el.closest('main')||document.body;
  var t=tx(),v=fmtVal(INC.num,res);
  var b=mk('div','cs-banner');b.setAttribute('role','region');
  var tt=mk('div','cs-bn-t');tt.textContent=bannerText(t,v);
  var go=mk('button','cs-bn-go',t.go);go.type='button';
  go.addEventListener('click',function(){
    var inp=card.querySelector('input:not([type=hidden]):not([type=button]),select,textarea');
    if(inp){inp.scrollIntoView({behavior:'smooth',block:'center'});try{inp.focus({preventScroll:true})}catch(e){}}
  });
  b.appendChild(tt);b.appendChild(go);
  card.parentNode.insertBefore(b,card);
  b.setAttribute('data-lang',lang());
  new MutationObserver(function(){
    if(b.getAttribute('data-lang')===lang())return;
    var tl=tx();b.setAttribute('data-lang',lang());
    tt.textContent=bannerText(tl,fmtVal(INC.num,res));go.textContent=tl.go;
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  ga('challenge_view',{content_type:'calc_result',item_id:res.key});
}
function init(){
  addCss();banner();refresh();
  new MutationObserver(function(recs){
    for(var i=0;i<recs.length;i++){if(!inOurs(recs[i].target)){schedule();return}}
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style','class','lang']});
  document.addEventListener('input',schedule,true);document.addEventListener('click',schedule,true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
