/* Connects an uploaded "kit" invitation template to Lavish by Lily:
   RSVPs are saved to the couple's guest list instead of going to WhatsApp/email,
   and wishes (the "send a wish" form) to their Blessings page. */
(function () {
  'use strict';
  var C = window.LBL || {};
  var form = document.getElementById('rsvpForm');
  if (!form || !C.api) return;
  var label = function (k, fb) {
    try { var d = window.Invitation && window.Invitation.data(); return (d && d.labels && d.labels[k]) || fb; } catch (e) { return fb; }
  };
  /* messages in the language the invitation is shown in (Sinhala / Tamil invitations have no English) */
  var T = {
    en: { preview: 'Preview only — RSVPs are saved once the invitation is live.', thanks: 'Thank you! Your reply has been sent.', error: 'Sorry, something went wrong. Please try again.',
          wa: 'Also send my reply on WhatsApp', yes: 'Hello! This is {name}. I will be attending the {noun} of {couple} with {n} guest(s).', no: 'Hello! This is {name}. I will not be able to attend the {noun} of {couple}.' },
    si: { preview: 'පෙරදසුන පමණි — ආරාධනාව සජීවී වූ පසු පිළිතුරු සුරැකේ.', thanks: 'ස්තූතියි! ඔබගේ පිළිතුර යවන ලදී.', error: 'කණගාටුයි, යම් දෝෂයක් සිදු විය. කරුණාකර නැවත උත්සාහ කරන්න.',
          wa: 'මගේ පිළිතුර WhatsApp මඟින්ද යවන්න', yes: 'ආයුබෝවන්! මම {name}. {couple}ගේ උත්සවයට මම {n} දෙනෙකු සමඟ සහභාගී වෙමි.', no: 'ආයුබෝවන්! මම {name}. කණගාටුයි, {couple}ගේ උත්සවයට සහභාගී වීමට මට නොහැක.' },
    ta: { preview: 'முன்னோட்டம் மட்டும் — அழைப்பிதழ் வெளியானதும் பதில்கள் சேமிக்கப்படும்.', thanks: 'நன்றி! உங்கள் பதில் அனுப்பப்பட்டது.', error: 'மன்னிக்கவும், ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.',
          wa: 'என் பதிலை WhatsApp மூலமும் அனுப்பு', yes: 'வணக்கம்! நான் {name}. {couple} அவர்களின் விழாவில் {n} பேருடன் கலந்துகொள்வேன்.', no: 'வணக்கம்! நான் {name}. மன்னிக்கவும், {couple} அவர்களின் விழாவில் கலந்துகொள்ள இயலாது.' }
  };
  var lang = function () { var h = (document.documentElement.getAttribute('lang') || '').slice(0, 2); return (h === 'si' || h === 'ta') ? h : (T[C.lang] ? C.lang : 'en'); };
  var tx = function (k) { return (T[lang()] || T.en)[k]; };
  // standard designs carry their own thank-you line in each language
  var thanks = function () { var D = window.INVITE_DATA || {}, s = lang() === 'en' ? 'text' : lang(); return (D[s] && D[s].rsvp_thanks) || label('rsvpThanks', tx('thanks')); };
  var nameIn = form.querySelector('[name=name]');
  if (nameIn && C.guest && !nameIn.value) nameIn.value = C.guest;
  form.addEventListener('reset', function () { if (nameIn && C.guest) setTimeout(function () { nameIn.value = C.guest; }, 0); });

  /* A button under the reply that opens WhatsApp to the couple with the reply written out. */
  function offerWhatsApp(f, att) {
    var out = document.getElementById('rsvpStatus'); if (!out) return;
    var name = String(f.get('name') || C.guest || '').trim(), n = String(f.get('guests') || '1'), msg = String(f.get('message') || '').trim();
    var text = tx(att === 'yes' ? 'yes' : 'no').replace('{name}', name).replace('{noun}', C.noun || 'wedding').replace('{couple}', C.couple || '').replace('{n}', n) + (msg ? ' ' + msg : '');
    var old = document.getElementById('lblWa'); if (old) old.remove();
    var a = document.createElement('a');
    a.id = 'lblWa'; a.href = 'https://wa.me/' + C.notifyWa + '?text=' + encodeURIComponent(text); a.target = '_blank'; a.rel = 'noopener';
    a.textContent = tx('wa');
    a.style.cssText = 'display:inline-block;margin-top:10px;padding:10px 18px;border-radius:999px;background:#25D366;color:#fff;font:600 14px/1.2 system-ui,sans-serif;text-decoration:none';
    out.insertAdjacentElement('afterend', a);
  }

  window.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    e.preventDefault(); e.stopImmediatePropagation();          // stop the template's own WhatsApp/email handler
    var f = new FormData(form), out = document.getElementById('rsvpStatus');
    // newer designs keep the status line hidden (class "hide") until their own handler shows it; this bridge replaces that handler
    var say = function (m) { if (out) { out.textContent = m; out.classList.remove('hide'); out.hidden = false; } };
    var btn = form.querySelector('[type=submit]'); if (btn) btn.disabled = true;
    var att = f.get('attending'); att = (att === 'no' || att === 'false') ? 'no' : 'yes';
    var body = new FormData();
    body.append('action', 'rsvp'); body.append('csrf', C.csrf); body.append('c', C.c); body.append('g', C.g || '');
    body.append('name', f.get('name') || C.guest || ''); body.append('attend', att);
    body.append('count', f.get('guests') || '1');
    var note = String(f.get('message') || '').trim(), diet = String(f.get('dietary') || '').trim();
    body.append('note', diet ? (note ? note + '\n' : '') + 'Dietary: ' + diet : note);
    fetch(C.api, { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (j.ok) {
          say(j.demo ? tx('preview') : thanks());
          if (C.notifyWa) offerWhatsApp(f, att);      // the couple asked for replies on WhatsApp too
          if (!j.demo) { var m = form.querySelector('[name=message]'); if (m) m.value = ''; }
        } else say(j.error || label('rsvpError', tx('error')));
      })
      .catch(function () { say(label('rsvpError', tx('error'))); })
      .then(function () { if (btn) btn.disabled = false; });
  }, true);
})();

