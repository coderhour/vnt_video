# Script review: 2026-12-24-raffle-remainder-one

Blind solve (own code) agrees with the bank, the script and the variant. Every spoken number was rechecked.

1. MUST sol2-rest L2: the three and two multiples in the last fourteen have no "where from" (every fifth of 14 could be two or three). Give their places.
2. MUST sol2-block L2: "every thirty-five" sounds like ticket numbers, and "seven fives and five sevens" is a tongue twister that hides the meaning. Say tickets and multiples.
3. NICE sol2-block L1: why every fifth and every seventh? Tie it to the jumps of 60 and 84.
4. NICE sol1-remove L2: "jump by twelves, jump by fives, so sixty" skips the reason. Say multiple of both.
5. NICE sol1-list L1: "One works" is unclear by ear. Say "Ticket one does".

## Fixed
1. Two lines now give places 3, 8, 13 and 5, 12; verify.py asserts them; brief updated.
2. Line reworded.
3. New line on 5 steps and 7 steps, asserted; brief line numbers shifted.
4. Line reworded; brief matches.
5. Line reworded.
