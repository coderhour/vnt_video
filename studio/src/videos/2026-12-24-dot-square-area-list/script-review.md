# Script review: 2026-12-24-dot-square-area-list

Blind solve (own code, before opening the files): 8 (D), variant 11. Agrees with the bank and the script.

1. NICE: sol2 L2: two triangles make one rectangle, but the later lines subtract two rectangles. Fix: "They pair up into two small rectangles"; every cut asserted in verify.py.
2. NICE: brief sol1-tilt: the side is given from (0,0) but the square starts at (1,0); bottom split was the wrong way round. Fix: side (1,0) to (3,1), split 1 + 2.

## Fixed

1. sol2 L2: "They pair up into two small rectangles"; every cut asserted in verify.py.
2. brief sol1-tilt: side (1,0) to (3,1), split 1 + 2.
