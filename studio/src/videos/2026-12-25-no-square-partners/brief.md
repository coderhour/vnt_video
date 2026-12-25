# Builder brief: 2026-12-25-no-square-partners

Question: `amc_practice_amc10_number_theory_template:c2-027` (AMC 10, level 4, number theory, no bank figure)
Prompt: A set of numbers is chosen from \(\{1,2,\ldots,50\}\) so that the product of no two different numbers in the set is a perfect square. What is the largest possible size of the set?
Choices A 25 / B 30 / **C 31** (correct_index 2) / D 32 / E 36. Variant: numbers 1 to 30, fewest picks that force a square product → **20**.
Core trick: group numbers by square-free part ("leftover"); take one number per group; count the groups.
Contract: `narration.json` (60 lines) + `verify.py` (asserts every number below). Line numbers are 0-based (L0 = first line of a scene).
Hook pattern: **trap-first** (as assigned; 30). Sign-off: `SignOff text="Keep exploring!"` on recap L2.
Related, not a duplicate: `2026-12-21-two-picks-square` (AMC 8, 1 to 20, probability that two random picks have a square product). It uses the same leftover
idea to count PAIRS; this one asks for the largest clash-free SET (one per group, count the groups, cross-out count, forcing variant). Don't copy its scenes.

## Packaging
Title (59): **1 to 50: No Two Multiply to a Square | AMC 10 Number Theory**. Thumb hook: **"How many can stay?"**
Pairs considered: (1) chosen; (2) "2 and 8 Can't Both Stay. Who Can? | AMC 10 Number Theory" / "Pick the most"; (3) "The Lonely Prime Trick: No Square Pairs | AMC 10" / "Who clashes?";
(4) "30 or 31? The Biggest Set With No Square Pair | AMC 10" / "One more?"; (5) "Can You Pick 25 Numbers With No Square Pair? | AMC 10" / "Try for more".
(1) beat (2): it states the whole puzzle in one line and has the words "multiply" and "square" that people search; (4) shows the answer.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): lines "How many", "can stay?" at 96 px, "stay?" in `#ef4343`. Figure, big: neutral number tiles 1–10 in two rows of five
(150 px), tiles 2 and 8 tilted and outlined red with "2 × 8 = 16" on a pill between the rows. No group colours, no leftovers, no 30 / 31, no choice row.

## Global rules
- 31 is also a plain tile in the 1–50 grid and choice C on the question card: both stay neutral. Never show 31 as a total, or mark C, before sol1-answer L1 (chime at the END of that line).
  In particular sol1-count L2 shows "8 + 23" with NO "= 31". Never show 19 or 20 as a variant result before variant-sol L2 / L4 (20 as the sum on sol2-total L0 and "50 − 20" on traps L1 are fine).
- No group colours, badges or word "leftover" before sol1-leftover L1. No multiples crossed out before sol2-cross.
- Everything above y 860, maths ≥ 48 px, rows end before x 1880. Listed tiles in the grid may be on screen unspoken.
- Tiles never tween through a wrong place: each tile travels straight from its grid cell to its group slot and leaves a faint empty cell.

## Shared figure: the 1–50 grid
- 5 rows of 10. Number n: col = (n − 1) mod 10, row = floor((n − 1) / 10). Tile 82 px, step 90, top left (110 + 90·col, 230 + 90·row): the grid covers x 110–1002, y 230–672. Digits 48 px bold Nunito, white tile, grey border.
- Right panel x 1060–1860 for groups and equations.
- Group slots: leftover badge (round, 82 px) at x 1060, tiles from x 1180 with step 90 (7 tiles end at x 1802). Rows, top y: leftover 1 → 170, 2 → 270, 3 → 370, 5 → 470;
  pair groups two per row: 6 (badge 1060, tiles 1180, 1270) and 7 (badge 1440, tiles 1560, 1650) → 570; 10 and 11, same x → 670.
- Colours: leftover 1 green #0cc281, 2 purple #7b61ff, 3 orange #f59e0b, 5 blue #3b82f6, 6 pink #ec4899, 7 teal #14b8a6, 10 brown #a16207, 11 indigo #4f46e5; alone = grey #64748b. Trap / clash = red #ef4343.
- Groups: 1: 1 4 9 16 25 36 49 · 2: 2 8 18 32 50 · 3: 3 12 27 48 · 5: 5 20 45 · 6: 6 24 · 7: 7 28 · 10: 10 40 · 11: 11 44 (27 tiles).
  Alone (23): 13 14 15 17 19 21 22 23 26 29 30 31 33 34 35 37 38 39 41 42 43 46 47.

