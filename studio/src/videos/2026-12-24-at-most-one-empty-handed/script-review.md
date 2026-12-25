# Script review: 2026-12-24-at-most-one-empty-handed
Blind answer (own brute force): 33 (D), variant 25. Agrees with the bank and the script. All spoken counts, trap values, brief and meta checked.

1. NICE captions: "0 to 6. 7 ways", "1 to 6. 6 ways", "15. 10 plus 15" read as decimals. Fix: colon or comma.
2. NICE verify.py: the trap C story (once per kid with none) was not recomputed. Fix: assert it gives 6.

## Fixed
1. Captions of sol1-all L3, sol2-one L2 and variant-answer L6 changed; voice text unchanged.
2. Assert added: zeros in the bad ways = 6.
