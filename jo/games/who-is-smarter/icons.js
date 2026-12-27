(function(){
var H='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" aria-hidden="true" focusable="false">',
    L='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">',
    E='</svg>';
function c(b){return H+b+E}
function l(b){return L+b+E}
var I={};

I['general-quiz']=c(
 '<rect x="34" y="12" width="52" height="66" rx="7" fill="#f26b3a"/>'+
 '<rect x="40" y="20" width="40" height="52" rx="3" fill="#fff"/>'+
 '<rect x="50" y="7" width="20" height="11" rx="4" fill="#2b3a55"/>'+
 '<path d="M47 29h26M47 35h18" stroke="#cfd8e6" stroke-width="3" stroke-linecap="round"/>'+
 '<circle cx="62" cy="55" r="16" fill="#f7b731"/>'+
 '<path d="M56 51a6.5 6.5 0 1 1 9.6 5.7c-2.2 1.2-3.1 2.3-3.1 4.3" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'+
 '<circle cx="62.5" cy="66" r="2.4" fill="#fff"/>');

I['charades']=c(
 '<path d="M22 90Q22 68 60 68Q98 68 98 90Z" fill="#2b3a55"/>'+
 '<circle cx="60" cy="40" r="25" fill="#f2c49b"/>'+
 '<path d="M35 38Q34 14 60 14Q86 14 85 38Q76 26 60 28Q44 26 35 38Z" fill="#3b2f2f"/>'+
 '<circle cx="50" cy="40" r="2.8" fill="#2b2b2b"/><circle cx="70" cy="40" r="2.8" fill="#2b2b2b"/>'+
 '<path d="M44 33q6-3 10 0M66 33q6-3 10 0" stroke="#3b2f2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
 '<rect x="56.5" y="42" width="7" height="26" rx="3.5" fill="#f2c49b" stroke="#c98f5e" stroke-width="1.6"/>'+
 '<rect x="50" y="62" width="20" height="14" rx="6" fill="#f2c49b" stroke="#c98f5e" stroke-width="1.6"/>'+
 '<path d="M88 22q6 6 0 12M95 18q9 10 0 20" fill="none" stroke="#6366f1" stroke-width="3" stroke-linecap="round"/>');

I['logo-quiz']=c(
 '<rect x="26" y="10" width="68" height="68" rx="14" fill="#fff" stroke="#2b3a55" stroke-width="4"/>'+
 '<polygon points="60,23 66,38 82,38.5 69.5,48.5 73.5,64 60,55 46.5,64 50.5,48.5 38,38.5 54,38" fill="#f7b731"/>'+
 '<circle cx="90" cy="76" r="11" fill="#6366f1" stroke="#fff" stroke-width="3"/>'+
 '<path d="M85.5 76.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');

I['world-flags']=c(
 '<rect x="28" y="12" width="5" height="74" rx="2" fill="#2b3a55"/>'+
 '<circle cx="30.5" cy="10" r="4.5" fill="#f7b731"/>'+
 '<path d="M33 16C47 10 57 24 73 18C83 14 91 16 95 18L95 28C91 26 83 24 73 28C57 34 47 20 33 26Z" fill="#d63a3a"/>'+
 '<path d="M33 26C47 20 57 34 73 28C83 24 91 26 95 28L95 38C91 36 83 34 73 38C57 44 47 30 33 36Z" fill="#fff" stroke="#c9d6e6" stroke-width="1"/>'+
 '<path d="M33 36C47 30 57 44 73 38C83 34 91 36 95 38L95 48C91 46 83 44 73 48C57 54 47 40 33 46Z" fill="#2e9d5b"/>'+
 '<path d="M33 16L57 31L33 46Z" fill="#1f2a44"/>');

I['oman-quiz']=c(
 '<path d="M24 74Q70 74 86 30" fill="none" stroke="#9a5a2c" stroke-width="15" stroke-linecap="round"/>'+
 '<path d="M24 74Q70 74 86 30" fill="none" stroke="#f7b731" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round"/>'+
 '<path d="M53 58L62 73M68 43L81 54" stroke="#e9eef5" stroke-width="4" stroke-linecap="round"/>'+
 '<path d="M86 30L93 11" stroke="#e9eef5" stroke-width="10" stroke-linecap="round"/>'+
 '<circle cx="95" cy="9" r="6" fill="#f7b731"/>'+
 '<path d="M12 56Q30 48 48 66" fill="none" stroke="#d63a3a" stroke-width="3.5" stroke-linecap="round"/>');

I['saudi-quiz']=c(
 '<path d="M34 84L88 52" stroke="#cfd6e0" stroke-width="5.5" stroke-linecap="round"/>'+
 '<path d="M86 84L32 52" stroke="#cfd6e0" stroke-width="5.5" stroke-linecap="round"/>'+
 '<path d="M34 84L43 78.5M86 84L77 78.5" stroke="#9a5a2c" stroke-width="6" stroke-linecap="round"/>'+
 '<path d="M41 73L46 82M79 73L74 82" stroke="#f7b731" stroke-width="3.5" stroke-linecap="round"/>'+
 '<path d="M60 66C60 52 62 40 60 26" fill="none" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/>'+
 '<path d="M60 26Q46 10 26 22M60 26Q74 10 94 22M60 26Q42 26 32 40M60 26Q78 26 88 40M60 26Q58 14 60 6" fill="none" stroke="#2e9d5b" stroke-width="5" stroke-linecap="round"/>');

I['uae-quiz']=c(
 '<circle cx="90" cy="26" r="13" fill="#f7b731"/>'+
 '<rect x="20" y="58" width="16" height="26" rx="2" fill="#8da2c0"/>'+
 '<rect x="84" y="50" width="18" height="34" rx="2" fill="#8da2c0"/>'+
 '<path d="M46 84L51 56H55L57 40H58.8L59.3 22L60 3L60.7 22L61.2 40H63L65 56H69L74 84Z" fill="#2b3a55"/>'+
 '<path d="M0 84H120V90H0Z" fill="#e9c58a"/>');

I['egypt-quiz']=c(
 '<circle cx="98" cy="20" r="10" fill="#6366f1"/>'+
 '<polygon points="76,78 98,48 118,78" fill="#e8b445"/>'+
 '<polygon points="98,48 118,78 98,78" fill="#c9962a"/>'+
 '<polygon points="12,78 54,16 96,78" fill="#f7c548"/>'+
 '<polygon points="54,16 96,78 54,78" fill="#d9a22f"/>'+
 '<rect x="0" y="78" width="120" height="12" fill="#e9c58a"/>');

I['jordan-quiz']=c(
 '<polygon points="0,84 0,38 18,28 30,42 30,84" fill="#b5573a"/>'+
 '<polygon points="90,84 90,42 102,28 120,38 120,84" fill="#b5573a"/>'+
 '<rect x="28" y="30" width="64" height="54" fill="#d98660"/>'+
 '<polygon points="28,30 60,12 92,30" fill="#e8a27c"/>'+
 '<rect x="36" y="36" width="7" height="30" fill="#f2c0a0"/><rect x="77" y="36" width="7" height="30" fill="#f2c0a0"/>'+
 '<path d="M46 84V58a14 14 0 0 1 28 0V84Z" fill="#5a2f22"/>'+
 '<circle cx="60" cy="38" r="5" fill="#f2c0a0"/>'+
 '<rect x="0" y="84" width="120" height="6" fill="#e9c58a"/>');

I['culture-quiz']=c(
 '<path d="M14 22Q38 14 56 24Q60 54 38 72Q12 58 14 22Z" fill="#f7b731"/>'+
 '<path d="M62 32Q86 24 106 34Q108 64 84 80Q58 66 62 32Z" fill="#6aa9e9"/>'+
 '<g fill="none" stroke="#2b3a55" stroke-width="3" stroke-linecap="round">'+
 '<path d="M24 38q5-5 10 0M42 40q5-5 10 0M26 54q10 12 22 0"/>'+
 '<path d="M72 48q5 5 10 0M91 50q5 5 10 0M76 70q10-10 22 0"/></g>');

I['songs-quiz']=c(
 '<ellipse cx="38" cy="68" rx="11" ry="8" transform="rotate(-20 38 68)" fill="#2b3a55"/>'+
 '<ellipse cx="80" cy="60" rx="11" ry="8" transform="rotate(-20 80 60)" fill="#2b3a55"/>'+
 '<rect x="45" y="22" width="5" height="46" rx="2" fill="#2b3a55"/>'+
 '<rect x="87" y="14" width="5" height="46" rx="2" fill="#2b3a55"/>'+
 '<polygon points="45,22 92,12 92,24 45,34" fill="#6366f1"/>'+
 '<circle cx="20" cy="30" r="4" fill="#f7b731"/><circle cx="104" cy="40" r="3" fill="#f7b731"/>');

I['world-football-quiz']=c(
 '<ellipse cx="60" cy="73" rx="40" ry="8" fill="#3fae62"/>'+
 '<circle cx="60" cy="43" r="29" fill="#fff" stroke="#2b3a55" stroke-width="3.5"/>'+
 '<polygon points="60,33 69.5,39.9 65.9,51.1 54.1,51.1 50.5,39.9" fill="#2b3a55"/>'+
 '<path d="M60 33V16M69.5 39.9L86 34M65.9 51.1L76 65M54.1 51.1L44 65M50.5 39.9L34 34" stroke="#2b3a55" stroke-width="3" stroke-linecap="round"/>'+
 '<polygon points="60,14 70,18 66,24 54,24 50,18" fill="#2b3a55"/>');

I['world-sports-quiz']=c(
 '<polygon points="40,6 54,6 66,42 52,42" fill="#d63a3a"/>'+
 '<polygon points="80,6 66,6 54,42 68,42" fill="#2563eb"/>'+
 '<circle cx="60" cy="58" r="24" fill="#f7b731" stroke="#d9960f" stroke-width="3"/>'+
 '<circle cx="60" cy="58" r="16.5" fill="none" stroke="#d9960f" stroke-width="3"/>'+
 '<polygon points="60,48 62.6,54.6 69.6,55.1 64.2,59.6 66,66.5 60,62.7 54,66.5 55.8,59.6 50.4,55.1 57.4,54.6" fill="#fff"/>');

I['science-quiz']=c(
 '<path d="M52 10H68V34L88 68Q92 78 82 78H38Q28 78 32 68L52 34Z" fill="#fff" stroke="#2b3a55" stroke-width="3.5" stroke-linejoin="round"/>'+
 '<path d="M40.5 54H79.5L88 68Q92 78 82 78H38Q28 78 32 68Z" fill="#3fae62"/>'+
 '<path d="M52 10H68V34L88 68Q92 78 82 78H38Q28 78 32 68L52 34Z" fill="none" stroke="#2b3a55" stroke-width="3.5" stroke-linejoin="round"/>'+
 '<rect x="48" y="6" width="24" height="6" rx="3" fill="#2b3a55"/>'+
 '<circle cx="54" cy="66" r="3.5" fill="#fff"/><circle cx="68" cy="62" r="2.5" fill="#fff"/><circle cx="62" cy="22" r="3" fill="#6366f1"/><circle cx="66" cy="46" r="3.5" fill="#6366f1"/>');

I['geography-quiz']=c(
 '<circle cx="60" cy="42" r="31" fill="#4aa3df"/>'+
 '<path d="M42 28Q50 18 62 22Q70 28 60 36Q54 42 56 50Q46 54 42 46Q36 38 42 28Z" fill="#3fae62"/>'+
 '<path d="M70 50Q80 44 84 52Q86 62 76 66Q66 64 70 50Z" fill="#3fae62"/>'+
 '<circle cx="60" cy="42" r="31" fill="none" stroke="#2b3a55" stroke-width="3.5"/>'+
 '<path d="M34 82Q60 70 86 82" fill="none" stroke="#6366f1" stroke-width="5" stroke-linecap="round"/>'+
 '<path d="M60 73V80" stroke="#2b3a55" stroke-width="4"/>');

I['islamic-history-quiz']=c(
 '<rect x="14" y="36" width="12" height="48" fill="#f4efe2" stroke="#c9bda0" stroke-width="1.5"/>'+
 '<rect x="94" y="36" width="12" height="48" fill="#f4efe2" stroke="#c9bda0" stroke-width="1.5"/>'+
 '<polygon points="12,36 20,18 28,36" fill="#2e9d5b"/><polygon points="92,36 100,18 108,36" fill="#2e9d5b"/>'+
 '<circle cx="20" cy="14" r="3" fill="#f7b731"/><circle cx="100" cy="14" r="3" fill="#f7b731"/>'+
 '<rect x="28" y="68" width="64" height="16" fill="#f4efe2" stroke="#c9bda0" stroke-width="1.5"/>'+
 '<path d="M32 70Q32 34 60 34Q88 34 88 70Z" fill="#2e9d5b"/>'+
 '<path d="M60 34V24" stroke="#f7b731" stroke-width="3"/>'+
 '<path d="M63 12a7 7 0 1 0 0 12a5.5 5.5 0 1 1 0-12Z" fill="#f7b731"/>'+
 '<path d="M54 84V76a6 6 0 0 1 12 0V84Z" fill="#2b3a55"/>');

I['inventions-quiz']=c(
 '<g stroke="#6366f1" stroke-width="4" stroke-linecap="round"><path d="M60 3V9M32 12L37 17M88 12L83 17M18 38H25M95 38H102"/></g>'+
 '<circle cx="60" cy="38" r="23" fill="#f7d154"/>'+
 '<path d="M45 58Q60 70 75 58L72 53H48Z" fill="#f7d154"/>'+
 '<rect x="49" y="58" width="22" height="10" rx="3" fill="#cfd6e0"/>'+
 '<rect x="52" y="68" width="16" height="7" rx="3.5" fill="#8b97a8"/>'+
 '<path d="M54 52V40L60 47L66 40V52" fill="none" stroke="#d9960f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'+
 '<path d="M45 28Q49 20 56 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>');

I['animals-quiz']=c(
 '<ellipse cx="60" cy="80" rx="38" ry="6" fill="#a8d8b0"/>'+
 '<g fill="#8b5a2b">'+
 '<ellipse cx="60" cy="56" rx="19" ry="15"/>'+
 '<ellipse cx="33" cy="40" rx="7" ry="10" transform="rotate(-25 33 40)"/>'+
 '<ellipse cx="48" cy="24" rx="7" ry="10" transform="rotate(-8 48 24)"/>'+
 '<ellipse cx="72" cy="24" rx="7" ry="10" transform="rotate(8 72 24)"/>'+
 '<ellipse cx="87" cy="40" rx="7" ry="10" transform="rotate(25 87 40)"/></g>'+
 '<ellipse cx="60" cy="60" rx="9" ry="6" fill="#c98f5e"/>');

I['arabic-language-quiz']=c(
 '<path d="M20 64L58 70V84L20 78Z" fill="#fff" stroke="#2b3a55" stroke-width="3" stroke-linejoin="round"/>'+
 '<path d="M100 64L62 70V84L100 78Z" fill="#fff" stroke="#2b3a55" stroke-width="3" stroke-linejoin="round"/>'+
 '<circle cx="60" cy="36" r="30" fill="#6366f1"/>'+
 '<text x="60" y="52" text-anchor="middle" font-family="Cairo,Tahoma,Arial,sans-serif" font-weight="900" font-size="46" fill="#fff">ض</text>');

I['arabic-proverbs-quiz']=c(
 '<rect x="16" y="12" width="88" height="54" rx="16" fill="#fff" stroke="#2b3a55" stroke-width="3.5"/>'+
 '<path d="M38 66L30 84L56 66Z" fill="#fff" stroke="#2b3a55" stroke-width="3.5" stroke-linejoin="round"/>'+
 '<path d="M37 64.5H55" stroke="#fff" stroke-width="5"/>'+
 '<circle cx="45" cy="34" r="8" fill="#6366f1"/><circle cx="73" cy="34" r="8" fill="#6366f1"/>'+
 '<path d="M52 35Q52 48 41 52M80 35Q80 48 69 52" fill="none" stroke="#6366f1" stroke-width="6" stroke-linecap="round"/>');

I['cooking-quiz']=c(
 '<path d="M38 72V54C24 52 22 28 40 26C42 10 70 8 76 26C94 28 92 52 80 54V72Z" fill="#fff" stroke="#2b3a55" stroke-width="3.5" stroke-linejoin="round"/>'+
 '<rect x="38" y="60" width="42" height="14" rx="2" fill="#6366f1" stroke="#2b3a55" stroke-width="3.5" stroke-linejoin="round"/>'+
 '<path d="M52 36V52M64 34V52M76 38V52" stroke="#cfd6e0" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="M96 40Q104 52 96 70" fill="none" stroke="#f7b731" stroke-width="4" stroke-linecap="round"/>');

I['english-quiz']=c(
 '<rect x="14" y="12" width="92" height="56" rx="16" fill="#fff" stroke="#2b3a55" stroke-width="3.5"/>'+
 '<path d="M80 68L92 84L96 68Z" fill="#fff" stroke="#2b3a55" stroke-width="3.5" stroke-linejoin="round"/>'+
 '<path d="M78 66.5H93" stroke="#fff" stroke-width="5"/>'+
 '<text x="60" y="53" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="38" fill="#2563eb">Aa</text>'+
 '<circle cx="104" cy="14" r="7" fill="#d63a3a"/>');

I['math-quiz']=c(
 '<rect x="34" y="6" width="52" height="78" rx="8" fill="#2b3a55"/>'+
 '<rect x="40" y="12" width="40" height="17" rx="3" fill="#b7e4c7"/>'+
 '<g fill="#fff"><rect x="40" y="35" width="11" height="11" rx="3"/><rect x="54.5" y="35" width="11" height="11" rx="3"/><rect x="40" y="50" width="11" height="11" rx="3"/><rect x="54.5" y="50" width="11" height="11" rx="3"/><rect x="40" y="65" width="11" height="11" rx="3"/><rect x="54.5" y="65" width="11" height="11" rx="3"/></g>'+
 '<g fill="#6366f1"><rect x="69" y="35" width="11" height="26" rx="3"/><rect x="69" y="65" width="11" height="11" rx="3"/></g>'+
 '<path d="M14 30H28M21 23V37" stroke="#f7b731" stroke-width="4.5" stroke-linecap="round"/>'+
 '<path d="M95 55L107 67M107 55L95 67" stroke="#6366f1" stroke-width="4.5" stroke-linecap="round"/>');

/* lifelines — 64x64 */
I.lf_two=l(
 '<g fill="#5b9be0" stroke="#2f6fbf" stroke-width="2.2" stroke-linejoin="round">'+
 '<rect x="23" y="5" width="9.5" height="31" rx="4.7" transform="rotate(-13 28 36)"/>'+
 '<rect x="33.5" y="5" width="9.5" height="31" rx="4.7" transform="rotate(13 38 36)"/>'+
 '<rect x="18" y="31" width="29" height="26" rx="9"/>'+
 '<ellipse cx="46" cy="44" rx="5" ry="9" transform="rotate(32 46 44)"/></g>'+
 '<path d="M26 40H40" stroke="#2f6fbf" stroke-width="2" stroke-linecap="round" opacity=".6"/>');

I.lf_call=l(
 '<g transform="translate(6 6) scale(2.0)">'+
 '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" fill="#22a55a" stroke="#22a55a" stroke-width="1" stroke-linejoin="round"/>'+
 '<path d="M14 2a8 8 0 0 1 8 8M14 6a4 4 0 0 1 4 4" fill="none" stroke="#22a55a" stroke-width="2" stroke-linecap="round"/></g>');

I.lf_swap=l(
 '<g fill="none" stroke="#9a5a2c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="M10 23H50M39 11L51 23L39 35"/><path d="M54 43H14M25 31L13 43L25 55"/></g>');

I.lf_rest=l(
 '<g fill="#e5484d" stroke="#b02a30" stroke-width="2.2" stroke-linejoin="round">'+
 '<rect x="14" y="10" width="8" height="30" rx="4"/><rect x="23" y="5" width="8" height="34" rx="4"/>'+
 '<rect x="32" y="5" width="8" height="34" rx="4"/><rect x="41" y="10" width="8" height="30" rx="4"/>'+
 '<rect x="14" y="28" width="35" height="29" rx="11"/>'+
 '<ellipse cx="11" cy="38" rx="4.5" ry="9" transform="rotate(-35 11 38)"/></g>');

I.lf_trap=l(
 '<rect x="5" y="46" width="54" height="9" rx="4" fill="#8b97a8"/>'+
 '<path d="M8 46A24 24 0 0 1 56 46Z" fill="#f7c948" stroke="#b07d12" stroke-width="3" stroke-linejoin="round"/>'+
 '<path d="M11 46l5 9 5-9 5 9 5-9 5 9 5-9 5 9 5-9 5 9 5-9" fill="#fff" stroke="#b07d12" stroke-width="2" stroke-linejoin="round"/>'+
 '<circle cx="32" cy="33" r="4" fill="#b07d12"/>');

I['algeria-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"6\" fill=\"#f3d9a0\"/><path d=\"M14 78Q38 58 62 78Z\" fill=\"#e8b45c\"/><path d=\"M50 78Q80 52 108 78Z\" fill=\"#d9a441\"/><rect x=\"26\" y=\"40\" width=\"40\" height=\"30\" fill=\"#fff\"/><rect x=\"22\" y=\"36\" width=\"48\" height=\"6\" fill=\"#2e9e6b\"/><path d=\"M32 70V54Q38 46 44 54V70Z\" fill=\"#2e9e6b\"/><path d=\"M48 70V54Q54 46 60 54V70Z\" fill=\"#2e9e6b\"/><path d=\"M28 36Q46 14 64 36Z\" fill=\"#fff\"/><path d=\"M46 14V8\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"92\" cy=\"26\" r=\"11\" fill=\"#f7d154\"/><path d=\"M88 26A6 6 0 1 0 98 22A5 5 0 1 1 88 26Z\" fill=\"#d94a3a\"/>");
I['arab-cuisine']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><path d=\"M38 30 Q60 20 82 30 L76 44 L44 44 Z\" fill=\"#ffd54f\"/><path d=\"M34 42 Q34 70 60 70 Q86 70 86 42 Z\" fill=\"#ffc107\"/><rect x=\"30\" y=\"64\" width=\"60\" height=\"8\" rx=\"4\" fill=\"#ffe082\"/><path d=\"M86 46 Q100 46 98 58 Q96 66 86 62\" stroke=\"#ffe082\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M38 40 Q22 40 20 30 Q20 24 28 26\" stroke=\"#ffe082\" stroke-width=\"4.5\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"24\" r=\"4\" fill=\"#fff3d6\"/><circle cx=\"60\" cy=\"54\" r=\"6\" fill=\"#ff8a65\"/><path d=\"M50 8 Q54 14 50 18 M60 6 Q64 12 60 16 M70 8 Q74 14 70 18\" stroke=\"#ffffff\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.85\"/>");
I['arab-series-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><path d=\"M48 16L60 28L72 16\" fill=\"none\" stroke=\"#f5f5f5\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"16\" y=\"26\" width=\"88\" height=\"46\" rx=\"8\" fill=\"#f5f5f5\"/><rect x=\"22\" y=\"32\" width=\"62\" height=\"34\" rx=\"4\" fill=\"#3b4a6b\"/><circle cx=\"53\" cy=\"47\" r=\"9\" fill=\"#f7d154\"/><path d=\"M40 66Q53 52 66 66Z\" fill=\"#e0556b\"/><path d=\"M53 41L58 47L53 53L48 47Z\" fill=\"#fff\" opacity=\"0.5\"/><circle cx=\"94\" cy=\"40\" r=\"4\" fill=\"#e0556b\"/><circle cx=\"94\" cy=\"53\" r=\"4\" fill=\"#f7d154\"/><rect x=\"88\" y=\"60\" width=\"12\" height=\"4\" rx=\"2\" fill=\"#a8b3c8\"/><rect x=\"38\" y=\"72\" width=\"44\" height=\"6\" rx=\"3\" fill=\"#cfd6e0\"/>");
I['arab-world-quiz']=c("<ellipse cx=\"60\" cy=\"82\" rx=\"30\" ry=\"5\" fill=\"#a8d8b0\"/><circle cx=\"60\" cy=\"44\" r=\"34\" fill=\"#4aa3e8\"/><circle cx=\"60\" cy=\"44\" r=\"34\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\"/><g fill=\"#f6e7c8\"><path d=\"M40 22c6-4 16-5 22-2 4 4-2 8 2 12 5 2 10 6 8 12-3 6-9 4-10 12-1 7-6 12-10 14-4-6-2-12-6-16-5-4-12-4-14-12 0-7 2-14 8-20z\"/><path d=\"M76 24c5 2 10 6 12 12-4 2-8 0-10-4z\"/></g><g fill=\"#e8c88a\"><circle cx=\"52\" cy=\"44\" r=\"2\"/><circle cx=\"62\" cy=\"52\" r=\"2\"/></g><g fill=\"#fff\" opacity=\".55\"><path d=\"M36 30a28 28 0 0 1 12-14c-6 4-10 10-12 14z\"/></g><path d=\"M96 10a12 12 0 1 0 6 18 9 9 0 1 1-6-18z\" fill=\"#ffd54a\"/><path d=\"M100 14l1.6 3.6 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z\" fill=\"#ffd54a\"/>");
I['arabic-poetry-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"5\" fill=\"#a8d8b0\"/><path d=\"M12 30 Q36 22 60 32 L60 70 Q36 60 12 68 Z\" fill=\"#fff6dc\"/><path d=\"M108 30 Q84 22 60 32 L60 70 Q84 60 108 68 Z\" fill=\"#ffeab8\"/><path d=\"M8 33 L12 30 L12 68 L8 71 Z\" fill=\"#b5651d\"/><path d=\"M112 33 L108 30 L108 68 L112 71 Z\" fill=\"#b5651d\"/><path d=\"M60 32 L60 70\" stroke=\"#d9b36c\" stroke-width=\"2\"/><g stroke=\"#c98f5e\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M18 40 Q34 36 52 42\"/><path d=\"M18 48 Q34 44 52 50\"/><path d=\"M18 56 Q34 52 52 58\"/><path d=\"M68 42 Q86 36 102 40\"/><path d=\"M68 50 Q86 44 102 48\"/></g><path d=\"M62 46 Q86 14 112 8 Q104 32 78 44 Z\" fill=\"#ffffff\"/><path d=\"M66 45 Q88 22 108 11\" fill=\"none\" stroke=\"#e8a03d\" stroke-width=\"2\"/><path d=\"M62 46 L56 56 L64 50 Z\" fill=\"#33415c\"/>");
I['bahrain-quiz']=c("<circle cx=\"98\" cy=\"22\" r=\"9\" fill=\"#ffd54f\"/><path d=\"M12 78q8-5 16 0t16 0t16 0t16 0t16 0t16 0\" fill=\"none\" stroke=\"#8fd3ff\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M36 74L48 16L60 74Z\" fill=\"#f4f1ea\"/><path d=\"M60 74L72 16L84 74Z\" fill=\"#ffd9a8\"/><path d=\"M48 16L53 74H36Z\" fill=\"#e3ddd0\"/><rect x=\"56\" y=\"38\" width=\"8\" height=\"6\" rx=\"2\" fill=\"#ef6f6c\"/><rect x=\"56\" y=\"54\" width=\"8\" height=\"6\" rx=\"2\" fill=\"#ef6f6c\"/><path d=\"M60 40L56 30M60 40L64 30M60 40V50\" stroke=\"#8a6d4b\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"20\" cy=\"56\" r=\"7\" fill=\"#ffffff\"/><circle cx=\"18\" cy=\"54\" r=\"2\" fill=\"#d9e4f2\"/>");
I['cars-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"5\" fill=\"#8fc9a0\"/><path d=\"M14 62 L14 52 Q14 48 20 47 L36 44 Q44 28 58 28 L78 28 Q90 28 98 44 L104 47 Q108 49 108 54 L108 62 Q108 65 105 65 L17 65 Q14 65 14 62 Z\" fill=\"#ffc83d\"/><path d=\"M42 44 Q48 33 58 33 L62 33 L62 44 Z\" fill=\"#bfe6ff\"/><path d=\"M67 33 L77 33 Q85 34 90 44 L67 44 Z\" fill=\"#bfe6ff\"/><rect x=\"14\" y=\"56\" width=\"94\" height=\"4\" fill=\"#f29d1f\"/><rect x=\"101\" y=\"50\" width=\"6\" height=\"5\" rx=\"2\" fill=\"#fff6c9\"/><rect x=\"15\" y=\"50\" width=\"5\" height=\"5\" rx=\"2\" fill=\"#ff6b5a\"/><circle cx=\"34\" cy=\"66\" r=\"10\" fill=\"#33415c\"/><circle cx=\"34\" cy=\"66\" r=\"4.5\" fill=\"#e8eef7\"/><circle cx=\"88\" cy=\"66\" r=\"10\" fill=\"#33415c\"/><circle cx=\"88\" cy=\"66\" r=\"4.5\" fill=\"#e8eef7\"/>");
I['cartoons-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><circle cx=\"36\" cy=\"26\" r=\"13\" fill=\"#2b2f3a\"/><circle cx=\"84\" cy=\"26\" r=\"13\" fill=\"#2b2f3a\"/><circle cx=\"60\" cy=\"50\" r=\"28\" fill=\"#2b2f3a\"/><ellipse cx=\"49\" cy=\"52\" rx=\"11\" ry=\"13\" fill=\"#fff\"/><ellipse cx=\"71\" cy=\"52\" rx=\"11\" ry=\"13\" fill=\"#fff\"/><path d=\"M60 50Q49 58 49 66Q60 72 60 62Q60 72 71 66Q71 58 60 50Z\" fill=\"#f5f5f5\" opacity=\"0\"/><circle cx=\"52\" cy=\"54\" r=\"4.5\" fill=\"#2b2f3a\"/><circle cx=\"68\" cy=\"54\" r=\"4.5\" fill=\"#2b2f3a\"/><ellipse cx=\"60\" cy=\"63\" rx=\"4\" ry=\"3\" fill=\"#e0556b\"/><path d=\"M50 70Q60 77 70 70\" fill=\"none\" stroke=\"#f7d154\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"36\" cy=\"26\" r=\"6\" fill=\"#e0556b\"/><circle cx=\"84\" cy=\"26\" r=\"6\" fill=\"#e0556b\"/>");
I['chemistry-physics']=c("<ellipse cx=\"60\" cy=\"82\" rx=\"38\" ry=\"5\" fill=\"#a8d8b0\"/><path d=\"M48 12H72V32L92 68C95 74 91 80 85 80H35C29 80 25 74 28 68L48 32Z\" fill=\"#fff\" fill-opacity=\".9\"/><path d=\"M38 56H82L92 70C95 75 91 80 85 80H35C29 80 25 75 28 70Z\" fill=\"#7be0a3\"/><rect x=\"44\" y=\"9\" width=\"32\" height=\"7\" rx=\"3.5\" fill=\"#ffd166\"/><circle cx=\"52\" cy=\"66\" r=\"5\" fill=\"#fff\" fill-opacity=\".8\"/><circle cx=\"68\" cy=\"62\" r=\"3.5\" fill=\"#fff\" fill-opacity=\".8\"/><circle cx=\"62\" cy=\"48\" r=\"3\" fill=\"#7be0a3\"/><circle cx=\"58\" cy=\"38\" r=\"2.2\" fill=\"#7be0a3\"/><ellipse cx=\"102\" cy=\"26\" rx=\"14\" ry=\"5.5\" transform=\"rotate(35 102 26)\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"2.5\"/><ellipse cx=\"102\" cy=\"26\" rx=\"14\" ry=\"5.5\" transform=\"rotate(-35 102 26)\" fill=\"none\" stroke=\"#ff8fa3\" stroke-width=\"2.5\"/><circle cx=\"102\" cy=\"26\" r=\"4\" fill=\"#fff\"/>");
I['emoji-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"34\" ry=\"5\" fill=\"#a8d8b0\"/><circle cx=\"60\" cy=\"43\" r=\"31\" fill=\"#ffd23f\"/><path d=\"M36 26 Q46 12 62 13\" fill=\"none\" stroke=\"#fff3b0\" stroke-width=\"5\" stroke-linecap=\"round\"/><ellipse cx=\"49\" cy=\"37\" rx=\"4.5\" ry=\"6.5\" fill=\"#5b3a1e\"/><ellipse cx=\"71\" cy=\"37\" rx=\"4.5\" ry=\"6.5\" fill=\"#5b3a1e\"/><circle cx=\"47.5\" cy=\"34.5\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"69.5\" cy=\"34.5\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"41\" cy=\"52\" r=\"5\" fill=\"#ff9a8a\"/><circle cx=\"79\" cy=\"52\" r=\"5\" fill=\"#ff9a8a\"/><path d=\"M44 52 Q60 70 76 52 Z\" fill=\"#8c2f2f\"/><path d=\"M49 58 Q60 64 71 58 Q60 61 49 58 Z\" fill=\"#fff\"/><path d=\"M96 14 C96 8 106 8 106 15 C106 21 98 25 96 29 C94 25 86 21 86 15 C86 8 96 8 96 14 Z\" fill=\"#ff6b81\"/><path d=\"M16 20 L18.5 25 L23.5 27.5 L18.5 30 L16 35 L13.5 30 L8.5 27.5 L13.5 25 Z\" fill=\"#fff\"/>");
I['food-world']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><path d=\"M26 40 L94 40 Q92 66 60 70 Q28 66 26 40 Z\" fill=\"#ffffff\"/><rect x=\"24\" y=\"36\" width=\"72\" height=\"7\" rx=\"3.5\" fill=\"#fff3d6\"/><circle cx=\"44\" cy=\"34\" r=\"6\" fill=\"#ff8a65\"/><circle cx=\"58\" cy=\"30\" r=\"7\" fill=\"#ffd54f\"/><circle cx=\"73\" cy=\"34\" r=\"6\" fill=\"#81c784\"/><path d=\"M36 50 Q60 60 84 50\" stroke=\"#ffb74d\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><rect x=\"82\" y=\"10\" width=\"3.5\" height=\"30\" rx=\"1.7\" fill=\"#ffe0b2\" transform=\"rotate(18 83 25)\"/><rect x=\"90\" y=\"10\" width=\"3.5\" height=\"30\" rx=\"1.7\" fill=\"#ffcc80\" transform=\"rotate(26 92 25)\"/><path d=\"M44 70 L76 70 L72 76 L48 76 Z\" fill=\"#ffe0b2\"/>");
I['human-body']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><path d=\"M60 74C30 54 20 40 20 28C20 17 28 10 38 10C46 10 54 15 60 23C66 15 74 10 82 10C92 10 100 17 100 28C100 40 90 54 60 74Z\" fill=\"#ff5d6c\"/><path d=\"M32 22C32 18 36 15 40 15C43 15 46 17 48 19\" fill=\"none\" stroke=\"#ffb3ba\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M12 44H38L46 28L58 58L68 36L74 44H108\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"108\" cy=\"44\" r=\"3.5\" fill=\"#fff\"/><circle cx=\"12\" cy=\"44\" r=\"3.5\" fill=\"#fff\"/>");
I['iraq-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"6\" fill=\"#e8c98a\"/><circle cx=\"92\" cy=\"22\" r=\"9\" fill=\"#ffd96b\"/><rect x=\"26\" y=\"62\" width=\"56\" height=\"16\" rx=\"2\" fill=\"#d9a05b\"/><rect x=\"34\" y=\"48\" width=\"40\" height=\"15\" rx=\"2\" fill=\"#e8b66f\"/><rect x=\"42\" y=\"35\" width=\"24\" height=\"14\" rx=\"2\" fill=\"#f4cc88\"/><rect x=\"50\" y=\"26\" width=\"8\" height=\"10\" rx=\"1\" fill=\"#fff1cf\"/><path d=\"M52 78 L58 62 L66 62 L72 78 Z\" fill=\"#b97f3e\"/><rect x=\"92\" y=\"52\" width=\"4\" height=\"26\" fill=\"#8b5a2b\"/><path d=\"M94 54 Q82 44 76 50 Q86 48 94 54 Z\" fill=\"#7bc67e\"/><path d=\"M94 54 Q106 44 112 50 Q102 48 94 54 Z\" fill=\"#5fb36a\"/><path d=\"M94 54 Q94 40 94 38 Q98 44 94 54 Z\" fill=\"#7bc67e\"/><path d=\"M8 84 Q20 78 32 84\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>");
I['jordan-history-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><rect x=\"32\" y=\"42\" width=\"56\" height=\"38\" fill=\"#f6e7c8\"/><rect x=\"24\" y=\"32\" width=\"16\" height=\"48\" fill=\"#ecd3a0\"/><rect x=\"80\" y=\"32\" width=\"16\" height=\"48\" fill=\"#ecd3a0\"/><path d=\"M22 32v-6h5v3h3v-3h4v3h3v-3h4v6zM78 32v-6h4v3h3v-3h4v3h3v-3h5v6z\" fill=\"#ecd3a0\"/><path d=\"M50 80V62a10 10 0 0 1 20 0V80z\" fill=\"#8b5a2b\"/><rect x=\"59\" y=\"10\" width=\"2\" height=\"30\" fill=\"#fff\"/><g><rect x=\"61\" y=\"11\" width=\"22\" height=\"4.5\" fill=\"#222\"/><rect x=\"61\" y=\"15.5\" width=\"22\" height=\"4.5\" fill=\"#fff\"/><rect x=\"61\" y=\"20\" width=\"22\" height=\"4.5\" fill=\"#2e9e55\"/><path d=\"M61 11v13.5l10-6.75z\" fill=\"#e0262e\"/></g><circle cx=\"60\" cy=\"9\" r=\"2\" fill=\"#ffd54a\"/>");
I['jordan-sites-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><path d=\"M12 80L28 36l12 20 10-14 8 38z\" fill=\"#f2a98a\"/><path d=\"M108 80L92 36 80 56 70 42l-8 38z\" fill=\"#f2a98a\"/><rect x=\"34\" y=\"30\" width=\"52\" height=\"50\" fill=\"#f7c4a3\"/><rect x=\"30\" y=\"26\" width=\"60\" height=\"6\" fill=\"#fbd9bf\"/><g fill=\"#fbd9bf\"><rect x=\"38\" y=\"32\" width=\"6\" height=\"44\"/><rect x=\"76\" y=\"32\" width=\"6\" height=\"44\"/></g><path d=\"M46 80V56a14 14 0 0 1 28 0V80z\" fill=\"#a8613f\"/><rect x=\"52\" y=\"44\" width=\"16\" height=\"4\" fill=\"#fbd9bf\"/><path d=\"M60 12l14 14H46z\" fill=\"#fbd9bf\"/><circle cx=\"60\" cy=\"22\" r=\"3\" fill=\"#ffd54a\"/><g fill=\"#d98863\"><rect x=\"36\" y=\"62\" width=\"4\" height=\"2\"/><rect x=\"80\" y=\"62\" width=\"4\" height=\"2\"/><rect x=\"44\" y=\"34\" width=\"32\" height=\"2\"/></g><circle cx=\"100\" cy=\"16\" r=\"7\" fill=\"#ffd54a\"/>");
I['kuwait-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"6\" fill=\"#a8d8b0\"/><path d=\"M20 76q6-4 12 0t12 0t12 0t12 0t12 0t12 0t12 0\" fill=\"none\" stroke=\"#8fd3ff\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><polygon points=\"48,80 52,26 56,80\" fill=\"#f4f1ea\"/><polygon points=\"74.500,80 78,46 81.500,80\" fill=\"#f4f1ea\"/><polygon points=\"35.500,80 38,58 40.500,80\" fill=\"#f4f1ea\"/><path d=\"M52 26V10M78 46V32M38 58V48\" stroke=\"#f4f1ea\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"52\" cy=\"38\" r=\"10\" fill=\"#ffd54f\"/><circle cx=\"52\" cy=\"38\" r=\"6\" fill=\"#29a8e0\"/><path d=\"M44 38h16\" stroke=\"#ffffff\" stroke-width=\"1.500\"/><circle cx=\"78\" cy=\"52\" r=\"6\" fill=\"#ffd54f\"/><circle cx=\"78\" cy=\"52\" r=\"3\" fill=\"#29a8e0\"/>");
I['morocco-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><rect x=\"44\" y=\"26\" width=\"32\" height=\"52\" fill=\"#e8b45c\"/><rect x=\"40\" y=\"22\" width=\"40\" height=\"6\" fill=\"#c8793c\"/><rect x=\"50\" y=\"12\" width=\"20\" height=\"10\" fill=\"#e8b45c\"/><path d=\"M54 12Q60 2 66 12Z\" fill=\"#2e9e6b\"/><path d=\"M52 78V58Q60 46 68 58V78Z\" fill=\"#7a3b1d\"/><path d=\"M52 40Q60 30 68 40\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.5\"/><rect x=\"48\" y=\"34\" width=\"24\" height=\"3\" fill=\"#2e9e6b\"/><path d=\"M26 78V56Q34 48 42 56V78Z\" fill=\"#f3e3c0\"/><path d=\"M78 78V56Q86 48 94 56V78Z\" fill=\"#f3e3c0\"/><circle cx=\"34\" cy=\"64\" r=\"3\" fill=\"#c8793c\"/><circle cx=\"86\" cy=\"64\" r=\"3\" fill=\"#c8793c\"/><path d=\"M60 46L64 52H56Z\" fill=\"#d94a3a\"/>");
I['movies-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><rect x=\"18\" y=\"32\" width=\"84\" height=\"40\" rx=\"5\" fill=\"#2b2f3a\"/><rect x=\"18\" y=\"20\" width=\"84\" height=\"14\" rx=\"3\" fill=\"#f5f5f5\"/><path d=\"M26 20L36 34H46L36 20Z\" fill=\"#2b2f3a\"/><path d=\"M50 20L60 34H70L60 20Z\" fill=\"#2b2f3a\"/><path d=\"M74 20L84 34H94L84 20Z\" fill=\"#2b2f3a\"/><circle cx=\"60\" cy=\"53\" r=\"14\" fill=\"#f7d154\"/><path d=\"M55 46L69 53L55 60Z\" fill=\"#2b2f3a\"/><circle cx=\"26\" cy=\"42\" r=\"2.5\" fill=\"#f5f5f5\"/><circle cx=\"26\" cy=\"62\" r=\"2.5\" fill=\"#f5f5f5\"/><circle cx=\"94\" cy=\"42\" r=\"2.5\" fill=\"#f5f5f5\"/><circle cx=\"94\" cy=\"62\" r=\"2.5\" fill=\"#f5f5f5\"/>");
I['olympics-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><rect x=\"14\" y=\"14\" width=\"92\" height=\"60\" rx=\"10\" fill=\"#fff\"/><g fill=\"none\" stroke-width=\"5\"><circle cx=\"38\" cy=\"34\" r=\"14\" stroke=\"#0081c8\"/><circle cx=\"60\" cy=\"34\" r=\"14\" stroke=\"#2b2b2b\"/><circle cx=\"82\" cy=\"34\" r=\"14\" stroke=\"#ee334e\"/><circle cx=\"49\" cy=\"50\" r=\"14\" stroke=\"#fcb131\"/><circle cx=\"71\" cy=\"50\" r=\"14\" stroke=\"#00a651\"/></g>");
I['palestine-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><rect x=\"26\" y=\"58\" width=\"68\" height=\"20\" fill=\"#f3e3c0\"/><rect x=\"30\" y=\"44\" width=\"10\" height=\"14\" fill=\"#f3e3c0\"/><rect x=\"80\" y=\"44\" width=\"10\" height=\"14\" fill=\"#f3e3c0\"/><path d=\"M36 58V40Q60 4 84 40V58Z\" fill=\"#f7d154\"/><path d=\"M60 8V16\" stroke=\"#f7d154\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M52 22A8 8 0 1 0 62 14A6 6 0 1 1 52 22Z\" fill=\"#fff\"/><path d=\"M52 78V64Q60 54 68 64V78Z\" fill=\"#c8793c\"/><path d=\"M36 58H84\" stroke=\"#d9a441\" stroke-width=\"2\"/><circle cx=\"35\" cy=\"50\" r=\"2\" fill=\"#c8793c\"/><circle cx=\"85\" cy=\"50\" r=\"2\" fill=\"#c8793c\"/>");
I['photo-animals']=c("<ellipse cx=\"60\" cy=\"81\" rx=\"40\" ry=\"5\" fill=\"#a8d8b0\"/><rect x=\"14\" y=\"22\" width=\"92\" height=\"55\" rx=\"10\" fill=\"#fff6e0\"/><rect x=\"34\" y=\"14\" width=\"26\" height=\"12\" rx=\"4\" fill=\"#ffd27a\"/><rect x=\"20\" y=\"28\" width=\"12\" height=\"7\" rx=\"3\" fill=\"#ff8a65\"/><circle cx=\"62\" cy=\"50\" r=\"24\" fill=\"#33415c\"/><circle cx=\"62\" cy=\"50\" r=\"20\" fill=\"#9ad9f5\"/><circle cx=\"62\" cy=\"50\" r=\"15\" fill=\"#f2a93b\"/><circle cx=\"50\" cy=\"38\" r=\"5\" fill=\"#c9761c\"/><circle cx=\"74\" cy=\"38\" r=\"5\" fill=\"#c9761c\"/><circle cx=\"62\" cy=\"50\" r=\"11\" fill=\"#ffd27a\"/><circle cx=\"58\" cy=\"47\" r=\"1.8\" fill=\"#33415c\"/><circle cx=\"66\" cy=\"47\" r=\"1.8\" fill=\"#33415c\"/><ellipse cx=\"62\" cy=\"53\" rx=\"3\" ry=\"2\" fill=\"#c9761c\"/><circle cx=\"96\" cy=\"31\" r=\"3\" fill=\"#ff6b5a\"/>");
I['photo-arab-places']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"46\" ry=\"6\" fill=\"#e8c98a\"/><circle cx=\"92\" cy=\"20\" r=\"9\" fill=\"#ffd35c\"/><path d=\"M8 80 L44 26 L80 80 Z\" fill=\"#f5deb0\"/><path d=\"M44 26 L80 80 L58 80 Z\" fill=\"#e2bd7c\"/><path d=\"M52 80 L76 46 L104 80 Z\" fill=\"#f0cf93\"/><path d=\"M76 46 L104 80 L88 80 Z\" fill=\"#d9ad6a\"/><rect x=\"18\" y=\"62\" width=\"40\" height=\"3\" fill=\"#fff\" opacity=\".0\"/><path d=\"M26 80 V68 a6 6 0 0 1 12 0 V80 Z\" fill=\"#b98a4a\"/><rect x=\"20\" y=\"58\" width=\"24\" height=\"3\" rx=\"1\" fill=\"#fff6e0\"/><circle cx=\"26\" cy=\"38\" r=\"2\" fill=\"#fff\" opacity=\".8\"/><circle cx=\"14\" cy=\"26\" r=\"1.5\" fill=\"#fff\" opacity=\".8\"/>");
I['photo-food']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><ellipse cx=\"60\" cy=\"66\" rx=\"40\" ry=\"12\" fill=\"#ffffff\"/><ellipse cx=\"60\" cy=\"64\" rx=\"30\" ry=\"8\" fill=\"#e8eef5\"/><circle cx=\"42\" cy=\"44\" r=\"15\" fill=\"#e8453c\"/><path d=\"M42 30 q2-8 9-10\" stroke=\"#6b4423\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"52\" cy=\"25\" rx=\"7\" ry=\"3.5\" fill=\"#5fb85a\" transform=\"rotate(-25 52 25)\"/><circle cx=\"37\" cy=\"40\" r=\"3.5\" fill=\"#f7a9a4\"/><circle cx=\"78\" cy=\"48\" r=\"13\" fill=\"#ff9f1c\"/><circle cx=\"78\" cy=\"48\" r=\"9.5\" fill=\"#ffc15e\"/><path d=\"M78 48 L78 38.5 M78 48 L87.5 48 M78 48 L71.3 54.7 M78 48 L71.3 41.3\" stroke=\"#ff9f1c\" stroke-width=\"1.6\"/><path d=\"M58 60 q14-14 34-4 q-18 2-34 4z\" fill=\"#ffe14d\"/>");
I['photo-landmarks']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"46\" ry=\"6\" fill=\"#a8d8b0\"/>\n<polygon points=\"12,78 34,78 23,52\" fill=\"#f2c879\"/>\n<polygon points=\"23,52 34,78 29,78\" fill=\"#d9a653\"/>\n<circle cx=\"96\" cy=\"22\" r=\"7\" fill=\"#ffe48a\"/>\n<polygon points=\"60,10 66,34 54,34\" fill=\"#ffffff\"/>\n<polygon points=\"54,34 66,34 70,56 50,56\" fill=\"#f1f5fb\"/>\n<polygon points=\"50,56 70,56 78,78 74,78 60,64 46,78 42,78\" fill=\"#ffffff\"/>\n<rect x=\"49\" y=\"34\" width=\"22\" height=\"3\" fill=\"#c7d2e4\"/>\n<rect x=\"46\" y=\"55\" width=\"28\" height=\"3\" fill=\"#c7d2e4\"/>\n<path d=\"M81 78 V58 a8 8 0 0 1 16 0 V78 Z\" fill=\"#f7d6c4\"/>\n<path d=\"M81 58 a8 8 0 0 1 16 0 Z\" fill=\"#e8a98c\"/>\n<rect x=\"88\" y=\"50\" width=\"2\" height=\"6\" fill=\"#ffffff\"/>\n<rect x=\"85\" y=\"64\" width=\"8\" height=\"14\" rx=\"4\" fill=\"#c0765a\"/>");
I['photo-portraits']=c("<rect x=\"30\" y=\"12\" width=\"60\" height=\"62\" rx=\"6\" fill=\"#8b5a2b\"/><rect x=\"35\" y=\"17\" width=\"50\" height=\"52\" rx=\"3\" fill=\"#fff3d6\"/><circle cx=\"60\" cy=\"38\" r=\"12\" fill=\"#e8b98a\"/><path d=\"M48 36 Q50 22 60 24 Q72 22 72 36 Q68 28 60 29 Q52 28 48 36Z\" fill=\"#cfd4da\"/><path d=\"M42 69 Q42 52 60 52 Q78 52 78 69Z\" fill=\"#2f4a7a\"/><path d=\"M56 52 L60 60 L64 52Z\" fill=\"#fff\"/><circle cx=\"55\" cy=\"38\" r=\"1.6\" fill=\"#333\"/><circle cx=\"65\" cy=\"38\" r=\"1.6\" fill=\"#333\"/><path d=\"M56 44 Q60 47 64 44\" stroke=\"#9a5b3c\" stroke-width=\"1.6\" fill=\"none\"/><circle cx=\"60\" cy=\"14\" r=\"3\" fill=\"#f5c542\"/><ellipse cx=\"60\" cy=\"81\" rx=\"34\" ry=\"5\" fill=\"#a8d8b0\"/>");
I['photo-space']=c("<ellipse cx=\"60\" cy=\"46\" rx=\"44\" ry=\"10\" fill=\"none\" stroke=\"#fff3c9\" stroke-width=\"5\" transform=\"rotate(-18 60 46)\"/><circle cx=\"60\" cy=\"42\" r=\"22\" fill=\"#ffc861\"/><path d=\"M40 36 Q60 30 80 36 L81 42 Q60 36 39 42 Z\" fill=\"#f29d4a\"/><path d=\"M38.500 49 Q60 55 81.500 49 L79 55 Q60 61 41 55 Z\" fill=\"#e8884a\"/><path d=\"M16 46 A44 10 0 0 0 104 46\" fill=\"none\" stroke=\"#fff3c9\" stroke-width=\"5\" transform=\"rotate(-18 60 46)\"/><circle cx=\"20\" cy=\"20\" r=\"3\" fill=\"#fff\"/><circle cx=\"102\" cy=\"16\" r=\"2.500\" fill=\"#fff\"/><circle cx=\"14\" cy=\"64\" r=\"2\" fill=\"#fff\"/><circle cx=\"104\" cy=\"70\" r=\"3\" fill=\"#fff\"/><circle cx=\"88\" cy=\"12\" r=\"1.800\" fill=\"#ffe9a8\"/><circle cx=\"34\" cy=\"10\" r=\"1.800\" fill=\"#ffe9a8\"/><circle cx=\"26\" cy=\"72\" r=\"5\" fill=\"#d9e2ee\"/><circle cx=\"24.500\" cy=\"70.500\" r=\"1.300\" fill=\"#aab8c9\"/>");
I['plants-nature']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/><circle cx=\"92\" cy=\"22\" r=\"9\" fill=\"#ffe082\"/><rect x=\"56\" y=\"48\" width=\"8\" height=\"30\" rx=\"3\" fill=\"#d7a97a\"/><circle cx=\"60\" cy=\"34\" r=\"20\" fill=\"#66bb6a\"/><circle cx=\"44\" cy=\"46\" r=\"13\" fill=\"#81c784\"/><circle cx=\"77\" cy=\"46\" r=\"13\" fill=\"#4caf50\"/><circle cx=\"52\" cy=\"30\" r=\"4\" fill=\"#c8e6c9\"/><path d=\"M26 78 Q22 66 30 60 Q34 70 26 78 Z\" fill=\"#c8e6c9\"/><circle cx=\"92\" cy=\"72\" r=\"4\" fill=\"#ff8a80\"/><circle cx=\"92\" cy=\"72\" r=\"1.6\" fill=\"#fff3d6\"/><path d=\"M92 76 L92 80\" stroke=\"#c8e6c9\" stroke-width=\"2\"/>");
I['qatar-quiz']=c("<circle cx=\"94\" cy=\"22\" r=\"9\" fill=\"#ffd54f\"/><path d=\"M16 78q7-5 14 0t14 0t14 0t14 0t14 0t14 0t14 0\" fill=\"none\" stroke=\"#8fd3ff\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M22 58H98L88 72Q60 78 32 72Z\" fill=\"#a8693a\"/><path d=\"M26 62H94\" stroke=\"#7a4a24\" stroke-width=\"2.500\"/><path d=\"M58 14V58\" stroke=\"#f4f1ea\" stroke-width=\"3\" stroke-linecap=\"round\"/><polygon points=\"61,16 61,55 92,55\" fill=\"#ffffff\"/><polygon points=\"55,26 55,55 28,55\" fill=\"#ffe9b8\"/><path d=\"M98 58l8-8\" stroke=\"#f4f1ea\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"20\" cy=\"38\" r=\"5\" fill=\"#ffffff\"/><circle cx=\"18.500\" cy=\"36.500\" r=\"1.500\" fill=\"#d9e4f2\"/>");
I['riddles-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"30\" ry=\"5\" fill=\"#a8d8b0\"/><circle cx=\"60\" cy=\"38\" r=\"26\" fill=\"#ffd23f\"/><ellipse cx=\"50\" cy=\"28\" rx=\"8\" ry=\"5\" fill=\"#fff3b0\" transform=\"rotate(-30 50 28)\"/><path d=\"M48 58 L72 58 L70 68 L50 68 Z\" fill=\"#f2f2f2\"/><rect x=\"50\" y=\"68\" width=\"20\" height=\"5\" rx=\"2.5\" fill=\"#cfd6e0\"/><rect x=\"53\" y=\"72\" width=\"14\" height=\"5\" rx=\"2.5\" fill=\"#9aa5b5\"/><path d=\"M52 31 Q52 22 60 22 Q68 22 68 30 Q68 35 61 38 Q59 39 59 43\" fill=\"none\" stroke=\"#e8590c\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"59\" cy=\"49\" r=\"3.2\" fill=\"#e8590c\"/><path d=\"M14 16 L17 22 L23 25 L17 28 L14 34 L11 28 L5 25 L11 22 Z\" fill=\"#fff\"/><path d=\"M102 14 L104.5 19 L109.5 21.5 L104.5 24 L102 29 L99.5 24 L94.5 21.5 L99.5 19 Z\" fill=\"#fff\"/><circle cx=\"100\" cy=\"52\" r=\"3\" fill=\"#ffe08a\"/>");
I['rivers-mountains']=c("<circle cx=\"96\" cy=\"20\" r=\"9\" fill=\"#ffd95a\"/><polygon points=\"8,66 38,20 68,66\" fill=\"#7f93a8\"/><polygon points=\"38,20 68,66 50,66\" fill=\"#667a90\"/><polygon points=\"38,20 31,31 36,29 39,33 43,28 46,31\" fill=\"#fff\"/><polygon points=\"52,66 80,32 110,66\" fill=\"#93a8bd\"/><polygon points=\"80,32 110,66 94,66\" fill=\"#7d93aa\"/><polygon points=\"80,32 74,40 78,38 81,42 85,37 87,40\" fill=\"#fff\"/><path d=\"M8 66Q60 58 112 66V80Q60 86 8 80Z\" fill=\"#7ccf8a\"/><path d=\"M56 63C54 68 66 70 60 74C54 78 68 80 64 83\" fill=\"none\" stroke=\"#4fb3e8\" stroke-width=\"5\" stroke-linecap=\"round\"/>");
I['space-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#7aa2f7\" opacity=\".5\"/><circle cx=\"58\" cy=\"46\" r=\"26\" fill=\"#ffb347\"/><path d=\"M36 34C48 38 62 34 80 40\" fill=\"none\" stroke=\"#ff8c42\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M33 52C48 56 68 52 82 58\" fill=\"none\" stroke=\"#ffd9a0\" stroke-width=\"5\" stroke-linecap=\"round\"/><ellipse cx=\"58\" cy=\"48\" rx=\"46\" ry=\"11\" transform=\"rotate(-18 58 48)\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5\"/><path d=\"M22 34L25 40L31 41L26 45L28 51L22 47L16 51L18 45L13 41L19 40Z\" fill=\"#fff6a8\"/><circle cx=\"100\" cy=\"14\" r=\"3.5\" fill=\"#fff\"/><circle cx=\"14\" cy=\"14\" r=\"2.5\" fill=\"#fff\"/><circle cx=\"104\" cy=\"66\" r=\"2.5\" fill=\"#fff6a8\"/><circle cx=\"92\" cy=\"30\" r=\"2\" fill=\"#fff\"/>");
I['syria-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"6\" fill=\"#e8c98a\"/><circle cx=\"60\" cy=\"24\" r=\"10\" fill=\"#ffd96b\"/><rect x=\"18\" y=\"38\" width=\"84\" height=\"7\" rx=\"1.5\" fill=\"#f4e0b8\"/><rect x=\"18\" y=\"45\" width=\"84\" height=\"3\" fill=\"#d9a05b\"/><rect x=\"24\" y=\"48\" width=\"9\" height=\"30\" fill=\"#f4d9a0\"/><rect x=\"45\" y=\"48\" width=\"9\" height=\"30\" fill=\"#f4d9a0\"/><rect x=\"66\" y=\"48\" width=\"9\" height=\"30\" fill=\"#f4d9a0\"/><rect x=\"87\" y=\"48\" width=\"9\" height=\"30\" fill=\"#f4d9a0\"/><rect x=\"21\" y=\"48\" width=\"15\" height=\"4\" rx=\"1\" fill=\"#e8b66f\"/><rect x=\"42\" y=\"48\" width=\"15\" height=\"4\" rx=\"1\" fill=\"#e8b66f\"/><rect x=\"63\" y=\"48\" width=\"15\" height=\"4\" rx=\"1\" fill=\"#e8b66f\"/><rect x=\"84\" y=\"48\" width=\"15\" height=\"4\" rx=\"1\" fill=\"#e8b66f\"/>");
I['tech-internet']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"5\" fill=\"#8fc9a0\"/><rect x=\"20\" y=\"14\" width=\"80\" height=\"50\" rx=\"5\" fill=\"#e8eef7\"/><rect x=\"26\" y=\"20\" width=\"68\" height=\"38\" rx=\"2\" fill=\"#2d4a7a\"/><circle cx=\"60\" cy=\"39\" r=\"15\" fill=\"none\" stroke=\"#7fe0ff\" stroke-width=\"3\"/><ellipse cx=\"60\" cy=\"39\" rx=\"6\" ry=\"15\" fill=\"none\" stroke=\"#7fe0ff\" stroke-width=\"2.5\"/><path d=\"M45 39 H75 M48 31 H72 M48 47 H72\" stroke=\"#7fe0ff\" stroke-width=\"2.5\" fill=\"none\"/><rect x=\"52\" y=\"64\" width=\"16\" height=\"7\" fill=\"#c3cfe2\"/><rect x=\"38\" y=\"71\" width=\"44\" height=\"5\" rx=\"2.5\" fill=\"#ffc83d\"/><circle cx=\"94\" cy=\"18\" r=\"5\" fill=\"#ff6b5a\"/>");
I['tennis-basketball']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"6\" fill=\"#a8d8b0\"/><g transform=\"rotate(-30 36 40)\"><rect x=\"33\" y=\"52\" width=\"6\" height=\"26\" rx=\"3\" fill=\"#8b5a2b\"/><ellipse cx=\"36\" cy=\"32\" rx=\"16\" ry=\"21\" fill=\"#fff\" fill-opacity=\"0.25\" stroke=\"#fff\" stroke-width=\"4\"/><path d=\"M36 11V53M20 32H52M24 20H48M24 44H48\" stroke=\"#fff\" stroke-width=\"1.5\"/></g><circle cx=\"80\" cy=\"50\" r=\"24\" fill=\"#f28c28\"/><path d=\"M80 26V74M56 50H104\" stroke=\"#5a2d0c\" stroke-width=\"2.5\"/><path d=\"M63 33C72 42 72 58 63 67M97 33C88 42 88 58 97 67\" stroke=\"#5a2d0c\" stroke-width=\"2.5\" fill=\"none\"/><circle cx=\"30\" cy=\"72\" r=\"7\" fill=\"#d9f03d\"/><path d=\"M24 69C28 72 28 74 25 77\" stroke=\"#fff\" stroke-width=\"1.5\" fill=\"none\"/>");
I['video-games']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"5\" fill=\"#8fc9a0\"/><path d=\"M30 26 Q16 26 12 48 Q9 66 18 70 Q27 73 34 60 L44 56 H76 L86 60 Q93 73 102 70 Q111 66 108 48 Q104 26 90 26 Z\" fill=\"#f2f5fa\"/><rect x=\"26\" y=\"38\" width=\"22\" height=\"7\" rx=\"2\" fill=\"#33415c\"/><rect x=\"33.5\" y=\"30.5\" width=\"7\" height=\"22\" rx=\"2\" fill=\"#33415c\"/><circle cx=\"84\" cy=\"36\" r=\"5\" fill=\"#ff6b5a\"/><circle cx=\"94\" cy=\"46\" r=\"5\" fill=\"#ffc83d\"/><circle cx=\"74\" cy=\"46\" r=\"5\" fill=\"#4cc38a\"/><circle cx=\"84\" cy=\"56\" r=\"5\" fill=\"#4d9bff\"/><rect x=\"54\" y=\"38\" width=\"5\" height=\"3\" rx=\"1.5\" fill=\"#9aa8c0\"/><rect x=\"62\" y=\"38\" width=\"5\" height=\"3\" rx=\"1.5\" fill=\"#9aa8c0\"/>");
I['world-capitals']=c("<ellipse cx=\"56\" cy=\"80\" rx=\"34\" ry=\"5\" fill=\"#a8d8b0\"/><circle cx=\"56\" cy=\"44\" r=\"30\" fill=\"#eaf6ff\"/><path d=\"M38 28Q48 22 54 30Q50 38 42 38Q34 36 38 28Z\" fill=\"#7ccf8a\"/><path d=\"M58 40Q70 34 78 42Q76 54 68 58Q64 66 60 60Q54 50 58 40Z\" fill=\"#7ccf8a\"/><path d=\"M36 52Q44 50 46 58Q42 66 36 62Z\" fill=\"#7ccf8a\"/><ellipse cx=\"56\" cy=\"44\" rx=\"13\" ry=\"30\" fill=\"none\" stroke=\"#9fc9ea\" stroke-width=\"2\"/><path d=\"M26 44H86\" stroke=\"#9fc9ea\" stroke-width=\"2\"/><path d=\"M86 8C79 8 74 13 74 20C74 29 86 42 86 42C86 42 98 29 98 20C98 13 93 8 86 8Z\" fill=\"#f2504b\"/><circle cx=\"86\" cy=\"20\" r=\"5\" fill=\"#fff\"/>");
I['world-cup-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"6\" fill=\"#a8d8b0\"/><rect x=\"34\" y=\"66\" width=\"32\" height=\"9\" rx=\"2\" fill=\"#b8860b\"/><rect x=\"40\" y=\"58\" width=\"20\" height=\"9\" fill=\"#e6b422\"/><path d=\"M36 14H64V30C64 44 58 54 50 58C42 54 36 44 36 30Z\" fill=\"#ffd54a\"/><path d=\"M36 20H28C26 32 32 38 38 38M64 20H72C74 32 68 38 62 38\" fill=\"none\" stroke=\"#e6b422\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"90\" cy=\"62\" r=\"15\" fill=\"#fff\" stroke=\"#2b3a55\" stroke-width=\"2.5\"/><path d=\"M90 55L96 59L94 66H86L84 59Z\" fill=\"#2b3a55\"/><path d=\"M90 55V48M96 59L102 57M94 66L98 72M86 66L82 72M84 59L78 57\" stroke=\"#2b3a55\" stroke-width=\"2\" fill=\"none\"/>");
I['world-landmarks']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"42\" ry=\"6\" fill=\"#a8d8b0\"/><circle cx=\"94\" cy=\"20\" r=\"9\" fill=\"#ffd95a\"/><polygon points=\"8,78 44,26 80,78\" fill=\"#f2c26b\"/><polygon points=\"44,26 80,78 58,78\" fill=\"#d9a04a\"/><polygon points=\"52,78 80,40 108,78\" fill=\"#f7d58a\"/><polygon points=\"80,40 108,78 92,78\" fill=\"#e2b45c\"/><path d=\"M20 78H100\" stroke=\"#e8c27a\" stroke-width=\"2\"/><rect x=\"14\" y=\"14\" width=\"3\" height=\"3\" rx=\"1\" fill=\"#fff\"/><rect x=\"30\" y=\"12\" width=\"3\" height=\"3\" rx=\"1\" fill=\"#fff\"/>");

I['ancient-civilizations']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/>\n<path d=\"M12 78L44 26L76 78Z\" fill=\"#f5d98a\"/>\n<path d=\"M44 26L76 78H44Z\" fill=\"#e0b455\"/>\n<path d=\"M62 78L84 44L108 78Z\" fill=\"#f0c870\"/>\n<path d=\"M84 44L108 78H84Z\" fill=\"#d9a548\"/>\n<path d=\"M30 78L44 54L58 78Z\" fill=\"#fff0c0\" opacity=\".5\"/>\n<circle cx=\"96\" cy=\"22\" r=\"9\" fill=\"#ffe27a\"/>\n<path d=\"M18 80H102\" stroke=\"#c9843a\" stroke-width=\"3\"/>\n<rect x=\"22\" y=\"62\" width=\"4\" height=\"14\" fill=\"#fff6dc\"/>\n<rect x=\"30\" y=\"62\" width=\"4\" height=\"14\" fill=\"#fff6dc\"/>");
I['famous-scientists']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/>\n<path d=\"M44 38H76L68 52V66Q68 70 72 72L84 76Q88 78 84 80H36Q32 78 36 76L48 72Q52 70 52 66V52Z\" fill=\"#fff6dc\" stroke=\"#d9a548\" stroke-width=\"2\"/>\n<path d=\"M48 62Q60 56 72 62L76 76H44Z\" fill=\"#7cc7e8\"/>\n<rect x=\"46\" y=\"32\" width=\"28\" height=\"7\" rx=\"3\" fill=\"#e0a030\"/>\n<circle cx=\"54\" cy=\"68\" r=\"2.5\" fill=\"#fff\"/>\n<circle cx=\"64\" cy=\"64\" r=\"2\" fill=\"#fff\"/>\n<circle cx=\"60\" cy=\"20\" r=\"9\" fill=\"#ffe27a\"/>\n<path d=\"M60 8V4M72 20H76M44 20H48M68 12L71 9M52 12L49 9\" stroke=\"#ffe27a\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>\n<path d=\"M56 24h8\" stroke=\"#e0a030\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>");
I['lebanon-quiz']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"44\" ry=\"6\" fill=\"#e8f1f5\"/><circle cx=\"92\" cy=\"24\" r=\"9\" fill=\"#ffd96b\"/><path d=\"M8 78 L34 38 L50 60 L62 46 L84 78 Z\" fill=\"#f4f7fa\"/><path d=\"M34 38 L27 49 L32 47 L36 52 L40 47 L44 49 Z\" fill=\"#ffffff\"/><rect x=\"56\" y=\"62\" width=\"8\" height=\"18\" rx=\"1.5\" fill=\"#b9814b\"/><path d=\"M60 14 L74 32 L64 32 L80 48 L68 48 L86 66 L34 66 L52 48 L40 48 L56 32 L46 32 Z\" fill=\"#7fd68a\"/><path d=\"M60 14 L68 25 L60 25 Z\" fill=\"#a8e8b0\"/><path d=\"M44 58 L76 58 L86 66 L34 66 Z\" fill=\"#5cbf6b\"/>");
I['world-history']=c("<ellipse cx=\"60\" cy=\"80\" rx=\"38\" ry=\"6\" fill=\"#a8d8b0\"/>\n<circle cx=\"60\" cy=\"44\" r=\"30\" fill=\"#fff6dc\" stroke=\"#e0a030\" stroke-width=\"3\"/>\n<ellipse cx=\"60\" cy=\"44\" rx=\"13\" ry=\"30\" fill=\"none\" stroke=\"#e0a030\" stroke-width=\"2\"/>\n<path d=\"M30 44H90M34 30H86M34 58H86\" stroke=\"#e0a030\" stroke-width=\"2\" fill=\"none\"/>\n<path d=\"M46 26q6-6 12-2t-2 10-10 4z\" fill=\"#7cc27a\"/>\n<path d=\"M66 40q8-4 12 4t-4 12-8-4z\" fill=\"#7cc27a\"/>\n<path d=\"M44 52q6 0 6 8t-8 4z\" fill=\"#7cc27a\"/>\n<rect x=\"44\" y=\"72\" width=\"32\" height=\"6\" rx=\"2\" fill=\"#c9843a\"/>\n<rect x=\"50\" y=\"68\" width=\"20\" height=\"5\" rx=\"2\" fill=\"#e0a030\"/>");

/* ui */
I.ui_pause=l('<rect x="17" y="12" width="10" height="40" rx="3" fill="#2b3a55"/><rect x="37" y="12" width="10" height="40" rx="3" fill="#2b3a55"/>');
I.ui_play=l('<path d="M20 11L52 32L20 53Z" fill="#2b3a55" stroke="#2b3a55" stroke-width="4" stroke-linejoin="round"/>');

window.TC_ICONS=I;
})();
