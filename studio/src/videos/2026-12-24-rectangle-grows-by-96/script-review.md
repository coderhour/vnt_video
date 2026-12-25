# Script review: 2026-12-24-rectangle-grows-by-96

Blind answer (own code) agrees with the bank and the script.

1. MUST — variant-sol L2: the variant answer 16 was also the spoken tile count ("Sixteen tiles minus nine"), so it was heard before the reveal. Fix: variant is now 42 → 56, +70, answer 20 (tile 5 by 2); narration, verify.py and brief changed.
2. MUST — sol2 L1: "grow by five thirds" can mean adding five thirds. Fix: "multiplied by five thirds".
3. MUST — brief recap: SignOff used at(scene, 3), but at() is 0-based and the recap has 3 lines, so the sign-off would never appear. Fix: at(scene, 2, 0.1).
4. NICE — sol1b L1: "three times the perimeter" of what? Fix: "its perimeter is three times a tile's".

## Fixed
1. variant is now 42 → 56, +70, answer 20 (tile 5 by 2); narration, verify.py and brief changed.
2. "multiplied by five thirds".
3. at(scene, 2, 0.1).
4. "its perimeter is three times a tile's".
