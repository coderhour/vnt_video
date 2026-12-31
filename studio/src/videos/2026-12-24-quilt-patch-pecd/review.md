# Review: 2026-12-24-quilt-patch-pecd

Maths right: verify.py passes, 60 (E), variant 75. Variant P recomputed: y = 5x/18 meets y = 10 - 10x/18 at (12, 10/3), so the brief's 20/3 was a typo.
No parent number, name, letter (M) or slug left. The builder did not touch verify.py.

1. MUST variant, try2: the rectangle is exactly to scale with 18 and 10 on it, so a ruler gives 75 before the pause. Fix: heights x 0.88, "Not drawn to scale", asserted in verify.py.
2. MUST sol2 L4-L5: the blue "up" line runs through the letter P, and "4 up" touches it. Fix: P further left, "4 up" further left.
3. MUST sol1-corner, sol2 L2, variant-answer L3-L5: the 4 (and two of the 6s) sit on a drawn line. Fix: under the height line, or clear of BD.
4. MUST sol2 L2-L3: "base E C, six" and "base C D, twelve" have no number on screen when spoken. Fix: 6 beside EC, 12 above CD.
5. MUST recap: the letter E touches both cards. Fix: cards 20 px right.
6. NICE sol2 L6-L7: 60 is printed over the dashed height. Fix: the height goes when 60 comes.
7. NICE variant, try2: "E 10" reads as one label, 10 not tied to BC. Fix: dimension line along BC.
8. NICE traps 54: the fraction touches the row below. Fix: more space. Same in variant-answer.
9. NICE traps 36: DEC = 36 has no where-from. Fix: 1/2 x 12 x 6 = 36, "only DEC".
10. NICE recap L3: "shapes like this one" is said over the logo card. Fix: the sign-off starts at "See you".
11. NICE sol1-big, variant-answer: the figure changes proportions with no word. Fix: "Now drawn to scale" during L1.
12. NICE sol1-cross, recap: the ring at P cuts the letter P; on the thumb P touches BD. Fix: smaller ring, P moved.
13. NICE FracTag (parent leftover) is unused. Fix: deleted.

## Fixed

1. variant, try2 off scale + note; verify.py asserts it (18 as ruler 66, 10 as ruler 85.2) and that every figure before a pause uses 0.88.
2. P and "4 up" moved clear of the blue line.
3. 4 and the third 6 under the height line; second 6 clear of BD.
4. 6 beside EC, 12 above CD, on their words.
5. Recap cards moved.
6. Dashed height ends when 60 comes.
7. Dimension line along BC.
8. Rows spaced out in trap 54 and variant-answer.
9. Trap 36 shows 1/2 x 12 x 6 = 36, "only DEC".
10. Sign-off starts at "See you".
11. "Now drawn to scale" in both.
12. Rings smaller; P moved on the thumb.
13. FracTag deleted.
