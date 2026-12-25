# Script review: 2026-12-24-quarter-circle-two-semicircles
Blind answer (own code, before opening the files): 2π − 4 (B), variant 8π − 16. Agrees with the bank and the script.

1. MUST · traps:2 (choice C): "took away only half of the little square" gives 4π − 2, not 2π − 2. Fix: both quarter circles and half the square.
2. NICE · sol2:2: "bare = covered twice" needs both half circles to stay inside the quarter circle. Fix: say they fit inside.
3. NICE · sol1-white:3: "fits in its half circle": whose?. Fix: "inside one half circle".

## Fixed
1. reworded; assert.
2. reworded (grid check already asserts it).
3. reworded.
