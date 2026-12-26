(function (SR) {
function $(id) { return document.getElementById(id); }
var m = $('srMore'); if (!m) return;
var T = { en: 'More: missions · race · invite · shields', fr: 'Plus : missions · course · inviter · boucliers', es: 'Más: misiones · carrera · invitar · escudos', de: 'Mehr: Missionen · Rennen · Einladen · Schilde', ru: 'Ещё: задания · гонка · приглашение · щиты' };
var L = window.SRI && SRI.lang; if (L && T[L] && $('srMoreT')) $('srMoreT').textContent = T[L];
function ga(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
m.addEventListener('toggle', function () { if (m.open) { ga('sr_more_open'); var d = $('srMoreDot'); if (d) d.hidden = true; } });
/* the community-goal block (R3-07) opens itself when a gift is unlocked; keep the collapsible open around it and flag it */
function sync() {
  var c = $('srComm'), live = !!(c && !c.hidden && c.querySelector('summary.ok')), d = $('srMoreDot');
  if (c && c.open && !m.open) m.open = true;
  if (d && live && !m.open) d.hidden = false;
}
if (window.MutationObserver) new MutationObserver(sync).observe(m, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden'] });
})(window.SR = window.SR || {});
