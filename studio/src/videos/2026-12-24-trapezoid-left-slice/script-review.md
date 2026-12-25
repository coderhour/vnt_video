# Script review: c1-351. Blind: 15 (C); variant 24. Both agree.

1. MUST brief sol2:3: the true figure's diagonals are perpendicular, so the "perpendicular from D" to AC lies exactly on DE; as a separate line it can't be drawn. Fix: mark DE as the height.
2. NICE traps L4: the whole area, 64, came from nowhere. Fix: average side 8 times height 8; the equal-pieces slip moves to L5.
3. NICE verify.py: assert the spoken 8 × 8 = 64, the sum of the four pieces, and the right angle in the true figure.

## Fixed

1. Brief sol2:3 reworded.
2. traps L4 and L5 reworded, brief matched.
3. Asserts added.
