# Script review: 2026-12-24-six-houses-three-colors

Blind solve (own brute force): 30 (C), agrees with the bank and the script. Variant recomputed: 288, agrees.

1. **MUST** sol2-glue L2, L4; sol2-fix L4: 720, 120 and 6 are stated with no source. Fix: speak the products.
2. **MUST** sol1-sum L2: never says why a 3 + 3 row is fixed by its first two colors. Fix: "Rows like that alternate two colors: …"; asserted in verify.py.
3. **NICE** intro: same pattern as the sibling block-tower hook ("Six ..., three colors, and no matching ..."). Fix: "Paint this street, but never give two neighbors the same color!".
4. **NICE** variant-ans L3: "Houses two and four get any of ..." can sound like one shared color. Fix: add "each".
5. **NICE** brief sol2-fix L2: 24 has no visible source. Fix: draw 4×3×2×1 = 24.

## Fixed
1. Done, sol2-glue L2, L4; sol2-fix L4: speak the products.
2. Done, sol1-sum L2: "Rows like that alternate two colors: …"; asserted in verify.py.
3. Done, intro: "Paint this street, but never give two neighbors the same color!".
4. Done, variant-ans L3: add "each".
5. Done, brief sol2-fix L2: draw 4×3×2×1 = 24.
