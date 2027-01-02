# Adding a new job or admit card

## First of all: AdSense said "Low value content" (2 January 2027). These rules win over everything below and over every stored task

Ankush sent the AdSense message on 2 January 2027 (next review possible from 8 January 2027) and said: do whatever is needed so that AdSense approves the website.

1. **A full page only if the official notice itself was read.** No page with the "Please note: we could not open the official notice" paragraph any more, for no kind of page. Such a job goes into the short list only (`data/daily-jobs.json`, with the sentence at the end of `note`), an exam becomes a row in its list page.
2. **At most 3 new full pages a day, all runs and all kinds together** (count today's `datePosted` in the four data files first). Choose those that help the most people. A page must hold something that the notice does not say by itself: a worked example, a comparison, an answer to a real question. At least 700 words.
3. **Time that is left goes into old pages**, not into new ones: read the official notice of a draft in `data/drafts.json` (104 pages taken off on 2 January 2027), correct every fact, take out the note, bring it to 700 words, then `node scripts/drafts.js back <id>` and put `"page"` into the short list. This counts as one of the 3.
4. **Run `node scripts/drafts.js` before every build.** It takes unchecked pages and closed jobs off the site and remembers the old addresses in `data/gone.json`, so that `404.html` leads visitors to the list.
5. **Ad code** stands only on pages with at least 450 words that are open for Google, on guides, on the schemes page and on the home page. Never put it on lists, state pages, tools, About, Contact or 404.
6. No blocks of keywords ("UPSC, SSC, IBPS, RRB ... 2027") on any page.


Everything on the website is in simple English, for readers in all of India.

1. **Facts.** For a full page, a listing site may only be used to learn that a job exists (for the short list see "When the official notice cannot be opened"). Take every date, number, fee and rule from the official notification or official website. If one cannot be confirmed there, say so on the page or leave it out. Never copy sentences, tables' wording or pictures from another site.
2. **`assets/js/jobs-data.js`**: add an object at the top of `JOBS_DATA`, same fields as the first one there: `id` (lower case, hyphens), `shortName` (short, for the home page), `needShort` (qualification in a few words), `title`, `organization`, `image`, `totalPosts`, `lastDate` (YYYY-MM-DD), `lastDateDisplay`, `datePosted`, `qualification`, `ageLimit`, `fee`, `description`, `category`, links, and so on. Leave out what is not known.
   For Google Jobs (Search Console warning of 29 December 2026) also add, whenever the notice gives them: `salaryMin` and `salaryMax` (rupees a month, numbers; for a pay level its range in the pay matrix; `salary` is an optional text shown on the page instead), and for a job at one workplace `streetAddress`, `addressLocality` (city) and `postalCode` (6 digits, as text) of the place of work, checked on an official page. State-wide or all-India jobs get no street and no PIN. Every job needs its state: `addressRegion` for one state; for several states write full names in `location` ("Assam, Tripura and Nagaland"), which are split by themselves; for several cities use `places` (see `wapcos-hindi-translator-2027`). Search Console warned on 31 December 2026 about jobs that have only states, or only "All India": so for a job in several states name each workplace of the notice in `places`, every one with city and state. If no place is known (UIIC, OICL, ESIC, Assam Rifles), the page gets no job data for Google until `places` is filled in. Pages that are closed for Google get no job data either. `node scripts/build-site.js` prints "NO JOB DATA FOR GOOGLE" with the id when a page that is open for Google has no city or no real state: fill it in from the official notice before the push. Never guess any of these: a wrong value is worse than the warning.
3. **`assets/js/job-content.js`**: add `JOB_CONTENT["<id>"]` in the same shape as the newest entries: own introduction, overview, vacancies, "Is this job right for you?", eligibility, selection, how to apply, a part that is useful only for this job (a worked example or comparison), documents, FAQs, source note. At least 700 words, no repeated boilerplate.
4. **Admit cards**: `admit-card-data.js` and `admit-card-content.js`, same way.
   Author line: always start the content with the `article-meta` block of the newest entry. `scripts/build-site.js` puts the right name there by itself: "Content by Ankush Jain" on jobs, "Content by Nitesh Jain" on admit cards, results and answer keys (Ankush asked for it on 28 December 2026).
5. **Banner**: `python3 scripts/make-banner.py <image>.jpg "<organisation>" "<title>" "<n> Posts" "Last date: <date>"`
6. **Social post**: every entry gets its own text and picture, never the same wording twice.
   - Add `"job/<id>"` or `"admit/<id>"` to `data/social-text.json`: `layout` (`number`, `date`, `list` or `ask`; not the same as the last two entries), `head`, `big`, `rows` (3 to 5 short lines), `caption`.
   - Caption: open with a line about the reader, not with "New job update". Then 3 to 5 facts, one honest tip from the page, sometimes one real question that people can answer, the page link, "Not a government website. Read the official notification before you apply.", and exactly 5 hashtags: three for the organisation, the job type, the qualification or place, then `#SarkariNaukri`, and `#SarthakYojana` last. (Meta says that captions with at most 5 hashtags do best. Since 24 December 2026 this also holds for the `daily/` caption, even if another instruction still says 7 or 8.) Under 900 characters, because Telegram uses the same text and allows 1,024. A tip or guide can be added as `"guide/<id>"`; it goes to Telegram too. No "like and share", no tagging requests, no invented urgency.
   - `python3 scripts/make-social.py <id>` makes `assets/social/<id>.jpg`. Look at it.
   **Books box** (Ankush asked for it on 30 December 2026): if the notice confirms a written or computer exam, add the job to `jobs` in `data/affiliate-books.json` with 1 to 3 book searches, same shape as the others. Walk-ins, interviews and lists made by marks do not go into `jobs`: they get the general box by themselves; add the id to `interviewJobs` if there is an interview, and to `runningJobs` if the notice confirms a run. Never put the affiliate tag on an official or Apply link.
7. **Build**: `node scripts/build-site.js`. Look at the new page at 390 px and 1280 px, and check that every link opens.
8. **Publish** to `master`. On 24 December 2026 Ankush gave a standing yes: every new job gets a proper picture and a full page, without asking him each time. This holds only for pages written from the official notification itself. If the notification cannot be read, make no page: the job stays in the short list only.
9. `scripts/social-post.js` then posts it to Telegram, Facebook and Instagram by itself. Never write a key or token into any file.

## The short list of all new jobs (every morning)

- `data/daily-jobs.json`: one entry for every new government job (fields are explained at the top of `scripts/daily-jobs.js`). `added` is the day it was put on the list. `link` must be the official site or official PDF. If a job later gets its own page, add `"page": "/jobs/<id>.html"`.
- Open the official PDF of every job and fill in `posts`, `need`, `age`, `pay`, `fee`, `apply` and `note`. A row that only says "See the official notice" does not help anybody: use it only if neither the notice nor a listing site gives more, and say so in `note`. Leave out jobs only for people who already work there.
- Check with `node scripts/daily-jobs.js`, then `node scripts/build-site.js`. It makes `pages/new-jobs.html` (no ads on it) and drops jobs whose last date is over.
- `scripts/social-post.js` sends every job of the list to Telegram once (`list/<id>` in `data/social-posted.json`). Jobs added later on the same day go out in a second message.
- Many official sites show their notices only in a browser, after a few seconds (bseidc.bihar.gov.in, gmc.assam.gov.in, biada1.bihar.gov.in/Recruitment.aspx, apsrtc.ap.gov.in/Recruitments.php, iocl.com/apprenticeships). Leave out departmental exams (LDCE), they are only for serving staff.
- This list may go live without a separate yes from Ankush (he asked for it on 23 December 2026). Full job pages too, since 24 December 2026 (see step 8).
- The home page shows the newest 10 entries of this list (`homeDaily`, made by `scripts/build-site.js`). A click opens the job's own page if `"page"` is set.

### When the official notice cannot be opened (Ankush's standing yes of 28 December 2026)

- First try the official notice. If it cannot be opened, the job still goes into this list, with the facts that a listing site (for example freejobalert.com) gives. Write them in your own words, never copy its sentences, and never link to it.
- `link` is the official PDF or official website that the listing names. `note` must end with: "We could not open the official notice ourselves. These details are as reported by a job portal, so match them with the notice before you apply."
- Leave the job out if the listing gives no last date, gives two different ones, or calls it tentative; if it is only for serving staff; or if it is a private job.
- **No longer valid since 2 January 2027 (see the top of this file), kept only as history: Full page too** (Ankush, 28 December 2026: "always full update, full details"): every such job also gets its own page, if the article of the listing site gives enough facts (posts, qualification, last date and at least two of age, fee, pay, selection, way to apply). The same for admit cards, results and answer keys. Rules for these pages:
  - **Changed by Ankush on 31 December 2026, because the website is in the AdSense review:** a page with the "Please note" paragraph is NOT open for Google. This replaces his decision of 28 December, also where a stored task still says "open for Google". `scripts/build-site.js` sets `noindex` and leaves the page out of the sitemap by itself, as long as the paragraph is there. When every fact has been checked with the official notice, take the paragraph and the small line at the end out, and the page opens by itself. Never take the paragraph out without that check. Until the review is over, checking old pages comes before writing new ones with the note. Quality still counts: 450 to 700 useful words. If the facts are not enough for that, make no page. The three list pages (rows of links) also carry `"noindex": true`.
  - The "Please note: we could not open the official notice ourselves..." paragraph before the first heading, and the small line at the end. Copy both from `uiic-assistant-2026-27` (job) or `jk-bank-po-prelims-admit-card-2026` (exam).
  - Own words, own order, one part that helps only for this job or exam (an example, a table of days, what to do first). Never the sentences or pictures of the listing site, never a link to it. Leave out what it does not give, and do not write "the notice says" for something we did not read in the notice.
  - Banner, `"page"` in the short list, social text and social picture as for every page.
  - When the official notice can be read later: check every fact, correct it, take out the note, and bring the page to at least 700 words.
- If the article gives too little, the job stays in the short list only, and an exam becomes one row in the list pages `admit-cards-out-january-2027`, `results-december-2026` or `answer-keys-december-2026` (a new one for a new month, with the note). Rows of exams that have a page here link to it. Take out rows whose date is over.
- In tables, put the official link on the name of the exam, so that the table fits on a phone of 390 px.

## Always latest, and ready for the AdSense review (Ankush, 28 December 2026)

He said: all the latest jobs of India, admit cards, answer keys and results must come every day, from any source, always fresh, and the website must be built so that Google AdSense approves it. He left the way to do it to us and gave his yes for the changes this needs. So in every run:

1. **Any source for the news.** Not only freejobalert.com. If its page is an old stored copy or does not open, look at other listing sites and news sites with a search, for example "recruitment notification" plus today's date, the state or the organisation. Two sources that agree on the last date are better than one. The facts still come from the official notice first, always in our own words, never with a link to the listing site.
2. **Nothing old.** Correct or close what is over: exams that are finished, objection windows that are closed, "new", "today" and "in a few days" in old texts, extended last dates.
3. **Make weak pages better before you add many new ones.** In every run take 2 or 3 pages under 600 words or with the "Please note" paragraph, first those of jobs that are open the longest. Try the official notice again, check every fact, and add what really helps the reader: a worked example, a table, an answer to a real question. No filler, no sentence that also stands on another page.
4. **At most 3 new pages a day** over all runs (since 2 January 2027), first the ones that help the most people. The rest goes into the short list and gets its page later.
5. Two pages about the same job are never allowed: extend the one that exists.
6. **AdSense check in every run** (Ankush asked for it on 30 December 2026): before the push make sure that no new page has under 450 words, no paragraph is the same as on another page (only the "Please note" and source lines may repeat), no page links to a listing site, no text calls a finished exam or a closed window open, and every link inside the site opens. On 30 December 2026 about 62 pages still carried the "Please note" paragraph (many of their official PDFs open now with the page fetch: iitkgp, iimmumbai, goa.gov.in, bel-india.in, cmd.kerala.gov.in and nalcoindia.com did; the notice also showed mistakes of the portals, so check every line) and 11 job, result and admit card pages had under 450 words: work these numbers down first when time is left, and name both numbers in the final message.

7. **Old addresses** (Search Console, 31 December 2026): `pages/job-detail.html`, `item-detail.html` and `admit-card-detail.html` were deleted, because Google kept about 120 of their `?id=` addresses as "crawled, not indexed". Never bring them back and never link with `?id=` or `?cat=` (use `jobs.html#cat=Railway`). Ankush also asked to take pages out that Google does not index and that are over: when a form is closed or an exam is finished, delete the entry from the data and content files.

## Telling Google about new job pages

- `scripts/google-index.js` (workflow `google-index.yml`) sends every new open job page to the Google Indexing API after a push. It works only when the GitHub secret `GOOGLE_INDEXING_KEY` exists; without it, it does nothing. Google allows this only for job pages, so never add admit cards, results, lists or guides. `data/google-indexed.json` remembers what was sent.

## Lists by state

- `scripts/state-pages.js` makes `/pages/<state>-govt-jobs.html` from the same data. `state` in `data/daily-jobs.json` and `addressRegion` in `jobs-data.js` must be the full official name ("Uttar Pradesh", not "UP"). A state with fewer than 3 open jobs gets noindex and no link until it has 3.
- A new state needs its own text, checked on official pages. Never copy the text of another state.

## Sign up / Sign in on the home page

- `assets/js/my-jobs.js` shows a visitor the jobs for their qualification. Accounts are in Firebase (project `sarthak-yojana`), the details in Firestore `jobUsers`, protected by `scripts/firestore.rules` (paste changes in the Firebase console). Without an account the details stay in the visitor's browser. Never copy user data into this repo.
- It reads the qualification words of `jobs-data.js` and `data/daily-jobs.json` (10th, 12th, ITI, Diploma, B.Com, Graduate and so on). When the words are not clear, for example only "Degree", add `"fits"` to the entry: any of `10 12 iti dip ba bcom bsc bca be pg mba law med`, each in quotes.

## Festival posters on the home page (Ankush, 1 January 2027)

- He asked: on every festival or occasion a poster comes on the home page by itself, as a popup with a close button. `assets/js/festival.js` holds the dates (India time) and does this alone; no run has to do anything on the day. Do not remove its `<script>` from `index.html`.
- `scripts/make-festival.py` makes the pictures (`assets/festivals/<id>.jpg`, simple English, no gods or real people drawn).
- Eid and Bakrid depend on the moon: if the official holiday is moved, correct the date there.
- In December add the dates of the next year from the central government holiday list, and a new "new-year" poster.

## Thought of the day on the home page (Ankush, 2 January 2027)

- `assets/js/quote.js` shows one line in Hindi and English with a small drawing above "Latest jobs". It changes by itself every midnight, India time, after 90 days it begins again. No run has to do anything. Do not remove `#dayQuote` or its `<script>` from `index.html`. This is the one place on the site where Hindi is wanted.
