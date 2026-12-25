# Script review: 2026-12-24-third-die-beats-sum

Blind answer and variant (own brute force) agree with the bank and the script.

1. MUST variant-answer L2: the list of sums stops at seven with no reason given. Say the third die shows eight at most.
2. MUST variant-answer L3: "the winning third rolls go down: six, five, four…" sounds like the rolls themselves, not how many there are. Show where the six comes from.
3. MUST sol1-cases L1 caption: "…5 or 6. 4 rolls." reads as 6.4 rolls.
4. NICE sol1-sums L2: "one plus one, two" sounds like a list.
5. NICE variant-answer L4: "multiply each match" is unclear. Say ways by winners.

## Fixed

1. variant-answer L2 split in two, with "eight at most" as the reason; brief and verify.py renumbered.
2. Now "Three through eight beat sum two: six winners. Then five, four, three, two, one."; verify.py derives it.
3. Caption override: "Four rolls."
4. sol1-sums L2: "which is two".
5. Now "Multiply ways by winners for each sum".
