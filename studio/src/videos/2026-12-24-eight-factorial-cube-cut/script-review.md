# Script review: 2026-12-24-eight-factorial-cube-cut

Blind answer 630 (D), variant 2100: both agree with the script. The variant differs from the 9! layout parent's (10!, square divisors).

1. MUST traps L4: "That leaves five" can be heard as the prime 5, and it doesn't say why that fails.
2. NICE sol1-cut L0: "three equal groups" and then "a group of three" (L3) use "group" in two senses.
3. NICE verify.py: sol2 L2, variant-answer L0 and L3 were not tied to the spoken text.

## Fixed
1. "That leaves five twos, and five isn't a multiple of three."
2. L0 says "three equal sets".
3. Asserts added.
