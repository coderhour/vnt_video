# Build brief: 2026-11-29-tilted-dot-triangle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-399` (difficulty 5). Answer **4** (choice C,
index 2). Variant (5 rows of 5 dots, same rule) answer **7½** (15/2).
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for every "and a half" line (shown as ½).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A grid has \(4\) rows of \(4\) dots, \(1\) unit apart. A triangle has all
three corners on these dots, and none of its sides is horizontal or vertical. What is the largest possible area of the
triangle?"
Choices (in this order): A 3, B 3½, C 4, D 4½, E 5. (Render as `3`, `3\tfrac12`, `4`, `4\tfrac12`, `5`.)
The bank has no SVG: draw the dot grid yourself (it is necessarily to scale: unit spacing, no labelled lengths).

Hook pattern: **real-world setup** (a person + the question: "Rosa's triangle can't have a level or upright side. How big
can it get?"). No size claim, no method named.

## Coordinates and directions
Math coordinates (col, row) with col 0..3 left→right and row 0..3 **bottom→top**. Narration words "top", "right",
"bottom left", "up" are SCREEN directions in this mapping (row 3 = top of screen).
- Big grid (intro/question/asked): dot (c, r) → (690 + 180c, 800 − 180r). Dots r ≈ 12 px, `#333333` at 70%.
- Solution grid (sol1, sol2, traps; left half): (c, r) → (260 + 200c, 820 − 200r), so dots at x 260/460/660/860,
  y 820/620/420/220. The right half (x 1000–1880) holds equation rows / cards.
- Variant grid 5×5 (c, r in 0..4): (c, r) → (300 + 150c, 820 − 150r).
- "Gap" labels: gap 1 = top corner's column (distance from the left wall), gap 2 = right corner's row (distance up from
  the bottom wall). Label them `gap₁`, `gap₂` in secondary `#7b61ff`.

## Global rules
- Never show 4 as an answer, a ✓ on the 4 chip, "9 − 5 = 4", or the triangle (0,0),(1,3),(3,1) and its rotations
  (any area-4 triangle) before sol1-list L6. The 4 chip turns green with ✓ at sol1-list L6.
- Never show 7½, "15", "16 − 1" or a solved 5×5 triangle before variant-answer L2 / L4 (15 first at L2, 7½ at L4).
- No bounding box drawn before sol1-box L1. Pre-pause scenes (intro, question, asked, try1) show no box, no "half",
  no 9, no 4½.
- **Full question card AND the five choice chips appear together at question L1 ("Hi, I'm Vantee."), i.e. by ~5–8 s**,
  not one chip per spoken value (this overrides the reference video, which slid chips in on L4). On L4 just pulse each
  chip as it is read.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\tfrac12` / ½ for halves.
- Answer reveals (sol1-list L6, variant-answer L4): chime at the END of the line, strong motion beat on the number.
- Trap cards use error red `#ef4343`; correct things success `#21c45d`. Cut-off pieces: pale grey fill with a darker
  grey outline; the triangle: primary `#0cc281` fill at 25% with a solid `#0cc281` outline.
- Never animate a corner sliding smoothly between dots (invalid states): step dot to dot.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 4×4 big grid, and an example legal triangle (0,1),(2,2),(1,3) drawn in `#0cc281` (area 1½: nearest choice
is 3, not the answer; no right angle; checked in verify.py). No area label. Beside it, a small ghost triangle
icon with a red level side and a red ✗ (≈ 140 px, upper right, x ≈ 1500, y ≈ 300) for "can't have a level or upright side".
A "How big?" pill fades in on "How big can it get?". No numbers on screen.

### question, 4 lines
Grid shrinks to the left (solution-grid coords, scale ~0.9); the full prompt card on the right **and** the choice row
under it appear on L1. Example triangle stays (faded to 40%).
- L2: highlight "4 rows of 4 dots, 1 unit apart"; the grid's four rows pulse once in turn. Numbers: 4, 1.
- L3: highlight "none of its sides is horizontal or vertical". Numbers: 3 ("three corners") — the triangle's three
  corners pulse.
- L4: highlight "largest possible area"; pulse each chip as read: 3, 3½, 4, 4½, 5.

### asked, 2 lines
- L1: two small icons on the right: a level shelf line "horizontal = level" and an upright wall line "vertical = upright".
  No numbers.
- L2: on the grid, highlight one row band and one column band; the example triangle's 3 corners each get its own row and
  column (light purple bands). Text "no two corners in the same row or column". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-box (chapter "Solution 1: box it in"), 4 lines
Solution grid, example triangle (0,1),(2,2),(1,3) back on it.
- L1: a dashed box with level/upright sides wraps the example triangle (cols 0–2, rows 1–3). No numbers.
- L2: the leftover pieces around it shade grey; row "triangle = box − leftover pieces". No numbers.
- L3: the example fades; the dashed box grows to the whole grid (3 × 3), row `3 × 3 = 9`. Numbers: 3, 9.
- L4: a ghost 2 × 3 box (cols 0–2, rows 0–3) and row `2 × 3 = 6`; then `triangle ≤ ½ × box` and `½ × 6 = 3`, with a
  "3 at most" tag. Then the ghost box fades. Numbers: 2, 3, 6.

### sol1-corner, 5 lines
Big 3 × 3 box on the grid (dashed outline on the outer dots).
- L1: the four walls light up one at a time; three corner markers (empty circles) appear at the right. Numbers: 4, 3
  (as "4 walls", "3 corners").
- L2: arrows from corner markers to walls: 3 markers, 4 walls; one marker lands on a box corner, glowing. Text "one corner
  sits in a box corner". No new numbers.
- L3: a quarter-turn rotate icon; the glowing corner ends at the bottom left dot (0,0). No numbers.
- L4: the top wall (row 3) and right wall (col 3) highlight in purple. No numbers.
- L5: a corner steps to (3,3); the third steps to (1,2) → thin sliver triangle (0,0),(3,3),(1,2) drawn, label `1½`.
  Briefly show (2,1) as the mirror ghost. Then the sliver fades. Numbers: 1½.

### sol1-list, 6 lines
Corner fixed at (0,0). Each case: top corner at (g₁, 3), right corner at (3, g₂); the triangle in green, the three
cut-off right triangles shaded grey with their areas written inside. A small case table on the right builds up.
- L1: candidate dots (1,3), (2,3) on the top wall and (3,1), (3,2) on the right wall pulse. Numbers: 1, 2.
- L2: case top 2 / right 2: triangle (0,0),(2,3),(3,2). Pieces: left 3, bottom 3, top-right ½. Row `9 − 3 − 3 − ½ = 2½`.
  Numbers: 2, 3, ½, 2½.
- L3: case top 1 / right 2: triangle (0,0),(1,3),(3,2). Pieces 1½, 3, 1; row `9 − 1½ − 3 − 1 = 3½`. Then flip it across
  the diagonal (ghost of (0,0),(2,3),(3,1)) with "same: 3½". Numbers: 1, 2, 1½, 3, 3½.
- L4: case top 1 / right 1: triangle (0,0),(1,3),(3,1). Pieces 1½, 1½, 2 (the top-right piece is the 2 × 2 half-square);
  row `1½ + 1½ + 2 = 5`. Numbers: 1, 1½, 2, 5.
- L5: row `9 − 5 = ` (blank after =). Numbers: 9, 5.
- L6: `4` fills in; the triangle fills solid green; the 4 chip turns green with ✓. Chime at line end. Numbers: 4.

### sol2 (chapter "Solution 2: the gap shortcut"), 7 lines
Same grid, a generic case (0,0),(1,3),(3,2) drawn (avoid the area-4 one as the "generic" picture).
- L1: bracket `gap₁` along the top wall from col 0 to the top corner. No numbers.
- L2: bracket `gap₂` along the right wall from row 0 to the right corner. No numbers.
- L3: the "look": double each cut-off piece into its rectangle (left piece → 3 × gap₁ strip, bottom piece → 3 × gap₂
  strip, top-right piece → (3 − gap₁) × (3 − gap₂) block). The three rectangles cover the box once, except the small
  gap₁ × gap₂ patch at the bottom left, covered twice (flash it). Row: `2 × area = 9 − gap₁ × gap₂`. Show only 9 and the
  gap symbols as numbers (verify.py asserts 3g₁ + 3g₂ + (3−g₁)(3−g₂) = 9 + g₁g₂). Numbers: 9 (and 2 in "2 ×", said as
  "twice").
- L4: `gap = 0 → 2 × area = 9 → area = 4½`. Numbers: 0, 9 (already on screen), 4½.
- L5: the top corner steps to (0,3), right above (0,0): the side (0,0)–(0,3) turns red (upright), red ✗. No new numbers.
- L6: corners back at (1,3) and (3,1): `9 − 1 × 1 = 8`, `8 ÷ 2 = 4`, "Same answer!" badge. Numbers: 1, 9, 8, 4.
- L7: "When to use it" pill: "box known → find the best spots fast". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice (headed with its letter and value), on the right; the grid on the left illustrates.
- L1–L2 (D, 4½): triangle (0,0),(3,0),(1,3) drawn; L2: its bottom side (0,0)–(3,0) glows red "level", ✗ "ruled out".
  Numbers L1: 4½. L2: none.
- L3–L4 (D again): case (0,0),(1,3),(3,1) with the top-right piece (1,3),(3,3),(3,1) labelled `1½` in red; row
  `9 − 1½ − 1½ − 1½ = 4½` (a trap story, worded "what you'd get if"). L4: the piece's legs labelled 2 and 2, row
  `½ × 2 × 2 = 2` (green). Numbers L3: 1½, 2. L4: 2, 4, 2.
- L5 (E, 5): row `5 > ½ × 9 = 4½`, "no triangle that big". Numbers: 5, 9.
- L6 (B, 3½): mini triangle (0,0),(1,3),(3,2), tag "top 1, right 2", "close, not the best". Numbers: 3½, 1, 2.
- L7 (A, 3): ghost 2 × 3 box, row `½ × 6 = 3`, then the full 3 × 3 box glows with a "big box does better" tag (no
  new numbers). Numbers: 3, 2, 6.

### variant (chapter "Your turn: a bigger grid"), 2 lines
5 × 5 variant grid, no triangle. L1: highlight "5 rows of 5 dots, 1 unit apart". L2: card "No level or upright sides.
Largest area?". Numbers: 5, 1. No choices, no hints, no box.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger grid: the answer"), 4 lines
- L1: box around the whole 5 × 5 grid, `4 × 4 = 16`; a corner glows at (0,0). Numbers: 4, 16.
- L2: corners at (1,4) and (4,1); `gap₁ = 1, gap₂ = 1`; row `2 × area = 16 − 1 × 1 = 15`. Numbers: 1, 16, 15.
- L3: row `area = 15 ÷ 2 =` (blank). Numbers: 15.
- L4: `7½` fills in, triangle solid green, "7½" badge. Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Box it in, then subtract the corner pieces." No numbers.
- L2: card "Keep the gaps small, but never zero." Number: 0 ("zero").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Go hunting for tilted triangles!" />`
  (line: "Stretch a rubber band over a peg board, and go hunting for big tilted triangles!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"No Level Sides?"** (shares no word with the title). Figure: the 4 × 4 dot grid,
big, with the example triangle (0,1),(2,2),(1,3) in green and a red ✗ on a ghost level side. Never 4, no area-4 triangle,
no choice row, no box.

## Title options (title + thumb hook)
1. **Tilted Triangle on 4×4 Dots: Max Area? | AMC 8 Geometry** + "No Level Sides?" — picked: "triangle", "dots" and
   "max area" are the parent's search words, and the number 4×4 beats an adjective.
2. No Level Sides: Largest Triangle on 16 Dots? (61 chars, over) + "How Big?"
3. Rosa's Tilted Triangle: How Big Can It Get? | AMC 8 Geometry + "16 Dots Only" — runner-up: good hook, but "Rosa" isn't
   searched and "dot grid"/"area" are missing.
4. Max Area of a Tilted Triangle on 16 Dots | AMC 8 Geometry + "No Level Sides?" — reads like a textbook heading.
5. 4×4 Dots, Tilted Triangle: Max Area? + "Stretch It Big?" — the overused "<number> <things>, …" opener.
(Avoid "Biggest Triangle"/"Flat": `2026-10-29-triangle-in-square` is "The Biggest Triangle in a Square Isn't Flat".)

## meta.json
Written at `videos/2026-11-29-tilted-dot-triangle/meta.json`; the builder adds the chapter lines from tts.py to the
description (and "Sound effects: Freesound (CC0)." if SFX are used).
