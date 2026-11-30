# Build brief: 2026-11-29-two-size-corners

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-135` (difficulty 5). Answer **50** (choice B,
index 1). Variant (every interior angle 90° or 150°, both used; sum of possible side counts) answer **24**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for lines the auto-digits get wrong. Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Every interior angle of a convex polygon is either \(108^\circ\) or
\(162^\circ\), and both sizes are used. What is the sum of all the possible numbers of sides?"
Choices (in this order, lettered A–E): 42, 50, 55, 70, 75.

Hook pattern: **question + guess prompt** ("Which shapes have only 108 and 162 degree corners? Guess a side count!").
No size claim, no choice ruled out, no method named.

## Figures: `polygons.json` (written by verify.py)
Real convex polygons, checked in verify.py (every interior angle is exactly 108° or 162°, all turns one way):
`main-17`, `main-14`, `main-11`, `main-8` (the four answers; `main-8` is the equal-sided alternating octagon),
`variant-10`, `variant-8`, `variant-6`, `regular-20` (all 162°), `regular-5` (all 108°). Each has `points` (px, centred on
(0,0), fits a ~560 px box, y down) and, for the mixed ones, `angles[k]` = interior angle at `points[k]`. Translate/scale
as needed (keep the aspect). Mark 108° corners with a purple `#7b61ff` angle arc and 162° corners with a teal `#0cc281` arc.

## PRE-PAUSE FIGURE RULE (the off-scale rule for this video)
Any closed polygon on screen before try1 ends can be counted, and every count of 8/11/14/17 IS an answer case (an octagon
also kills the 42 trap). So before the pause show **only a fragment**: an open convex chain of 5 edges taken from
`main-14` (points 0→5: corners at points 1..4 are 108°, 162°, 162°, 162°), with the 108° corner at point 1 and the 162° corner
at point 2 labelled "108°" / "162°" (≥ 48 px), the two loose ends fading out into dashed stubs and a big "?" in the
open middle. Never a closed, countable polygon; never 20-gon or pentagon before the pause either. The full shapes appear
only from sol1-list on, each when its case is found.

## Global rules
- Full question card AND the lettered choice row (A 42, B 50, C 55, D 70, E 75) on screen by ~8 s: bring both in at the
  start of `question` (L1 "Hi, I'm Vantee."), the fragment shrinks to the card's right side.
- Never show 50, a ✓ on choice B, "17, 14, 11, 8" or "4X + Y = 20" before their lines (sol1-equation L3 for the equation,
  sol1-list L1–L3 for the counts, the reveal at sol1-list L6).
- The variant's answer 24 and its counts 10/8/6 never appear before variant-answer L4/L5; the variant and try2 cards show
  only the variant question (no choices, no figure that can be counted: a fragment with a 90° and a 150° corner, like above).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Vocabulary: "turn" = exterior angle (72° big turn, 18° small turn); "corner" = interior angle (108° / 162°). On screen keep
  the same words: turn arrows are drawn OUTSIDE the shape (extend the side, arc between extension and next side).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `X` and `Y` (italic, `#7b61ff` for X, `#0cc281`
  for Y) in equations; write `4X + Y = 20`, `72X + 18Y = 360`.
- Answer reveals (sol1-list L6 "Fifty!", variant-answer L5 "Twenty-four!"): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the fragment (see rule above), big, centre. The two labelled corners pulse once each as "108" / "162" are said;
a "Guess a side count!" pill on "Guess". Numbers: 108, 162.

### question, 4 lines
- L1: prompt card (left) + choice row (bottom of stage) in; fragment moves right (scale ~0.7).
- L2: highlight "convex polygon" and "108° or 162°". Numbers: 108, 162.
- L3: highlight "both sizes are used" and "sum of all the possible numbers of sides".
- L4: choices pulse one by one as said: 42, 50, 55, 70, 75.

### asked, 2 lines
Right panel "What we know".
- L1: a small dented shape (a concave arrow-head pentagon, generic, NOT 108/162 angles) with the dent crossed red, beside a
  check-marked bulging fragment; row "every inside angle < 180°". Numbers: 180.
- L2: rows "≥ 1 corner of 108°, ≥ 1 corner of 162°" and "add every side count that works". Numbers: 108, 162 (as labels only).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row + fragment still visible.

### sol1-turns (chapter "Solution 1: count the turns"), 5 lines
Keep using the open fragment (no answer shape may appear before sol1-list).
- L1: a walker dot (with a small heading arrow) moves along the fragment's first edge and turns at the next corner; the
  turn arc is drawn OUTSIDE the shape.
- L2: zoom on the 108° corner: its incoming side is extended (dashed); the angle between the extension and the next side
  is the turn. Row `180 − 108 = 72`. Numbers: 108, 180, 72.
- L3: same for a 162° corner: row `180 − 162 = 18` (the turn arc is visibly thin). Numbers: 162, 180, 18.
- L4: the walker's start arrow is drawn ghosted; a loop arrow icon brings the walker back so its heading matches the ghost
  exactly. No closed, countable polygon.
- L5: turn arrows slide to one centre point and fan into a full circle; label `360°`. Numbers: 360.

### sol1-equation, 4 lines
Equation rows on the right; on the left two turn chips "72° turn × X" and "18° turn × Y".
- L1: chips appear. Numbers: 72, 18.
- L2: row `72X + 18Y = 360`. Numbers: 72, 18, 360.
- L3: "÷ 18" arrows under each term, then row `4X + Y = 20`. Numbers: 18, 4, 20.
- L4: rows `X ≥ 1, Y ≥ 1` and `sides = X + Y`. Numbers: 1.

