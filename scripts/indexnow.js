// Tells Bing and the other IndexNow search engines (Yandex, Seznam, Naver and more) about new and changed pages.
// Started by .github/workflows/indexnow.yml whenever sitemap.xml changes. Google does not use IndexNow: see google-index.js.
// KEY is not a secret: IndexNow wants it public, as the file /<KEY>.txt on the website.
// data/indexnow-sent.json remembers what was sent. Try it without sending: DRY=1 node scripts/indexnow.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), HOST = 'sarthakyojana.in', KEY = 'e63ac96d68e7b217213493c01b3cf395';
const FILE = path.join(ROOT, 'data/indexnow-sent.json'), API = process.env.INDEXNOW_API || 'https://api.indexnow.org/indexnow';
const MAX = 1000;

// a page is sent when it is new in the sitemap or its date there has changed
function todo(xml, sent) {
  return [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
    .map(m => ({ url: m[1].replace(/&amp;/g, '&'), date: m[2] || '-' }))
    .filter(x => x.url.startsWith(`https://${HOST}/`) && sent[x.url] !== x.date).slice(0, MAX);
}
async function main() {
  const sent = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
  const list = todo(fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'), sent);
  console.log(`${list.length} pages to send`);
  if (process.env.DRY) return list.forEach(x => console.log(x.date, x.url));
  if (!list.length) return;
  const keyLocation = `https://${HOST}/${KEY}.txt`, live = [];
  if (!process.env.SKIP_LIVE_CHECK) {
    const k = await fetch(keyLocation);
    if (!k.ok || (await k.text()).trim() !== KEY) throw new Error(`The key file is not live (${k.status}): ${keyLocation}`);
  }
  for (const x of list) {
    const ok = process.env.SKIP_LIVE_CHECK || await fetch(x.url, { method: 'HEAD' }).then(r => r.ok, () => false);
    if (ok) live.push(x); else console.log('not live yet, next time:', x.url);
  }
  if (!live.length) return;
  const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList: live.map(x => x.url) }) });
  if (r.status !== 200 && r.status !== 202) throw new Error(`IndexNow refused (${r.status}): ${(await r.text()).slice(0, 300)}`);
  for (const x of live) sent[x.url] = x.date;
  fs.writeFileSync(FILE, JSON.stringify(sent, null, 1) + '\n');
  console.log(`sent ${live.length} pages, answer ${r.status}`);
}
if (require.main === module) main().catch(e => { console.log('::error::' + e.message); process.exitCode = 1; });
module.exports = { todo };
