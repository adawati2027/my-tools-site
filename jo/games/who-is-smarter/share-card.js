(function(){
'use strict';
var W=1080,H=1350,FONT="Cairo,'Segoe UI',Tahoma,Arial,sans-serif";
var URL_SHORT='adawati.space/jo/games/who-is-smarter/';
var T={
ar:{brand:'مين الأذكى؟',sub:'لعبة أسئلة الفرق على Adawati (أدواتي)',invite:'هل تستطيع التفوق علينا؟',pts:'نقطة',win:'الأذكى اليوم: {n}',winL:'الأذكى اليوم',tieH:'تعادل مثير!',tieAmong:'تعادل بين {n}',and:' و',tieZero:'تعادل بلا نقاط!',closeK:'فوز بشقّ الأنفس',bigK:'فوز كاسح',winK:'فوز مستحق',margin:'بفارق {d} نقطة عن «{n}»',
 share:'لعبنا «مين الأذكى؟» على Adawati — {title} بـ {top} نقطة. هل تستطيع التفوق علينا؟ جرّب اللعبة:',shareZero:'لعبنا «مين الأذكى؟» على Adawati — {title} هل تستطيع التفوق علينا؟ جرّب اللعبة:',
 btnShare:'شارك النتيجة 📤',btnWa:'إرسال عبر واتساب',btnCopy:'نسخ الرابط',btnSave:'حفظ الصورة',busy:'جارٍ تجهيز البطاقة…',copied:'تم نسخ الرابط ✓',saved:'تم حفظ الصورة ✓',err:'تعذّر إنشاء البطاقة'},
en:{brand:'Who Is Smarter?',sub:'Team quiz game on Adawati',invite:'Think you can beat us?',pts:'pts',win:'Smartest today: {n}',winL:'Smartest today',tieH:'A thrilling tie!',tieAmong:'A tie between {n}',and:' and ',tieZero:'A tie with no points!',closeK:'Won by a whisker',bigK:'A landslide win',winK:'A well-earned win',margin:'Ahead of {n} by {d} pts',
 share:'We played "Who Is Smarter?" on Adawati — {title} with {top} points. Think you can beat us? Try the game:',shareZero:'We played "Who Is Smarter?" on Adawati — {title} Think you can beat us? Try the game:',
 btnShare:'Share the result 📤',btnWa:'Send on WhatsApp',btnCopy:'Copy link',btnSave:'Save image',busy:'Preparing the card…',copied:'Link copied ✓',saved:'Image saved ✓',err:'Could not create the card'},
fr:{brand:'Qui est le plus malin ?',sub:'Le quiz par équipes sur Adawati',invite:'Vous pensez pouvoir nous battre ?',pts:'pts',win:'Les plus malins : {n}',winL:'Les plus malins',tieH:'Égalité palpitante !',tieAmong:'Égalité entre {n}',and:' et ',tieZero:'Égalité sans aucun point !',closeK:'Victoire de justesse',bigK:'Victoire écrasante',winK:'Victoire méritée',margin:'Devant {n} de {d} pts',
 share:'Nous avons joué à « Qui est le plus malin ? » sur Adawati — {title} avec {top} points. Vous pensez pouvoir nous battre ? Essayez le jeu :',shareZero:'Nous avons joué à « Qui est le plus malin ? » sur Adawati — {title} Vous pensez pouvoir nous battre ? Essayez le jeu :',
 btnShare:'Partager le résultat 📤',btnWa:'Envoyer sur WhatsApp',btnCopy:'Copier le lien',btnSave:'Enregistrer l’image',busy:'Préparation de la carte…',copied:'Lien copié ✓',saved:'Image enregistrée ✓',err:'Impossible de créer la carte'},
es:{brand:'¿Quién es más listo?',sub:'El juego de preguntas por equipos en Adawati',invite:'¿Crees que puedes superarnos?',pts:'pts',win:'Los más listos hoy: {n}',winL:'Los más listos hoy',tieH:'¡Empate emocionante!',tieAmong:'Empate entre {n}',and:' y ',tieZero:'¡Empate sin puntos!',closeK:'Victoria por los pelos',bigK:'Victoria aplastante',winK:'Victoria merecida',margin:'Por delante de {n} por {d} pts',
 share:'Jugamos «¿Quién es más listo?» en Adawati — {title} con {top} puntos. ¿Crees que puedes superarnos? Prueba el juego:',shareZero:'Jugamos «¿Quién es más listo?» en Adawati — {title} ¿Crees que puedes superarnos? Prueba el juego:',
 btnShare:'Compartir el resultado 📤',btnWa:'Enviar por WhatsApp',btnCopy:'Copiar el enlace',btnSave:'Guardar la imagen',busy:'Preparando la tarjeta…',copied:'Enlace copiado ✓',saved:'Imagen guardada ✓',err:'No se pudo crear la tarjeta'},
de:{brand:'Wer ist schlauer?',sub:'Das Team-Quiz auf Adawati',invite:'Glaubst du, du schlägst uns?',pts:'Pkt.',win:'Heute am schlauesten: {n}',winL:'Heute am schlauesten',tieH:'Spannendes Unentschieden!',tieAmong:'Unentschieden zwischen {n}',and:' und ',tieZero:'Unentschieden ohne Punkte!',closeK:'Knapper Sieg',bigK:'Klarer Sieg',winK:'Verdienter Sieg',margin:'{d} Pkt. vor {n}',
 share:'Wir haben „Wer ist schlauer?“ auf Adawati gespielt — {title} mit {top} Punkten. Glaubst du, du schlägst uns? Probier das Spiel aus:',shareZero:'Wir haben „Wer ist schlauer?“ auf Adawati gespielt — {title} Glaubst du, du schlägst uns? Probier das Spiel aus:',
 btnShare:'Ergebnis teilen 📤',btnWa:'Per WhatsApp senden',btnCopy:'Link kopieren',btnSave:'Bild speichern',busy:'Karte wird erstellt…',copied:'Link kopiert ✓',saved:'Bild gespeichert ✓',err:'Karte konnte nicht erstellt werden'},
ru:{brand:'Кто умнее?',sub:'Командная викторина на Adawati',invite:'Сможешь нас обыграть?',pts:'очк.',win:'Самые умные сегодня: {n}',winL:'Самые умные сегодня',tieH:'Напряжённая ничья!',tieAmong:'Ничья между {n}',and:' и ',tieZero:'Ничья без очков!',closeK:'Победа с минимальным перевесом',bigK:'Уверенная победа',winK:'Заслуженная победа',margin:'Опережают {n} на {d} очк.',
 share:'Мы сыграли в «Кто умнее?» на Adawati — {title}, {top} очк. Сможешь нас обыграть? Попробуй игру:',shareZero:'Мы сыграли в «Кто умнее?» на Adawati — {title} Сможешь нас обыграть? Попробуй игру:',
 btnShare:'Поделиться результатом 📤',btnWa:'Отправить в WhatsApp',btnCopy:'Копировать ссылку',btnSave:'Сохранить изображение',busy:'Готовим карточку…',copied:'Ссылка скопирована ✓',saved:'Изображение сохранено ✓',err:'Не удалось создать карточку'}
};
function lang(){var l=(document.documentElement.lang||'ar').slice(0,2);return T[l]?l:'ar'}
function tx(){return T[lang()]}
function fmt(s,o){for(var k in o)s=s.split('{'+k+'}').join(o[k]);return s}
function isAr(c){return(c>=0x600&&c<=0x6FF)||(c>=0x750&&c<=0x77F)||(c>=0xFB50&&c<=0xFDFF)||(c>=0xFE70&&c<=0xFEFF)}
function hasAr(s){for(var i=0;i<s.length;i++)if(isAr(s.charCodeAt(i)))return true;return false}
function hasLat(s){for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if((c>=65&&c<=90)||(c>=97&&c<=122)||(c>=0xC0&&c<=0x24F)||(c>=0x400&&c<=0x4FF))return true}return false}

/* ranked: [{n,s,i}] sorted by score desc (same order the end screen shows) */
function summary(ranked){
  var t=tx(),top=ranked[0].s,allZero=ranked.every(function(x){return x.s===0});
  var winners=ranked.filter(function(x){return x.s===top});
  var o={top:top,allZero:allZero,winners:winners,kicker:'',margin:'',title:'',label:'',name:'',head:''};
  if(allZero){o.title=t.tieZero}
  else if(winners.length>1){o.title=fmt(t.tieAmong,{n:winners.map(function(w){return w.n}).join(t.and)});o.head=t.tieH}
  else{
    o.title=fmt(t.win,{n:winners[0].n});o.label=t.winL;o.name=winners[0].n;
    if(ranked.length>1){var d=top-ranked[1].s;o.kicker=d<=200?t.closeK:(d>=1200?t.bigK:t.winK);o.margin=fmt(t.margin,{d:d,n:ranked[1].n})}
  }
  return o;
}
function shareText(ranked){
  var t=tx(),s=summary(ranked);
  return s.allZero?fmt(t.shareZero,{title:s.title}):fmt(t.share,{title:s.title,top:s.top});
}

function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function dirFor(s,rtl){return(hasAr(s)||(rtl&&!hasLat(s)))?'rtl':'ltr'}
function setFont(c,size,wt){c.font=wt+' '+size+'px '+FONT}
function fit(c,s,size,wt,maxW,minSize){setFont(c,size,wt);while(size>minSize&&c.measureText(s).width>maxW){size-=2;setFont(c,size,wt)}return size}
function text(c,s,x,y,o){
  c.save();
  var size=o.fit?fit(c,s,o.size,o.wt||800,o.fit,Math.round(o.size*.5)):o.size;
  setFont(c,size,o.wt||800);
  c.direction=dirFor(s,o.rtl);c.textAlign=o.align||'center';c.textBaseline='middle';
  if(o.shadow){c.shadowColor='rgba(0,0,20,.35)';c.shadowBlur=14;c.shadowOffsetY=4}
  c.fillStyle=o.color||'#fff';c.fillText(s,x,y);
  var w=c.measureText(s).width;
  c.restore();return w;
}
function wrap(c,s,maxW){
  var words=s.split(' '),lines=[],cur='';
  for(var i=0;i<words.length;i++){
    var tr=cur?cur+' '+words[i]:words[i];
    if(cur&&c.measureText(tr).width>maxW){lines.push(cur);cur=words[i]}else cur=tr;
  }
  if(cur)lines.push(cur);return lines;
}
function crown(c,cx,cy,sc){
  c.save();c.translate(cx,cy);c.scale(sc,sc);
  var g=c.createRadialGradient(0,0,10,0,0,190);g.addColorStop(0,'rgba(253,224,71,.55)');g.addColorStop(1,'rgba(253,224,71,0)');
  c.fillStyle=g;c.fillRect(-200,-200,400,400);
  var lg=c.createLinearGradient(0,-80,0,70);lg.addColorStop(0,'#fde68a');lg.addColorStop(.5,'#fbbf24');lg.addColorStop(1,'#d97706');
  c.shadowColor='rgba(0,0,30,.4)';c.shadowBlur=18;c.shadowOffsetY=8;
  c.fillStyle=lg;c.beginPath();
  c.moveTo(-92,52);c.lineTo(-104,-48);c.lineTo(-50,-2);c.lineTo(0,-76);c.lineTo(50,-2);c.lineTo(104,-48);c.lineTo(92,52);c.closePath();c.fill();
  c.shadowColor='transparent';
  c.fillStyle='#b45309';rr(c,-92,34,184,26,8);c.fill();
  c.fillStyle='#fef3c7';[[-104,-52],[0,-80],[104,-52]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],13,0,6.2832);c.fill()});
  var gems=[['#ef4444',-46],['#2563eb',0],['#10b981',46]];
  gems.forEach(function(p){c.fillStyle=p[0];c.beginPath();c.arc(p[1],47,8,0,6.2832);c.fill()});
  c.restore();
}
function medal(c,cx,cy,r,rank,tie0){
  var cols=['#f5b301','#9aa7b8','#c77b3b'],col=tie0?'#94a3b8':(cols[rank]||'#94a3b8');
  c.save();
  var g=c.createLinearGradient(cx,cy-r,cx,cy+r);g.addColorStop(0,'#fff');g.addColorStop(1,col);
  c.fillStyle=col;c.beginPath();c.arc(cx,cy,r,0,6.2832);c.fill();
  c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(cx,cy-r*.25,r*.62,0,6.2832);c.fill();
  c.restore();
  text(c,tie0?'=':String(rank+1),cx,cy+2,{size:Math.round(r*1.15),wt:900,color:'#fff',shadow:true});
}
function backdrop(c){
  var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1e1b4b');g.addColorStop(.55,'#1d4ed8');g.addColorStop(1,'#7c3aed');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  var r1=c.createRadialGradient(W*.8,H*.12,10,W*.8,H*.12,520);r1.addColorStop(0,'rgba(255,255,255,.18)');r1.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=r1;c.fillRect(0,0,W,H);
  var r2=c.createRadialGradient(W*.12,H*.9,10,W*.12,H*.9,560);r2.addColorStop(0,'rgba(236,72,153,.28)');r2.addColorStop(1,'rgba(236,72,153,0)');
  c.fillStyle=r2;c.fillRect(0,0,W,H);
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var cols=['#fde68a','#93c5fd','#fff','#c4b5fd','#6ee7b7'];
  for(var i=0;i<46;i++){
    var x=rnd()*W,y=rnd()*H;
    if(x>150&&x<930&&y>380&&y<1130)continue;
    c.save();c.globalAlpha=.22+rnd()*.3;c.translate(x,y);c.rotate(rnd()*3.14);c.fillStyle=cols[i%cols.length];
    c.fillRect(-6-rnd()*6,-4-rnd()*8,12+rnd()*12,8+rnd()*14);c.restore();
  }
}

