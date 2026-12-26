/* Phone previews show the invitation exactly as a real phone does.
   Any <iframe data-phone> is laid out at a real phone width (390 px, an iPhone 14) and shrunk like a picture
   to fit its frame, so browser zoom and short screens never squeeze the design into a narrower "phone".
   data-phone="notch": the frame draws a camera island, so the page starts below it (as in a phone's browser)
   and that strip is the phone's own dark colour, so it reads as part of the phone. A frame wider than 390 px (phone/tablet full screen)
   shows the page at its natural size. Design Yours scales its own screen (design-yours.js). */
(function () {
  'use strict';
  var W = 390, BAR = 47 / 844;   // iPhone 14: 390 x 844, status bar 47
  function px(v) { return parseFloat(v) || 0; }
  // the Invitation Preview page drops its phone frame on phones: the invitation then fills the real screen as it is
  function fullScreen(f) { var p = f.closest('.dpv-phone'); return !!p && getComputedStyle(p, '::before').display === 'none'; }
  function notched(f) { return f.getAttribute('data-phone') === 'notch' && !fullScreen(f); }
  function wire(f) {
    var box = f.parentNode, cs = getComputedStyle(box), radius = px(getComputedStyle(f).borderTopLeftRadius) || px(cs.borderTopLeftRadius);
    if (cs.position === 'static') box.style.position = 'relative';
    var bar = document.createElement('div');
    bar.className = 'pf-bar'; bar.setAttribute('aria-hidden', 'true'); bar.hidden = true;
    box.insertBefore(bar, f);
    function fit() {
      var c = getComputedStyle(box), l = px(c.paddingLeft), t = px(c.paddingTop);
      var w = box.clientWidth - l - px(c.paddingRight), h = box.clientHeight - t - px(c.paddingBottom);
      if (w < 50 || h < 50) return;   // hidden (closed pop-up): fitted when it opens
      var top = notched(f) ? Math.round(h * BAR) : 0, s = fullScreen(f) ? 1 : Math.min(1, w / W), r = radius;
      bar.hidden = !top;
      if (top) { bar.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + top + 'px;border-radius:' + r + 'px ' + r + 'px 0 0;background:#0E0D12'; }
      var st = f.style;
      st.position = 'absolute'; st.left = l + 'px'; st.top = (t + top) + 'px';
      st.width = (s < 1 ? W : w) + 'px'; st.height = ((h - top) / s) + 'px';
      st.maxWidth = 'none'; st.transformOrigin = '0 0'; st.transform = s < 1 ? 'scale(' + s + ')' : 'none';
      st.borderRadius = top ? '0 0 ' + r / s + 'px ' + r / s + 'px' : r / s + 'px';
    }
    fit();
    f.addEventListener('load', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(box); else addEventListener('resize', fit);
  }
  document.querySelectorAll('iframe[data-phone]').forEach(wire);
})();
