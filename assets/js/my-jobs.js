// "Sign up / Sign in" on the home page: shows the open jobs that suit the visitor's qualification.
// There is no server and no password. Name, qualification and state stay in this browser (localStorage "myJobs")
// and are never sent anywhere.
const MY_Q = [['10', '10th'], ['12', '12th'], ['iti', 'ITI'], ['dip', 'Diploma'], ['ba', 'B.A.'], ['bcom', 'B.Com'], ['bsc', 'B.Sc'], ['bca', 'BCA or BBA'], ['be', 'B.E. or B.Tech'], ['pg', 'M.A., M.Com or M.Sc'], ['mba', 'MBA'], ['law', 'Law degree'], ['med', 'Nursing or medical']];
const MY_DEGREES = ['ba', 'bcom', 'bsc', 'bca', 'be', 'pg', 'mba', 'law', 'med'];

// Which qualifications does a job take? A job may carry its own list in "fits", for example "fits": ["10","iti"].
function jobFits(j) {
  if (Array.isArray(j.fits)) return j.fits;
  const t = [j.qualification, j.need, j.needShort].filter(Boolean).join(' ; ').toLowerCase().replace(/post[- ]?graduate/g, 'pgdegree').replace(/engineering (degree|graduate)|(degree|bachelor)[^,;/]{0,12} engineering|\bb\.?e\b\.?|b\.?tech\b/g, ' engdeg ');
  const f = new Set(), has = r => r.test(t);
  // "10th + ITI" needs both, so 10th alone is not enough
  if (has(/\b10th\b|matric|sslc/) && !has(/\b10th[^;,/]{0,40}(\+|and|with)\s*(an? )?iti\b/)) f.add('10');
  if (has(/\b12th\b|plus two|intermediate/)) f.add('12');
  if (has(/\biti\b/)) f.add('iti');
  if (has(/diploma/)) f.add('dip');
  if (has(/engdeg/)) f.add('be');
  if (has(/b\.? ?com\b/)) f.add('bcom');
  if (has(/b\.? ?sc\b/)) f.add('bsc');
  if (has(/\bb\.? ?a\b/)) f.add('ba');
  if (has(/\bbca\b|\bbba\b/)) f.add('bca');
  if (has(/\bmba\b|pgdm/)) f.add('mba');
  if (has(/\bllb\b|\blaw\b/)) f.add('law');
  if (has(/pgdegree|\bm\.? ?(sc|a|com)\b|\bpg\b|master/)) f.add('pg');
  if (has(/nurs|\bgnm\b|mbbs|doctor|medical/)) f.add('med');
  if (has(/\bgraduate\b|any degree/)) MY_DEGREES.forEach(x => f.add(x));
  return [...f];
}

