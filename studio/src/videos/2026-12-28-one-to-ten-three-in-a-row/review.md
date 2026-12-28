# Review

Re-solved first: 1024 - 504 = 520 (D), variant 64 - 21 = 43. Every number on screen matches; no parent or AMC 8 leftovers.

1. MUST sol1-table L5: the "from row 4 on / 2 + 4 + 7 = 13" shortcut never showed (its window ended at the start of its own line). End it after the line, 13 stays 2 s.
2. MUST sol1-table L1: "this one is gone" with tiles 1, 2, 3 never showed (same off-by-one). End it at L2.
3. MUST sol1-table L8: "WITHOUT 3 in a row" ran to x 1888 and touched the caption. Two lines in the side column.
4. MUST sol1-table L9: green D chip overlapped the C chip. Grow it to the right only.
5. MUST sol1-columns L2-L3: the green IN arrow crossed the "OUT" label; IN labels hid the arrowheads. Move the arrow starts and labels.
6. MUST traps: the tags poked through the bottom border of cards B, C, E. Taller cards.
7. NICE sol2 L5: "good" stayed under 1, 2, 3 while they were shown as the bad case. End it there.
8. NICE traps L0, L7: "504 =" and "560 =" hung for seconds with no right side. Later cues.
9. NICE recap L0: empty stage for half the line. Bar from the start.

## Fixed
1. Shown from "fourth" to 1.5 s into L6; sum at 50 px so it ends at x 1862.
2. Shown from "only" to the end of L1, tiles 64 px.
3. Two lines at x 1470, y 415 / 475.
4. Scales from its left edge, at most 1.04.
5. IN arrows start right of the OUT labels, labels at 65 % of the arrow.
6. Cards 285 px tall, card A moved to y 432.
7. Label ends when the bad case lights up.
8. Cues "counts" and "taking".
9. Bar at frame 6, "without" still lights up on its word.
