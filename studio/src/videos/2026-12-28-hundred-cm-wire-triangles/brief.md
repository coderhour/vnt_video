# Build brief: 2026-12-28-hundred-cm-wire-triangles

Question `amc_practice_amc10_geometry_template:c1-380` (AMC 10, level 4). Answer **C = 208** (index 2). Variant (60 cm wire) answer **75**.
Parent (same trick, perimeter 24): `2026-10-30-perimeter-24-triangles`. Reuse its rule scene, its list table look and its gap bars.
What differs: 16 rows, too many to write out, so three rows are counted from start to stop, then a drop pattern (1, 2, 1, 2...) and end pairs
give the sum. Solution 2 counts ordered cuts of 50 dots and removes repeats (the parent lists the splits). Traps, variant and numbers are all new.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A wire \(100\) cm long is bent into a triangle whose sides are whole numbers of centimeters. How many different triangles are possible? (Triangles with the same three side lengths count once.)"
Choices: A \(192\), B \(204\), C \(208\), D \(216\), E \(225\).

## Figure coordinates (cm, base from (0,0) to (c,0), y up; checked in verify.py)
Left side, right side, base -> apex. Suggested scale 14 px per cm. Draw every triangle to scale.
- 30, 30, 40 -> (20, 22.36) · 20, 38, 42 -> (8.57, 18.07) · 25, 30, 45 -> (19.44, 15.71)
- 25, 26, 49 -> (23.98, 7.07): very low but NOT flat · variant 20, 20, 20 -> (10, 17.32)

## Not on screen too early
- "Longest < 50" not before rule L4; 34, 49 and "16 rows" not before floor L1. Nothing about the longest side before the first pause.
- Row counts only as said; the full column of 16 counts not before pattern L3. 26 as a pair sum not before total1 L0.
- 208 (other than the choice chip) and any mark on C not before total1 L3; total1 L2 shows `8 x 26 = ?`.
- No running total next to the rows at any time.
- Variant: 10 rows not before variant-answer L0; 75 not before L4, at the end of the line.

