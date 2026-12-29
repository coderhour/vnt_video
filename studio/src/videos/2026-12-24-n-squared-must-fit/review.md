# Review: 2026-12-24-n-squared-must-fit
Re-solved blind: 4 x 3 x 2 = 24 (B); variant 5 x 3 x 1 = 15. Both match the bank and verify.py.
Reworded voice lines (sol2 L5, traps L2, traps L6): same meaning, correct maths; voice, caption and screen agree.
verify.py `short = say`: not weaker, it now asks for the full spoken form ("three hundred sixty") of all 12 pairs.

1. MUST asked L2, sol1-double L1: tiles after "=" with no x, so n = 2 x 3 read as "23". Fix: x between the tiles.
2. MUST results on screen under 2 s: asked "counts", sol1-double four 2s, sol1-each red cross, sol2 "= 24", traps "= 36", recap "round down" and 24. Fix: hold into the next line or cue earlier.
3. MUST sol1-double L3: the p tiles bounced off a box that wasn't there yet, and crossed each other. Fix: box first, one tile.
4. MUST sol2 L4: "no more than 2^3 x 3^2 x 5" reads as a size limit. Fix: "at most three 2s, two 3s and one 5", then "every factor works".
5. MUST nearly empty scenes: sol1-answer L1 (6 s), sol2 L1, traps C and E. Fix: prime tiles, "biggest n:", chips and "factors of ..." earlier.
6. NICE question card: the big number split over two lines. Fix: nowrap.
7. NICE asked: choices almost touching the tile box. Fix: choices moved up.
8. NICE sol2 L2: 8 x 9 x 5 had no "where from". Fix: each number under its own tiles.
9. NICE alignment: "2 choices" pill, 5s not dimmed, tiles off the chip rows, 18 x 20 box too wide, tight x in split equations.
10. NICE intro: box missing until "does"; "= ?" stayed after 24; trap C didn't say there are only three 5s.
11. MUST captions of question L2 and variant L1: superscripts 6, 4, 8, 5 are missing from the caption font. Fix: "2 to the 6th" in the overrides.

## Fixed
1. x added in both scenes.
2. All held or cued earlier.
3. Box shown first, one p tile.
4. Reworded on screen.
5. Filled.
6. nowrap.
7. Moved up.
8. Aligned under the tiles.
9. Aligned, dimmed, resized, spaced.
10. Box from frame 0, "= 24", "but we have 3".
11. Both overrides rewritten; voice and timings unchanged, 2 lines each.
