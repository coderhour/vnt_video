# Review: 2026-12-24-odd-parts-of-eight
Maths: verify.py passes (21 = D, variant 89); every strip, table row, trap card and chip was checked against it. No leftovers, no leaks.
1. MUST, sol2-cases L7: `1 + 6 + 10 + 4 = 21` and the ✓ on D leave about 1 s after "twenty-one". Fix: hold them until "small" in L8.
2. MUST, sol2-cases L5: `4 + 6 = 10` leaves 0.7 s after "ten". Fix: hold it until "one plus seven" in L6.
3. MUST, sol2-cases L2: the count 6 shows at "any of the six numbers", before "Six ways". Fix: cue the fourth "six".
4. NICE, sol2-cases L4: "4 ways" leaves after 1 s. Fix: hold until "different" in L5.
5. NICE, sol1-last L3: "total − 2" leaves after 1.2 s and the cards then stand empty. Fix: each label stays until its move is undone.
6. NICE, sol1-last L6: the `1` of `1 + 2 = 3` stands alone from the earlier "one and two". Fix: cue the second "one".
7. NICE, question L1-L2: empty band under the card. Fix: the uncut strip of 8 until "one plus seven".

## Fixed
1. Equation and ✓ now stay until "small" (about 2 s).
2. `4 + 6 = 10` now stays until "one plus seven" (about 2 s).
3. The 6 appears with "Six ways".
4. "4 ways" stays until "different".
5. "total − 1" / "total − 2" stay until "put" / "grow".
6. `1` now comes with "One plus two".
7. Uncut strip of 8 added; brief.md updated.