## Scenes
- **intro**: a wire loop tagged "100 cm" bends from 30-30-40 to 20-38-42 to 25-30-45, side labels on (cut between shapes, no in-between labels). Tag "more than 100, or fewer?".
- **question**: the full prompt card and the choice chips are up from L0. L1 marks "100 cm" and "whole numbers". L2 marks "How many different triangles". L3 marks the brackets, then the chips pulse.
- **asked**: L0 `side + side + side = 100`. L1 triangle 30-30-40 and the same one turned so it reads 40-30-30, "=" between, tag "count once".
- **try1**: pause card, question and choices visible.
- **rule** (as the parent's): L0 title "Triangle rule". L1 two short sticks swing up over the long one and meet, `short + short > longest`. L2 they tie and lie flat, red line.
  L3 perimeter bar of 100 cut into "longest" and "the rest". L4 `longest < 100 / 2 = 50`, tick at the middle of the bar. L5 card "longest < 50: always closes".
- **floor**: L0 `33 + 33 + 33 = 99`, red "too short". L1 number strip 34 to 49 lights up, `49 - 34 + 1 = 16 rows`.
- **rows**: table with columns longest | rest | smallest from .. to | count. L0 `49 | 51`. L1 first pair `2 + 49`. L2 last pair `25 + 26`; next `26 + 25` greyed, tag "same pair".
  L3 strip 2..25 with both ends ringed, `25 - 2 + 1 = 24`. L4 row `48 | 52 | 4 .. 26 | 23`. L5 row `47 | 53 | 6 .. 26 | 21`.
- **pattern**: L0 counts 24, 23, 21 with drop arrows -1, -2 and "?". L1 the starts 2, 4, 6 with +2 arrows. L2 the stops 25, 26, 26 with +1, +0; extra tiny row `half of 51 = 25.5 -> 25`.
  L3 the column fills down: 24, 23, 21, 20, 18, 17, 15, 14, 12, 11, 9, 8, 6, 5, 3, 2 (drops 1, 2, 1, 2...). L4 row 34: `32, 34, 34` and `33, 33, 34`, tick next to the 2.
- **total1**: the 16 counts in one line. L0 arc from 24 to 2, `24 + 2 = 26`. L1 next arcs move in: `23 + 3`, `21 + 5`, `20 + 6`, `18 + 8`, `17 + 9`, `15 + 11`, `14 + 12`, each "= 26".
  L2 `16 rows = 8 pairs`, `8 x 26 = ?`. L3 `= 208`, chip C green, the one strong motion beat.
- **gaps**: L0 three bars for sides 25, 26, 49 against a line at 50; the empty parts 25, 24, 1 are the gaps. L1 `3 x 50 = 150`, `150 - 100 = 50`. L2 "each gap >= 1", gaps back to sides.
  L3 50 dots in one row (two half-rows only if joined by a clear bend), two cut lines giving groups 25, 24, 1; tag "49 places to cut".
- **orders**: L0 `49 x 48 / 2 = 1176`. L1 two equal gaps: `1, 1, 48`, `2, 2, 46`, ..., `24, 24, 2`, tag "24 of these". L2 `1, 1, 48` in its 3 orders, `24 x 3 = 72`.
  L3 `50 / 3` crossed, "no three equal". L4 `1176 - 72 = 1104`; `25, 24, 1` in its 6 orders. L5 `1104 / 6 = 184`, `184 + 24 = 208`. L6 chip "too many rows? count orders, then fix repeats".
- **traps**: one card at a time. L0 card A: `2 .. 25`, `25 - 2 = 23` in red, true count 24; `208 - 16 = 192`. L1 card D: `208 + 8 = 216`, "8 rows with an odd rest" (longest 49, 47, 45, 43, 41, 39, 37, 35), with `25, 26, 49` and `26, 25, 49` with "=" (same triangle).
  L2 card B: rows 49 down to 33, `17 x 12 = 204`. L3 counts 24 ... 2, 0 with uneven drops marked.
  L4 card E: flat row 50 with 25 red lines on top, rows 50 down to 33, `18 x 12.5 = 225`, 12.5 = halfway from 25 to 0.
- **variant**: L0 a wire tagged "60 cm", card "whole-number sides". L1 "How many different triangles are possible?". No choices.
- **try2**: pause card with the variant.
- **variant-answer**: L0 `60 / 2 = 30`, strip 20 to 29, "10 rows" (small row `3 x 20 = 60`: 20 is just long enough). L1 row `29 | 31 | 2 .. 15 | 14`. L2 the column fills as read: 13, 11, 10, 8, 7, 5, 4, 2, 1.
  L3 triangle 20-20-20. L4 arcs `14 + 1`, `13 + 2`, `11 + 4`, `10 + 5`, `8 + 7`, each "= 15", then `5 x 15 = 75`, chime.
- **recap**: L0 bar with the longest side stopping before the middle. L1 three chips "longest first", "count each row", "find the pattern". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each ("what you'd get if", our own reading: the bank gives no notes)
A 192: one end missed in each of 16 rows · B 204: 17 rows (33 to 49) x average 12 · D 216: swapped middle pair in 8 rows · E 225: 18 rows (33 to 50, flat row in) x average 12.5.
The averaging shortcut is only wrong with the extra empty or flat row: for the true 16 rows, (24 + 2) / 2 = 13 happens to give 208, because the drops are the same read from both ends. Don't put "averaging never works" on screen.

## Thumb
Chip "AMC 10 Practice", hook **"Bend It Every Way"** ("Way" red). Figure: the wire as 30-30-40, big, with 25-30-45 as a faint ghost, tag "100 cm". No table, no 50, no counts.

## As built
Composition.tsx is new (helpers from only-one-triangle). Differences: rule L1 uses 5-6-8 sticks, L2 a 4+4 tie on an 8 bar; pattern L3 is two columns of 8; total1 uses arcs above the 16 counts + a 4x2 grid of pair sums;
gaps L0 bars 25, 26, 49 against the 50 line; traps cards A/D/B/E one at a time (B also shows the 17 counts with uneven drops); variant-answer pairs sit in two rows under the arcs.
