# Script review: 2026-12-24-equal-perimeter-cut

Blind answer (own code) agrees with the bank and the script.

1. MUST — variant-sol L3: "two thirds of B C, which is twelve" is heard as 2/3 of BC = 12. Fix: "Side B C is twelve, so we need two thirds of twelve."
2. MUST — asked L2: gave away the key idea (smaller copy) before the pause. Fix: asked L2 now only says what we want; the smaller-copy reason moved to sol1b L3, "nine tenths of twenty" to sol1b L4; brief follows.
3. MUST — brief recap: SignOff used at(scene, 3), but at() is 0-based and the recap has 3 lines, so the sign-off would never appear. Fix: at(scene, 2, 0.1).
4. NICE — traps L6: the 2½ had no source. Fix: a tenth of 25, asserted in verify.py.

## Fixed
1. "Side B C is twelve, so we need two thirds of twelve."
2. asked L2 now only says what we want; the smaller-copy reason moved to sol1b L3, "nine tenths of twenty" to sol1b L4; brief follows.
3. at(scene, 2, 0.1).
4. a tenth of 25, asserted in verify.py.
