# Build brief: 2026-12-24-corners-150-or-100
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mixed_template:c1-675`. Answer **7 (C, index 2)**: four 150s and three 100s. Variant answer **9** (seven 160s, two 70s).
Parent: 2026-11-29-two-size-corners (NEAR: there several side counts work and are added; here only one mix works). The bank has no figure.
Title: Mix 150° and 100°: What Shape Closes Up? | AMC 8 Geometry
Prompt (verbatim): "Every interior angle of a convex polygon is either \(150^\circ\) or \(100^\circ\), and it has at least one angle of each size. How many sides does it have?"
Choices: A 5, B 6, C 7, D 8, E 12

## Global rules
- `narration.json` and `verify.py` are the contract. L1, L2... are 1-based lines within a scene; `at()` is 0-indexed.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- The closed 7-gon, or any outline whose sides can be counted, before sol1 L11. 7 as a result first at sol1 L11.
- Turns 30 and 80 first at sol1 L3 and L4 (they name the method). Variant: 20 and 110 at variant-answer L1, 9 first at L5; no choices on its card.
- Figure before the pause: a piece of outline with 4 visible corners in the order 150, 100, 150, 100, the ends running into a grey cloud, "not to scale".
  verify.py checks that 4 corners do not point to 7.
## Colours
150-degree corners and small turns green `#0cc281`; 100-degree corners and big turns violet `#7b61ff`; the lap circle amber `#f5a623`.
## Scenes (the parent's walking arrow, turn wedges and turn circle in its Composition.tsx can be reused with new angles)
- intro: frame 0 the 4-corner piece; green and violet corners pulse in turn.
- question: piece left, card right. L3 tags 150 and 100 on the corners; L4 chip "at least one of each"; L5 pulse the choices.
- asked: L1 a dented shape crossed out. L2 loose green and violet corner pieces with counters "? x 150" and "? x 100".
- sol1: L1 arrow walks the visible piece and turns. L2 at a corner: inside angle + turn on one straight line, `180`.
  L3 `180 - 150 = 30`. L4 `180 - 100 = 80`. L5 the turn wedges gather into a circle, `360`.
  L6-L9 table "big turns | they make | left over | thirties?" beside the circle (new; violet wedges go in, the rest is the gap):
  row 1: 80, 280, cross. Row 2: 160, 200, cross. Row 3: 240, 120, `4 x 30`, green. Row 4: 320 not said, so show only 40, cross; row 5: 400, "too much".
  L10 row 3 stays. L11 `3 + 4 = 7`, tick C, the true 7-gon closes up (150, 100, 150, 100, 150, 100, 150 round the outline).
- sol2: three columns "sides | needed | all 100s | short". L1 polygon cut into triangles, chip `n - 2`. L2 a 100 tile flips to 150, `+50`.
  L3 5: `3 x 180 = 540`, 500. L4 short 40, red. L5 6: 720, 600, short 120, red. L6 7: 900, 700, short 200, `4 x 50`, green.
  L7 seven tiles, four flipped, `4 + 3 = 7`. L8 8: short 280, red; 12: all twelve tiles flipped, "no 100 left", red. L9 tip card.
- traps: L1-L2 E: twelve green wedges, `12 x 30 = 360`, then "no 100!". L3 B: three of each, `240 + 90 = 330`, a gap in the lap circle.
  L4 A: `360 / 80 = 4 1/2`, arrow up to 5. L5 `5 x 80 = 400` overlaps the circle, then one wedge traded, `350`, a gap. L6 D: needs 1080, 800, short 280, red.
- variant: a new 4-corner piece with tags 160, 70, 160, 160 and cloud ends.
- variant-answer: L1 `180 - 160 = 20`, `180 - 70 = 110`. L2 row 1: 250, cross. L3 row 2: 220, 140, `7 x 20`, green. L4 row 3: 30, cross; row 4 "too much"; `2 + 7 = ?`. L5 `9`, the true 9-gon.
- recap: L1 one arrow lap; L2 card "turn = 180 - inside angle"; L3 `<SignOff text="Count your turns today!" />`.
## Traps in one line each
A 5 = 360 / 80 rounded up; B 6 = three of each (turns 330); D 8 = 280 short, not a number of fifties; E 12 = every angle 150 (bank note).
## Thumb
"Where Does It End?": the open 4-corner piece with tags 150 and 100 and a dashed gap. No 7-gon, no side count, no turn angles.
