# Build brief: 2026-12-14-three-arcs-leaves

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-764` (difficulty 5). Answer **36π − 72**
(choice D, index 3). Variant (side-8 square, quarter circles radius 8 at top-left and bottom-right corners, leaf area)
answer **32π − 64**. `narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword
only for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-10-30-half-circle-petals` (c1-758: four half circles in a square, petals =
two segments, same two routes, slice-minus-triangle first) and `2026-11-30-obtuse-lens` (AMC 10 lens in a rectangle).
Here the ORDER is flipped (the "two quarter circles fill a square" route is Solution 1), the figure is a 12×6 rectangle
with three arcs, and the shapes are called **leaves** (never "petals", never "lens"). Use a different colour story from
petals (see palette below).

Bank prompt (verbatim on the question card): "A \(12\) by \(6\) rectangle has a half circle on its bottom side and a
quarter circle at each top corner, all with radius \(6\). What is the total area of the two shaded regions where they
overlap?"
Choices (in this order, lettered A–E): \(9\pi - 18\), \(72 - 18\pi\), \(18\pi - 36\), \(36\pi - 72\), \(36\pi - 36\).

Hook pattern: **direct challenge** ("Nina's rectangle hides two leaf shapes. Think you can find their total area?").
No size claim, no method, no choice ruled out. Nina appears only in the intro line (the bank prompt names nobody).

## The figure (exact; it can NOT be drawn off-scale)
Math coords: rectangle [0,12]×[0,6], y up. Half circle centre H = (6,0), radius 6, upper half. Quarter circles centred
TL = (0,6) and TR = (12,6), radius 6, the quarter inside the rectangle. Left leaf = half disk ∩ TL disk, tips at (0,0)
(bottom-left corner) and (6,6) (top middle). Right leaf = mirror image, tips (12,0) and (6,6). The two leaves touch only at
the top middle (6,6).
Screen: scale **80 px per unit** → rectangle 960×480. Default stage placement: rectangle top-left at (480, 170), so
math (x,y) → screen (480 + 80x, 650 − 80y). Each scene may re-place/scale it, but always true circles, 2:1 rectangle.
Why no off-scale: the arcs must pass through the corners and the top middle, and any stretch keeps area ratios. verify.py
asserts that eyeballing the shaded share (57 %) × 72 lands on D. Mitigation before try1 ends: **no grid, no tick marks,
no "72", no area labels, no half-rectangle split line, no diagonal chord, no radii** (centre dots only from asked L1, which names the centres) — only the bank's two
labels: "12" under the bottom side, "6" left of the left side. Leaves filled solid; arcs dark #333 2.5 px.

Palette (not petals' blue): leaves fill `#0cc281` at 35 % (left leaf and right leaf the same before the pause). From
sol1: TL quarter disk tint `#7b61ff` 22 %, half-circle quarter disk tint `#f5a524` 22 % (overlap shows as the leaf).
Traps `#ef4343`, correct `#21c45d`.

## Global rules
- Never show 36π − 72, "≈ 41" or a ✓ on choice D before sol1-total L2 (the unevaluated `2 \times (18\pi - 36)` on sol1-total L1 is fine). "18π − 36" first
  appears in sol1-cover L3. "9π" first appears in sol1-square L4.
- Never show the variant's answer 32π − 64, "16π + 16π − 64" or "16π − 32" before variant-answer (L3 shows the sum
  16π + 16π − 64; the result only on L4; L5 the check). variant/try2 cards show only the variant figure + question
  (no choices; the variant has none).
- Pre-pause scenes (intro, question, asked, try1): figure only as described above; nothing from the solutions.
- Shown == said: the numbers on screen per line are the numbers spoken on that line (plus the persistent figure labels).
- Math ≥ 48 px, KaTeX rows ≥ 56 px, `\pi` always; fractions (none needed) as `\dfrac`. Never chain equations
  (`9π + 9π = 18π = 36 + leaf` → two rows: `9π + 9π = 36 + \text{leaf}` then `\text{leaf} = 18π − 36`).
