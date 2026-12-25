# Script review: 2026-12-24-every-third-point-star

Blind answer and variant (own code) agree with the bank and the script.

1. MUST. brief sol1-count L6 lands a dot on every step, so ten dots show before the reveal (L7). Fix: only the six steps beside the tip.
2. MUST. brief/figures: 12 and 15 points (step 3) and the variant's 24 (step 4) are not one pencil path (3 squares, 3 pentagons, 4 hexagons). Fix: draw every line i to i + step; assert the gcds.
3. MUST. intro "Jump three dots" can be heard as skipping over three dots (a step of four). Fix: "Jump three steps".
4. NICE. variant-answer L6 caption reads "15. 24 of those". Fix: caption override with "Twenty-four".
5. NICE. off-scale tips (55, 100 degrees) were not asserted. Fix: verify.py.

## Fixed
1. Brief L6 changed.
2. Rule added to the brief's Figures, asserts added.
3. Intro reworded.
4. Caption override added.
5. Asserts added.
