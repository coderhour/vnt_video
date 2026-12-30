---
name: math-fun-short
description: Make a vertical 35–42 s "guess first" fun-math Short / Reel / TikTok for a general audience (families, curious teens and adults): a surprising math question (birthday paradox, rope around the Earth, the 1089 trick, the doubling penny…), the viewer guesses in the comments, one big visual aha that PROVES it, the reveal, one bonus fact. Standalone (no long video), built from a code-verified question in banks/math_fun_facts.json, published on the main (AMC) channel. Use when the user asks for a fun math short, a surprising math fact video, a math trick short, or the next video in the Fun Math series.
---

# Fun-math short ("guess first")

The same format as fun science, with one advantage: math can be PROVED on screen, so the aha is a proof the viewer
can follow, not a fact they have to trust.

This is a delta on `.claude/skills/science-short/SKILL.md` (itself a delta on `.claude/skills/math-short/SKILL.md`):
read both first and follow them (shape, hook rules, loop end, audience, captions, SFX, checks, render) except where this
file differs. Model short: `2026-11-26-sharks-older-than-trees`.

**Audience: general, NOT made for kids** (as fun science: comments stay on, no "for kids" in title, description or tags).

## Truth gate
- Only questions from `banks/math_fun_facts.json` (generator `banks/build_math_fun_facts.py`). New ideas: add them to
  the generator, then make `banks/math_fun_facts_verify.py` recompute EVERY number in the prompt, choices, notes and
  explanation (brute force where you can: all 3-digit numbers, all 4-digit numbers), run both, then make the short.
- Real-world numbers (Earth's size, ...) also need a fetched source in `metadata.sources`. Never a "fun fact" from
  memory in narration (bonus line included): every number on screen or spoken is in the bank or recomputed in `brief.md`.
- Say the conditions out loud or on screen (`metadata.assumptions`): "digits not all the same", "ignoring Feb 29",
  "a perfectly round Earth". A math channel that is caught out by a counterexample in the comments loses trust.
- Ideas not made yet, with top picks: `ideas.md` beside this file (delete an idea there once it is made).
- Not repeated here: paper folding to the Moon is already `science_fun_facts:f-003` (Fun Science).

## Differences from science-short
- Badge / chip: `badge="Fun Math"` (chip "Fun Math" at y≈280).
- `aha` = a visual proof or a counter that makes the answer feel inevitable: pairs lines filling the room (birthday),
  Earth shrinking to a basketball while the 16 cm gap stays (rope), three starts racing to 1089 (trick), a day counter
  that crawls then explodes (penny), a string unwrapped beside the can (tennis can), slices laid over each other
  (pizza). At most one formula on screen, big and short (`C = 2πr`, `99 × (a − c)`); never a wall of algebra.
- Trick questions (1089, 6174): the hook invites the viewer to PLAY ("Pick a number. Don't tell me."), the reveal
  predicts their result, the aha shows why it can't fail.
- `bonus` may tie the idea to contest math in one line ("Counting pairs like this is a classic AMC trick."), only
  if true and short. No "full lesson" line, no `yourturn`, no challenge number.
- `end`: as science-short, plus the `CtaPill` (vantee.ai) is allowed here (the app teaches math) but small and not
  over the loop frame's choices.
- Hand-drawn flat SVG in the Vantee palette (Earth, rope, pizza, cards, can). No stock footage, no other channels' clips.

## Chinese cut (every Fun Math short has one)
- Slug `<slug>-zh`. Scenes live in ONE shared file in the English folder (`short/<name>.tsx`: a `T = {en, zh}` text table,
  every in-scene timing from `at(scene, line, fraction)` because the zh lines run longer, exports `<Name>Short` /
  `<Name>Cover` taking `lang`); both `Short.tsx` files are thin wrappers. Model: `2026-12-03-birthday-23-people/short/birthday.tsx`.
- zh narration: `"lang": "zh"`, `"voice": "Zephyr"`, the Mainland-Mandarin `style` string of the model, digits in the text
  (no `caption_digits`), natural wording rather than a word-for-word translation. Homophones slip through the voice
  check ("每一对" → "每一顿"): reword those lines. `ZH_FONT`, `captions="box"`, badge `趣味数学`.
- Keep the bank's units (inches, US dollars) so every number stays verified. `render.sh <slug>-zh - short` renders the
  China cut (no ".ai", no domain). meta: folder `Fun Math Chinese`, a `cn` block with no link (see CLAUDE.md, China).
- Xiaohongshu (an AMC 8 account, so pitch it to PARENTS): `ShortCover34` in the zh `Short.tsx` =
  `<FunMathCover34><NameCover lang="zh" /></FunMathCover34>` (`lib/FunMathCover34.tsx`), rendered with
  `VNT_ONLY=<slug>-zh npx remotion still src/index.ts <slug>-zh-cover-3x4 ../videos/<slug>-zh/cover-3x4.jpg --props='{"cn":true}' --image-format=jpeg < /dev/null`.
  `cn.short.title` ≤ 20 characters ("考考孩子：…"); `cn.short.description`: the question + choices, "先让孩子猜", the
  condition, a comment prompt, never the answer, one TRUE line tying it to an AMC 8 topic covered on the account
  ("主页有…讲解"), tags #趣味数学 #数学思维 #亲子数学 #小学数学 #AMC8 + one topic tag. Post about 1 fun short per 2–3 AMC videos.

## Meta (short-only entry)
`videos/<slug>/meta.json`: `title` / `description` (internal), `created`, `question_id` (`math_fun_facts:m-001`),
`"folder": "Fun Math"`, `posts: []`, and
`"short": {"title": "<choices or hook, ≤ 40 chars, never the answer> #Shorts", "description": "<hook line>\n\n<2–3 lines of the why>\n\n#math #mathfacts #mathpuzzle", "tags": [...], "posts": []}`.
Title, frame-0 headline and spoken hook use three different wordings. Tags: no "for kids", no "AMC" (general audience).
Render `short.mp4`: `render.sh <slug> - short`.
Publishing: a `math_fun_*` question_id = contest "Fun Math" (`tools/youtube.py`): the main channel, tags
math / fun math / math facts, the "Fun Math in 60 Seconds" playlist (created on first publish), `FUN_MATH_FOOTER`
(app link + MAA trademark line). Facebook / TikTok as any short-only entry.
