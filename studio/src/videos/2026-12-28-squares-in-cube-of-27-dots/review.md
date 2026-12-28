# Review

Own answer first: 9 layers x (4 + 1 + 1) = 54 (C), brute force over all 4-sets agrees; variant 42. `verify.py` passes. Maths on screen is right.

1. MUST `outside` L3: the "right 1" highlight on the two sides never shows (the lines are gone by then), so "shared" has no visible source. Fix: bring both lines back in L3.
2. MUST `total` and `variant-answer` L5: the boxed equation sits on the bottom border. Fix: move it up.
3. MUST `outside` L2: the card wraps with a lone word "steps". Fix: shorter text on one line.
4. MUST `question` L0: the x arrow and its label touch the ringed cube dots. Fix: raise the axis legend.
5. NICE `layer` L0-L1: the label "one flat layer" touches the top dots. Fix: raise it.
6. NICE `shared` L4: "6 ≠ 4" reads as part of the balance ("6 ≠ 4 diagonal²"). Fix: move it up, clear of the pan.
7. NICE one green side with no meaning on the small / tilted square (`layers` L2, `recap`); in `shared` L5 the voice says "the sides". Fix: drop it, both sides in `shared`.
8. NICE `sizes`: empty right side in L0, and the cube never shows the kind being counted. Fix: icons at "sorting", the matching square on the cube.
9. NICE `none` L0-L1: the cube shows no sides while two are described. Fix: draw side 1 (right) and side 2 (back and up).

## Fixed

1. Both side lines return in `outside` L3 with "right 1" marked in violet (amber on amber was hard to read).
2. Both boxed equations are centered in their boxes.
3. The card reads "side 1 + side 2 ≤ 2 steps" on one line.
4. The axis legend sits 30 px higher, clear of the rings.
5. The label is 30 px higher.
6. "6 ≠ 4" moved up beside the cube.
7. The stray green side is gone in `layers` and `recap`; `shared` marks both sides.
8. `sizes` shows the three icons from L0 and the small, big, then tilted square on the cube.
9. `none` draws both sides on the cube in their card colors.
