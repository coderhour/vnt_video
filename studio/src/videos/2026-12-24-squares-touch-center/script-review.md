# Script review: 2026-12-24-squares-touch-center

Blind answer: 43 = D, variant 84; both agree.

1. NICE sol2 L2: "can't miss" did not say why. A 3-wide square can end exactly on P's line; that is touching, which counts.
2. NICE sol2 L5: P at any of the 9 grid points gives 9 squares only if each one fits in the grid.

## Fixed
- sol2 L2 now says a three-wide square at least touches P
- sol2 L5 now says the square still fits
