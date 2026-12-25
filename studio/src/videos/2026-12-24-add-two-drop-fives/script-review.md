# Script review: 2026-12-24-add-two-drop-fives
Blind answer 200 (C) agrees with the bank and the script; variant 124 recomputed.

1. MUST sol2:3: "if two columns make zero or five, the next makes a multiple of five" gave no reason. Say a new column is the sum of the two before it minus fives, and that the first two make five.
2. MUST traps:4: the choice E story stopped at the average 2 1/2 and never reached 250. Add the times one hundred.
3. NICE verify.py: assert the column rule on the real columns.

## Fixed
- 1: line split in two, brief sol2 renumbered.
- 2: line now ends at 250, brief updated.
- 3: assert added.
