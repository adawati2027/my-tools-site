(function (SR) {
'use strict';
/* id, country, garment, robe, trim, head kind, head c1, head c2, extras ('name:color[,color]'), head variant */
var R = [
  ['jo', 'الأردن', 'ثوب وشماغ أردني', '#f8f6f0', '#e2ddd0', 'gh', '#ffffff', '#c8102e', ['cloak:#4a3a28,#c8a24a'], 'tail'],
  ['om', 'عُمان', 'دشداشة ومصر وخنجر', '#fbfaf6', '#e0dccf', 'tb', '#7a1f3a', '#e8c15a', ['tassel:#c8a24a', 'dagger:#5a3a22,#d9d9d9'], 'mussar'],
  ['sa', 'السعودية', 'ثوب وغترة وبشت', '#fbfbf8', '#e2ddd0', 'gh', '#ffffff', '', ['cloak:#2b2218,#d9b24a'], 'tail'],
  ['ae', 'الإمارات', 'كندورة وغترة', '#fcfcfa', '#e6e2d6', 'gh', '#ffffff', '', ['tassel:#a88a55'], 'tail'],
  ['kw', 'الكويت', 'دشداشة وغترة', '#f7f3e8', '#e0d9c6', 'gh', '#ffffff', '', ['cloak:#cdb68a,#c8a24a'], 'tail'],
  ['qa', 'قطر', 'ثوب وغترة وبشت', '#fbfaf6', '#e2ddd0', 'gh', '#ffffff', '', ['cloak:#5f1a2e,#d9b24a'], 'tail'],
  ['bh', 'البحرين', 'ثوب وغترة حمراء', '#fbfaf6', '#e2ddd0', 'gh', '#ffffff', '#c8102e', ['cloak:#d8cdb4,#c8a24a'], 'tail'],
  ['eg', 'مصر', 'جلابية وعمامة', '#a9bccd', '#8fa4b8', 'tb', '#f4f1e8', '#ddd6c2', ['vest:#7b8a99'], 'imma'],
  ['iq', 'العراق', 'دشداشة وجراوية', '#dcd0b6', '#cbbd9c', 'gh', '#f4f4f4', '#1a1a1a', ['cloak:#5a3d24,#c8a24a'], 'tail'],
  ['sy', 'سوريا', 'قمباز وطربوش', '#e9dcc0', '#7a1f1f', 'fz', '#a31621', '#111111', ['vest:#2d2a5a', 'sash:#a31621']],
  ['lb', 'لبنان', 'سروال وصدرية', '#f1e9d6', '#c8102e', 'cp', '#f4f4f4', '#c8102e', ['vest:#1f3a5a', 'sash:#c8102e']],
  ['ps', 'فلسطين', 'ثوب مطرّز وحطّة', '#f6efe4', '#b3222e', 'gh', '#f6f6f6', '#111111', ['tatreez:#b3222e,#2f7a4a'], 'tail'],
  ['ma', 'المغرب', 'جلّابة وطربوش', '#b0703f', '#e8c15a', 'fz', '#b3141d', '#111111', ['hood:#9a5d31,#e8c15a']],
  ['dz', 'الجزائر', 'برنوس وعمامة', '#f2efe6', '#d8d0bc', 'tb', '#ffffff', '#8a6a3a', ['cloak:#ffffff,#d8c9a0', 'hood:#f7f5ee,#d8c9a0'], 'imma'],
  ['tn', 'تونس', 'جبّة وشاشية', '#e9e1cf', '#c8102e', 'fz', '#a3182b', '#111111', ['vest:#2f5f8f']],
  ['ly', 'ليبيا', 'جرد وبركان', '#d8c9a8', '#2a6a3a', 'cp', '#a31621', '#111111', ['cloak:#8a6a3a,#c8a24a']],
  ['sd', 'السودان', 'جلابية وعمامة', '#fbfaf5', '#e8e4d6', 'tb', '#ffffff', '#e8e8e0', ['diag:#d6d1bf'], 'imma'],
  ['ye', 'اليمن', 'ثوب وجنبية وعمامة', '#d9ccae', '#3a2a1a', 'tb', '#8a2a2a', '#e8e0c8', ['vest:#3a2a1a', 'dagger:#5a3a22,#c8a24a'], 'mussar'],
  ['mr', 'موريتانيا', 'دراعة وعمامة زرقاء', '#4aa3dc', '#e8e0b8', 'tb', '#1f3a7a', '#6ab6ea', ['embroid:#f0e4b0'], 'imma', 0.5],
  ['so', 'الصومال', 'معاويس وكوفية مطرّزة', '#f4f1e6', '#e0dccf', 'cp', '#ffffff', '#3a7fc4', ['plaid:#3a7fc4,#ffffff', 'diag:#e8e0c8'], 'kofi'],
  ['dj', 'جيبوتي', 'معاويس وخنجر جيلي', '#f4f1e6', '#e0dccf', 'cp', '#ffffff', '#3aa05a', ['plaid:#3aa05a,#ffffff', 'dagger:#6a4a2a,#cfcfcf'], 'kofi'],
  ['km', 'جزر القمر', 'كانزو وكوفيّة', '#fbfaf6', '#e2ddd0', 'cp', '#f4f4f4', '#2a8a4a', ['vest:#1f1f1f,#c8a24a', 'embroid:#c8a24a'], 'tall'],
  ['tr', 'تركيا', 'قفطان عثماني وطربوش', '#7a1f3a', '#e8c15a', 'fz', '#c8102e', '#111111', ['vest:#e8c15a', 'sash:#c8102e']],
  ['ir', 'إيران', 'قبا فارسي وقلنسوة', '#1f6f7a', '#e8c15a', 'cp', '#f5f1e6', '#c8a24a', ['sash:#e8c15a']],
  ['pk', 'باكستان', 'شلوار قميص وقبعة سندية', '#2f7a54', '#e8e0c8', 'cp', '#a31621', '#e8c15a', ['vest:#1f1f1f']],
  ['in', 'الهند', 'شيرواني وعمامة', '#f3e3c0', '#c8a24a', 'tb', '#e07a1a', '#c8102e', ['sash:#c8a24a']],
  ['bd', 'بنغلاديش', 'بنجابي وطاقية', '#f2f2ea', '#006a4e', 'cp', '#ffffff', '#c8102e', ['vest:#006a4e']],
  ['np', 'نيبال', 'داورا سوروال وقبعة داكا', '#f5f1e6', '#2a2a5a', 'cp', '#d6402a', '#2a6ab0', ['vest:#2a2a5a']],
  ['lk', 'سريلانكا', 'سارونغ', '#2a4a8a', '#e8c15a', 'no', '#000000', '#000000', ['sash:#e8c15a']],
  ['uz', 'أوزبكستان', 'شابان ودوبي', '#2a5aa8', '#e8c15a', 'cp', '#111111', '#ffffff', ['stripes:#e8c15a', 'sash:#c8102e']],
  ['cn', 'الصين', 'بدلة تانغ', '#c8102e', '#e8c15a', 'cp', '#111111', '#c8102e', ['sash:#e8c15a']],
  ['kr', 'كوريا الجنوبية', 'هانبوك وقبعة غات', '#e85a8a', '#2a5a9a', 'br', '#141414', '#141414', ['sash:#2a5a9a'], 'gat', 0.5],
  ['jp', 'اليابان', 'كيمونو', '#2a3a8a', '#ffffff', 'no', '#000000', '#000000', ['obi:#f0c040']],
  ['th', 'تايلاند', 'زيّ تايلندي وتاج ذهبي', '#7a2a8a', '#e8c15a', 'sp', '#e8c15a', '#c8102e', ['diag:#e8c15a']],
  ['my', 'ماليزيا', 'بآجو ملايو وسونغكوك', '#d8a020', '#8a5a00', 'cp', '#141414', '#e8c15a', ['sash:#c8102e'], 'tall'],
  ['id', 'إندونيسيا', 'باتيك وبلانغكون', '#7a4a2a', '#e8c15a', 'cp', '#6a3b20', '#e0b060', ['stripes:#a8743a']],
  ['vn', 'فيتنام', 'آو داي وقبعة مخروطية', '#f2d24a', '#c8102e', 'ct', '#e8d9a0', '#c8102e', []],
  ['sg', 'سنغافورة', 'كبايا بيرانكان', '#2a8a8a', '#e8c15a', 'no', '#000000', '#000000', ['bead:#e8c15a,#c8102e,#ffffff']],
  ['it', 'إيطاليا', 'توجا رومانية وإكليل', '#f4f1ea', '#6a1f8a', 'lw', '#3f8a3a', '#2f7a30', ['diag:#6a1f8a']],
  ['fr', 'فرنسا', 'قميص بحّار وبيريه', '#f4f4f4', '#1f2a5a', 'bt', '#1f2a5a', '#1f2a5a', ['stripes:#1f2a5a', 'neck:#c8102e']],
  ['gb', 'بريطانيا', 'سترة حرس ملكي', '#c8102e', '#e8c15a', 'ba', '#141414', '#c8102e', ['sash:#f4f4f4']],
  ['de', 'ألمانيا', 'زيّ بافاري وقبعة تيرول', '#f4efe0', '#8a5a2a', 'tg', '#4a5a3a', '#c8a24a', ['vest:#2f6a3a']],
  ['ru', 'روسيا', 'قميص روسي وأوشانكا', '#c8102e', '#e8c15a', 'us', '#7a5a3a', '#f4f1e6', ['sash:#e8c15a']],
  ['gr', 'اليونان', 'فستانيلا وقبعة تساروخي', '#f5f5f5', '#1f3a8a', 'fz', '#c8102e', '#111111', ['vest:#1f3a8a']],
  ['us', 'أمريكا', 'زيّ رعاة البقر', '#2a4a8a', '#f4f4f4', 'br', '#c9a06a', '#6a3b20', ['neck:#c8102e'], 'cow'],
  ['mx', 'المكسيك', 'زيّ التشارو وسومبريرو', '#1f3a2a', '#e8c15a', 'sb', '#e8d9a0', '#c8102e', ['bow:#c8102e']],
  ['ar', 'الأرجنتين', 'بونتشو الغاوتشو', '#e8e0c8', '#f4f4f4', 'br', '#2a2a2a', '#2a2a2a', ['poncho:#a3342a', 'neck:#1f5fa8'], 'gau'],
  ['br', 'البرازيل', 'زيّ الكرنفال وريش', '#f2d200', '#009c3b', 'ft', '#009c3b', '#1f5fa8', ['bead:#009c3b,#f2d200,#1f5fa8']],
  ['ke', 'كينيا', 'شوكا الماساي', '#c8102e', '#1f2a5a', 'bd', '#c8102e', '#ffffff', ['stripes:#1f2a5a', 'bead:#ffffff,#1f5fa8,#f08a1a,#c8102e']]
];
var GOLD = '#f2c94c', ROYAL_USD = 5;
var list = [{ id: 'none', name: 'بدون', sub: 'ارتدِ زيّك المعتاد', usd: 0 }];
R.forEach(function (r) {
  var ex = {}; r[8].forEach(function (e) { var p = e.split(':'); ex[p[0]] = p[1].split(','); });
  list.push({ id: r[0], name: r[1], sub: r[2], usd: 2, robe: r[3], trim: r[4], hk: r[5], h1: r[6], h2: r[7], ex: ex, hv: r[9] || '', flare: r[10] || 0 });
});

function capeOf(robe) { var n = parseInt(robe.slice(1), 16), r = n >> 16, g = (n >> 8) & 255; return r > g + 60 ? '#14306a' : '#6a1030'; }
R.forEach(function (r) {
  var ex = {}; r[8].forEach(function (e) { var p = e.split(':'); ex[p[0]] = p[1].split(','); });
  list.push({ id: r[0] + '+', name: r[1] + ' الملكي', sub: 'طقم ملكي مطرّز بالذهب والجواهر', usd: ROYAL_USD, royal: 1, cape: capeOf(r[3]), robe: r[3], trim: GOLD, hk: r[5], h1: r[6], h2: r[5] === 'gh' || r[5] === 'no' ? r[7] : GOLD, ex: ex, hv: r[9] || '', flare: r[10] || 0 });
});

function E(c, x, y, rx, ry, col, rot) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); c.fill(); }
function RR(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); c.fill(); }
function P(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }

