# Script review: 2026-12-24-jump-two-or-more

Blind solve: 35 (B) agrees; variant 10 agrees.

1. **MUST** traps L2 (choice C): "checked only the first jump" does not give 56 as spoken: with no check on the second jump the count is 280. 56 needs a second jump of at least 1. Fix: "if you let the second jump be as small as one"; brief and verify.py follow.
2. **NICE** sol2-count L2: why divide by six was only half said. Fix: adds that only one of the six orders climbs.
3. **NICE** sol2-count L3: "no single middle digit" is untrue for five-digit numbers. Fix: "longer, and one middle digit isn't enough".

## Fixed

1. "if you let the second jump be as small as one"; brief and verify.py follow.
2. adds that only one of the six orders climbs.
3. "longer, and one middle digit isn't enough".
