# Script review: 2026-12-24-edges-76-inside-13

Blind answer 192 (C), variant 168: agrees with the bank and the script. Every spoken number, rule and trap checked; no leaks.

1. MUST · sol2: one fitting box is found, but nothing says why other boxes (whole or not) could not give another surface. Fix: new line 8: the big square showed that the two clues fix the surface; assert in verify.py, brief sol2 L8/L9.
2. NICE · sol1-clues 4: caption "is 13², 169" is hard to read. Fix: captions override "13² = 169".

## Fixed
1. sol2: done (new line 8: the big square showed that the two clues fix the surface; assert in verify.py, brief sol2 L8/L9).
2. sol1-clues 4: done (captions override "13² = 169").
