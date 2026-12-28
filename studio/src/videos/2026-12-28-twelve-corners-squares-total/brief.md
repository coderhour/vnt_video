# Build brief: 2026-12-28-twelve-corners-squares-total

Question `amc_practice_amc10_mock_test_template:c1-812` (level 4). Answer **D = 144** (index 3). Variant (regular octagon, radius 2, all sides and diagonals) answer **256**.
Parent: `2026-12-15-dodecagon-diagonal-squares`. Same 12-gon, jump vocabulary, colours, table and right-angle visuals. `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, KaTeX rows >= 56 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question visible, soft chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A regular \(12\)-gon has all its vertices on a circle of radius \(1\). What is the sum of the squares of the lengths of all its sides and diagonals?"
Choices: A \(66\), B \(72\), C \(132\), D \(144\), E \(288\).

## What differs from the parent (watch for leftovers)
- Radius **1**, not 3: diameter 2, its square 4. No 3 or 6 as a length and no 9, 18, 27 or 36 as a length². (3 IS right as jump 4's length², table row 4; 36 appears once, as 12 × 3 in sol1-add L1.)
- Sides are **in**: no "sides: out" tag, no crossed or red side, no taking the sides away. Jump 1 is a normal row of the table (rows 1 to 6).
- 66 segments, not 54. No √3 anywhere on screen: `sol1-five` (coordinates of jump 5) is replaced by `sol1-messy`.
- sol2 ends at the answer (parent's went on to subtract sides). All five trap cards are new. Variant is an octagon, not a hexagon.

## Figure (exact, checked by verify.py)
Center O (480,470), radius 210 px (= 1 unit); Vk at 30k°, V0 on the right, counter-clockwise, y down:
V0 (690.0,470.0) V1 (661.9,365.0) V2 (585.0,288.1) V3 (480.0,260.0) V4 (375.0,288.1) V5 (298.1,365.0)
V6 (270.0,470.0) V7 (298.1,575.0) V8 (375.0,651.9) V9 (480.0,680.0) V10 (585.0,651.9) V11 (661.9,575.0)
Circle thin grey, 12-gon black 4 px, corners as dots, no letters on the figure. Jump colours: 1 `#e0529c`, 2 `#3b82f6`, 3 `#7b61ff`, 4 `#f59e0b`, 5 `#0cc281`, 6 `#333333`.
Right-angle mark = 16 px square at the corner. All 66 segments together only as a faint grey mesh (intro, question).
Octagon: center (480,470), radius 200 px (100 px = 1 unit), Wk at 45k°:
W0 (680.0,470.0) W1 (621.4,328.6) W2 (480.0,270.0) W3 (338.6,328.6) W4 (280.0,470.0) W5 (338.6,611.4) W6 (480.0,670.0) W7 (621.4,611.4)

## Not on screen too early
- Before the first pause ends: no jump labels, no lengths except the radius 1, no right-angle marks, no count of segments (66 only as choice A).
- 144 (outside the choice row) and the tick on D: not before sol1-add L4. L3 shows `12 + 24 + 36 + 48 + 24 = ?`.
- 288 as a result: not before sol2 L5.  132 + 12 = 144 not before traps L5.
- Variant: 512 not before variant-answer L2, 256 not before L3 (L2 shows `512 / 2 = ?`). 16 and 64 not before L0 and L1.

## Scenes
- **intro**: L0 big 12-gon, center (960,440), radius 300, faint mesh of all segments from frame 0; a tag "sum = a whole number" on the last words, no number.
- **question**: L0 figure slides to the reference layout, prompt card and choices on the right at once. L1 badge pulses. L2 mark "12-gon" and "radius 1", draw O-V0 labelled "1".
  L3 mark "sum of the squares" and "all its sides and diagonals". L4 choices A, B, C pulse as read. L5 D, E.
- **asked**: L0 side V0V1, then diagonal V0V3, each with its name. L1 goal row "add (each length)²", sides and mesh both pulse.
- **try1**: countdown, question and figure stay.
- **sol1-sort**: L0 a dot hops V0 to V1 to V2 along the rim. L1 from V0 draw V0V1 to V0V6 in jump colours, tags 1 to 6. L2 add the mirror ones V0V11, V0V10, V0V9, V0V8, V0V7; "x2" on jumps 1-5, "x1" on jump 6.
  L3 `12 x 2 = 24`, then `24 / 2 = 12` (one segment lit from both ends); the table's "how many" column fills with 12 for jumps 1-5. L4 `12 / 2 = 6` in row 6, then `5 x 12 + 6 = 66`.
  Table (kept to sol1-add): columns "jump | how many | length²", rows 1-6, x 900-1700, y 170-650, row height 80.
