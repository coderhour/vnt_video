# Script review: 2026-12-24-gcf-eight-every-pair

Blind answer 4 (C); variant 8: agrees with the bank and the script.

1. MUST — asked L2: "Eight is right" can be heard as the answer (8 is choice E). Fix: "Their greatest common divisor is eight, but…".
2. MUST — sol1-pairs L1: the list stops without a reason. Fix: the next factor after 5 is 6, so the splits flip; assert added.
3. NICE — sol1-pairs L2: "no split shares a factor" is untrue for the factor 1. Fix: "never share a prime".
4. NICE — narration title: says GCF; the prompt and brief say GCD. Fix: GCD 8.
5. NICE — verify.py: several trap and solution lines were not tied to the computed values. Fix: said() ties added.

## Fixed

1. asked L2: "Their greatest common divisor is eight, but…".
2. sol1-pairs L1: the next factor after 5 is 6, so the splits flip; assert added.
3. sol1-pairs L2: "never share a prime".
4. narration title: GCD 8.
5. verify.py: said() ties added.

lint.py OK, verify.py OK.