function body2dBase(c, T) {
  var fl = (T.flare || 0) * 14, x = T.ex, i, j;
  c.save(); c.beginPath(); c.moveTo(-17, -77); c.lineTo(17, -77); c.quadraticCurveTo(26 + fl, -52, 30 + fl, -29); c.lineTo(-30 - fl, -29); c.quadraticCurveTo(-26 - fl, -52, -17, -77); c.closePath(); c.clip();
  c.fillStyle = T.robe; c.fillRect(-60, -80, 120, 60);
  if (x.poncho) { c.fillStyle = x.poncho[0]; c.fillRect(-50, -80, 100, 38); RR(c, -30, -46, 60, 5, 1, T.trim); }
  if (x.stripes) { c.fillStyle = x.stripes[0]; for (var s = -70; s < -32; s += 9) c.fillRect(-50, s, 100, 3.6); }
  if (x.plaid) {
    c.fillStyle = x.plaid[0]; c.fillRect(-60, -53, 120, 25); c.fillStyle = x.plaid[1];
    for (i = -60; i < 60; i += 5) for (j = -53; j < -28; j += 5) if (((i + 60) / 5 + (j + 53) / 5) % 2 < 1) c.fillRect(i, j, 5, 5);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-60, -53, 120, 1.6);
  }
  if (x.vest) { c.fillStyle = x.vest[0]; c.fillRect(-50, -80, 33 + fl * 0.3, 52); c.fillRect(17 - fl * 0.3, -80, 40, 52); if (x.vest[1]) { c.fillStyle = x.vest[1]; c.fillRect(-18 - fl * 0.3, -80, 2, 52); c.fillRect(16 + fl * 0.3, -80, 2, 52); } }
  if (x.tatreez) {
    var t0 = x.tatreez[0], t1 = x.tatreez[1] || t0;
    c.fillStyle = t0; c.fillRect(-12, -71, 24, 27); c.fillStyle = '#fff3e2'; c.fillRect(-10, -69, 20, 23);
    for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) if ((i + j) % 2 === 0) { c.fillStyle = (i + j) % 4 ? t1 : t0; c.fillRect(-9 + i * 4.6, -68 + j * 5.6, 3.6, 4.4); }
    c.fillStyle = t0; for (i = -46; i < 46; i += 7) P(c, [i, -33, i + 3, -36.5, i + 6, -33, i + 3, -29.5], i % 14 ? t1 : t0);
  }
  if (x.diag) { c.save(); c.rotate(0.9); c.fillStyle = x.diag[0]; c.fillRect(-60, -40, 120, 7); c.restore(); }
  if (x.sash) { c.fillStyle = x.sash[0]; c.fillRect(-50, -52, 100, 7); }
  if (x.obi) { c.fillStyle = x.obi[0]; c.fillRect(-50, -56, 100, 14); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-50, -49, 100, 2); }
  c.fillStyle = T.trim; c.fillRect(-60, -37, 120, 8); c.fillRect(-1.2, -76, 2.4, 40);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-60, -45, 120, 16);
  if (x.dagger) {
    var bc = x.dagger[0], mc = x.dagger[1] || '#d9d9d9';
    c.fillStyle = bc; c.fillRect(-60, -53, 120, 8); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-60, -53, 120, 2); c.fillStyle = GOLD; for (i = -44; i <= 44; i += 22) c.fillRect(i - 3, -52, 6, 6);
    c.strokeStyle = '#2a1c10'; c.lineWidth = 8.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -49); c.quadraticCurveTo(2, -36, 13, -29); c.stroke();
    c.strokeStyle = mc; c.lineWidth = 6.2; c.beginPath(); c.moveTo(0, -49); c.quadraticCurveTo(2, -36, 13, -29); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0.6, -47); c.quadraticCurveTo(3, -36, 12, -30); c.stroke();
    c.lineCap = 'butt'; RR(c, -4.5, -58, 9, 7, 2.4, GOLD); E(c, 0, -58, 5.2, 2.4, GOLD); E(c, 0, -49.5, 4, 2.2, '#fff2b0');
  }
  if (x.cloak) {
    var cg = x.cloak[1] || GOLD, wd = x.cloak[2] ? 8 : 10;
    c.fillStyle = x.cloak[0]; c.beginPath(); c.moveTo(-60, -80); c.lineTo(-wd, -80); c.lineTo(-wd - 3 - fl * 0.2, -29); c.lineTo(-60, -29); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(60, -80); c.lineTo(wd, -80); c.lineTo(wd + 3 + fl * 0.2, -29); c.lineTo(60, -29); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(-30, -80); c.lineTo(-wd, -80); c.lineTo(-wd - 3, -29); c.lineTo(-22, -29); c.closePath(); c.fill();
    c.strokeStyle = cg; c.lineWidth = 3; c.beginPath(); c.moveTo(-wd, -77); c.lineTo(-wd - 3 - fl * 0.2, -30); c.moveTo(wd, -77); c.lineTo(wd + 3 + fl * 0.2, -30); c.stroke();
    c.strokeStyle = 'rgba(255,245,200,.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-wd - 1.6, -77); c.lineTo(-wd - 4.6 - fl * 0.2, -30); c.moveTo(wd + 1.6, -77); c.lineTo(wd + 4.6 + fl * 0.2, -30); c.stroke();
  }
  if (x.hood) {
    c.fillStyle = x.hood[0]; c.beginPath(); c.moveTo(-18, -78); c.quadraticCurveTo(0, -62, 18, -78); c.lineTo(30, -64); c.quadraticCurveTo(0, -46, -30, -64); c.closePath(); c.fill();
    c.strokeStyle = x.hood[1] || T.trim; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-28, -64); c.quadraticCurveTo(0, -46, 28, -64); c.stroke();
  }
  c.restore();
  RR(c, -17, -79, 34, 6, 3, T.trim);
  if (x.embroid) {
    var ec = x.embroid[0]; c.fillStyle = ec; c.beginPath(); c.moveTo(-12, -74); c.quadraticCurveTo(0, -58, 12, -74); c.lineTo(8, -74); c.quadraticCurveTo(0, -64, -8, -74); c.closePath(); c.fill();
    for (i = 0; i < 5; i++) P(c, [-1.4, -64 + i * 6, 0, -66 + i * 6, 1.4, -64 + i * 6, 0, -62 + i * 6], ec);
    for (i = -1; i <= 1; i += 2) for (j = 0; j < 3; j++) E(c, i * 9, -62 + j * 5, 1.5, 1.5, ec);
  }
  if (x.tassel) { c.strokeStyle = x.tassel[0]; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -73); c.lineTo(0, -57); c.stroke(); E(c, 0, -55.5, 2.6, 3, x.tassel[0]); for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i, -54); c.lineTo(i * 2.4, -47); c.stroke(); } }
  if (x.neck) P(c, [-9, -74, 9, -74, 0, -58], x.neck[0]);
  if (x.bow) { P(c, [0, -72, -11, -78, -11, -66], x.bow[0]); P(c, [0, -72, 11, -78, 11, -66], x.bow[0]); }
  if (x.bead) { for (i = 0; i < 11; i++) E(c, -16 + i * 3.2, -74 + Math.abs(i - 5) * -0.2 + 3 - (5 - Math.abs(i - 5)) * 0.4, 2.6, 2.6, x.bead[i % x.bead.length]); }
}

