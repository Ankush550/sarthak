// Sends one phone alert (OneSignal web push) when new jobs or admit cards are on the live site.
// Started by .github/workflows/push-alert.yml. The key is only in the GitHub secret ONESIGNAL_API_KEY, never in a file.
// Rules: one alert for all new entries together, only between 7:00 and 21:00 India time, at least 6 hours apart.
// data/push-sent.json remembers what was sent. Try it without sending: DRY=1 node scripts/push-alert.js
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SITE = 'https://sarthakyojana.in', FILE = path.join(ROOT, 'data/push-sent.json');
const APP = '29581707-6edd-44f7-b8c7-0b158df6a956', GAP = 6 * 3600e3, DAYS = 2;
const DRY = !!process.env.DRY, KEY = (process.env.ONESIGNAL_API_KEY || '').trim();
const dj = require('./daily-jobs.js');

function build(now, state) {
  const hour = new Date(now + 5.5 * 3600e3).getUTCHours(), since = new Date(now + 5.5 * 3600e3 - DAYS * 864e5).toISOString().slice(0, 10);
  const sent = new Set(state.ids);
  const jobs = dj.load().list.filter(x => x.added >= since && !sent.has('job/' + x.id));
  const admit = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/admit-card-data.js'), 'utf8') + ';ADMIT_CARDS_DATA', {}).filter(x => String(x.datePosted) >= since && !sent.has('admit/' + x.id));
  const ids = [...jobs.map(x => 'job/' + x.id), ...admit.map(x => 'admit/' + x.id)];
  if (!ids.length) return { why: 'nothing new' };
  if (hour < 7 || hour >= 21) return { why: 'quiet hours in India' };
  if (now - Date.parse(state.last || 0) < GAP) return { why: 'the last alert is less than 6 hours old' };
  const day = d => new Date(d + 'T00:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
  const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
  const page = x => SITE + (x.page && fs.existsSync(path.join(ROOT, x.page)) ? x.page : '/pages/new-jobs.html#' + x.id);
  let head, text, url;
  if (ids.length === 1 && jobs.length) {
    const x = jobs[0];
    head = cut(x.title, 60); url = page(x);
    text = cut([x.posts ? `${x.posts.toLocaleString('en-IN')} post${x.posts > 1 ? 's' : ''}` : '', x.need].filter(Boolean).join(', '), 90) + `. Last date: ${day(x.last)}`;
  } else if (ids.length === 1) {
    head = cut(admit[0].title, 60); url = `${SITE}/admit-card/${admit[0].id}.html`; text = 'See the exam date and how to download it.';
  } else {
    const top = [...jobs].sort((a, b) => (b.posts || 0) - (a.posts || 0));
    head = [jobs.length ? `${jobs.length} new government job${jobs.length > 1 ? 's' : ''}` : '', admit.length ? `${admit.length} new admit card${admit.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ');
    text = cut((top.length ? top : admit).slice(0, 3).map(x => cut(x.title, 45)).join(' | '), 140);
    url = jobs.length ? SITE + '/pages/new-jobs.html' : SITE + '/pages/results.html#admit';
  }
  return { ids, head, text, url };
}

async function send(m) {
  // the same new entries always give the same key, so a second try cannot send twice
  const h = crypto.createHash('sha256').update([...m.ids].sort().join()).digest('hex');
  const uuid = `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
  let err = '';
  for (const segment of ['Total Subscriptions', 'Subscribed Users']) {      // newer and older name of "everybody" in OneSignal
    const r = await fetch('https://api.onesignal.com/notifications?c=push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + KEY },
      body: JSON.stringify({ app_id: APP, target_channel: 'push', included_segments: [segment], headings: { en: m.head }, contents: { en: m.text }, url: m.url, chrome_web_icon: SITE + '/assets/images/logo.png', ttl: 43200, idempotency_key: uuid }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.id) return j.id;
    err = `${r.status} ${JSON.stringify(j.errors || j).slice(0, 300)}`;
    if (r.status === 401 || r.status === 403 || r.status >= 429) break;
  }
  throw new Error('OneSignal did not accept the alert: ' + err);
}

// is the key right? This only reads the list of old alerts and sends nothing
async function checkKey() {
  if (!KEY) return console.log('::warning::ONESIGNAL_API_KEY is not set.');
  const r = await fetch(`https://api.onesignal.com/notifications?app_id=${APP}&limit=1`, { headers: { Authorization: 'Key ' + KEY } });
  const j = await r.json().catch(() => ({}));
  console.log(r.ok ? `::notice::OneSignal key works. Alerts so far: ${j.total_count}` : `::warning::OneSignal refused the key: ${r.status} ${JSON.stringify(j.errors || '').slice(0, 200)}`);
}

module.exports = { build };
if (require.main === module) (async () => {
  const state = JSON.parse(fs.readFileSync(FILE, 'utf8')), m = build(Date.now(), state);
  if (!DRY) await checkKey();
  if (m.why) return console.log('No alert: ' + m.why);
  console.log(`${m.head}\n${m.text}\n${m.url}`);
  if (DRY) return;
  if (!KEY) return console.log('::warning::ONESIGNAL_API_KEY is not set, so nothing was sent.');
  console.log('sent', await send(m));
  fs.writeFileSync(FILE, JSON.stringify({ last: new Date().toISOString(), ids: [...m.ids, ...state.ids].slice(0, 1500) }, null, 1) + '\n');
})().catch(e => { console.error(e.message); process.exitCode = 1; });
