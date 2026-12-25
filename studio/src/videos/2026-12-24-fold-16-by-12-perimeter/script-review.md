# Script review: 2026-12-24-fold-16-by-12-perimeter
Blind answer 46 (C), variant 13: both agree. All numbers, both solutions and all four traps check out.
1. MUST variant-sol:3: the working and the answer 13 share one caption, so 13 shows before it is said. Fix: split, answer on its own line.
2. MUST sol1c:1: "the crease lands right back on itself" has no reason, and CF = 12½ needs E landing on F. Fix: say both.
3. NICE sol2:6: 10 and 16 jump straight to 5/8. Fix: say ten over sixteen first.
4. NICE sol2:1: caption worded differently from the spoken line. Fix: same words in both.
5. NICE variant-sol:2 caption: "324 + 144, 468". Fix: "= 468".
6. NICE verify.py: no check of the half turn, of the two tucked-in pieces, or of the off-scale variant figure. Fix: add asserts.

## Fixed
1. Split into variant-sol:3 and :4; brief indices updated (51 lines).
2. sol1c:1 reworded; brief updated.
3. sol2:6 reworded.
4. sol2:1 reworded, caption matches.
5. Caption changed.
6. Asserts added.
