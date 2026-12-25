# Script review: 2026-12-24-next-bus-passes-eli

Blind answer: 15 (D) agrees with bank and script; variant 24 recomputed.

1. MUST variant: "How many minutes from bus to bus?" can be heard as how often buses leave (15). Ask for the time between two buses passing him.
2. MUST sol2 L3: "Eli's stretch" is never defined. Name its two ends.
3. NICE thumb hook nearly the same as zoe-meets-buses and cyclist-meets-town-buses.
4. NICE verify.py: compare the typed choices with the bank.

## Fixed
1. variant question is its own line: "How many minutes pass between one bus passing him and the next?"; the depot is named in L1.
2. sol2 L3: "From the mark to the catch-up spot, the bus is three times as fast. It needs one third of his time."; brief, caption and verify.py follow.
3. thumb hook "Right Behind You!".
4. verify.py loads the bank question.
