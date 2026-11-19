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
  - optional `short.mp4` (vertical teaser, `.claude/skills/math-short/`) + `"short": {"title", "description", "posts"}` in meta.json
- `studio/` — shared Remotion project (created on first video): `src/videos/<slug>/`, generated `public/<slug>/`.
- `.claude/skills/math-explainer/` — skill for AMC-style math explainer videos.
- `site/index.html` — preview page (single file, no build).
- `./start.sh [port]` — starts `tools/serve.py`, listening on all interfaces (default port 8000).
  Test: `cd tools && python3 test_serve.py`.

Publishing: YouTube via the site buttons (`tools/youtube.py`): video, video + short ("Publish now" puts both up now; scheduled, the short goes public 5 min after the video), or the short once the video is up
(its description links the video via `{full_video_url}`). "Republish short" uploads the current `short.mp4` as a NEW short (YouTube can't swap a file) and sets the old one
private (kept under `short.replaced`); its confirm dialog lists the impact.
Scheduling: each YouTube publish button opens a "Publish now / Schedule" dialog (local time, pre-filled for full videos with the recommended slot: the next free of 3 a day, weekdays 1:30 / 4:00 / 7:30 PM, weekends 10:00 AM / 3:00 / 8:00 PM, counted from `posts` `published_at` and labelled "1st/2nd/3rd video of today" (`SLOTS` in `site/index.html`); or `youtube.py upload <slug> <ISO time>`) uploads as private with
`status.publishAt`; YouTube publishes it at that time. The post gets `published_at` = that time and `"scheduled_at"` = when it was scheduled. Republish can't be scheduled. Full videos also go into the channel's AMC 8 / AMC 10
playlist and shorts into the "AMC 10 Shorts"-style playlist in challenge-number order (ids in `videos/playlists.json`, `meta.json` / `short` gets `playlist_id`; backfill: `python3 tools/youtube.py playlists`).
Core Formula series: each video ends with a challenge answered in the next video, so publish each contest's chain in order
(`python3 .claude/skills/math-formula/scripts/challenges.py --order`; the site's "By challenge #" sort shows the same numbers).
YouTube quiz Posts: no API, so the site has a "YouTube quiz post" copy row (question, 4 of the 5 choices with ✓ on the answer, ≤350-char explanation, video link; LaTeX → plain text via `youtube.plain`) to paste into Create → Post → Quiz.
China (Xiaohongshu / WeChat Channels): no domain or link on screen or in the text (both platforms throttle off-platform links).
`.claude/skills/math-explainer/scripts/render.sh <slug> - video|short cn` renders `video-cn.mp4` / `short-cn.mp4` (a `*-zh` slug always renders this way into `video.mp4` / `short.mp4`) with
`--props='{"cn":true}'` (`CN` in `lib/Brand.tsx`: logo without ".ai", CTA pill = logo only). Post text without links is under `meta.json` `"cn"`
(`{"video": {title, description}, "short": {…}, "posts": []}`; the site's "Mark video/short on WeChat" buttons add `{"platform": "WeChat Channels", "kind", "published_at"}` to `cn.posts`). Post by hand and tick the platform's "AI-generated content" declaration (AI voice).
WeChat Channels covers (3:4 + 4:3): add the video to `COVERS` in `studio/src/Cover.tsx` (figure crops `public/<slug>/cover-figure.png` / `-tall.png`, no answer), then
`npx remotion still src/index.ts <slug>-cover-3x4 ../videos/<slug>/cover-3x4.jpg --props='{"cn":true}' --image-format=jpeg` (same for `4x3`) from `studio/`.
Thanksgiving 2026 promo (THANKS50, until Nov 30; YouTube only, never zh/TikTok): `render.sh <slug> - short promo` renders `videos/<slug>/promo/short.mp4` (coupon banner + end coupon, `PROMO` in `lib/Brand.tsx`), `python3 tools/promo.py <slug>...` writes `promo/promo.json` (descriptions + pinned comments); `meta.json` and `short.mp4` stay untouched.
TikTok: post `short.mp4` by hand (copy the "TikTok caption" row, tick "Your brand"), then "Mark short on TikTok" saves the link to `short.posts`. The API path (`tools/tiktok.py`, setup in its docstring) only posts to private accounts until TikTok audits the app. Other platforms are manual. No stats automation.
Vantee app delivery (quiz review player, vnt change `quiz-video-explainer`): `python3 tools/export_vnt.py /home/brad/code/vnt [--slug S] [--dry-run]`
writes each English video's (all except `status: fix`) offline Remotion Player bundle (`studio/export/`) to `vnt/priv/static/video_explainers/<slug>/`,
its `explainer.json` to `vnt/priv/video_explainers/<slug>/`, and mp3 audio to `vnt/tmp/video_explainers/` (then `mix vnt.video_explainers.upload`
in vnt with the public-bucket key). Test: `cd tools && python3 test_export_vnt.py`. vnt never depends on this repo at runtime.
Every exported video plays its app cut (`app_timeline` in `export_vnt.py`): the `last-answer` / `challenge` scenes are dropped and
YouTube-only lines (`APP_LINES`, e.g. "Comment your answer!") are re-voiced with shared clips in `studio/public/brand/voice/app/`.
Core Formula videos (meta `"formula"`) go out as `"kind": "formula"` files linked to many questions (vnt change `quiz-formula-videos`,
"Learn the formula: <name>" on the quiz review): tags + button names in `videos/formula_tags.json`, question → tags (0–3, most important
first) in `videos/formula_links.json`, made by Haiku agents via `tools/formula_tags.py` (`batches` → one agent per batch file → `merge`;
a rerun only tags new or changed questions). Both contests get every tag (AMC 10 videos on AMC 8 questions too).
