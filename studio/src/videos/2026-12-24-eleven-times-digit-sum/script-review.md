# Script review (phase 1)

Blind answer agrees with the bank, the script and the variant (own code).

1. MUST sol1-run L3 — "Adding eleven bumps two digits up by one" fails when a digit carries, which happens at 198 → 209 → 220
2. NICE sol2 L6 — only a = 2 was ruled out
3. NICE sol2 L7 — "That's a two-digit number, so c is eight" skips the step
4. NICE variant-answer L4 — c = 9 was not covered

## Fixed

1. "If nothing carries, …", and sol1-rest L1–L2 say that these two steps carry; verify.py checks they are the only ones; brief updated
2. "two or more … at least 178"
3. c is the tens digit, b the ones digit
4. "eight or more"
