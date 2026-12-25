# Script review: 2026-12-24-cubes-sum-by-seven
Blind answer 2 (C): agrees. Variant recomputed from its wording: 4, agrees.
1. MUST brief.md Thumb: hook "Tiny Leftover" says something is left over, so it rules out choice A (0). Use "Too Big to Add?".
2. NICE sol2:6 "So just square that three": no reason why squaring the remainder is allowed. Say that the extra sevens only add more sevens.
3. NICE verify.py: no check of that step. Add it.

## Fixed
1. Thumb hook is now "Too Big to Add?".
2. sol2:6 reworded with the reason; brief sol2 beat 6 matches.
3. verify.py asserts (7a + 3)^2 always leaves 2.
