# Script review: 2026-12-24-twelve-gon-isosceles
Blind answer 52 = choice B = bank = script. Variant (15-gon) recomputed: 95. Counts 60, 4, 56, 48, 64, 105 all recomputed.

1. MUST sol1-repeats L3-L4: shows that jumps of four make an equilateral triangle, never why no other size does, so "four in all" is not proven. Fix: three equal jumps must add up to twelve, so four steps each; assert it.
2. MUST recap L2: the caption ends "has 3!", which reads as a factorial. Fix: captions override with "three!".
3. NICE intro: "How often do two sides match?" doesn't say sides of what. Fix: ask for triangles.
4. NICE variant-answer L3: "five of them" has no where-from. Fix: one triangle, five spots.
5. NICE verify.py: brief's intro corners (0, 4, 9) not checked as scalene.

## Fixed
1. L3 reworded; verify asserts every equilateral triangle has gaps 4, 4, 4 (variant 5, 5, 5); brief L3 updated.
2. Override added, spoken line unchanged.
3. Intro reworded, brief chip updated.
4. Line reworded, brief updated.
5. Assert added.
