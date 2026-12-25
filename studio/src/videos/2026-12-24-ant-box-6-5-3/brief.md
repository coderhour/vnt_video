# Tutor brief: 2026-12-24-ant-box-6-5-3
Question `amc_practice_amc8_mixed_template:c1-907`. Answer **10** (choice B, index 1). Variant (2 × 7 × 12) answer **15**.
Parent video: `2026-11-29-ant-box-far-corner` (same idea, other numbers).

Prompt: "A box is \(6\) by \(5\) by \(3\), as shown. An ant walks on the outside of the box from corner \(A\) to the opposite corner \(B\). What is the length of the shortest path it can take?"
Choices A–E: 9, 10, 11, 12, 14.

## Scenes
- Question: off-scale box with A (ant) and B (flag), sides 6, 5, 3; the ant stays on the outside faces.
- Solution 1: fold the top face flat with the front: a 6 by 8 rectangle (3 + 5 = 8). Diagonal² = 64 + 36 = 100.
  Fold back: the path crosses the 6 edge 2.25 from its left end.
- Other unfoldings: 9 by 5 gives 106, 11 by 3 gives 130. The smallest, 100, wins: length 10.
- Solution 2: every route squared = 3² + 5² + 6² = 70 plus 2 × the two sides put together: 100, 106, 130.
  An 8 × 8 square cut into 3×3, 5×5 and two 3×5 shows why. Pair the two shortest sides.
- Variant: 2 + 7 = 9 with 12: 81 + 144 = 225, length 15. Pairing 2 and 12 gives 14 by 7: √245, longer.
- Recap: unfold, straight line; two shortest sides together, then Pythagoras.

## Traps
- E 14 = 6 + 5 + 3: walking along three edges; cutting across faces is shorter.
- C 11 = 6 + 5: the 3 left out.
- A 9 = 6 + 3: the 5 left out; even the 9 by 5 strip's diagonal is longer than 9.
- D 12: cross the hidden end face corner to corner, call it 6, add the 6 edge. It is really √34 (just under 6), and
  flattened, those two faces give a shorter straight line.
- Straight tunnel through the box: shorter than 10, but the ant must stay outside.
