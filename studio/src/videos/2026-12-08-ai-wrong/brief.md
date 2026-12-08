# Builder brief: 2026-12-08-ai-wrong ("The Math Inside AI" ep 12, "When AI Gets It Wrong", season finale)

Read `.claude/skills/math-ai/SKILL.md` (series rules, § Lessons so far), then follow `.claude/skills/math-explainer/SKILL.md`
steps 4–7 (voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract:
no maths or meaning changes; reword only lines TTS mishears, and list each rewording. The `last-answer` + `challenge`
scenes are written by `.claude/skills/math-formula/scripts/challenges.py` (after the orchestrator merges
`videos/<slug>/challenge.json`): don't edit them by hand; draw them as `2026-12-07-ai-pixels` / the formula videos do
(`lib/Challenge.tsx`). This is the LAST row of `episodes.md`, so its challenge card says the answer comes in the pinned
comment (challenges.py does that). After TTS, run `python3 .claude/skills/math-formula/scripts/challenges.py --tts
2026-12-08-ai-wrong` once to refresh the meta.json chapter list. Model for code and look:
`studio/src/videos/2026-12-07-ai-pixels/Composition.tsx` (`AIPanel` / `Glow` / `AIThumbFrame` from `lib/AIView.tsx`) and
ep 5 `studio/src/videos/2026-12-07-ai-best-line/Composition.tsx` (the plant chart, dots, rule lines, red error bars:
reuse its look so the plant returns looking the same).

## Data and assets (never type a number that isn't here or in `verify.py`)
- gen_image stills (exact prompts in `videos/2026-12-08-ai-wrong/packaging.md`), in `studio/public/2026-12-08-ai-wrong/`:
  `husky-snow.jpg` (hero: thumbnail, intro, `perfect` L3, summary), `husky-thumb.jpg` (its 1:1 face + snow crop),
  `husky-grass.jpg`, `wolf-snow.jpg`, `wolf-grass.jpg` (one example of each kind of photo card). `bean.jpg` = a copy of ep
  5's (`cp`, don't touch ep 5's folder). All are AI-generated: the description already says so.
- **Snow mask** for the AI view (intro, thumbnail, `perfect` L4, `catch` L3): a soft-edged mask of the snow area of
  `husky-snow.jpg` (bottom third). Make it once by hand as `snow-mask.png` (white = snow, black = rest; a blurred
  polygon is fine) so the "AI view" lights only the snow. If that's awkward, a gradient band over the bottom third.
- **Photo cards** (practice and new sets): flat SVG cards ≈ 150 × 150, rounded, NOT photos: a simple friendly animal
  head (wolf = grey with tan cheeks and amber eyes; husky = grey/white mask with blue eyes) on a ground strip: white with
  snowflakes = snow, green = grass. A small word label under each ("wolf" / "husky") so kids never have to tell them
  apart by drawing. The four photos are shown big only as "this is what a card stands for" examples.
- Sets (from `verify.py`):
  - `PRACTICE`: 10 × (wolf, snow) + 10 × (husky, grass). Rule: snow → "wolf", no snow → "husky". Score 20 / 20 = 100 %.
  - `NEW` (try-it 1): 2 × (wolf, snow), 3 × (wolf, grass), 3 × (husky, snow), 2 × (husky, grass): 5 wolves, 5 huskies.
    Right: wolves in snow (2) + huskies on grass (2) = 4 of 10 = 4/10 = 40 %. Coin ≈ 50 %.
- Plant (ep 5): practice days `DATA = (1, 3) (2, 4) (3, 7) (4, 10)` cm. Rule A = 2 × day + 1 → 3, 5, 7, 9; errors 0, 1,
  0, 1 (total 2, mean 1/2). **Wiggly curve** = the cubic through the four dots:
  `h(d) = (−d³ + 9d² − 17d + 18) / 3`; values d = 0…7: **6, 3, 4, 7, 10, 11, 8, −1** (draw it with ≥ 100 samples on
  d ∈ [0, 7]; it dips to ≈ 3.0 just after day 1, peaks ≈ 11.06 near day 4.9, falls to −1 at day 7). New days `TEST`:
  day 5 → 12 cm, day 6 → 13 cm. Rule A: 11, 13 → errors 1, 0 → mean 1/2. Wiggle: 11, 8 → errors 1, 5 → mean 3.
  Chart: x = day 0…7, y = −2…14 cm (gridlines every 2; a "0 cm" line drawn darker so "below zero" is visible).

## Look
- **Two worlds** (series rule): the AI's view (the photo with only the snow lit and the WOLF tag, the plant chart with
  its glowing curve) on the dark `AIPanel`, glowing; teaching cards (photo-card tables, score cards, pause cards,
  the three habits, math-used, challenge, summary text) on the light Vantee background. Crossfade between worlds.
