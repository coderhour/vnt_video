# Script review: 2026-12-24-toy-plus-toy-most
Blind solve (own code) agrees with the bank, the script and the variant.

1. MUST sol2: 1758 was accepted after checking only T and O; the rules also need all five letters different.
2. NICE variant-answer L4: "If O is zero, T is five" skips T + T = 10.
3. NICE verify.py: assert both.

## Fixed
1. sol2 L5 now says all five letters are different; brief updated.
2. Step spoken, caption and brief updated.
3. Asserts added.
