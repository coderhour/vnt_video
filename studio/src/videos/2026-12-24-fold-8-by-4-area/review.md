# Review: 2026-12-24-fold-8-by-4-area
Blind solve: x = 5, doubled part 10, 32 − 10 = 22 = D; variant 78. verify.py recomputes and passes. No parent leftovers.

1. MUST asked, try1: the side label "8" touches the caption box and is cut. Fix: raise the figure.
2. MUST variant: the label "18" touches the caption box; the flat paper is also exactly 3 : 1 (to scale) before the pause. Fix: raise it, draw it 810 × 240.
3. MUST sol2 L1: the three separated triangles lie on top of the unseparated drawing (double outlines, F and B covered). Fix: hide the drawing under them, smaller offsets.
4. NICE sol1 L2: "8" sits on the x bracket while they cross-fade. Fix: fade 8 out before the bracket comes.
5. NICE sol1c L1–L4: right side empty; "CF = AE = 5" leaves before CF is used. Fix: "AE = 5" from the start, keep CF = 5 until "half".
6. NICE variant-sol L4: base 10 has no reason on screen. Fix: "CF = AE = 10" when "base ten" is spoken.
7. NICE question card: "BC = 4" breaks over two lines. Fix: no wrap.
8. NICE sol1, variant-sol: uneven gap after "=" in the Pythagoras row.

## Fixed
1. asked / try1 figure raised 28 px, label clear of the caption
2. variant figure 810 × 240, raised, label clear
3. sol2 L1: drawing hidden under the separated triangles, offsets 16–18 px
4. "8" fades out before the x bracket
5. "AE = 5", then "CF = AE = 5" until "half"
6. variant "CF = AE = 10" at "base ten"
7. "BC = 4" stays on one line
8. even spacing in both Pythagoras rows
