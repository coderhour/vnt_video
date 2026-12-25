# Script review: 2026-12-24-twos-threes-fives
Blind solve: c < a < b (D), variant 3^15 < 2^24 < 7^9; agrees with the bank and the script. All other lines, traps, brief numbers and meta checked: fine.

1. MUST, sol2 L2: "Double it" had no reason. Fix: 1024 times itself is twenty twos, one more two makes a.
2. MUST, variant-answer L2: "Eight twos make 256" sounds like a sum (16). Fix: "multiplied together".
3. NICE, sol1-sevens L2: "each group is eight" for three twos. Fix: "multiplies to eight".

## Fixed
1. Line, caption and verify changed (2 x 2^20 asserted).
2. Line and caption changed.
3. Line and caption changed.
