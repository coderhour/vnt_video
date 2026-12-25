# Script review: 2026-12-24-two-boys-leave-club

Blind solve: 1505 / 10 = 150.5 (C), agrees. Variant 152 agrees. All other numbers, traps and the brief checked.

1. MUST — sol1-check:2: "heights below the mean" is not known: only the pair's MEAN is below 150, one of the two may be taller. Fix: say "a pair with a lower mean".
2. MUST — traps:2: "five girls at four below" says every girl is 146 cm; asked:1 says no single height is known. Fix: "averaging four below … twenty below in all"; verify.py checks the new wording.
3. NICE — meta.json and narration title: "New Mean" hints that choice B (the old mean) is wrong. Fix: "Two Boys Leave the Club: Mean Height?".

## Fixed
1. Done: say "a pair with a lower mean".
2. Done: "averaging four below … twenty below in all"; verify.py checks the new wording.
3. Done: "Two Boys Leave the Club: Mean Height?".
