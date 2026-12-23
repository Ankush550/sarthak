// ===============================
// SarthakYojana.in Homepage
// assets/js/home.js
// ===============================

// Header & Footer
renderHeader('Home');
renderTicker();
renderFooter();
renderCookieConsent();

const R = "/";

// ===============================
// Quick Links
// ===============================

const qColors = [
  'ql-red','ql-green','ql-purple','ql-navy',
  'ql-teal','ql-orange','ql-olive','ql-maroon',
  'ql-pink','ql-darkblue','ql-brown','ql-darkgreen'
];

document.getElementById("quickGrid").innerHTML =
(JOBS_DATA || []).slice(0,12).map((j,i)=>`
<a href="${itemUrl('job',j.id)}" class="qlink ${qColors[i]}">
${j.title}
</a>
`).join("");


// ===============================
// ROW 1
// ===============================

document.getElementById("row1").innerHTML =

secBox(
"Results",
(RESULTS_DATA || []).map(r=>({
  label:r.title,
  href:itemUrl("result",r.id),
  isNew:r.isNew
})),
R+"pages/results.html"
)

+

secBox(
"Admit Cards",
(ADMIT_CARDS_DATA || []).map(a=>({
  label:a.title,
  href:itemUrl("admit",a.id),   // ✅ FIXED
  isNew:a.isNew
})),
R+"pages/results.html#admit"
)

+

secBox(
"Latest Jobs",
(JOBS_DATA || []).map(j=>({
  label:j.title+(/Posts/.test(j.title)||!j.totalPosts?"":" — "+j.totalPosts+" Posts"),
  href:itemUrl("job",j.id),
  isNew:j.isNew
})),
R+"pages/jobs.html"
)

+

secBox(
"Answer Key",
(ANSWER_KEYS_DATA || []).map(a=>({
  label:a.title,
  href:itemUrl("answer",a.id),
  isNew:a.isNew
})),
R+"pages/results.html#answer"
);


// ===============================
// ROW 3
// ===============================

renderLeftSidebar();
renderRightSidebar();

document.getElementById("row4").innerHTML =

secBox(
"🏥 Govt Schemes",
(SCHEMES_DATA || []).map(s=>({
  label:s.title || s.name,
  href:R+"pages/schemes.html#scheme-"+s.id
})),
R+"pages/schemes.html"
)

+

secBox(
"💰 Scholarship",
(SCHOLARSHIPS_DATA || []).map(s=>({
  label:s.title,
  href:itemUrl("scholarship",s.id),
  isNew:s.isNew
})),
R+"pages/scholarships.html"
)

+

secBox("🌐 State Jobs",
  ["Uttar Pradesh","Rajasthan","Bihar","Maharashtra","Punjab","Gujarat","Jharkhand","Chhattisgarh","Karnataka","Assam","West Bengal","Tamil Nadu","Telangana","Kerala","Delhi"]
  .filter(st=>JOBS_DATA.some(j=>matchState(j,st)))
  .map(st=>({label:st+" Jobs",href:R+"pages/jobs.html?state="+encodeURIComponent(st)})),
R+"pages/jobs.html")

+

secBox("🏢 PSU Jobs",
  JOBS_DATA.filter(j=>matchCategory(j,"PSU"))
  .map(j=>({label:j.title,href:itemUrl("job",j.id),isNew:j.isNew})),
R+"pages/jobs.html?cat=PSU");

// ===============================
// FREE ONLINE TOOLS
// ===============================

const TOOLS_DATA = [
  {title:"Image Resizer", href:R+"tools/image-resizer.html", color:"ql-teal"},
  {title:"JPG to PDF", href:R+"tools/jpg-to-pdf.html", color:"ql-purple"},
  {title:"PDF to JPG", href:R+"tools/pdf-to-jpg.html", color:"ql-orange"},
  {title:"Signature Resizer", href:R+"tools/signature-resizer.html", color:"ql-darkblue"}
];

document.getElementById("toolsGrid").innerHTML =
TOOLS_DATA.map(t=>`
  <a href="${t.href}" class="qlink ${t.color}">${t.title}</a>
`).join("");