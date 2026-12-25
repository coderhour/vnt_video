# Script review: 2026-12-24-six-squares-ends-differ

Blind solve agrees with the bank, the script and the variant.

1. MUST, variant / variant-answer: 7 squares, 3 colors (126) is the same count as the variant of 2026-12-24-hexagon-six-slices (7 triangles).
   Fix: 5 squares, 5 colors. Avoided 4 colors (240 = spinner-four-paints) and 8 squares, 3 colors (258 = ring-grid-three-colors).
2. MUST, verify.py / brief.md / meta.json: still describe the 7-square variant. Fix: update all three.

## Fixed
1. New variant, 1020 = 1280 − 260, same cover-up and climb; 5 answer lines.
2. verify.py brute-forces the new variant and its steps; brief scenes, reveal list and description updated.
