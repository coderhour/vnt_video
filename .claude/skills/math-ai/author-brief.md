# Author brief: write one Math Inside AI episode's contract (EN + zh), before any build

You are the author (Opus) for ONE episode. You write the files a Sonnet builder will build from. You do not build scenes,
run TTS or render. Model episode (read all of it first): `2026-12-07-ai-pixels` (EN) and `2026-12-07-ai-pixels-zh`:
`studio/src/videos/<slug>/{narration.json,verify.py,brief.md}`, `videos/<slug>/{meta.json,packaging.md}`.

Read: `CLAUDE.md`, `.claude/skills/math-ai/SKILL.md` (series rules: truth gate, episode shape, packaging, lessons, Chinese
cut), `.claude/skills/math-explainer/SKILL.md` §3 (script rules, spoken form, voice lessons) and §5 (storyboard rules),
`.claude/skills/math-formula/zh-twin-brief.md` step 2 (zh narration rules).

## You write (paths for slug S)
1. `studio/src/videos/S/verify.py`: recomputes EVERY number said or shown (toy data, try-it answers, challenge answer,
   scale facts' arithmetic). Brute force where possible. Run it; it must print "all checks pass".
2. `videos/S/packaging.md`: 5 title + thumb-hook pairs (rules in SKILL.md § Packaging first: title ≤ 60 chars, hook
   first, search words at the end, hook shares no key word with the title), the query test, the 3 thumbnail variants
   (a/b/c: what each shows; one big familiar thing + the AI view; real-looking photos via `tools/gen_image.py` are
   allowed and preferred for the familiar thing: give the exact gen_image prompts), the pick and why, and "the episode
   must deliver (first 15 s)".
3. `studio/src/videos/S/narration.json` (EN, ~65–85 lines; clarity over length: a longer video is fine, never drop a step a kid needs): the episode shape in SKILL.md. Scene ids are
   yours, but the second-to-last scene before the end is `math-used` and the LAST scene id is `summary` (challenges.py
   inserts `last-answer` + `challenge` before `summary`; don't write those). The first scene after `hello` should
   recall the last episode in ONE line. `summary` ends with a one-line tease of the next episode (given below) and a
   varied sign-off. "Hi, I'm Vantee." exactly once as its own line; no other line says "Vantee".
4. `studio/src/videos/S/brief.md`: the builder brief, scene by scene, line by line (0-based), like the model's: what is
   drawn, which numbers appear on which line, where the one strong motion beat is, data to copy from verify.py, the AI
   view on the dark `AIPanel` look / teaching cards on light. Also: which gen_image stills to make (exact prompts,
   file names in `studio/public/S/`) for the thumbnail and the hook, and the 3 Thumb variants (default = your pick).
5. `videos/S/meta.json` like the model's (title, description with "0:00 <first chapter>" line, created 2026-12-07,
   contest "AI Math", episode N, folder "The Math Inside AI", tags incl. the school-math topic, posts []).
   If you use an AI-generated photo, add the line "Images of <x> in this video are AI-generated." to the description.
6. `studio/src/videos/S-zh/narration.json` (zh twin narration: same scene ids and line counts; `lang`/`voice`/`style`
   copied from `2026-12-07-ai-pixels-zh`; numbers ≥ 100 as Chinese numerals in speech + digits in `captions`; a count of 2 is spoken 两 (两个, 两只; caption "2个"), 二 only for ordinals / arithmetic; natural
   Mainland teacher voice for 10–14; captions ≤ 40 hanzi, split long lines (same count as EN per scene is required, so
   shorten instead)). `videos/S-zh/meta.json` like `2026-12-07-ai-pixels-zh` (folder "The Math Inside AI Chinese",
   `cn` block for parents, no link).
7. `videos/S/challenge.json`: `{"en": {question, choices[5], answer, say, explain[3], steps[3]}, "zh": {question, say,
   explain[3], captions{spoken: shown}}}` in the schema of `.claude/skills/math-ai/challenges.json` /
   `challenges_zh.json` (the orchestrator merges it; don't edit those shared files). The challenge tests THIS episode's
   math, multiple choice A–E, every wrong choice a real slip, explained in `explain`. Also add a
   `def v_<slug minus date, - → _>()` returning the answer, in `videos/S/challenge_check.py` (the orchestrator merges it).

## Rules that matter most
- Truth gate (SKILL.md): simplified but true, every simplification said; real-world facts only from the sources given
  to you, with hedge words. No brand names in title/thumbnail. No fear or hype.
- Every said number on screen at that moment; spoken form ("two hundred fifty-six"), never LaTeX in lines.
- Grade 5–6 kids: one idea per line, ≤ ~15 words, every step's reason said. Try-its doable without a calculator.
- Don't edit shared files (`studio/src/lib/*`, `Root.tsx`, `challenges*.json`, `episodes.md`, other videos). Don't commit.

## Report
Title + thumb pick, line counts (EN / zh), chapter list, the 2 try-its with answers, the challenge, every real-world fact
with its source, and anything you were unsure about.
