# Script review: wheel-2-around-10
Blind answer 6 (centre path integrated), variant 8: both agree with the bank and the script.
1. MUST, slide L7: adds the trip's turn without saying why it adds (inside a hoop it subtracts). Fix: say the wheel rolls the same way as the trip.
2. NICE, variant L2: "without slipping" is missing from the variant. Fix: "and nothing slips".
3. NICE, verify.py: roll direction = trip direction not asserted; trap E only compares constants. Fix: assert both signs, derive 12 from the simulated path.

## Fixed
1. slide L7 + caption reworded, brief slide L7 shows both arrows.
2. variant L2 reworded.
3. asserts added.