/* The "send a wish" form (id="wishForm"; owner, 2026-12-20: guests saw "Thank you" but nothing was saved).
   Designs announce a wish with an "invite:wish" event and leave the saving to the site when it is marked handled;
   a design that doesn't is caught by its submit. The thank-you shows only once the wish is really saved. */
(function () {
  'use strict';
  var C = window.LBL || {};
  if (!C.api) return;
  var T = {
    en: { preview: 'Preview only — wishes are saved once the invitation is live.', thanks: 'Thank you! Your wish has been sent.', empty: 'Please write your name and your wish first.', sending: 'Sending…', error: 'Sorry, your wish was not sent. Please try again.' },
    si: { preview: 'පෙරදසුන පමණි — ආරාධනාව සජීවී වූ පසු සුබපැතුම් සුරැකේ.', thanks: 'ස්තූතියි! ඔබේ සුබපැතුම යවන ලදී.', empty: 'කරුණාකර ඔබේ නම සහ සුබපැතුම ලියන්න.', sending: 'යවමින්…', error: 'සමාවන්න, සුබපැතුම යැවීමට නොහැකි විය. නැවත උත්සාහ කරන්න.' },
    ta: { preview: 'முன்னோட்டம் மட்டும் — அழைப்பிதழ் வெளியானதும் வாழ்த்துகள் சேமிக்கப்படும்.', thanks: 'நன்றி! உங்கள் வாழ்த்து அனுப்பப்பட்டது.', empty: 'உங்கள் பெயரையும் வாழ்த்தையும் எழுதுங்கள்.', sending: 'அனுப்புகிறது…', error: 'மன்னிக்கவும், வாழ்த்து அனுப்பப்படவில்லை. மீண்டும் முயலவும்.' }
  };
  var lang = function () { var h = (document.documentElement.getAttribute('lang') || '').slice(0, 2); return T[h] ? h : 'en'; };
  var tx = function (k) { return T[lang()][k]; };
  // a design with a wish form and no RSVP writes its own thank-you line for wishes ("Your wish is on its way")
  var thanks = function () {
    var D = window.INVITE_DATA || {}, s = lang() === 'en' ? 'text' : lang();
    return (!document.getElementById('rsvpForm') && D[s] && D[s].rsvp_thanks) || tx('thanks');
  };
  var busy = false, handled = false;
  function status(form) {
    var el = form.querySelector('#wishStatus, #rsvpStatus, .status, [role=status], [aria-live]') || document.getElementById('wishStatus');
    if (!el) { el = document.createElement('p'); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.style.cssText = 'margin:10px 0 0;text-align:center'; form.appendChild(el); }
    return el;
  }
  function send(form, name, message) {
    if (!form || busy) return;
    var out = status(form), say = function (m) { out.textContent = m; out.classList.remove('hide'); out.hidden = false; out.style.removeProperty('display'); };
    name = String(name || '').trim() || C.guest || ''; message = String(message || '').trim();
    if (!name || !message) { say(tx('empty')); return; }
    var btn = form.querySelector('[type=submit]'), box = form.querySelector('[name=message]');
    busy = true; if (btn) btn.disabled = true; say(tx('sending'));
    var body = new FormData();
    body.append('action', 'wish'); body.append('csrf', C.csrf); body.append('c', C.c); body.append('g', C.g || '');
    body.append('name', name); body.append('message', message);
    fetch(C.api, { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (j.ok) { say(j.demo ? tx('preview') : thanks()); if (!j.demo && box) box.value = ''; }
        else { say(j.error || tx('error')); if (box && !box.value) box.value = message; }      // not saved: the guest keeps what they wrote
      })
      .catch(function () { say(tx('error')); if (box && !box.value) box.value = message; })
      .then(function () { busy = false; if (btn) btn.disabled = false; });
  }
  window.addEventListener('invite:wish', function (e) {        // capture: some designs send it on document, some on window
    var d = e.detail || {}, v = d.data || d;
    d.handled = handled = true;
    var form = d.form || document.getElementById('wishForm');
    setTimeout(function () { send(form, v.name, v.message); }, 0);   // after the design's own handler has finished
  }, true);
  window.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'wishForm') return;
    e.preventDefault(); handled = false;
    var f = new FormData(form), name = f.get('name'), message = f.get('message');
    setTimeout(function () { if (!handled && String(message || '').trim()) send(form, name, message); }, 0);
  }, true);
})();
