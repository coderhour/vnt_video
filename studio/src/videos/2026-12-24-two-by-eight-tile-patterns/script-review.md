# Script review: 2026-12-24-two-by-eight-tile-patterns
Blind answer (own code) agrees with the bank, the script and verify.py; the variant, recomputed from its spoken wording, agrees too. Every number, trap letter and spoken list checked; no leak before the reveals.

1. MUST sol2 6: "half of five times four" did not say what is being placed (three blocks, but two factors). Say we place the two upright tiles.
2. NICE sol2 0: "always come in stacked pairs" was a bare claim. Point back to solution 1, which showed it.
3. MUST captions (sol1-table 3, sol1-table 4, variant-answer 4): a number ending one sentence and a digit starting the next read as a decimal ("6. 3 are left", "5. 5 wide" style). Spell the second one in a `captions` override.

## Fixed
1. Done as described.
2. Done as described.
3. Done as described.
