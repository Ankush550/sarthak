// ============================================================
// Posts new jobs and admit cards to Telegram, Facebook and Instagram.
// Run by .github/workflows/social-post.yml. Keys come only from GitHub secrets;
// a channel without its keys is skipped. Never write a key into this file.
//
//   node scripts/social-post.js --dry    shows what would be posted, sends nothing
//
// Rules: up to 3 posts on Telegram and 1 on the others in one run, only entries that are at most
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
    text: lines(['🎫 ADMIT CARD UPDATE 🎫', '', '📌 ' + x.title, x.examDate && (/\d/.test(x.examDate) ? '📅 Exam: ' + x.examDate : '📅 Exam date: see your admit card')]), tag: '#AdmitCard' })),
  ...D.jobs.filter(j => age(j) <= 14 && ['open', 'closing_soon'].includes(D.status(j))).sort((a, b) => (day(a) < day(b) ? -1 : 1)).map(j => ({ key: 'job/' + j.id, image: j.image, url: `${SITE}/jobs/${j.id}.html`,
    text: lines(['🚨 NEW JOB UPDATE 🚨', '', '📌 ' + j.title.replace(/\s+–\s+[\d,]+ Posts?$/, ''), j.totalPosts && '📊 Vacancy: ' + posts(j.totalPosts), j.qualification && '🎓 Qualification: ' + j.qualification, '📅 Last Date: ' + (j.lastDateDisplay || j.lastDate)]), tag: '#GovtJobs' }))
];