- **Tags**: the rule's answer on a card or photo is a pill: "wolf" amber, "husky" blue; a result mark ✓ green / ✗ red
  (`#21c45d` / `#ef4343`) beside it. No confidence numbers anywhere (none are computed).
- **Score meter** (reused in `perfect`, `try1-answer`, `math-used`): a horizontal bar 0–100 % with the score big (≥ 96 px).
- **The wiggly curve**: amber glow (`AI` amber); rule A: green line, as ep 5. Error bars red, with their number.
- Dim what isn't talked about (lesson): when a line talks about one group of cards or one day, the rest drop to ~30 %.
- Every said number on screen at that moment; captions at the bottom, keep the stage above y ≈ 860.
- **Strong motion beats**: (1) intro: the scan line turning the husky's right half into the AI view (thumb a in motion);
  (2) `new-days` L5–L6, the "whoa" beat: the wiggly curve, so far drawn only to day 4.5, keeps drawing past the last dot,
  bends DOWN through day 6 (8 cm) and dives below the 0 cm line at day 7 (−1), while rule A's straight line runs on
  calmly through 11 and 13. A small red ✗ lands on day 6 and a little cartoon pot "shrinks" next to the −1.
- No robot heads, no brains, no logos, no brand UI. The 2016 study is credited small: "Ribeiro, Singh & Guestrin, 2016,
  “Why Should I Trust You?”". Don't draw or copy the paper's figure; the study scene uses our own cards and the hero photo.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (chapter "Why call it a wolf?", dark): frame 0 = `husky-snow.jpg` big, centred (≈ 760 px), as thumb a,
  no tag. L0: slow push-in; at "a wolf" a vertical glowing scan line sweeps left → right over the RIGHT half; behind it
  that half turns into the AI view (photo at ~20 % brightness, desaturated, only the snow glowing via `snow-mask.png`)
  and the amber "WOLF" tag pops on, a leader line pointing at the snow. Done by ≈ 0:05. L1: a score chip "practice
  photos: 100 %" slides in on the left at "one hundred percent"; at "That's the problem." it gets a small "?".
- **hello**: name line; L1: icon row: two rule cards ("rule 1", "rule 2") → "new examples" stack → a magnifier with ✗.
- **recall** (light): L0 ep 11 recap in one shot: a small question tree (one yes/no node splitting into two, then four),
  a "÷ 2" chip on each split; then at "too many" the tree grows extra tiny branches until every leaf holds one example
  card, label "memorized". Don't show ep 11's numbers. L1: title card "Too perfect?" with the husky chip and a plant chip.
- **photos** (chapter "The snow clue", light): L0 header "Practice photos"; `wolf-snow.jpg` and `husky-grass.jpg` small
  at the top as examples. L1: 10 wolf cards deal in (a row of 10 or 2 × 5), every ground strip white; ring the snow on 2–3.
  L2: 10 husky cards deal in below, green ground; label "no snow". L3: a yes/no node "Snow?" appears (ep 11's look);
  the 20 cards fly into two piles under "yes" and "no": all wolves under yes, all huskies under no. L4: the rule card
  "Snow? → wolf · No snow? → husky".
- **perfect**: L0 each of the 20 cards gets its tag + ✓ in a quick ripple. L1 "20 / 20 = 100 %" on the score meter, big.
  L2 a magnifier over the rule card: "what did it learn?". L3 (dark) `husky-snow.jpg` again; the snow lights up; tag
  "wolf" + red ✗ on the dog ("it's a husky"). L4 split: a wolf face icon crossed out (grey) vs a snowflake icon glowing,
  label "it learned: snow". L5 a row of possible clues as chips (ears, eyes, fur, **snow**); "snow" glows; chip
  "any clue that works on the examples".
- **try1** (pause, light): the 10 `NEW` cards in a 2 × 5 grid grouped as: wolves in snow (2), wolves on grass (3),
  huskies in snow (3), huskies on grass (2), each card with its word label; header "Rule: snow → wolf". Question
  "How many right? As a %?" and `<Countdown seconds={5}>`. No tags or ✓/✗ yet.
- **try1-answer**: one group per line, the others dimmed. L0 wolves in snow: tags "wolf" + ✓ ✓, counter "right: 2".
  L1 wolves on grass: "husky" + ✗ ✗ ✗ (show `wolf-grass.jpg` small as the example). L2 huskies in snow: "wolf" + ✗ ✗ ✗.
  L3 huskies on grass: "husky" + ✓ ✓, counter "right: 2 + 2". L4 "2 + 2 = 4 right" → "4/10 = 40 %". L5 the score meter
  drops from 100 % (label "practice") to 40 % (label "new photos"); a coin icon with a tick at 50 % on the same bar.
- **study** (chapter "A real study", light with the dark photo inset): L0 "2016" chip + a paper icon (plain, no logo) and
  the credit line. L1 two labels "wolf" / "husky" with a sorting arrow. L2 our wolf cards with snow / husky cards
  without, small, with a hand-picked check ✓ ("picked on purpose"). L3 stamp "made bad on purpose" on the rule card.
  (Review fix: study L3 line now adds the reason from the source: "...on purpose, to see whether people could spot the mistake." / zh "...想看看人们能不能发现这个错误。")
  L4 two new cards: one with snow → "wolf", one without → "husky". L5 `husky-snow.jpg` inset tagged "wolf" ✗, then the
  study's name in quotes: “Why Should I Trust You?”. No numbers of photos anywhere.
- **plant** (chapter "Too perfect", dark chart): L0 `bean.jpg` chip → the chart from ep 5 (same look). L1 the four dots
  appear with their numbers 3, 4, 7, 10 (day 1…4). L2 rule A's green line + its two red bars (day 2: 5 vs 4, day 4: 9 vs
  10), each labelled "1". L3 THE wiggly curve draws in from day 0.5 to 4.5, through every dot (each dot flashes as it's
  hit). L4 "total error: 0" + a "perfect!" sticker on the curve; rule A's "total error: 2" beside it, smaller.
