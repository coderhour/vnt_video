# Script review: 2026-12-24-k-square-cube-product

Blind answer 2250 (D) agrees; variant 96 recomputed. All spoken numbers and trap exponents checked.

1. MUST, intro: "One multiplier makes this product a square and a cube. Which one?" is false: 64k and others work too. Fix: ask "Can one multiplier…".
2. NICE, sol2 L2: "It needs six twos…" is only true for the smallest target. Fix: "Its smallest exponents are all six."
3. NICE, variant-answer L5: a caption ending "k!" reads as a factorial. Fix: end with a period.
4. NICE, verify.py: trap letters were not checked against the choices.

## Fixed
1. Intro rewritten as a question; verify.py shows more than one multiplier works.
2. sol2 L2 rewritten; verify.py checks the smallest exponents.
3. Now "Ninety-six. That's the smallest k."
4. Letter + value of every trap asserted.
