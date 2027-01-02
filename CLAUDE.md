# vnt_video

This is the video generation project for Vantee. The Vantee code repo is located at `/home/brad/code/vnt`.

## Layout

- `videos/<YYYY-MM-DD-slug>/` — one folder per finished video:
  - `meta.json` — `{"title", "description", "created": "YYYY-MM-DD", "question_id", "posts": [{"platform", "url", "published_at"}]}`
    (`question_id` = `<quiz bank file name>:<question id>`, e.g. `amc_practice_amc8_geometry_template:c1-010`,
    linking the video to its question in `/home/brad/code/vnt/priv/quiz_banks/`)
    (`posts` is filled in by hand after manually publishing, or by the site's "Publish to YouTube" button, which also
    writes `"youtube_id"`; setup in `tools/youtube.py`)
    Optional: `"status"`: `draft` (default) / `ready` / `fix` (+ `"fixes": ["…"]`), set from the site buttons; `"tags": [...]` overrides the
    default publish tags; `"pinned_comment"` (required for new explainers; publishing posts it as the channel, `"comment": {"status": "pending"|"posted"}`, a scheduled one once it is live via `serve.py` / `youtube.py comments`; pin it by hand in Studio, the API can't); `"contest": "AMC 8"|"AMC 10"` for videos with no `question_id` (the contest guides); `"contest": "SAT"` (or a `sat_*` question_id) gives SAT tags, playlist and the College Board footer. `"folder"` puts the video in that named folder of the site's left nav (e.g. "Vantee Product"). Having `posts` means published.
    `"mp4": "pending"` = made for the Vantee app first (exported to vnt), video.mp4 not rendered yet; `render.sh` clears it after a full render.
    Without video.mp4 the site plays the Remotion source in a Player (full YouTube cut, `/player/<slug>.js` = `studio/export/build.mjs`, built on demand by `serve.py` into `studio/out/player/`) under a red "PREVIEW ONLY · NOT PUBLISHABLE" banner; publish buttons still need video.mp4.
    Written by publishing: `"thumbnail": "set"|"failed: …"` (re-upload: `youtube.py thumb <slug>`; after editing a published video's title/description: `youtube.py meta <slug>`), `short.related_set` (site button, after setting the short's Related video in Studio).
  - `script.md` — narration / shot script
  - `video.mp4` (gitignored), `poster.jpg` = the YouTube thumbnail (the video's `Thumb` still, `lib/Thumb.tsx`, when it exports one; else a frame grab)
  - parent series "Screen Time Without the Daily Battles" (folder of that name, week-1 brief: `videos/2026-11-29-battles-ipad-fight/week1-brief.md`; image prompts in each `script.md`): short-only
    method shorts, EN (`<slug>`, method + one Vantee beat + vantee.ai end card) and ZH (`<slug>-zh`, Xiaohongshu: method only, no product,
    no link). Shared layout `studio/src/videos/2026-11-29-battles-ipad-fight/short/Short.tsx` (`makeBattles`); family scenes are
    AI stills from `tools/gen_image.py` (Gemini, hook still as the reference for the rest); a short's optional `ShortCover34` export
    = `<slug>-cover-3x4` (1080×1440 Xiaohongshu cover).
  - parent series "Math Practice Without the Daily Struggle" (folder of that name, Math Coach acquisition reels, brief with all 8 reels:
    `videos/2026-12-01-math-plan-workbook/brief.md`): EN short-only, the Battles layout restyled via `makeBattles(defs, 'en', MATH)`
    (`MATH` = series label / purple accent / navy shade, in `studio/src/videos/2026-12-01-math-plan-workbook/short/Short.tsx`);
    app beats are real captures cropped to 2360×1640 for `IPad`. No "free math skill check" CTA except for contests (vnt `math-coach-page`).
  - optional `fanzhuo/` (AMC 8 · 饭桌一问, *-zh formula videos): Xiaohongshu / WeChat image note for PARENTS: one question
    a parent can say at dinner (one sentence, small numbers, no paper, a built-in trap), answer, follow-up, a pointer to the
    video, "回复「练习」" CTA; `NN.png` (XHS), `wechat-04/05.png`, `practice-00/01.png` (DM / 公众号 auto-reply sheet), `note.md`
    (post text, DM, replies; never a link or "Google" in DMs). Data `studio/src/fanzhuo.json`, cards `studio/src/FanzhuoCards.tsx`,
    render `python3 tools/xhs_cards.py fanzhuo[-<slug>]`, text `python3 tools/fanzhuo.py`; `num` = the formula's series number
    (`challenges.py --order`), shown as "饭桌一问 #N"; listed on the site's 小红书图文 page in that order, linked from the video's China cut section.
  - two-part cuts of a long zh video (`<slug>-part1-zh` / `-part2-zh`, folder "AMC 8 核心公式 · 上下集"): reuse the single
    video's scenes + hard-linked audio; new scenes = a 上/下集 card, a 下集 teaser (part 1 end = part 2 hook), a 上集 recap and a
    "◀ 上集" pointer (`studio/src/videos/2026-11-12-inclusion-exclusion-part1-zh/extra.tsx`, `…arithmetic-series-part1-zh/extra.tsx`).
  - optional `short.mp4` (vertical teaser, `.claude/skills/math-short/`) + `"short": {"title", "description", "posts"}` in meta.json
    (short-only entries; one with `short.full_video` = another video's slug links that video in `{full_video_url}` and publishes after it, e.g. the AMC 8 "Formula Trap" shorts cut from `2026-12-02-amc8-all-formulas[-zh]`; e.g. the screen control series `.claude/skills/screen-short/` in folder "Screen Time, Planned": no video.mp4 / Composition.tsx, the site shows just the short; demo-family captures: `tools/screen_demo/`)
- `studio/` — shared Remotion project (created on first video): `src/videos/<slug>/`, generated `public/<slug>/`.
  `VNT_ONLY=<slug>` (env) bundles only that video (`remotion.config.ts`, `studio/vnt-only.mjs`): use it for every still; `render.sh` sets it.
  Many stills / contact sheets: `node studio/stills.mjs <slug> --out DIR --lines --sheets` (one bundle, public/ symlinked, always cleaned up).
  Covers of many videos at once (`Thumb` stills): `node studio/thumbs.mjs --out DIR <slug> …` (~20 slugs per call, one bundle); look at every one
  (a leaked answer can be a count in the figure), then copy to `videos/<slug>/poster.jpg`.
  App Store previews: a Composition.tsx `APP` export (`appTimeline` in `2026-12-11-vantee-learn-intro/products.tsx`: no voice, fixed
  scene lengths) → `tools/app_preview.sh <slug> [ipad|iphone|wide]` → `videos/<slug>/appstore-<size>.mp4` (Apple: 15–30 s, 30 fps, iPad 1600×1200, iPhone 886×1920).
  Never `bundle()` / `npx remotion bundle` by hand (deep-copies the 3.9 GB public/ per call); give `npx remotion` `< /dev/null` (an unknown id prompts forever).
- `.claude/skills/math-explainer/` — skill for AMC-style math explainer videos.
- Voice: new videos use our own Ming TTS server (`ming:achird` EN, `ming:zephyr` zh = copies of the Gemini voices) when `narration.json` has no `"voice"`; videos recorded before keep theirs. Samples: `/site/voices.html`; details: math-explainer § 4 Voice.
- `.claude/skills/science-explainer/` — middle-school science explainers (a delta on math-explainer); its questions are in
  `banks/science_*.json` (this repo, vnt schema; generated by `banks/build_*.py`, checked by `*_verify.py`), not in vnt yet.
  A `science_*` question_id → `youtube.py` contest "Science" (`SCIENCE_FOOTER`, Science playlists), published on the
  @VanteeScience channel (own login `.youtube-token-science.json`, `youtube.py auth science`; never falls back to the AMC channel).
- `.claude/skills/science-short/` — "guess first" fun-science shorts (short-only entries, folder "Fun Science"), from
  `banks/science_fun_facts.json`; @VanteeScience channel, general audience (not made for kids: comments stay on; no "for kids" in public text/tags).
- `.claude/skills/math-fun-short/` — "guess first" surprising-math shorts (short-only entries, folder "Fun Math"), from
  `banks/math_fun_facts.json` (every number recomputed by `banks/math_fun_facts_verify.py`); a `math_fun_*` question_id →
  contest "Fun Math": the main (AMC) channel, general audience, "Fun Math in 60 Seconds" playlist, `FUN_MATH_FOOTER`.
  Each has a `<slug>-zh` China cut (folder "Fun Math Chinese") from the same shared scenes file.
- `.claude/skills/math-ai/` — "The Math Inside AI" (grade 5+): the school math behind one AI idea per episode, 16:9 +
  a short, `"contest": "AI Math"`, folder "The Math Inside AI", main channel; packaging (3 thumbnail variants, feed test)
  is designed before the script. Episode list: `episodes.md`.
- `tools/app_batch/`: build scripted, unbuilt videos in batches for the Vantee app (no mp4): `README.md` = the steps, `batch.py todo|voice|check` (`check` also makes `poster.jpg`),
  `BUILD.md` / `REVIEW.md` = the briefs for one agent per video. "Generate AMC 8 level 4 videos" means this: every level 4 and 5 question already has a script.
- `posts/<NN-slug>/` — image posts ("x = ?" question cards for the Facebook Page, YouTube Posts, TikTok, Pinterest, Xiaohongshu; posted by hand,
  question on day 1, answer card on day 2): one question that looks like a 5-second answer but has a well-known trap and ONE right
  answer (figures to scale, never ambiguous on purpose). Facebook's puzzle audience is mostly 55+, so cards and texts aim at parents
  and grandparents: a grade chip ("4th-grade math · most adults miss it", US grade for EN, Chinese grade for zh) and "try it on your kids". All posts are data in `posts/cards.py` (texts EN + zh, figure, `check`
  recomputing the answer); `python3 posts/cards.py [NN]` renders the 4 cards, `post.md` and `index.html` (Copy buttons).
  Posts with an answer video get one short vantee.ai link per platform (`/fb/`, `/yt/`, `/tt/`, `/pin/<NN>-<name>`, vnt `VideoShortLinkController`); TikTok's goes in the bio, Pinterest's is the pin's own link (`pin=` = the pin's title, required with `video=`; no video = no pin). `cards.py --text [NN]` rewrites only the texts.
  **After rendering a new or changed post, always open every card image (Read `question-en.png`, `question-zh.png`, then the answers) and do the
  "Reading check" in the `posts/cards.py` docstring**: a stranger must understand the question from the picture alone, in one read. Fix, re-render and look again until it passes.
  The site's "Image posts →" link = `/posts` (`posts_page` in `tools/serve.py`).
- `site/index.html` — preview page (single file, no build).
- `site/reddit/` — Reddit profile kit (bio, posts to pin, images): `post.md` is the only source, `index.html` shows it with Copy buttons (left nav "Reddit →").
- `./start.sh [port]` — starts `tools/serve.py`, listening on all interfaces (default port 8000).
  Test: `cd tools && python3 test_serve.py`.

Publishing: YouTube via the site buttons (`tools/youtube.py`): video, video + short ("Publish now" puts both up now; scheduled, the short goes public 5 min after the video), or the short once the video is up (a short-only entry, with no long video at all, publishes on its own)
(its description links the video via `{full_video_url}`). "Republish short" uploads the current `short.mp4` as a NEW short (YouTube can't swap a file) and sets the old one
private (kept under `short.replaced`); its confirm dialog lists the impact.
Scheduling: each YouTube publish button opens a "Publish now / Schedule" dialog (local time, pre-filled for full videos with the recommended slot: the next free of 3 a day, weekdays 7:00 AM / 6:00 / 9:00 PM, weekends 7:00 / 10:00 AM / 8:00 PM, counted from `posts` `published_at` and labelled "1st/2nd/3rd video of today" (`SLOTS` in `site/index.html`); or `youtube.py upload <slug> <ISO time>`) uploads as private with
`status.publishAt`; YouTube publishes it at that time. The post gets `published_at` = that time and `"scheduled_at"` = when it was scheduled. Republish can't be scheduled. Uploads go out with `notifySubscribers=false` (no subscriber notification / subscriptions feed; `YOUTUBE_NOTIFY=1` turns it on). Full videos also go into the channel's AMC 8 / AMC 10
playlist and shorts into the "AMC 10 Shorts"-style playlist in challenge-number order (ids in `videos/playlists.json`, `meta.json` / `short` gets `playlist_id`; backfill: `python3 tools/youtube.py playlists`).
Core Formula series: each video ends with a challenge answered in the next video, so publish each contest's chain in order
(`python3 .claude/skills/math-formula/scripts/challenges.py --order`; the site's "By challenge #" sort shows the same numbers).
Facebook Page (`tools/facebook.py`, setup in its docstring, token in `.facebook-token.json`): the site's Facebook buttons post the full video, then the short as a Reel (5 min later when scheduled) whose description fills `{full_video_url}` with the Facebook video and which gets comments as the Page: the promo's `short_pinned_comment` while a promo runs, and one linking the full video (no "related video" on Facebook; off until `RESHARE_OK`, 2027-02-22: Meta restricted resharing and counts a Facebook link in a comment as one); the video gets `pinned_comment` (the promo's while it runs). Scheduled posts' comments wait until live (`facebook.py comments` / `serve.py`); pin them by hand; a comment Facebook refuses becomes `"status": "failed"` (+ `error`) and is never retried (repeat tries look like spam; Meta already restricted the account once): post it by hand. The video's cover is set after Facebook finishes processing (set earlier, Facebook's auto frame replaces it). Covers: the video gets `poster.jpg` as a 9:16 cover (every Page video shows as a Reel), the Reel `short-cover.jpg` (else its frame at 0.5 s), both darkened (`DARKEN`: Facebook writes the view count in white on the cover); `"thumbnail": "set" | "failed: …"` (Reels have no documented cover API: set it by hand on failure). Short-only entries post the Reel alone. meta.json `facebook` / `short.facebook`, posts "Facebook" / "Facebook Reels". Test: `cd tools && python3 test_facebook.py`. Reels scheduling is untested against the real API.
Retention: the site's "Check retention" / "Check short retention" buttons (`youtube.py retention <slug> [short]`) pull YouTube Analytics
audience retention (needs the YouTube Analytics API on in the Cloud project and the `yt-analytics.readonly` scope, i.e. auth again),
map it onto the video's `timeline.json` (scene, line on screen) and save `"retention"` in meta.json / `short` (hook loss, cliffs,
loss per scene, "fix first"); the site shows it as a card. Use it to change the skills, not just one video.
YouTube quiz Posts: no API, so the site has a "YouTube quiz post" copy row (question, 4 of the 5 choices with ✓ on the answer, ≤350-char explanation, video link; LaTeX → plain text via `youtube.plain`) to paste into Create → Post → Quiz.
China (Xiaohongshu / WeChat Channels): no domain or link on screen or in the text (both platforms throttle off-platform links).
zh explainers are for Chinese families abroad whose kids may prefer English: every zh cover (`CoverFrame`) and the first 0.5–5 s of every zh
explainer (`EnHintPill` in `lib/Explainer.tsx`, shown when the first caption is Chinese) say "孩子想看英文版？评论「英文」" (`EN_HINT` in `lib/Brand.tsx`);
reply to those comments by hand (never a link, never "私信").
`.claude/skills/math-explainer/scripts/render.sh <slug> - video|short cn` renders `video-cn.mp4` / `short-cn.mp4` (a `*-zh` slug always renders this way into `video.mp4` / `short.mp4`) with
`--props='{"cn":true}'` (`CN` in `lib/Brand.tsx`: logo without ".ai", CTA pill = logo only). Post text without links is under `meta.json` `"cn"`
(`{"video": {title, description}, "short": {…}, "posts": []}`; the site's "Mark video/short on WeChat" buttons add `{"platform": "WeChat Channels", "kind", "published_at"}` to `cn.posts`). Post by hand and tick the platform's "AI-generated content" declaration (AI voice).
WeChat Channels covers (3:4 + 4:3): add the video to `COVERS` in `studio/src/Cover.tsx` (figure crops `public/<slug>/cover-figure.png` / `-tall.png`, no answer), then
`npx remotion still src/index.ts <slug>-cover-3x4 ../videos/<slug>/cover-3x4.jpg --props='{"cn":true}' --image-format=jpeg` (same for `4x3`) from `studio/`.
Thanksgiving 2026 promo (THANKS50, ended Nov 30: uploads and the site ignore an expired promo.json; YouTube and Facebook, never zh/TikTok): `render.sh <slug> - short promo` renders `videos/<slug>/promo/short.mp4` (coupon banner + end coupon, `PROMO` in `lib/Brand.tsx`), `python3 tools/promo.py <slug>...` writes `promo/promo.json` (descriptions + pinned comments); `meta.json` and `short.mp4` stay untouched.
TikTok: post `short.mp4` by hand (copy the "TikTok caption" row, tick "Your brand"), then "Mark short on TikTok" saves the link to `short.posts`. The API path (`tools/tiktok.py`, setup in its docstring) only posts to private accounts until TikTok audits the app. Other platforms are manual. No stats automation.
Vantee app delivery (quiz review player, vnt change `quiz-video-explainer`): `python3 tools/export_vnt.py /home/brad/code/vnt [--slug S [--only]] [--dry-run]`
(`--only` = just those videos, nothing deleted; without it every finished video is exported and vnt folders of other videos are removed)
writes one shared player runtime to `vnt/priv/static/video_explainers/_runtime/` and each English video's (all except `status: fix`) small player bundle (`studio/export/`, `build.mjs --split`) to `vnt/priv/static/video_explainers/<slug>/`,
its `explainer.json` to `vnt/priv/video_explainers/<slug>/`, and mp3 audio to `vnt/tmp/video_explainers/` (then `mix vnt.video_explainers.upload`
in vnt with the public-bucket key). Test: `cd tools && python3 test_export_vnt.py`. vnt never depends on this repo at runtime.
Full steps, checks and traps: the `export-vnt` skill (`.claude/skills/export-vnt/SKILL.md`).
Every exported video plays its app cut (`app_timeline` in `export_vnt.py`): the `last-answer` / `challenge` scenes are dropped and
YouTube-only lines (`APP_LINES`, e.g. "Comment your answer!") are re-voiced with shared clips in `studio/public/brand/voice/app/`.
Core Formula videos (meta `"formula"`) go out as `"kind": "formula"` files linked to many questions (vnt change `quiz-formula-videos`,
"Learn the formula: <name>" on the quiz review): tags + button names in `videos/formula_tags.json`, question → tags (0–3, most important
first) in `videos/formula_links.json`, made by Haiku agents via `tools/formula_tags.py` (`batches` → one agent per batch file → `merge`;
a rerun only tags new or changed questions). Both contests get every tag (AMC 10 videos on AMC 8 questions too).
