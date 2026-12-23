# Adding a new job or admit card

Everything on the website is in simple English, for readers in all of India.

1. **Facts.** A listing site may only be used to learn that a job exists. Take every date, number, fee and rule from the official notification or official website. If one cannot be confirmed there, say so on the page or leave it out. Never copy sentences, tables' wording or pictures from another site.
2. **`assets/js/jobs-data.js`**: add an object at the top of `JOBS_DATA`, same fields as the first one there: `id` (lower case, hyphens), `shortName` (short, for the home page), `needShort` (qualification in a few words), `title`, `organization`, `image`, `totalPosts`, `lastDate` (YYYY-MM-DD), `lastDateDisplay`, `datePosted`, `qualification`, `ageLimit`, `fee`, `description`, `category`, links, and so on. Leave out what is not known.
3. **`assets/js/job-content.js`**: add `JOB_CONTENT["<id>"]` in the same shape as the newest entries: own introduction, overview, vacancies, "Is this job right for you?", eligibility, selection, how to apply, a part that is useful only for this job (a worked example or comparison), documents, FAQs, source note. At least 700 words, no repeated boilerplate.
4. **Admit cards**: `admit-card-data.js` and `admit-card-content.js`, same way.
5. **Banner**: `python3 scripts/make-banner.py <image>.jpg "<organisation>" "<title>" "<n> Posts" "Last date: <date>"`
6. **Build**: `node scripts/build-site.js`. Look at the new page at 390 px and 1280 px, and check that every link opens.
7. **Publish** to `master` only after Ankush has read the draft and said yes. AdSense does not allow ads on automatically made content that nobody has reviewed.
8. `scripts/social-post.js` then posts it to Telegram, Facebook and Instagram by itself. Never write a key or token into any file.
