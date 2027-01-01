// Festival poster in the middle of the home page: once a day for each visitor, with a close button.
// One line: [first day, last day, poster in assets/festivals, name]. India time. It comes and goes by itself.
// Dates of 2027 from the central government holiday list (OM of 16 July 2026). Eid dates can move by a day with the moon.
// New poster: scripts/make-festival.py. In December add the dates of the next year here.
(function () {
  var LIST = [
    ['2027-01-01', '2027-01-07', '/assets/images/New-Year-2027-Popup.jpg', 'Happy New Year 2027'],
    ['2027-01-13', '2027-01-15', 'sankranti', 'Happy Makar Sankranti, Lohri and Pongal'],
    ['2027-01-25', '2027-01-26', 'republic-day', 'Happy Republic Day'],
    ['2027-02-10', '2027-02-11', 'basant-panchami', 'Happy Basant Panchami'],
    ['2027-03-05', '2027-03-06', 'maha-shivratri', 'Happy Maha Shivratri'],
    ['2027-03-10', '2027-03-11', 'eid-ul-fitr', 'Eid Mubarak'],
    ['2027-03-21', '2027-03-23', 'holi', 'Happy Holi'],
    ['2027-04-14', '2027-04-14', 'ambedkar-jayanti', 'Greetings on Ambedkar Jayanti'],
    ['2027-04-15', '2027-04-15', 'ram-navami', 'Happy Ram Navami'],
    ['2027-04-18', '2027-04-19', 'mahavir-jayanti', 'Happy Mahavir Jayanti'],
    ['2027-05-17', '2027-05-18', 'eid-al-adha', 'Eid al-Adha Mubarak'],
    ['2027-05-19', '2027-05-20', 'buddha-purnima', 'Happy Buddha Purnima'],
    ['2027-08-14', '2027-08-15', 'independence-day', 'Happy Independence Day'],
    ['2027-08-16', '2027-08-17', 'raksha-bandhan', 'Happy Raksha Bandhan'],
    ['2027-08-24', '2027-08-25', 'janmashtami', 'Happy Janmashtami'],
    ['2027-09-03', '2027-09-04', 'ganesh-chaturthi', 'Happy Ganesh Chaturthi'],
    ['2027-10-01', '2027-10-02', 'gandhi-jayanti', 'Remembering Bapu on Gandhi Jayanti'],
    ['2027-10-08', '2027-10-09', 'dussehra', 'Happy Dussehra'],
    ['2027-10-27', '2027-10-30', 'diwali', 'Happy Diwali'],
    ['2027-11-03', '2027-11-04', 'chhath-puja', 'Happy Chhath Puja'],
    ['2027-11-13', '2027-11-14', 'guru-nanak-jayanti', 'Happy Guru Nanak Jayanti'],
    ['2027-12-24', '2027-12-25', 'christmas', 'Merry Christmas'],
    ['2027-12-31', '2028-01-03', 'new-year-2028', 'Happy New Year 2028']
  ];
  var day = new Date(Date.now() + 198e5).toISOString().slice(0, 10), key = 'festivalSeen';
  var f = LIST.filter(function (x) { return day >= x[0] && day <= x[1]; })[0];
  if (!f) return;
  try { if (localStorage.getItem(key) === day) return; } catch (e) {}
  var b = document.createElement('dialog');
  if (!b.showModal) return;
  b.className = 'fest';
  b.setAttribute('aria-label', f[3]);
  b.innerHTML = '<style>.fest{border:0;padding:0;margin:auto;width:min(92vw,540px,82vh);max-width:none;background:#0b2530;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.45)}.fest::backdrop{background:rgba(11,37,48,.72)}.fest img{display:block;width:100%;height:auto}.fest button{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#1c2b30;font:700 22px/44px sans-serif;padding:0;cursor:pointer}</style>' +
    '<a href="/pages/new-jobs.html"><img width="1080" height="1080"></a><button type="button" aria-label="Close">\u2715</button>';
  var img = b.querySelector('img');
  img.alt = f[3] + ' from SarthakYojana.in. See the latest government jobs';
  function seen() { try { localStorage.setItem(key, day); } catch (e) {} }
  b.addEventListener('close', function () { seen(); b.remove(); });
  b.addEventListener('click', function (e) {
    if (e.target === b || e.target.closest('button')) b.close();
    else if (e.target.closest('a')) seen();
  });
  // show it only when the picture is there, so nobody sees an empty box
  img.onload = function () { document.body.appendChild(b); b.showModal(); };
  img.src = f[2].charAt(0) === '/' ? f[2] : '/assets/festivals/' + f[2] + '.jpg';
})();
