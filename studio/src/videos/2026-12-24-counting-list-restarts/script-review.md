# Script review: 2026-12-24-counting-list-restarts
Blind answer 500 (C), variant 130: both agree with the bank and the script.
1. MUST sol2 L4: "Fourteen, twenty-six, thirty-six" comes right after the counts fourteen, thirteen, twelve, with no word that these are totals (count times number). Say what adds up to what.
2. NICE sol1-sums L1: "the sum of each run: one, three" is clearer as an action.
3. NICE verify.py: derive trap B and tie sol2's spoken numbers to the counts.

## Fixed
1. sol2 L4 is now "The ones add up to fourteen, the twos to twenty-six, and so on. Ones through nines: three hundred ninety."; brief.md labels the column totals.
2. sol1-sums L1 starts "Now add up each run".
3. Asserts added.