if (typeof document !== 'undefined' && typeof HTMLElement !== 'undefined') (function () {
  const KEY = 'myJobs', line = document.getElementById('myLine'), box = document.getElementById('myJobs');
  if (!line || !box) return;
  const safe = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const load = () => { try { const p = JSON.parse(localStorage.getItem(KEY)); return p && Array.isArray(p.q) && p.q.length ? p : null; } catch (e) { return null; } };
  const save = p => { try { p ? localStorage.setItem(KEY, JSON.stringify(p)) : localStorage.removeItem(KEY); return true; } catch (e) { return false; } };
  let me = load(), daily = null;

  const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other union territory'];

  // full job pages first, then the short list (data/daily-jobs.json) for jobs without a page
  function allJobs() {
    const rows = JOBS_DATA.filter(j => resolveJobStatus(j) !== 'expired').map(j => ({ url: itemUrl('job', j.id), name: shortName(j), posts: postsOf(j), need: j.needShort || j.qualification || '', where: [j.location, j.addressRegion].join(' '), fits: jobFits(j), j }));
    (daily || []).forEach(d => {
      const j = { lastDate: d.last };
      if (daysLeft(j) < 0 || (d.page && rows.some(r => r.url === d.page))) return;
      rows.push({ url: d.page || '/pages/new-jobs.html#' + d.id, name: d.title, posts: d.posts ? d.posts.toLocaleString('en-IN') : '', need: d.need, where: d.state, fits: jobFits(d), j });
    });
    return rows;
  }
  const row = r => `<a href="${safe(r.url)}"><span><strong>${safe(r.name)}</strong><small>${safe([r.posts && r.posts + ' posts', r.need].filter(Boolean).join(', '))}</small></span><em>${dateOf(r.j)}</em></a>`;

  function show() {
    const on = me && me.on;
    line.innerHTML = on ? `<a class="btn-y" href="#myJobs">See my jobs</a><button type="button" class="btn-o" data-my="out">Sign out</button>`
      : `<button type="button" class="btn-d" data-my="open">Sign up / Sign in</button><small>See the jobs for your qualification</small>`;
    box.hidden = !on;
    if (!on) { box.innerHTML = ''; return; }
    const mine = allJobs().filter(r => r.fits.some(x => me.q.includes(x))).sort((a, b) => daysLeft(a.j) - daysLeft(b.j));
    const near = me.state ? mine.filter(r => r.where.includes(me.state) || /all india/i.test(r.where)) : [], rest = mine.filter(r => !near.includes(r));
    const list = (rs, n) => `<div class="rest">${rs.slice(0, n).map(row).join('')}</div>` + (rs.length > n ? `<details><summary>${rs.length - n} more</summary><div class="rest">${rs.slice(n).map(row).join('')}</div></details>` : '');
    box.innerHTML = `<h2 class="big">${me.name ? 'Jobs for ' + `<span class="notranslate" translate="no">${safe(me.name)}</span>` : 'Jobs for you'}</h2>
<p>${safe(MY_Q.filter(q => me.q.includes(q[0])).map(q => q[1]).join(', '))}${me.state ? ' | ' + safe(me.state) : ''} <button type="button" class="lnk" data-my="edit">Change</button></p>
${near.length ? `<h3>In ${safe(me.state)} and all India</h3>${list(near, 8)}` : ''}
${rest.length ? `${me.state ? `<h3>In other places</h3>` : ''}${list(rest, 8)}` : ''}
${mine.length ? '' : '<p>No open job matches right now. New jobs are added every day, so look again tomorrow.</p>'}
<p class="my-note">Matched by qualification only. Some jobs also need a certain subject, age, experience or residence, so read the official notice before you apply. <a href="/pages/new-jobs.html">See all new jobs</a></p>`;
  }

  const dlg = document.createElement('dialog');
  dlg.className = 'my-dlg'; dlg.setAttribute('aria-labelledby', 'myHead');
  document.body.appendChild(dlg);
  const X = '<button type="button" class="x" data-my="close" aria-label="Close">&times;</button>';
  function form(edit) {
    const p = edit && me || { name: '', q: [], state: '' };
    dlg.innerHTML = `${X}<form><h2 id="myHead">${edit ? 'Change my details' : 'Sign up'}</h2>
<p>Free. No password, mobile number or email needed.</p>
<label>Your name (you can leave it empty)<input name="name" maxlength="40" autocomplete="given-name" value="${safe(p.name)}"></label>
<fieldset><legend>What have you passed? Choose all that apply.</legend><div class="my-q">${MY_Q.map(q => `<label><input type="checkbox" name="q" value="${q[0]}"${p.q.includes(q[0]) ? ' checked' : ''}><span>${q[1]}</span></label>`).join('')}</div><p class="err" role="alert" hidden>Choose at least one qualification.</p></fieldset>
<label>Your state<select name="state"><option value="">Any state</option>${STATES.map(s => `<option value="${s}"${p.state === s ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
<button class="btn-y">${edit ? 'Save' : 'Sign up and see my jobs'}</button>
<small>These details are saved only in this browser on this device. We do not receive them. On another phone you have to fill them in again.</small>
${edit ? '<button type="button" class="lnk" data-my="delete">Delete my details</button>' : ''}</form>`;
    if (!dlg.open) dlg.showModal();
  }
  function open() {
    if (!me) return form();
    dlg.innerHTML = `${X}<h2 id="myHead">Sign in</h2><p>Your details are saved on this device.</p>
<button type="button" class="btn-y" data-my="in">Continue${me.name ? ` as <span class="notranslate" translate="no">&nbsp;${safe(me.name)}</span>` : ''}</button>
<button type="button" class="btn-o" data-my="new">Sign up as someone else</button>
<button type="button" class="lnk" data-my="delete">Delete my details</button>`;
    dlg.showModal();
  }
  function enter(p) {
    me = Object.assign({}, p, { on: true });
    const kept = save(me);
    if (dlg.open) dlg.close();
    show();
    if (!kept) box.insertAdjacentHTML('beforeend', '<p class="my-note">Your browser does not allow saving, so these details will be gone when you close the page.</p>');
    box.scrollIntoView();
    more();
  }
  function more() {                // the short list is loaded only for people who are signed in
    if (daily) return;
    fetch('/data/daily-jobs.json').then(r => r.ok ? r.json() : []).then(d => { daily = d; show(); }).catch(() => {});
  }
  const act = {
    open, close: () => dlg.close(), edit: () => form(true), new: () => form(), in: () => enter(me),
    out: () => { me.on = false; save(me); show(); },
    delete: () => { me = null; save(null); if (dlg.open) dlg.close(); show(); }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-my]');
    if (b) act[b.dataset.my](); else if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('change', e => { if (e.target.name === 'q') dlg.querySelector('.err').hidden = true; });
  dlg.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target), q = d.getAll('q');
    if (!q.length) { const er = dlg.querySelector('.err'); er.hidden = false; er.scrollIntoView({ block: 'center' }); return; }
    enter({ name: String(d.get('name')).trim(), q, state: d.get('state') });
  });
  show();
  if (me && me.on) more();
})();
