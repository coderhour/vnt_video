# Script review: 2026-12-24-candles-lit-at-noon

Blind solve agrees with the bank, the script and the variant.

1. MUST brief.md: allowed 3:00 on the clock from sol1-hours L3, one line before the reveal (L4). Fix: L4, row label "?" in L3.
2. NICE sol2 L6: "it happens only once" is loose: at 6 p.m. both heights are 0, and 0 is twice 0. Fix: "While both candles burn".

## Fixed
1. brief.md reworded.
2. Line and caption changed (uniqueness while both burn is asserted by `times` in verify.py).
