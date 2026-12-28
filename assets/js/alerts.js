// A small strip at the bottom: "Get new jobs free on your phone" with the WhatsApp and Telegram channels.
// It comes only after the visitor has scrolled, never over the language box, the cookie note or an ad,
// and stays away for 7 days after "close" and for 90 days after a click on a channel.
(function () {
  var KEY = 'alertStrip', DAY = 864e5, until = 0;
  try { until = Number(localStorage.getItem(KEY)) || 0; } catch (e) {}
  if (Date.now() < until) return;
  function sleep(days) { try { localStorage.setItem(KEY, Date.now() + days * DAY); } catch (e) {} }
  function busy() { return document.getElementById('lang-box') || document.getElementById('cookie-consent') || document.querySelector('#site-nav.on, ins.adsbygoogle[data-anchor-status="displayed"]'); }
  function check() {
    var old = document.getElementById('alert-strip');
    if (old) { if (busy()) old.remove(); return; }
    if (window.scrollY < 900 || busy()) return;
    var el = document.createElement('div');
    el.id = 'alert-strip'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Free job alerts');
    el.innerHTML = '<strong>New jobs free on your phone</strong><a class="so" href="' + SITE.waLink + '" rel="nofollow noopener" target="_blank">WhatsApp</a><a class="so" href="' + SITE.tgLink + '" rel="nofollow noopener" target="_blank">Telegram</a><button type="button" aria-label="Close">&times;</button>';
    el.onclick = function (e) {
      var a = e.target.closest('a'), b = e.target.closest('button');
      if (!a && !b) return;
      sleep(a ? 90 : 7); removeEventListener('scroll', later); el.remove();
    };
    document.body.appendChild(el);
  }
  var t = 0;
  function later() { if (!t) t = setTimeout(function () { t = 0; check(); }, 250); }
  addEventListener('scroll', later, { passive: true });
})();
