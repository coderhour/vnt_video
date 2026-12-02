# Review: 2026-12-01-two-corner-pieces

Verdict: **FIXES 2 MUST + 5 NICE**. The math is correct.

Math, re-solved blind: the top left piece is 2 × 3 (sum 5, product 6) and the bottom right is 4 × 9 (sum 13, product 36; the
only factor pair of 36 that adds to 13). The four layouts are (2+4)(3+9) = 72, (2+9)(3+4) = 77, (3+4)(2+9) = 77 and
(3+9)(2+4) = 72, so the largest is **77 (D)**. The sol1-build L7 claim ("turning the top left piece just gives those same
two rectangles") is true: 7 × 11 and 12 × 6. The sol2 algebra is right: 42 + 12 + 18 = 72 and 42 + 27 + 8 = 77, and "big with big" is the
rearrangement inequality. The trap stories (72, 42, 60, 84) are all worded as "what you'd get if…" and are arithmetically true.
The 3 × 12 piece has perimeter 30. Variant: 2 × 4 and 3 × 5 give 45 or 49, so the answer is **49**. `verify.py` passes.

The off-scale figure has the measured cuts at 55 % / 35 % (question, pause and thumb) and 30 % / 30 % (variant), so no ruler
lands on 77 or 49. Nothing leaks: 77, the ✓ and "11 × 7" first appear on sol1-build L8/L9, and 45 and 49 only after try2.

Packaging: intro 7.5 s, card and choices at 7.5 s, total 5:24, all chapters ≥ 10 s and correct (1:00 / 2:37 / 3:19 / 4:06 /
4:33 / 5:05). The title is 59 chars, ends "| AMC 8 Area and Perimeter" and has no answer. The thumb "Fill In the Rest?" shares no
key word with the title, reads at phone size and shows no answer. The description has "(Level 5 of 5)" and the pinned
comment is present. The hook is distinct from hooks.txt.

## Fixes

1. **MUST — sol1-build L7, the "= same two" chip is cut off by the caption box.** The chip (`Chip x={880} y={770}`) ends at
   y ≈ 856 and the 2-line caption box starts at y ≈ 848, so the chip's bottom border is hidden (checked at full size, frame
   4430). Fix: move the two ghost outlines up and the chip up:
   - ghost 1 (the 240 × 120 dashed box): `top: 560` → `top: 520`
   - ghost 2 (the 140 × 220 dashed box): `top: 520` → `top: 480`
   - `<Chip x={880} y={770} …>= same two</Chip>` → `y={715}` (it then spans y ≈ 715–801 and x ≈ 715–1045, clear of both
     ghosts and the "6 × 12 = 72" row).

2. **MUST — sol2 L4–L6, the layout 2 side label "4" reads as part of the row "27 + 8 = 35".** The `Side` "4" sits at
   x ≈ 1476, y ≈ 530, directly left of the row at x 1510, y 490, so the frame reads "4 27 + 8 = 35". Fix: move the three
   L4 rows up so they sit beside the top piece, away from the "4":
   - `EqSplit x={1510} size={54} y={330}` (3 × 9 = 27) → `y={250}`
   - `y={410}` (2 × 4 = 8) → `y={330}`
   - `y={490}` (27 + 8 = 35) → `y={410}`

   These clear the "big × big" chip (x ≈ 1080–1360, y 175) and the ring on the 9 (x ≈ 1224–1296).

3. **NICE — sol1-build L5, the turning 4 × 9 tile pokes into "6 × 12 = 72".** At about frame 3992 (mid-turn), its top corner
   reaches the "=" of the 72 row at about (970, 470). Fix: `<Tile x={820} y={470} … rot={rotT} />` → `x={1100} y={510}`. The
   whole turn then stays right of x ≈ 1000 and below y ≈ 514. Layout 2 only appears after the tile ends, so there is no
   clash.

4. **NICE — sol1-build L1, the height bracket barely shows.** It starts on the last word "height" (line frame 161), and the
   schematic `Win` closes at L2 (191), so the bracket is fully drawn for only ≈ 0.5 s. Fix: start the three left-bracket
   bars at `wd(scene, 0, 'same')` instead of `'height'`, and/or end the L1 `Win` at `L2 + 12`.

5. **NICE — sol1-build L8, "largest" is said before 77 is compared with 72.** The line says "So the largest area is eleven
   times seven" before the product exists. A visual-only fix (no re-voice): at `lineEnd(scene, 8)` add a small green label
   `77 > 72` (52 px, `OK` colour) at x 700, y 480, under the layout 1 rows.

6. **NICE — traps L6, a big gap between "perimeter = 30" and "≠ 26".** The row ends at x ≈ 1240 but the label is at
   x = 1500. Fix: `<Label x={1500} y={352} …>≠ 26</Label>` → `x={1280}`.

7. **NICE — packaging, Omar is reused.** The name Omar already leads the hook of `2026-11-29-zero-one-even-grid`. That is a
   different batch and the slug is not on the rename list, so this is optional. If changed, swap the name everywhere
   (narration intro, the intro name tag, the script.md and hooks.txt rows), e.g. "Omar" → "Priya", and re-voice the intro.

## Fixed
1. MUST sol1-build L7 chip/ghosts moved up: done.
2. MUST sol2 L4 rows moved up (y 250/330/410): done.
3. NICE sol1-build L5 turning tile moved to x=1100 y=510: done.
4. NICE L1 height bracket now starts on 'same': done.
5. NICE "77 > 72" green label at lineEnd of L8: done.
6. NICE "≠ 26" label moved to x=1280: done.
7. NICE rename Omar: skipped (optional, would need re-voice).
words.py re-run; stills checked, no FAILED; no sizes under 48.
