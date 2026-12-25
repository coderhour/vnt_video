# Build brief: 2026-12-24-diagonal-29-around-82
AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-434` (Level 4). Answer **420** (Choice B, index 1). Variant answer **18**.
Nearest video: 2026-12-01-rhombus-diagonal-sum (NEAR). Sibling in this batch: 2026-12-24-corners-on-circle-34 (same algebra, other pictures).
Prompt (verbatim): "A rectangle has a diagonal of 29 and a perimeter of 82. What is its area?"
Choices in order: A 210, B 420, C 441, D 840, E 1681.
## Global rules
- Line numbers are 1-based within each scene. `caption_digits` is on. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` only, one equation per row (never a chain).
- Shown == said: each number appears on the line that says it. All 5 choices are plain chips until the reveal line. Trap cards #ef4343, correct #21c45d.
- Badge / chips say "AMC 8-style". Pause cards: Countdown 5. Reveal lines: chime at the end of the line.
- Never show the variant answer 18 before its own line in variant-answer.
## Figure (the bank has none; OFF-scale before the pause; asserted in verify.py)
Rectangle 600 by 180 px, dashed diagonal "29", chip "perimeter 82" (not on a side). Rulers give about 231 and 298, nearest 210. True shape is almost
a square (21 by 20): morph to it only at sol2 L4. In sol1 keep a neutral x by y rectangle, ratio about 3:2, no unit lengths.
Before the pause: no 41, no x or y. Never show 20, 21 (sides), 840 (as a result) or 420 before their lines; choice chips stay plain.
## Scenes
- intro L1: outline traced, then the diagonal, then "?" inside.
- question L2: "29" and "82" chips; L3: "Area = ?"; L4: choice chips.
- asked L1: diagonal glows, outline glows; L2: sides "?", inside shaded.
- sol1-facts L1: sides x, y; L2: "x + y = 82 / 2" then "x + y = 41"; L3: right triangle filled; L4: "x² + y² = 29²", "29² = 841".
- sol1-square L1: big square, each side cut into x and y; L2: four pieces colored: x², y², two x by y; L3: the original rectangle flies onto both copies; L4: "41 × 41 = 1681"; L5: x² and y² fade, "1681 - 841 = 840"; L6: "840 / 2 = ?"; L7: 420, chip B green.
- sol2 L2: "sides add to 41", "squares add to 841"; L3: "1 + 1600 = 1601" red; L4: a table slides down, 1 and 40 ... 20 and 21 (only the ends labelled), a bar for the total shrinks; L5: "400 + 441 = 841", true-shape rectangle 20 by 21; L6: "20 × 21 = 420"; L7: when-to-use pill.
- traps L1 (D 840): two copies, one crossed out; L2 (A 210): half of the rectangle along its diagonal; L3-L4 (E 1681): whole big square, the parts that aren't ours in red; L5-L6 (C 441): 21 by 21 square, "21 + 21 = 42", "41" beside it.
- variant: rectangle 500 by 300 off-scale (true ratio about 0.31), dashed diagonal 8, chip "perimeter 20".
- variant-answer L1: "20 / 2 = 10", "10² = 100"; L2: "8² = 64", "100 - 64 = 36"; L3: "36 / 2 = ?"; L4: 18; L5: "2 × 8 = 16", "3 × 7 = 21"; L6: number line 16, 18, 21.
- recap L1: the big square; L2: the two copies, one kept; L3 SignOff "Happy measuring!".
## Traps
A halved again (bank). D not halved (bank). E stopped at the squared sum (bank). C 21 × 21.
## Thumb
Hook "Two Clues Only" with the off-scale rectangle, dashed "29" and chip "82 around". No x + y square, no 20 or 21, no 420.
