# Review: 2026-12-14-tilted-square-overlap (Opus, independent)

Verdict: **FIXES 2 MUST + 4 NICE**. Math is correct.

Math: re-solved blind. Crossings (6, 3¾) and (2¼, 6); box 3¾ × 3 = 11¼; two triangles of 1⅛ each; 11¼ − 2¼ = 9 (A).
Quarter-turn: (3,3) is the center, the tilted corner is 90°, and (6,6) is inside the tilted square (projections 15/17 and 9/17 of a
side), so the overlap = ¼ × 36 = 9. "Covers the far corner" really is enough: with the corner on the center, the far corner covered
implies both tilted sides reach the edges. Variant: vectors (5,2), (−2,5); (8,8) is inside (28/29, 12/29); ¼ × 64 = 16 ✓.
Traps: E 4²+1² = 17 ✓; C 12 touched squares ✓ (sliver (2,3)–(3,4) = 1/8 ✓); B 11¼ − 1⅛ = 10⅛ ✓; D 5 × 3 = 15 ✓.
verify.py: OK (9, variant 16; 9 squares at least half shaded, 6 full, 12 touched).
Pre-pause leak check: the grid is the problem data. Counting the squares that are at least half shaded gives 9. That is the
natural estimate, and there is no label, box, bracket or ruler before the pause, so this is acceptable. No chip, ✓ or readout
leaks: the asked-L2 rings carry no coordinates, and the intro chips ("Beto's grid paper", "Inside both = ?",
"One square is tilted") have no numbers.
Packaging: intro 5.9 s; question card and choices from 5.9 s; chapters 0:00 / 0:55 / 2:08 / 2:53 / 3:46 / 4:31 (all ≥ 10 s,
they match the timeline); total 4:56. The title is 55 characters, has no answer and ends "| AMC 8 Geometry". The thumb
"How Much Shaded?" shares no key word with the title, reads at phone size and shows no numbers. The description has
"(Level 5 of 5)" and the chapters. pinned_comment is present. The hook (Beto) differs from the other hooks in hooks.txt.
Near-twin sat-rotated-squares (stone floor, octagon, 45°) is a different look, method and wording: nothing is copied.

## Fixes

1. **MUST: traps L2 caption.** `caption_digits` turns "Four squared plus one squared" into "4² plus one²" (see the still).
   Add a `captions` override in narration.json:
   `"Four squared plus one squared is seventeen, but part of that square hangs outside.": "4² + 1² = 17, but part of that square hangs outside."`
   Only the caption changes; no re-TTS is needed.

2. **MUST: sol1-area rows collide.** The four `\dfrac` rows are 135 px apart (y = 130, 265, 400, 540) but each row is about
   140 px tall. The "4" under 3¾ touches the "1" of ½, and the "8"s of row 3 touch the "1"s of row 4 (frame 3650). Fix in
   `AreaS`: set the rows to y = 110, 260, 410 and both row-4 elements (`Eq` and `EqSplit`) to y = 565. The last row then
   ends at about y 720, above the chip row at about y 775. Keep the sizes as they are.

3. NICE: the **¾ glyphs are tiny**. The font size is 48 px, but the vulgar-fraction digits are about 22 px tall: sol1-cross L3
   violet "¾" (`Tw` at [6, 3.375]), the sol1-area L3 leg labels "¾" ×2, and the figure labels "3¾", "(6, 3¾)", "(2¼, 6)".
   For the stand-alone ¾ leg labels, set `size={64}`. Better: draw them as KaTeX `\dfrac{3}{4}` at 56 px, with the same
   anchor and dx +10. The coordinate labels can stay, because the 64 px right-panel row repeats them.

4. NICE: **sol1-cross L4**. "(6, 3¾)" sits right under "(7, 4)" (gap of about 4 px) and is crossed by the tilted outline.
   Move the label to dx = 24, dy = 64, below the crossing dot and inside the empty cell right of x = 6.

5. NICE: **traps L2, where the 17 comes from.** The kid hears "four squared plus one squared" without seeing why. On L2, redraw
   the sol1 step under side (3,3)→(7,4): a black arrow 4 across and 1 up, labelled "4" and "1" (reuse the sol1-cross L2
   elements), from `wd(scene, 1, 'four')` to `L(2)`. This needs no narration change.

6. NICE: **recap L1**: the row renders as "box−triangles" with no space after the minus. Use `\text{box} \;-\;` (doubled
   backslashes in the JS string) or put the minus sign in the second part: `T\`- \text{triangles}\``. Also in recap L2 and
   traps L7, the "→ ¼" and "15" only start fading in on the line's last word. To make them readable before the cut, start
   them 6 frames earlier (`wd(..., 'quarter', 0, -6)` and `wd(scene, 6, 'tall', 0, -6)`).

## Fixed
1. done (captions override; timeline regenerated, no re-TTS)
2. done (AreaS rows y=110/260/410/565)
3. done (¾ leg labels size 64)
4. done (6, 3¾ label moved below dot)
5. done (4 / 1 arrows on traps L2)
6. done (box minus spacing; ->1/4 and 15 start 6 frames earlier)
