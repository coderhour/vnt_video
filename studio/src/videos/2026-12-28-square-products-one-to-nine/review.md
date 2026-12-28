# Review: 2026-12-28-square-products-one-to-nine

Own solve: 9 numbers, 4 independent prime parities, 2^5 = 32 (C); 1 to 14: 2^(14-6) = 256. verify.py passes. No parent leftovers, no answer leaks.

1. MUST, sol2 L6: tile 2 was dropped with 3 and 6 still ringed, but light 2 stayed off (3 × 6 = 18 is not a square). Fix: light 2 comes back on, then 8 flips it three times to off.
2. MUST, sol2 L3-L5: "only 3 and 6 flip the 3 light" with no light flipping; "3 and 6 in" with neither tile ringed. Fix: flips and rings follow the picks.
3. MUST, sol1-primes L1: the arrows to lights 5 and 7 ran behind lights 2, 3 and 5. Fix: route 5 and 7 from below.
4. MUST, traps L1: the cross hid the number 1 on its tile. Fix: digit on top of the cross.
5. MUST, traps L2 and L5: ✓ touched {1, 2, 8}; "stuck on" ran into tile 5, away from the lights. Fix: respaced.
6. MUST, sol2-when: empty screen for the first half of the line. Fix: both cards from the start, advice on its word.
7. NICE, sol1-free L6: green rings cut through the light numbers. Fix: smaller rings, numbers lower.
8. NICE, several scenes: no space after "=" ("=36", "=32", "=?"). Fix: spacing.
9. NICE, sol1-lights: lights flipped before "flips" was said; "perfect square?" came late. Fix: re-cued.
10. NICE, sol2 L7: "4 × 8 = 32" almost touched the caption. Fix: rows moved up.
11. NICE, variant card and recap: "(∅ / counts.)" split, orphan "lights", tiny ⇔; try1 chips touched the prompt; ✓ marks far from their rows. Fix: layout.

## Fixed
1. Light 2 on at the drop, off after 8's three flips.
2. Lights 2 and 3 flip once per prime factor in L3-L6; 3 and 6 ringed through L5-L6.
3. New arrow paths, no line behind another light.
4. The 1 is readable on the crossed tile.
5. Trap rows respaced.
6. Cards visible from frame 0 of the scene.
7. Rings clear the numbers.
8. "= 36", "= 144", "= 32", "= 8 ways", "2^8 = ?" spaced.
9. Flips start on "flips"; the label starts on "first".
10. About 25 px of clearance above the caption.
11. All five layout points done.
No narration change; duration 6:27.
