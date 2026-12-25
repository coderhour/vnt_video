# Script review
Blind solve: 12 (C), agrees. Variant 13, agrees.

1. MUST sol1-pieces: three-piece list incomplete; a side piece with both small neighbors is a left/right half (rectangle) and was never ruled out. Add a line.
2. MUST sol1-pieces last line: "these four already cover half" reads as the four together. Say "each of these".
3. MUST sol2: "only one diagonal" was given but not why top + bottom together fail, so "exactly one diagonal" did not follow. Add it.
4. MUST variant: "slide left, off the center" could go as far as the left side. Say "a little to the left".
5. NICE asked 1: a triangle side is often only part of a drawn line: "lies along a line we drew".
6. NICE verify.py: assert the ruled-out joined shapes and that top and bottom never meet.

## Fixed
1. Line added (sol1-pieces 7); brief L7/L8 renumbered.
2. Reworded.
3. Line added (sol2 6), next line reworded; brief renumbered.
4. Reworded.
5. Reworded.
6. Asserts added.
