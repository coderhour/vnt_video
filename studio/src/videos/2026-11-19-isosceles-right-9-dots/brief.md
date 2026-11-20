# Builder brief: 2026-11-19-isosceles-right-9-dots

Question: `amc_practice_amc8_mixed_template:c1-582`. Answer **28 = choice D** (index 3).
Choices on screen: A 16, B 20, C 24, D 28, E 44. Check with `python3 verify.py` (all counts below are asserted there).
49 narration lines. `caption_digits: true` is set. US spelling (color).

## The figure (every scene)
Base = the bank SVG: 3 × 3 dots, equally spaced (bank viewBox 0..180, dots at 30/90/150). Scale it up: e.g. dot spacing
~180 px, dot radius ~12 px, grid on the left half of the stage (stage stays above y ≈ 860).
Dot coordinates below are **(col, row)**, col 0..2 left→right, row 0..2 **top→bottom** (screen y down).
Corners (0,0) (2,0) (0,2) (2,2); edge middles (1,0) (0,1) (2,1) (1,2); center (1,1).

One reusable `Tri` component: a filled triangle on three dots (soft fill + outline), with a small right-angle
square mark at its right-angle corner and equal-leg tick marks on the two legs. Colors by kind, same in every scene:
- **small** (legs 1, along grid lines): primary green `#0cc281`
- **big** (legs 2, along grid edges): secondary purple `#7b61ff`
- **tilted** (legs go corner to corner across a little square, long side = 2-unit row/column piece): orange/amber
- **long slanted** (variant only; legs "one across, two down"): blue
Counting many copies: slide ONE triangle through its spots with faint ghosts and a ×n counter (as in
`2026-10-29-dot-grid-squares`). Never pop all copies at once; never overlap many semi-transparent triangles.
Triangles must always sit exactly on dots (step dot to dot, never tween through off-dot states).
No measured lengths are labelled anywhere, so there is no off-scale issue; draw the grid true to scale.
**Before the try1 pause, never show a tilted or a big triangle, and never show more than the 4 triangles of one little square.**

## Scenes (line numbers 1-based within the scene)

