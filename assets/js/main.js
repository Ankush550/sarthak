const SITE = {
  name: 'SarthakYojana',
  fullName: 'SarthakYojana.in',
  tagline: 'Ab Har Sarkari Yojana Hogi Aasan',
  url: 'https://sarthakyojana.in',
  waLink: 'https://whatsapp.com/channel/0029Vb8H18cCHDydoevviH1f',
  root: '/'
};

function renderHeader(activeNav) {
  const R = SITE.root;
  const links = [
    ['Latest Job', 'नौकरी', 'pages/jobs.html'],
    ['Admit Card', 'एडमिट कार्ड', 'pages/results.html#admit'],
    ['Result', 'रिज़ल्ट', 'pages/results.html'],
    ['Answer Key', 'आंसर की', 'pages/results.html#answer', 1],
    ['Form Help', 'Form Help', 'pages/form-help.html'],
    ['AI Taiyari', 'AI तैयारी', 'pages/ai-taiyari.html'],
    ['Sarkari App', 'सरकारी ऐप', 'pages/sarkari-app.html'],
    ['Schemes', 'योजनाएँ', 'pages/schemes.html'],
    ['Job Finder', 'Job Finder', 'pages/job-finder.html', 1],
    ['Search', 'खोजें', 'pages/search.html', 1]
  ];
  document.getElementById('site-header').innerHTML = `<div class="bar">
    <a class="brand" href="${R}">SarthakYojana</a>
    <button class="menu" type="button" aria-label="मेनू" aria-expanded="false" onclick="this.setAttribute('aria-expanded',document.getElementById('site-nav').classList.toggle('on'))"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M3 7h20M3 13h20M3 19h20"></path></svg></button>
    <nav id="site-nav" aria-label="मुख्य मेनू">${links.map(l =>
      `<a href="${R}${l[2]}"${l[0] === activeNav ? ' class="active"' : l[3] ? ' class="more"' : ''}>${l[1]}</a>`).join('')}</nav>
  </div>`;
}

function renderTicker() {}          // the moving line is not part of this design

function renderFooter() {
  const R = SITE.root, a = (u, t) => `<a href="${R}${u}">${t}</a><br>`;
  document.getElementById('site-footer').innerHTML = `<div class="in"><div class="fcols">
    <div><strong>${SITE.fullName}</strong><p>यह सरकारी वेबसाइट नहीं है। आवेदन से पहले जानकारी official वेबसाइट पर ज़रूर मिलाएँ।</p><p>Independent information website, not affiliated with any government body.</p></div>
    <div><strong>नौकरी</strong>${a('pages/jobs.html', 'सभी नौकरियाँ')}${a('pages/jobs.html?cat=Railway', 'Railway')}${a('pages/jobs.html?cat=Banking', 'Banking')}${a('pages/jobs.html?cat=Defence', 'Defence')}${a('pages/jobs.html?cat=PSU', 'PSU')}${a('pages/job-finder.html', 'Job Finder')}</div>
    <div><strong>परीक्षा और मदद</strong>${a('pages/results.html', 'रिज़ल्ट')}${a('pages/results.html#admit', 'एडमिट कार्ड')}${a('pages/results.html#answer', 'आंसर की')}${a('pages/form-help.html', 'Form Help')}${a('pages/ai-taiyari.html', 'AI से तैयारी')}${a('pages/sarkari-app.html', 'सरकारी ऐप गाइड')}</div>
    <div><strong>वेबसाइट</strong>${a('pages/about-us.html', 'About Us')}${a('pages/contact.html', 'Contact Us')}${a('pages/privacy-policy.html', 'Privacy Policy')}${a('pages/disclaimer.html', 'Disclaimer')}${a('pages/terms-conditions.html', 'Terms &amp; Conditions')}${a('pages/sitemap.html', 'Sitemap')}</div>
  </div><p class="copy">&copy; 2026 ${SITE.fullName}</p></div>`;
}

