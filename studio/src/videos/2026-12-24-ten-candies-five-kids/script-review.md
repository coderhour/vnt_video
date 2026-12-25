# Script review: 2026-12-24-ten-candies-five-kids
Blind answer 51 (B), variant 19: agree with the bank and the script. No MUST.

1. NICE sol2-dividers:4-5 divides by 4 x 3 x 2 x 1 with no reason. Fix: say order doesn't matter.
2. NICE traps:2 "ten ways" has no "where from". Fix: four ways (both to one kid) plus six (split).
3. NICE 48 lines, over the 36-46 target; the lint allows 50, and every line carries a step, so left as is.

## Fixed
1. sol2-dividers:4 now ends "Order doesn't matter."
2. traps:2 and :3 reworded with 4 + 6 = 10, still two lines; brief and verify.py updated.
+ NICE captions mixing digits and words ("2 thirds", "3 for you and one for me") got a `captions` override.
