# Builder brief: 2026-11-18-isosceles-perimeter-20

Question `amc_practice_amc8_geometry_template:c1-576` (no bank figure). Answer **B = 41**
(fix the equal sides = "legs" L; the base b runs from 1 to the smaller of 2L − 1 (triangle rule) and 19 − 2L (perimeter):
1, 3, 5, 7, 9, 7, 5, 3, 1 = 25 + 16 = 41). Variant (perimeter 16 OR LESS) answer **28** (1, 3, 5, 7, 6, 4, 2).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: **surprise** (legs of 5 give 9
triangles, legs of 9 give just 1; payoff in `table` L4 and L7).
`caption_digits: true` is set. Add `captions` overrides where digits read oddly: side lists as `5, 5, 2`, `1, 1, 1`,
`9, 9, 1`, `6, 6, 6`, `5, 5, 10`; `traps` L0 and L2 run ~90 chars even in digits, keep them to 2 lines (override
  if needed); "whole-number" stays; "five by five" → `5 × 5`; "nine by nine" → `9 × 9`.

Different from `2026-10-30-perimeter-24-triangles` (all triangles, exact perimeter 24, "longest side < half", gap trick):
this one is isosceles only, a perimeter BOUND, and its spine is "fix the equal sides, the base has two ceilings, take the
smaller". Don't reuse that video's visuals (its longest-side list / gap bars).

Choices (letters fixed): A `35`, B `41`, C `45`, D `50`, E `81`.
Prompt on screen: "How many isosceles triangles have whole-number side lengths and a perimeter less than 20? An equilateral
triangle counts as isosceles. (Triangles with the same three side lengths count as one.)"

## Global rules
- **Never show 41 / "B" as a result before `total` L3**, and never the full pyramid, "25 + 16", or the column counts of
  legs 6–8 before the line that says them. Never show 28, the 6 / 4 / 2 tail, or a lopsided pyramid before `variant-answer`
  (after try2). No counter that sweeps through choice values (35, 45, 50, 81 must not flash by in a running total;
  the sol2 count 81 is first shown on `sol2` L3, where it is said).
- **Central object: the legs × base dot chart** (right ~60% of the stage). x-axis "legs" 1…10 (columns), y-axis "base"
  1…17 (y UP, maths style), small grey grid dots at every (legs, base) point with legs 1–9, base 1–17. A valid triangle =
  big green `#21c45d` dot. Two ceiling lines drawn as step outlines over the columns:
  - **triangle ceiling** (purple `#7b61ff`, label "base < 2 × legs"): top of column L at base 2L − 1;
  - **perimeter ceiling** (orange `#f5a524`, label "2 × legs + base ≤ 19"): top of column L at base 19 − 2L.
  Each column fills bottom-up one dot at a time (quick, ~3 frames per dot) up to the LOWER ceiling, with its count chip
  under the column. Never tween dots through invalid positions.
- **Left panel: the current triangle** drawn to scale (unit ≈ 22 px, apex up, base on a baseline at y ≈ 760), legs in
  primary `#0cc281`, base in purple, side labels ≥ 48 px. During the table it shows the column's tallest base.
- Equation rows (when used) one idea per row, KaTeX ≥ 48 px, every row ends before x ≈ 1880. Stage above y ≈ 860.
  Trap red `#ef4343` for trap cards and strikes; success `#21c45d`; text `#333`.
- No jargon on screen: no "triangle inequality", no Σ, no "complement". Use "legs" and "base" (defined in `rules` L0).
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.
- **Off-scale before the pause** (intro … try1): the question-card triangle is a generic isosceles outline with "?"
  sides; nothing on screen may let a viewer read off a count. The intro's hook figure (below) only shows what L0 says.

## intro (1 line, chapter "The question")
- L0 (frame 0): two mini panels side by side. Left "legs 5": a row of 9 small separate triangles (legs 5, bases 1…9, NOT overlaid),
  chip "9". Right "legs 9": one tall thin
  triangle 9, 9, 1, chip "1" with "just ONE?" in red. Shown: 20 (as "perimeter < 20"), 5, 9, 9, 1. No choices yet.

## question (3 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0; the hook panels shrink aside. Mark-sweep "isosceles",
  "whole-number side lengths", "perimeter less than 20". Shown: 20.
- L1: mark "An equilateral triangle counts as isosceles".
- L2: mark "same three side lengths count as one". **At the END of L2 the choices row pops in** (A 35 … E 81), not read.
  Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top.
- L1: two small icons: isosceles (two tick marks on equal sides) "at least 2 equal", equilateral (three tick marks)
  "all 3 equal". Shown: 2, 3.
