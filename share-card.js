/*!
 * AdawatiShareCard v0.1 (prototype) - client-side result cards, canvas -> PNG.
 * No dependencies, no network (uses the site's own Cairo @font-face).
 *
 *   AdawatiShareCard.make({title, bigNumber, subtitle, theme}) -> Promise<Blob>
 *   AdawatiShareCard.prepare(opts)  -> pre-render (call when the result appears)
 *   AdawatiShareCard.share(opts)    -> Web Share (files) -> preview/download/copy fallback
 *
 * Options: title, bigNumber, unit, subtitle, badge, kicker, stats:[{label,value}] (max 3),
 *   ring (0..1), theme 'glass'|'gold'|'ice', format 'feed'(1080x1350)|'story'(1080x1920),
 *   lang 'ar'|'en', digits 'latin'|'ar', tool (analytics id), url, text (replaces the headline line of the share text),
 *   rawText (replaces the whole share text), filename.
 */
(function (root) {
  'use strict';

  var FORMATS = {
    feed: { w: 1080, h: 1350, safeTop: 72, safeBottom: 64 },
    story: { w: 1080, h: 1920, safeTop: 250, safeBottom: 330 } // IG/WA story UI covers top ~250 / bottom ~330 px
  };
  var FONT = "Cairo, Tahoma, 'Segoe UI', Arial, sans-serif";
  var PLAY = 'https://play.google.com/store/apps/details?id=space.adawati.app';
  var APPSTORE = 'https://apps.apple.com/app/id6824287485';
  var SITE = 'https://adawati.space/';

  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  /* ------------------------------------------------------------------ themes */
  var THEMES = {
    glass: {
      id: 'glass', name: 'Dark glass',
      bg: [[0, '#070b1a'], [0.55, '#10173a'], [1, '#1d1150']],
      blobs: [
        { x: 0.12, y: 0.10, r: 0.75, rgb: [34, 211, 238], a: 0.30 },
        { x: 0.95, y: 0.38, r: 0.80, rgb: [139, 92, 246], a: 0.38 },
        { x: 0.25, y: 0.92, r: 0.70, rgb: [244, 114, 182], a: 0.20 }
      ],
      pattern: 'stars',
      title: '#f4f7ff', sub: 'rgba(226,232,255,0.72)', muted: 'rgba(226,232,255,0.60)',
      num: ['#ffffff', '#a5f3fc'], unit: '#a5f3fc',
      accent: ['#22d3ee', '#8b5cf6'], ringTrack: 'rgba(255,255,255,0.10)',
      plate: { top: 'rgba(255,255,255,0.13)', bottom: 'rgba(255,255,255,0.04)', strokeA: 'rgba(255,255,255,0.55)', strokeB: 'rgba(255,255,255,0.06)', inner: null, shadow: 'rgba(0,0,0,0.45)' },
      cell: { fill: 'rgba(255,255,255,0.07)', stroke: 'rgba(255,255,255,0.20)' },
      badge: { fill: ['#22d3ee', '#8b5cf6'], text: '#071026' },
      pill: { fill: 'rgba(255,255,255,0.10)', stroke: 'rgba(255,255,255,0.30)', text: '#f4f7ff', glyph: '#a5f3fc' },
      brand: '#ffffff', brandSub: '#a5f3fc', divider: 'rgba(255,255,255,0.18)', seal: { stroke: 'rgba(255,255,255,0.45)', bolt: ['#a5f3fc', '#c4b5fd'] }
    },
    gold: {
      id: 'gold', name: 'Sand & gold',
      bg: [[0, '#fcf6e8'], [0.55, '#f1e0b8'], [1, '#e0c288']],
      blobs: [
        { x: 0.85, y: 0.05, r: 0.70, rgb: [255, 255, 255], a: 0.75 },
        { x: 0.05, y: 0.70, r: 0.80, rgb: [201, 150, 52], a: 0.22 }
      ],
      pattern: 'khatam',
      title: '#3a2a12', sub: 'rgba(58,42,18,0.78)', muted: 'rgba(58,42,18,0.66)',
      num: ['#7a4e0c', '#c9962f', '#f1d27a', '#a56f14'], unit: '#7a4e0c',
      accent: ['#b8862b', '#f1d27a'], ringTrack: 'rgba(122,78,12,0.14)',
      plate: { top: 'rgba(255,252,243,0.96)', bottom: 'rgba(250,236,203,0.92)', strokeA: '#d9b25a', strokeB: '#9a6a1b', inner: 'rgba(154,106,27,0.45)', shadow: 'rgba(90,60,10,0.30)' },
      cell: { fill: 'rgba(255,252,243,0.75)', stroke: 'rgba(154,106,27,0.45)' },
      badge: { fill: ['#8a5a10', '#c9962f'], text: '#fff6dc' },
      pill: { fill: '#3a2a12', stroke: '#c9962f', text: '#f8e7b6', glyph: '#f1d27a' },
      brand: '#3a2a12', brandSub: '#7a4e0c', divider: 'rgba(122,78,12,0.35)', seal: { stroke: '#b8862b', bolt: ['#7a4e0c', '#c9962f'] }
    },
    ice: {
      id: 'ice', name: 'Ice',
      bg: [[0, '#f4fbff'], [0.5, '#cfeaff'], [1, '#8cc4f0']],
      blobs: [
        { x: 0.10, y: 0.05, r: 0.80, rgb: [255, 255, 255], a: 0.85 },
        { x: 0.95, y: 0.55, r: 0.70, rgb: [56, 189, 248], a: 0.25 }
      ],
      pattern: 'snow',
      title: '#0b2447', sub: 'rgba(11,36,71,0.78)', muted: 'rgba(11,36,71,0.66)',
      num: ['#0b2447', '#1d4ed8', '#0ea5e9'], unit: '#1d4ed8',
      accent: ['#0ea5e9', '#2563eb'], ringTrack: 'rgba(11,36,71,0.10)',
      plate: { top: 'rgba(255,255,255,0.82)', bottom: 'rgba(255,255,255,0.46)', strokeA: 'rgba(255,255,255,1)', strokeB: 'rgba(125,190,240,0.75)', inner: null, shadow: 'rgba(20,70,130,0.28)' },
      cell: { fill: 'rgba(255,255,255,0.62)', stroke: 'rgba(125,190,240,0.80)' },
      badge: { fill: ['#0ea5e9', '#2563eb'], text: '#ffffff' },
      pill: { fill: '#0b2447', stroke: 'rgba(255,255,255,0.7)', text: '#ffffff', glyph: '#7dd3fc' },
      brand: '#0b2447', brandSub: '#1d4ed8', divider: 'rgba(11,36,71,0.22)', seal: { stroke: '#ffffff', bolt: ['#0b2447', '#2563eb'] },
      hills: true
    }
  };

  /* ------------------------------------------------------------ text helpers */
  var AR_RE = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
  function dirOf(s, lang) { return AR_RE.test(s) ? 'rtl' : (/[A-Za-z0-9]/.test(s) ? 'ltr' : (lang === 'en' ? 'ltr' : 'rtl')); }
  function toArDigits(s) { return String(s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function fontStr(weight, size) { return weight + ' ' + Math.round(size) + 'px ' + FONT; }

  function fitSize(measure, text, weight, maxSize, minSize, maxW) {
    var w = measure(text, fontStr(weight, maxSize));
    if (w <= maxW) return maxSize;
    var s = Math.max(minSize, Math.floor(maxSize * maxW / w));
    while (s > minSize && measure(text, fontStr(weight, s)) > maxW) s--;
    return s;
  }
  function ellipsize(measure, text, font, maxW) {
    if (measure(text, font) <= maxW) return text;
    var t = text;
    while (t.length > 1 && measure(t + '…', font) > maxW) t = t.slice(0, -1);
    return t.replace(/\s+$/, '') + '…';
  }
  function wrap(measure, text, weight, size, maxW, maxLines) {
    var font = fontStr(weight, size), words = String(text).split(/\s+/).filter(Boolean), lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (line && measure(test, font) > maxW) { lines.push(line); line = w; } else line = test;
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      var rest = lines.slice(maxLines - 1).join(' ');
      lines = lines.slice(0, maxLines - 1);
      lines.push(rest);
    }
    return lines.map(function (l) { return ellipsize(measure, l, font, maxW); });
  }

  /* --------------------------------------------------------------- the layout
   * Pure function: (opts, measure) -> geometry. measure(text, cssFont) -> px width.
   * Unit-tested in node with a fake measure (test-layout.js), painted by paint().   */
  function layout(o, measure) {
    var F = FORMATS[o.format] || FORMATS.feed, W = F.w, H = F.h, story = o.format === 'story';
    var ar = o.lang !== 'en';
    var digits = function (s) { return s == null ? '' : (o.digits === 'ar' ? toArDigits(s) : String(s)); };
    var padX = 96, contentW = W - 2 * padX;
    var L = { W: W, H: H, format: o.format, safeTop: F.safeTop, safeBottom: F.safeBottom, rtl: ar, texts: [], boxes: [], warn: [] };

    function addText(t) { t.w = measure(t.text, fontStr(t.weight, t.size)); L.texts.push(t); return t; }

    // footer (anchored to the bottom safe edge)
    var footH = 214, footTop = H - F.safeBottom - footH;
    var cx = W / 2;
    var segs = [
      { k: 'bolt', w: 44 },
      { k: 'text', text: 'Adawati', weight: 800, size: 40 },
      { k: 'text', text: 'أدواتي', weight: 800, size: 40 },
      { k: 'text', text: '·', weight: 800, size: 40, dim: true },
      { k: 'text', text: 'adawati.space', weight: 600, size: 34, sub: true }
    ];
    var gap = 16, tot = 0;
    segs.forEach(function (s, i) { if (s.k === 'text') s.w = measure(s.text, fontStr(s.weight, s.size)); tot += s.w + (i ? gap : 0); });
    var sx = cx - tot / 2;
    segs.forEach(function (s) { s.x = sx; sx += s.w + gap; });
    var brandY = footTop + 70;
    var tagline = ar ? 'حمّل التطبيق مجانًا' : 'Get the free app';
    var tagT = addText({ text: tagline, weight: 600, size: 28, x: cx, y: footTop + 118, align: 'center', role: 'tagline', maxW: contentW });
    var pillTexts = ['App Store', 'Google Play'], pills = [], pillH = 58, pillGap = 22, pillsTot = 0;
    pillTexts.forEach(function (t) { var tw = measure(t, fontStr(700, 28)); pills.push({ text: t, tw: tw, w: 30 + tw + 20 + 28 * 2 - 10 }); pillsTot += pills[pills.length - 1].w; });
    pillsTot += pillGap * (pills.length - 1);
    var px = cx - pillsTot / 2, pillY = footTop + 142;
    pills.forEach(function (p) { p.x = px; p.y = pillY; p.h = pillH; px += p.w + pillGap; });
    L.footer = { top: footTop, h: footH, divY: footTop + 10, brandY: brandY, segs: segs, pills: pills, tagline: tagT };
    L.boxes.push({ name: 'footer', x: padX, y: footTop, w: contentW, h: footH });

    // seal (small logo mark at the top of the safe area)
    var sealD = 76;
    L.seal = { cx: cx, cy: F.safeTop + sealD / 2, r: sealD / 2 };
    L.boxes.push({ name: 'seal', x: cx - sealD / 2, y: F.safeTop, w: sealD, h: sealD });

    var regionTop = F.safeTop + sealD + 26, regionBot = footTop - 22, avail = regionBot - regionTop;

    // ---- stack content
    var title = digits(o.title || ''), big = digits(o.bigNumber == null ? '' : o.bigNumber), unit = digits(o.unit || '');
    var sub = digits(o.subtitle || ''), badge = digits(o.badge || ''), kicker = digits(o.kicker || '');
    var stats = (o.stats || []).slice(0, 3).map(function (s) { return { label: digits(s.label), value: digits(s.value) }; });
    var hasRing = typeof o.ring === 'number' && isFinite(o.ring);

    var tSize = story ? 64 : 58, titleLines;
    titleLines = wrap(measure, title, 800, tSize, contentW, 2);
    if (title && titleLines.length === 2 && measure(title, fontStr(800, tSize)) > contentW * 2 - 40) { tSize -= 10; titleLines = wrap(measure, title, 800, tSize, contentW, 2); }
    var tLH = Math.round(tSize * 1.22);
    var subSize = story ? 38 : 34, subLH = Math.round(subSize * 1.45);
    var subLines, kickH, badgeH = badge ? 64 : 0;
    var statsH = stats.length ? 140 : 0;
    var gaps = { badge: 26, kicker: 8, title: 38, hero: 34, sub: 36 };
    var heroBase = hasRing ? (story ? 600 : 470) : (story ? 440 : 350);
    var fixed, scale = 1, heroH = heroBase;
    // degrade ladder when the stack is crowded: full -> drop kicker -> drop kicker + 1-line subtitle
    [[true, 2], [false, 2], [false, 1]].some(function (v, vi) {
      subLines = sub ? wrap(measure, sub, 600, subSize, contentW - 40, v[1]) : [];
      kickH = kicker && v[0] ? 44 : 0; L.dropped = vi;
      fixed = badgeH + (badgeH ? gaps.badge : 0) + kickH + (kickH ? gaps.kicker : 0) +
        titleLines.length * tLH + (titleLines.length ? gaps.title : 0) + (subLines.length ? subLines.length * subLH + gaps.sub : 0) + statsH;
      for (var k = 0; k <= 12; k++) {
        scale = 1 - k * 0.05; heroH = Math.round(heroBase * scale);
        if (fixed + heroH + gaps.hero <= avail) break;
      }
      return scale >= 0.75;
    });
    if (fixed + heroH + gaps.hero > avail) L.warn.push('stack does not fit even at min hero size');
    var stackH = fixed + heroH + gaps.hero;
    var y = regionTop + Math.max(0, (avail - stackH) * 0.42);
    L.heroScale = scale; L.stackTop = y; L.stackH = stackH;

    if (badge) {
      var bw = measure(badge, fontStr(700, 30)) + 36 * 2 + 34;
      if (bw > contentW) { badge = ellipsize(measure, badge, fontStr(700, 30), contentW - 106); bw = measure(badge, fontStr(700, 30)) + 106; }
      L.badge = { x: cx - bw / 2, y: y, w: bw, h: badgeH, text: badge };
      addText({ text: badge, weight: 700, size: 30, x: cx + 17, y: y + 42, align: 'center', role: 'badge', maxW: bw - 106 });
      L.boxes.push({ name: 'badge', x: cx - bw / 2, y: y, w: bw, h: badgeH });
      y += badgeH + gaps.badge;
    }
    if (kickH) {
      addText({ text: ellipsize(measure, kicker, fontStr(600, 30), contentW), weight: 600, size: 30, x: cx, y: y + 32, align: 'center', role: 'kicker', maxW: contentW });
      L.boxes.push({ name: 'kicker', x: padX, y: y, w: contentW, h: kickH });
      y += kickH + gaps.kicker;
    }
    if (titleLines.length) {
      var ty = y;
      titleLines.forEach(function (ln, i) { addText({ text: ln, weight: 800, size: tSize, x: cx, y: ty + tSize * 0.92 + i * tLH, align: 'center', role: 'title', maxW: contentW }); });
      L.boxes.push({ name: 'title', x: padX, y: ty, w: contentW, h: titleLines.length * tLH });
      y += titleLines.length * tLH + gaps.title;
    }

    // hero
    var hy = y, plateW = W - 2 * 80, bigStr = big;
    if (hasRing) {
      var D = heroH, r = D / 2 - 24, inner = 2 * (r - 22) * 0.80;
      var numMax = Math.min(story ? 230 : 190, D * 0.40);
      var ns = fitSize(measure, bigStr, 900, numMax, 36, inner);
      if (ns < 64 && !o._noRing) return layout(Object.assign({}, o, { ring: null, _noRing: true }), measure); // number too long for a ring -> plate
      var us = unit ? Math.round(Math.max(24, Math.min(ns * 0.30, 46))) : 0;
      var capH = ns * 0.72, blockH = capH + (unit ? 30 + us : 0), top = hy + D / 2 - blockH / 2;
      L.hero = { type: 'ring', cx: cx, cy: hy + D / 2, r: r, stroke: 30, value: Math.max(0, Math.min(1, o.ring)) };
      addText({ text: ellipsize(measure, bigStr, fontStr(900, ns), inner), weight: 900, size: ns, x: cx, y: top + capH, align: 'center', role: 'num', maxW: inner });
      if (unit) addText({ text: ellipsize(measure, unit, fontStr(700, us), inner), weight: 700, size: us, x: cx, y: top + capH + 30 + us * 0.86, align: 'center', role: 'unit', maxW: inner });
      L.boxes.push({ name: 'hero', x: cx - D / 2, y: hy, w: D, h: D });
    } else {
      var pad = 56, inW = plateW - pad * 2;
      var numMax2 = Math.min(story ? 270 : 240, heroH * 0.62);
      var ns2 = fitSize(measure, bigStr, 900, numMax2, 40, inW);
      var us2 = unit ? Math.round(Math.max(28, Math.min(ns2 * 0.26, 54))) : 0;
      var capH2 = ns2 * 0.72, blockH2 = capH2 + (unit ? 36 + us2 : 0), top2 = hy + heroH / 2 - blockH2 / 2;
      L.hero = { type: 'plate', x: 80, y: hy, w: plateW, h: heroH, r: 52 };
      addText({ text: ellipsize(measure, bigStr, fontStr(900, ns2), inW), weight: 900, size: ns2, x: cx, y: top2 + capH2, align: 'center', role: 'num', maxW: inW });
      if (unit) addText({ text: ellipsize(measure, unit, fontStr(700, us2), inW), weight: 700, size: us2, x: cx, y: top2 + capH2 + 36 + us2 * 0.86, align: 'center', role: 'unit', maxW: inW });
      L.boxes.push({ name: 'hero', x: 80, y: hy, w: plateW, h: heroH });
    }
    y += heroH + gaps.hero;

    if (subLines.length) {
      var sy = y;
      subLines.forEach(function (ln, i) { addText({ text: ln, weight: 600, size: subSize, x: cx, y: sy + subSize * 0.95 + i * subLH, align: 'center', role: 'sub', maxW: contentW - 40 }); });
      L.boxes.push({ name: 'sub', x: padX, y: sy, w: contentW, h: subLines.length * subLH });
      y += subLines.length * subLH + gaps.sub;
    }
    if (stats.length) {
      var n = stats.length, cg = 18, cw = (plateW - cg * (n - 1)) / n, order = stats.slice();
      if (ar) order.reverse(); // first stat sits on the right in RTL
      L.cells = order.map(function (s, i) {
        var x = 80 + i * (cw + cg), inner2 = cw - 28;
        var vs = fitSize(measure, s.value, 800, 50, 26, inner2);
        addText({ text: ellipsize(measure, s.value, fontStr(800, vs), inner2), weight: 800, size: vs, x: x + cw / 2, y: y + 66, align: 'center', role: 'statv', maxW: inner2 });
        addText({ text: ellipsize(measure, s.label, fontStr(600, 25), inner2), weight: 600, size: 25, x: x + cw / 2, y: y + 114, align: 'center', role: 'statl', maxW: inner2 });
        return { x: x, y: y, w: cw, h: statsH - 8 };
      });
      L.boxes.push({ name: 'stats', x: 80, y: y, w: plateW, h: statsH });
      y += statsH;
    }
    L.contentBottom = y;
    return L;
  }

  /* ----------------------------------------------------------------- painting */
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function linGrad(ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (c, i) { g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), c); });
    return g;
  }
  function bolt(ctx, cx, cy, s, fill) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 44, s / 44); ctx.beginPath();
    ctx.moveTo(4, -22); ctx.lineTo(-14, 4); ctx.lineTo(-2, 4); ctx.lineTo(-6, 22); ctx.lineTo(14, -6); ctx.lineTo(1, -6); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }
  function snowflake(ctx, x, y, r, alpha, col) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = Math.max(1.5, r / 14); ctx.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0);
      ctx.moveTo(r * 0.55, 0); ctx.lineTo(r * 0.75, r * 0.22); ctx.moveTo(r * 0.55, 0); ctx.lineTo(r * 0.75, -r * 0.22); ctx.stroke();
    }
    ctx.restore();
  }
  function khatam(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = 2;
    for (var i = 0; i < 2; i++) { ctx.rotate(i ? Math.PI / 4 : 0); ctx.strokeRect(-s / 2, -s / 2, s, s); }
    ctx.rotate(-Math.PI / 4 * 1); ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, 6.2832); ctx.stroke(); ctx.restore();
  }

  function paintBackground(ctx, L, T) {
    var W = L.W, H = L.H;
    var gs = ctx.createLinearGradient(0, 0, W * 0.4, H); T.bg.forEach(function (s) { gs.addColorStop(s[0], s[1]); }); ctx.fillStyle = gs; ctx.fillRect(0, 0, W, H);
    T.blobs.forEach(function (b) {
      var r = b.r * W, g = ctx.createRadialGradient(b.x * W, b.y * H, 0, b.x * W, b.y * H, r);
      g.addColorStop(0, rgba(b.rgb, b.a)); g.addColorStop(1, rgba(b.rgb, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    });
    var R = rng(T.id.length * 977 + L.H), i;
    if (T.pattern === 'stars') {
      for (i = 0; i < 90; i++) { var a = 0.10 + R() * 0.45, rr0 = 1 + R() * 2.2; ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.arc(R() * W, R() * H, rr0, 0, 6.2832); ctx.fill(); }
      ctx.lineWidth = 2; for (i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.07 - i * 0.02) + ')'; ctx.beginPath(); ctx.arc(W * 1.05, -H * 0.02, 360 + i * 150, 0, 6.2832); ctx.stroke(); }
    } else if (T.pattern === 'khatam') {
      var s = 132, col = 'rgba(154,106,27,0.11)';
      for (var yy = 0; yy < H + s; yy += s) for (var xx = 0; xx < W + s; xx += s) { khatam(ctx, xx + ((yy / s) % 2 ? s / 2 : 0), yy, s * 0.62, col); }
      var vg = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.25, W / 2, H * 0.45, H * 0.75); vg.addColorStop(0, 'rgba(252,246,232,0.86)'); vg.addColorStop(1, 'rgba(252,246,232,0)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    } else if (T.pattern === 'snow') {
      for (i = 0; i < 26; i++) snowflake(ctx, R() * W, R() * H * 0.9, 14 + R() * 40, 0.10 + R() * 0.16, [255, 255, 255]);
      for (i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + R() * 0.5) + ')'; ctx.beginPath(); ctx.arc(R() * W, R() * H, 1.5 + R() * 3, 0, 6.2832); ctx.fill(); }
    }
    if (T.hills) {
      [[0.80, 0.70, 'rgba(255,255,255,0.55)'], [0.875, 0.90, 'rgba(255,255,255,0.80)']].forEach(function (h, k) {
        var y0 = H * h[0]; ctx.beginPath(); ctx.moveTo(0, y0 + 60);
        ctx.bezierCurveTo(W * 0.22, y0 - 70 + k * 30, W * 0.42, y0 + 40, W * 0.62, y0 - 20 + k * 20);
        ctx.bezierCurveTo(W * 0.80, y0 - 70, W * 0.92, y0 + 10, W, y0 - 20); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        ctx.fillStyle = h[2]; ctx.fill();
      });
    }
  }

  function paintPlate(ctx, T, x, y, w, h, r) {
    var P = T.plate;
    ctx.save(); ctx.shadowColor = P.shadow; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
    rr(ctx, x, y, w, h, r); ctx.fillStyle = linGrad(ctx, 0, y, 0, y + h, [P.top, P.bottom]); ctx.fill(); ctx.restore();
    rr(ctx, x, y, w, h, r); ctx.lineWidth = 3; ctx.strokeStyle = linGrad(ctx, x, y, x + w * 0.6, y + h, [P.strokeA, P.strokeB]); ctx.stroke();
    if (P.inner) { rr(ctx, x + 14, y + 14, w - 28, h - 28, r - 10); ctx.lineWidth = 1.5; ctx.strokeStyle = P.inner; ctx.stroke(); }
    ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
    var gl = ctx.createLinearGradient(0, y, 0, y + h * 0.5); gl.addColorStop(0, 'rgba(255,255,255,0.16)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(x, y, w, h * 0.5); ctx.restore();
  }

  function drawText(ctx, t, fill, lang) {
    ctx.font = fontStr(t.weight, t.size); ctx.textAlign = t.align || 'center'; ctx.textBaseline = 'alphabetic';
    ctx.direction = dirOf(t.text, lang); ctx.fillStyle = fill; ctx.fillText(t.text, t.x, t.y);
  }

  function paint(ctx, L, T, o) {
    var lang = o.lang === 'en' ? 'en' : 'ar', W = L.W, cx = W / 2;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; // any spacing breaks Arabic joining
    paintBackground(ctx, L, T);

    // seal
    var S = L.seal;
    ctx.beginPath(); ctx.arc(S.cx, S.cy, S.r, 0, 6.2832); ctx.fillStyle = T.plate.top; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = T.seal.stroke; ctx.stroke();
    var bg = linGrad(ctx, S.cx - 20, S.cy - 24, S.cx + 20, S.cy + 24, T.seal.bolt); bolt(ctx, S.cx, S.cy, 46, bg);

    // badge
    if (L.badge) {
      var b = L.badge; rr(ctx, b.x, b.y, b.w, b.h, b.h / 2); ctx.fillStyle = linGrad(ctx, b.x, 0, b.x + b.w, 0, T.badge.fill); ctx.fill();
      var sx = b.x + 36 + 12, sy = b.y + b.h / 2; ctx.fillStyle = T.badge.text; ctx.beginPath();
      for (var i = 0; i < 10; i++) { var rad = i % 2 ? 7 : 16, ang = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad); }
      ctx.closePath(); ctx.fill();
    }

    // hero container
    var H0 = L.hero;
    if (H0.type === 'plate') paintPlate(ctx, T, H0.x, H0.y, H0.w, H0.h, H0.r);
    else {
      ctx.beginPath(); ctx.arc(H0.cx, H0.cy, H0.r + 4, 0, 6.2832); ctx.fillStyle = T.plate.top; ctx.save(); ctx.shadowColor = T.plate.shadow; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; ctx.fill(); ctx.restore();
      ctx.lineWidth = H0.stroke; ctx.lineCap = 'round'; ctx.strokeStyle = T.ringTrack; ctx.beginPath(); ctx.arc(H0.cx, H0.cy, H0.r - 6, 0, 6.2832); ctx.stroke();
      if (H0.value > 0) {
        ctx.save(); ctx.shadowColor = T.accent[0]; ctx.shadowBlur = 24; ctx.strokeStyle = linGrad(ctx, H0.cx - H0.r, H0.cy - H0.r, H0.cx + H0.r, H0.cy + H0.r, T.accent);
        ctx.beginPath(); ctx.arc(H0.cx, H0.cy, H0.r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * H0.value); ctx.stroke(); ctx.restore();
      }
    }
    if (L.cells) L.cells.forEach(function (c) {
      rr(ctx, c.x, c.y, c.w, c.h, 30); ctx.fillStyle = T.cell.fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = T.cell.stroke; ctx.stroke();
    });

    // texts
    L.texts.forEach(function (t) {
      if (t.role === 'num') {
        var g = linGrad(ctx, t.x - t.w / 2, t.y - t.size * 0.8, t.x + t.w / 2, t.y, T.num);
        if (T.id === 'glass') { ctx.save(); ctx.shadowColor = 'rgba(34,211,238,0.55)'; ctx.shadowBlur = 40; drawText(ctx, t, g, lang); ctx.restore(); } else drawText(ctx, t, g, lang);
      }
      else if (t.role === 'unit') drawText(ctx, t, T.unit, lang);
      else if (t.role === 'title') drawText(ctx, t, T.title, lang);
      else if (t.role === 'sub' || t.role === 'kicker') drawText(ctx, t, t.role === 'kicker' ? T.unit : T.sub, lang);
      else if (t.role === 'statv') drawText(ctx, t, T.title, lang);
      else if (t.role === 'statl') drawText(ctx, t, T.muted, lang);
      else if (t.role === 'badge') drawText(ctx, t, T.badge.text, lang);
      else if (t.role === 'tagline') drawText(ctx, t, T.muted, lang);
    });

    // footer
    var Fo = L.footer;
    ctx.strokeStyle = linGrad(ctx, 96, 0, W - 96, 0, ['rgba(0,0,0,0)', T.divider, 'rgba(0,0,0,0)']); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(96, Fo.divY); ctx.lineTo(W - 96, Fo.divY); ctx.stroke();
    Fo.segs.forEach(function (s) {
      if (s.k === 'bolt') { bolt(ctx, s.x + s.w / 2, Fo.brandY - 14, 44, linGrad(ctx, s.x, Fo.brandY - 40, s.x + 40, Fo.brandY + 10, T.seal.bolt)); return; }
      ctx.font = fontStr(s.weight, s.size); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.direction = AR_RE.test(s.text) ? 'rtl' : 'ltr';
      ctx.fillStyle = s.sub ? T.brandSub : (s.dim ? T.muted : T.brand);
      if (ctx.direction === 'rtl') { ctx.textAlign = 'right'; ctx.fillText(s.text, s.x + s.w, Fo.brandY); } else ctx.fillText(s.text, s.x, Fo.brandY);
    });
    Fo.pills.forEach(function (p, idx) {
      rr(ctx, p.x, p.y, p.w, p.h, p.h / 2); ctx.fillStyle = T.pill.fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = T.pill.stroke; ctx.stroke();
      var gx = p.x + 28, gy = p.y + p.h / 2; ctx.fillStyle = T.pill.glyph; ctx.beginPath();
      if (idx === 1) { ctx.moveTo(gx - 2, gy - 12); ctx.lineTo(gx + 20, gy); ctx.lineTo(gx - 2, gy + 12); } // play triangle
      else { ctx.arc(gx + 9, gy + 2, 11, 0, 6.2832); ctx.moveTo(gx + 9, gy - 9); ctx.quadraticCurveTo(gx + 10, gy - 16, gx + 18, gy - 17); ctx.quadraticCurveTo(gx + 16, gy - 10, gx + 9, gy - 9); } // apple-ish dot+leaf (generic, not the trademark)
      ctx.closePath(); ctx.fill();
      ctx.font = fontStr(700, 28); ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.fillStyle = T.pill.text; ctx.fillText(p.text, p.x + 28 + 30 + 10, p.y + p.h / 2 + 10);
    });
  }

  /* ------------------------------------------------------------------- fonts */
  var fontsReady = null;
  function ensureFonts(fontBase) {
    if (fontsReady) return fontsReady;
    if (!root.document || !root.document.fonts) return (fontsReady = Promise.resolve());
    var fonts = root.document.fonts, have = false;
    try { fonts.forEach(function (f) { if (/cairo/i.test(f.family)) have = true; }); } catch (e) {}
    if (!have && root.FontFace) {
      var base = fontBase || '/fonts/';
      [['cairo-arabic.woff2', 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E'],
       ['cairo-latin-ext.woff2', 'U+0100-02BA,U+1E00-1E9F,U+20A0-20AB'],
       ['cairo-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2212']].forEach(function (d) {
        var ff = new root.FontFace('Cairo', 'url(' + base + d[0] + ')', { weight: '300 900', unicodeRange: d[1] }); fonts.add(ff); ff.load().catch(function () {});
      });
    }
    var sample = 'أدواتي ١٢٣ Adawati 0123456789%';
    fontsReady = Promise.all([800, 600, 700, 900].map(function (w) { return fonts.load(w + ' 40px Cairo', sample).catch(function () {}); })).then(function () {});
    return fontsReady;
  }

  /* --------------------------------------------------------------- public API */
  function norm(o) {
    o = o || {};
    var n = {}; for (var k in o) n[k] = o[k];
    n.format = FORMATS[n.format] ? n.format : 'feed';
    n.theme = THEMES[n.theme] ? n.theme : 'glass';
    n.lang = n.lang === 'en' ? 'en' : 'ar';
    return n;
  }
  function render(opts) {
    var o = norm(opts), F = FORMATS[o.format];
    return ensureFonts(o.fontBase).then(function () {
      var c = root.document.createElement('canvas'); c.width = F.w; c.height = F.h;
      var ctx = c.getContext('2d');
      var measure = function (t, f) { ctx.font = f; return ctx.measureText(t).width; };
      var L = layout(o, measure); paint(ctx, L, THEMES[o.theme], o); c._layout = L; return c;
    });
  }
  function toBlob(canvas, mime) {
    return new Promise(function (res, rej) { canvas.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, mime || 'image/png'); });
  }
  function make(opts) { var o = norm(opts); return render(o).then(function (c) { track('share_card_make', o); return toBlob(c, o.mime); }); }

  function track(name, o, extra) {
    try { if (typeof root.gtag === 'function') { var p = { tool_name: o.tool || o.title || '', theme: o.theme, format: o.format }; for (var k in extra) p[k] = extra[k]; root.gtag('event', name, p); } } catch (e) {}
  }
  function shareText(o) {
    var tool = encodeURIComponent(o.tool || 'card');
    var utm = 'utm_source=share&utm_medium=card&utm_campaign=' + tool;
    var url = o.url || (root.location ? root.location.origin + root.location.pathname : SITE);
    url += (url.indexOf('?') < 0 ? '?' : '&') + utm;
    var play = PLAY + '&referrer=' + encodeURIComponent(utm), ar = o.lang !== 'en';
    if (o.rawText) return o.rawText;
    var head = o.text || [o.title, o.bigNumber != null ? (o.bigNumber + (o.unit ? ' ' + o.unit : '')) : '', o.subtitle].filter(Boolean).join(' — ');
    return head + '\n' + url + '\n' + (ar ? 'حمّل تطبيق Adawati:' : 'Get the Adawati app:') + '\nGoogle Play: ' + play + '\nApp Store: ' + APPSTORE;
  }

  var cache = { key: null, promise: null, file: null };
  function keyOf(o) { // image-relevant fields only: text/url may change between prepare() and share() without re-rendering
    try { var k = {}; for (var p in o) if (p !== 'rawText' && p !== 'text' && p !== 'url' && p !== 'filename') k[p] = o[p]; return JSON.stringify(k); } catch (e) { return String(Math.random()); }
  }
  function supported() {
    try { var d = root.document; return !!(d && root.Blob && root.File && d.createElement('canvas').getContext('2d')); } catch (e) { return false; }
  }
  // Call when the result is shown: the later share() click then runs synchronously
  // (Safari / Android WebView drop user-activation across async work).
  function prepare(opts) {
    if (!supported()) return Promise.resolve(null);
    var o = norm(opts), key = keyOf(o);
    if (cache.key === key && cache.promise) return cache.promise;
    cache.key = key; cache.file = null;
    cache.promise = make(o).then(function (b) { cache.file = new root.File([b], (o.filename || 'adawati-card') + '.png', { type: b.type || 'image/png' }); return b; });
    cache.promise.catch(function () { cache.key = null; cache.promise = null; });
    return cache.promise;
  }

  function download(file) {
    var url = root.URL.createObjectURL(file), a = root.document.createElement('a');
    a.href = url; a.download = file.name; root.document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { root.URL.revokeObjectURL(url); }, 4000);
  }
  function copyText(t) {
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) return root.navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  function canShareFile(file) { return !!(root.navigator.canShare && root.navigator.share && root.navigator.canShare({ files: [file] })); }

  // Preview sheet = guaranteed fresh user gesture for the Share button, and the only
  // reliable "save" path inside the Capacitor WebView (long-press the image).
  function preview(file, o, text) {
    var ar = o.lang !== 'en', d = root.document;
    var ov = d.createElement('div'); ov.setAttribute('role', 'dialog'); ov.dir = ar ? 'rtl' : 'ltr';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,8,20,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;font-family:' + FONT;
    var img = d.createElement('img'); var fr = new root.FileReader(); fr.onload = function () { img.src = fr.result; }; fr.readAsDataURL(file); // data: URL, not blob:, so no CSP img-src change is needed
     img.alt = ''; img.style.cssText = 'max-width:100%;max-height:68vh;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6)';
    var row = d.createElement('div'); row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
    function btn(label, fn, primary) {
      var b = d.createElement('button'); b.type = 'button'; b.textContent = label;
      b.style.cssText = 'padding:12px 20px;border-radius:999px;border:0;font:700 15px ' + FONT + ';cursor:pointer;' + (primary ? 'background:linear-gradient(135deg,#22d3ee,#8b5cf6);color:#071026' : 'background:rgba(255,255,255,.12);color:#fff');
      b.onclick = fn; row.appendChild(b); return b;
    }
    function close() { ov.remove(); }
    var T = ar ? { share: 'مشاركة', save: 'حفظ الصورة', copy: 'نسخ النص', close: 'إغلاق', done: 'تم ✓', hint: 'اضغط مطولًا على الصورة لحفظها' } : { share: 'Share', save: 'Save image', copy: 'Copy text', close: 'Close', done: 'Done ✓', hint: 'Long-press the image to save it' };
    if (canShareFile(file)) btn(T.share, function () { root.navigator.share({ files: [file], title: o.title || 'Adawati', text: text }).then(function () { track('share_card_share', o, { result: 'shared' }); close(); }, function () {}); }, true);
    if (!root.Capacitor) btn(T.save, function () { download(file); track('share_card_share', o, { result: 'downloaded' }); });
    var cb = btn(T.copy, function () { copyText(text).then(function (ok) { if (ok) { cb.textContent = T.done; track('share_card_share', o, { result: 'copied' }); } }); });
    btn(T.close, close);
    var hint = d.createElement('div'); hint.textContent = T.hint; hint.style.cssText = 'color:rgba(255,255,255,.65);font:600 13px ' + FONT;
    ov.appendChild(img); ov.appendChild(row); ov.appendChild(hint); d.body.appendChild(ov);
    return 'preview';
  }

  // Resolves 'shared' | 'cancelled' | 'preview' | 'failed' (no canvas / render error: caller falls back to its old text share).
  // Call from a click handler.
  function share(opts) {
    if (!supported()) return Promise.resolve('failed');
    var o = norm(opts), key = keyOf(o), text = shareText(o);
    function viaFile(file) {
      if (canShareFile(file)) {
        return root.navigator.share({ files: [file], title: o.title || 'Adawati', text: text }).then(function () { track('share_card_share', o, { result: 'shared' }); return 'shared'; }, function (e) {
          if (e && e.name === 'AbortError') return 'cancelled';
          return preview(file, o, text); // NotAllowedError (lost gesture) etc.
        });
      }
      return Promise.resolve(preview(file, o, text));
    }
    if (cache.key === key && cache.file) return viaFile(cache.file); // synchronous path -> gesture preserved
    return prepare(o).then(function () { return viaFile(cache.file); }).catch(function () { return 'failed'; });
  }

  // Adapter for the existing exportResultImage(title, rows) call sites (i18n.js / jo-share.js capture).
  function fromRows(title, rows, extra) {
    rows = rows || []; var hi = null, rest = [];
    rows.forEach(function (r) { if (r.highlight && !hi) hi = r; else rest.push(r); });
    if (!hi && rest.length) hi = rest.pop();
    var o = { title: title, bigNumber: hi ? hi.value : '', subtitle: hi ? hi.label : '', stats: rest.slice(-3).map(function (r) { return { label: r.label, value: r.value }; }) };
    for (var k in extra) o[k] = extra[k];
    return o;
  }

  var API = { supported: supported, make: make, render: render, prepare: prepare, share: share, fromRows: fromRows, ensureFonts: ensureFonts, shareText: shareText,
    themes: THEMES, formats: FORMATS, _layout: layout, _wrap: wrap, _fit: fitSize, version: '0.2' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.AdawatiShareCard = API;
})(typeof window !== 'undefined' ? window : globalThis);