function head2dBase(c, T, hy, t) {
  var k = T.hk, a = T.h1, b = T.h2, i;
  if (k === 'gh') {
    var pt = b, path = function (d) { c.beginPath(); c.moveTo(-21, hy - 11); c.bezierCurveTo(-25, hy - 41, 25, hy - 41, 21, hy - 11); c.lineTo(28, hy - 4); c.lineTo(31 + d, hy + 22); c.lineTo(19, hy + 20); c.lineTo(19, hy - 4); c.quadraticCurveTo(0, hy - 1, -19, hy - 4); c.lineTo(-19, hy + 20); c.lineTo(-31 - d, hy + 22); c.lineTo(-28, hy - 4); c.closePath(); };
    path(0); c.fillStyle = a; c.fill();
    c.save(); path(0); c.clip();
    if (pt) { c.fillStyle = pt; for (i = -34; i < 34; i += 4.2) for (var j = hy - 44; j < hy + 24; j += 4.2) if (((i + 34) / 4.2 + (j - hy + 44) / 4.2) % 2 < 1) c.fillRect(i, j, 3.3, 3.3); c.fillRect(-34, hy + 15, 68, 3); }
    var sg = c.createLinearGradient(-30, 0, 30, 0); sg.addColorStop(0, 'rgba(0,0,0,.14)'); sg.addColorStop(0.25, 'rgba(0,0,0,0)'); sg.addColorStop(0.75, 'rgba(255,255,255,.06)'); sg.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = sg; c.fillRect(-34, hy - 44, 68, 70);
    c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-23, hy - 6); c.lineTo(-27, hy + 19); c.moveTo(23, hy - 6); c.lineTo(27, hy + 19); c.stroke();
    c.restore();
    if (pt) { c.fillStyle = pt; for (i = 0; i < 6; i++) { c.fillRect(-30.5 + i * 1.9, hy + 22, 1, 3.6); c.fillRect(20 + i * 1.9, hy + 22, 1, 3.6); } }
    if (T.hv === 'tail') { c.beginPath(); c.moveTo(24, hy + 10); c.lineTo(33, hy + 14); c.lineTo(36, hy + 32); c.lineTo(26, hy + 27); c.closePath(); c.fillStyle = a; c.fill(); if (pt) { c.save(); c.clip(); c.fillStyle = pt; for (i = 22; i < 42; i += 4.2) for (var j2 = hy + 6; j2 < hy + 40; j2 += 4.2) if (((i - 22) / 4.2 + (j2 - hy) / 4.2) % 2 < 1) c.fillRect(i, j2, 3.3, 3.3); c.restore(); } c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1; c.stroke(); }
    RR(c, -25.5, hy - 17, 51, 5.4, 2.7, '#121212'); RR(c, -24.5, hy - 11.4, 49, 4, 2, '#262626');
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-21, hy - 15.6, 42, 0.9); c.fillRect(-20, hy - 10.4, 40, 0.8);
  } else if (k === 'tb') {
    var ims = T.hv === 'imma', mus = T.hv === 'mussar', lay = [[0, hy - 14, 26, 10.5, a], [0, hy - 22, 21, 9.5, mus ? a : b], [0, hy - 30, 14, 8, a]];
    if (ims) lay = [[0, hy - 14, 26, 11, a], [0, hy - 23, 22, 10.5, a], [0, hy - 31, 15.5, 9, a]];
    lay.forEach(function (L, li) {
      E(c, L[0], L[1], L[2], L[3], L[4]);
      c.save(); c.beginPath(); c.ellipse(L[0], L[1], L[2], L[3], 0, 0, 6.2832); c.clip();
      if (mus) { var mc = ['#e8c15a', '#2a8a8a', '#ffffff', '#c8102e']; for (i = -32; i < 32; i += 9) { c.fillStyle = mc[((i + 32) / 9 | 0) % 4]; c.save(); c.translate(L[0] + i, L[1]); c.rotate(-0.35); c.fillRect(-1, -14, 2, 28); c.restore(); } }
      c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1.2; for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(L[0] + i * 9 - 6, L[1] + L[3]); c.quadraticCurveTo(L[0] + i * 9, L[1], L[0] + i * 9 + 7, L[1] - L[3]); c.stroke(); }
      var hg = c.createLinearGradient(0, L[1] - L[3], 0, L[1] + L[3]); hg.addColorStop(0, 'rgba(255,255,255,.22)'); hg.addColorStop(0.5, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = hg; c.fillRect(L[0] - L[2], L[1] - L[3], L[2] * 2, L[3] * 2);
      c.restore();
    });
    if (ims || mus) { P(c, [19, hy - 14, 27, hy - 12, 31, hy + 20, 22, hy + 17], mus ? '#e8c15a' : a); c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.moveTo(19, hy - 14); c.lineTo(27, hy - 12); c.lineTo(31, hy + 20); c.lineTo(28, hy + 20); c.closePath(); c.fill(); }
    if (!ims && !mus) E(c, 0, hy - 17, 6, 3, '#ffd23f');
  } else if (k === 'fz') {
    P(c, [-13, hy - 12, 13, hy - 12, 17, hy - 36, -17, hy - 36], a); E(c, 0, hy - 36, 17, 3.2, 'rgba(0,0,0,.25)'); RR(c, 10, hy - 36, 2, 24, 1, b); E(c, 11, hy - 11, 3, 3, b);
  } else if (k === 'cp') {
    var th = T.hv === 'tall' ? 22 : 15; c.fillStyle = a; c.beginPath(); c.moveTo(-20, hy - 8); c.bezierCurveTo(-21, hy - 8 - th * 1.5, 21, hy - 8 - th * 1.5, 20, hy - 8); c.closePath(); c.fill(); RR(c, -21, hy - 12, 42, 6, 3, b);
  } else if (k === 'ct') {
    P(c, [-36, hy - 12, 36, hy - 12, 0, hy - 42], a); E(c, 0, hy - 12, 36, 4, a); c.strokeStyle = b; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-21, hy - 10); c.lineTo(-21, hy + 12); c.moveTo(21, hy - 10); c.lineTo(21, hy + 12); c.stroke();
  } else if (k === 'bt') {
    E(c, 3, hy - 17, 25, 8, a, -0.15); RR(c, 1, hy - 28, 4, 6, 2, a);
  } else if (k === 'us') {
    c.fillStyle = a; c.beginPath(); c.moveTo(-22, hy - 6); c.bezierCurveTo(-24, hy - 34, 24, hy - 34, 22, hy - 6); c.closePath(); c.fill();
    RR(c, -27, hy - 8, 9, 24, 4, a); RR(c, 18, hy - 8, 9, 24, 4, a); RR(c, -22, hy - 14, 44, 7, 3, b);
  } else if (k === 'sb') {
    E(c, 0, hy - 15, 38, 6.5, a); P(c, [-14, hy - 17, 14, hy - 17, 9, hy - 38, -9, hy - 38], a); RR(c, -14, hy - 24, 28, 5, 2, b);
  } else if (k === 'br') {
    var gt = T.hv === 'gat';
    E(c, 0, hy - 16, gt ? 27 : 30, 5.5, a); RR(c, gt ? -14 : -15, hy - (gt ? 48 : 36), gt ? 28 : 30, gt ? 33 : 21, 4, a);
    if (!gt) { RR(c, -15, hy - 24, 30, 4, 1, b); }
  } else if (k === 'lw' || k === 'bd') {
    var cols = k === 'lw' ? ['#3f8a3a', '#2f7a30', '#6aa84a'] : ['#c8102e', '#ffffff', '#1f5fa8', '#f08a1a'];
    for (i = 0; i < 13; i++) { var an = Math.PI * (1.08 + i * 0.07); E(c, Math.cos(an) * 21, hy - 3 + Math.sin(an) * 19, 3.4, 3.4, cols[i % cols.length]); }
  } else if (k === 'ft') {
    RR(c, -21, hy - 16, 42, 5, 2, '#e8c15a'); var fc = ['#009c3b', '#f2d200', '#1f5fa8', '#c8102e', '#ffffff'];
    for (i = 0; i < 9; i++) { var an2 = -1.25 + i * 0.31; c.save(); c.translate(0, hy - 14); c.rotate(an2); E(c, 0, -22, 4.2, 15, fc[i % fc.length]); c.restore(); }
  } else if (k === 'tg') {
    P(c, [-16, hy - 13, 16, hy - 13, 12, hy - 36, -12, hy - 36], a); E(c, 0, hy - 13, 22, 4, a); RR(c, -16, hy - 20, 32, 4, 1, b); c.fillStyle = '#f4f4f4'; P(c, [12, hy - 22, 24, hy - 44, 15, hy - 20], '#f4f4f4');
  } else if (k === 'ba') {
    RR(c, -15, hy - 54, 30, 40, 9, a); RR(c, -3, hy - 61, 6, 12, 3, b); RR(c, -16, hy - 18, 32, 3, 1, '#e8c15a');
  } else if (k === 'sp') {
    P(c, [-14, hy - 11, 14, hy - 11, 0, hy - 56], a); RR(c, -16, hy - 15, 32, 5, 2, b); E(c, 0, hy - 56, 2.6, 2.6, '#fff6b0');
  }
}

