// ============================================================
// Posts new jobs and admit cards to Telegram, Facebook and Instagram.
// Run by .github/workflows/social-post.yml. Keys come only from GitHub secrets;
// a channel without its keys is skipped. Never write a key into this file.
//
//   node scripts/social-post.js --dry    shows what would be posted, sends nothing
//
// Rules: one post for each channel in one run, only entries that are at most
// 14 days old and still open, and only after the page is live on the website.
// ============================================================
process.env.TZ = 'Asia/Kolkata';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), SITE = 'https://sarthakyojana.in', DRY = process.argv.includes('--dry');
const STATE = path.join(ROOT, 'data/social-posted.json');
const env = process.env, FB = env.GRAPH_BASE || 'https://graph.facebook.com/v25.0', TG = env.TELEGRAM_BASE || 'https://api.telegram.org';

const ctx = { window: {}, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] }, console };
vm.createContext(ctx);
for (const f of ['common', 'jobs-data', 'admit-card-data']) vm.runInContext(fs.readFileSync(path.join(ROOT, `assets/js/${f}.js`), 'utf8'), ctx);
const D = vm.runInContext('({ jobs: JOBS_DATA, admits: ADMIT_CARDS_DATA, status: resolveJobStatus })', ctx);

const age = x => (Date.now() - new Date(x.datePosted || x.publishedDate || x.releaseDate || 0)) / 86400000;
const day = j => (/^\d{4}-\d\d-\d\d$/.test(j.lastDate) ? j.lastDate : '9999');
const posts = n => (/^\d+$/.test(String(n)) ? Number(n).toLocaleString('en-IN') : String(n || ''));
const lines = a => a.filter(x => x === '' || x).join('\n');
const list = [
  ...D.admits.filter(x => age(x) <= 14).map(x => ({ key: 'admit/' + x.id, image: x.image, url: `${SITE}/admit-card/${x.id}.html`,
    text: lines(['🎫 ADMIT CARD UPDATE 🎫', '', '📌 ' + x.title, x.examDate && '📅 Exam: ' + x.examDate]), tag: '#AdmitCard' })),
  ...D.jobs.filter(j => age(j) <= 14 && ['open', 'closing_soon'].includes(D.status(j))).sort((a, b) => (day(a) < day(b) ? -1 : 1)).map(j => ({ key: 'job/' + j.id, image: j.image, url: `${SITE}/jobs/${j.id}.html`,
    text: lines(['🚨 NEW JOB UPDATE 🚨', '', '📌 ' + j.title.replace(/\s+–\s+[\d,]+ Posts?$/, ''), j.totalPosts && '📊 Vacancy: ' + posts(j.totalPosts), j.qualification && '🎓 Qualification: ' + j.qualification, '📅 Last Date: ' + (j.lastDateDisplay || j.lastDate)]), tag: '#SarkariNaukri' }))
];

async function call(url, body) {
  const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  const bad = j.error ? j.error.message : j.ok === false ? j.description : r.ok ? '' : 'HTTP ' + r.status;
  if (bad) throw new Error(bad);
  return j;
}
const NOTE = 'Yeh sarkari website nahi hai. Form se pehle official notification dekhein.';
const CHANNELS = {
  telegram: { keys: ['BOT_TOKEN', 'CHANNEL_ID'], send: p => call(`${TG}/bot${env.BOT_TOKEN}/sendPhoto`, { chat_id: env.CHANNEL_ID, photo: p.photo, caption: `${p.text}\n\n👉 Poori jaankari aur official link:\n${p.url}` }) },
  facebook: { keys: ['FB_PAGE_ID', 'FB_PAGE_ACCESS_TOKEN'], send: p => call(`${FB}/${env.FB_PAGE_ID}/photos`, { url: p.photo, message: `${p.text}\n\n👉 Poori jaankari aur official link:\n${p.url}\n\n${NOTE}`, access_token: env.FB_PAGE_ACCESS_TOKEN }) },
  instagram: { keys: ['IG_USER_ID', 'FB_PAGE_ACCESS_TOKEN'], async send(p) {
    const t = env.FB_PAGE_ACCESS_TOKEN;
    const c = await call(`${FB}/${env.IG_USER_ID}/media`, { image_url: p.photo, caption: `${p.text}\n\n👉 Poori jaankari: sarthakyojana.in\n\n${NOTE}\n\n${p.tag} #GovtJobs #SarthakYojana`, access_token: t });
    for (let i = 0; i < 10; i++) {
      const s = await call(`${FB}/${c.id}?fields=status_code&access_token=${encodeURIComponent(t)}`);
      if (s.status_code === 'FINISHED') break;
      if (s.status_code === 'ERROR') throw new Error('Instagram could not read the picture');
      await new Promise(r => setTimeout(r, env.FAST ? 1 : 5000));
    }
    return call(`${FB}/${env.IG_USER_ID}/media_publish`, { creation_id: c.id, access_token: t });
  } }
};
// an error text can repeat a key: hide it before it reaches the public log
const safe = s => ['BOT_TOKEN', 'FB_PAGE_ACCESS_TOKEN'].reduce((t, k) => (env[k] ? t.split(env[k]).join('***') : t), String(s));

(async () => {
  const done = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
  let failed = false;
  for (const [name, ch] of Object.entries(CHANNELS)) {
    const missing = ch.keys.filter(k => !env[k]);
    const next = list.find(p => !(done[name] || {})[p.key]);
    if (!DRY && missing.length) { console.log(`${name}: skipped, secret not set: ${missing.join(', ')}`); continue; }
    if (!next) { console.log(`${name}: nothing new`); continue; }
    next.photo = `${SITE}/assets/images/${encodeURIComponent(next.image || 'logo.png')}`;
    if (DRY) { console.log(`--- ${name}: ${next.key}\n${next.photo}\n${next.text}\n${next.url}`); continue; }
    try {
      if (!env.SKIP_LIVE_CHECK) for (const u of [next.url, next.photo]) { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok) throw new Error(`not live yet (${r.status}): ${u}`); }
      await ch.send(next);
      (done[name] = done[name] || {})[next.key] = new Date().toISOString().slice(0, 16);
      fs.mkdirSync(path.dirname(STATE), { recursive: true });
      fs.writeFileSync(STATE, JSON.stringify(done, null, 1) + '\n');
      console.log(`${name}: posted ${next.key}`);
    } catch (e) { failed = true; console.log(`${name}: FAILED ${next.key}: ${safe(e.message)}`); }
  }
  if (failed) process.exitCode = 1;
})();