// an entry with its own text and picture (data/social-text.json, assets/social/<id>.jpg) uses them instead
const own = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/social-text.json'), 'utf8'));
// the morning list of all new jobs (data/daily-jobs.json): a text message on Telegram before everything else.
// Every job is sent once ("list/<id>" in the state file), so jobs added later on the same day go out in a second message.
const dj = require('./daily-jobs.js'), sent = ((fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {}).telegram) || {};
const fresh = dj.load().list.filter(x => x.added >= dj.yesterday() && !sent['list/' + x.id]);
let digest = null;
if (fresh.length) {
  const d = s => new Date(s + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const open = `${SITE}/pages/new-jobs.html`, parts = [`🗓 ${fresh.length} ${sent['daily/' + dj.today()] ? 'more ' : ''}new government job${fresh.length > 1 ? 's' : ''} | ${d(dj.today())}\n`];
  fresh.forEach((x, i) => {
    const t = `\n${i + 1}. ${x.title}${x.posts ? ` (${x.posts.toLocaleString('en-IN')} post${x.posts > 1 ? 's' : ''})` : ''}\n🎓 ${x.need}\n📍 ${x.state} | ⏳ ${x.opens && x.opens > dj.today() ? `opens ${d(x.opens)}, ` : ''}last date ${d(x.last)}\n`;
    if ((parts[parts.length - 1] + t).length > 3500) parts.push('');
    parts[parts.length - 1] += t;
  });
  parts[parts.length - 1] += `\n👉 Official link of every job:\n${open}\n\nNot a government website. Read the official notification before you apply.\n\n#GovtJobs${dj.today().slice(0, 4)} #SarkariNaukri #NewJobs #SarthakYojana`;
  digest = { key: 'daily/' + dj.today(), url: open, parts, ids: fresh.map(x => 'list/' + x.id) };
}

// tips and guides with their own text ("guide/<id>") go first, once
for (const k of Object.keys(own).filter(k => k.startsWith('guide/') && fs.existsSync(path.join(ROOT, k + '.html'))).reverse()) list.unshift({ key: k, url: `${SITE}/${k}.html`, text: own[k].head, tag: '#SarthakYojana' });
for (const p of list) {
  const id = p.key.split('/')[1];
  if (own[p.key]) { p.own = own[p.key].caption; p.tg = own[p.key].telegram || p.own; }
  if (fs.existsSync(path.join(ROOT, `assets/social/${id}.jpg`))) p.pic = `${SITE}/assets/social/${id}.jpg`;
}

async function call(url, body) {
  const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  const bad = j.error ? j.error.message : j.ok === false ? j.description : r.ok ? '' : 'HTTP ' + r.status;
  if (bad) throw new Error(bad);
  return j;
}
// Telegram allows 1,024 characters under a picture
const withInvite = t => { const x = t + '\n\n🔔 Share with a friend: https://t.me/sarthakyojana'; return x.length <= 1024 ? x : t; };
const NOTE = 'This is not a government website. Read the official notification before you apply.';
const CHANNELS = {
  telegram: { max: 3, keys: ['BOT_TOKEN', 'CHANNEL_ID'], send: async p => {
    if (p.parts) { for (const text of p.parts) await call(`${TG}/bot${env.BOT_TOKEN}/sendMessage`, { chat_id: env.CHANNEL_ID, text, disable_web_page_preview: true }); return; }
    return call(`${TG}/bot${env.BOT_TOKEN}/sendPhoto`, { chat_id: env.CHANNEL_ID, photo: p.photo, caption: p.tg && p.tg.length <= 1024 ? withInvite(p.tg) : `${p.text}\n\n👉 Full details and official link:\n${p.url}\n\n${NOTE}\n\n🔔 Share with a friend: https://t.me/sarthakyojana` });
  } },
  facebook: { max: 1, keys: ['FB_PAGE_ID', 'FB_PAGE_ACCESS_TOKEN'], send: p => call(`${FB}/${env.FB_PAGE_ID}/photos`, { url: p.photo, message: p.own || `${p.text}\n\n👉 Full details and official link:\n${p.url}\n\n${NOTE}`, access_token: env.FB_PAGE_ACCESS_TOKEN }) },
  instagram: { max: 1, keys: ['IG_USER_ID', 'FB_PAGE_ACCESS_TOKEN'], async send(p) {
    const t = env.FB_PAGE_ACCESS_TOKEN;
    const c = await call(`${FB}/${env.IG_USER_ID}/media`, { image_url: p.photo, caption: p.own || `${p.text}\n\n👉 Full details: sarthakyojana.in\n\n${NOTE}\n\n${p.tag} #IndiaJobs #SarthakYojana`, access_token: t });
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
    const todo = [...(digest && name === 'telegram' ? [digest] : []), ...list].filter(p => p.ids || !(done[name] || {})[p.key]).slice(0, ch.max);
    if (!DRY && missing.length) { console.log(`${name}: skipped, secret not set: ${missing.join(', ')}`); continue; }
    if (!todo.length) { console.log(`${name}: nothing new`); continue; }
    for (const next of todo) {
      next.photo = next.pic || `${SITE}/assets/images/${encodeURIComponent(next.image || 'logo.png')}`;
      if (DRY && next.parts) { console.log(`--- ${name}: ${next.key}\n${next.parts.join('\n=== next message ===\n')}`); continue; }
      if (DRY) { console.log(`--- ${name}: ${next.key}\n${next.photo}\n${next.own || next.text}\n${next.url}`); continue; }
      try {
        if (!env.SKIP_LIVE_CHECK) for (const u of next.parts ? [next.url] : [next.url, next.photo]) { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok) throw new Error(`not live yet (${r.status}): ${u}`); }
        await ch.send(next);
        for (const k of [next.key, ...(next.ids || [])]) (done[name] = done[name] || {})[k] = new Date().toISOString().slice(0, 16);
        fs.mkdirSync(path.dirname(STATE), { recursive: true });
        fs.writeFileSync(STATE, JSON.stringify(done, null, 1) + '\n');
        console.log(`${name}: posted ${next.key}`);
      } catch (e) { failed = true; console.log(`${name}: FAILED ${next.key}: ${safe(e.message)}`); break; }
      await new Promise(r => setTimeout(r, env.FAST ? 1 : 4000));
    }
  }
  if (failed) process.exitCode = 1;
})();
