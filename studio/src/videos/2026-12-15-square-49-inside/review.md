# Review: 2026-12-15-square-49-inside (Opus, independent)

Verdict: **FIXES 1 MUST + 4 NICE**. Math is right.

Math: I re-solved it without the script. Area = 48 + 2g with g = gcd(a, b), and area = g²·m with m a primitive sum of two squares.
g = 1 → 50 = 7²+1² ✓; g = 2 → 13 = 3²+2² ✓; g = 3..7 → 6, 3.5, 2.32, 1.67, 1.27 ✗; g = 8 → 1 ✓; g ≥ 9 → 81 > 66.
Total 166 (E). Variant: g = 1 → 26, g = 4 → 2 = 1²+1², g = 6 → 1, so 26 + 32 + 36 = 94 ✓. `verify.py` passes.
Every trap story is true as spoken: C = 50 + 64 = 114, D = 64 + 52.

Checks that passed:
- Reworded lines and the sol2 split ("Now four, five, six and seven steps." + "Fifty-six… don't divide evenly…") keep their meaning.
- No leak before the pause. The intro, question, asked and try1 figures are the plain 20° outline with 5 decorative dots and no grid. Nothing can be counted and no length can be used as a ruler.
- The question card and choices are up at 6.7 s, and the intro is 6.7 s long. Total length is 5:58. Every chapter is ≥ 10 s.
- Spoken vs shown lines up at each line end: "just fits!", "= 50 ✓", "= 13", the "2 steps" chip, and E going green with the chime at the end of the line.
- EqSplit rows: W() text is 48 px. The longest rows end around x ≈ 1850 (the sol2 "area = steps × steps" row, the sol1-list rows), and no row overlaps another. Everything stays above y ≈ 860.
- Packaging: the title is 56 chars, hook first, and ends "| AMC 10 Geometry". The thumb hook "What's the Total?" shares no key word with the title. The description has "(Level 5 of 5)", chapters and the query words, and pinned_comment is present.
- Near-twin: there is no box-minus-triangles picture and no 3-by-1 square.

## Fixes

1. **MUST: recap L1 key-idea card (Composition.tsx line 697), "dots on a side = its steps", is false as written.**
   A 2-step side holds 3 dots (two corners and one midpoint). This is the rule kids will remember, so it must be exactly true.
   Change the TeX to `\text{steps} = \text{dots on a side} - 1` (same 64 px, centered at x = 960).
   You could instead use `\text{corner} + \text{dots between} = \text{steps}`, which matches the sol1-pick L5 wording.
   The spoken line ("the dots on each side tell us the steps") is fine and can stay.

2. NICE: Thumb (Composition.tsx lines 733–734). All 7 DECO dots sit within ±0.31·L of the centre, so they hide behind the "49 inside" badge. Only green slivers poke out at its edges, and at phone size they look like smudges.
   Give the Thumb its own dot list near the outline, for example `[[-0.38,-0.36],[0.37,-0.39],[-0.36,0.39],[0.39,0.35],[0.02,-0.42]]` (×L, r = 14).
   Check that none of them touches the badge (about ±150 × ±130 px around (330, 300)) or the orange stroke. You could also drop the dots from the Thumb.
   The same sliver shows on the try1 and asked mini squares: a green dot peeks just above the "49" (frame 1540). Move those DECO dots outside the badge rectangle as well.

3. NICE: captions mix digits and words: sol1-list L1 "50 is 7² plus one²" and variant-answer L2 "5² plus one²".
   Set those two timeline captions to "1²" (caption text only, no new TTS), so they match "7²" and the on-screen `1^2`.

4. NICE: sol1-list rows (`gap={24}`) put the space of a whole word between `7^2` and `{}+ 1^2`, so they read "7²   + 1²". The same happens in sol2's `3^2 + 2^2` and the variant rows.
   Either merge the base and the `+` term into one KaTeX part (`7^2 + 1^2`, appearing on "seven"), or set gap 8 for the math-only parts.
   Re-check that the row 1 width still ends before x ≈ 1880. It only gets shorter.

5. NICE (hooks): "Guess its area before we start!" follows the same "Guess its/her/the X" shape as Celine, Ana, Inez, Joaquin and Desmond in hooks.txt.
   It is acceptable as is. Change it only if the intro is re-voiced for some other reason, for example:
   "Rhea's square hides exactly forty-nine dots. What's its area? Take a guess!" (12 words).

## Fixed
1. MUST recap key-idea card: done (`steps = dots on a side - 1`).
2. Thumb dots: done (own THUMB_DECO near the outline); mini squares (asked/try1) now draw no deco dots; intro keeps them.
3. Captions "1²": done (narration.json `captions` override, no re-voice).
4. EqSplit base+plus merged into one KaTeX part (rows sol1-list, sol2, variant): done.
5. Hook wording: skipped (acceptable as is, no re-voice).
