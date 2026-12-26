/* "Exclusively designed by" + the Lavish by Lily logo: small, at the very end of every web invitation (owner, 2026-12-02).
   Dark pages: no box, the logo gets a soft light glow so its dark letters still show.
   Added by the site (inc/kits.php invite_nav_tags), so no design needs editing. Scroll designs: after the last part.
   Page-by-page designs (#pages .pg, like Sakura): on the last page only. The link is tagged ?ref=invite so Admin can count visits.
   Shown everywhere, the dashboard preview and samples too (owner, 2026-12-02).
   Left out when the design has its own "Exclusively designed by" line, as some custom orders do (owner, 2026-12-22). */
(function () {
  'use strict';
  var CFG = window.LBL_CREDIT || {};
  if (!CFG.on || !CFG.url) return;
  var st = document.createElement('style');
  st.textContent = '.lbl-credit{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 92px);margin:0;color:inherit;text-decoration:none;position:relative;z-index:5}'
    + '.lbl-credit small{font:500 9px/1 Jost,"Segoe UI",system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;opacity:.65;white-space:nowrap}'
    + '.lbl-credit img{display:block;width:92px;height:auto;transition:transform .2s}.lbl-credit:hover img,.lbl-credit:focus-visible img{transform:scale(1.04)}'
    + '.lbl-credit.lbl-dark img{filter:drop-shadow(0 0 1.2px rgba(255,248,236,.95)) drop-shadow(0 0 6px rgba(255,248,236,.7))}'
    + '.lbl-credit.lbl-pg{position:absolute;left:0;right:0;bottom:0;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 84px)}';
  document.head.appendChild(st);
  var a = document.createElement('a');
  a.className = 'lbl-credit'; a.href = CFG.url; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Exclusively designed by Lavish by Lily');
  a.innerHTML = '<small>Exclusively designed by</small>' + (CFG.logo ? '<img alt="Lavish by Lily" width="92" height="27">' : '<b>Lavish by Lily</b>');
  if (CFG.logo) a.querySelector('img').src = CFG.logo;

  // the design's own line, also when the design's script adds it later or it sits on a page that isn't open yet
  function hasOwn() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), t = '', n, p;
    while ((n = w.nextNode())) { p = n.parentNode; if (p && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/i.test(p.nodeName) && !a.contains(n)) t += ' ' + n.nodeValue; }
    return /exclusively\s+designed\s+by/i.test(t);
  }
  var obs = null;
  function show() {
    if (hasOwn()) { if (a.parentNode) a.parentNode.removeChild(a); if (obs) obs.disconnect(); return; }
    place(); tone();
  }
  function place() {
    var pages = document.querySelector('#pages');
    if (pages) {
      var list = Array.prototype.filter.call(pages.querySelectorAll('.pg'), function (x) { return !x.hidden; });
      var last = list[list.length - 1];
      if (last) {
        if (a.parentNode !== last) { a.classList.add('lbl-pg'); if (getComputedStyle(last).position === 'static') last.style.position = 'relative'; last.appendChild(a); }
        return;
      }
    }
    var body = document.body; if (!body) return;
    a.classList.remove('lbl-pg');
    // keep it after the design's last part, before the site's own menu
    var nav = body.querySelector(':scope > .lbl-nav');
    if (a.parentNode !== body || (nav ? a.nextElementSibling !== nav : body.lastElementChild !== a)) body.insertBefore(a, nav || null);
  }
  // match the page around it: same background as the part above, text light or dark to stand out from it
  function bgOf(el) {
    for (; el && el.nodeType === 1; el = el.parentElement) {
      var c = getComputedStyle(el).backgroundColor, m = c.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) return { css: c, rgb: m };
    }
    return { css: '#fff', rgb: [255, 255, 255] };
  }
  function tone() {
    var pg = a.classList.contains('lbl-pg'), host = a.parentNode;
    if (!pg) for (var el = a.previousElementSibling; el; el = el.previousElementSibling) if (el.getClientRects().length && el.offsetHeight > 20) { host = el; break; }
    var b = bgOf(host), lum = (0.299 * b.rgb[0] + 0.587 * b.rgb[1] + 0.114 * b.rgb[2]) / 255;
    a.style.color = lum < 0.5 ? '#f4ecdd' : '#3a2f2a';
    a.classList.toggle('lbl-dark', lum < 0.5);
    if (!pg) a.style.backgroundColor = b.css;
  }
  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(show, 150); }
  show();
  if (hasOwn()) return;
  try { obs = new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].target !== a && !a.contains(m[i].target)) { later(); return; } }); obs.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  addEventListener('load', later); setTimeout(later, 1500);
})();