- L2: chip `5, 5, 2` with a small triangle; then chip `perimeter < 20 → total ≤ 19`. Shown: 5, 5, 2, 20, 19.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## rules, Solution 1: fix the equal sides (4 lines)
- L0: left-panel triangle (say 5, 5, 4): legs glow green, label "legs"; base glows purple, label "base". Shown: none new.
- L1: rule card 1 (orange): `leg + leg + base ≤ 19`. Shown: 19.
- L2: rule card 2 (purple): `leg + leg > base`; then a mini demo 2, 2, 4: the two legs swing down and lie flat on the
  base (a straight line), red "flat!" tag. Shown: 2, 2, 4.
- L3: small grey check `leg + base > leg ✓ always`, then both rule cards slide to the top-right corner (kept small).

## table (8 lines): the dot chart builds column by column
- L0: the empty dot chart appears (axes, grey dots); a "legs →" / "base ↑" label pair. No ceilings yet.
- L1: column 1: purple ceiling at base 1 ("1 + 1 = 2 → base < 2"); 1 green dot; triangle 1, 1, 1; chip "1".
  Shown: 1, 2, 1, 1, 1.
- L2: column 2: purple ceiling at 3 ("base < 4"); 3 dots; chip "3". Column 3: ceiling at 5 ("base < 6"); 5 dots, chip "5".
  Shown: 2, 4, 1, 2, 3, 3, 6, 1–5.
- L3: column 4: ceiling 7 ("base < 8"); 7 dots; chip "7"; orange perimeter ceiling for column 4 drawn faintly at 11, well
  above, UNLABELLED, with a bare green ✓ beside it. Shown: 4, 8, 1–7, 7.
- L4: **the crossover**: column 5: purple ceiling at 9 ("base < 10") AND orange ceiling at 9 ("10 + base ≤ 19") meet at
  the same height; both lines glow; 9 dots; chip "9"; triangle 5, 5, 9. Callback badge to the hook: "legs 5 → 9 ✓".
  Shown: 5, 10, 10, 19, 9.
- L5: from here the orange ceiling is the lower one. Column 6: purple ceiling at 11 (faint, above, unlabelled), orange at 7
  ("12 + 7 = 19"); 7 dots, chip "7". Shown: 6, 12, 7, 19.
- L6: column 7: orange at 5 ("14 + 5 = 19"), chip "5". Column 8: orange at 3 ("16 + 3 = 19"), chip "3".
  Shown: 7, 14, 5, 19, 8, 16, 3.
- L7: column 9: orange at 1 ("18 + 1 = 19"); 1 dot; chip "1"; triangle 9, 9, 1 (tall, thin); callback badge
  "legs 9 → just 1 ✓". Then column 10 tag "10 + 10 = 20 ✗" in red, no dots. Shown: 9, 18, 1, 19, 9, 9, 1, 10, 20.

## total (4 lines)
- L0: the 9 count chips glow left to right: 1, 3, 5, 7, 9, 7, 5, 3, 1 (a mountain outline over the dot columns).
- L1: the left five columns' dots (1 + 3 + 5 + 7 + 9) slide into nested L-shapes forming a 5 × 5 square (each odd number
  a different tint, the L's wrapping a corner). Label `1 + 3 + 5 + 7 + 9 = 5 × 5 = 25`. Shown: 1, 3, 5, 7, 9, 5×5, 25.
- L2: the right four columns (7 + 5 + 3 + 1) form a 4 × 4 square. `7 + 5 + 3 + 1 = 4 × 4 = 16`. Shown: those.
- L3: `25 + 16 = 41`; at the END of L3 the answer badge "41 — choice B" + chime (strong motion beat). Shown: 25, 16, 41, B.

## sol2, Solution 2: take away the broken ones (9 lines). Same dot chart, reset.
- L0: chart reset to grey; title chip "count all, then take away". Shown: none.
- L1: purple ceiling hidden; only the orange perimeter ceiling. Column 1 fills with 17 grey-blue dots (base 1–17);
  row `2 + 17 = 19`. Shown: 1, 2, 17, 19.
- L2: columns 2…9 fill: 15, 13, …, 1 (count chips 17, 15, … 1; the line says 17, 15 and "down to 1"). Shown: 17, 15, 1, 9.
- L3: the staircase of chips glows; quick reshuffle (or just a label) "9 odd numbers → 9 × 9 = 81 pairs". Shown: 9, 9×9, 81.
- L4: the purple line returns; every dot ABOVE the purple ceiling (base ≥ 2 × legs) turns red (column 1: bases 2–17). Chip "16" red.
  Label "broken: base ≥ 2 × legs". Shown: 2, 1, 2–17, 16.
- L5: column 2 reds 4–15 → "12"; column 3 reds 6–13 → "8"; column 4 reds 8–11 → "4". Shown: 2, 4–15, 12, 3, 6–13, 8, 4,
  8–11, 4.
