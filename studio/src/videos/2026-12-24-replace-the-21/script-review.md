# Script review: c1-193. Blind: x = 6, 11, sum 17 (D); variant 4 + 9 + 14 = 27. Both agree.

1. MUST recap L2: "check that x really lands in the middle" is false for x = 11 (the middle is 7); a kid following it would drop 11. Fix: sort the list and check the middle; keep positive values.
2. MUST sol1-setup L5: "check that x really lands there" says the same wrong thing. Fix: "then sort the list to check it".
3. NICE verify.py: assert that x is not always the middle.
4. NICE brief: a fully numbered line would show 6, 11, 13, 17 (variant 4, 9, 14) before the pause. Fix: numbers only under the list's dots; match plan and recap cards to the new lines.

## Fixed

1. Recap L2 reworded.
2. sol1-setup L5 reworded.
3. Assert added.
4. Brief: tick rule, plan card, recap strip.
