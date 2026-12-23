// SarthakYojana.in homepage. The lists come from the data files.
renderHeader('Home');
renderFooter();
renderCookieConsent();

const put = (id, html) => { document.getElementById(id).innerHTML = html; };
const line = (type, x) => `<a href="${itemUrl(type, x.id)}">${x.title}</a>`;
const guideLines = sec => GUIDES_DATA.filter(g => g.sec === sec).map(g => line('guide', g)).join('');
const openJobs = bySoon(JOBS_DATA.filter(j => resolveJobStatus(j) !== 'expired'));

// four jobs with a drawing, each of a different kind, then the ones that close first
const kinds = ['railway', 'bank', 'police', 'navy', 'medical', 'factory', 'science', 'office', 'law', 'farm'];
const top4 = kinds.map(k => { const m = openJobs.filter(j => jobPic(j) === k && j.totalPosts); return m.find(j => j.title.toLowerCase().includes(k)) || m[0]; }).filter(Boolean).slice(0, 4);
put('homeCards', top4.map(j => `<a href="${itemUrl('job', j.id)}">${picSvg(jobPic(j))}<span><strong>${shortName(j)}</strong><small>${j.needShort || j.qualification || ''}</small><i><b>${postsOf(j)} posts</b><em>${dateOf(j)}</em></i></span></a>`).join(''));
put('homeJobs', openJobs.filter(j => !top4.includes(j)).slice(0, 8).map(j => `<a href="${itemUrl('job', j.id)}"><span><strong>${shortName(j)}</strong><small>${[postsOf(j) && postsOf(j) + ' posts', j.needShort].filter(Boolean).join(', ')}</small></span><em>${dateOf(j)}</em></a>`).join(''));
put('allJobs', `All ${openJobs.length} jobs`);

put('homeAdmit', ADMIT_CARDS_DATA.slice(0, 5).map(x => line('admit', x)).join(''));
put('homeResult', RESULTS_DATA.slice(0, 5).map(x => line('result', x)).join(''));
put('homeAnswer', ANSWER_KEYS_DATA.slice(0, 5).map(x => line('answer', x)).join(''));
put('homeForm', guideLines('form'));
put('homeAi', guideLines('ai'));
put('homeApp', guideLines('app'));
put('homeSchemes', SCHEMES_DATA.slice(0, 5).map(s => `<a href="/pages/schemes.html#scheme-${s.id}">${s.title || s.name}</a>`).join(''));
put('homeStates', ['Uttar Pradesh', 'Rajasthan', 'Bihar', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Haryana', 'Gujarat', 'Jharkhand', 'Chhattisgarh', 'Karnataka', 'Assam', 'West Bengal', 'Tamil Nadu', 'Telangana', 'Kerala', 'Delhi']
  .filter(st => openJobs.some(j => matchState(j, st))).map(st => `<a href="/pages/jobs.html?state=${encodeURIComponent(st)}">${st}</a>`).join(''));
