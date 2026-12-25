# Script review: 2026-12-24-triangle-meets-mirror-twin

Blind answer 12 = C, agrees with the bank and the script. Variant coded from its wording: 21, agrees.
Checked: the three flipped corners, heights 4, 2, 2, the box 16 − 2 − 2, the half 6, the traps 18, 14, 8, 10, and the variant's 30 − 9.

1. MUST: sol1-shape L3. "It's the overlap's highest point" came with no reason, and the box height of four depends on it. Say that the overlap slopes down both ways from there.
2. NICE: sol1-shape L4. After that change "that side" is unclear. Name the first slanted side.
3. NICE: traps L4. "That leaves ten" does not say of what. Add "on the left".
4. NICE: verify.py did not check the heights along the overlap. Add them.

## Fixed
1. Line reworded; brief gets the two small arrows.
2. Line and caption reworded.
3. "on the left" added.
4. Heights and a second area count added for both triangles; verify.py passes.
