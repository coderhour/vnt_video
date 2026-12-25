# Script review: 2026-12-24-divisor-360-by-six

Blind answer 1/2 = D; variant recomputed: 8/20 = 2/5. Every count, pair and trap checked.

1. MUST sol1-primes L3: "Every divisor is built from some of those primes" is not true for the divisor 1 (none), nor clear for 360 (all). Fix: "A divisor can use all, some or none of those primes."
2. NICE variant-answer L3: "four choices for the twos, two for the three, and one for the five" is a jumble of numbers by ear. Fix: "the twos give four choices, the three gives two, the five just one".
3. NICE verify.py: choices per prime were typed. Fix: derived from the divisor lists.

## Fixed

1. sol1-primes L3: applied as written above; lint OK, verify.py passes.
2. variant-answer L3: applied as written above; lint OK, verify.py passes.
3. verify.py: applied as written above; lint OK, verify.py passes.
