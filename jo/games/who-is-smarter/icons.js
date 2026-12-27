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

/* ui */
I.ui_pause=l('<rect x="17" y="12" width="10" height="40" rx="3" fill="#2b3a55"/><rect x="37" y="12" width="10" height="40" rx="3" fill="#2b3a55"/>');
I.ui_play=l('<path d="M20 11L52 32L20 53Z" fill="#2b3a55" stroke="#2b3a55" stroke-width="4" stroke-linejoin="round"/>');

window.TC_ICONS=I;
})();