function body2d(c, T) {
  body2dBase(c, T);
  if (!T.royal) return;
  var i;
  c.save(); c.beginPath(); c.moveTo(-17, -77); c.lineTo(17, -77); c.quadraticCurveTo(26 + (T.flare || 0) * 14, -52, 30 + (T.flare || 0) * 14, -29); c.lineTo(-30 - (T.flare || 0) * 14, -29); c.quadraticCurveTo(-26 - (T.flare || 0) * 14, -52, -17, -77); c.closePath(); c.clip();
  RR(c, -3.5, -77, 7, 46, 2, GOLD); RR(c, -1.5, -77, 3, 46, 1, '#fff2b0');
  for (i = -34; i <= 34; i += 7) { P(c, [i, -33, i + 3, -30.5, i, -28, i - 3, -30.5], '#fff2b0'); }
  c.fillStyle = 'rgba(120,70,0,.35)'; c.fillRect(-50, -29.5, 100, 1.4);
  for (i = 0; i < 4; i++) E(c, 0, -69 + i * 9, 1.8, 1.8, i % 2 ? '#c8102e' : '#2f6fd0');
  c.restore();
  E(c, 0, -60, 6.2, 6.2, GOLD); E(c, 0, -60, 4.1, 4.1, '#c8102e'); E(c, -1.2, -61.2, 1.2, 1.2, 'rgba(255,255,255,.85)');
  var cs = ['#f2c94c', '#c8102e', '#2f6fd0'];
  for (i = 0; i < 11; i++) E(c, -16 + i * 3.2, -74 + 3 - (5 - Math.abs(i - 5)) * 0.4, 2.1, 2.1, cs[i % 3]);
}
function head2d(c, T, hy, t) {
  head2dBase(c, T, hy, t);
  if (!T.royal) return;
  var i;
  if (T.hk === 'no') {
    P(c, [-15, hy - 15, -15, hy - 33, -8, hy - 24, 0, hy - 38, 8, hy - 24, 15, hy - 33, 15, hy - 15], GOLD);
    RR(c, -15, hy - 18, 30, 5, 2, '#d9a82e'); E(c, 0, hy - 15.5, 2.6, 2.6, '#c8102e'); E(c, -8, hy - 15.5, 1.6, 1.6, '#2f6fd0'); E(c, 8, hy - 15.5, 1.6, 1.6, '#2f6fd0');
  } else {
    E(c, 0, hy - 15, 5.4, 5.4, GOLD); E(c, 0, hy - 15, 3.4, 3.4, '#c8102e'); E(c, -1, hy - 16, 1, 1, 'rgba(255,255,255,.85)');
    P(c, [9, hy - 20, 15, hy - 40, 17, hy - 22], '#fff2b0'); P(c, [11, hy - 20, 15, hy - 36, 14, hy - 20], GOLD);
  }
  var tt = (t || 0) * 2.2;
  for (i = 0; i < 3; i++) {
    var ph = (Math.sin(tt + i * 2.1) + 1) / 2, sx = [-24, 22, 4][i], sy = [hy - 28, hy - 22, hy - 44][i], r = 1 + ph * 3.2;
    c.fillStyle = 'rgba(255,240,170,' + (0.25 + ph * 0.7) + ')'; P(c, [sx, sy - r, sx + r * 0.3, sy - r * 0.3, sx + r, sy, sx + r * 0.3, sy + r * 0.3, sx, sy + r, sx - r * 0.3, sy + r * 0.3, sx - r, sy, sx - r * 0.3, sy - r * 0.3], c.fillStyle);
  }
}

SR.trad = { list: list, price: 2, royalPrice: ROYAL_USD, pay: { link: 'https://alamawi7.gumroad.com/l/snowrush-outfit', linkRoyal: 'https://alamawi7.gumroad.com/l/snowrush-royal' }, body2d: body2d, head2d: head2d };
})(window.SR = window.SR || {});
