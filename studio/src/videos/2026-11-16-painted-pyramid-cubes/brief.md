# Builder brief: 2026-11-16-painted-pyramid-cubes

Question `amc_practice_amc8_mixed_template:c1-915` (difficulty 5). Answer **C = 5**. Variant answer **14**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` passes). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 55 lines. Hook pattern: real-world setup.

Choices (letters fixed): A 3, B 4, C 5, D 6, E 9.

## Global rules
- Never show 5 (or a running "no paint" counter reaching 5) before `s1-top` L2. Never show 14 before `variant-answer` L3.
  A counter in s1 may show "4" after `s1-layer1` L5 and "4 + 1" during `s1-top` L2, with "= 5" landing on the word "five".
- Colors: painted faces = purple `#7b61ff` tint (paint); clean (unpainted) cubes = success green `#21c45d`; red `#ef4343` ONLY for
  trap cards. Unpainted-but-not-yet-decided cubes = the bank's greys (top `#f2f2f2`, front `#d9d9d9`, right `#bfbfbf`).
- Stage above y ≈ 860; numbers and figure labels ≥ 48 px. Captions use digits (`caption_digits`).
- Direction words: "back" = far side, "left" = far-left wall, "front"/"right" = the two near sides that face the viewer (see below).

## The figure (bank SVG = base)
Coordinates: column (a, b), a = 0..3 left → right, b = 0..3 back → front; layer z = 0..3, layer z is an n×n square with n = 4 − z
covering a, b ∈ 0..n−1 (lined up at the back left corner). Stack height of column (a, b) = 4 − max(a, b).

Isometric projection of the bank SVG (viewBox 0 0 210 238), lattice point (a, b, h) with h = height:
`P(a,b,h) = (105.05 + 22.55·(a − b),  119 + 13·(a + b) − 26·h)`. Scale by k (k ≈ 3 for a full-stage figure, ≈ 2.3 next to a panel).
- Top face of cube (a,b,z): P(a,b,z+1), P(a+1,b,z+1), P(a+1,b+1,z+1), P(a,b+1,z+1). Fill `#f2f2f2`.
- Front face (+b side, faces down-left): P(a,b+1,z+1), P(a+1,b+1,z+1), P(a+1,b+1,z), P(a,b+1,z). Fill `#d9d9d9`.
- Right face (+a side, faces down-right): P(a+1,b,z+1), P(a+1,b+1,z+1), P(a+1,b+1,z), P(a+1,b,z). Fill `#bfbfbf`.
- Back-left corner (a = b = 0) is at the TOP of the picture; the staircase steps down toward the viewer. The back and left walls are
  hidden in this view. (verify.py checks this orientation against the SVG.) Draw back-to-front (by a + b, then z) so faces overlap correctly.
- The back and left walls ARE painted (outside faces). Show them once with a "ghost" back/left view: either a second small iso
  view rotated 180°, or just paint-color outlines on the hidden edges with labels "back wall" / "left wall". Plan view (below) is easier.

**Plan view** (the main teaching tool for both solutions): each layer as a top-down square grid of cells (cell ≥ 70 px), back at the
TOP, left at the LEFT, so all layers line up at their top-left corner. Label each grid "4 × 4", "3 × 3", "2 × 2", "1 × 1".
The "roof" of a layer = the next layer's footprint drawn as a dashed outline on it (top-left aligned, one cell smaller).

## intro (1 line, ≤ 8 s) — chapter "The question"
- L0: iso pyramid on screen from frame 0 (grey, unpainted). On "paint it", a paint sweep (purple tint) washes over the visible faces.
  Tag "?" floating over the pyramid on "Which ones stay clean?".

## question (4 lines) — full question card up by L0 (~5 s)
- L0: question card (plain wording of the bank prompt) next to the pyramid; chip "30 unit cubes".
- L1: layer labels pop beside the figure: "4 × 4", "3 × 3", "2 × 2", "1 × 1" (bottom to top), each pointing at its layer. Show `16 + 9 + 4 + 1 = 30`.
- L2: Mark-sweep "lined up at the back left corner"; small arrow at the far corner of the figure labelled "back left".
- L3: Mark-sweep "every outside face except the bottom is painted"; Choices row A–E: 3, 4, 5, 6, 9 (on screen by the end of L3).
- Poster fallback: ~1 s into L3 (full prompt + figure + choices).

