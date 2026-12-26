/* Invitation navigation bar: Home · Date · Programme · Location · Respond.
   Added by the site on top of every web invitation (inc/kits.php, templates/wisteria.php, templates/lavender.php),
   so the designs themselves don't need editing. It finds each part by its usual name (id; Lavish standard designs that build their parts as id="b-schedule" etc. too), shows only the parts the
   design has, hides while the guest scrolls down on a phone, and lifts the design's own music button above itself.
   Turned off per design in Admin → Web templates. */
(function () {
  'use strict';
  var CFG = window.LBL_NAV || {};
  if (CFG.on === false) return;
  var PARTS = [
    { k: 'home', sel: [], icon: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>' },
    { k: 'date', sel: ['#date', '#countdown', '#b-countdown', '[data-block="countdown"]'], icon: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>' },
    { k: 'programme', sel: ['#programme', '#schedule', '#events', '#b-schedule', '[data-block="schedule"]'], icon: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>' },
    { k: 'location', sel: ['#venue', '#location', '#b-venue', '[data-block="venue"]'], icon: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>' },
    { k: 'rsvp', sel: ['#rsvp', '#respond', '#b-rsvp', '[data-block="rsvp"]'], icon: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>' }
  ];
  var WORDS = {
    en: { home: 'Home', date: 'Date', programme: 'Programme', location: 'Location', rsvp: 'Respond', label: 'Invitation' },
    si: { home: 'මුල', date: 'දිනය', programme: 'වැඩසටහන', location: 'ස්ථානය', rsvp: 'පිළිතුර', label: 'ආරාධනාව' },
    ta: { home: 'முகப்பு', date: 'தேதி', programme: 'நிகழ்ச்சி', location: 'இடம்', rsvp: 'பதில்', label: 'அழைப்பிதழ்' }
  };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;

  var css = '.lbl-nav{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);transform:translateX(-50%);z-index:2147483000;display:flex;gap:2px;padding:5px;border-radius:22px;'
    + 'background:rgba(32,24,48,.66);border:1px solid rgba(241,220,166,.35);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 10px 30px -10px rgba(0,0,0,.55);'
    + 'transition:transform .45s cubic-bezier(.22,1,.36,1),opacity .45s;font-family:Jost,"Segoe UI",system-ui,sans-serif;max-width:calc(100vw - 16px)}'
    + '.lbl-nav[hidden]{display:none!important}'
    + '.lbl-nav.lbl-hide{transform:translate(-50%,150%);opacity:0;pointer-events:none}'
    + '.lbl-nav a{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:54px;padding:6px 5px 5px;border-radius:16px;color:rgba(244,236,221,.8);text-decoration:none;font-size:10px;line-height:1;font-weight:500;letter-spacing:.02em;white-space:nowrap;transition:background .3s,color .3s;-webkit-tap-highlight-color:transparent}'
    + '.lbl-nav a[hidden]{display:none}'
    + '.lbl-nav svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}'
    + '.lbl-nav a.lbl-on{background:rgba(233,210,154,.18);color:#F1DCA6}'
    + '.lbl-nav a:hover,.lbl-nav a:focus-visible{color:#F1DCA6;outline:none}'
    + '.lbl-nav a:focus-visible{box-shadow:0 0 0 2px rgba(241,220,166,.6)}'
    + '@media(min-width:760px){.lbl-nav{bottom:18px}.lbl-nav a{flex-direction:row;gap:7px;font-size:12.5px;padding:8px 13px}.lbl-nav svg{width:17px;height:17px}}'
    + '@media(max-width:360px){.lbl-nav a{min-width:46px;font-size:9.5px;padding:6px 3px 5px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var nav = document.createElement('nav');
  nav.className = 'lbl-nav'; nav.hidden = true;
  PARTS.forEach(function (p) {
    var a = document.createElement('a');
    a.href = p.k === 'home' ? '#' : (p.sel[0] || '#'); a.dataset.k = p.k; a.hidden = true;
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + p.icon + '</svg><span></span>';
    nav.appendChild(a); p.a = a;
  });
  (document.body || doc).appendChild(nav);

  /* words in the invitation's language (designs with a language switch change <html lang>) */
  function lang() { var l = (doc.getAttribute('lang') || CFG.lang || 'en').slice(0, 2).toLowerCase(); return WORDS[l] ? l : 'en'; }
  var shownLang = '';
  function words() {
    var l = lang(); if (l === shownLang) return; shownLang = l;
    var w = WORDS[l]; nav.setAttribute('aria-label', w.label);
    PARTS.forEach(function (p) { p.a.querySelector('span').textContent = w[p.k]; });
  }

  /* a part counts only when the design shows it */
  function visible(el) {
    if (!el || el.hidden || el.closest('[hidden]')) return false;
    var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    var r = el.getBoundingClientRect(); return r.height > 0 || r.width > 0;
  }
  function find(p) { for (var i = 0; i < p.sel.length; i++) { var el = document.querySelector(p.sel[i]); if (visible(el)) return el; } return null; }
  /* wait while the design's opening is on screen (an envelope, gates…) or its page is locked */
  function locked() {
    if (/(^|\s)locked(\s|$)/.test(doc.className) || (document.body && /(^|\s)locked(\s|$)/.test(document.body.className))) return true;
    var ov = document.querySelectorAll('#intro,.intro,#opening,.opening,#gate,#loader,.loader');
    for (var i = 0; i < ov.length; i++) {
      var o = ov[i]; if (!visible(o) || /(^|\s)(done|gone|open)(\s|$)/.test(o.className)) continue;
      var cs = getComputedStyle(o); if (cs.position !== 'fixed' || parseFloat(cs.opacity) < 0.1) continue;
      var r = o.getBoundingClientRect(); if (r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9) return true;
    }
    return false;
  }

  /* the design's own top bar, so a jump doesn't hide a heading under it */
  function headerH() {
    var h = 0;
    document.querySelectorAll('.site-header,#bar,#siteHeader').forEach(function (e) { if (visible(e) && getComputedStyle(e).position === 'fixed') h = Math.max(h, e.getBoundingClientRect().bottom); });
    return h;
  }

  /* the design's own music button sits bottom-right: lift it above the bar */
  var music = null, musicBase = null;
  function findMusic() {
    if (music && document.contains(music)) return music;
    var cands = document.querySelectorAll('#music,.music,[data-music]');
    for (var i = 0; i < cands.length; i++) {
      var m = cands[i]; if (m === nav || nav.contains(m)) continue;
      var cs = getComputedStyle(m);
      if (cs.position !== 'fixed') continue;
      var b = parseFloat(cs.bottom); if (isNaN(b) || b > 120) continue;
      music = m; musicBase = cs.bottom; m.style.transition = (cs.transition && cs.transition !== 'all 0s ease 0s' ? cs.transition + ',' : '') + 'bottom .45s cubic-bezier(.22,1,.36,1)';
      return m;
    }
    return null;
  }
  function placeMusic(up) {
    var m = findMusic(); if (!m) return;
    m.style.bottom = up ? 'calc(' + (nav.offsetHeight + 22) + 'px + env(safe-area-inset-bottom,0px))' : '';
  }

  var targets = {}, count = 0;
  function scan() {
    count = 0;
    PARTS.forEach(function (p) {
      if (p.k === 'home') return;
      var el = find(p); targets[p.k] = el; p.a.hidden = !el; if (el) count++;
    });
    PARTS[0].a.hidden = false;
    var show = count >= 2 && !locked();
    if (nav.hidden === show) { nav.hidden = !show; placeMusic(show && !nav.classList.contains('lbl-hide')); }
  }

  function goTo(p) {
    var y = 0;
    if (p.k !== 'home') { var el = targets[p.k] || find(p); if (!el) return; y = el.getBoundingClientRect().top + scrollY - headerH() - 10; }
    scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  }
  PARTS.forEach(function (p) { p.a.addEventListener('click', function (e) { e.preventDefault(); goTo(p); }); });

  /* light up the part being read */
  function active() {
    var mid = innerHeight * 0.42, cur = 'home';
    PARTS.forEach(function (p) { var el = targets[p.k]; if (el && el.getBoundingClientRect().top <= mid) cur = p.k; });
    if (scrollY < 40) cur = 'home';
    PARTS.forEach(function (p) { var on = p.k === cur; p.a.classList.toggle('lbl-on', on); if (on) p.a.setAttribute('aria-current', 'location'); else p.a.removeAttribute('aria-current'); });
  }

  /* phones: out of the way while scrolling down, back on scroll-up or after a pause */
  var lastY = scrollY, idle = 0, raf = 0;
  function setHidden(h) { if (nav.classList.contains('lbl-hide') === h) return; nav.classList.toggle('lbl-hide', h); placeMusic(!h && !nav.hidden); }
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0; var y = scrollY;
      if (innerWidth < 760) {
        if (y > lastY + 6 && y > 120) setHidden(true);
        else if (y < lastY - 6) setHidden(false);
        clearTimeout(idle); idle = setTimeout(function () { setHidden(false); }, 900);
      }
      lastY = y; active();
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () { scan(); active(); if (innerWidth >= 760) setHidden(false); });

  /* the design fills itself in after loading, opens its intro, switches language…: look again when it changes */
  var again = 0;
  function rescan() { clearTimeout(again); again = setTimeout(function () { words(); scan(); active(); }, 120); }
  try {
    new MutationObserver(rescan).observe(doc, { attributes: true, attributeFilter: ['class', 'lang'] });
    if (document.body) new MutationObserver(rescan).observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
  } catch (e) {}
  words(); scan(); active();
  addEventListener('load', rescan);
  setTimeout(rescan, 800); setTimeout(rescan, 2500);
})();
