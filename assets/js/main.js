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
    {label:'Home', href: R},
    {label:'Latest Job', href: R+'pages/jobs.html'},
    {label:'Admit Card', href: R+'pages/results.html#admit'},
    {label:'Result', href: R+'pages/results.html'},
    {label:'Answer Key', href: R+'pages/results.html#answer'},
    {label:'Schemes', href: R+'pages/schemes.html'},
    {label:'Form Help', href: R+'pages/form-help.html'},
    {label:'AI Taiyari', href: R+'pages/ai-taiyari.html'},
    {label:'Sarkari App', href: R+'pages/sarkari-app.html'},
    {label:'Job Finder', href: R+'pages/job-finder.html'},
  ];
  document.getElementById('site-header').innerHTML = `
    <div class="hdr-inner">
      <div class="hdr-title"><a href="${R}" style="color:#fff;text-decoration:none;">${SITE.fullName}</a></div>
      <p class="hdr-sub">${SITE.tagline}</p>
    </div>
    <nav id="site-nav"><div class="nav-inner">${links.map(l=>
    `<a href="${l.href}" class="${l.label===activeNav?'active':''}">${l.label}</a>`
  ).join('')}</div></nav>
    <div class="tagline-bar"><b>${SITE.name}</b> — Independent information website for Sarkari Naukri, Results, Admit Cards &amp; Schemes. Not a government website.</div>`;
}

function renderTicker() {
  const jobs = typeof JOBS_DATA !== "undefined" ? JOBS_DATA : [];
const results = typeof RESULTS_DATA !== "undefined" ? RESULTS_DATA : [];

const items =
    jobs.slice(0,8).map(j=>j.title+" | ").join("") +
    results.slice(0,4).map(r=>r.title+" | ").join("");
  const el = document.getElementById('ticker-wrap');
  if (!el) return;
  el.innerHTML = `<div class="ticker-inner">
    <span class="ticker-label">NEW</span>
    <div class="ticker-scroll"><span>${items}</span></div>
  </div>`;
}

function renderFooter() {
  const R = SITE.root;
  document.getElementById('site-footer').innerHTML = `
  <div class="footer-main">
    <div class="footer-col">
      <h3>${SITE.fullName}</h3>
      <p style="font-size:11.5px;color:#777;line-height:1.6;">Independent information website. We are not affiliated with any government body. Always check details on the official website before applying.</p>
    </div>
    <div class="footer-col">
      <h3>Govt Jobs</h3>
      <ul>
        <li><a href="${R}pages/jobs.html">Latest Jobs</a></li>
        <li><a href="${R}pages/jobs.html?cat=Defence">Defence Jobs</a></li>
        <li><a href="${R}pages/jobs.html?cat=Railway">Railway Jobs</a></li>
        <li><a href="${R}pages/jobs.html?cat=Banking">Banking Jobs</a></li>
        <li><a href="${R}pages/jobs.html?cat=PSU">PSU Jobs</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h3>Results</h3>
      <ul>
        <li><a href="${R}pages/results.html">Latest Results</a></li>
        <li><a href="${R}pages/results.html#admit">Admit Cards</a></li>
        <li><a href="${R}pages/results.html#answer">Answer Keys</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h3>Quick Links</h3>
      <ul>
        <li><a href="${R}pages/form-help.html">Form Help</a></li>
        <li><a href="${R}pages/ai-taiyari.html">AI se Taiyari</a></li>
        <li><a href="${R}pages/sarkari-app.html">Sarkari App Guide</a></li>
        <li><a href="${R}pages/job-finder.html">Job Finder</a></li>
        <li><a href="${R}pages/search.html">Search Jobs</a></li>
        <li><a href="${R}pages/about-us.html">About Us</a></li>
        <li><a href="${R}pages/contact.html">Contact Us</a></li>
        <li><a href="${R}pages/privacy-policy.html">Privacy Policy</a></li>
        <li><a href="${R}pages/disclaimer.html">Disclaimer</a></li>
        <li><a href="${R}pages/terms-conditions.html">Terms &amp; Conditions</a></li>
        <li><a href="${R}pages/sitemap.html">Sitemap</a></li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">
    <a href="${R}">Home</a>
    <a href="${R}pages/about-us.html">About Us</a>
    <a href="${R}pages/sitemap.html">Sitemap</a>
    <a href="${R}pages/contact.html">Contact Us</a>
    <a href="${R}pages/disclaimer.html">Disclaimer</a>
    <a href="${R}pages/privacy-policy.html">Privacy Policy</a>
    <a href="${R}pages/terms-conditions.html">Terms &amp; Conditions</a>
    <br style="margin-bottom:6px;">
    &copy; 2026 ${SITE.fullName} — All Rights Reserved | Sarkari Naukri | Sarkari Result | Sarkari Yojana
  </div>`;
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
  if (localStorage.getItem('cookieConsent') === 'accepted') return;
  
  const banner = document.createElement('div');
  banner.id = 'cookie-consent';
  banner.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#1a1a1a;color:#ccc;padding:12px 16px;z-index:9999;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;font-family:Arial,sans-serif;';
  banner.innerHTML = `
    <div style="flex:1;min-width:200px;line-height:1.5;">
      <strong style="color:#fff;">We use cookies</strong> — SarthakYojana.in uses cookies and Google AdSense to serve relevant ads and improve your experience. 
      By continuing, you agree to our <a href="${SITE.root}pages/privacy-policy.html" style="color:#f9a825;">Privacy Policy</a>.
    </div>
    <div style="display:flex;gap:8px;flex-shrink:0;">
      <button onclick="document.getElementById('cookie-consent').style.display='none';localStorage.setItem('cookieConsent','accepted');" 
        style="background:#c0392b;color:#fff;border:none;padding:8px 18px;border-radius:3px;cursor:pointer;font-size:12px;font-weight:700;">
        Accept
      </button>
      <a href="${SITE.root}pages/privacy-policy.html" 
        style="background:transparent;color:#aaa;border:1px solid #555;padding:8px 14px;border-radius:3px;cursor:pointer;font-size:12px;text-decoration:none;display:inline-block;">
        Learn More
      </a>
    </div>`;
  document.body.appendChild(banner);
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
