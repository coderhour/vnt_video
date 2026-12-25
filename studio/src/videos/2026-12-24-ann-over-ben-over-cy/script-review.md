# Script review: 2026-12-24-ann-over-ben-over-cy
Blind answer (own brute force): 12 (B), variant 8. Agrees with the bank and the script. All spoken counts, trap values, brief and meta checked.

1. MUST sol1-start L2: "if Cy gets even four" sounds like an even number, and only rules out 4, not 5 and up. Fix: "four or more", then "already fifteen".
2. NICE variant-answer L3: no reason why Ben stops at four. Fix: "At five, Ben passes Ann."
3. NICE variant-answer L1: "already twelve", so larger Cy is ruled out too.
4. NICE captions: "4 or 5. 4 ways" reads as a decimal.

## Fixed
1. sol1-start L2, L3 reworded; verify.py checks every Cy from 4 up; brief cards say 4+, 5+, 6+.
2. variant-answer L3 reworded; verify.py and brief follow.
3. variant-answer L1 reworded.
4. Caption of sol1-cases L2 changed.
