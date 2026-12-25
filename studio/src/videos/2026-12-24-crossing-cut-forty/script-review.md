# Script review

Blind answer agrees with the bank and the script; the variant was re-solved from its spoken wording and agrees. All other numbers, traps and figure coordinates checked.

1. MUST: sol1-heights line 2: "a straight line from C down to line AB" also describes CP itself; a height must go straight down. Fix: say straight down / straight up.
2. NICE: sol1-heights line 4: same shape needs the right angles as well as the angles at P. Fix: name them.
3. NICE: verify.py: solution 1's right triangles were not recomputed. Fix: assert the heights and feet.

## Fixed
1. Reworded: "Go straight down from C to line AB, and straight up from D…".
2. The line now names the right angles.
3. Asserts added.