- L6: column 5: a ghost red dot at base 10 sits ABOVE the orange ceiling, with `5 + 5 + 10 = 20 ✗`. Shown: 5, 10, 20.
- L7: `16 + 12 + 8 + 4 = 40`, `81 − 40 = 41` ✓ (green); the remaining green dots are exactly the Solution 1 pyramid.
  Shown: 16, 12, 8, 4, 40, 81, 41.
- L8: small card "pick it when the bad cases have a pattern: 16, 12, 8, 4". Shown: 16, 12, 8, 4.

## traps (5 lines), red trap cards, one per line (choice letter + value + the working)
- L0: card A `35`: the six equilateral triangles 1,1,1 … 6,6,6 struck from the chart (those dots on base = legs go grey),
  row `41 − 6 = 35`. Shown: 35, 6, 1,1,1, 6,6,6, 41.
- L1: card C `45`: "perimeter 20 counted" → the orange ceiling rises by one in EVERY column (20 − 2 × legs); a new dot
  unlocks only in columns 6, 7, 8, 9 (where orange was the lower ceiling), one each, no side-list labels; small
  `41 + 4 = 45`. Shown: 45, 20, 6, 7, 8, 9, 41, 4.
- L2: card D `50`: plus the five flat ones 1,1,2 … 5,5,10 (base = 2 × legs: dots one step ABOVE the purple ceiling, columns 1–5), row `41 + 4 + 5 = 50`.
  Shown: 50, 5, 1,1,2, 5,5,10, 41, 4.
- L3: card E `81`: mini replay of sol2 L3 "9 × 9 = 81 pairs, no triangle rule". Shown: 81.
- L4: habit card: "each leg length: check BOTH limits, keep the smaller". No numbers.

## variant, Your turn: sixteen or less (2 lines)
- L0: card "Your turn!" with a generic isosceles outline, sides "?" (off-scale, no chart).
- L1: the variant prompt: "How many isosceles triangles have whole-number sides and a perimeter of 16 OR LESS?" with
  "16 OR LESS" marked. Shown: 16. No choices, no chart.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Sixteen or less: the answer (6 lines). A fresh dot chart, legs 1–8, base 1–14.
- L0: orange rule card `leg + leg + base ≤ 16`. Shown: 16.
- L1: purple ceiling columns 1–4 at 1, 3, 5, 7 (base < 2 × legs), dots fill; chips 1, 3, 5, 7. Orange ceiling drawn
  above them, unlabelled, so "stricter" is visible. Shown: 1, 3, 5, 7.
- L2: column 5: purple ceiling at 9 (faint, "triangle rule: 9"), orange at 6 ("10 + 6 = 16"); 6 dots, chip "6".
  Shown: 5, 10, 6, 16, 9.
- L3: column 6 orange at 4 ("12 + 4"), chip "4"; column 7 orange at 2 ("14 + 2"), chip "2"; column 8 tag "8 + 8 = 16:
  no room" (no dots). Shown: 6, 12, 4, 7, 14, 2, 8, 16.
- L4: `1 + 3 + 5 + 7 = 16`, then `16 + 6 + 4 + 2 = 28`; at the END of L4 the answer badge "28" + chime.
  Shown: 1, 3, 5, 7, 16, 6, 4, 2, 28.
- L5: chips 7 and 6 glow side by side over a lopsided mountain outline ("7, then 6"). Shown: 7, 6.

## recap (3 lines)
- L0: rule card: "Fix the equal sides first. Only the base is left to choose." Small triangle with legs green, base purple.
- L1: `base < 2 × legs` and `2 × legs + base ≤ perimeter limit` side by side → "the smaller limit wins". No specific numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy triangle hunting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"Sides of 9: Just ONE?"**; figure: two isosceles
triangles side by side, a squat 5, 5, 9 one and a tall thin 9, 9, 1 one, legs green with tick marks, "perimeter < 20" tag.
No dot chart, no counts beyond the hook, no choices, no 41.

## meta.json (step 7)
- title: `Only ONE Triangle With Sides of 9? | AMC 8 Isosceles Triangles` (62 chars)
- description:
```
How many isosceles triangles have whole-number sides and a perimeter less than 20?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on counting isosceles triangles with whole-number sides, solved by fixing the equal sides and using the triangle rule and the perimeter limit. (Level 5 of 5)
Two equal sides of 5 allow 9 triangles, but two equal sides of 9 allow only 1. Why?
Then try a perimeter of 16 or less on your own.

<chapter lines from tts.py>
```
- pinned_comment: `How many isosceles triangles have whole-number side lengths and a perimeter less than 20? (An equilateral triangle counts, and triangles with the same three side lengths count once.) Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-576`, created `2026-11-18`, posts `[]`, no status.
