// A small strip at the bottom: "Get new jobs free on your phone" with the WhatsApp and Telegram channels.
// It comes only after the visitor has scrolled, never over the language box, the cookie note or an ad,
// and stays away for 7 days after "close" and for 90 days after a click on a channel.

// Phone alerts (OneSignal). The buttons stay hidden until PUSH_ON is true. Turn it on only when scripts/push-alert.js
// really sends (secret ONESIGNAL_API_KEY is set). The browser asks for permission only after a click on a button.
var PUSH_ON = false, PUSH_APP = '29581707-6edd-44f7-b8c7-0b158df6a956';
var BELL = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a2 2 0 0 0-2 2v.6A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2v-5a7 7 0 0 0-5-6.4V4a2 2 0 0 0-2-2zM9.5 20a2.5 2.5 0 0 0 5 0z"/></svg>';
function pushPossible() { return PUSH_ON && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window && Notification.permission === 'default'; }
function pushAsk() {
  // ask at once, while the click still counts, and load OneSignal only after "Allow"
  return Promise.resolve(Notification.requestPermission()).then(function (p) {
    document.querySelectorAll('.push-btn').forEach(function (b) { if (p === 'default') return; b.disabled = true; b.textContent = p === 'granted' ? 'Phone alerts are on' : 'Alerts are blocked in your browser'; });
    if (p !== 'granted') return p;
    var first = !window.OneSignalDeferred;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(async function (OneSignal) {
      if (first) await OneSignal.init({ appId: PUSH_APP });
      await OneSignal.User.PushSubscription.optIn();
    });
    if (first) { var s = document.createElement('script'); s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js'; s.defer = true; document.head.appendChild(s); }
    return p;
  });
}
if (pushPossible()) document.querySelectorAll('.share>div:last-child, .hero-so').forEach(function (box) {
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'btn-d push-btn'; b.innerHTML = BELL + 'Turn on phone alerts'; b.onclick = pushAsk;
  box.appendChild(b);
});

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
    var push = pushPossible();
    el.innerHTML = '<strong>' + (push ? 'Free job alerts' : 'New jobs free on your phone') + '</strong>' + (push ? '<button type="button" class="so bell">' + BELL + 'Phone</button>' : '') + '<a class="so" href="' + SITE.waLink + '" rel="nofollow noopener" target="_blank">WhatsApp</a><a class="so" href="' + SITE.tgLink + '" rel="nofollow noopener" target="_blank">Telegram</a><button type="button" class="x" aria-label="Close">&times;</button>';
    el.onclick = function (e) {
      var a = e.target.closest('a'), b = e.target.closest('button');
      if (!a && !b) return;
      if (b && b.classList.contains('bell')) pushAsk();
      sleep(a || b.classList.contains('bell') ? 90 : 7); removeEventListener('scroll', later); el.remove();
    };
    document.body.appendChild(el);
  }
  var t = 0;
  function later() { if (!t) t = setTimeout(function () { t = 0; check(); }, 250); }
  addEventListener('scroll', later, { passive: true });
})();
