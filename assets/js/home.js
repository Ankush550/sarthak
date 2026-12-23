// SarthakYojana.in homepage. The lists come from the data files.
renderHeader('Home');
renderFooter();
renderCookieConsent();

const put = (id, html) => { document.getElementById(id).innerHTML = html; };
const line = (type, x) => `<a href="${itemUrl(type, x.id)}">${x.title}</a>`;
const guideLines = sec => GUIDES_DATA.filter(g => g.sec === sec).map(g => line('guide', g)).join('');
const openJobs = bySoon(JOBS_DATA.filter(j => resolveJobStatus(j) !== 'expired'));

// the board, with qualification buttons
const LEVELS = { '10वीं': /10th/i, '12वीं': /12th|10\+2/i, 'ITI': /\bITI\b/, 'डिप्लोमा': /diploma/i, 'ग्रेजुएट': /graduate|degree|\bB\.|\bM\.|MBA|LLB|\bPG|master|\bCA\b/i };
function pickLevel(name) {
  put('levels', ['सभी', ...Object.keys(LEVELS)].map(n => `<button type="button" aria-pressed="${n === name}" onclick="pickLevel('${n}')">${n}</button>`).join(''));
  const list = LEVELS[name] ? openJobs.filter(j => LEVELS[name].test(j.qualification || '')) : openJobs.slice(0, 10);
  put('homeJobs', list.map(j => jobRow(j)).join('') || '<p class="empty">अभी इस योग्यता की कोई खुली भर्ती नहीं है।</p>');
}
pickLevel('सभी');
put('allJobs', `सभी ${openJobs.length} नौकरियाँ देखें`);

put('homeAdmit', ADMIT_CARDS_DATA.slice(0, 5).map(x => line('admit', x)).join(''));
put('homeResult', RESULTS_DATA.slice(0, 5).map(x => line('result', x)).join(''));
put('homeAnswer', ANSWER_KEYS_DATA.slice(0, 5).map(x => line('answer', x)).join(''));
put('homeForm', guideLines('form'));
put('homeAi', guideLines('ai'));
put('homeApp', guideLines('app'));
put('homeSchemes', SCHEMES_DATA.slice(0, 5).map(s => `<a href="/pages/schemes.html#scheme-${s.id}">${s.title || s.name}</a>`).join(''));
put('homeStates', ['Uttar Pradesh', 'Rajasthan', 'Bihar', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Haryana', 'Gujarat', 'Jharkhand', 'Chhattisgarh', 'Karnataka', 'Assam', 'West Bengal', 'Tamil Nadu', 'Telangana', 'Kerala', 'Delhi']
  .filter(st => openJobs.some(j => matchState(j, st))).map(st => `<a href="/pages/jobs.html?state=${encodeURIComponent(st)}">${st}</a>`).join(''));
