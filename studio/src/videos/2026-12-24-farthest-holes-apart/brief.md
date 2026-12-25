# Build brief: 2026-12-24-farthest-holes-apart
AMC 8-style · Level 4, question `amc_practice_amc8_geometry_template:c1-929`. Answer **10** (choice D, index 3). Variant (30 by 30 sheet, hole 5 and 12 from the folds) **26**.
Nearest: `2026-12-21-one-snip-best-spot` (NEAR: borrow the violet dashed "fold" side code and the unfold flip). Sibling: `2026-12-24-punch-folded-triangle` (counts holes). Line numbers are 1-based in each scene.

Prompt (verbatim): "A 20 by 20 square of paper is folded in half and then in half again to make the 10 by 10 square shown. A hole is punched through all the layers, 3 from one fold and 4 from the other fold. After unfolding, what is the greatest distance between the centers of two of the holes?"
Choices: A 5, B 7, C 8, D 10, E 14.

## Global
- Badge "AMC 8-style · Level 4".
- Before the pause: the bank figure only (folded square, one hole, dashed 3 and 4, two "fold" labels). It keeps the bank's proportions: the asked distance isn't on it, since only one hole shows. Don't draw a line from the hole to a corner, a second hole or the open sheet. The side label 10 comes from the prompt: show it only in the prompt card, not beside the figure.
- Not on screen before: 6 sol1-open L3; 8 (as a gap) and the rectangle L5; the diagonal sol1-diagonal L1, labelled "?"; 10 and a tick on D L5 (L4 shows `? x ? = 100`).
  Variant: 10 and 24 not before variant-answer L1; 26 not before variant-answer L4. No choices on the variant card.
## Figures
- Folded square: 400 px, bottom-left (300, 720), 40 px per unit, folds on the LEFT and BOTTOM sides (violet dashed). Hole at (3, 4): screen (420, 560), radius 14 px.
- Open sheet: 20 units at 28 px = 560 px, centre at (1300, 460). Holes (3,4), (-3,4), (3,-4), (-3,-4): screen x = 1300 +/- 84, y = 460 -/+ 112. Creases x = 1300 and y = 460.
- The folded square is the top-right quarter of the open sheet; its bottom-left corner is the sheet's centre.
- Variant sheet: 30 units at 18 px = 540 px, centre (1300, 460), holes at +/-5, +/-12: +/-90 px, +/-216 px.
## Scenes
- intro: folded square, a punch comes down once, one hole. No numbers.
- question: card + choice row by L2; L2 fold animation of the sheet; L3 the two fold sides turn violet; L4 hole with 3 and 4; L5 highlight "greatest distance"; L6 chips pulse.
- asked: L1 the two dashed lines pulse, ending at the hole's centre; L2 goal pill. try1 5 s.
- sol1-open: L1 mirror icon; L2 flip across the left fold, 3 and 3; L3 `3 + 3 = 6`; L4 flip across the bottom fold, 4 and 4; L5 `4 + 4 = 8`, rectangle 6 by 8.
- sol1-diagonal: L1 one diagonal in green, "?"; L2 right-angle mark; L3 `36 + 64 = 100`; L4 `? x ? = 100`; L5 the diagonal gets 10, D green (chime at line end).
- sol2: L1 centre dot; L2 the 3-4 right triangle from the centre, `9 + 16 = 25`; L3 5 on its long side; L4 four spokes of 5; L5 two opposite spokes in one line, `5 + 5 = 10`; L6 two neighbouring spokes as a bent path of 10 beside the shorter straight side between them; L7 "Pick it when" card.
- traps: red marks on the open sheet. L1 A one spoke; L2-3 B `3 + 4 = 7`, bent path from centre to hole; L4 C an 8 side beside the longer diagonal; L5-6 E `6 + 8 = 14`, bent path vs the diagonal; L7 habit card.
- variant: folded square redrawn OFF-scale, 15 by 15 in the text only, labels 5 and 12, folds left and bottom. try2 5 s.
- variant-answer: L1 gaps 10 and 24; L2 `100 + 576 = 676`; L3 `? x ? = 676`; L4 26 (chime); L5 spokes 13, `13 + 13 = 26`.
- recap: L1 hole and copy with equal distances to a fold; L2 the 6-8 corner and the diagonal; SignOff "Stay curious!".
## Traps
A stops at the centre · B adds 3 and 4 · C gap across one fold · E adds the two gaps.
## Thumb
Chip "AMC 8 Practice", hook "How Far Apart?". Folded square with one hole and its violet fold sides, "?" beside it. No second hole, no line to a corner, no 10.
