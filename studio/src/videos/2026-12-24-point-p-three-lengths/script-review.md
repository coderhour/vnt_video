# Script review: 2026-12-24-point-p-three-lengths
Blind answer 7 (C), variant 11: both agree. Both solutions and all four traps check out.
1. MUST sol1b:5: PD x PD = 49 and the answer 7 share one caption. Fix: split.
2. MUST variant-sol:3: the same for 11. Fix: split, with the question "Which number times itself makes 121?".
3. NICE traps:6: "Seven passes" sounds like seven of something. Fix: "And seven works!".
4. NICE traps:2 and :3: "With P D nine" is hard to follow by ear. Fix: "If P D is nine".
5. NICE traps:4: "what you get" becomes "what you'd get" (not a bank note).
6. NICE captions "85 − 36: 49" and "81 − 32: 49". Fix: "=".
7. NICE verify.py: the two rules were only checked for this question's lengths. Fix: random rectangles.

## Fixed
1. Split into sol1b:5 and :6; brief indices updated.
2. Split into variant-sol:3 and :4; brief indices updated (51 lines).
3. Reworded.
4. Reworded.
5. Reworded.
6. Captions changed.
7. Asserts added.
