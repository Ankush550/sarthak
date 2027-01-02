// Pages whose facts were not checked with the official notice do not belong on the live site (AdSense "Low value content", January 2027).
//   node scripts/drafts.js            moves every entry with the "Please note: we could not open the official notice" paragraph, and every closed job, off the site
//   node scripts/drafts.js back <id>  brings one draft back; do this only after every fact was checked with the official notice, and take the note out
// Unchecked pages go to data/drafts.json (not published, see _config.yml) and stay in the short list. Closed jobs are deleted.
// data/gone.json remembers every address taken off, so that 404.html can lead a visitor to the right list.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), f = x => path.join(ROOT, x), read = x => fs.readFileSync(f(x), 'utf8');
const json = (x, d) => (fs.existsSync(f(x)) ? JSON.parse(read(x)) : d), save = (x, o) => fs.writeFileSync(f(x), JSON.stringify(o, null, 1) + '\n');
const KINDS = { job: ['jobs', 'jobs', 'job', 'JOBS_DATA', 'JOB_CONTENT'], admit: ['admit-card', 'admit-card', 'admit-card', 'ADMIT_CARDS_DATA', 'ADMIT_CARD_CONTENT'], result: ['result', 'result', 'result', 'RESULTS_DATA', 'RESULT_CONTENT'], answer: ['answer-key', 'answerkey', 'answerkey', 'ANSWER_KEYS_DATA', 'ANSWER_KEY_CONTENT'] };
const LISTS = /^(admit-cards-out|results|answer-keys)-[a-z-]*20\d\d$/;       // tables of links, they stay
const NOTE = /<strong>Please note:<\/strong>\s*we could not open/i;
const drafts = json('data/drafts.json', {}), gone = json('data/gone.json', {});
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
// one object of the data array / one block of the content file, as text
const objRe = id => new RegExp(`^( *)\\{\\n *"id": "${id}",[\\s\\S]*?^\\1\\}(,?)\\n`, 'm'), blockRe = (v, id) => new RegExp(`^${v}\\["${id}"\\]\\s*=\\s*\`[\\s\\S]*?^\`;\\n?`, 'm');
const [, , cmd, one] = process.argv;
if (cmd === 'back') {
  const d = drafts[one]; if (!d) throw new Error('no draft ' + one);
  const [, dataF, conF, arr, con] = KINDS[d.kind];
  if (NOTE.test(d.content)) console.log('The note is still in the text: check every fact with the official notice, then take it out.');
  fs.writeFileSync(f(`assets/js/${dataF}-data.js`), read(`assets/js/${dataF}-data.js`).replace(`const ${arr} = [\n`, m => m + d.data.replace(/,?\n$/, ',\n')));
  const c = read(`assets/js/${conF}-content.js`), i = c.search(new RegExp(`^${con}\\["`, 'm'));
  fs.writeFileSync(f(`assets/js/${conF}-content.js`), c.slice(0, i) + d.content.replace(/\n?$/, '\n') + c.slice(i));
  delete drafts[one]; delete gone[`/${KINDS[d.kind][0]}/${one}.html`];
  save('data/drafts.json', drafts); save('data/gone.json', gone); console.log('back:', one, '- put "page" into data/daily-jobs.json again'); return;
}
const daily = json('data/daily-jobs.json', []), n = {};
for (const [kind, [dir, dataF, conF, arr, con]] of Object.entries(KINDS)) {
  let data = read(`assets/js/${dataF}-data.js`), content = read(`assets/js/${conF}-content.js`);
  const ids = vm.runInNewContext(data.replace(`const ${arr}`, `var ${arr}`) + `;${arr}.map(x=>[x.id,x.lastDate||''])`, { module: {}, window: {} });
  for (const [id, last] of ids) {
    const b = (content.match(blockRe(con, id)) || [''])[0], note = NOTE.test(b) && !LISTS.test(id), closed = kind === 'job' && /^20\d\d-\d\d-\d\d/.test(last) && last.slice(0, 10) < today;
    if (!note && !closed) continue;
    const o = data.match(objRe(id)); if (!o) { console.log('not found as text, left in place:', id); continue; }
    if (note && !closed) drafts[id] = { kind, taken: today, data: o[0], content: b };
    data = data.replace(o[0], () => ''); content = content.replace(b, () => '');
    const url = `/${dir}/${id}.html`, row = daily.find(x => x.page === url);
    gone[url] = kind === 'job' ? '/pages/new-jobs.html' + (row ? '#' + row.id : '') : '/pages/results.html' + { admit: '#admit', answer: '#answer', result: '' }[kind];
    if (row) delete row.page;
    n[kind + (note && !closed ? ' draft' : ' closed')] = (n[kind + (note && !closed ? ' draft' : ' closed')] || 0) + 1;
  }
  data = data.replace(/,(\s*\];)/, '$1');
  if (data !== read(`assets/js/${dataF}-data.js`)) { fs.writeFileSync(f(`assets/js/${dataF}-data.js`), data); fs.writeFileSync(f(`assets/js/${conF}-content.js`), content); }
}
for (const id of Object.keys(drafts)) { const m = drafts[id].data.match(/"lastDate": "(20\d\d-\d\d-\d\d)/); if (m && m[1] < today) delete drafts[id]; }
save('data/drafts.json', drafts); save('data/gone.json', gone);
if (Object.keys(n).length) fs.writeFileSync(f('data/daily-jobs.json'), JSON.stringify(daily, null, (read('data/daily-jobs.json').match(/\n( +)"/) || [, ' '])[1].length > 2 ? 2 : 1) + '\n');
console.log(n);
