/* Language switch helper for Lavish-standard designs (added by the site, inc/kits.php).
   A design's own EN / සිං / தமி switch redraws its wording from D.text / D.si / D.ta, but reads the couple's names,
   venue, programme and parents from D.names, D.venue, D.events and D.family. The site sends those in every language
   (D.lbl_lang.sets). Just before the design reacts to a switch, this swaps them in place, so the whole invitation —
   names included — changes language. It also sets <html lang>, which the navigation bar and RSVP messages follow. */
(function () {
  'use strict';
  var D = window.INVITE_DATA;
  if (!D || !D.lbl_lang || !D.lbl_lang.sets) return;
  var SETS = D.lbl_lang.sets, current = D.lbl_lang.current || 'en';
  var WORDS = { en: 'en', english: 'en', eng: 'en', 'සිං': 'si', 'සිංහල': 'si', si: 'si', sin: 'si', 'தமி': 'ta', 'தமிழ்': 'ta', ta: 'ta', tam: 'ta' };

  function codeOf(el) {
    if (!el) return '';
    var a = (el.getAttribute('data-lang') || el.getAttribute('data-l') || el.getAttribute('data-language') || el.getAttribute('lang') || el.value || '').toLowerCase().slice(0, 2);
    if (SETS[a]) return a;
    var t = (el.textContent || '').trim().toLowerCase();
    return t.length <= 10 && WORDS[t] && SETS[WORDS[t]] ? WORDS[t] : '';
  }
  function swap(lg) {
    if (!SETS[lg] || lg === current) return;
    var s = SETS[lg];
    D.names = JSON.parse(JSON.stringify(s.names));
    D.venue = Object.assign({}, D.venue || {}, s.venue);
    D.events = JSON.parse(JSON.stringify(s.events));
    D.family = JSON.parse(JSON.stringify(s.family));
    current = lg; D.lbl_lang.current = lg;
    document.documentElement.setAttribute('lang', lg);
  }
  // capture phase: runs before the design's own click / change handler redraws the page
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('button,a,[role=button],[role=radio],[data-lang],[data-l],label') : null;
    var lg = codeOf(el); if (lg) swap(lg);
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('select,input[type=radio]')) return;
    var lg = codeOf(el.tagName === 'SELECT' ? el.options[el.selectedIndex] : el) || codeOf(el); if (lg) swap(lg);
  }, true);
  document.documentElement.setAttribute('lang', current);
})();
