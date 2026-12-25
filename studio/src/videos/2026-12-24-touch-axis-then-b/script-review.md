# Script review: 2026-12-24-touch-axis-then-b
Blind solve: 4 (B), variant 3; agrees with the bank and the script. All other lines, traps, brief numbers and meta checked: fine.

1. MUST, recap L1-L2: "when a path has to touch a line, flip one end" is false when the ends lie on opposite sides (the straight segment already crosses). Fix: state the same-side condition; L2 joins the two points.
2. NICE, verify.py: assert that both ends are above the axis in both problems.
3. NICE, Thumb hook "Where to Bounce?" hints at the mirror method. Fix: a neutral hook.

## Fixed
1. Both recap lines reworded; brief recap L1 updated.
2. Assert added.
3. Thumb hook is now "Shortest Trip?".
