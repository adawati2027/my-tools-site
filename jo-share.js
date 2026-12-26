(function () {
  var BTN_STYLE = 'flex:1;padding:11px;border:1px solid var(--border);border-radius:12px;background:var(--surface);color:var(--text);font-weight:700;font-family:inherit;font-size:14px;cursor:pointer;';
  var COPY = '📋 انسخ النتيجة';
  var SHARE = '🔗 شارك النتيجة';

  function capture(exportBtn) {
    var got = null;
    var orig = window.exportResultImage;
    window.exportResultImage = function (title, rows) { got = { title: title, rows: rows || [] }; };
    try { exportBtn.click(); } catch (e) {}
    window.exportResultImage = orig;
    return got;
  }

  function buildText(exportBtn) {
    var c = capture(exportBtn);
    if (!c || !c.rows.length) return '';
    var lines = [c.title];
    c.rows.forEach(function (r) {
      var v = String(r.value == null ? '' : r.value).replace(/<[^>]*>/g, '').trim();
      lines.push(String(r.label).replace(/<[^>]*>/g, '').trim() + ': ' + v);
    });
    lines.push('');
    lines.push('احسبها بنفسك: ' + location.origin + location.pathname);
    return lines.join('\n');
  }

  function track(name) {
    try { if (typeof gtag === 'function') gtag('event', name, { page_path: location.pathname }); } catch (e) {}
  }

  var cardQ = null;
  function loadCard(cb) {
    if (window.AdawatiShareCard) { cb(); return; }
    if (cardQ) { cardQ.push(cb); return; }
    cardQ = [cb];
    var sc = document.createElement('script');
    sc.src = '/share-card.js?v=1';
    sc.onload = function () { var q = cardQ; cardQ = null; q.forEach(function (f) { f(); }); };
    sc.onerror = function () { cardQ = null; };
    document.head.appendChild(sc);
  }

  function cardOpts(exportBtn) {
    var c = capture(exportBtn);
    if (!c || !c.rows.length) return null;
    var rows = c.rows.map(function (r) {
      return { label: String(r.label).replace(/<[^>]*>/g, '').trim(), value: String(r.value == null ? '' : r.value).replace(/<[^>]*>/g, '').trim(), highlight: r.highlight };
    });
    var title = String(c.title).replace(/<[^>]*>/g, '').trim();
    var ar = /[؀-ۿ]/.test(title + rows.map(function (r) { return r.label; }).join(''));
    return AdawatiShareCard.fromRows(title, rows, {
      tool: location.pathname.split('/').filter(Boolean).pop() || 'tool',
      theme: 'gold', format: 'feed', lang: ar ? 'ar' : 'en',
      kicker: ar ? 'نتيجة تقديرية' : 'Estimated result'
    });
  }

  function addCardBtn(exportBtn, row) {
    loadCard(function () {
      if (!window.AdawatiShareCard || !AdawatiShareCard.supported() || row.querySelector('[data-jo-card]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.joCard = '1';
      b.style.cssText = BTN_STYLE;
      b.textContent = '🖼️ بطاقة صورة';
      var prep = function () { try { var o = cardOpts(exportBtn); if (o) AdawatiShareCard.prepare(o); } catch (e) {} };
      b.addEventListener('pointerdown', prep);
      b.addEventListener('click', function () {
        var o = cardOpts(exportBtn);
        if (!o) return;
        track('share_card_result');
        AdawatiShareCard.share(o).then(function (r) { if (r === 'failed') shareBtn_fallback(exportBtn); }, function () { shareBtn_fallback(exportBtn); });
      });
      row.appendChild(b);
    });
  }

  function shareBtn_fallback(exportBtn) {
    var txt = buildText(exportBtn);
    if (txt && navigator.share) navigator.share({ text: txt }).catch(function () {});
  }

  function inject(exportBtn) {
    if (exportBtn.dataset.joShare) return;
    exportBtn.dataset.joShare = '1';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;';
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.style.cssText = BTN_STYLE;
    copyBtn.textContent = COPY;
    var shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.style.cssText = BTN_STYLE;
    shareBtn.textContent = SHARE;
    row.appendChild(copyBtn);
    row.appendChild(shareBtn);
    exportBtn.insertAdjacentElement('afterend', row);
    addCardBtn(exportBtn, row);

    copyBtn.addEventListener('click', function () {
      var txt = buildText(exportBtn);
      if (!txt) return;
      track('copy_result');
      navigator.clipboard.writeText(txt).then(function () {
        copyBtn.textContent = '✅ تم النسخ';
        setTimeout(function () { copyBtn.textContent = COPY; }, 1600);
      }).catch(function () {});
    });
    shareBtn.addEventListener('click', function () {
      var txt = buildText(exportBtn);
      if (!txt) return;
      track('share_result');
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else navigator.clipboard.writeText(txt).then(function () {
        shareBtn.textContent = '✅ تم النسخ';
        setTimeout(function () { shareBtn.textContent = SHARE; }, 1600);
      }).catch(function () {});
    });
  }

  function scan() {
    document.querySelectorAll('button[data-i18n="export_img_btn"], button#__exportBtn').forEach(inject);
  }

  function pageShare() {
    var box = document.querySelector("[data-jo-page-share]");
    if (!box || box.dataset.joDone) return;
    box.dataset.joDone = "1";
    var txt = box.getAttribute("data-jo-page-share") + "\n" + location.origin + location.pathname;
    box.style.cssText = "display:flex;gap:8px;margin-top:14px;";
    var c = document.createElement("button");
    c.type = "button"; c.style.cssText = BTN_STYLE; c.textContent = "📋 انسخ الرابط";
    var s = document.createElement("button");
    s.type = "button"; s.style.cssText = BTN_STYLE; s.textContent = "🔗 ابعتها لصحابك";
    box.appendChild(c); box.appendChild(s);
    c.addEventListener("click", function () {
      track("copy_page");
      navigator.clipboard.writeText(txt).then(function () {
        c.textContent = "✅ تم النسخ";
        setTimeout(function () { c.textContent = "📋 انسخ الرابط"; }, 1600);
      }).catch(function () {});
    });
    s.addEventListener("click", function () {
      track("share_page");
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else navigator.clipboard.writeText(txt).then(function () {
        s.textContent = "✅ تم النسخ";
        setTimeout(function () { s.textContent = "🔗 ابعتها لصحابك"; }, 1600);
      }).catch(function () {});
    });
  }

  function start() {
    scan();
    pageShare();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
