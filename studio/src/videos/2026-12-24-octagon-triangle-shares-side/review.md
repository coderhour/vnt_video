# Review: 2026-12-24-octagon-triangle-shares-side

Maths, choices, figures and captions match the question; verify.py passes. No parent leftovers, no early answer.

1. MUST. traps L4 → L5: `48 − 8 = 40` is on screen only about 1.6 s before trap E replaces it. Fix: switch cards while "fifty-six" is being said, so 40 stays 2 s.
2. NICE. sol2 L8 → L9: the "6 pairs" pill fades after about 1 s, then the right side is empty until "six no-side". Fix: keep the list up until "kid 1: 6 triangles" replaces it.
3. NICE. variant-answer L2: "seven sides to pick" has no 7 on screen (sol1 shows "8 sides"). Fix: a "7 sides" tag until `7 × 3` takes its place.
4. NICE. traps L4: the red badges "1" and "2" sit beside kids 1 and 2 and read like kid numbers. Fix: "+1" and "+1", one per side.
5. NICE. traps L4: `− 8` has no "where from". Fix: the red line says "8 two-side ones" (the 8 found in solution 1).

## Fixed
1. The D card now stays until frame 4 after "is" in L5: 40 is up for about 2.1 s before it fades.
2. The pair list, the row of five and the ✗ marks stay until "six no-side".
3. "7 sides" tag added (variant-answer L2, gone at L3).
4. Badges are "+1" and "+1".
5. The red line reads "8 two-side ones: counted twice".