// ---- rows used on the home, jobs, finder, search and results pages
const HI_MONTH = ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सितं', 'अक्टू', 'नवं', 'दिसं'];
function lastDateOf(j) {
  const m = String(j.lastDate || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(+m[1], m[2] - 1, +m[3]) : (typeof parseFlexibleDate === 'function' ? parseFlexibleDate(j.lastDate) : null);
}
function daysLeft(j) {
  const d = lastDateOf(j), t = new Date(); t.setHours(0, 0, 0, 0);
  return d ? Math.round((d - t) / 86400000) : null;
}
function shortName(j) {
  return j.shortName || j.title.replace(/\s+[–-]\s+[\d,]+ .*$/, '').replace(/\s*\b(Recruitment|Notification|Online Form)\b/gi, '').replace(/\s*\b20\d\d(-\d\d)?$/, '').trim();
}
function jobRow(j, full) {
  const d = lastDateOf(j), left = daysLeft(j), posts = Number(String(j.totalPosts || '').replace(/,/g, ''));
  const off = left !== null && left < 0, hot = left !== null && left >= 0 && left < 10;
  const when = !d ? '' : off ? 'फॉर्म बंद' : left === 0 ? 'आज आखिरी दिन' : left + ' दिन बाकी';
  return `<a class="row1${off ? ' off' : hot ? ' hot' : ''}" href="${itemUrl('job', j.id)}"><span class="d"><b>${!d ? 'देखें' : off ? 'बंद' : d.getDate() + ' ' + HI_MONTH[d.getMonth()]}</b></span><span class="m"><strong>${full ? j.title.replace(/\s+[–-]\s+[\d,]+ Posts?$/, '') : shortName(j)}</strong><small>${full ? j.qualification || '' : j.needHindi || j.qualification || ''}</small></span><span class="p">${posts ? `<b>${posts.toLocaleString('en-IN')}</b> पद` : ''}</span><span class="w">${when}</span></a>`;
}
// the form that closes first comes first; closed ones go to the end
function bySoon(list) {
  const key = j => { const n = daysLeft(j); return n === null ? 5000 : n < 0 ? 9000 - n : n; };
  return list.map((j, i) => [key(j), i, j]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}

function secBox(title, items, viewAllHref) {
  const rows = items.slice(0,10).map(item => {
    const isNew = item.isNew || false;
    return `<li><a href="${item.href}">${item.label}${isNew ? '<span class="new-tag">NEW</span>':''}</a></li>`;
  }).join('');
  return `<div class="sec-box">
    <div class="sec-hdr"><h2>${title}</h2></div>
    <ul class="sec-list">${rows}</ul>
    <a href="${viewAllHref}" class="view-more">View More &raquo;</a>
  </div>`;
}


function doSearch(q) {
  if (!q) return [];
  const lq = q.toLowerCase();
  return JOBS_DATA.filter(j =>
    j.title.toLowerCase().includes(lq) ||
    j.organization.toLowerCase().includes(lq) ||
    (j.category||'').toLowerCase().includes(lq) ||
    (j.qualification||'').toLowerCase().includes(lq)
  );
}


// ===== COOKIE CONSENT (GDPR/AdSense Compliance) =====
function renderCookieConsent() {
  try { if (localStorage.getItem('cookieConsent') === 'accepted') return; } catch (e) {}
  const el = document.createElement('div');
  el.id = 'cookie-consent';
  el.innerHTML = `<p>This site uses cookies, including for Google AdSense ads and visitor counts. See our <a href="${SITE.root}pages/privacy-policy.html">Privacy Policy</a>.</p><button type="button">Accept</button>`;
  document.body.appendChild(el);
  el.querySelector('button').onclick = () => { el.remove(); try { localStorage.setItem('cookieConsent', 'accepted'); } catch (e) {} };
}

// ============================================================
// SHARED HELPERS (used by the pages and by scripts/build-site.js)
// ============================================================

// Address of the ready-made page for one entry
function itemUrl(type, id) {
  const folder = { job:'jobs', admit:'admit-card', result:'result', answer:'answer-key', guide:'guide' }[type];
  return '/' + folder + '/' + encodeURIComponent(id) + '.html';
}

// Entries use different field names for the same thing. Bring them to one set.
function normalizeJob(j) {
  const real = v => (v && String(v) !== 'undefined') ? v : '';
  j.lastDate = real(j.lastDate) || real(j.applicationLastDate) || real(j.applyLastDate) || real(j.applicationEndDate) || real(j.applyLast) || '';
  j.lastDateDisplay = real(j.lastDateDisplay) || j.lastDate || 'Check official website';
  j.totalPosts = j.totalPosts || j.totalVacancies || (typeof j.vacancies !== 'object' ? j.vacancies : '') || '';
  j.location = j.location || j.jobLocation || '';
  j.fee = j.fee || (typeof j.applicationFee === 'string' ? j.applicationFee : '');
  j.officialWebsite = j.officialWebsite || j.orgWebsite || '';
  j.category = j.category || 'Government Jobs';
  return j;
}

// Keep the NEW tag only for entries from the last 30 days
function isRecent(x) {
  const d = new Date(x.datePosted || x.publishedDate || x.releaseDate || '');
  return !isNaN(d) && (Date.now() - d.getTime()) < 30 * 86400000;
}

(function prepareData() {
  if (typeof JOBS_DATA !== 'undefined') {
    const seen = {};
    for (let i = 0; i < JOBS_DATA.length; i++) {          // same id twice: keep the first (newest)
      if (seen[JOBS_DATA[i].id]) { JOBS_DATA.splice(i--, 1); continue; }
      seen[JOBS_DATA[i].id] = 1;
      normalizeJob(JOBS_DATA[i]).isNew = isRecent(JOBS_DATA[i]);
    }
  }
  [typeof RESULTS_DATA !== 'undefined' ? RESULTS_DATA : [],
   typeof ADMIT_CARDS_DATA !== 'undefined' ? ADMIT_CARDS_DATA : [],
   typeof ANSWER_KEYS_DATA !== 'undefined' ? ANSWER_KEYS_DATA : []
  ].forEach(list => list.forEach(x => { x.isNew = isRecent(x); }));
})();

// "Banking" must also find "Bank Jobs", "Defence" must find "Defence PSU Jobs", and so on
function matchCategory(j, cat) {
  const key = ({ banking:'bank' })[cat.toLowerCase()] || cat.toLowerCase();
  const text = (j.category + ' ' + j.title + ' ' + j.organization).toLowerCase();
  return new RegExp('\\b' + key.replace(/[^a-z0-9 ]/g, '')).test(text);
}
function matchState(j, state) {
  return (j.category + ' ' + j.location + ' ' + (j.addressRegion || '')).toLowerCase().includes(state.toLowerCase());
}

const STATUS_BADGE = {
  open:         ['badge-open',   'Open'],
  closing_soon: ['badge-soon',   'Closing Soon'],
  upcoming:     ['badge-soon',   'Upcoming'],
  unknown:      ['badge-soon',   'Check official website'],
  expired:      ['badge-closed', 'Closed']
};
function statusBadge(st) {
  const b = STATUS_BADGE[st] || STATUS_BADGE.unknown;
  return `<span class="${b[0]}">${b[1]}</span>`;
}

// Clean an article: empty ad boxes out, one H1 per page, working links
function cleanArticle(html, opt) {
  opt = opt || {};
  const exists = opt.exists || (() => true);
  const types = { job:'job', result:'result', answerkey:'answer', answer:'answer', admit:'admit', admitcard:'admit' };
  const lists = { job:'/pages/jobs.html', result:'/pages/results.html', answer:'/pages/results.html#answer', admit:'/pages/results.html#admit' };
  let h = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<div[^>]*>\s*<p[^>]*>\s*Advertisement\s*<\/p>\s*<ins[\s\S]*?<\/ins>\s*<script>[\s\S]*?<\/script>\s*<\/div>/g, '')
    .replace(/<h1\b/g, '<h2').replace(/<\/h1>/g, '</h2>')
    .replace(/href="(?:\.\.\/)+(?:pages\/)?item-detail\.html\?type=([\w-]+)&(?:amp;)?id=([\w-]+)"/g, (m, t, id) => {
      const type = types[t.replace(/-/g, '')] || 'job';
      return 'href="' + (exists(type, id) ? itemUrl(type, id) : lists[type]) + '"';
    })
    .replace(/href="\.\.\/results\.html"/g, 'href="/pages/results.html"')
    .replace(/href="\.\.\/admit-cards\.html"/g, 'href="/pages/results.html#admit"')
    .replace(/href="\.\.\/index\.html"/g, 'href="/"')
    .replace(/(href|src)="\.\.\/assets\//g, '$1="/assets/');
  if (opt.expired) {
    h = h.replace(/(?:Online )?Applications? Started(?=\s*<\/(?:span|strong)>)/g, 'Applications Closed').replace(/Applications? Open(?: Soon)?(?: \(Extended\))?(?=\s*<)/g, 'Applications Closed')
         .replace(/>\s*(?:Apply Now|Apply Online)\s*(?:→|&rarr;)?\s*<\/a>/g, '>Official Website →</a>');
  }
  // Balance <div> tags so an article can never break the page around it
  let depth = 0;
  h = h.replace(/<(\/?)div\b[^>]*>/g, (m, close) => {
    if (!close) { depth++; return m; }
    if (depth === 0) return '';
    depth--; return m;
  });
  return h + '</div>'.repeat(depth);
}
