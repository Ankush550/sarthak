// "Sign up / Sign in" on the home page: shows the open jobs that suit the visitor's qualification.
// With an account: Firebase (project sarthak-yojana) keeps the sign-in, and the details are in Firestore, jobUsers/<user id>.
// Who may read them is decided by scripts/firestore.rules. Without an account the details stay in this browser only
// (localStorage "myJobs"). Firebase is loaded only when somebody opens the box or is signed in.
// The values in FB are not secret: every Firebase website shows them. Never put a service account key here.
const FB = { apiKey: 'AIzaSyAZK0Bgi2c0xyeW3AsQGCvuJmEQLMjXw60', authDomain: 'sarthak-yojana.firebaseapp.com', projectId: 'sarthak-yojana', appId: '1:415549619039:web:9d119879d78ee17ed1d4ea' };
const CONSENT = '2026-12';          // change this when the privacy text for accounts changes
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
    line.innerHTML = on ? `<a class="btn-y" href="#myJobs">See my jobs</a>`
      : `<button type="button" class="btn-d" data-my="open">Sign up / Sign in</button><small>See the jobs for your qualification</small>`;
    const top = document.querySelector('.acc'); if (top) top.textContent = on ? 'My jobs' : 'Sign up / Sign in';
    box.hidden = !on;
    if (!on) { box.innerHTML = ''; return; }
    const mine = allJobs().filter(r => r.fits.some(x => me.q.includes(x))).sort((a, b) => daysLeft(a.j) - daysLeft(b.j));
    const near = me.state ? mine.filter(r => r.where.includes(me.state) || /all india/i.test(r.where)) : [], rest = mine.filter(r => !near.includes(r));
    const list = (rs, n) => `<div class="rest">${rs.slice(0, n).map(row).join('')}</div>` + (rs.length > n ? `<details><summary>${rs.length - n} more</summary><div class="rest">${rs.slice(n).map(row).join('')}</div></details>` : '');
    box.innerHTML = `<h2 class="big">${me.name ? 'Jobs for ' + `<span class="notranslate" translate="no">${safe(me.name)}</span>` : 'Jobs for you'}</h2>
<p>${safe(MY_Q.filter(q => me.q.includes(q[0])).map(q => q[1]).join(', '))}${me.state ? ' | ' + safe(me.state) : ''} <button type="button" class="lnk" data-my="edit">Change</button> <button type="button" class="lnk" data-my="out">Sign out</button></p>
${me.uid ? (me.check ? `<p class="my-note">We sent a link to <span class="notranslate" translate="no">${safe(me.email)}</span>. Open it to confirm your email.</p>` : '') : '<p class="my-note">Saved only on this device. <button type="button" class="lnk" data-my="up">Create an account</button> to see your jobs on any phone.</p>'}
${near.length ? `<h3>In ${safe(me.state)} and all India</h3>${list(near, 8)}` : ''}
${rest.length ? `${me.state ? `<h3>In other places</h3>` : ''}${list(rest, 8)}` : ''}
${mine.length ? '' : '<p>No open job matches right now. New jobs are added every day, so look again tomorrow.</p>'}
<p class="my-note">Matched by qualification only. Some jobs also need a certain subject, age, experience or residence, so read the official notice before you apply. <a href="/pages/new-jobs.html">See all new jobs</a></p>`;
  }

  const dlg = document.createElement('dialog');
  dlg.className = 'my-dlg'; dlg.setAttribute('aria-labelledby', 'myHead');
  document.body.appendChild(dlg);
  const X = '<button type="button" class="x" data-my="close" aria-label="Close">&times;</button>';
  const ERR = '<p class="err" role="alert" hidden></p>';
  const AGREE = `<label class="tick"><input type="checkbox" name="agree"><span>I am 18 or older. I agree that SarthakYojana.in saves my email and the details I fill in, to show me jobs that suit me. <a href="/pages/privacy-policy.html#account" target="_blank">Privacy policy</a></span></label>`;
  const paint = html => { dlg.innerHTML = X + html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
  const fail = text => { const e = dlg.querySelector('.err'); if (e) { e.textContent = text; e.hidden = false; e.scrollIntoView({ block: 'center' }); } };
  const busy = on => dlg.querySelectorAll('button:not(.x)').forEach(b => { b.disabled = on; });

  // ---- Firebase
  let sdk = null, agreed = false, cloud = null;      // cloud: the saved details of the signed-in person
  const fb = () => sdk || (sdk = import('/assets/js/firebase-12.19.0.js').then(async F => {
    const app = F.initializeApp(FB);
    const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
    await auth.authStateReady();
    return { F, auth, ref: uid => F.doc(F.getFirestore(app), 'jobUsers', uid) };
  }).catch(e => { sdk = null; throw e; }));
  const SAY = {
    'auth/email-already-in-use': 'This email already has an account. Choose Sign in.', 'auth/invalid-email': 'This email address does not look right.',
    'auth/invalid-credential': 'Email or password is wrong.', 'auth/wrong-password': 'Email or password is wrong.', 'auth/user-not-found': 'Email or password is wrong.',
    'auth/weak-password': 'Use a password of at least 8 letters or numbers.', 'auth/password-does-not-meet-requirements': 'Use a longer password with letters and numbers.',
    'auth/too-many-requests': 'Too many tries. Please wait a few minutes.', 'auth/popup-blocked': 'Your browser stopped the Google window. Allow pop-ups for this site and try again.',
    'auth/user-mismatch': 'That is a different Google account. Choose the one you signed up with.', 'auth/network-request-failed': 'No internet connection. Please try again.', 'auth/user-disabled': 'This account has been stopped. Please contact us.'
  };
  async function run(work) {        // one job at a time, with a clear message if it fails
    busy(true);
    try { await work(await fb()); } catch (e) {
      if (!/popup-closed|cancelled-popup/.test(e.code || '')) { console.warn('sign-in:', e.code || e.message); fail(SAY[e.code] || 'This did not work. Please try again a little later.'); }
    }
    busy(false);
  }
  async function welcome(user) {    // after sign-in: open the saved details, or ask for them the first time
    const { F, ref } = await fb(), d = await F.getDoc(ref(user.uid));
    if (!d.exists()) return form();
    cloud = d.data(); agreed = false;
    enter({ uid: user.uid, email: user.email, name: cloud.name, q: cloud.q, state: cloud.state, check: !user.emailVerified });
  }

  // ---- the boxes
  function account(up) {
    paint(`<form data-f="${up ? 'up' : 'in'}"><h2 id="myHead">${up ? 'Sign up' : 'Sign in'}</h2>
<p>${up ? 'Free. See the jobs for your qualification on any phone.' : 'Welcome back.'}</p>
${up ? AGREE : ''}<button type="button" class="btn-o" data-my="google">Continue with Google</button>
<p class="or">or use your email</p>
<label>Email<input type="email" name="email" autocomplete="email" required></label>
<label>Password${up ? ' (at least 8 letters or numbers)' : ''}<input type="password" name="pass" autocomplete="${up ? 'new-password' : 'current-password'}"${up ? ' minlength="8"' : ''} required></label>
${ERR}<button class="btn-y">${up ? 'Sign up' : 'Sign in'}</button>
${up ? '' : '<button type="button" class="lnk" data-my="forgot">Forgot password?</button>'}
<p class="swap">${up ? 'Already have an account?' : 'New here?'} <button type="button" class="lnk" data-my="${up ? 'signin' : 'up'}">${up ? 'Sign in' : 'Sign up'}</button></p>
<button type="button" class="lnk" data-my="local">Use without an account</button></form>`);
    fb().catch(() => {});           // ready before the click, or phones block the Google window
  }
  function forgot() {
    paint(`<form data-f="forgot"><h2 id="myHead">Forgot password</h2><p>We will send you a link to set a new password.</p>
<label>Email<input type="email" name="email" autocomplete="email" required></label>${ERR}<button class="btn-y">Send the link</button>
<button type="button" class="lnk" data-my="signin">Back to sign in</button></form>`);
  }
  function form(local) {            // the details: of the account, or only for this device
    const old = local ? me : cloud || me, p = Object.assign({ name: '', q: [], state: '', phone: '' }, old), first = local ? !me : !cloud;
    paint(`<form data-f="${local ? 'local' : 'cloud'}"><h2 id="myHead">${first ? (local ? 'Use without an account' : 'One last step') : 'Change my details'}</h2>
<p>${local ? 'No email, password or mobile number needed.' : 'Tell us what you have passed, and we show the jobs that fit.'}</p>
<label>Your name (you can leave it empty)<input name="name" maxlength="40" autocomplete="given-name" value="${safe(p.name)}"></label>
<fieldset><legend>What have you passed? Choose all that apply.</legend><div class="my-q">${MY_Q.map(q => `<label><input type="checkbox" name="q" value="${q[0]}"${p.q.includes(q[0]) ? ' checked' : ''}><span>${q[1]}</span></label>`).join('')}</div></fieldset>
<label>Your state<select name="state"><option value="">Any state</option>${STATES.map(s => `<option value="${s}"${p.state === s ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
${local ? '' : `<label>Mobile number (you can leave it empty)<input type="tel" name="phone" inputmode="numeric" maxlength="17" autocomplete="tel-national" value="${safe(p.phone)}"><small>Only for job alerts, if we start them. We never ask for an OTP or money.</small></label>`}
${!local && first && !agreed ? AGREE : ''}${ERR}<button class="btn-y">${first ? 'See my jobs' : 'Save'}</button>
${local ? '<small>These details are saved only in this browser on this device. We do not receive them. On another phone you have to fill them in again.</small>' : ''}
${local ? (me ? '<button type="button" class="lnk" data-my="delete">Delete my details</button>' : '') : `<button type="button" class="lnk" data-my="remove">Delete my account</button>`}</form>`);
  }
  async function remove() {         // Firebase wants a fresh sign-in before it deletes an account
    const { auth } = await fb(), u = auth.currentUser;
    if (!u) return account(false);
    const byPass = u.providerData.some(x => x.providerId === 'password');
    paint(`<form data-f="remove"><h2 id="myHead">Delete my account</h2><p>Your sign-in, email, qualification, state and mobile number will be deleted. This cannot be undone.</p>
${byPass ? '<label>Your password<input type="password" name="pass" autocomplete="current-password" required></label>' : '<p>Google will ask you to choose your account once more.</p>'}${ERR}
<button class="btn-y">Delete for ever</button><button type="button" class="btn-o" data-my="close">Keep my account</button></form>`);
  }
  function back() {                 // signed out on this device, details kept here (no account)
    paint(`<h2 id="myHead">Sign in</h2><p>Your details are saved on this device.</p>
<button type="button" class="btn-y" data-my="in">Continue${me.name ? ` as <span class="notranslate" translate="no">&nbsp;${safe(me.name)}</span>` : ''}</button>
<button type="button" class="btn-o" data-my="up">Create an account</button>
<button type="button" class="lnk" data-my="signin">I have an account</button>
<button type="button" class="lnk" data-my="delete">Delete my details</button>`);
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
  const clear = () => { me = cloud = null; agreed = false; save(null); if (dlg.open) dlg.close(); show(); };
  function more() {                // the short list is loaded only for people who are signed in
    if (daily) return;
    fetch('/data/daily-jobs.json').then(r => r.ok ? r.json() : []).then(d => { daily = d; show(); }).catch(() => {});
  }
  const ticked = () => { const t = dlg.querySelector('[name=agree]'); if (t && !t.checked) { fail('Please tick the box about your age and your details first.'); return false; } if (t) agreed = true; return true; };
  const act = {
    open: () => {
      if (me) return back();
      account(true);               // signed in earlier but the details were never filled in: go on from there
      fb().then(({ auth }) => { if (auth.currentUser && !me && dlg.open) run(() => welcome(auth.currentUser)); }).catch(() => {});
    }, up: () => account(true), signin: () => account(false), local: () => form(true), forgot,
    close: () => dlg.close(), in: () => enter(me), delete: clear,
    google: () => { if (ticked()) run(async ({ F, auth }) => welcome((await F.signInWithPopup(auth, new F.GoogleAuthProvider())).user)); },
    edit: async () => {
      if (!me.uid) return form(true);
      paint('<h2 id="myHead">Change my details</h2><p>Opening...</p>' + ERR);
      run(async ({ F, auth, ref }) => {
        if (!auth.currentUser) { clear(); return account(false); }
        const d = await F.getDoc(ref(auth.currentUser.uid)); cloud = d.exists() ? d.data() : null; form();
      });
    },
    remove: () => run(remove),
    out: () => { if (!me.uid) { me.on = false; save(me); return show(); } clear(); fb().then(({ F, auth }) => F.signOut(auth)).catch(() => {}); }
  };
  const top = () => { document.getElementById('site-nav').classList.remove('on'); if (me && me.on) box.scrollIntoView(); else act.open(); };
  document.addEventListener('click', e => {
    if (e.target.closest('.acc')) { e.preventDefault(); return top(); }
    const b = e.target.closest('[data-my]');
    if (b) act[b.dataset.my](); else if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('change', () => { const e = dlg.querySelector('.err'); if (e) e.hidden = true; });
  dlg.addEventListener('submit', e => {
    e.preventDefault();
    const kind = e.target.dataset.f, d = new FormData(e.target), v = k => String(d.get(k) || '').trim(), pass = String(d.get('pass') || '');
    if (kind === 'up' && ticked()) run(async ({ F, auth }) => {
      const u = (await F.createUserWithEmailAndPassword(auth, v('email'), pass)).user;
      F.sendEmailVerification(u).catch(() => {});
      cloud = null; form();
    });
    if (kind === 'in') run(async ({ F, auth }) => welcome((await F.signInWithEmailAndPassword(auth, v('email'), pass)).user));
    if (kind === 'forgot') run(async ({ F, auth }) => {
      await F.sendPasswordResetEmail(auth, v('email')).catch(x => { if (x.code !== 'auth/user-not-found') throw x; });
      paint('<h2 id="myHead">Check your email</h2><p>If this email has an account, a link to set a new password is on its way. Look in the spam folder too.</p><button type="button" class="btn-y" data-my="signin">Back to sign in</button>');
    });
    if (kind === 'remove') run(async ({ F, auth, ref }) => {
      const u = auth.currentUser;
      if (pass) await F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, pass)); else await F.reauthenticateWithPopup(u, new F.GoogleAuthProvider());
      await F.deleteDoc(ref(u.uid)); await F.deleteUser(u); clear();
    });
    if (kind === 'local' || kind === 'cloud') {
      const p = { name: v('name'), q: d.getAll('q'), state: v('state') }, phone = v('phone').replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, '');
      if (!p.q.length) return fail('Choose at least one qualification.');
      if (kind === 'local') return enter(p);
      if (phone && !/^[6-9]\d{9}$/.test(phone)) return fail('Write a 10-digit mobile number, or leave it empty.');
      if (!ticked()) return;
      run(async ({ F, auth, ref }) => {
        const u = auth.currentUser, now = F.serverTimestamp();
        if (!u) return account(false);
        await F.setDoc(ref(u.uid), Object.assign({}, p, { phone, email: u.email, updatedAt: now }, cloud ? {} : { consent: CONSENT, consentAt: now, createdAt: now }), { merge: true });
        cloud = Object.assign({}, p, { phone });
        enter(Object.assign({}, p, { uid: u.uid, email: u.email, check: !u.emailVerified }));
      });
    }
  });
  show();
  if (me && me.on) more();
  if (location.hash === '#account') { history.replaceState(null, '', location.pathname); top(); }   // came from another page
  // signed in with an account: take over changes made on another phone
  if (me && me.on && me.uid) fb().then(async ({ F, auth, ref }) => {
    const u = auth.currentUser;
    if (!u || u.uid !== me.uid) return clear();
    const d = await F.getDoc(ref(u.uid));
    if (!d.exists() || !me) return;
    const c = d.data(), n = { uid: u.uid, email: u.email, name: c.name, q: c.q, state: c.state, check: !u.emailVerified, on: true };
    if (JSON.stringify(n) !== JSON.stringify(me)) { me = n; save(me); show(); }
  }).catch(() => {});
})();
