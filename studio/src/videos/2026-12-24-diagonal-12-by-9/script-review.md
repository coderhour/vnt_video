# Script review: 2026-12-24-diagonal-12-by-9

Blind solve (own code): 18 squares, 30 in the variant. Agrees with the bank, the script and the variant answer.

1. MUST sol2 L6: "That gives a shortcut" is never justified; one block of 6 does not show why width + height - 3. Fix: L6 now says each block is 4 + 3 - 1, so three blocks are 12 + 9 - 3.
2. NICE recap L0: "every grid point passed" could include the two end corners. Fix: "passed inside".
3. NICE verify.py did not check the shortcut from the blocks or the cells named in the brief. Fix: asserts added.

## Fixed
1. Done.
2. Done.
3. Done.
