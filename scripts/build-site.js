// ============================================================
// SarthakYojana.in - site builder.   Run: node scripts/build-site.js
//
// Reads assets/js/*-data.js and *-content.js and writes:
//   jobs/ result/ admit-card/ answer-key/ scholarship/  one ready HTML page per entry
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
['jobs-data', 'job-content', 'result-data', 'result-content', 'admit-card-data', 'admit-card-content', 'answerkey-data', 'answerkey-content', 'scholarships-data', 'scholarship-content', 'common', 'main', 'seo-engine']
  .forEach(f => D.run(read(`assets/js/${f}.js`), f + '.js'));
const G = D.run(`({ job: JOBS_DATA, result: RESULTS_DATA, admit: ADMIT_CARDS_DATA, answer: ANSWER_KEYS_DATA, scholarship: SCHOLARSHIPS_DATA,
  content: { job: JOB_CONTENT, result: RESULT_CONTENT, admit: ADMIT_CARD_CONTENT, answer: ANSWER_KEY_CONTENT, scholarship: SCHOLARSHIP_CONTENT },
  itemUrl, cleanArticle, resolveJobStatus, statusBadge, renderHeader, renderFooter, jobSchema: _buildJobPostingSchema })`);
const has = Object.fromEntries(['job', 'result', 'admit', 'answer', 'scholarship'].map(t => [t, new Set(G[t].map(x => x.id))]));
const exists = (t, id) => !!has[t] && has[t].has(id);

