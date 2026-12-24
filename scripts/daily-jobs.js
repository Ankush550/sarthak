// The short list of every new government job: data/daily-jobs.json -> pages/new-jobs.html
// Used by scripts/build-site.js and scripts/social-post.js. Check the file with: node scripts/daily-jobs.js
//
// One entry: { "id": "up-nhm-cho-2026", "added": "2026-12-24", "title": "UP NHM CHO", "org": "National Health Mission, Uttar Pradesh",
//   "posts": 5000 (leave out if not given), "need": "GNM or B.Sc Nursing", "level": "10th|12th|ITI|Diploma|Graduate|PG|Other",
//   "state": "Uttar Pradesh" or "All India", "opens": "2027-01-02" (only if the form is not open yet), "last": "2027-01-20",
//   "age", "pay", "fee", "apply", "note": short text, shown under "See details"; only what the official notice says,
//   "link": "https://official-site/...", "page": "/jobs/<id>.html" (only if the job has its own page here) }
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '../data/daily-jobs.json');
// only official addresses, never another job website
const OFFICIAL = /(\.gov\.in|\.nic\.in|\.bank\.in|\.ac\.in|\.edu\.in|\.res\.in|\.mil|\.org\.in)$/;
const OTHER = /freejobalert|sarkari|jobalert|adda247|testbook|jagranjosh|careerpower|naukri|indgovtjobs|govtjob|shiksha|careers360|byjus|linkedin|indeed|t\.me|telegram|whatsapp|youtube|facebook|bit\.ly|tinyurl/i;
const LEVELS = ['10th', '12th', 'ITI', 'Diploma', 'Graduate', 'PG', 'Other'];
const day = s => /^20\d\d-\d\d-\d\d$/.test(s || '') && !isNaN(new Date(s));
const ist = n => new Date(Date.now() + 5.5 * 3600e3 - n * 864e5).toISOString().slice(0, 10), today = () => ist(0), yesterday = () => ist(1);

function problem(x) {
  for (const k of ['id', 'title', 'org', 'need', 'state', 'link']) if (!x[k] || typeof x[k] !== 'string') return 'missing ' + k;
  if (!/^[a-z0-9-]+$/.test(x.id)) return 'bad id';
  if (!day(x.added) || !day(x.last) || (x.opens && !day(x.opens))) return 'bad date';
  if (!LEVELS.includes(x.level)) return 'bad level';
  if (x.posts !== undefined && !(Number.isInteger(x.posts) && x.posts > 0)) return 'posts must be a number';
  let u; try { u = new URL(x.link); } catch (e) { return 'bad link'; }
  if (!/^https?:$/.test(u.protocol) || OTHER.test(u.hostname)) return 'link is not an official site';
  if (/[<>]/.test(JSON.stringify(x))) return 'no HTML allowed';
  return '';
}
function load() {
  const seen = new Set(), ok = [], bad = [];
  for (const x of JSON.parse(fs.readFileSync(FILE, 'utf8'))) {
    const p = seen.has(x.id) ? 'same id twice' : problem(x);
    seen.add(x.id);
    if (p) bad.push(`${x.id}: ${p}`); else ok.push(x);
  }
  const t = today();
  return { bad, list: ok.filter(x => x.last >= t).sort((a, b) => (a.added !== b.added ? (a.added < b.added ? 1 : -1) : a.last < b.last ? -1 : 1)), all: ok };
}
module.exports = { load, today, yesterday, LEVELS };
if (require.main === module) {
  const r = load();
  console.log(`${r.list.length} open, ${r.all.length - r.list.length} closed, ${r.list.filter(x => x.added === today()).length} added today`);
  r.all.filter(x => !OFFICIAL.test(new URL(x.link).hostname)).forEach(x => console.log('check that this is the official site:', x.id, new URL(x.link).hostname));
  if (r.bad.length) { console.log('PROBLEMS\n' + r.bad.join('\n')); process.exitCode = 1; }
}
