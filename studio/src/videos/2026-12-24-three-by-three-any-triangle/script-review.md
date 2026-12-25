# Script review: 2026-12-24-three-by-three-any-triangle
Blind solve (own enumeration): 76 = choice B, agrees. Variant from its spoken wording: 52, agrees.

1. MUST, traps L3 (A): "if you also took away the four short slants" comes right after the 80 story, so "also" sounds like on top of that one, which doesn't give 72. Fix: name the eight flat groups (84 - 8 - 4).
2. NICE, sol2 L3: "the lone dot: six ways" has no "where from". Fix: "a lone dot from the other rows".
3. NICE, verify.py: count the 3 pairs in a row and the 6 dots outside it instead of only typing 3 x 3 x 6.

## Fixed
1. traps L3 reworded.
2. sol2 L3 reworded.
3. Asserts added.
