# Short brief: 2026-12-08-ai-20-questions (+ `-zh`), "Math Inside AI" ep 11 short

Vertical 1080×1920, 30 fps, ≈ 40–44 s. Build after the long video (its `Composition.tsx` doesn't exist yet when this
was written). Started from the sketch in `../brief.md` § Short (same hook, chips 20 · 1,000 · 500,000, the halving
counter as the aha, reveal 20). Read first: `.claude/skills/math-short/SKILL.md` and the model short
`studio/src/videos/2026-12-03-birthday-23-people/short/`. Contract: `narration.json` here and
`../../2026-12-08-ai-20-questions-zh/short/narration.json` (same ids, same line counts).

Numbers: the halving list, 20 answers → 1, 2¹⁰ = 1,024 ≥ 1,000 are in `../verify.py`; the one new statement (">
500,000 splits 1…1,000,000 exactly in half", "is it 7? rules out 1") is checked by `short_check.py` here (run it:
`python3 studio/src/videos/2026-12-08-ai-20-questions/short/short_check.py`).

**Hook style: play along / mind-reading** (the viewer picks a secret number; the short "finds" it). **Guess format:
three number chips** (20 / 1,000 / 500,000 questions).

## Files
- `short/questions.tsx` (shared scenes, `T = {en, zh}`, timings from `at()`; exports `QuestionsShort({timeline, lang})`,
  `QuestionsCover({lang})`), `short/Short.tsx` (EN), `../../2026-12-08-ai-20-questions-zh/short/Short.tsx` (zh).
- Frame: `ShortFrame`, badge "Math Inside AI" / "AI里的数学", captions words (EN) / box (zh), `MUSIC`.

## Reuse from the long video (`../Composition.tsx`, once built; add `export`)
`QTree({levels, highlightPath, progress})` (the question tree: glowing nodes, blue edges, the white "?" speech-bubble
root, past ~7 levels a glowing band of tiny dots, the amber "1,048,576" label), the halving counter from `million`
L3–L5 ("1,000,000" big + "answer n/20"), the YES (green) / NO (purple `#7b61ff`) answer chips (a no is never red),
the number-strip tile look from `game`. If the long build named them differently, export those; don't redraw.

## Layout (1080×1920, light ShortFrame background, one dark "AI window")
- Platform UI: top ~200, bottom ~340, right ~160 below y≈900. Captions own y 1330–1500.
- **Series chip** y≈280 centred ("Math Inside AI" / "AI里的数学", green rim, 44 px).
- **Headline** y≈350, 68 px, centred: EN "Your secret: 1 … 1,000,000" (zh "你的秘密数：1 … 100万"). Not the spoken words.
- **AI window**: dark rounded rect x 60…1020, y 440…1020 (the tree grows left → right inside it, root bubble at
  x≈160, y≈730, band at the right edge x≈940).
- **Guess chips** y 1060…1280, x 60…920: three chips 270 × 220 at x 60 / 355 / 650: **"20"** (blue rim),
  **"1,000"** (violet), **"500,000"** (amber; zh "50万"), number 84 px (500,000 at 64 px so it fits), sub "questions"
  (zh "个问题") 30 px.

## Scenes (line numbers 0-based)
- **hook** (frame 0, no fade-in): thumbnail a's picture without the hook text: the "?" root bubble, the tree already
  drawn to 4 levels, a glowing "secret" card with a "?" above the root pulsing (keep it secret). Motion in the first
  second: the tree grows levels 5 → 7 (one level per ≈ 8 frames, a soft click each) while `PushIn frames={30}`; the
  three chips settle 0.92 → 1 (4-frame stagger). `SFX.whoosh` 0.2 at 0.
- **guess** L0 "Lock in your guess in the comments!": chips pulse, `<CommentBubble text="Comment your guess!" choices={3}
  y={1090} />` (zh "评论你的猜测！").
