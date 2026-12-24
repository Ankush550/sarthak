// Language choice. The website is written in English. A visitor can pick another
// language, and only then Google Translate is loaded and translates the page in the browser.
(function () {
  var LANGS = [['hi', 'हिन्दी'], ['en', 'English'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['kn', 'ಕನ್ನಡ'], ['ml', 'മലയാളം'], ['bn', 'বাংলা'], ['mr', 'मराठी'], ['gu', 'ગુજરાતી'], ['pa', 'ਪੰਜਾਬੀ'], ['or', 'ଓଡ଼ିଆ']];
  var known = function (c) { return LANGS.some(function (l) { return l[0] === c; }); };
  var saved = '';
  try { saved = localStorage.getItem('siteLang') || ''; } catch (e) {}
  if (!known(saved)) saved = '';

  function setCookie(value) {
    var end = value ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT', host = location.hostname;
    document.cookie = 'googtrans=' + value + ';path=/' + end;
    if (!value) document.cookie = 'googtrans=;path=/;domain=.' + host + end;
  }
  function choose(code) {
    var before = saved || 'en';
    saved = code;
    try { localStorage.setItem('siteLang', code); } catch (e) {}
    close();
    setCookie(code === 'en' ? '' : '/en/' + code);
    if (before !== 'en') location.reload();       // the page is already translated: start again from English
    else if (code !== 'en') translate();
  }
  function translate() {
    // keep the real value of list options, because the translation changes their text
    document.querySelectorAll('option:not([value])').forEach(function (o) { o.setAttribute('value', o.value); });
    var box = document.createElement('div');
    box.id = 'google_translate_element'; box.hidden = true;
    document.body.appendChild(box);
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: LANGS.map(function (l) { return l[0]; }).join(), autoDisplay: false }, 'google_translate_element');
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    document.body.appendChild(s);
  }
  function close() {
    var el = document.getElementById('lang-box');
    if (el) el.remove();
    document.documentElement.classList.remove('lang-ask');
  }
  function open() {
    if (document.getElementById('lang-box')) return close();
    var el = document.createElement('div');
    el.id = 'lang-box'; el.className = 'notranslate'; el.setAttribute('translate', 'no');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Choose your language');
    el.innerHTML = '<button type="button" class="x" aria-label="Close">&times;</button><strong>हिन्दी में पढ़ें?</strong><p>Read this website in your language.</p><div>' +
      LANGS.map(function (l) { return '<button type="button" lang="' + l[0] + '" data-l="' + l[0] + '"' + (l[0] === (saved || 'en') ? ' aria-pressed="true"' : '') + '>' + l[1] + '</button>'; }).join('') +
      '</div><small>Translation by Google. It can have mistakes, so check dates and rules in the official notification.</small>';
    el.onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.l) return choose(b.dataset.l);
      if (!saved) { saved = 'en'; try { localStorage.setItem('siteLang', 'en'); } catch (x) {} }
      close();
    };
    document.body.appendChild(el);
    document.documentElement.classList.add('lang-ask');   // the cookie note waits until this box is closed
  }
  function start() {
    var bar = document.querySelector('#site-header .bar');
    if (bar) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'lang notranslate'; b.setAttribute('translate', 'no');
      b.setAttribute('aria-label', 'Change language'); b.textContent = 'अ / A'; b.onclick = open;
      bar.insertBefore(b, bar.querySelector('.menu'));
      // the account link next to the menu (assets/js/my-jobs.js) says "My jobs" for people who are signed in
      try { if (JSON.parse(localStorage.getItem('myJobs')).on) bar.querySelector('.acc').textContent = 'My jobs'; } catch (e) {}
      var brand = bar.querySelector('.brand'); if (brand) brand.classList.add('notranslate');
    }
    if (saved && saved !== 'en') { setCookie('/en/' + saved); translate(); }
    else if (!saved) open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
