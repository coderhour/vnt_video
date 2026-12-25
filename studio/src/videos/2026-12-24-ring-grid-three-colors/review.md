# Review: 2026-12-24-ring-grid-three-colors

Blind solve: 258 (E), variant 240; verify.py recomputes both. No parent leftovers found.

1. MUST variant-answer L6: the 240 badge touches the "= 84" of the ring-of-4 row. Fix: move badge + confetti to the free space right of the first rows.
2. MUST sol2-differ L3-L4: the header still says "sides differ: R and B" while all 6 pairs, then the total 108 + 150, are counted. Fix: general header in L3, blank side squares and "sides match" / "sides differ" under the two numbers in L4.
3. MUST captions sol1-climb L2, L3 and variant-answer L4: "Take away 6: 18." reads as a ratio. Fix: arrow.
4. NICE sol2-match L4: header "R and R" while 3 matching colors are counted. Fix: "sides match: any color", blank sides.
5. NICE sol2-differ L3: 5 x 5 has no "where from". Fix: "top: 5 ways, bottom: 5 ways".
6. NICE sol1-climb row 3: 3 x 2 x 1 stands under "rows", but it counts the ring directly (rows of 3 are 12). Fix: center it across "rows" and "take away".
7. NICE captions sol1-cut L2 ("those / 2. Now"), sol2-match L4, sol2-differ L3 and L5: digits split badly over two lines. Fix: caption overrides.
8. NICE variant-answer L1: "Cut the ring" shows no ring, lower half empty. Fix: pond with a cut mark until L2.
9. NICE sol1-cut L4: 2^7 shows before "seven times"; sol1-glue L4: last line up only 2 s. Fix: cues.
10. NICE try2: top stone nearly touches the "Your turn!" chip. Fix: pond lower.

## Fixed
1. Badge and confetti moved to the right of the first rows; nothing overlaps.
2. sol2-differ: "sides differ: any two colors", blank side squares, "sides match" / "sides differ" under 108 and 150.
3. Captions now "Take away 6 → 18", "18 → 30", "24 → 84" (display only, no line re-voiced).
4. sol2-match L4: "sides match: any color", side squares blank, both row tints kept.
5. "top: 5 ways, bottom: 5 ways" added under 6 × 5 × 5.
6. 3 · 2 · 1 centered across "rows" and "take away".
7. Four caption overrides added.
8. Pond with a cut mark during variant-answer L1, clear of the row and the caption.
9. "× 2^7" appears with "seven times"; the last rule-card line comes in at "the count".
10. Pond in try2 moved down.
