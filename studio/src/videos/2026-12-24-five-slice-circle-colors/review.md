# Review: 2026-12-24-five-slice-circle-colors

verify.py passes (30 = A, variant 120); every scene number, chip letter, trap and coloring checked against the question. No leftovers from the parent, no leaks.

1. NICE, every step-by-step equation (`EqSplit`): the parts sit unevenly ("5  × 3  × 2= ?") and the row jumps sideways when the answer row replaces it. Use only KaTeX's own spacing, no flex gap.
2. NICE, sol2-chain L3: "48 − 18" shows no "where from" for the 48 (circle(4) shows its row(4), circle(5) shows nothing). Add "rows of 5 − circles of 4" under it.
3. NICE, variant-answer L6: the "colorings ✓" chip almost touches the 120. Move it right.
4. NICE, sol1-split, sol1-build, sol2-chain, variant-answer: numbers sit about 10 px lower than their row labels. Align them.

## Fixed

1. `EqSplit` has no flex gap; every part after the first gets a leading `{}`, so a growing row is spaced exactly like the finished one.
2. "rows of 5 − circles of 4" added under circle(5), with the word "forty-eight".
3. Chip moved to x 1505 (ends at x ≈ 1875).
4. Labels and numbers aligned in all four scenes; the sol1-split notes moved to x 1225.
