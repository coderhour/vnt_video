# Script review: 2026-12-24-two-triangle-star

Blind answer (own code) agrees with the bank and the script.

1. MUST — brief recap: SignOff used at(scene, 3), but at() is 0-based and the recap has 3 lines, so the sign-off would never appear. Fix: at(scene, 2, 0.1).
2. NICE — sol2 L4: "nine times nine root three" is hard to parse by ear. Fix: "nine small ones, each nine root three over four".
3. NICE — variant-sol L2: the 2 in 4² − 2² had no source. Fix: starts "Cut one in half".

## Fixed
1. at(scene, 2, 0.1).
2. "nine small ones, each nine root three over four".
3. starts "Cut one in half".
