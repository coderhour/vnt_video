# Script review
Blind answer: 10 (D); variant 5, all recomputed; agrees with the script and correct_index.

1. MUST traps:4: "both of those lists ran one step too far" follows the C story, whose lists hold 8 numbers, so as spoken it gives 10, not 12. Start from all ten.
2. MUST asked:0: "goes into n" is a parent leftover; this prompt has no n. Say "a number", then name it n.
3. MUST asked:1: "the number six is out" is heard as ruling out choice A, six. Drop it.

## Fixed
1. Reworded; verify.py recomputes the ten numbers plus 104 and 102; brief.md follows.
2. Reworded, n introduced in asked:1.
3. Dropped; brief.md draws no cross on the 6.
