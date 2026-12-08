# Short author brief: script the vertical shorts of Math Inside AI episodes (EN + zh), before any build

You write the contract a Sonnet builder will build from; you don't build, voice or render. Each episode gets an English
short (`<slug>`) and a Chinese short (`<slug>-zh`), built later from ONE shared scenes file.

Read first: `.claude/skills/math-ai/SKILL.md` § Short (the shape) and § Truth gate, `.claude/skills/math-short/SKILL.md`
(frame, header, safe zone, captions, SFX, meta), `.claude/skills/science-short/SKILL.md` § Shape (the "guess first" beats
and the loop end), `.claude/skills/math-fun-short/SKILL.md` § Chinese cut (the shared `{en, zh}` scenes file). Model short
(read narration + Short.tsx + the shared scenes file): `studio/src/videos/2026-12-03-birthday-23-people/short/` and its
`-zh` twin. For your episode read its `narration.json` (EN + zh), `verify.py`, `brief.md`, `videos/<slug>/packaging.md` and
`meta.json`; if the long video is built, also its `Composition.tsx` and `videos/<slug>/thumb-*.jpg`.

## Shape (35–45 s, ~8–10 lines)
`hook` (the familiar thing from the thumbnail on screen from frame 0, motion in the first second; one spoken question,
not repeating the on-screen headline) → `guess` (2–3 big option chips; "Comment your guess!" with `CommentBubble`;
the options are real, one is right, the wrong ones are the natural guesses) → `aha` (the episode's transformation, the
thumbnail's picture coming alive: something changes every 2–3 s; the one strong motion beat; at most one formula, big) →
`reveal` (the answer, chip pops on the word; one-sentence why) → `end` ("The full episode shows you how to do it
yourself." or a varied line with the same meaning + `CtaPill`; loop back to the hook's layout, bubble fading before the
last frame). Chip "Math Inside AI" (zh "AI里的数学"). No challenge number on screen, no `yourturn`.

## Truth
Every number and claim comes from the episode's verified `narration.json` / `verify.py` / sourced brief (no new facts,
no new numbers unless you add them to a `short_check.py` in `videos/<slug>/` that recomputes them; run it). Same truth
gate as the episode: simplified but true, said simplifications, hedge words on scale facts, no brand names in titles,
no fear or hype. Never "AI thinks / understands".

## You write (slug S, and S-zh)
1. `studio/src/videos/S/short/narration.json`: header exactly as math-short (`style`, `line_gap`, `scene_tail`,
   `caption_digits: true`), scenes `hook`, `guess`, `aha`, `reveal`, `end`; spoken forms in words; no line says "Vantee".
2. `studio/src/videos/S-zh/short/narration.json`: `"lang": "zh"`, `"voice"` + `"style"` copied from the model zh short,
   digits in the text (no `caption_digits`), natural Mainland Chinese for 10–14 (not word-for-word), the episode's zh
   terms (小判断器, 权重, 可能性, 旋钮, 滤波器, …), a count of 2 spoken 两, coordinates 横/竖. Same scene ids.
3. `studio/src/videos/S/short/brief.md`: line by line what is on screen (positions in the 1080×1920 safe zone: top ~200,
   bottom ~340, right ~160 below y≈900 are covered by platform UI; captions own y 1330–1500), which long-video helpers
   to reuse (name the exports in its Composition.tsx, or say what to draw), the guess chips, when the answer chip pops,
   the loop frame, the zh differences, and the ShortCover (the thumbnail's split visual, stacked vertically).
4. Meta: in `videos/S/meta.json` add/merge `"short": {"title": "<hook first, ≤ 50 chars, never the answer> #Shorts",
   "description": "<hook line>\n\n<1–2 lines of the why, no answer>\n\nFull episode: {full_video_url}\n\n#AI #math #STEM",
   "tags": ["AI", "how AI works", "math", "STEM"], "posts": []}` (KEEP the existing `short.challenge` and any other keys).
   In `videos/S-zh/meta.json` add `cn.short`: `{"title": "<≤ 20 hanzi, a question for parents/kids, no answer>",
   "description": "<the question, 先猜一猜, one line why it matters, no link, tags #AI启蒙 #人工智能 #数学思维 #小学数学 #亲子数学>"}`
   and the same `short` block shape in Chinese (keep `short.challenge`).

Don't edit shared files (`studio/src/lib/*`, `Root.tsx`, `challenges*.json`, other episodes), don't touch the episode's
own `narration.json` / `Composition.tsx` (another agent may be building it right now), don't commit.

## Report
Per episode: the hook question, the guess options and answer, the aha in one line, EN / zh line counts and estimated
length, the short title (EN + zh), any number you had to add (and its check), anything you were unsure about.

- zh short captions are sentence boxes that wrap at ~13–17 characters per row: keep each zh line ≤ ~28 characters
  (split longer ones into two lines), and caption percentages as digits ("40%"). Four zh shorts shipped 3-row captions.
