# Build brief: 2026-12-24-rectangle-under-slope
AMC 8-style explainer, `amc_practice_amc8_mixed_template:c1-968` (Level 4). Answer **24** (Choice C, index 2). Variant answer **40**.
Nearest video: 2026-11-17-half-circles-right-triangle (unrelated; NEAR, all scenes new).
Prompt (verbatim): "A right triangle has legs 8 and 12. A rectangle has one corner at the right angle, two sides along the legs, and the opposite corner on the longest side, as shown. What is the largest possible area of the rectangle?"
Choices in order: A 12, B 18, C 24, D 32, E 48.
## Global rules
- Line numbers are 1-based within each scene. `caption_digits` is on. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` only, one equation per row (never a chain).
- Shown == said: each number appears on the line that says it. All 5 choices are plain chips until the reveal line. Trap cards #ef4343, correct #21c45d.
- Badge / chips say "AMC 8-style". Pause cards: Countdown 5. Reveal lines: chime at the end of the line.
- Never show the variant answer 40 before its own line in variant-answer.
## Figure
Right angle at bottom left, leg 8 vertical, leg 12 horizontal, 70 px per unit (840 × 560). Coordinates below in units, y up: (0,0), (12,0), (0,8).
Pre-pause rectangle = the bank's: width 3, height 6 (corner (3,6); a ruler gives 18, not the answer). In asked it may slide, but pass (6,4) without stopping or labels.
Before the pause: no step marks, no midpoint mark, no fold. Never show 6 by 4 before sol1-best L5, 24 before L6.
## Scenes
- intro L1: triangle, the rectangle grows from the right-angle corner to (3,6); "how big?".
- question L2: legs 8 and 12, right-angle corner; L3: two sides glow along the legs, the corner dot on the slant; L4: "largest area = ?"; L5: choice chips.
- asked L1: the corner slides along the slant; L2: stops near (1.5,7), then near (10.5,1); L3: "largest?".
- sol1-steps L1: slant with 12 across, 8 down; L2: dots at (3,6), (6,4), (9,2), a small 3-across 2-down stair on each step; L3: corner at (3,6), width 3; L4: height 6, "3 × 6 = 18"; L5: "width = 3 × above", "height = 2 × below".
- sol1-best L1: "3 × 2 = 6", "area = 6 × above × below"; L2: "above + below = 4"; L3: "2 × 2 = 4"; L4: "(2 + bit)(2 - bit) = 4 - bit²" with a 2 by 2 square losing a small square; L5: corner to (6,4), "6 × 4 = ?"; L6: 24, chip C green.
- sol2 L1: leftovers (0,8),(0,4),(6,4) and (6,0),(12,0),(6,4) colored; L2: fold over y = 4 and x = 6: they land on (0,0),(0,4),(6,4) and (6,0),(0,0),(6,4), exactly covering; L3: corner at (3,6): the top one folds to (0,4),(0,6),(3,6), the right one to (-6,0),(3,0),(3,6), overhang (-6,0),(0,0),(0,4) in red; the two folded slants lie on one line, so there is no gap and no overlap; L4: "leftovers ≥ rectangle"; L5: "rectangle ≤ half the triangle", corner snaps to (6,4), "= half"; L6: "\dfrac{8 × 12}{2} = 48", "48 / 2 = 24"; L7: when-to-use pill.
- traps L1 (E 48): whole triangle; L2-L3 (D 32): 8 wide, 4 tall, "8 × 4 = 32", the part past 6 wide in red; L4 (B 18): 3 by 6, with 24 beside it; L5 (A 12): "12 < 18".
- variant: legs 10 (vertical) and 16 (horizontal), rectangle drawn 4 wide, 7.5 tall (unlabelled), no midpoint mark.
- variant-answer L1: corner to the midpoint (8,5); L2: "16 / 2 = 8", "10 / 2 = 5", "8 × 5 = ?"; L3: 40; L4: "\dfrac{10 × 16}{2} = 80", "80 / 2 = 40".
- recap L1: "equal parts, largest product"; L2: midpoint and half the triangle; L3 SignOff "Have fun!".
## Traps
E whole triangle (bank). D an 8 by 4 that pokes out. B fits but isn't the largest. A smaller than one that fits.
## Thumb
Hook "Stretch It Where?" with the triangle, legs 8 and 12, and the 3 by 6 rectangle unlabelled with arrows along the slant. No midpoint, no 24.
