const SITE = {
  name: 'SarthakYojana',
  fullName: 'SarthakYojana.in',
  tagline: 'Ab Har Sarkari Yojana Hogi Aasan',
  url: 'https://sarthakyojana.in',
  waLink: 'https://whatsapp.com/channel/0029Vb8H18cCHDydoevviH1f',
  tgLink: 'https://t.me/sarthakyojana',
  fbLink: 'https://www.facebook.com/1044489558750323',
  root: '/'
};
// the three channels, the icons come from style.css
const followLinks = () => [[SITE.waLink, 'WhatsApp'], [SITE.tgLink, 'Telegram'], [SITE.fbLink, 'Facebook']].map(l => `<a class="so" href="${l[0]}" rel="nofollow noopener" target="_blank">${l[1]}</a>`).join('');

function renderHeader(activeNav) {
  const R = SITE.root;
  const links = [
    ['Latest Job', 'Jobs', 'pages/jobs.html'],
    ['Admit Card', 'Admit Card', 'pages/results.html#admit'],
    ['Result', 'Results', 'pages/results.html'],
    ['Answer Key', 'Answer Key', 'pages/results.html#answer'],
    ['Form Help', 'Form Help', 'pages/form-help.html'],
    ['Job Guides', 'Job Guides', 'pages/job-guides.html', 1],
    ['Study with AI', 'Study with AI', 'pages/ai-taiyari.html'],
    ['Govt Apps', 'Govt Apps', 'pages/sarkari-app.html', 1],
    ['Schemes', 'Schemes', 'pages/schemes.html'],
    ['Job Finder', 'Job Finder', 'pages/job-finder.html', 1],
    ['Search', 'Search', 'pages/search.html', 1]
  ];
  document.getElementById('site-header').innerHTML = `<div class="bar">
    <a class="brand" href="${R}">SarthakYojana</a>
    <button class="menu" type="button" aria-label="Menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded',document.getElementById('site-nav').classList.toggle('on'))"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M3 7h20M3 13h20M3 19h20"></path></svg></button>
    <nav id="site-nav" aria-label="Main menu">${links.map(l =>
      `<a href="${R}${l[2]}"${l[0] === activeNav ? ' class="active"' : l[3] ? ' class="more"' : ''}>${l[1]}</a>`).join('')}<a class="acc" href="/#account">Sign up / Sign in</a><div class="nav-so"><span>Free job alerts</span>${followLinks()}</div></nav>
  </div>`;
}

function renderTicker() {}          // the moving line is not part of this design

function renderFooter() {
  const R = SITE.root, a = (u, t) => `<a href="${R}${u}">${t}</a><br>`;
  document.getElementById('site-footer').innerHTML = `<div class="in"><div class="fcols">
    <div><strong>${SITE.fullName}</strong><p>This is not a government website. Before you apply, check every detail on the official website.</p><p>Independent information website, not affiliated with any government body.</p><p class="follow">${followLinks()}</p></div>
    <div><strong>Jobs</strong>${a('pages/jobs.html', 'All jobs')}${a('pages/new-jobs.html', 'New jobs today')}${a('pages/jobs.html#cat=Railway', 'Railway')}${a('pages/jobs.html#cat=Banking', 'Banking')}${a('pages/jobs.html#cat=Defence', 'Defence')}${a('pages/jobs.html#cat=PSU', 'PSU')}${a('pages/job-finder.html', 'Job Finder')}</div>
    <div><strong>Exams and help</strong>${a('pages/results.html', 'Results')}${a('pages/results.html#admit', 'Admit cards')}${a('pages/results.html#answer', 'Answer keys')}${a('pages/form-help.html', 'Form Help')}${a('pages/job-guides.html', 'Job Guides')}${a('pages/ai-taiyari.html', 'Study with AI')}${a('pages/sarkari-app.html', 'Government apps')}</div>
    <div><strong>Website</strong>${a('pages/about-us.html', 'About Us')}${a('pages/contact.html', 'Contact Us')}${a('pages/privacy-policy.html', 'Privacy Policy')}${a('pages/disclaimer.html', 'Disclaimer')}${a('pages/terms-conditions.html', 'Terms &amp; Conditions')}${a('pages/sitemap.html', 'Sitemap')}</div>
  </div><p class="copy">As an Amazon Associate I earn from qualifying purchases.</p><p class="copy">&copy; ${new Date().getFullYear()} ${SITE.fullName}</p></div>`;
}

