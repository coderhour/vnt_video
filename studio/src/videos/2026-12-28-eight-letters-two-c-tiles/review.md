# Review

Own solve: 2 x 21 + 4 x 6 + 8 x 1 = 74 (D); two walls 2 + 28 + 8 + 12 + 24 = 74; variant 15 + 20 + 3 = 38. verify.py passes.

1. MUST zero L3: the green count stays "5" while the C steps on to spots 3 to 6 (really 4, 3, 2, 1 spots left): wrong number on screen. Fix: count = lit spots, "N spots".
2. MUST traps L2: "66   = 70" with a hole for seconds (the "+ 4" comes later), and red bars with no tiles over them. Fix: `= 70` after "+ 4"; bars fade in with their tiles.
3. MUST traps L3-4: "a new row?" sits beside the original row and "swap" beside the second one: labels exchanged. Fix: swap them. Card also empty for 3 s: show the first row early.
4. MUST aside L1: rows 19 and 20 of the "20 rows" are only half faded in when the board leaves. Fix: faster stagger; "20 rows" again in L3.
5. MUST cases L7: left half empty for 4 s while "three, two, one gives four rows" is said, no picture of why 4. Fix: 3 C 2 C 1 bar and 2 x 2 = 4.
6. MUST asked: choices missing, stage empty in L0. Fix: choice row + the eight tiles.
7. MUST question: choices only in at frame 273 (limit 240). Fix: visible at once.
8. MUST recap L1: "the spare C roams" text lies on the hopping C's path, and it only hops for 0.7 s. Fix: text below, hop from "left over".
9. MUST pause cards: "Pause & try it!" reaches x 1890. Fix: 20 px left; ledger slides in from the left; last bin ends at 1862.
10. MUST results on screen under 2 s: 5 + 2 = 7, 8 x 1 = 8, variant 4 x 5 = 20. Fix: hold them; variant totals collect in a row at the bottom.
11. NICE aside L3: rows run through each other on the way to the pool. Fix: move together.
12. NICE bin strip touches the caption card; sums sit right under the spot numbers; no space before "=". Fix: positions, spacing.

## Fixed

1. Count follows the lit spots: 6, 5, 4, 3, 2, 1 "spots".
2. "66" at "seventy", four rows, then "+ 4", "= 70"; bars wait for their tiles.
3. "swap" by the first row, "a new row?" by the second; first row in from "one hundred".
4. All 20 rows in 1.5 s earlier; "20 rows" shown again in L3.
5. 3 C 2 C 1 with 2 x 2 = 4, then the six orders.
6. Choice row and the eight tiles on the `asked` card.
7. Card and choices visible by frame 238.
8. Text under the row; the spare C hops through all its spots.
9. Everything ends at x 1875 or less.
10. Results held about 2 s; variant totals row 15 / 20 / 3.
11. Board moves as one block.
12. Strip 20 px up, sums lower, spacing before "=".
13. MUST found by the check: 7:04 long. Cut "Our job is to count..." (asked), "That count is exactly double" (traps), shortened cases L0 and L9; re-voiced, cues and chapters updated: 6:58.