- **aha** (chips fade; the window grows to y 440…1300 and becomes a number pile + a big counter; the tree shrinks to a
  small chip at the window's top-left):
  - L0 "Don't ask: is it seven?…": a speech bubble "Is it 7?" (zh "是7吗？") over a wide strip of many tiny number tiles
    (a texture standing for the million); one tile ("7") greys out with a purple NO chip; a counter under it
    "999,999 left" (zh "还剩999,999个"), a small "–1" in grey. Calm, a little "meh". (999,999 = 1,000,000 − 1, checked in `short_check.py`; shown, not said.)
  - L1 "Ask: is it more than five hundred thousand?…": the strip resets, a bracket splits it "500,000 | 500,000"
    (zh "50万 | 50万"), bubble "More than 500,000?" (zh "比50万大吗？"), on "half are gone" the left half of the
    pile drops to 25 % grey with a slide-down (the YES chip shows) and the big counter changes to "500,000"
    (≥ 120 px, amber), a row of answer dots "1 / 20" starts under it. `SFX.whoosh`.
  - L2 "Then two hundred fifty thousand are left…": the counter ticks "250,000" on its words, "125,000" on its words
    (one halving of the pile each, `SFX.click`), then on "Keep halving!" it races through the rest of the verify.py
    list (62,500 · 31,250 · 15,625 · 7,813 · 3,907 · 1,954 · 977 · 489 · 245 · 123 · 62 · 31 · 16 · 8 · 4 · 2 · 1),
    ≈ 4 frames per tick, the answer-dot row filling to 20, the pile collapsing to one glowing tile that says "yours!"
    (zh "就是它！"). Clicks every 2nd tick, `SFX.riser` 31 frames before the scene ends. Land on "1" before the line ends.
- **reveal**
  - L0 "Twenty! After the twentieth answer…": chip "20" returns centred under the window and pops (green ✓) ON
    "Twenty" (≈ `at(scene, 0, 0.02)`; zh "20个" at the line start), chime + `Confetti` at the end of the line; the
    answer-dot row "20 / 20" glows.
  - L1 "A thousand questions? Way too many. Just ten can handle a thousand numbers!": chip "1,000" slides in beside it
    with a strike (`SFX.buzz` 0.15 on "Way too many"); a small doubling line "2¹⁰ = 1,024 ≥ 1,000" (KaTeX `Tex`,
    ≥ 56 px) pops on "Just ten" with a "10 questions" chip (zh "10个问题").
  - L2 "And some AIs play this very game, with a tree of yes-or-no questions.": the window shows the animal decision
    tree from the long video as a silhouette (8 photo tiles at 40 %, question pills "Feathers?" / "Fur?" …, no path lit),
    label "decision tree" (zh "决策树") on "tree". If the animal tree isn't exportable, a 3-level `QTree` with 8 leaf
    dots is fine.
- **end** (`hold: 0.8`) "The full episode shows you how an AI picks its best questions.": cut back to the hook layout
  exactly (tree at 4 levels, "?" root, secret card, three unmarked chips), `<CtaPill start={at(scene, 0)} y={1100} />`
  (zh `text="练习更多题，就在 vantee.ai"`), pill gone ≥ 10 frames before the last frame (loop).

## zh differences
Text from `T.zh`: headline "你的秘密数：1 … 100万", chips "20" / "1000" / "50万" with "个问题", "是7吗？", "比50万大吗？",
"还剩999,999个", "就是它！", "决策树", YES / NO chips → "是" / "不是". `captions="box"`, `ZH_FONT`. The zh voice says the
big numbers in words (五十万, 二十五万, 十二万五千); the big counter keeps "500,000"-style digits in both languages
(the same counter), only the chips and bubbles use 万.

## ShortCover (`QuestionsCover({lang})`, 1080×1920, no answer)
Thumbnail a's visual stacked: dark `AIPanel` full-bleed, series chip y 280, hook (NOT "20 Questions = 1,000,000?",
which gives the answer): EN "1 in a" / "MILLION?" (MILLION in green `Glow`), zh "100万里" / "找出1个？", 120 px at
y≈380–620; below it the `QTree` turned to grow top → bottom (root "?" bubble at y≈720, the dense band at y≈1400
labelled "1,048,576" in amber), one green lit path from root into the band. Nothing in the bottom 340 px.

## Checks
TTS `--check` both slugs; 35–45 s. Preview tile incl. frame 0 and last frame: the "20" ✓ never before "Twenty", the
counter numbers exactly verify.py's list, the counter on "250,000" / "125,000" when they're said, no red for NO answers,
nothing under captions / right UI, last frame = frame 0 layout.
