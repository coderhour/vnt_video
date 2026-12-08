# Short brief: 2026-12-08-ai-wrong (+ `-zh`), "Math Inside AI" ep 12 short (season finale)

Vertical 1080×1920, 30 fps, ≈ 42–45 s. Build after the long video (its `Composition.tsx` doesn't exist yet when this
was written). Read first: `.claude/skills/math-short/SKILL.md` and the model short
`studio/src/videos/2026-12-03-birthday-23-people/short/`. Contract: `narration.json` here and
`../../2026-12-08-ai-wrong-zh/short/narration.json` (same ids, same line counts).

Truth: every number is in `../verify.py` (PRACTICE 10 wolves all in snow + 10 huskies none, 20 / 20; NEW 10 photos →
4 right = 40 %; a coin ≈ 50 %; the year 2016). The study line says only what `../brief.md` § Truth notes quotes
[LIME]: an AI trained to tell wolves from huskies, photos picked so every wolf photo had snow, built bad on purpose,
"wolf" if snow. No photo counts, accuracy or motives for the study; no confidence numbers on any tag. The "AI" in the
hook and aha is the episode's own tiny snow rule (it does call `husky-snow.jpg` a wolf: `rule(HERO) == 'wolf'`).

**Hook style: mystery / detective** (the AI's mistake is on screen; find the clue). **Guess format: clue chips with
icons** (eyes / ears / snow), not numbers.

## Files
- `short/wolf.tsx` (shared scenes, `T = {en, zh}`, timings from `at()`; exports `WolfShort({timeline, lang})`,
  `WolfCover({lang})`), `short/Short.tsx` (EN), `../../2026-12-08-ai-wrong-zh/short/Short.tsx` (zh).
- Frame: `ShortFrame`, badge "Math Inside AI" / "AI里的数学", captions words (EN) / box (zh), `MUSIC`.
- Assets (gen_image, made by the long-video build, in `studio/public/2026-12-08-ai-wrong/`): `husky-snow.jpg`,
  `husky-thumb.jpg`, `snow-mask.png` (white = snow), `wolf-snow.jpg`, `husky-grass.jpg`. All AI-generated.

## Reuse from the long video (`../Composition.tsx`, once built; add `export`)
The AI-view rendering of `husky-snow.jpg` (photo at ~20 % brightness, desaturated, only the snow glowing through
`snow-mask.png`, the green scan line), the amber "WOLF" pill with its leader line to the snow (husky tag = blue pill),
the flat SVG photo cards (wolf / husky head on a snow or grass strip, word label under), the ✓ / ✗ marks
(`#21c45d` / `#ef4343`), the score meter (0–100 % bar, score ≥ 96 px, coin tick at 50 %), the clue chips row from
`perfect` L5 (ears, eyes, fur, snow). Export them under whatever names the builder used; don't redraw.

## Layout (1080×1920, light ShortFrame background, one dark "AI window")
- Platform UI: top ~200, bottom ~340, right ~160 below y≈900. Captions own y 1330–1500.
- **Series chip** y≈280 centred ("Math Inside AI" / "AI里的数学", green rim, 44 px).
- **Headline** y≈350, 72 px, centred: EN "100% on practice…" (zh "练习满分……"). Not the spoken words.
- **AI window / photo**: rounded square x 140…940, y 440…1040 (800 × 600 crop of `husky-snow.jpg`, face in the upper
  part, snow along the bottom), dark rim.
- **Guess chips** y 1070…1290, x 60…920: three chips 270 × 220 at x 60 / 355 / 650, each a flat icon (≈ 110 px) over a
  word (60 px): **eye** "eyes" (blue rim; zh "眼睛"), **ear** "ears" (violet; zh "耳朵"), **snowflake** "snow" (amber;
  zh "雪"). Simple flat SVG icons, no photo crops.

## Scenes (line numbers 0-based)
- **hook** (frame 0, no fade-in): `husky-snow.jpg` in full colour in the window, the amber "WOLF" pill (zh "狼") already
  on it at the upper right with a leader line pointing vaguely at the dog (not yet at the snow), and a tiny "100 %
  practice" chip (zh "练习 100%") at the window's top-left. Motion in the first second: `PushIn frames={30}` on the
  photo, the WOLF pill wobbles in (scale 0.9 → 1, rotate −4° → 0), chips settle 0.92 → 1 (4-frame stagger, click each).
  `SFX.whoosh` 0.2 at 0.
- **guess** L0 "Eyes, ears, or snow? Comment your guess!": chips pulse, `<CommentBubble text="Comment your
  guess!" choices={3} y={1100} />` (zh "评论你的猜测！").
- **aha** (chips fade; the window becomes a light card table for L0–L1, then dark again for L2):
  - L0 "Its practice photos: ten wolves, every one with snow behind it.": header "practice photos"
    (zh "练习照片"); `wolf-snow.jpg` small (≈ 220 px) as "this is what a card stands for", then 10 wolf cards deal in
    a 2 × 5 grid (≈ 150 px each, white snow strips) on "ten wolves"; on "snow" ring the snow strip of 3 cards.
  - L1 "Ten huskies, and not one has snow.": 10 husky cards deal in below (green grass strips), label "no snow"
    (zh "没有雪").
  - L2 "It sorts all twenty right. A perfect score! Now watch what it really looks at.": all 20 cards get their tag
    (wolf amber / husky blue) + ✓ in a quick ripple (≈ 1 s), the score meter fills to "20 / 20 = 100 %" on "perfect
    score". On "Now watch" crossfade back to the hero photo in the window; a green scan line sweeps left → right over
    it and behind it the photo turns into the AI view (dark, only the snow glowing) while the WOLF pill's leader line
    swings down to point at the snow (thumbnail a in motion, done before the line ends). `SFX.whoosh` on the sweep,
    `SFX.riser` 31 frames before the scene ends.
- **reveal**
  - L0 "The snow! Snow means wolf. It never learned what a wolf looks like.": the "snow" chip returns centred under the
    window and pops (green ✓) ON "snow" (≈ `at(scene, 0, 0.05)`; zh "是雪" at the line start), chime + `Confetti` at
    the end of "Snow means wolf"; a red ✗ lands on the WOLF pill ("it's a husky" small, zh "其实是哈士奇") on "never
    learned"; the eyes / ears chips slide in small, greyed.
  - L1 "On ten new photos, it got just forty percent right. A coin flip gets about fifty percent!": the window shows the
    10 NEW cards (2 wolf-snow, 3 wolf-grass, 3 husky-snow, 2 husky-grass, each labelled) with ✓ ✓ / ✗ ✗ ✗ / ✗ ✗ ✗ /
    ✓ ✓ in a ripple; the meter drops 100 % → **40 %** on "forty percent" (label "new photos" / zh "新照片"); a coin icon
    with a tick at 50 % on the same bar on "fifty percent". `SFX.buzz` 0.15 on the drop.
  - L2 "Researchers really built a bad AI like this on purpose, in a study from two thousand sixteen.": a plain paper
    icon (no logo) with a "2016" chip pops on the year, credit small "Ribeiro, Singh & Guestrin, 2016" and the title
    “Why Should I Trust You?” (zh 《我为什么要相信你？》 + the English title small); a stamp "on purpose" (zh "故意的")
    on "on purpose". No figure from the paper.
- **end** (`hold: 0.8`) "The full episode shows you how to catch an AI like this yourself.": cut back to the hook layout
  exactly (full-colour husky, WOLF pill at its frame-0 place, "100 % practice" chip, three unmarked chips),
  `<CtaPill start={at(scene, 0)} y={1100} />` (zh `text="练习更多题，就在 vantee.ai"`), pill gone ≥ 10 frames before
  the last frame (loop).

## zh differences
Text from `T.zh`: headline "练习满分……", tags "狼" (amber) / "哈士奇" (blue), chips "眼睛" / "耳朵" / "雪", "练习照片",
"没有雪", "新照片", "其实是哈士奇", "故意的", 《我为什么要相信你？》. `captions="box"`, `ZH_FONT`. Pops from `at()`.

## ShortCover (`WolfCover({lang})`, 1080×1920, no answer)
Thumbnail a's split stacked: dark `AIPanel` full-bleed, series chip y 280, hook from thumb a (it doesn't give the
answer; thumb c's "It Only Saw SNOW" does, so don't use c): EN "100% Right," / "Still WRONG" (WRONG amber `Glow`), zh
"练习全对，" / "还是错", 110 px at y≈380–620; below it `husky-thumb.jpg` (≈ 820 px square) with its lower half the AI
view (scan line horizontal here: photo on top, AI view below), the amber "WOLF" pill on the AI half. The cover's AI
half is the dimmed, desaturated photo WITHOUT the snow glow and the leader points at the dog (the snow glow would give
the answer away). Nothing in the bottom 340 px.

## Checks
TTS `--check` both slugs; 35–45 s (the zh cut is the longest, ≈ 45–47 s estimated: if it runs over 45 s, drop
"抛硬币也有大约百分之五十！" last, never the 40 %). Preview tile incl. frame 0 and last frame: the snow ✓ never before "snow", the AI-view sweep (which
shows the answer) only from aha L2 "Now watch", tags with no %, NEW cards exactly 2/3/3/2, 40 % on its word, nothing
under captions / right UI, last frame = frame 0 layout.
