# Review: 2026-12-24-powers-of-three-to-102

Re-solved by adding the whole sums: 3^1 + … + 3^102 leaves 2 (B), 2^1 + … + 2^75 leaves 4. Every power, ones digit and group on screen is right.

1. MUST asked: the tile strip (y 735-855) ran behind the caption (y 848) and "47 leaves 7" sat on the tiles. Space the rows out.
2. MUST try1: the countdown ring ran to y 856 behind the caption and its heading touched the question card. Make it fit.
3. MUST sol1 L6: sum row and chip squeezed between the loop arrow and the caption. Flatten the loop, move the row up.
4. MUST sol2 L5-L6: "P = the first one" touched the sum row; "a multiple of 10", "nothing left" and the caption all touched. Space out.
5. MUST traps: panels A and D empty for about 1.5-3.5 s; C's first tile appeared on top of A's panel. Hand over on the next number.
6. MUST variant-answer L4: the answer box ended 8 px above the caption. Move the block up.
7. MUST sol2: "40P" was on screen for about 0.5 s and "2" for under 2 s. Hold both.
8. NICE question: lower half empty for 26 s. Build the tile strip as the sum is read.
9. NICE bars not grouped yet were almost invisible on the background. Darker grey.
10. NICE sol1-answer L1: "102 powers 4 in each cycle" read as one phrase. Two rows.
11. NICE sol1 L1: the ring around the 7 of 47 cut through the digit. Centre it.
12. NICE "3 +9", "25 ×4" had uneven spacing.
13. NICE trap E: the frame of ten touched the second row of dots. Trap chips and panel edges close together.
14. NICE recap: a lone "3" waited for its chip.
15. NICE verify.py: assert that the groups on screen use every exponent once.

## Fixed

- 1: remainder text moved right of the choices, dots and "47 leaves 7" in their own row, tiles end at y 820.
- 2: ring scaled to 85 % on both pause cards (ends y 802, heading 54 px); variant ÷ 10 chip moved up.
- 3: loop is a flat return arrow (y 672), sum row and chip end at y 800.
- 4: P chip leaves when the sum starts; the two chips sit side by side; card text centred.
- 5: each panel stays until the next choice's number is spoken; A opens on the 102 bars and both last tiles, D on the strip with 3^102 lit.
- 6: tiles, badges and rows moved up, box ends at y 790.
- 7: 40P holds until "but" (2.8 s), "2" until "forty" (4.5 s).
- 8-15: done as described.
