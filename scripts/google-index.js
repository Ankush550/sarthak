// Tells Google about new or changed job pages (Google Indexing API), so that it visits them soon.
// Started by .github/workflows/google-index.yml. The key is only in the GitHub secret GOOGLE_INDEXING_KEY, never in a file.
// Google allows this API only for pages with JobPosting data: only /jobs/ pages of open jobs are sent, nothing else.
// data/google-indexed.json remembers what was sent. Try it without sending: DRY=1 node scripts/google-index.js
process.env.TZ = 'Asia/Kolkata';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SITE = 'https://sarthakyojana.in', FILE = path.join(ROOT, 'data/google-indexed.json');
const MAX = 100;                  // per run; the free quota is 200 a day
const DRY = !!process.env.DRY, RAW = (process.env.GOOGLE_INDEXING_KEY || '').trim();
const b64 = x => Buffer.from(x).toString('base64url');

function todo(sent) {
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const jobs = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/jobs-data.js'), 'utf8') + ';JOBS_DATA', { module: undefined });
  return jobs.filter(j => /^\d{4}-\d\d-\d\d/.test(j.lastDate) && j.lastDate.slice(0, 10) >= today && sent[j.id] !== j.lastDate.slice(0, 10))
    .filter(j => { const f = path.join(ROOT, 'jobs', j.id + '.html'); if (!fs.existsSync(f)) return false; const h = fs.readFileSync(f, 'utf8'); return h.includes('"@type":"JobPosting"') && !/name="robots" content="noindex/.test(h); })
    .sort((a, b) => (Number(b.totalPosts) || 0) - (Number(a.totalPosts) || 0))
    .slice(0, MAX).map(j => ({ id: j.id, last: j.lastDate.slice(0, 10), url: `${SITE}/jobs/${j.id}.html` }));
}
function assertion(key, now) {
  const body = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/indexing', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  return body + '.' + crypto.createSign('RSA-SHA256').update(body).sign(key.private_key).toString('base64url');
}
async function main() {
  const sent = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}, list = todo(sent);
  console.log(`${list.length} job pages to send`);
  if (DRY) return list.forEach(x => console.log(x.url));
  if (!RAW) return console.log('No GOOGLE_INDEXING_KEY yet: nothing sent.');
  let key;
  try { key = JSON.parse(RAW); if (!key.client_email || !key.private_key) throw 0; } catch { throw new Error('GOOGLE_INDEXING_KEY is not the complete JSON key file.'); }
  const t = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: assertion(key, Math.floor(Date.now() / 1000)) }) });
  const tok = await t.json();
  if (!tok.access_token) throw new Error(`Google login failed (${t.status}): ${tok.error || ''} ${tok.error_description || ''}`);
  console.log('Google login ok, key ' + String(key.private_key_id).slice(0, 4) + '...');   // also checked when there is nothing to send
  let ok = 0;
  try {
    for (const x of list) {
      const live = await fetch(x.url, { method: 'HEAD' }).catch(() => ({ ok: false }));
      if (!live.ok) { console.log('not live yet, next time:', x.url); continue; }
      const r = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok.access_token }, body: JSON.stringify({ url: x.url, type: 'URL_UPDATED' }) });
      if (r.status === 429) { console.log('daily quota used, the rest goes next time'); break; }
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(`Google refused ${x.url} (${r.status}): ${(e.error || {}).message || ''}${r.status === 403 ? ' Add the service account email as Owner in Search Console and enable the Indexing API.' : ''}`); }
      sent[x.id] = x.last; ok++; console.log('sent', x.url);
    }
  } finally { if (ok) fs.writeFileSync(FILE, JSON.stringify(sent, null, 1) + '\n'); }
}
if (require.main === module) main().catch(e => { console.log('::error::' + e.message); process.exitCode = 1; });
module.exports = { todo, assertion };
