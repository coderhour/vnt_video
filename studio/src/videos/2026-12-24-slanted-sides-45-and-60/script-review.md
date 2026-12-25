# Script review: c1-532. Blind: 42 + 6 root 3 (A); variant 28 + 8 root 3. Both agree.

1. NICE sol2 L5: "Every other choice is bigger than sixty" had no reason. Fix: "Since root three is more than one, …" (48 + 12 and 42 + 18 are 60 already).
2. NICE sol2 L1 caption: "half of 6 × 6, 18" reads as a list. Fix: "= 18", "= 24".
3. NICE verify.py: assert the four values with 1 in place of root three.

## Fixed

1. Line and caption reworded, brief matched.
2. Caption changed.
3. Assert added.