- Answer reveals (sol1-total L2, variant-answer L4): chime at the END of the line; the reveal line is its own caption.
- Full question card AND the 5-choice row on screen by ~8 s (from question L1 "Hi, I'm Vantee." at the latest).

## TTS notes
- "pi" must be heard as "pie". "twelve by six" with no "×". Choice lines start "Choice A:" etc.
- The two "…" lead-ins (sol1-total L1, variant-answer L3) need a small pause before the reveal line.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure big (scale 80 px/unit, centred), leaves filled green. Leaves pulse once gently on "two leaf shapes".
A "Think you can?" pill pops on "Think you can". Numbers on screen: 12, 6 (labels) only.

### question, 6 lines
L1: figure slides left/up (scale ~55 px/unit, rectangle at left half, y ≈ 160–490); the full prompt card appears on the
right/top and the 5-choice row (A–E, KaTeX) along the bottom, by ~8 s. L2–L4: highlight in the card the phrase being read
(rectangle → outline flashes; half circle → its arc thickens; quarter circles → their arcs thicken; "two shaded regions"
→ leaves flash). L5–L6: the choice chips highlight in turn as read.

### asked, 2 lines
L1: a small dot at the bottom middle labelled "center" for the half circle, dots on the two top corners for the quarter
circles (centre dots are fine here: the question says so; still no radii). L2: the two leaves glow, a "both leaves" bracket
over them, goal chip "Total shaded area = ?".

### try1 (pause, 5 s): question card + figure + choices, `<Countdown seconds={5}>`.

### sol1-square (chapter "Solution 1: two quarter circles, one square"), 4 lines
L1: dim the right half; a dashed vertical line at x = 6 isolates the left 6×6 square; zoom so the square is ~460 px,
centred left; label sides 6, 6. L2: the left half of the half circle highlights orange: a quarter disk with its corner at
the bottom middle (dot there). L3: the TL quarter disk highlights purple; the two corners "opposite" get dots; label one
radius = 6 on each (TL: along the left side; H: along the bottom). L4: row `\text{circle} = 36\pi`, then
`\dfrac{1}{4}\cdot 36\pi = 9\pi`; put "9π" chips inside each quarter disk.

### sol1-cover, 3 lines
L1: animate: the purple disk alone leaves the bottom-right corner region white; the orange one fills it; then the orange
one alone leaves the top-left corner white; the purple one fills it. "No gaps!" chip. L2: the leaf flashes darker
(both tints) with a "covered twice" badge on the leaf; row `9\pi + 9\pi = \text{square} + \text{leaf}`. L3: row 1 → `18\pi = 36 + \text{leaf}`,
row 2 `\text{leaf} = 18\pi - 36` (green box).

### sol1-total, 3 lines
L1: zoom back out to the full rectangle; the right leaf is drawn as the mirror (flip animation across x = 6); row
`2 \times (18\pi - 36)` (no result yet). L2 ("Thirty-six pi minus seventy-two!"): result `= 36\pi - 72` in success green,
chime at line end. L3: choice D chip gets ✓; small grey note "≈ 41" and "rectangle = 72", a bar showing 41 of 72.

### sol2-tips (chapter "Solution 2: slice minus triangle"), 3 lines
Left leaf only, zoomed (square ~460 px, no tints). L1: dot at the bottom-left corner (0,0) with two 6-long dashed
segments to TL and to H, both labelled 6. L2: dot at top middle (6,6), dashed segments to TL (along the top) and to H
(straight up), labelled 6; both dots labelled "tip". L3: the chord from (0,0) to (6,6) draws in; leaf splits into a
lower piece (below the chord, green) and an upper piece (above the chord, violet tint).

