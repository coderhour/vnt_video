# Review: 2026-12-28-sum-divides-product-a-below-b

Own answer: 31 (choice C), variant 17; verify.py passes.

1. MUST sol1-count L9: "Any bigger x there pushes b past sixty" is false (y = 6, x = 2 gives b = 48; it is out because 2 and 6 share a factor). Fix: say "the next x with no shared factor" and show that x = 2, 3, 4 share a factor with 6.
2. MUST sol1-count L1: "only b can go past sixty" is false, with (63, 84) on screen. Fix: "b is the bigger number, so just keep b up to sixty."
3. MUST variant-answer L3: the sum with "= 17" runs off the right edge. Fix: total on its own line.
4. MUST total length 7:01. Fix: shorter holds.
5. MUST sol1-count L11: "+ 5" was cued on "first five", before "ten". Fix: cue on the second "five".
6. MUST traps: chips cross the bottom border of the A and B cards. Fix: new card heights and positions.
7. NICE board: pair boxes cut through their own brackets. Fix: plain text pairs with a clear gap.
8. NICE traps L4: the final card covers half-cut trap text. Fix: clear the trap cards first.
9. NICE split sums are unevenly spaced ("10 +5 +4", "7· 3"). Fix: normal maths spacing.
10. NICE sol2-split L7: the chip touches the caption. Fix: move it up.
11. NICE sol1-count L0: the ladder chips touch. Fix: more space.

## Fixed
1. Line reworded and re-voiced, label added.
2. Line reworded and re-voiced.
3. Total on its own line, inside x 1880.
4. Holds trimmed, now 419.9 s; chapters updated in meta.json.
5. Cue corrected.
6. Chips sit inside the cards.
7. Borders removed, gap added.
8. Trap cards clear before the last card.
9. Spacing fixed in all split sums.
10. Chip moved up.
11. Chips spaced out.
