# Script review: 2026-12-24-lucky-pages-seven-eight

Blind solve (own code) agrees with the bank, the script and the variant. Every spoken number was rechecked.

1. MUST traps L2 (D): "just one of the three hundreds" is heard as the number three hundred. Say "only for the first hundred pages".
2. MUST traps L3 (A): "those four pages" is wrong: 96 = 120 - 12 - 12 takes away 12 pages twice, four in each hundred. Say "the double-counted pages".
3. NICE brief Thumb: 77 and 78 are not facing pages in a book. Use 78 and 79.
4. NICE verify.py: recompute traps A and D as spoken, from the pages themselves.

## Fixed
1. traps L2 reworded; brief matches.
2. traps L3 reworded; brief matches.
3. Thumb pages are 78 and 79.
4. Asserts for the 12 double pages, 116 and 96 added.