### sol1-list, 6 lines
A table (X | Y | sides) builds row by row on the left; on the right, the matching real polygon from `polygons.json` draws
itself as each row lands (scale ~0.75, the X corners purple-arced, Y corners teal), replacing the previous one (keep small
ghost thumbnails of earlier ones in a strip).
- L1: row `1 | 16 | 17` with the working `4 + Y = 20 → Y = 16`, `1 + 16 = 17`; draw `main-17`. Numbers: 1, 4, 20, 16, 17.
- L2: rows `2 | 12 | 14` (draw `main-14`) and `3 | 8 | 11` (draw `main-11`). Numbers: 2, 12, 14, 3, 8, 11.
- L3: row `4 | 4 | 8` (draw `main-8`), then a red row `5 | 0 | –` struck with tag "no 18° turns". Numbers: 4, 8, 5, 0, 18.
- L4: the side column glows: 17, 14, 11, 8. Numbers: 17, 14, 11, 8.
- L5: row `17 + 14 + 11 + 8 =` (no total yet).
- L6: `= 50` lands; choice B turns green with ✓. Chime at line end. Numbers: 50.

### sol2 (chapter "Solution 2: trade small turns for big ones"), 7 lines
- L1–L2: draw `regular-20` (teal arcs); row `18 × 20 = 360`, label "20 sides". Numbers: 162, 18, 20, 360.
- L3: four small turn arcs merge into one big arc; row `4 × 18 = 72`. Numbers: 4, 18, 72.
- L4: a chain of chips 20 → 17 → 14 → 11 → 8 → 5 with "−3" on each arrow, building as said; label "4 corners → 1".
  Numbers: 4, 1, 3, 20, 17, 14, 11, 8, 5.
- L5: the 20 and 5 chips go red and strike; small `regular-20` and `regular-5` thumbnails beside them with "no 72° turns" /
  "no 18° turns". Numbers: 20, 72, 5, 18.
- L6: the four remaining chips 17, 14, 11, 8 move into a row.
- L7: arcs pair 17–8 and 14–11; rows `17 + 8 = 25`, `14 + 11 = 25`, `25 + 25 = 50`. Numbers: 17, 8, 25, 14, 11, 50.

### sol2-check, 3 lines
- L1: `main-8` (alternating octagon) with labels; row `4 × 108 + 4 × 162 = 1080`. Numbers: 8, 4, 108, 162, 1080.
- L2: row `(8 − 2) × 180 = 6 × 180 = 1080` with a green ✓. Numbers: 8, 6, 180, 1080.
- L3: "When to use it" pill: "the small turn divides the big one: 18 into 72". Numbers: 18, 72.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (75): row `50 + 20 + 5 = 75`; then `regular-20` thumbnail tagged "no 108° corner" and `regular-5` tagged
  "no 162° corner", and the row is struck. Numbers L1: 75, 20, 5, 50. L2: 20, 108, 5, 162.
- L3 (70, 55): rows `50 + 20 = 70` and `50 + 5 = 55`, each struck. Numbers: 70, 20, 55, 5.
- L4–L5 (42): row `17 + 14 + 11 = 42`; then the `main-8` thumbnail slides in green ("4 + 4 ✓") and the 42 row is struck.
  Numbers L4: 42, 17, 14, 11. L5: 4, 8.

### variant (chapter "Your turn: 90° or 150°"), 2 lines
Variant card with the question text and a fragment with one 90° and one 150° corner (open chain, not countable).
Numbers: 90, 150.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "90° or 150°: the answer"), 5 lines
- L1: rows `180 − 90 = 90`, `180 − 150 = 30`. Numbers: 180, 90, 150, 30.
- L2: rows `90X + 30Y = 360` → `÷ 30` → `3X + Y = 12`. Numbers: 90, 30, 360, 3, 12.
- L3: table rows `1 | 9`, `2 | 6`, `3 | 3`, then red struck `4 | 0`. Numbers: 1, 2, 3, 9, 6, 4, 0.
- L4: sides column 10, 8, 6 with `variant-10`, `variant-8`, `variant-6` thumbnails; row `10 + 8 + 6 =`. Numbers: 10, 8, 6.
- L5: `= 24` green badge (chime at line end). Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Walk once around a convex shape: the turns add up to 360°." Numbers: 360.
- L2: card "Count the turns of each size → list every whole-number mix → add the side counts." (no numbers)
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Take care!" />`.
  Exact sign-off line: "Next time you see a stop sign, find its corner angle with the turn trick. Take care!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Count the Sides?"**. Figure: the open fragment (like the intro) big, its 108° corner
purple-arced and 162° corner teal-arced with big labels, a "?" in the opening. No closed polygon, no 50, no choice row.

## Title + thumb options
1. `108° and 162° Corners: Which Polygons Fit? | AMC 8 Geometry` (59) + "Count the Sides?"  ← picked
2. `Mix 108° and 162° Corners: Which Polygons? | AMC 8 Geometry` (59) + "How Many Sides?"
3. `A Polygon With Just 108° and 162° Angles | AMC 8 Geometry` (57) + "Every Shape Possible?"
4. `Only 108° and 162° Corners: Add Every n | AMC 8 Geometry` (56) + "Which Shapes Work?"
5. `108° or 162° Corners Only: Sum of Sides? | AMC 8 Polygon Angles` (63, too long) + "Mix Two Angles?"
#1 beats #2: "Which Polygons Fit?" puts the search word "polygon" in the hook and frees "sides" for the thumb.
Query test: "AMC 8 polygon angles problem", "interior angles 108 162 polygon sides": title has 108°, 162°, Polygons, AMC 8;
description line 1 has "interior angle", "convex polygon", "number of sides".

## meta.json
Written at `videos/2026-11-29-two-size-corners/meta.json` (chapters: add from tts.py output).