- **sol1-easy**: L0 V0V6 thick, label "2", row 6 gets 4. L1 hexagon V0 V2 V4 V6 V8 V10. L2 six spokes show equilateral triangles, one side labelled "1", row 2 gets 1.
  L3 square V0 V3 V6 V9 with diagonal V0V6 labelled "2". L4 `s² + s² = 4`, row 3 gets 2.
- **sol1-right**: L0 triangle V0 V4 V8. L1 diameter V0V6, a corner steps V1, V2, ... V5 (dot to dot, no slide), right-angle mark each time.
  L2 path V0V4 then V4V6, mark at V4, `(jump 4)² + (jump 2)² = 4`. L3 `4 - 1 = 3`, row 4 gets 3.
- **sol1-messy**: L0 rows 1 and 5 pulse with "?" in length². L1 path V0V1 then V1V6, right-angle mark at V1. L2 `(jump 1)² + (jump 5)² = 4`; a bracket joins rows 1 and 5: "together 4".
- **sol1-add**: L0 the "how many" column lights. L1 `12 x 1 = 12`, `12 x 2 = 24`, `12 x 3 = 36`. L2 `12 x 4 = 48` on the bracket of rows 1 and 5. L3 `6 x 4 = 24`, sum row ends in "= ?". L4 `= 144` green, D ticked.
- **sol2**: clean 12-gon, corner V0 marked. L0 the other corners pulse. L1 V0V6, `2² = 4`. L2 V2 and V8: dashed diameter V2V8, segments V0V2 and V0V8, mark at V0.
  L3 step through (V1,V7) (V2,V8) (V3,V9) (V4,V10) (V5,V11), one at a time, "4" each, `5 x 4 = 20`. L4 `20 + 4 = 24`. L5 `12 x 24 = 288`; V0V2 lights from V0, then from V2, "counted twice".
  L6 `288 / 2 = 144` green, "Same answer!". L7 two cards: "Sort by length" and "Pair up opposite corners: every corner has an opposite".
- **traps** (red cards): L0 E `12 x 24 = 288`, "not halved". L1 B `288 / 2 / 2 = 72`. L2 A `5 x 12 + 6 = 66`, "a count, not squares". L3 C `66 x 2 = 132`.
  L4 pair card `4 / 2 = 2` beside diameter card `2² = 4`. L5 `6 x 2 = 12`, `132 + 12 = 144`.
- **variant**: octagon, radius O-W0 labelled "2", question card. **try2**: countdown, octagon and question stay, no choices.
- **variant-answer**: L0 W0W4 labelled "4", `4² = 16`. L1 pairs (W1,W5) (W2,W6) (W3,W7) with marks at W0, `3 x 16 = 48`, `16 + 48 = 64`. L2 `8 x 64 = 512`, `512 / 2 = ?`. L3 `= 256` green.
- **recap**: L0 a diameter with one right-angle corner, `a² + b² = d²`. L1 steps "pair, add, halve", then `<SignOff start={at('recap', 1, 0.6)} text="See you at the next one!" />`.

## Traps in one line each
A 66: the number of segments · B 72: halved twice · C 132: 2 for each of the 66 squares (true for the pairs, but a diameter's square is 4) · E 288: each segment counted from both ends.

## Thumb
Chip "AMC 10 Practice", hook **"Add Them ALL"** ("ALL" red; no key word shared with the title). Figure: the 12-gon, radius about 260, with the 11 segments from one corner in jump colours over a faint mesh.
No right-angle marks, no 66, 144 or other total, no choices.

## As built (differences from the plan)
- Table columns are x 880-1580 (jump | how many | length²); "together 4" sits right of the bracket of rows 1 and 5, `12 x 4 = 48` goes under the table beside `12 x 2 = 24`/`12 x 3 = 36`.
- The pause scene (`try1`) shows the choices as one row under the figure, the countdown on the right; `asked` shows the prompt, the choices and the goal row `add (each length)²`.
- Traps L4: pair card `4 ÷ 2 = 2` and diameter card `2² = 4` side by side; L5 lights the six diameters. The badge does not pulse (lib badge).