### sol2-pieces, 7 lines
L1: lower piece highlights; its arc glows purple (the TL circle). L2: radii TL→(0,0) (down the left side) and
TL→(6,6) (along the top) draw in, right-angle mark at TL, "90°" label; the 90° slice (quarter disk) shades. L3: rows
`\text{slice} = 9\pi` and `\text{triangle} = \dfrac{36}{2} = 18`; the triangle TL,(0,0),(6,6) flashes red then fades out of
the slice. L4: row `9\pi - 18`, lower piece labelled `9\pi - 18`. L5: upper piece; radii H→(0,0) (along the bottom) and H→(6,6) (straight up), right-
angle mark at H; triangle H,(0,0),(6,6). L6: upper piece labelled `9\pi - 18`; row `2(9\pi - 18) = 18\pi - 36` with a
"matches Solution 1 ✓" chip. L7: "When to use" card: "No neat square? Slice − triangle."

### traps (chapter "Common traps"), 5 lines
Full figure small on the left, a trap card on the right per line (red border).
L1: choice A `9\pi - 18`: only the lower piece of the left leaf lit; others dim. L2: choice C `18\pi - 36`: only the left
leaf lit. L3: choice B `72 - 18\pi`: show "if you cut the half circle out": rectangle minus half disk shaded red (the two
corner regions outside the half circle), row `72 - 18\pi`. L4–L5: choice E `36\pi - 36`: four quarter disks (2 per leaf
square) ghost in, minus ONE 36 square; row `36\pi - 36` (no "4 × 9π" on screen); L5: "should be − 2 × 36"; "≈ 77 > 72"
with a bar overflowing the 72-rectangle bar.

### variant (chapter "Your turn: a variant"), 3 lines
New figure (different from the main one; not to be confused with petals): a square of side 8 (≈ 440 px), quarter disk
radius 8 at the top-left corner and one at the bottom-right corner, leaf shaded green, label "8" on two sides. Question
text card on the right. L1: square + "8". L2: the two quarter arcs draw. L3: leaf fills, "Area = ?".

### try2 (pause, 5 s): variant figure + question, `<Countdown seconds={5}>`.

### variant-answer, 5 lines
L1: `\dfrac{1}{4}\cdot 64\pi = 16\pi`, chips in both quarter disks. L2: "square = 64", leaf "×2" badge. L3:
`16\pi + 16\pi - 64`. L4: `= 32\pi - 64` (green, chime at line end). L5: chord drawn, row `2(16\pi - 32)`
`= 32\pi - 64` ✓.

### recap (chapter "Recap"), 3 lines
L1: card "Piece of a circle cut off by a chord = slice − triangle" with the small slice-minus-triangle picture. L2: card "Two shapes inside a
square cover it, no gaps → overlap = both areas − square". L3: `<SignOff start={at('recap', 2, 0.1)} text="Draw two arcs. Find the leaf!" />`
(sign-off line spoken: "Draw two arcs that cross tonight, and hunt for the leaf. See you next time!").

## Thumb (`Thumb` export, SKILL §7)
Chip "AMC 8 Practice". Hook (96 px): **"Two Leaves, How Big?"** (green "How Big?"). The main figure big on the right
(80 px/unit or larger), leaves bright green, labels 12 and 6 only. No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. "Half Circle + 2 Quarter Circles: Overlap? | AMC 8 Geometry" (58) · thumb "Two Leaves, How Big?"
2. "Two Leaves in a 12×6 Rectangle: Total Area? | AMC 8 Geometry" (60) · thumb "Where Arcs Cross"
3. "12×6 Rectangle, 3 Arcs: Shaded Area? | AMC 8 Geometry" (53) · thumb "Find Both Leaves"
4. "Where 3 Arcs Overlap in a 12×6 Box | AMC 8 Geometry" (51) · thumb "Shaded = ?"
5. "Half Circle Meets 2 Quarter Circles: Overlap? | AMC 8 Geometry" (62, too long)
#1 beats #2: it names the shapes a parent searches for ("half circle quarter circle overlap area") within 60 chars;
#2 spends its words on "leaves", which nobody types.