function build(ranked,colorOf){
  var t=tx(),L=lang(),rtl=(L==='ar'),s=summary(ranked);
  var c0=document.createElement('canvas');c0.width=W;c0.height=H;var c=c0.getContext('2d');
  backdrop(c);
  var cx=W/2;
  text(c,t.brand,cx,112,{size:92,wt:900,fit:900,shadow:true,rtl:rtl});
  text(c,t.sub,cx,176,{size:32,wt:700,color:'rgba(255,255,255,.88)',fit:900,rtl:rtl});
  if(!s.allZero)crown(c,cx,312,1.08);
  var ty=s.allZero?330:0;
  if(s.kicker){
    setFont(c,30,800);var kw=Math.min(860,c.measureText(s.kicker).width+72);
    c.save();rr(c,cx-kw/2,402,kw,56,28);c.fillStyle='rgba(251,191,36,.18)';c.fill();c.lineWidth=2;c.strokeStyle='rgba(253,224,71,.8)';c.stroke();c.restore();
    text(c,s.kicker,cx,431,{size:30,wt:800,color:'#fde68a',fit:kw-40,rtl:rtl});
  }
  var head=s.name||s.head||s.title,tsz=s.name?76:66,lines,ly;
  if(s.name){text(c,s.label,cx,s.kicker?498:462,{size:38,wt:700,color:'rgba(255,255,255,.85)',fit:900,rtl:rtl})}
  for(;;){setFont(c,tsz,900);c.direction=dirFor(head,rtl);lines=wrap(c,head,900);if(lines.length<=1||tsz<=46)break;tsz-=4}
  if(lines.length>1){tsz=Math.min(tsz,62);for(;;){setFont(c,tsz,900);c.direction=dirFor(head,rtl);lines=wrap(c,head,900);if(lines.length<=2||tsz<=38)break;tsz-=4}}
  var lh=tsz*1.22;
  if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')];
  ly=s.name?(s.kicker?562:526):(s.allZero?500:500);
  lines.forEach(function(ln,k){text(c,ln,cx,ly+k*lh,{size:tsz,wt:900,fit:940,shadow:true,rtl:rtl})});
  var my=ly+(lines.length-1)*lh+lh*.8,hEnd=my;
  if(s.margin)text(c,s.margin,cx,my,{size:32,wt:700,color:'rgba(255,255,255,.88)',fit:900,rtl:rtl});
  else hEnd=ly+(lines.length-1)*lh-lh*.2;

  var n=ranked.length,gap=n>3?12:20,areaTop=Math.max(690,Math.round(hEnd+40)),areaH=1100-areaTop;
  var rh=Math.min(140,Math.floor((areaH-gap*(n-1))/n)),total=rh*n+gap*(n-1),y0=areaTop+Math.round((areaH-total)/2);
  var x0=70,x1=W-70,rw=x1-x0,rk=0;
  ranked.forEach(function(x,k){
    if(k>0&&x.s!==ranked[k-1].s)rk=k;
    var y=y0+k*(rh+gap),isTop=(rk===0&&!s.allZero),col=colorOf(x.i);
    c.save();
    c.shadowColor='rgba(0,0,30,.35)';c.shadowBlur=26;c.shadowOffsetY=10;
    rr(c,x0,y,rw,rh,Math.min(30,rh/2.4));c.fillStyle=isTop?'#fffbeb':'rgba(255,255,255,.96)';c.fill();
    c.shadowColor='transparent';
    c.clip();
    c.fillStyle=col;c.fillRect(rtl?x1-16:x0,y,16,rh);
    c.restore();
    if(isTop){c.save();rr(c,x0,y,rw,rh,Math.min(30,rh/2.4));c.lineWidth=5;c.strokeStyle='#f59e0b';c.stroke();c.restore()}
    var mr=Math.min(36,rh*.34),side=rtl?-1:1,startX=rtl?x1:x0;
    var mx=startX+side*(16+22+mr);
    medal(c,mx,y+rh/2,mr,rk,s.allZero);
    var sc=String(x.s);
    var numSize=Math.min(52,Math.round(rh*.5));
    setFont(c,numSize,900);var nw=c.measureText(sc).width;
    setFont(c,26,700);var uw=c.measureText(t.pts).width;
    var endX=rtl?x0:x1,ex=endX-side*28;
    var scoreW=nw+uw+12+28;
    if(rtl){
      text(c,t.pts,ex,y+rh/2+4,{size:26,wt:700,color:'#475569',align:'left',rtl:true});
      text(c,sc,ex+uw+12,y+rh/2,{size:numSize,wt:900,color:x.s<0?'#dc2626':'#0f172a',align:'left',rtl:false});
    }else{
      text(c,t.pts,ex,y+rh/2+4,{size:26,wt:700,color:'#475569',align:'right',rtl:false});
      text(c,sc,ex-uw-12,y+rh/2,{size:numSize,wt:900,color:x.s<0?'#dc2626':'#0f172a',align:'right',rtl:false});
    }
    var nx=mx+side*(mr+22),nameW=rw-16-22-mr*2-22-scoreW-30;
    text(c,x.n,nx,y+rh/2,{size:Math.min(44,Math.round(rh*.42)),wt:900,color:col,align:rtl?'right':'left',fit:nameW,rtl:rtl});
  });

  text(c,t.invite,cx,1172,{size:56,wt:900,color:'#fde68a',fit:940,shadow:true,rtl:rtl});
  var pw=840,ph=72,py=1214;
  c.save();rr(c,cx-pw/2,py,pw,ph,36);c.fillStyle='rgba(255,255,255,.16)';c.fill();c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.55)';c.stroke();c.restore();
  text(c,URL_SHORT,cx,py+ph/2+1,{size:36,wt:800,fit:pw-60,rtl:false});
  text(c,'Adawati  |  أدواتي',cx,1322,{size:28,wt:700,color:'rgba(255,255,255,.75)',rtl:false});
  return c0;
}

function fontsReady(ranked){
  var t=tx(),sample=t.brand+t.sub+t.invite+ranked.map(function(x){return x.n}).join(' ');
  if(!document.fonts||!document.fonts.load)return Promise.resolve();
  var w=['700','800','900'].map(function(wt){return document.fonts.load(wt+' 40px Cairo',sample).catch(function(){})});
  w.push(document.fonts.load('900 40px Cairo','أدواتي').catch(function(){}));
  return Promise.all(w).then(function(){return document.fonts.ready}).catch(function(){});
}
function make(ranked,colorOf){return fontsReady(ranked).then(function(){return build(ranked,colorOf)})}
function toBlob(canvas){return new Promise(function(res,rej){canvas.toBlob(function(b){b?res(b):rej(new Error('blob'))},'image/png')})}

window.TCCard={T:T,lang:lang,tx:tx,summary:summary,shareText:shareText,make:make,toBlob:toBlob,W:W,H:H};
})();
