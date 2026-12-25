# Script review
Blind solve with separate code: 28 (D), variant 38. Agrees with the bank and the script.

1. MUST sol1-across:6 — "diagonals from the two far ends never meet" does not rule out a wide triangle built another way (e.g. with a wall). Use: each diagonal is one square wide, a triangle has at most two.
2. MUST sol1-inside:5 — the 8 in one square is never shown to be complete. Say that three small ones never make a triangle.
3. NICE narration title differs from the meta.json title. Align.

## Fixed
1. sol1-across:6 reworded, new :7 gives the width argument; verify.py and brief updated.
2. sol1-inside:5 reworded: says why the list stops, then 4 + 4 = 8 and 24 for three squares; verify.py and brief updated.
3. narration title = meta title.