### intro (1 line, chapter "The question")
Grid from frame 0. Highlight one little square (dots (0,0),(1,0),(0,1),(1,1)); its 4 small triangles appear one by
one (each = that square's corners minus one), then a "×4"/"4" counter. Then the other 5 dots pulse with a big "?".
Screen numbers: 4 (dots), 4 (triangles), 9. Never any count of the whole grid.

### question (4 lines)
1. Full grid; label "9 dots · 3 rows of 3 · equally spaced". Screen: 9, 3, 3.
2. Prompt card: "How many right triangles with two equal sides have all three corners among the 9 dots?"
3. Choice row A 16 · B 20 · C 24 · D 28 · E 44 (each chip as the voice reads it).
4. "Hi, I'm Vantee." – nothing new.

### asked (2 lines)
1. One small triangle (0,0),(1,0),(0,1): right-angle mark at (0,0); the two legs highlight with label "legs".
2. Tick marks "equal" on both legs; then that triangle turns through the 4 orientations inside its own little
   square (step, don't tween): (0,0)(1,0)(0,1) → (1,0)(1,1)(0,0) → (1,1)(0,1)(1,0) → (0,1)(0,0)(1,1).
   Card: "any way it's turned counts". (Do NOT show a tilted triangle here.)

### try1 (pause, hold 5): `<Countdown seconds={5}>`, grid + prompt + choices stay.

### sol1-square (4 lines, chapter "Solution 1: sort by size")
Running tally panel on the right: "small: __  big: __  tilted: __" filling in as found.
1. Header "Sort by size". Tally row "legs 1" appears.
2. One little square highlighted; pick 3 of its 4 corners → green triangle. Card "any 3 of 4 corners ✓".
3. Leave out each corner in turn: the 4 green triangles in that square, one at a time, "4 per square".
   Then slide the highlighted square through the 4 little squares (ghosts, counter "×4"), "4 × 4 = 16".
   Tally: small 16. Screen: 4, 4, 4, 16.
4. Whole grid outlined as one big square; the 4 purple triangles (any 3 of corners (0,0)(2,0)(0,2)(2,2)), one by one.
   Tally: big 4. Screen: 2 ("legs 2"), 4.

### sol1-tilted (5 lines)
1. Orange triangle (0,0),(2,0),(1,1); highlight its legs (0,0)–(1,1) and (2,0)–(1,1) each crossing a little square diagonally.
2. Long side (0,0)–(2,0) highlighted "2 units"; dashed snug box cols 0..2 × rows 0..1 labelled "2 wide × 1 tall". Screen: 2, 2, 1.
3. Inside that box: right angle at bottom middle → (0,0),(2,0),(1,1); then top middle → (0,1),(2,1),(1,0).
   "2 per box". Screen: 2.
4. Slide the wide box from rows 0–1 to rows 1–2 (ghost left behind), "2 spots × 2 = 4". Screen: 2, 2, 4.
5. Box turns tall: cols 0..1 × rows 0..2, triangles (0,0),(0,2),(1,1) and (1,0),(1,2),(0,1); slide to cols 1–2.
   "2 spots × 2 = 4 more", tally: tilted 4 + 4 = 8. Screen: 2, 4, 8.

### sol1-more (4 lines)
1. Right-angle dot (0,0): leg arrow "1 across, 2 down" to (1,2) (on the grid), then its partner arrow
   "2 across, 1 up" to (2,−1), which is off the grid: draw it as a red hollow dot above the grid. Screen: 1, 2, 2, 1.
2. Dashed bounding box of that would-be triangle: 3 units tall vs grid "2 × 2 units" → red ✗ "no room". Screen: 3, 2.
3. Leg (0,0)→(2,2) (corner to corner); partner arrow points to (−2,2) / (2,−2), off-grid, red ✗.
4. Tally total: "16 + 4 + 8 = 28" → choice D highlighted, "Answer: 28". Chime at END of the line.

### sol2 (6 lines, chapter "Solution 2: stand on the right angle")
Fresh grid. Each dot gets a count badge as it's done; dot type colored (corners / edge middles / center).
1. Header "Stand on the right angle". A marker (pin/footprint) on a dot.
2. Marker on corner (0,0); legs along the edges highlighted; any other leg from (0,0) shows its partner leaving the grid (brief red flash).
3. At (0,0): green (0,0),(1,0),(0,1) and purple (0,0),(2,0),(0,2) → badge "2". Then all 4 corners get badge "2", "4 × 2 = 8". Screen: 2, 4, 2, 8.
4. Marker on (1,0): green (1,0),(0,0),(1,1) and (1,0),(2,0),(1,1). Screen: 2.
5. Orange (1,0),(0,1),(2,1) (legs down to the middle row's left and right dots).
6. Badge "3" on (1,0); all 4 edge middles get "3", "4 × 3 = 12". Screen: 3, 4, 3, 12.

### sol2-center (5 lines)
1. Marker on (1,1): 4 green triangles, one in each little square, right angle at the center: (1,1),(0,1),(1,0) etc. Screen: 4.
2. 4 orange: (1,1),(0,0),(2,0) · (1,1),(2,0),(2,2) · (1,1),(2,2),(0,2) · (1,1),(0,2),(0,0). Badge "8". Screen: 4, 8.
3. "8 + 12 + 8 = 28" (corners + edges + center), D again. Screen: 8, 12, 8, 28.
4. Card "1 right angle per triangle → no double counting". Screen: 1.
5. Card "Use it when: small grid, each dot quick to check".

### traps (5 lines, chapter "Common traps")
Choice row visible; each wrong chip turns red / struck as explained (strike the whole sum card with it if struck).
1. A 16: card "4 per square × 4 squares = 16 – only the small ones". Screen: 16, 4, 4.
2. B 20: "16 + 4 = 20 – forgot the 8 tilted". Screen: 20, 16, 4, 8.
3. C 24: "16 + 8 = 24 – forgot the 4 big". Screen: 24, 16, 8, 4.
4. E 44: "16 + 16 + 4 + 8 = 44 – small ones counted twice". Screen: 44, 16, 16, 4, 8.
5. Habit card: "Sort by size. Check every leg length."

### variant (2 lines, chapter "Your turn: twelve dots")
1. New grid: 3 rows of 4 dots (cols 0..3, rows 0..2). Label "12 dots · 3 rows of 4". Screen: 12, 3, 4.
2. Prompt card (same wording, "among the 12 dots"). No triangles drawn.

### try2 (pause, hold 5): `<Countdown seconds={5}>`, the 12-dot grid + prompt stay.

### variant-answer (6 lines, chapter "Twelve dots: the answer")
Tally panel again: small / big / tilted / long slanted.
1. 6 little squares slide-count, "6 × 4 = 24". Screen: 6, 4, 24.
2. Big 2×2-unit square in 2 spots (cols 0–2, cols 1–3), "2 × 4 = 8". Screen: 2, 4, 8.
3. Wide box (2 wide × 1 tall): 2 across × 2 down = 4 spots; tall box (1 wide × 2 tall): 3 across = 3 spots;
   "(4 + 3) × 2 = 14". Screen: 2, 2, 4, 3, 2, 14.
4. "3 units wide" brace over the grid; the long slanted triangle (2,0),(3,2),(0,1) appears in blue (legs
   "1 across, 2 down" and "2 across, 1 down"). Screen: 3, 1, 2.
5. Its 4 flips, one at a time: (2,0)(3,2)(0,1) · (1,0)(0,2)(3,1) · (2,2)(3,0)(0,1) · (1,2)(0,0)(3,1). Counter "4". Screen: 4.
   (verify.py asserts exactly 4, each filling the whole 3 × 2-unit grid.)
6. "24 + 8 + 14 + 4 = 50", answer badge "50", chime at END of line.

### recap (3 lines, chapter "Recap")
1. Card: "Sort by leg size → count the spots where each size fits." (small icons of the 4 kinds)
2. Card: "Check every leg size – a bigger grid may fit the long slanted ones."
3. `<SignOff start={at(scene, 2, 0.1)} text="Happy triangle hunting!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"9 dots: how many?"**. Figure: the 3×3 dots big, with ONE green small
triangle (0,0),(1,0),(0,1) showing its right-angle mark and equal-leg ticks, and a "?" beside it. Never 28, no
tilted/big triangles, no choice row, no captions.

## meta.json (videos/2026-11-19-isosceles-right-9-dots/meta.json)
- title: `How Many Equal-Leg Right Triangles in 9 Dots? | AMC 8 Geometry` (62 chars)
- description:
```
Nine dots in a 3×3 grid: how many right triangles with two equal sides have all three corners on the dots?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on counting isosceles right triangles in a dot grid, solved by sorting by leg size and by the right-angle corner. (Level 5 of 5)
Vantee solves it two ways, explains every wrong choice, and gives you a twelve-dot version to try.

<chapter lines from tts.py>
```
- pinned_comment: `9 dots in a 3×3 grid: how many right triangles with two equal sides have all 3 corners on the dots? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mixed_template:c1-582`, posts `[]`, no status.