- **knobs** (light): L0 rule A card "2 × day + 1" with the 2 and the 1 as dial knobs, label "2 adjustable numbers".
  L1 the wiggle's rule card `(−d³ + 9d² − 17d + 18) ÷ 3` small, its four numbers −1, 9, −17, 18 as four knobs, label
  "4 adjustable numbers = 4 dots". (Don't explain the formula; it's there to show the four knobs.) L2 a mini chart: four
  random dots move to new places and a thin curve re-bends to hit all of them twice in a row. L3 chip "hits every dot ≠
  learned how plants grow".
- **new-days** (chapter "The fair test", dark chart): L0 header "new days (never seen)"; the x-axis extends to 7. L1
  two hollow dots appear: day 5 → 12, day 6 → 13 (white rings, labels). L2 rule A's line extends to day 5: "2 × 5 + 1 =
  11", red bar "1" to the 12. L3 the wiggle extends to day 5: "11", its red bar "1"; chip "tie!". L4 rule A extends to
  day 6: "2 × 6 + 1 = 13", ✓ "0". L5 the motion beat starts: the wiggle bends down to "8" at day 6, red bar "5" (long).
  L6 it dives to day 7: "−1 cm" below the 0 cm line; a tiny pot icon shrinks, label "shorter than nothing!".
- **try2** (pause, light): a 2 × 2 table: rows "rule A" / "wiggly curve", columns "day 5" / "day 6": errors 1, 0 / 1, 5.
  Question "mean error on the new days? who wins?", countdown 5. Answers hidden.
- **try2-answer**: L0 row A: "(1 + 0) ÷ 2 = ½ cm". L1 wiggle row: "(1 + 5) ÷ 2 = 3 cm". L2 a two-column scoreboard:
  practice days: wiggle 0 ✓ vs A 2; new days: A ½ ✓ vs wiggle 3 (big). L3 rule A's practice mean "2 ÷ 4 = ½" next to
  its new-days "½": "same!", label "the real pattern".
