# Daily YouTube Shorts for SarthakYojana.in

This branch is not part of the website. `make.py` turns one small JSON file into a vertical video with drawings and music.

## Make one
1. `SITE=<checkout of master> python3 make.py specs/<job id>.json --test`, then look at `test-<job id>.jpg`. Text must be short, correct and inside the picture.
2. The same command without `--test` writes `videos/<job id>.mp4` (about 25 seconds).
Needs: ffmpeg, Python with playwright, numpy, scipy, Pillow.

## The JSON
- `picture`: railway, bank, police, navy, factory, medical, science, law, farm, office, fire, forest, power (electric poles), ferry (river boat and palms), refinery (oil plant), dam (water power), website (laptop and magnifying glass), forge (metal press and fire). `theme`: 0 to 3 (colours; not the same as the last video).
- `scenes`: 5 or 6 of these, first `hook`, last `end`:
  - `hook`: `tag`, `line1`, `line2`, `sub`. Speak to the viewer. Do not start two videos in the same way.
  - `number`: `n`, `label`, `bars` [[name, number], ...] (at most 3)
  - `cards`: `title`, `items` [[bold, small text], ...] (at most 3), `warn` (one useful tip)
  - `steps`: the same, with numbers
  - `dates`: `title`, `days` [[month, day, small text], ...] (1 or 2), `note`
  - `end`: website name and "Not a government website"
- `sec` changes the length of a scene.

## Rules
- Facts only from the job's page on the website, which is written from the official notice. If the page does not say it, leave it out.
- Simple English. No logo of any organisation, no photos of people, no "guaranteed job", no invented urgency.
- Different jobs need different scenes: show the one thing that is special (a physical test, a two-step form, who may apply).

## Post (Buffer, organisation "My organization")
- Only the YouTube channel @AnkushPinch: its link in Buffer must be `https://www.youtube.com/channel/UCP7Mp3Bd-637qRq6Qhtem-A`. Another channel has the same name "Ankush Jain". If the link is different, post nothing.
- Push the video to this branch, then give Buffer `https://raw.githubusercontent.com/Ankush550/sarthak/social-videos/videos/<job id>.mp4`.
- Type short, category 27 (Education), public, not made for kids. Title under 90 characters with ` #Shorts`. Description: who can apply, posts, last date, one tip, the page link, website, Telegram, "SarthakYojana.in is not a government website. Read the official notification before you apply.", and 5 hashtags.
- Buffer's free plan takes only 1 YouTube post a day. Schedule the best video there. Give the others to Ankush as files with title and description; he uploads them himself. Do not work around the limit with a second Buffer account.
- Write every posted id in `posted.json`, so that no job is posted twice. Delete videos older than 14 days from the branch.
