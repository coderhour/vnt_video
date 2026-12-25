# Script review: 2026-12-24-fold-cut-biggest-piece
Blind answer agrees with the bank, the script and the variant (own code).

1. MUST variant-answer:0: "plus sixty-four" (8 squared) spoke the variant's answer, 64, before its reveal. New variant: 24 by 5, folded to 12 by 5, answer 50.
2. MUST sol2:0: "that triangle" has no referent after the reveal (three triangles were discussed). Say "the triangle by the fold".
3. MUST traps:4: "two small triangles" sounds like the two loose pieces, but the next line is about the fold. Say "the big piece's two triangles".
4. NICE sol1-cut:0-1: the cut is never called the longest side and the theorem is not named. Name both.
5. NICE sol1-open:3: "All four layers are the same size triangle" is hard to follow by ear. "That's four equal triangles in all."

## Fixed
1. Variant is now 24 by 5, answer 50, in narration, captions, verify.py and brief.md; verify.py asserts 50 is not heard before the reveal.
2. Reworded.
3. Reworded; verify.py and brief.md follow.
4. Reworded.
5. Reworded; verify.py asserts the four equal areas.
