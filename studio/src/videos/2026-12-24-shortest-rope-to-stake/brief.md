# Build brief: 2026-12-24-shortest-rope-to-stake

`amc_practice_amc8_geometry_template:c1-623` (Level 4). Answer **6** = choice B (correct_index 1). Variant answer **8**.
NEAR of `2026-11-29-two-lamps-shadows`. `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "Two poles stand straight up, \(20\) feet apart. One is \(6\) feet tall and the other is \(14\) feet tall. A rope runs from the top of the short pole to a stake on the ground between them, then to the top of the tall pole. The rope is as short as possible. The figure is not drawn to scale. How far is the stake from the short pole, in feet?"
Choices, in order: (A) 5 (B) 6 (C) 8 (D) 10 (E) 14

## Global rules
- Badge "AMC 8-style". Question card and the five choice chips on screen from question L1. Numbers ≥ 48 px. Captions carry the maths as digits.
- Numbers appear when spoken, not before. Traps in red #ef4343, the answer in green #21c45d. Strong beat + chime only on the two reveal lines.

- Before sol1 no mirror, no flipped pole, no straight line, no ratio. No 3 : 7 before sol1-ratio L3. "6 ft" on the ground only at sol1-ratio L6
  (the pole's own label 6 is given). Variant: no 8, no 16, no 1 : 2 before variant-answer. Keep the note "Not to scale" on every pre-pause figure.

## Figure
- Pre-pause, OFF-scale stake (px, ground y = 0, y up; verify.py checks): short pole x = 0, height 270; tall pole x = 900, height 630; stake at x = 405.
  Labels 6, 14, brace 20 under the ground, "?" brace from the short pole to the stake. Rope amber, stake a small brown peg.
- From sol1 L6 on, true scale 36 px per foot: poles 216 and 504 tall, 720 apart; ground line at mid-height so 216 px fit below it.
  Flipped top at (0, −216); straight line to (720, 504) crosses the ground at x = 216.
- Variant pre-pause: poles 188 and 375 tall, 900 apart, stake at 520. True scale: 30 px per foot, flipped top (0, −150), crossing at x = 240.
- Lower triangle green #0cc281, upper triangle violet #7b61ff, flipped copy dashed.

## Scenes (all new drawings)
- intro: poles; the rope drops into place; the stake slides left and right with a "?". No numbers.
- question: L2 brace 20; L3 labels 6 and 14; L4–5 rope traces top → stake → top; L6 "?" brace; L7 "Not to scale" note + chips pulse in order.
- asked: L1 stake slides, rope re-draws (no length numbers). L2 "?" brace pulses.
- try1: pause card, 5 s countdown, question visible.
- sol1: L1 bend at the stake circled. L2 the pole folds down over the ground line, label 6 below. L3 two equal ticks: real top–stake and flipped top–stake.
  L4 the first rope piece folds down to the dashed copy. L5 the bent path snaps to one straight line. L6 stake jumps to the crossing.
- sol1-ratio: L1 shade both triangles, 6 and 14. L2 equal angle arcs at the stake, right angles at the pole feet. L3 6 : 14 = 3 : 7.
  L4 ground cut into 10 equal parts, 3 green + 7 violet, "20 ÷ 10 = 2". L5 the 3 green parts glow. L6 reveal 3 × 2 = 6, chip B green.
- sol2: L2 vertical brace 6 + 14 = 20. L3 horizontal brace 20, little 1-across 1-up steps. L4 walk 6 steps from the flipped top to the ground. L5 text only.
- traps: L1 stake at the middle (10 | 10), bent flipped path vs the straight line. L2 "14 − 6 = 8" crossed out. L3 6 : 14. L4 brace 14 to the tall pole.
  L5–6 zoom under the ground: 5 across, 5 up, "1 ft to go".
- variant / try2: new figure 5, 10, 24, "?"; pause card.
- variant-answer: L1 flip + line. L2 5 : 10 = 1 : 2. L3 three equal parts, "24 ÷ 3". L4 reveal 8. L5 8 | 16.
- recap: L1 the fold again. L2 straight line + triangles. L3 SignOff "See you next time!".

## Traps
A 5 = line still 1 ft under the ground; C 8 = 14 − 6; D 10 = halfway; E 14 = distance to the tall pole.

## Thumb
Hook "Stake It Here?". The off-scale bent rope with 6, 14, 20 and a "?" at the stake; no mirror, no straight line.
