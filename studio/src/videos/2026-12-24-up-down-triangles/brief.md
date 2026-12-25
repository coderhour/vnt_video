# Build brief: 2026-12-24-up-down-triangles
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_mock_test_template:c2-440`. Answer **1/4** (second choice, index 1).
Variant (12 wide, 10 tall, both tips 4 from the left side) answer **30**. NEAR: no parent; every scene is new. `narration.json` + `verify.py` are the contract.
Lines are 1-based within a scene. Stage above y = 860. Numbers at least 48 px, fractions `\dfrac`.

Prompt (verbatim): "Two triangles are drawn in a square. One has the bottom side of the square as its base and its top corner at the midpoint of the top side. The other has the top side as its base and its bottom corner at the midpoint of the bottom side. What fraction of the square is inside neither triangle?"
Choices in order: 1/6, 1/4, 1/3, 1/2, 3/4.

## Figure (rigid)
Square 540 px, units 0 to 6 (90 px each), y up. Up triangle (0,0), (6,0), (3,6): green #0cc281 at 35 %. Down triangle (0,6), (6,6), (3,0): purple #7b61ff at 35 %.
The sides cross at (1.5, 3) and (4.5, 3). Overlap diamond (3,0), (4.5,3), (3,6), (1.5,3). Empty: (0,0), (0,6), (1.5,3) and its mirror.
The prompt fixes every proportion, so it can't be off-scale. Before the pause: no numbers, no grid, no middle line, no dots at the crossings, empty parts not highlighted.

## Must not appear early
- 1/4, or a tick on the 1/4 choice, before sol1-diamond L8. "9/36" lands on L7 without "= 1/4". Side 6 only from sol1-add L1.
- 30 only at variant-answer L5; the variant's tip-to-tip line only from variant-answer L1.

## Scenes
- intro: square, up triangle draws in, then down triangle. No text but "What's left?".
- question: prompt card left, figure right. L2-3 up triangle pulses, base then tip. L4 down triangle, base then tip. L5 choices light in turn.
- asked: a dot visits three spots: green only, both, purple only, each marked "covered". Don't visit an empty spot.
- try1: pause card, 5 s countdown, question still visible.
- sol1-add: L1 side label 6. L2 rows "6 × 6 = 36", "1/2 × 6 × 6 = 18". L3 row "18 + 18 = 36", then the empty parts blink. L4 diamond outlined amber #f5a524, tag "counted twice".
- sol1-diamond: L1 height bracket 6. L2 dashed line at half height; the picture flips top to bottom and lands on itself. L3 width of the up triangle on that line: 3 (half of 6). L4 diamond cut along it: base 3, height 3 each.
  L5 rows "1/2 × 3 × 3 = 4½", "4½ + 4½ = 9". L6 "36 − 9 = 27 covered". L7 "36 − 27 = 9", then "9/36". L8 big 1/4, tick; chime at line end.
- sol2: all numbers cleared. L1 middle line (3,0) to (3,6). L2 left half pulled out as a rectangle, its two diagonals bold. L3-4 its four triangles light in turn, base = full side, height = half the other side; tag 1/4 on each. L5 outer triangle stays empty. L6 right half mirrors; the two empty triangles glow. L7 "When to use it" pill.
- traps: one red card per wrong choice. L1 (3/4) covered part filled. L2 (1/2) one triangle alone. L3 rows "1/3: 12 empty, 6 + 6" and "1/6: 6 empty, 3 + 3". L4 empty left triangle: base 6, height 1½. L5 row "1/2 × 6 × 1½ = 4½", 6 struck as too much, 3 as too little.
- variant / try2: L1 bottom side pulses, then its triangle; L2 top side, its triangle, then both tips. Rectangle 12 by 10 (60 px per unit), tips at (4,10) and (4,0); labels 12, 10, and 4 at both tips. Same colours.
- variant-answer: L1 line from tip to tip. L2 tags 40 and 80. L3 both diagonal pairs bold, empty parts glow. L4 "10" and "20" inside them, row "10 + 20". L5 big 30.
- recap: L1 diamond counted once; L2 rectangle with diagonals; then SignOff with "Bye for now!".

## Traps, one line each
3/4 = covered part; 1/2 = one triangle alone; 1/3 and 1/6 = no natural slip, shown to be too big and too small. The diamond is also 9: don't tag it 1/4, it is not the asked part.

## Thumb
Chip "AMC 8 Practice", hook "Inside Neither?" (last word red). Figure: the square with both triangles, "?" on the left empty part. No middle line, no fraction.