## asked (3 lines)
- L0 "Hi, I'm Vantee.": no extra visual.
- L1: floor plane under the pyramid shaded light grey with tag "floor: no paint"; every outside face tints purple.
- L2: goal chip: "Find cubes with NO outside face (except the bottom)". A single cube icon with a "?" .

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question + figure + choices visible.

## s1-rule — chapter "Solution 1: layer by layer" (4 lines)
- L0: one big iso cube centered, its 6 faces labelled as they are named later.
- L1: bottom face tagged "floor / cube below: safe" (green check).
- L2: five neighbor cubes slide in, one per word: left, right, front, back, top (ghost outlines around the center cube, each labelled).
- L3: one neighbor (e.g. the right one) fades out; that face flashes purple "painted".

## s1-layer1 (6 lines) — plan view of the 4 × 4 layer, big; small iso pyramid in a corner with layer 1 highlighted
- L0: 4 × 4 grid appears; label "bottom layer 4 × 4".
- L1: the 12 outer-ring cells turn purple, each with a small outward tick on its outside edge. (Don't say or show "12".)
- L2: the middle 2 × 2 (cells a, b ∈ 1..2) highlighted; badge "4 cubes".
- L3: dashed 3 × 3 roof outline drops onto the top-left of the grid (a, b ∈ 0..2); label "3 × 3 layer above".
- L4: the uncovered strip (front row b = 3 and right column a = 3) dims with labels "front row" / "right column"; the middle
  2 × 2 is fully inside the dashed roof → turns green with checks.
- L5: running counter at top right: "no paint: 4".

## s1-layer2 (3 lines) — plan view of the 3 × 3 layer
- L0: 3 × 3 grid; outer 8 cells purple; center cell (1,1) highlighted.
- L1: dashed 2 × 2 roof (a, b ∈ 0..1) drops on the top-left; a "?" over the center cell.
- L2: the roof covers the center cell (cell (1,1) is the roof's bottom-right cell) → center turns green; counter "no paint: 4 + 1".
  In the corner iso view, mark that cube's position (layer 2, centre) with a green dot.

## s1-top (3 lines)
- L0: 2 × 2 grid: all 4 cells purple, each with an outside tick ("no middle").
- L1: 1 × 1 grid: its cell purple with a "top painted" tag (sun-up arrow).
- L2: counter `4 + 1 = 5`, the "5" lands on "five"; Answer badge "C  5" + chime at the END of the line. Iso pyramid: the 5 clean cubes
  shown as green ghost cubes inside (4 in the bottom layer at a, b ∈ 1..2, 1 in layer 2 at (1,1)).

## s2-tops — chapter "Solution 2: count the painted cubes" (4 lines)
- L0: equation row at right: `30 − painted = ?`.
- L1: plan view of the 4 × 4 floor, each cell showing its stack height (4 − max(a, b)):
  row b=0: 4 3 2 1 / b=1: 3 3 2 1 / b=2: 2 2 2 1 / b=3: 1 1 1 1. Title "looking down from above".
- L2: every cell flashes purple ("top of each stack"); badge "16 painted tops" (16 = the 16 floor spots).
- L3: row `30 − 16 = 14` "cubes with a cube on top".

## s2-walls (9 lines) — plan views of layers 1–3 side by side (4 × 4, 3 × 3, 2 × 2), each with its dashed roof
- L0: arrows on each layer's front row and right column: "sticks out one step".
- L1: on one covered cell, small green arrows to its front and right neighbors (both exist); the back and left grid edges
  turn thick purple, labelled "back wall" (top edge) and "left wall" (left edge).
- L2: bottom layer: the 9 roofed cells (a, b ≤ 2) outlined; badge "9 covered".
- L3: of those 9, the back row (b = 0, 3 cells) and left column (a = 0, 3 cells) turn purple; the shared corner cell (0,0) pulses;
  row `3 + 3 − 1 = 5`.
- L4: layer two: 4 roofed cells (a, b ≤ 1) outlined, "4 covered"; back row 2, left column 2, shared corner: row `2 + 2 − 1 = 3`.
- L5: layer three: 1 roofed cell (0,0) outlined, in the corner → purple; "1".
- L6: row `5 + 3 + 1 = 9` "more painted".
- L7: rows `16 + 9 = 25` painted and `30 − 25 = 5`; the "5" lands on "five" (chime at line end). The leftover green cells (4 in the
  bottom layer, 1 in layer two) match Solution 1.
- L8: small "when to pick it" card: "painted cubes easier to spot / double-check".

## traps — chapter "Common traps" (7 lines). One red-bordered card per wrong choice with ✗; show the sum on each card.
- L0: card "B  4": bottom layer's green 2 × 2 only, layer two's green center blinks "missed!".
- L1–L2: card "A  3": a single row of 4 cells with 2 middle cells marked, and a row of 3 with 1 middle cell: `2 + 1 = 3`.
  On L2: the 4 × 4 grid's middle 2 × 2 lights up: "2 × 2 = 4, not 2".
- L3–L4: card "D  6": `4 + 1 + 1 = 6`; small iso pyramid with the cube under the top cube (layer 3, column (0,0)) highlighted.
  On L4: show its back and left faces painted purple (ghost view: back wall / left wall labels).
- L5: card "E  9": bottom layer's 9 roofed cells (a, b ≤ 2) outlined; then 5 of them (back row + left column) turn purple: `9 − 5 = 4` is
  NOT needed on screen; just "5 touch a wall".
- L6: habit card: "Check all 5 sides, not just the top."

## variant — chapter "Your turn: five layers" (2 lines)
- L0: iso pyramid of 5 layers (n = 5 − z, same corner); labels "5 × 5, 4 × 4, 3 × 3, 2 × 2, 1 × 1". Projection: same P with origin shifted so
  it fits (height 5 cubes).
- L1: row `25 + 16 + 9 + 4 + 1 = 55`; question "How many have no paint?".

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the 5-layer figure + "55 cubes. How many have no paint?".

## variant-answer — chapter "Five layers: the answer" (4 lines)
- L0: 5 × 5 plan grid; outer 16-cell ring purple (don't say/show 16 here); middle 3 × 3 (a, b ∈ 1..3) green: "9".
- L1: dashed 4 × 4 roof (a, b ∈ 0..3) on top-left; front row b = 4 and right column a = 4 dim; the middle 3 × 3 is inside the roof.
- L2: 4 × 4 grid → middle 2 × 2 (a, b ∈ 1..2) green "4"; 3 × 3 grid → center (1,1) green "1"; each with its dashed roof
  (3 × 3 roof, 2 × 2 roof) covering them.
- L3: row `9 + 4 + 1 = 14`; "14" lands on "fourteen", chime at line end.

## recap — chapter "Recap" (3 lines)
- L0: rule card: one cube with 5 neighbor ghosts labelled left, right, front, back, top: "clean only if all 5 are covered".
- L1: mini steps: "1. peel off each layer's outer ring" → "2. check the roof covers what's left".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px): **"Which cubes stay clean?"**; the iso pyramid big, with its visible faces painted purple and a
large "?" — no green cubes inside, no numbers except optionally "30 cubes". Never the answer, no choices.

## meta.json text
- title (70 chars): `AMC 8 Practice: Painted Cubes in a Stepped Pyramid — Which Stay Clean?`
- description line 1: `AMC 8 practice problem on painted cubes in a stepped pyramid, solved layer by layer and by counting the painted cubes. (Level 5 of 5)`
- description lines 2–4:
  `Thirty cubes are stacked in four layers and every outside face except the bottom is painted.`
  `Vantee checks every side of every cube, then counts the other way around to double-check, explains each wrong choice,`
  `and gives you a five-layer version to try on your own.`
  (then the chapter lines from tts.py)
- pinned_comment: `A 4×4, 3×3, 2×2 and 1×1 layer of cubes are stacked at the back left corner, and every outside face except the bottom is painted. How many of the 30 cubes have no paint? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_mixed_template:c1-915"`, `"created": "2026-11-16"`.
