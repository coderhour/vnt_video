# Script review: 2026-12-24-close-pair-under-line

1. MUST, sol1-area L0: the triangle's side 3 had no "where from". Fix: it starts 1 up from the corner, so 3, not 4.
2. NICE, sol2 L5 caption "4 1/2. 8 minus 4 1/2" reads as a run of numbers. Fix: caption "Eight minus".
3. NICE, traps L4: "small squares" has no size. Fix: "one-by-one squares".
4. NICE, brief sol2 L6 chip "works for any line" says more than the script. Fix: "works even if the line isn't halfway".

Blind solve: 7/32, choice B. Variant (coded from the spoken wording): 8/25.

## Fixed
1. Line, caption and brief changed; verify.py asserts both sides.
2. Caption override changed, voice text unchanged.
3. Line and caption changed.
4. Brief chip changed.
