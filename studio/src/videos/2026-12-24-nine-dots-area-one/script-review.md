# Script review: 2026-12-24-nine-dots-area-one
Blind answer agrees with the bank, the script and the variant (own enumeration).

1. **MUST** sol2-upright L2 (kept from the parent): "the sixteen right triangles have both kinds": for area 1 there are 24 right triangles, since the 8 roofs (sides √2, √2, 2) are right-angled too. Say "the sixteen in family one".
2. **MUST** sol2-noshelf L5: "Four minus five over two" is heard as (4 − 5)/2, and 5/2 has no source. Say the corners together take away 5/2 first.
3. **NICE** sol2-upright: Solution 1 never says why there are only three families. New L5 "So our three families missed nothing."; the variant is merged into one line to stay at 50.
4. **NICE** brief, verify.py: Say where "six ways" comes from (3 × 2 × 1); assert the 24 right triangles and that the families cover everything.

## Fixed
1. Line reworded (+ caption); brief says not to label the 16 "the right triangles".
2. Line reworded (+ caption).
3. Line added; variant merged; brief updated, with the full wording on the variant card.
4. Done; verify.py and lint OK.
