# Script review
Blind solve: 22 (1, 8, 8, 10, 11, 22), agrees with the bank; variant 36 agrees.
1. NICE variant-answer L2: only 13, 13 was ruled out, not seat 3 at 11 or less. Fix: "As before", which points back to the full argument of sol1-middle.
2. NICE verify.py: assert that seat 3 at 11 or less leaves no seat for a 12.
3. MUST traps L4 (32): the list 1, 1, 8, 8, 10, 32 also has median 8, not 9; the script, brief and verify.py named only the tie. Fix: say both.
4. NICE sol2 L2: "two eights and a ten must be there" had no reason. Fix: "As we saw".
## Fixed
1. Line and caption reworded.
2. Assert added.
3. Line, caption and brief fixed, assert added.
4. Line and caption reworded.