- **name** (chapter "Overfitting", light): L0 the word "overfitting" big (the episode's one new word), the wiggle
  thumbnail beside it. L1 the wiggle hugging the dots with tiny "wobble" arrows at days 2–3, versus a faint dashed
  "real pattern" line. L2 a practice sheet with answers written in a memorized column ("A, C, B, …"). L3 the sheet
  "100 %" ✓ → a test paper with new questions ✗. L4 the ep 11 tree chip from `recall` (fully branched, one example per
  leaf) with an "overfit" sticker.
- **catch** (chapter "How to catch it", light): three habit cards build up, one per number. L0 title "3 habits". L1
  card 1 "Hide some examples": a pile of cards split into "learn" and a hidden "test" pile (a cloth over it), then the
  test pile is revealed. L2 card 1's caption "score on never-seen examples". L3 card 2 "Check the clue": the AI-view of
  `husky-snow.jpg` (snow lit) with a magnifier; "it looked at the snow, not the animal". L4 card 3 "Better examples":
  `wolf-grass.jpg` + `husky-snow.jpg` side by side, a snowflake chip crossed out: "snow ≠ clue". L5 a small person icon
  with a paw-print badge ("animal expert") looking at a ✗ card.
- **real** (light): L0 the three habit cards shrink into a row; a big pile of cards behind ("far more examples", no
  number). L1 a locked box "final test" holding a pile. L2 the snow rule's tag "wolf" with a speech bubble "never: maybe?"
  (the tag has no "?" or %), chip "sure ≠ right". L3 a calm scientist-style checklist icon: "test · check · ask".
- **math-used** (chapter "The math you used", light): chips one per phrase: "Fractions & percents: 4/10 = 40 %", "The
  mean: (1 + 0) ÷ 2 = ½", "Samples: practice vs. new"; footer "Grade 5–7 math" + the Vantee.ai logo (`BrandMark`).
  L3: chips gather into one row.
- **last-answer / challenge**: rendered from their `data` as in the other episodes (challenge = this episode's, answer
  in the pinned comment).
- **summary** (chapter "The big idea", season close): L0 thumb a style split (`husky-thumb.jpg` | its AI view with the
  WOLF tag), text "Test on new examples, not just practice." L1–L3 a season wall: small glowing tiles, one per idea, lit
  as they're said: L1 the kitten number grid (ep 1), word dots on a map (ep 2); L2 a decider "× +" (ep 4), the plant
  error bars (ep 5), a ball rolling into a valley (ep 6); L3 a next-word bar chart (ep 7), the edge-outline kitten (ep 9),
  a yes/no tree (ep 11). The other tiles (eps 3, 8, 10, 12) are on the wall too, dimmer, so the wall shows 12 tiles
  ("12 episodes"). L4 the whole wall lights; text "AI isn't magic. It's math you already know." L5: `SignOff` text
  "Keep asking how things work!" (no "next time" chip: season finale).

## Thumbnails (`Thumb`, prop `v`, default `a`; see `videos/<slug>/packaging.md`)
- **a**: `AIThumbFrame` (chip off), hook `['100% Right,', 'Still', <Glow amber>WRONG</Glow>]`; right: `husky-thumb.jpg`,
  its right half the AI view at a green scan line (dimmed photo, glowing snow, "WOLF" amber pill with leader to the snow).
- **b**: hook on top (same words); `husky-thumb.jpg` small left in full colour → arrow → the AI-view card (bigger, brightest).
- **c**: a's visual, hook `['It Only', 'Saw', <Glow>SNOW</Glow>]`.
Render the three (`thumb-a/b/c.jpg`), then the feed test + blind check (SKILL.md § Packaging steps 4–5).

## zh twin (`2026-12-08-ai-wrong-zh`, narration already written, same scene ids and line counts)
Terms: 哈士奇, 狼, 练习照片 / 练习例子, 新照片, 雪规则, 规则A, 弯弯曲线 (the wiggly curve), 过拟合, 平均误差, 可以调的数,
决策树, 判断器. On-screen tags: "狼" amber, "哈士奇" blue; thumbnail hooks: a `['练习全对，', <Glow amber>还是错</Glow>]`,
c `['它只看到了', <Glow>雪</Glow>]`; the study's name on screen: 《我为什么要相信你？》 (+ the English title small).
Covers 3:4 / 4:3 from `Cover({ wide })` in the zh Composition as the series does.

## Truth notes (don't "improve" these)
- [LIME] Ribeiro, Singh, Guestrin 2016, "Why Should I Trust You?" (KDD; arXiv 1602.04938 v3 §6.4, Fig. 11): task
  "distinguishing between photos of Wolves and Eskimo Dogs (huskies)"; training images "hand selected such that all
  pictures of wolves had snow in the background, while pictures of huskies did not"; "We trained this bad classifier
  intentionally"; "the classifier predicts "Wolf" if there is snow (or light background at the bottom), and "Husky"
  otherwise"; Fig. 11a "Husky classified as wolf". Say and show nothing more (no photo counts, no accuracy, no reason why
  they did it beyond "on purpose").
- The wiggle's "four adjustable numbers" are the cubic's four coefficients; "a curve can bend through any four dots on
  different days" = cubic interpolation (verify.py checks 200 random sets).
- "They usually keep a pile of examples hidden" = a held-out test set: standard practice, hedged with "usually".
- "A coin flip gets about fifty percent" = random guessing between two answers: half right on average.
- No real-world numbers are used in this episode except the year 2016.

## Checks before the full render
`VNT_ONLY=2026-12-08-ai-wrong node studio/stills.mjs 2026-12-08-ai-wrong --out <dir> --lines --sheets < /dev/null` and
look at every sheet: every said number on screen, nothing over the captions, no overlapping labels, the try-it answers
(4 / 40 %, ½ and 3) never shown before their answer scenes, the dark / light worlds consistent, the wiggly curve passing
exactly through the four dots and through 11, 8, −1 at days 5, 6, 7. Then
`.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-wrong <poster_seconds>`.
