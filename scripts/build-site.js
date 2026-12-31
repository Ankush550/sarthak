// ============================================================
// SarthakYojana.in - site builder.   Run: node scripts/build-site.js
//
// Reads assets/js/*-data.js and *-content.js and writes:
//   jobs/ result/ admit-card/ answer-key/ guide/  one ready HTML page per entry
//   the lists, header and footer inside index.html and pages/*.html
//   sitemap.xml, sitemaps/*.xml, feed.xml
// You never edit those output files by hand. GitHub runs this after every
// change to the data files and once a day (.github/workflows/build-site.yml).
// ============================================================
process.env.TZ = 'Asia/Kolkata';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DOMAIN = 'https://sarthakyojana.in';
const MIN_WORDS = 300;            // shorter articles stay readable but are not sent to Google
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) fs.writeFileSync(p, s); };
const esc = s => String(s == null ? '' : s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = h => String(h || '').replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const words = h => plain(h).split(' ').filter(Boolean).length;

// ---- a very small stand-in for the browser, so page scripts can fill their lists here
function sandbox(urlPath) {
  const els = {};
  const el = () => ({ innerHTML: '', textContent: '', value: '', style: {}, dataset: {}, classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, addEventListener() {}, setAttribute() {}, appendChild() {}, after() {}, focus() {} });
  const document = { readyState: 'complete', title: '', head: el(), body: el(), documentElement: el(), getElementById: id => els[id] || (els[id] = el()), querySelector: () => null, querySelectorAll: () => [], createElement: el, addEventListener() {} };
  const location = { pathname: urlPath, search: '', href: DOMAIN + urlPath, hash: '', replace() {} };
  const ctx = { document, location, URLSearchParams, Date, Math, JSON, console, encodeURIComponent, localStorage: { getItem: () => 'accepted', setItem() {} }, setTimeout() {}, addEventListener() {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  return { ctx, els, run: (code, name) => vm.runInContext(code, ctx, { filename: name }) };
}

// ---- load all data
const D = sandbox('/');
['jobs-data', 'job-content', 'result-data', 'result-content', 'admit-card-data', 'admit-card-content', 'answerkey-data', 'answerkey-content', 'guides-data', 'common', 'main', 'seo-engine']
  .forEach(f => D.run(read(`assets/js/${f}.js`), f + '.js'));
const G = D.run(`({ job: JOBS_DATA, result: RESULTS_DATA, admit: ADMIT_CARDS_DATA, answer: ANSWER_KEYS_DATA, guides: GUIDES_DATA, sections: GUIDE_SECTIONS,
  content: { job: JOB_CONTENT, result: RESULT_CONTENT, admit: ADMIT_CARD_CONTENT, answer: ANSWER_KEY_CONTENT },
  itemUrl, shortName, lastDateOf, daysLeft, months: MONTHS, cleanArticle, resolveJobStatus, statusBadge, renderHeader, renderFooter, followLinks, jobSchema: _buildJobPostingSchema, states: _STATES })`);
const has = Object.fromEntries(['job', 'result', 'admit', 'answer'].map(t => [t, new Set(G[t].map(x => x.id))]));
const exists = (t, id) => !!has[t] && has[t].has(id);

const KIND = {
  job:         { nav: 'Latest Job', list: '/pages/jobs.html',            listName: 'Govt Jobs',    dir: 'jobs' },
  result:      { nav: 'Result',     list: '/pages/results.html',         listName: 'Results',      dir: 'result' },
  admit:       { nav: 'Admit Card', list: '/pages/results.html#admit',   listName: 'Admit Cards',  dir: 'admit-card' },
  answer:      { nav: 'Answer Key', list: '/pages/results.html#answer',  listName: 'Answer Keys',  dir: 'answer-key' }
};
const chrome = nav => { G.renderHeader(nav); G.renderFooter(); return { header: D.els['site-header'].innerHTML, footer: D.els['site-footer'].innerHTML }; };
const isoDate = x => { const d = String(x.datePosted || x.publishedDate || x.releaseDate || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : ''; };
const link = (href, text) => `<a href="${esc(href)}" target="_blank" rel="nofollow noopener">${text}</a>`;
const show = v => typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '';

function rowsFor(t, x) {
  const site = x.officialWebsite || x.officialLink || x.orgWebsite;
  const R = [];
  const add = (k, v) => { v = show(v); if (v && !/^(undefined|null)$/.test(v)) R.push([k, v]); };
  if (t === 'job') {
    add('Organisation', esc(x.organization)); add('Post', esc(x.postName || x.title));
    add('Total posts', esc(/^\d+$/.test(show(x.totalPosts)) ? Number(x.totalPosts).toLocaleString('en-IN') : show(x.totalPosts)));
    add('Qualification', esc(show(x.qualification))); add('Age', esc(show(x.ageLimit)));
    add('Pay', x.salary ? esc(show(x.salary)) : x.salaryMin ? `₹${Number(x.salaryMin).toLocaleString('en-IN')}${x.salaryMax && x.salaryMax !== x.salaryMin ? ' – ₹' + Number(x.salaryMax).toLocaleString('en-IN') : ''} / month` : '');
    add('Location', esc(show(x.location))); add('Fee', esc(show(x.fee)));
    add('Last date', esc(x.lastDateDisplay)); add('Exam date', esc(show(x.examDate)));
  } else {
    add('Organisation', esc(x.organization)); add('Post / Exam', esc(show(x.postName || x.examName)));
    add('Total posts', esc(/^\d+$/.test(show(x.totalPosts)) ? Number(x.totalPosts).toLocaleString('en-IN') : show(x.totalPosts))); add('Released on', esc(show(x.releaseDateDisplay || x.admitCardDate || x.declaredDate)));
    add('Exam date', esc(show(x.examDate))); add('Last date for objections', esc(show(x.objectionDeadline)));
  }
  if (/^https?:/.test(site || '')) R.push(['Official website', link(site, esc(site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')))]);
  return R;
}

function related(t, x) {
  const all = G[t].filter(y => y.id !== x.id);
  const live = y => t === 'job' && G.resolveJobStatus(y) !== 'expired' ? 0 : 1;
  const same = y => (y.category === x.category ? 0 : 1);
  return all.map((y, i) => [live(y), same(y), i, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).slice(0, 8).map(a => a[3]);
}

// the big date on a job page
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const calendar = (x, status) => { const d = G.lastDateOf(x); return d ? `<div class="cal${status === 'expired' ? ' off' : ''}"><b>${MONTH_FULL[d.getMonth()]} ${d.getFullYear()}</b><i>${d.getDate()}</i><span>${status === 'expired' ? 'Applications are closed' : 'Last date to apply'}</span></div>` : ''; };
const sideLine = y => { const d = G.lastDateOf(y), n = Number(String(y.totalPosts || '').replace(/,/g, '')); return [n ? n.toLocaleString('en-IN') + ' posts' : '', d ? (G.daysLeft(y) < 0 ? 'closed' : `till ${d.getDate()} ${MONTH_FULL[d.getMonth()]}`) : ''].filter(Boolean).join(', '); };

// share this page + follow the channels
function shareBox(t, x, url) {
  const u = encodeURIComponent(DOMAIN + url), live = t === 'job' && G.resolveJobStatus(x) !== 'expired' && x.lastDateDisplay;
  const text = encodeURIComponent(x.title + (live ? `\nLast date: ${x.lastDateDisplay}` : ''));
  const a = (href, name) => `<a class="so" href="${href}" rel="nofollow noopener" target="_blank" aria-label="Share on ${name}">${name}</a>`;
  return `<div class="share"><div><strong>${t === 'job' ? 'Share this job with a friend' : 'Share this page with a friend'}</strong><p class="follow">${a(`https://wa.me/?text=${text}%0A${u}`, 'WhatsApp')}${a(`https://t.me/share/url?url=${u}&amp;text=${text}`, 'Telegram')}${a(`https://www.facebook.com/sharer/sharer.php?u=${u}`, 'Facebook')}</p></div>
<div><strong>Get new jobs free on your phone</strong><p class="follow">${G.followLinks()}</p></div></div>`;
}

// Box with Amazon affiliate links (data/affiliate-books.json). No tag, no box; closed jobs get none.
const BOOKS = JSON.parse(read('data/affiliate-books.json')), BOOK_TAG = process.env.AFFILIATE_TAG || BOOKS.tag;
function booksBox(t, x, status) {
  if (t !== 'job' || !BOOK_TAG || status === 'expired') return '';
  const exam = BOOKS.jobs[x.id], run = BOOKS.runningJobs.includes(x.id);
  const base = exam || (BOOKS.interviewJobs.includes(x.id) ? BOOKS.interview : BOOKS.general), list = run ? [...base.slice(0, 2), BOOKS.running] : base.slice(0, 3);
  const url = b => `https://www.amazon.in/s?k=${encodeURIComponent(b.search)}&tag=${encodeURIComponent(BOOK_TAG)}`;
  return `<div class="books"><h2>${exam ? (run ? 'Useful for this exam' : 'Books for this exam') : 'Useful for job seekers'}</h2><p class="books-ad">Affiliate links</p>${list.map(b => `<a href="${esc(url(b))}" target="_blank" rel="sponsored nofollow noopener">${esc(b.text)}<small>See on Amazon</small></a>`).join('')}<p class="books-ad">${exam ? 'You do not need to buy anything to apply. Check the syllabus in the official notification before you buy a book.' : 'You do not need to buy anything to apply for this job.'}</p></div>\n`;
}

const pages = [];                 // for sitemap and feed
function detailPage(t, x) {
  const K = KIND[t], url = G.itemUrl(t, x.id), status = t === 'job' ? G.resolveJobStatus(x) : '';
  const raw = G.content[t][x.id] || `<h2>About ${esc(x.title)}</h2><p>${esc(x.description || x.shortDescription || '')}</p>`;
  let article = G.cleanArticle(raw, { expired: status === 'expired', exists });
  // the author line: Ankush Jain on jobs, Nitesh Jain on admit cards, results and answer keys (Ankush asked for it on 28 December 2026)
  const author = t === 'job' ? 'Ankush Jain' : 'Nitesh Jain', line = `<strong>Content by ${author}</strong>`;
  article = article.replace(/<strong>By (Ankush Jain|Nitesh Jain|SarthakYojana Editorial Team)<\/strong>/, line);
  if (!article.includes(line)) article = `<p class="guide-meta">${line}</p>\n${article}`;
  // AdSense review (Ankush, 31 December 2026): a page with the "Please note: we could not open..." paragraph stays out of Google until its facts are checked
  // with the official notice. Take the paragraph out after the check, and the page opens for Google by itself.
  const unchecked = /<strong>Please note:<\/strong>\s*we could not open/i.test(raw);
  const index = words(article) >= MIN_WORDS && !x.noindex && !unchecked; // "noindex": true keeps a list whose facts were not read in the official notice out of Google
  let desc = plain(x.seoDescription || x.description || x.shortDescription || x.title);
  if (desc.length > 158) desc = desc.slice(0, 155).replace(/\s+\S*$/, '') + '...';
  const org = x.organization || x.provider || '';
  const title = `${x.title} | SarthakYojana.in`;
  const img = x.image && fs.existsSync(path.join(ROOT, 'assets/images', x.image)) ? '/assets/images/' + encodeURIComponent(x.image) : '';
  const date = isoDate(x), C = chrome(K.nav);
  const schema = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [K.listName, K.list.split('#')[0]], [x.title, url]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: DOMAIN + u })) }];
  schema.push(Object.assign({ '@context': 'https://schema.org', '@type': 'Article', headline: x.title.slice(0, 110), description: desc, mainEntityOfPage: DOMAIN + url, author: { '@type': 'Person', name: author }, publisher: { '@type': 'Organization', name: 'SarthakYojana.in', logo: { '@type': 'ImageObject', url: DOMAIN + '/assets/images/logo.png' } } }, img ? { image: DOMAIN + img } : {}, date ? { datePublished: date } : {}));
  if ((status === 'open' || status === 'closing_soon') && date && /^\d{4}-/.test(x.lastDate)) {
    // Google wants the full description of the job here, not one sentence: use the facts that the page itself shows
    const facts = [['Posts', show(x.totalPosts)], ['Qualification', show(x.qualification)], ['Age', show(x.ageLimit)], ['Fee', show(x.fee)], ['Location', show(x.location)], ['Last date', show(x.lastDateDisplay)], ['Advertisement', show(x.advertisementNo)]].filter(f => f[1]);
    const posting = G.jobSchema(Object.assign({}, x, { datePosted: date }));
    // Search Console, 31 December 2026: every workplace needs its state. A page without a known place, or one that is closed for Google (noindex), gets no job data. Never invent a place.
    const placed = [].concat(posting.jobLocation).every(p => p.address.addressLocality && G.states.includes(p.address.addressRegion));
    if (index && !placed) console.log('NO JOB DATA FOR GOOGLE, city or state missing in jobs-data.js:', x.id);
    if (index && placed) schema.push(Object.assign(posting, { description: `<p>${esc(plain(x.description || x.title))}</p><ul>${facts.map(f => `<li>${f[0]}: ${esc(f[1])}</li>`).join('')}</ul>` }));
  }
  const main = x.applyLink || x.resultLink || x.admitCardLink || x.answerKeyLink || x.officialLink || x.officialWebsite;
  const mainText = t === 'job' ? (status === 'expired' ? 'Official website' : 'Apply on the official site') : { result: 'See the result on the official site', admit: 'Get the admit card on the official site', answer: 'Get the answer key on the official site' }[t];
  const pdf = [x.officialNotification, x.notificationPdf, x.resultPdf].find(u => /^https?:/.test(u || '') && u !== main);
  if (index) pages.push({ t, url, title: x.title, desc, date });
  write(url.slice(1), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
<link rel="canonical" href="${DOMAIN}${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="SarthakYojana.in">
<meta property="og:title" content="${esc(x.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${DOMAIN}${url}">
<meta property="og:image" content="${DOMAIN}${img || '/assets/images/logo.png'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="google-adsense-account" content="ca-pub-8602963796651751">
<link rel="stylesheet" href="/assets/style.css">
<link rel="preload" href="/assets/fonts/hind-latin-700.woff2" as="font" type="font/woff2" crossorigin>
${schema.map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n')}
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8602963796651751" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-HG8H9C38KD"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-HG8H9C38KD');</script>
</head>
<body>
<div id="site-header">${C.header}</div>
<div class="breadcrumb"><div class="breadcrumb-inner"><a href="/">Home</a> / <a href="${K.list}">${K.listName}</a></div></div>
<section class="hero det"><div class="in">
<div class="txt">
<h1>${esc(x.title)}</h1>
<p>${esc(x.description || x.shortDescription || '')}</p>
<div class="btns">${/^https?:/.test(main || '') ? `<a href="${esc(main)}" class="btn-y" target="_blank" rel="nofollow noopener">${mainText}</a>` : ''}${pdf ? `<a href="${esc(pdf)}" class="btn-o" target="_blank" rel="nofollow noopener">Notification PDF</a>` : ''}</div>
</div>
${t === 'job' ? calendar(x, status) : ''}
</div></section>
<div class="in cols" style="padding-bottom:56px">
<main>
${status === 'expired' ? `<div class="closed-note"><strong>Applications closed.</strong> The last date was ${esc(x.lastDateDisplay)}. This page is kept for reference. <a href="/pages/jobs.html">See other jobs</a></div>\n` : ''}<h2>At a glance</h2>
<table class="jd-meta"><tbody>
${rowsFor(t, x).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('\n')}${status ? `\n<tr><td>Status</td><td>${G.statusBadge(status)}</td></tr>` : ''}
</tbody></table>
${shareBox(t, x, url)}
${img && (t === 'job' || t === 'admit') ? `<div class="job-banner"><img src="${img}" width="1200" height="675" loading="lazy" alt="${esc(x.title)}"></div>\n` : ''}<article class="content-article">
${article}
</article>
<p class="source-note">SarthakYojana.in is an independent information website, not ${esc(org) || 'the recruiting body'}. Check dates, fees and eligibility on the official website before you act. Found a mistake? <a href="/pages/contact.html">Tell us</a>.</p>
${booksBox(t, x, status)}</main>
<aside>
<div class="tip"><h2>${t === 'job' ? 'Help with this form' : 'Useful guides'}</h2>${helpFor(t, x).map(g => `<a href="${G.itemUrl('guide', g.id)}">${esc(g.title)}</a>`).join('')}</div>
<div class="list"><h2>${{ job: 'More jobs', result: 'More results', admit: 'More admit cards', answer: 'More answer keys' }[t]}</h2>${related(t, x).map(y => `<a href="${G.itemUrl(t, y.id)}">${t === 'job' ? `<strong>${esc(G.shortName(y))}</strong><small>${sideLine(y)}</small>` : esc(y.title)}</a>`).join('')}<a class="all" href="${K.list}">See all</a></div>
<div class="list"><h2>New jobs on your phone</h2><p class="follow" style="padding:6px 0 10px">${G.followLinks()}</p></div>
</aside>
</div>
<div id="site-footer">${C.footer}</div>
<script src="/assets/js/main.js"></script>
<script src="/assets/js/alerts.js"></script>
<script src="/assets/js/lang.js"></script>
<script>renderCookieConsent();</script>
</body>
</html>
`);
  return index;
}

// ---- guides (Form Help, AI se Taiyari, Sarkari App Guide)
const ADHEAD = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8602963796651751" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-HG8H9C38KD"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-HG8H9C38KD');</script>`;
const COPYJS = `<script>document.querySelectorAll('.guide-copy button').forEach(function(b){b.onclick=function(){var t=b.parentNode.firstChild.textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Copied';},function(){b.textContent='Select and copy';});};});</script>`;
const shell = (o) => `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)} | SarthakYojana.in</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="robots" content="${o.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<link rel="canonical" href="${DOMAIN}${o.url}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${DOMAIN}${o.url}">
<meta property="og:image" content="${DOMAIN}/assets/images/logo.png">
<meta name="google-adsense-account" content="ca-pub-8602963796651751">
<link rel="stylesheet" href="/assets/style.css">
<link rel="preload" href="/assets/fonts/hind-latin-700.woff2" as="font" type="font/woff2" crossorigin>
${(o.schema || []).map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n')}
${o.noads ? ADHEAD.replace(/^.*\n/, '') : ADHEAD}
</head>
<body>
<div id="site-header">${o.C.header}</div>
<div class="breadcrumb"><div class="breadcrumb-inner"><a href="/">Home</a> / ${o.crumb}</div></div>
${o.bar ? `<nav class="topic-bar" aria-label="${o.barName || 'Jobs by qualification'}">${o.bar}</nav>` : ''}<div class="center">
${o.body}
</div>
<div id="site-footer">${o.C.footer}</div>
<script src="/assets/js/main.js"></script>
<script src="/assets/js/alerts.js"></script>
<script src="/assets/js/lang.js"></script>
<script>renderCookieConsent();</script>
${o.copy ? COPYJS : ''}
</body>
</html>
`;
const card = g => `<a class="guide-card" href="${G.itemUrl('guide', g.id)}"><strong>${esc(g.title)}</strong><span>${esc(g.short)}</span></a>`;
const gTable = t => `<table class="detail-table"><thead><tr>${t[0].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${t[1].map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const block = b => typeof b === 'string' ? `<p>${b}</p>` : b.h ? `<h2>${b.h}</h2>` : b.l ? `<ul>${b.l.map(x => `<li>${x}</li>`).join('')}</ul>` : b.o ? `<ol>${b.o.map(x => `<li>${x}</li>`).join('')}</ol>` : b.t ? gTable(b.t) : b.n ? `<div class="guide-tip">${b.n}</div>` : `<div class="guide-copy"><span>${esc(b.c)}</span><button type="button">Copy</button></div>`;
const hiDate = d => new Date(d + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
for (const g of G.guides) {
  const S = G.sections[g.sec], url = G.itemUrl('guide', g.id);
  pages.push({ t: 'guide', url, title: g.title, desc: g.short, date: g.updated || g.date });
  write(url.slice(1), shell({ url, title: g.title, desc: g.short, C: chrome(S.nav), copy: g.body.some(b => b.c),
    crumb: `<a href="/pages/${S.page}">${S.nav}</a>`,
    schema: [{ '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.short, inLanguage: 'en', datePublished: g.date, dateModified: g.updated || g.date, mainEntityOfPage: DOMAIN + url, author: { '@type': 'Person', name: 'Ankush Jain' }, publisher: { '@type': 'Organization', name: 'SarthakYojana.in' } }],
    body: `<div class="page-title-box"><h1>${esc(g.title)}</h1><p>${esc(g.short)}</p></div>
<div class="cols" style="padding-top:0"><main><article class="content-article" style="padding-top:0">
<p class="guide-meta"><strong>Ankush Jain</strong> | Checked on ${hiDate(g.date)}${g.updated ? ` | Extended on ${hiDate(g.updated)}` : ''}</p>
${g.body.map(block).join('\n')}
<h2>Frequently asked questions</h2>
${g.faq.map(f => `<h3>${f[0]}</h3><p>${f[1]}</p>`).join('\n')}
${g.src.length ? `<h2>Official links</h2><ul>${g.src.map(s => `<li>${link(s[1], esc(s[0]))}</li>`).join('')}</ul>` : ''}
</article>
<div class="share"><div><strong>Get new jobs free on your phone</strong><p class="follow">${G.followLinks()}</p></div></div></main>
<aside><div class="tip"><h2>Free tools</h2><a href="/tools/image-resizer.html">Photo resizer</a><a href="/tools/signature-resizer.html">Signature resizer</a><a href="/tools/jpg-to-pdf.html">JPG to PDF</a></div>
<div class="list"><h2>More guides</h2>${[...G.guides.filter(x => x.sec === g.sec && x.id !== g.id), ...G.guides.filter(x => x.sec !== g.sec)].slice(0, 6).map(y => `<a href="${G.itemUrl('guide', y.id)}">${esc(y.title)}</a>`).join('')}</div></aside></div>` }));
}
for (const [k, S] of Object.entries(G.sections)) {
  const url = '/pages/' + S.page;
  write(url.slice(1), shell({ url, title: S.title, desc: S.intro, noads: true, C: chrome(S.nav), crumb: S.nav,
    body: `<div class="page-title-box"><h1>${S.title}</h1><p>${S.intro}</p></div>
<div class="guide-list">${G.guides.filter(g => g.sec === k).map(card).join('')}</div>
<div class="content-section"><h2>Why these guides?</h2><p>${S.why}</p></div>${S.more ? `<article class="content-article" style="padding-top:0">${S.more.map(block).join('\n')}</article>` : ''}
<h2 class="sub">Other topics</h2>
<div class="guide-list">${Object.values(G.sections).filter(x => x !== S).map(x => `<a class="guide-card" href="/pages/${x.page}"><strong>${x.title}</strong><span>${x.intro}</span></a>`).join('')}</div>` }));
}
{ const keep = new Set(G.guides.map(g => g.id + '.html')); for (const f of fs.readdirSync(path.join(ROOT, 'guide'))) if (!keep.has(f)) fs.unlinkSync(path.join(ROOT, 'guide', f)); }
// guides that help on a job or admit card page
const helpFor = (t, x) => (t === 'admit' ? ['admit-card-nahi-khul-raha', 'aadhaar-app-biometric-unlock', 'negative-marking-guess-karein-ya-nahi', 'ai-prompts-sarkari-exam']
  : t === 'job' ? [/police/i.test(x.title + x.organization) && /uttar pradesh/i.test(x.organization) ? 'up-police-otr-kaise-kare' : 'digilocker-marksheet-kaise-nikale', 'photo-signature-size-kb-kaise-kare', 'obc-ncl-ews-certificate-antar', /apprentice/i.test(x.title) ? 'apprentice-aur-naukri-mein-antar' : 'sarkari-naukri-in-hand-salary', 'age-limit-chhoot-kaise-gine', 'form-bharne-ki-galtiyan-payment-failed']
  : ['normalisation-aur-percentile-kya-hai', 'document-verification-checklist', 'farzi-naukri-website-pehchan']).map(id => G.guides.find(g => g.id === id)).filter(Boolean);

const report = {};
for (const t of Object.keys(KIND)) {
  const keep = new Set(G[t].map(x => x.id + '.html')), dir = path.join(ROOT, KIND[t].dir);
  report[t] = [G[t].length, G[t].filter(x => detailPage(t, x)).length];
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.html') && !keep.has(f)) fs.unlinkSync(path.join(dir, f));
}
// old addresses of pages taken off the site: visitors go to the list, Google drops them
const MOVED = { result: ['rpsc-aso-marks-2026', 'rpsc-aso-main-merit-list-2026', 'rssb-4th-grade-revised-result-2026', 'tnpsc-group-2-mains-result-2026', 'upsssc-aso-mains-result-2026'], answer: ['mpsc-group-b-prelims-final-answer-key-2026'] };
for (const [t, ids] of Object.entries(MOVED)) for (const id of ids) if (!has[t].has(id)) {
  const to = KIND[t].list;
  fs.writeFileSync(path.join(ROOT, KIND[t].dir, id + '.html'), `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<title>SarthakYojana.in</title>\n<meta name="robots" content="noindex, follow">\n<meta http-equiv="refresh" content="0; url=${to}">\n</head>\n<body><p>This page is no longer here. <a href="${to}">Open ${KIND[t].listName}</a></p></body>\n</html>\n`);
}

// ---- every new government job in one short list (data/daily-jobs.json). No ads on this page: it is a list of links.
const daily = require('./daily-jobs.js').load();
daily.bad.forEach(x => console.log('daily job left out:', x));
{
  const short = d => new Date(d + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const opt = (k, all) => `<select data-k="${k}" aria-label="${all}"><option value="">${all}</option>${[...new Set(daily.list.map(x => x[k]))].sort((a, b) => (k === 'level' ? require('./daily-jobs.js').LEVELS.indexOf(a) - require('./daily-jobs.js').LEVELS.indexOf(b) : a < b ? -1 : 1)).map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
  // a click anywhere on a row opens the job's own page; a job without a page opens its known facts right there
  const row = x => {
    const pg = x.page && fs.existsSync(path.join(ROOT, x.page)) ? x.page : '', soon = x.opens && x.opens > require('./daily-jobs.js').today();
    const facts = [['Organisation', x.org], ['Number of posts', x.posts ? x.posts.toLocaleString('en-IN') : 'See the official notice'], ['Qualification', x.need], ['State', x.state], ...(x.opens ? [['Form opens', short(x.opens)]] : []), ['Last date', short(x.last)], ...[['Age limit', x.age], ['Pay', x.pay], ['Fee', x.fee], ['How to apply', x.apply], ['Good to know', x.note]].filter(r => r[1])];
    return `<div class="dj" id="${esc(x.id)}" data-level="${esc(x.level)}" data-state="${esc(x.state)}"><div><strong><a class="t" href="${pg || '#' + esc(x.id)}"${pg ? '' : ' aria-expanded="false"'}>${esc(x.title)}</a></strong><small>${esc(x.org)}</small><small>${esc(x.need)} | ${esc(x.state)}</small></div><div class="n">${x.posts ? `<b>${x.posts.toLocaleString('en-IN')}</b> post${x.posts > 1 ? 's' : ''}` : 'Posts: see notice'}<em>${soon ? `Opens ${short(x.opens)}<br>` : ''}Last date ${short(x.last)}</em></div><div class="go">${pg ? `<a href="${pg}">Full details</a>` : `<a class="t" href="#${esc(x.id)}">See details</a>`}${link(x.link, 'Official site')}</div>${pg ? '' : `<div class="dm" hidden><table>${facts.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table><p>These are the facts we could confirm on the official website. Read the official notice before you apply.</p>${link(x.link, 'Open the official notice')}</div>`}</div>`;
  };
  const days = [...new Set(daily.list.map(x => x.added))], url = '/pages/new-jobs.html';
  write(url.slice(1), shell({ url, title: 'All New Government Jobs Today', desc: 'Every new government job we find across India, with number of posts, qualification, last date and the official link. Updated every morning.', noads: true, C: chrome('Latest Job'), crumb: '<a href="/pages/jobs.html">Jobs</a>',
    body: `<div class="page-title-box"><h1>All new government jobs</h1><p>New jobs from central and state departments, banks, railways, PSUs and universities all over India. Updated every morning.</p></div>
${daily.list.length ? `<div class="filter-row djf">${opt('level', 'All qualifications')}${opt('state', 'All states')}</div>
<div id="djl">${days.map(d => `<section><h2>Added on ${hiDate(d)}</h2><div class="rows">${daily.list.filter(x => x.added === d).sort((a, b) => !!b.page - !!a.page).map(row).join('')}</div></section>`).join('')}</div><p id="dj0" hidden>No job matches these filters.</p>` : '<div class="content-section"><p>The list is being prepared. See the <a href="/pages/jobs.html">jobs with full details</a>.</p></div>'}
<div class="content-section"><h2>How to use this list</h2><p>This is a short list. We add a job after finding its notice on an official website, and we remove it when its last date is over. We may miss some jobs. Dates can change, so read the official notification before you apply. Jobs with a complete explanation are on the <a href="/pages/jobs.html">jobs page</a>.</p></div>
<script>(function(){var f=document.querySelectorAll('.djf select');function go(){var any=0;document.querySelectorAll('#djl section').forEach(function(s){var n=0;s.querySelectorAll('.dj').forEach(function(r){var ok=[].every.call(f,function(q){return !q.value||r.getAttribute('data-'+q.getAttribute('data-k'))===q.value;});r.hidden=!ok;if(ok)n++;});s.hidden=!n;any+=n;});document.getElementById('dj0').hidden=!!any;}f.forEach(function(q){q.onchange=go;});function show(r,on){var m=r.querySelector('.dm'),t=r.querySelector('.t');if(!m)return;m.hidden=on===undefined?!m.hidden:!on;t.setAttribute('aria-expanded',!m.hidden);}document.getElementById('djl')&&document.getElementById('djl').addEventListener('click',function(e){var r=e.target.closest('.dj'),a=e.target.closest('a');if(!r||e.target.closest('.dm')||String(getSelection()))return;if(a&&!a.classList.contains('t'))return;if(r.querySelector('.dm')){e.preventDefault();show(r);}else if(!a)location.href=r.querySelector('.t').href;});function hash(){var r=location.hash&&document.getElementById(location.hash.slice(1));if(r&&r.classList.contains('dj'))show(r,true);}hash();addEventListener('hashchange',hash);})();</script>` }));
}

// ---- job lists by qualification and type (scripts/topic-pages.js)
const topicChips = (topics, on) => topics.map(t => `<a href="/pages/${t.file}"${t.file === on ? ' class="on" aria-current="page"' : ''}>${t.chip} <b>${t.rows.length}</b></a>`).join('');
const liveTopics = [], liveStates = [];
{
  const { TOPICS, MIN } = require('./topic-pages.js'), T = require('./daily-jobs.js').today();
  const fits = vm.runInNewContext(read('assets/js/my-jobs.js') + ';jobFits', {});
  const full = G.job.filter(j => /^\d{4}-\d\d-\d\d/.test(j.lastDate) && j.lastDate.slice(0, 10) >= T).map(j => ({ url: G.itemUrl('job', j.id), name: G.shortName(j), title: j.title, org: j.organization || '', need: j.needShort || j.qualification || '', where: j.addressRegion || j.location || '', posts: Number(String(j.totalPosts || '').replace(/,/g, '')) || 0, last: j.lastDate.slice(0, 10), opens: j.applicationStartDate || '', fits: fits(j) }));
  const urls = new Set(full.map(r => r.url));
  const rows = [...full, ...daily.list.filter(d => !urls.has(d.page)).map(d => ({ url: '/pages/new-jobs.html#' + d.id, name: d.title, title: d.title, org: d.org, need: d.need, where: d.state, posts: d.posts || 0, last: d.last, opens: d.opens || '', fits: fits(d) }))].sort((a, b) => (a.last < b.last ? -1 : a.last > b.last ? 1 : 0));
  const all = TOPICS.map(t => ({ ...t, rows: rows.filter(t.test) }));
  liveTopics.push(...all.filter(t => t.rows.length >= MIN));
  // the same kind of list for states (scripts/state-pages.js)
  const SP = require('./state-pages.js'), states = SP.STATES.map(t => ({ ...t, state: true, rows: rows.filter(t.test) }));
  liveStates.push(...states.filter(t => t.rows.length >= SP.MIN).sort((a, b) => b.rows.length - a.rows.length));
  all.push(...states);
  const day = d => { const x = new Date(d + 'T00:00:00+05:30'); return `${x.getDate()} ${G.months[x.getMonth()]}`; };
  const now = new Date(T + 'T00:00:00+05:30'), month = `${MONTH_FULL[now.getMonth()]} ${now.getFullYear()}`;
  for (const t of all) {
    const url = '/pages/' + t.file, n = t.rows.length, live = n >= (t.state ? SP.MIN : MIN), by = t.state ? 'Jobs by state' : 'Jobs by qualification', list = t.state ? liveStates : liveTopics, other = t.state ? liveTopics : liveStates;
    write(url.slice(1), shell({ url, noindex: !live, title: live ? `${t.h1} ${now.getFullYear()}: ${n} Open Now` : t.h1, desc: live ? `${t.lead} ${n} notices open in ${month}, with last date, qualification and official link. Sarkari naukri in simple English.` : t.lead, noads: !live, C: chrome('Latest Job'), crumb: '<a href="/pages/jobs.html">Jobs</a>', bar: topicChips(list, t.file), barName: by,
      schema: [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Govt Jobs', '/pages/jobs.html'], [t.h1, url]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: DOMAIN + u })) }],
      body: `<div class="page-title-box"><h1>${t.h1}</h1><p>${t.lead}</p></div>
<div class="with-side"><nav class="topic-side" aria-label="${by}"><strong>${by}</strong>${topicChips(list, t.file)}<a href="/pages/new-jobs.html">All new jobs</a></nav><div>
<div class="content-section"><p><strong>${n} notice${n === 1 ? '' : 's'} open on ${hiDate(T)}.</strong> The earliest last date comes first. The number of posts is for the whole notice, and some posts in it can ask for another qualification.</p></div>
<div class="rest">${t.rows.map(r => `<a href="${esc(r.url)}"><span><strong>${esc(r.name)}</strong><small>${esc([r.posts ? r.posts.toLocaleString('en-IN') + (r.posts === 1 ? ' post' : ' posts') : '', r.need].filter(Boolean).join(', '))}</small><small>${esc(r.where)}</small></span><em>${r.opens > T ? 'Opens ' + day(r.opens) : 'Till ' + day(r.last)}</em></a>`).join('')}</div>
<div class="content-section">${t.body}<h2>Questions</h2>${t.faq.map(f => `<h3>${f[0]}</h3><p>${f[1]}</p>`).join('')}</div>
${other.length ? `<h2 class="sub">${t.state ? 'Jobs by qualification' : 'Jobs by state'}</h2><nav class="chip-row" aria-label="${t.state ? 'Jobs by qualification' : 'Jobs by state'}">${topicChips(other)}</nav>` : ''}
<div class="share"><div><strong>Get new jobs free on your phone</strong><p class="follow">${G.followLinks()}</p></div></div>
</div></div>` }));
  }
  // every open job links to the list of its state
  for (const r of full) {
    const st = liveStates.filter(t => t.test(r));
    if (st.length) write(r.url.slice(1), read(r.url.slice(1)).replace('<a class="all" href="/pages/jobs.html">See all</a>', m => st.slice(0, 2).map(t => `<a class="all" href="/pages/${t.file}">All ${t.chip} jobs</a>`).join('') + m));
  }
}

// ---- 404 page. The old pages/job-detail.html, item-detail.html and admit-card-detail.html were deleted on 31 December 2026: Search Console listed about 120 of their ?id= addresses
// as "crawled, not indexed". Google now gets a plain 404 for them; a visitor with an old link is taken to the new page if it exists. Never bring these three files back.
const C404 = chrome('');
write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | SarthakYojana.in</title>
<meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<div id="site-header">${C404.header}</div>
<div class="center"><div class="page-title-box"><h1>Page not found</h1></div><div class="content-section">
<p>This page does not exist or has moved.</p>
<p><a href="/pages/jobs.html">Latest jobs</a> | <a href="/pages/results.html">Results</a> | <a href="/pages/schemes.html">Schemes</a> | <a href="/pages/search.html">Search</a></p></div></div>
<div id="site-footer">${C404.footer}</div>
<script>(function(){var m=location.pathname.match(/^\\/pages\\/(job|item|admit-card)-detail\\.html$/),q=new URLSearchParams(location.search),id=q.get('id');if(!m||!/^[a-z0-9-]+$/i.test(id||''))return;var d=m[1]==='job'?'jobs':m[1]==='admit-card'?'admit-card':{job:'jobs',admit:'admit-card',result:'result',answer:'answer-key',answerkey:'answer-key'}[q.get('type')];if(!d)return;var u='/'+d+'/'+id+'.html';fetch(u,{method:'HEAD'}).then(function(r){if(r.ok)location.replace(u)}).catch(function(){})})();</script>
</body>
</html>
`);

// ---- fill the lists, header and footer of the normal pages
const S = '<!--auto-->', E = '<!--/auto-->';
const normal = ['index.html', ...fs.readdirSync(path.join(ROOT, 'pages')).filter(f => f.endsWith('.html') && !/-detail\.html$|^(terms|alerts|scholarships|private-jobs|private-jobs-list|form-help|job-guides|ai-taiyari|sarkari-app|new-jobs|[\w-]+-govt-jobs|apprentice-jobs|police-defence-jobs)\.html$/.test(f)).map(f => 'pages/' + f)];
const tools = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.html')).map(f => 'tools/' + f);
for (const f of tools) {
  const C = chrome('');
  write(f, read(f).replace(/(<div id="site-(header|footer)">)(?:<!--auto-->[\s\S]*?<!--\/auto-->)?(<\/div>)/g, (m, a, k, z) => a + '<!--auto-->' + C[k] + '<!--/auto-->' + z));
}
for (const f of normal) {
  let html = read(f);
  const body = html.slice(html.indexOf('<body')), box = sandbox('/' + (f === 'index.html' ? '' : f));
  for (const m of body.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g)) {
    if (m[1] && /^https?:|lang\.js|my-jobs\.js/.test(m[1])) continue;     // the language box and the sign-up are made only in the visitor's browser
    if (m[1]) box.run(read(path.posix.join(path.posix.dirname(f), m[1].split('?')[0])), m[1]); else box.run(m[2], f);
  }
  for (const [id, e] of Object.entries(box.els)) {
    if (id === 'ticker-wrap') continue;
    if (!e.innerHTML) {            // list is empty now: remove what an earlier build wrote
      html = html.replace(new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)${S}[\\s\\S]*?${E}(</\\2>)`), '$1$3');
      continue;
    }
    const re = new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)(?:${S}[\\s\\S]*?${E}|\\s*)(</\\2>)`);
    if (!re.test(html)) { console.log('note: no place for', id, 'in', f); continue; }
    html = html.replace(re, (m, a, tag, z) => a + S + e.innerHTML.trim().replace(/\n\s+/g, '\n') + E + z);
  }
  if (f === 'index.html') {        // the newest entries of data/daily-jobs.json: newest day first, most posts first
    const t = require('./daily-jobs.js').today(), d8 = d => new Date(d + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const known = x => (/^see the official notice/i.test(x.need) ? 0 : 1);       // jobs without confirmed details come last
    const top = [...daily.list].sort((a, b) => (a.added !== b.added ? (a.added < b.added ? 1 : -1) : !!b.page - !!a.page || known(b) - known(a) || (b.posts || 0) - (a.posts || 0) || (a.last < b.last ? -1 : 1))).slice(0, 10);
    const rows = top.map(x => `<a href="${x.page && fs.existsSync(path.join(ROOT, x.page)) ? x.page : '/pages/new-jobs.html#' + x.id}"><span><strong>${esc(x.title)}</strong><small>${x.posts ? `${x.posts.toLocaleString('en-IN')} post${x.posts > 1 ? 's' : ''}, ` : ''}${esc(x.state)}</small></span><em>${x.opens && x.opens > t ? 'Opens ' + d8(x.opens) : 'Till ' + d8(x.last)}</em></a>`).join('');
    html = html.replace(/(<div class="rest" id="homeDaily">)[\s\S]*?(<\/div>)/, (m, a, z) => a + S + rows + E + z)
      .replace(/(id="allDaily">)[\s\S]*?(<\/a>)/, (m, a, z) => a + S + (daily.list.length ? `See all ${daily.list.length} latest jobs` : 'See the latest jobs') + E + z);
  }
  write(f, html);
}

// ---- put a version on every style and script link, so a browser never mixes an old file with a new page
const ver = {};
const version = f => ver[f] || (ver[f] = require('crypto').createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8));
for (const f of ['index.html', '404.html', ...['pages', 'tools', 'guide', ...Object.values(KIND).map(k => k.dir)].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(x => x.endsWith('.html')).map(x => d + '/' + x))]) {
  write(f, read(f).replace(/((?:href|src)=")((?:\/|\.\/|\.\.\/)?)(assets\/(?:style\.css|js\/[\w-]+\.js))(?:\?v=\w+)?"/g, (m, a, pre, file) => fs.existsSync(path.join(ROOT, file)) ? `${a}${pre}${file}?v=${version(file)}"` : m));
}

// ---- sitemaps and feed
const newest = pages.map(p => p.date).sort().pop() || '';
for (const f of ['index.html', 'pages/jobs.html']) write(f, read(f).replace(/<!--topics-->[\s\S]*?<!--\/topics-->/g, () => `<!--topics-->${topicChips(liveTopics)}<!--/topics-->`).replace(/<!--states-->[\s\S]*?<!--\/states-->/g, () => `<!--states-->${topicChips(liveStates)}<!--/states-->`));
const fixed = ['/', ...normal.filter(f => f !== 'index.html' && !/content="noindex/.test(read(f))).map(f => '/' + f), ...(daily.list.length ? ['/pages/new-jobs.html'] : []), ...[...liveTopics, ...liveStates].map(t => '/pages/' + t.file), ...Object.values(G.sections).map(x => '/pages/' + x.page), ...fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.html')).map(f => '/tools/' + f)]
  .map(url => ({ url, date: /^\/$|jobs\.html$|results\.html$/.test(url) ? (/new-jobs/.test(url) ? daily.list[0].added : newest) : '' }));
const xml = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(p => `<url><loc>${esc(DOMAIN + p.url)}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
write('sitemap.xml', xml([...fixed, ...pages]));
for (const [name, list] of [['pages', fixed], ['jobs', pages.filter(p => p.t === 'job')], ['results', pages.filter(p => p.t === 'result')], ['admitcards', pages.filter(p => p.t === 'admit')], ['answerkeys', pages.filter(p => p.t === 'answer')], ['schemes', [{ url: '/pages/schemes.html' }]], ['guides', pages.filter(p => p.t === 'guide')]]) write(`sitemaps/sitemap-${name}.xml`, xml(list));

const items = pages.filter(p => p.date).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 25);
const rfc = d => new Date(d + 'T09:00:00+05:30').toUTCString();
write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>SarthakYojana.in – Latest Govt Jobs, Results and Admit Cards</title>
<link>${DOMAIN}/</link>
<description>Government jobs, exam results, admit cards and answer keys in India.</description>
<language>en-in</language>
${newest ? `<lastBuildDate>${rfc(newest)}</lastBuildDate>\n` : ''}<atom:link href="${DOMAIN}/feed.xml" rel="self" type="application/rss+xml"/>
${items.map(p => `<item><title>${esc(p.title)}</title><link>${DOMAIN}${p.url}</link><guid>${DOMAIN}${p.url}</guid><description>${esc(p.desc)}</description><pubDate>${rfc(p.date)}</pubDate></item>`).join('\n')}
</channel>
</rss>
`);
console.log('pages [total, sent to Google]:', JSON.stringify(report), '| sitemap URLs:', fixed.length + pages.length);
