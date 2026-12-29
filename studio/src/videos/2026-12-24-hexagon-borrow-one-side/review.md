# Review: 2026-12-24-hexagon-borrow-one-side

Maths, choices, figures and captions match the question; verify.py passes (12 = C, variant 45). No octagon leftovers, no early answer.

1. MUST. traps: each card shows only its letter and value at first (A 1.7 s, D 1.7 s, E 0.8 s, B 0.7 s). Fix: the first row comes with the card.
2. MUST. variant L1: the right side shows only "Your turn!" for 3.5 s. Fix: open the card at "turn" and fill it as spoken.
3. NICE. traps, first 2.7 s: empty under the choice row. Fix: "What went wrong?" until A starts.
4. NICE. question L4: the card rewraps when "exactly one side" turns bold ("with" jumps a line). Fix: a fixed line break before "with".
5. NICE. sol1-count L2 to L3: the "nothing counted twice" pill is still fading out where the 6 of 6 x 2 fades in. Fix: end the pill when the 6 starts.
6. NICE. brief.md lacks the last changes. Fix: update "As built".

## Fixed
1. A and D open with "6 / 6 sides" and the second factor comes on its word; E and B open with their first line. All full on the card's first frame.
2. Card opens at "turn" with "Convex polygon:"; "9 corners" and "Triangles from its corners" follow on their words.
3. Added.
4. Line break added, no jump.
5. The pill is gone when the 6 starts.
6. "As built" now covers sol2, traps and variant.
