// SarthakYojana.in homepage. The lists come from the data files.
renderHeader('Home');
renderFooter();
renderCookieConsent();

const put = (id, html) => { document.getElementById(id).innerHTML = html; };
const line = (type, x, small) => `<a href="${itemUrl(type, x.id)}">${x.title}${small ? `<small>${small}</small>` : ''}</a>`;
const openJobs = JOBS_DATA.filter(j => resolveJobStatus(j) !== 'expired');

// closing soon: up to three forms that end within ten days, else the next two
const byDate = openJobs.filter(j => daysLeft(j) !== null).sort((a, b) => daysLeft(a) - daysLeft(b));
const near = byDate.filter(j => daysLeft(j) <= 10).slice(0, 3);
put('soon', (near.length ? near : byDate.slice(0, 2)).map(j => {
  const n = daysLeft(j), d = lastDateOf(j);
  return `<a href="${itemUrl('job', j.id)}"><span class="n"><b>${n || 'आज'}</b>${n ? 'दिन बाकी' : 'आखिरी दिन'}</span><span><strong>${shortName(j)}</strong><small>${j.totalPosts ? Number(j.totalPosts).toLocaleString('en-IN') + ' पद, ' : ''}${d.getDate()} ${HI_MONTH[d.getMonth()]} तक</small></span></a>`;
}).join(''));

// jobs with qualification buttons
const LEVELS = { '10वीं': /10th/i, '12वीं': /12th|10\+2/i, 'ITI': /\bITI\b/, 'डिप्लोमा': /diploma/i, 'ग्रेजुएट': /graduate|degree|\bB\.|\bM\.|MBA|LLB|\bPG|master|\bCA\b/i };
function pickLevel(name) {
  put('levels', ['सभी', ...Object.keys(LEVELS)].map(n => `<button type="button" aria-pressed="${n === name}" onclick="pickLevel('${n}')">${n}</button>`).join(''));
  const list = LEVELS[name] ? openJobs.filter(j => LEVELS[name].test(j.qualification || '')) : openJobs.slice(0, 8);
  put('homeJobs', list.map(j => jobRow(j)).join('') || '<p class="empty">अभी इस योग्यता की कोई खुली भर्ती नहीं है।</p>');
}
pickLevel('सभी');
put('allJobs', `सभी ${openJobs.length} नौकरियाँ देखें`);

put('homeAdmit', ADMIT_CARDS_DATA.slice(0, 5).map(x => line('admit', x)).join(''));
put('homeResult', RESULTS_DATA.slice(0, 5).map(x => line('result', x)).join(''));
put('homeAnswer', ANSWER_KEYS_DATA.slice(0, 5).map(x => line('answer', x)).join(''));

put('homeGuides', Object.keys(GUIDE_SECTIONS).map(k => `<div class="box"><h3><a href="/pages/${GUIDE_SECTIONS[k].page}">${GUIDE_SECTIONS[k].title.split(':')[0]}</a></h3>${GUIDES_DATA.filter(g => g.sec === k).map(g => `<a href="${itemUrl('guide', g.id)}">${g.title}</a>`).join('')}</div>`).join(''));

put('homeStates', ['Uttar Pradesh', 'Rajasthan', 'Bihar', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Haryana', 'Gujarat', 'Jharkhand', 'Chhattisgarh', 'Karnataka', 'Assam', 'West Bengal', 'Tamil Nadu', 'Telangana', 'Kerala', 'Delhi']
  .filter(st => openJobs.some(j => matchState(j, st))).map(st => `<a href="/pages/jobs.html?state=${encodeURIComponent(st)}">${st}</a>`).join(''));
put('homeSchemes', SCHEMES_DATA.slice(0, 6).map(s => `<a href="/pages/schemes.html#scheme-${s.id}">${s.title || s.name}</a>`).join(''));
