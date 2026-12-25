# Review: 2026-12-24-obtuse-5-12-x
Blind solve agrees with the bank (C, 6) and the variant (8). verify.py recomputes everything. No parent leftovers in the scenes.

1. MUST try1: the side label 12 touches the top of the two-line caption. Fix: raise the figure 30 px.
2. MUST traps:3 (E): 11² = 121 and 12² = 144 don't show why those triangles are acute. Fix: compare the longest square with the sum, 144 < 25 + 121 and 144 < 25 + 144.
3. NICE traps:3: the red rings on 11 and 12 overlap. Fix: smaller rings.
4. NICE traps:1, traps:3: the red cross hides the digits under it. Fix: lighter cross.
5. NICE variant-ans, angleA/C: the second piece of a built equation sits 2 px lower than the first. Fix: align on the baseline.
6. NICE variant-ans:0: the caption breaks inside "10 − 7 = 3". Fix: no-break spaces in the caption override.

## Fixed
1. figure raised 30 px, label clear of the caption
2. card E shows 144 < 25 + 121 and 144 < 25 + 144 (asserted in verify.py)
3. rings made smaller, no overlap
4. cross lighter, digits readable
5. equation pieces share a baseline
6. caption breaks after "= 3,"; voice and word timings unchanged
