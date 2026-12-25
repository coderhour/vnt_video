# Script review: 2026-12-24-midpoints-shaded-inside-abcd
Blind answer (own code, before opening the files): 10 (A), variant 17. Agrees with the bank and the script.

1. MUST · traps:1 (choice C): "only two of the four corners" is not always 15: two neighbouring corners take 6 or 4, not 5. Fix: say "two opposite corners".
2. MUST · variant-answer:1: four triangle areas with no "where from". Fix: give half of leg times leg for each.
3. NICE · sol2:1: "a straight up line" sounds wrong. Fix: "a line going straight up".
4. NICE · sol2:3: the triangles' heights lie sideways, not said. Fix: say so, caption 5½ − ½ = 5.

## Fixed
1. "only two opposite corners, not all four"; brief and an assert over every pair of corners.
2. two lines with each product; brief renumbered; assert.
3. reworded.
4. reworded.
