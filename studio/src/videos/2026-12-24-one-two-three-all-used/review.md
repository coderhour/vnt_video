# Review: 2026-12-24-one-two-three-all-used

Brute force agrees: 150 (C), variant 36. Circles: 32 each, 1 number in each two-circle overlap, 0 in the middle, 30 in one circle only. 12331, 11221, 11123, 12131, 11223 all fit their claims.

1. **MUST** sol1-miss L3-L4: "32" stood in the part of each circle that has only 30 numbers. Fix: one label "32 in each circle", no number inside a region.
2. **MUST** sol1-back L3: all three circles stayed thick, also the one that does not hold 22222 / 33333. Fix: only the two circles that hold the number are thick.
3. **MUST** sol1-back L4: nothing showed the "put back" step; the tiles still said 33333 under "taken away 2 times". Fix: copies of the three numbers leave the overlaps, "put back once each".
4. **MUST** sol1-back: the number pills ran over the borders of their overlaps. Fix: tighter pills, circles 230 / 260, each pill inside its region.
5. **MUST** sol2-pairs L1: "3 ways" was visible for under 1 s; sol2-three L1: about 1 s. Fix: both stay on screen.
6. **MUST** sol2-pairs L3: only some of the six pick-two pictures came up before the cut, "= 6" stayed about 1 s. Fix: pictures come one by one from "smaller", both held into the next line; the three factors stay listed.
7. **MUST** traps D: "+ 3" and a strike came on the "three" of "fifty-three", before "+ 6"; strikes missed their text; chips overlapped; the card touched the caption. Fix: cue on "of three", new layout, strikes centred.
8. **MUST** sol1-miss L2: "= 32" on screen 1.6 s. Fix: held into the next line.
9. **NICE** traps A: 93 came before "minus three" was said. Fix: on "three".
10. **NICE** variant-answer L2: 16 had no "where from". Fix: 2 × 2 × 2 × 2 = 16.
11. **NICE** sol2, sol2-pairs: orange (= digit 3) used for spots that are not a 3. Fix: grey, green and violet.
12. **NICE** spacing "3 ×3", "147 +3"; crossed-out 3 unreadable; box text off-centre; recap list stuck left; unused parent helpers. Fix each.
13. **NICE** brief.md did not match the built scenes. Fix: updated.

## Fixed

1. "32 in each circle" stands beside the circles; no count inside a region.
2. Only the two circles that hold the number are thick (no 2 + no 3, no 1 + no 3, no 1 + no 2).
3. Copies of 11111, 22222, 33333 leave the overlaps with "put back once each", then 147 + 3.
4. Circles 230 / 260 and tighter pills; each pill is inside its own region.
5. "which digit is the triple / single: 3 ways" stays to the end of its scene.
6. Six pictures come one by one, "= 6" is held into the next line; the three factors stay listed.
7. "+ 3" and the strike come on "of three"; strikes centred, no overlap, cards end at y 830.
8. "= 32" held 18 frames into the next line.
9. 93 comes on "three".
10. 2 × 2 × 2 × 2 = 16 shown.
11. Extra spots grey, second pair's spots violet.
12. Spacing, crossed-out 3, box text and recap position fixed; unused helpers removed.
13. brief.md matches the scenes.