const KIND = {
  job:         { nav: 'Latest Job', list: '/pages/jobs.html',            listName: 'Govt Jobs',    dir: 'jobs' },
  result:      { nav: 'Result',     list: '/pages/results.html',         listName: 'Results',      dir: 'result' },
  admit:       { nav: 'Admit Card', list: '/pages/results.html#admit',   listName: 'Admit Cards',  dir: 'admit-card' },
  answer:      { nav: 'Answer Key', list: '/pages/results.html#answer',  listName: 'Answer Keys',  dir: 'answer-key' },
  scholarship: { nav: 'Schemes',    list: '/pages/scholarships.html',    listName: 'Scholarships', dir: 'scholarship' }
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
    add('Organization', esc(x.organization)); add('Post Name', esc(x.postName || x.title));
    add('Total Vacancies', esc(show(x.totalPosts)));
    add('Qualification', esc(show(x.qualification))); add('Age Limit', esc(show(x.ageLimit)));
    add('Pay', x.salaryMin ? `₹${Number(x.salaryMin).toLocaleString('en-IN')}${x.salaryMax && x.salaryMax !== x.salaryMin ? ' – ₹' + Number(x.salaryMax).toLocaleString('en-IN') : ''} / month` : esc(show(x.salary)));
    add('Job Location', esc(show(x.location))); add('Application Fee', esc(show(x.fee)));
    add('Last Date', esc(x.lastDateDisplay)); add('Exam Date', esc(show(x.examDate)));
  } else if (t === 'scholarship') {
    add('Provider', esc(x.provider)); add('For', esc(x.beneficiaries)); add('Amount', esc(x.amount));
    add('How to Apply', esc(x.applicationMode)); add('Start Date', esc(x.startDate)); add('Last Date', esc(x.lastDate));
  } else {
    add('Organization', esc(x.organization)); add('Post / Exam', esc(show(x.postName || x.examName)));
    add('Total Posts', esc(show(x.totalPosts))); add('Released On', esc(show(x.releaseDateDisplay || x.admitCardDate || x.declaredDate)));
    add('Exam Date', esc(show(x.examDate))); add('Objection Last Date', esc(show(x.objectionDeadline)));
  }
  if (/^https?:/.test(site || '')) R.push(['Official Website', link(site, esc(site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')))]);
  return R;
}

function related(t, x) {
  const all = G[t].filter(y => y.id !== x.id);
  const live = y => t === 'job' && G.resolveJobStatus(y) !== 'expired' ? 0 : 1;
  const same = y => (y.category === x.category ? 0 : 1);
  return all.map((y, i) => [live(y), same(y), i, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).slice(0, 8).map(a => a[3]);
}

const pages = [];                 // for sitemap and feed
function detailPage(t, x) {
  const K = KIND[t], url = G.itemUrl(t, x.id), status = t === 'job' ? G.resolveJobStatus(x) : '';
  const raw = G.content[t][x.id] || `<h2>About ${esc(x.title)}</h2><p>${esc(x.description || x.shortDescription || '')}</p>`;
  const article = G.cleanArticle(raw, { expired: status === 'expired', exists });
  const index = words(article) >= MIN_WORDS;
  let desc = plain(x.seoDescription || x.description || x.shortDescription || x.title);
  if (desc.length > 158) desc = desc.slice(0, 155).replace(/\s+\S*$/, '') + '...';
  const org = x.organization || x.provider || '';
  const title = `${x.title} | SarthakYojana.in`;
  const img = x.image && fs.existsSync(path.join(ROOT, 'assets/images', x.image)) ? '/assets/images/' + encodeURIComponent(x.image) : '';
  const date = isoDate(x), C = chrome(K.nav);
  const schema = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [K.listName, K.list.split('#')[0]], [x.title, url]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: DOMAIN + u })) }];
  schema.push(Object.assign({ '@context': 'https://schema.org', '@type': 'Article', headline: x.title.slice(0, 110), description: desc, mainEntityOfPage: DOMAIN + url, author: { '@type': 'Person', name: 'Ankush Jain' }, publisher: { '@type': 'Organization', name: 'SarthakYojana.in', logo: { '@type': 'ImageObject', url: DOMAIN + '/assets/images/logo.png' } } }, img ? { image: DOMAIN + img } : {}, date ? { datePublished: date } : {}));
  if ((status === 'open' || status === 'closing_soon') && date && /^\d{4}-/.test(x.lastDate)) schema.push(G.jobSchema(Object.assign({}, x, { datePosted: date })));
  const main = x.applyLink || x.resultLink || x.admitCardLink || x.answerKeyLink || x.officialLink || x.officialWebsite;
  const mainText = t === 'job' ? (status === 'expired' ? 'Official Website' : 'Apply on Official Website') : { result: 'Check Result', admit: 'Download Admit Card', answer: 'Download Answer Key', scholarship: 'Official Website' }[t];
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
<link rel="stylesheet" href="/assets/css/detail.css">
${schema.map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n')}
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8602963796651751" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-HG8H9C38KD"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-HG8H9C38KD');</script>
</head>
<body>
<div id="site-header">${C.header}</div>
<div class="breadcrumb"><div class="breadcrumb-inner"><a href="/">Home</a> &rsaquo; <a href="${K.list}">${K.listName}</a> &rsaquo; ${esc(x.title)}</div></div>
<div class="center">
${status === 'expired' ? `<div class="closed-note"><strong>Applications closed.</strong> The last date was ${esc(x.lastDateDisplay)}. This page is kept for reference. <a href="/pages/jobs.html">See other jobs</a></div>\n` : ''}<div class="jd-box">
<div class="jd-title-bar"><h1>${esc(x.title)}</h1></div>
<table class="jd-meta"><tbody>
${rowsFor(t, x).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('\n')}${status ? `\n<tr><td>Status</td><td>${G.statusBadge(status)}</td></tr>` : ''}
</tbody></table>
</div>
${img && (t === 'job' || t === 'admit') ? `<div class="job-banner"><img src="${img}" width="1200" height="675" alt="${esc(x.title)}"></div>\n` : ''}<article class="content-article">
${article}
</article>
<div class="apply-sec">
<h2>Official Links</h2>
<div class="apply-links">${/^https?:/.test(main || '') ? `<a href="${esc(main)}" class="apply-btn-main" target="_blank" rel="nofollow noopener">${mainText} &rarr;</a>` : ''}${pdf ? ` <a href="${esc(pdf)}" class="apply-btn-main" target="_blank" rel="nofollow noopener">Official Notification &rarr;</a>` : ''}</div>
<p class="source-note">SarthakYojana.in is an independent information website, not ${esc(org) || 'the recruiting body'}. Check dates, fees and eligibility on the official website before you act. Found a mistake? <a href="/pages/contact.html">Tell us</a>.</p>
</div>
<div class="sec-box">
<div class="sec-hdr"><h2>More ${K.listName}</h2></div>
<ul class="sec-list">${related(t, x).map(y => `<li><a href="${G.itemUrl(t, y.id)}">${esc(y.title)}</a></li>`).join('')}</ul>
<a href="${K.list}" class="view-more">View All &raquo;</a>
</div>
</div>
<div id="site-footer">${C.footer}</div>
<script src="/assets/js/main.js"></script>
<script>renderCookieConsent();</script>
</body>
</html>
`);
  return index;
}

const report = {};
for (const t of Object.keys(KIND)) {
  const keep = new Set(G[t].map(x => x.id + '.html')), dir = path.join(ROOT, KIND[t].dir);
  report[t] = [G[t].length, G[t].filter(x => detailPage(t, x)).length];
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.html') && !keep.has(f)) fs.unlinkSync(path.join(dir, f));
}

// ---- 404 page: a brand-new entry whose page is not built yet still opens
const C404 = chrome('');
write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | SarthakYojana.in</title>
<meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/assets/style.css">
<script>
(function(){
  var m = location.pathname.match(/^\\/(jobs|admit-card|result|answer-key|scholarship)\\/([\\w-]+)\\.html$/);
  if (!m) return;
  var to = { jobs:'job-detail.html?id=', 'admit-card':'admit-card-detail.html?id=', result:'item-detail.html?type=result&id=', 'answer-key':'item-detail.html?type=answer&id=', scholarship:'scholarship-detail.html?id=' };
  location.replace('/pages/' + to[m[1]] + m[2]);
})();
</script>
</head>
<body>
<div id="site-header">${C404.header}</div>
<div class="center"><div class="content-section"><h1 style="font-size:22px;margin-bottom:10px;">Page not found</h1>
<p>This page does not exist or has moved.</p>
<p><a href="/pages/jobs.html">Latest jobs</a> | <a href="/pages/results.html">Results</a> | <a href="/pages/schemes.html">Schemes</a> | <a href="/pages/search.html">Search</a></p></div></div>
<div id="site-footer">${C404.footer}</div>
</body>
</html>
`);

