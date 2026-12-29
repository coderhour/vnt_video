# Review: 2026-12-24-nine-flips-three-apart
Own solve before opening the scenes: 6 tails, 7 gaps, 35 lists, 35/512 = B; variant 5/256. Agrees with bank, script and verify.py.

1. MUST thumb: a 3×3 grid with heads on flips 1, 6, 7. Read in order, flips 6 and 7 are neighbours (touching heads under "Keep Apart?"), and H over H looks like touching. Fix: three H with "?" between them above ONE row of nine face-down coins.
2. MUST traps:6: "the three heads can land in many places" ends on THHTTTTHT, two touching heads with no mark. Fix: three good lists there (traps:0 keeps it: choice E allows it).
3. MUST variant-answer:2: the empty gap hops every 7 frames, a flicker nobody can follow. Fix: start at "stays empty", about 17 frames each.
4. MUST sol1-gaps:3: the red bar and the second head go as "touch" is said, and the head flies over "5 + 2 = 7". Fix: leave after "touch", slide sideways below the equation.
5. MUST traps:2-3: "20/512 = 5/128" (choice A) hangs under the choice C chip for 2.7 s. Fix: A's whole picture stays until C's "seven over", C's until "five gaps".
6. MUST choice chips and trap chips: fraction digits nearly touch the chip's top and bottom edge. Fix: more padding.
7. NICE sol1-count:4: chip B vanishes and regrows from zero. Fix: small pop only.
8. NICE traps:5: the halves and 1/8 come before the three coins. Fix: coins first, then halves, then 1/8.
9. NICE sol2:4: for middle heads 5, 6, 7 the before / after counts have no picture. Fix: dashed rings as for 3 and 4.
10. NICE asked:1: the red bar and cross show for 1.8 s. Fix: start on "heads touch".
11. NICE caption sol1-count:1 "3 × 2 × 1, 6 orders" reads like a list. Fix: "3 × 2 × 1 = 6 orders".
12. NICE verify.py: flip lists on screen were only partly asserted. Fix: read them from Composition.tsx and check each.

## Fixed
- 1: thumb redrawn, no grid.
- 2: GOOD3 lists (HTTTHTTTH, TTHTHTHTT, THTTHTTHT) in traps:6; ANY3 stays for choice E.
- 3: hops start at "stays empty", 17 frames each.
- 4: bar and second head stay through "touch", then slide out under the equation.
- 5: A and C keep their own chip, tags and fraction together.
- 6: padding 14 / 18 px; choice row in `asked` moved up to 326.
- 7: chip B pops from 0.9.
- 8: coins, then halves, then 1/8.
- 9: dashed rings for middle 5, 6, 7.
- 10: bar and cross on "heads touch" (2 s).
- 11: caption changed; audio, word timing and chapters unchanged.
- 12: verify.py reads and checks every drawn list.