## Scenes
- **intro** (≤ 8 s): grid on screen from frame 0. L0: big "30?" stamp on the right, then a red cross on it. L1: tiles 2 and 8 lift out, "2 × 8 = □ × □"-style red spark between them and the text "no two multiply to a square". Don't show a corrected number.
- **question**: full prompt card (KaTeX) up at once, choice row below. L0 highlights "{1, 2, …, 50}"; L1 "the product of no two different numbers … perfect square"; L2 "largest possible size"; L3 lights the choices one by one; L4 name tag.
- **asked**: L0: "16 = 4 × 4" with a 4×4 dot square. L1: tiles 2 and 8, "2 × 8 = 16", red clash line between them. L2: tiles 2 and 5, "2 × 5 = 10", green tick, 10 dots that don't make a square.
- **try1**: PauseCard, question and choices visible, `<Countdown seconds={5}>`.
- **sol1-clash**: three big tiles 2, 8, 18 at the corners of a triangle. L0: red edge 2–8 "2 × 8 = 16", then edge 2–18 "2 × 18 = 36". L1: edge 8–18 "8 × 18 = 144 = 12 × 12". L2: edges fade to thin, "?" in the middle.
- **sol1-leftover**: rows, one per number, square part in a green box, last part in a round badge. L0: "8 = 4 × 2", "18 = 9 × 2". L1: "2 = 1 × 2"; the three 2s pulse, label "leftover" appears. L2: "12 = 4 × 3" badge 3, "16 = 16 × 1" badge 1.
- **sol1-same**: L0: "8 × 18 = 4 × 9 × 2 × 2" (the parts travel out of 8 and 18). L1: green boxes round 4, 9 and (2 × 2), then the row "= (2 × 3 × 2)² = 12²"; tag "same leftover → clash".
- **sol1-diff**: L0: "6 × 10 = 2 × 3 × 2 × 5" then reordered "= 2 × 2 × 3 × 5". L1: a bracket joins the two 2s; 3 and 5 pulse red, "no partner". L2: small aside "leftover 2 × 2 × 3? pull out the 4!" with 2 × 2 leaving as a green box.
  L3: two overlapping circles "leftover 6: 2, 3" and "leftover 10: 2, 5": 2 in the middle, 3 and 5 outside. L4: a green box "square part" whose primes all come in brackets of two (e.g. 4 × 9 = 2·2 · 3·3), beside the lone prime; tag "different leftovers → no clash".
- **sol1-groups**: grid left, panel right. L0–L3: one group per line, tiles travel to slots, count at row end "7", "5", "4", "3" on the number word (the count for row 1 sits under the badge if x > 1860).
  L4: the four pair groups, "6 → 24", "7 → 28", "10 → 40", "11 → 44", tag "× 4". L5: tile 13 pulses in the grid, "4 × 13 = 52 > 50"; all 23 tiles left in the grid turn grey.
- **sol1-count**: L0: "7 + 5 + 4 + 3 + 4 × 2 = 27", label "8 groups". L1: the grey tiles left in the grid get a ring each, "50 − 27 = 23". L2: "8 + 23" with an empty box after it.
- **sol1-answer**: L0: in the leftover 2 row try two tiles → red clash; then only one stays lit; one tile lights in each other group. L1: the first tile of each of the 8 groups and all 23 grey tiles light green, box fills "8 + 23 = 31", answer badge "C 31", chime at end.
- **sol2-idea**: grid full again. L0: 8 mini group rows; the first tile of each (1, 2, 3, 5, 6, 7, 10, 11) glows, "smallest = leftover". L1: text "no square bigger than 1 divides it"; example 12 ✗ (4 divides it), 10 ✓.
- **sol2-cross**: L0: cross out 4, 8, …, 48 (red strokes), "multiples of 4: 12". L1: 9, 18, 27, 36, 45, second stroke colour orange, "multiples of 9: 5"; 36 now has two strokes. L2: 25, 50 → "multiples of 25: 2"; 49 → "multiples of 49: 1".
  L3: 16, 32, 48 and 36 pulse, "16 = 4 × 4, 36 = 4 × 9: already gone".
- **sol2-total**: L0: "12 + 5 + 2 + 1 = 20", 36 pulses with its two strokes "counted twice". L1: "20 − 1 = 19", then "50 − 19 = 31"; the 31 uncrossed tiles turn green. L2: tip card "Long list? Cross out."
- **traps** (one red card per choice, sums on the card): L0: B 30 = "31 − 1", the squares row (1, 4, 9, …, 49) dashed; one of its tiles slides in. L1: B 30 = "50 − 20", 36 with two strokes.
  L2: D 32 = "50 − 18", where 18 = "12 + 5 + 2 − 1", with 49 left uncrossed. L3: E 36; 31 boxes, "32 > 31, 36 > 31", two tiles (2 and 8) fall in one box and spark red. L4: A 25 = "50 ÷ 2", tag "possible, not the largest".
- **variant**: grid 1–30 (first three rows). Card: "At least how many different numbers must you pick from 1 to 30 to be sure that two of them multiply to a perfect square?" "SURE" highlighted.
- **try2**: PauseCard, variant card visible, `<Countdown seconds={5}>`.
- **variant-sol**: L0: cross out 4, 8, …, 28 "7" and 9, 18, 27 "3". L1: 25 "1"; "36 > 30". L2: "7 + 3 + 1 = 11", "30 − 11 = 19 groups". L3: 19 boxes each get one tile (1 2 3 5 6 7 10 11 13 14 15 17 19 21 22 23 26 29 30); tile 8 falls into the box of 2, spark "2 × 8 = 16".
  L4: "19 + 1 = 20", answer badge, chime at end.
- **recap**: L0: "8 = 4 × 2", "18 = 9 × 2", leftovers match, "8 × 18 = 12²". L1: group rows, one tile lit per row, the green squares row pulses. L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

Chapters: The question / Solution 1: sort into groups / Solution 2: cross out / Common traps / Your turn: a variant / Recap.
Replace the `CHAPTERS` line in `videos/2026-12-25-no-square-partners/meta.json` with the list from `tts.py`. No mp4 is rendered (`"mp4": "pending"`).