// ---- fill the lists, header and footer of the normal pages
const S = '<!--auto-->', E = '<!--/auto-->';
const normal = ['index.html', ...fs.readdirSync(path.join(ROOT, 'pages')).filter(f => f.endsWith('.html') && !/-detail\.html$|^terms\.html$|^alerts\.html$/.test(f)).map(f => 'pages/' + f)];
for (const f of normal) {
  let html = read(f);
  const body = html.slice(html.indexOf('<body')), box = sandbox('/' + (f === 'index.html' ? '' : f));
  for (const m of body.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g)) {
    if (m[1] && /^https?:/.test(m[1])) continue;
    if (m[1]) box.run(read(path.posix.join(path.posix.dirname(f), m[1])), m[1]); else box.run(m[2], f);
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
  write(f, html);
}

// ---- sitemaps and feed
const newest = pages.map(p => p.date).sort().pop() || '';
const fixed = ['/', ...normal.filter(f => f !== 'index.html' && !/content="noindex/.test(read(f))).map(f => '/' + f), ...fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.html')).map(f => '/tools/' + f)]
  .map(url => ({ url, date: /^\/$|jobs\.html$|results\.html$/.test(url) ? newest : '' }));
const xml = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(p => `<url><loc>${esc(DOMAIN + p.url)}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
write('sitemap.xml', xml([...fixed, ...pages]));
for (const [name, list] of [['pages', fixed], ['jobs', pages.filter(p => p.t === 'job')], ['results', pages.filter(p => p.t === 'result')], ['admitcards', pages.filter(p => p.t === 'admit')], ['answerkeys', pages.filter(p => p.t === 'answer')], ['schemes', [{ url: '/pages/schemes.html' }, ...pages.filter(p => p.t === 'scholarship')]]]) write(`sitemaps/sitemap-${name}.xml`, xml(list));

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
