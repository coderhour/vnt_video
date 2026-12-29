# Review: 2026-12-24-league-point-totals
Own solve: 10 games, total = 30 − ties, so 20..30 = 11 values (B). Variant: 6 games, 24 − 2 × ties, 7 values. verify.py ok. No leaks, no parent leftovers.

1. MUST · sol2:2 · the game tile flips 3 → 2 while the voice gives a tied game a winner (backwards) · start as 2 (tie), flip to 3.
2. MUST · question:2-4 · rule chips touch the choice row above and the shields / total box below; a pulsing choice overlaps them · move choices and chips up, own row each.
3. MUST · sol1-ties:1 · the tile is already a tie but the total still reads 30 for 4 s · show "?" until "twenty-nine".
4. MUST · sol1-ties:1-2 · 29 is on screen only 1.4 s · keep a row 30 → 29 → 28 → … → 20 under the tiles.
5. MUST · intro · point dots fly to an empty spot, the total box comes later · box on screen from the start.
6. MUST · sol1-games:1 · "each game counted twice" runs to x 1878 · shift the column left.
7. NICE · sol1-games:0 · "the other 4" shows for under 1 s · show it on "the other" and keep it.
8. NICE · sol1-games:2 · shields off centre in both cards · centre them.
9. NICE · sol1-ties:2,4 · "−1 per tie" and "any mix!" not under what they describe · align.
10. NICE · try1, variant, try2 · rows nearly touch · spread them.
11. NICE · traps · A: row 1 to 10 has no label; D: 21 never shown as the result; E: chip never struck · add "number of ties", "0 to 20 ties → 21", strike E.
12. NICE · variant-answer:4-5 · tiles vanish and leave the top empty · keep them.

## Fixed
1. Tile starts as 2 (tie) and flips to 3 on "winner".
2. Choices at y 410, chips at y 540, shields and total box below; nothing touches.
3. Total reads "?" from the flip until "twenty-nine".
4. Row 30 → 29 → 28 → … → 20 stays under the tiles.
5. Total box on screen from frame 3.
6. Column moved left, ends at x 1860 or less.
7. "each team plays the other 4" stays through the 5 × 4 line.
8. Shields centred.
9. Both labels moved under what they describe.
10. Rows spread on try1, variant and try2.
11. "number of ties" label, "0 to 20 ties → 21", E struck on "same mix-up".
12. Tiles stay to the end of the scene.