// ---- rows used on the home, jobs, finder, search and results pages
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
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
const PICS = {"railway":"<rect width=\"320\" height=\"130\" fill=\"#bfe6e1\"></rect><path d=\"M0 104h320v26H0z\" fill=\"#f2b84b\"></path><path d=\"M70 40h130c26 0 44 22 52 56H70z\" fill=\"#d6452b\"></path><path d=\"M206 50h12c10 4 16 12 20 24h-32z\" fill=\"#fff\"></path><path d=\"M84 52h28v22H84zM124 52h28v22h-28zM164 52h28v22h-28z\" fill=\"#ffe9a8\"></path><circle cx=\"100\" cy=\"100\" r=\"9\" fill=\"#26323a\"></circle><circle cx=\"220\" cy=\"100\" r=\"9\" fill=\"#26323a\"></circle>","bank":"<rect width=\"320\" height=\"130\" fill=\"#ffe2a3\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#c98a2b\"></path><path d=\"M100 48 160 16l60 32z\" fill=\"#1f5fa8\"></path><path d=\"M108 48h104v60H108z\" fill=\"#dcecff\"></path><path d=\"M116 54h12v50h-12zM140 54h12v50h-12zM168 54h12v50h-12zM192 54h12v50h-12z\" fill=\"#1f5fa8\"></path><path d=\"M98 102h124v8H98z\" fill=\"#163f73\"></path>","police":"<rect width=\"320\" height=\"130\" fill=\"#d5dcf5\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#7d8bc4\"></path><path d=\"M160 14l44 14v34c0 28-20 44-44 54-24-10-44-26-44-54V28z\" fill=\"#26356f\"></path><path d=\"M160 26l33 10v27c0 21-15 33-33 41z\" fill=\"#3c4f9c\"></path><path d=\"M160 42l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z\" fill=\"#ffcf5c\"></path>","navy":"<rect width=\"320\" height=\"130\" fill=\"#cfeaf7\"></rect><path d=\"M70 74h180l-22 30H98z\" fill=\"#44566b\"></path><path d=\"M124 50h66v24h-66z\" fill=\"#8ea2b5\"></path><path d=\"M146 28h22v22h-22z\" fill=\"#d6452b\"></path><path d=\"M134 56h10v8h-10zM152 56h10v8h-10zM170 56h10v8h-10z\" fill=\"#fff\"></path><path d=\"M0 98q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v32H0z\" fill=\"#1f7fa8\"></path>","factory":"<rect width=\"320\" height=\"130\" fill=\"#e6dcf2\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#9b83b8\"></path><path d=\"M84 108V62l34 18V62l34 18V62l34 18v28z\" fill=\"#6b4a94\"></path><path d=\"M194 108V24h22v84z\" fill=\"#d6452b\"></path><path d=\"M224 108V40h18v68z\" fill=\"#8f2513\"></path><path d=\"M98 88h14v10H98zM132 88h14v10h-14zM164 88h14v10h-14z\" fill=\"#ffe9a8\"></path><circle cx=\"214\" cy=\"16\" r=\"9\" fill=\"#fff\"></circle><circle cx=\"230\" cy=\"12\" r=\"12\" fill=\"#fff\"></circle>","medical":"<rect width=\"320\" height=\"130\" fill=\"#d9f0dc\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#7fb98a\"></path><path d=\"M84 46h112v54H84z\" fill=\"#fff\"></path><path d=\"M196 60h26l18 20v20h-44z\" fill=\"#fff\"></path><path d=\"M202 66h17l12 14h-29z\" fill=\"#8fc6e0\"></path><path d=\"M84 86h156v8H84z\" fill=\"#d6452b\"></path><path d=\"M132 52h12v10h10v12h-10v10h-12V74h-10V62h10z\" fill=\"#d6452b\"></path><circle cx=\"116\" cy=\"102\" r=\"10\" fill=\"#26323a\"></circle><circle cx=\"208\" cy=\"102\" r=\"10\" fill=\"#26323a\"></circle><path d=\"M150 38h16v8h-16z\" fill=\"#1f5fa8\"></path>","science":"<rect width=\"320\" height=\"130\" fill=\"#cfe9f5\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#6ba7c2\"></path><path d=\"M144 18h32v8h-6v28l32 46c4 6 0 12-7 12h-70c-7 0-11-6-7-12l32-46V26h-6z\" fill=\"#fff\"></path><path d=\"M134 78h52l16 22c4 6 0 12-7 12h-70c-7 0-11-6-7-12z\" fill=\"#1f7fa8\"></path><circle cx=\"150\" cy=\"94\" r=\"5\" fill=\"#cfe9f5\"></circle><circle cx=\"170\" cy=\"100\" r=\"4\" fill=\"#cfe9f5\"></circle><circle cx=\"166\" cy=\"86\" r=\"3\" fill=\"#cfe9f5\"></circle>","law":"<rect width=\"320\" height=\"130\" fill=\"#f6dcd2\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#b8735a\"></path><path d=\"M156 24h8v78h-8zM132 100h56v10h-56z\" fill=\"#5c2d1c\"></path><path d=\"M104 32h112v6H104z\" fill=\"#5c2d1c\"></path><path d=\"M104 38 86 74h36zM216 38l-18 36h36z\" fill=\"none\" stroke=\"#5c2d1c\" stroke-width=\"3\"></path><path d=\"M82 74h44c-2 14-10 18-22 18s-20-4-22-18zM194 74h44c-2 14-10 18-22 18s-20-4-22-18z\" fill=\"#f2b84b\"></path><circle cx=\"160\" cy=\"22\" r=\"7\" fill=\"#f2b84b\"></circle>","farm":"<rect width=\"320\" height=\"130\" fill=\"#dff0c8\"></rect><circle cx=\"236\" cy=\"38\" r=\"18\" fill=\"#ffcf5c\"></circle><path d=\"M0 92q80-16 160 0t160 0v38H0z\" fill=\"#7da843\"></path><path d=\"M0 110q80-12 160 0t160 0v20H0z\" fill=\"#5b7f2b\"></path><path d=\"M157 44h6v58h-6z\" fill=\"#3f6b1f\"></path><path d=\"M160 74c-26 0-36-14-36-30 24 0 36 12 36 30zM160 60c0-20 10-32 36-34 0 22-12 34-36 34z\" fill=\"#3f8a3a\"></path>","office":"<rect width=\"320\" height=\"130\" fill=\"#fde6b8\"></rect><path d=\"M0 108h320v22H0z\" fill=\"#c98a2b\"></path><path d=\"M118 20h84v94h-84z\" fill=\"#17685f\"></path><path d=\"M126 30h68v78h-68z\" fill=\"#fff\"></path><path d=\"M142 14h36v16h-36z\" fill=\"#26323a\"></path><path d=\"M136 46h8v8h-8zM136 64h8v8h-8zM136 82h8v8h-8z\" fill=\"#d6452b\"></path><path d=\"M150 47h34v5h-34zM150 65h34v5h-34zM150 83h24v5h-24z\" fill=\"#9fb4b0\"></path>"};
// our own drawing for a kind of job; the first match wins
function jobPic(j) {
  const t = (j.title + ' ' + j.organization + ' ' + (j.category || '')).toLowerCase();
  const k = [['medical', /medical|nurs|hospital|health|aiims/], ['railway', /railway|rrb|rrc|metro/], ['bank', /bank|nabard|ippb|insurance|\blic\b|finance/], ['navy', /navy|coast guard|dock|ship|army|air force|defence/], ['police', /police|crpf|bsf|cisf|itbp|constable/], ['law', /legal|law|court|judge/], ['farm', /agricult|krishi|farm|horticult/], ['science', /atomic|research centre|scientific|isro|drdo|science/], ['factory', /limited|ltd|apprentice|psu|corporation|electronics/]].find(x => x[1].test(t));
  return k ? k[0] : 'office';
}
const picSvg = (k, box) => `<svg viewBox="${box || '0 0 320 130'}" aria-hidden="true">${PICS[k]}</svg>`;
const postsOf = j => { const n = Number(String(j.totalPosts || '').replace(/,/g, '')); return n ? n.toLocaleString('en-IN') : ''; };
const dateOf = j => { const d = lastDateOf(j); return d ? 'Till ' + d.getDate() + ' ' + MONTHS[d.getMonth()] : 'See date'; };
function jobRow(j, full) {
  const left = daysLeft(j), off = left !== null && left < 0;
  return `<a class="row1${off ? ' off' : ''}" href="${itemUrl('job', j.id)}"><span class="d">${picSvg(jobPic(j), '70 0 180 130')}</span><span class="m"><strong>${full ? j.title.replace(/\s+[–-]\s+[\d,]+ Posts?$/, '') : shortName(j)}</strong><small>${full ? j.qualification || '' : j.needShort || j.qualification || ''}</small></span><span class="p">${postsOf(j) ? `<b>${postsOf(j)}</b> posts` : ''}</span><span class="w"><b>${off ? 'Closed' : dateOf(j)}</b>${left === null || off ? '' : left === 0 ? 'Last day today' : left + (left === 1 ? ' day left' : ' days left')}</span></a>`;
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
