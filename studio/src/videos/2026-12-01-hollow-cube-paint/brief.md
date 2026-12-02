# Build brief: 2026-12-01-hollow-cube-paint

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-779` (difficulty 5). Answer **72** (fourth
choice, D, index 3). Variant (4×4×4 cube, keep only the cubes along its 12 edges) answer **120**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No off-scale concern**: this is a counting figure with no lengths, sums or areas drawn as a ruler. Redraw the figure
yourself (don't paste the bank SVG); the bank SVG's three grey tones are only isometric shading, NOT painted/unpainted.

Bank prompt (verbatim on the question card): "A \(3 \times 3 \times 3\) cube of unit cubes has its center cube and the
\(6\) cubes at the centers of its faces removed. This leaves the \(20\) cubes shown. Every face of the solid that can be
touched is painted. Then the cubes are pulled apart. How many faces of the small cubes are painted in all?"
Choices (in this order, lettered A–E): 48, 54, 60, 72, 80.

Hook pattern: **guess-first** ("Shout your number now: …"). No size claim, no method, rules out no choice.
No character name (the assigned name wasn't needed).

## Global rules
- The full question card (prompt + figure) AND the answer-choice row are on screen from question L1 ("Hi, I'm Vantee.",
  ≈ 4 s) at the latest, so both are up by ~8 s. The figure is on screen from frame 0 (intro).
- Never show 72, a ✓ on the D chip, `24 + 48`, or "4 per edge cube" before the lines that say them (sol1). 72 appears
  first on sol1-total L3 (the reveal line, alone). sol1-total L2 shows `24 + 48 =` with NO result.
- Pre-pause scenes (intro, question, asked, try1): no paint colours on the figure, no corner/edge sorting, no face
  counts, no "8" or "12". Neutral grey isometric shading only. asked L1 may pulse the three visible face holes and
  the (implied) empty center; asked L2 may show a small fingertip icon poking into one hole (no faces coloured).
- Never show the variant's answer 120, "96" or "24 edge cubes" before variant-answer. variant/try2 show only the
  variant question and its figure (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No chained equations
  (`8×4=32+48=80` is forbidden: write `8 × 4 = 32` then `32 + 48 = 80`).
- Colours: painted outside faces = primary `#0cc281`; painted hole-facing faces = secondary `#7b61ff`; hidden
  (glued) faces = light grey `#d9d9d9` with a small "×"; traps `#ef4343`; correct `#21c45d`.
- Answer reveals (sol1-total L3, variant-answer L5): soft chime at the END of the line.

## Shared visual: isometric cube frame
Cells (x, y, z) ∈ {0,1,2}³ with at least two coordinates in {0, 2} (8 corners + 12 edges = 20; verify.py `kind ≥ 2`).
Projection (s = 80 px per unit, origin (cx, cy) = figure anchor):
`X = cx + (x − y)·s·0.866`, `Y = cy + (x + y)·s·0.5 − z·s`.
Draw each cube's three visible faces: top (+z, fill #f2f2f2), +x side (#d9d9d9), +y side (#bfbfbf), stroke #333 2 px.
Painter's order: sort cubes by x + y + z ascending (then z ascending). With this order the holes show the inner walls
naturally (you see straight through the top and side holes where the column is empty; that's correct, the
center and opposite face centers are empty too). Variant: same code with n = 4 (32 cubes; kind ≥ 2 in {0..3}³).
Question card layout: figure left (cx ≈ 420, cy ≈ 330 → fits x 200–640, y 170–650), prompt text right, choice row
(chips A–E) under the prompt at y ≈ 760.

**Exploded view** (sol1, sol2): position each cube at p + k·(p − (1,1,1)) with k from 0 to 0.6 (ease over ~1 s), so
the 20 pieces separate without overlapping. Never animate cubes passing through each other.

**Face net**: for close-ups of one cube use a cross net of 6 squares (110 px each): centre + up/down/left/right + one
more to the right. Colour each square per the colour rules, with a tiny label under the net ("outside", "touches a
cube", "faces a hole").

## Scenes

### intro (chapter "The question"), 1 line
Figure big and centered (s = 100), neutral shading, a paint brush icon hovering near it. Text "How many painted?"
(no numbers). Numbers: none.

### question, 5 lines
- L1 "Hi, I'm Vantee.": the figure slides left, question card + choice row appear (see layout). Numbers: 3, 6, 20, the
  choices (on the card).
- L2: highlight "3 × 3 × 3" in the prompt; ghost a full 3×3×3 cube outline behind the figure briefly. Numbers: 3.
- L3: the 7 removed cells blink as dashed ghost cubes on the visible faces (the top, +x and +y face centers), then
  fade; highlight "20". Numbers: 6, 20. (The center cube is "the center cube": no number.)
- L4: highlight "can be touched is painted" and "pulled apart". Numbers: none.
- L5: pulse the choice row chip by chip as each is read. Numbers: 48, 54, 60, 72, 80.

### asked, 3 lines
- L1: pulse the three visible holes (dark outline), and a dashed "empty" marker in the middle. Numbers: none.
- L2: fingertip icon pokes into the top hole. No coloured faces. Numbers: none.
- L3: goal pill "Count painted squares on all 20 little cubes". Numbers: 20.

### try1 (pause, hold 5)
PauseCard over the question card + figure + choices. Countdown 5.

### sol1-sort (chapter "Solution 1: sort the cubes"), 2 lines
- L1: the figure explodes (k → 0.6). Numbers: 20.
- L2: corner cubes get a green outline and slide into a group labelled "corners ×8"; then edge cubes a purple outline,
  group "edge cubes ×12". Show `8 + 12 = 20` small under the groups. Numbers: 8, 12 (20 already on screen).

### sol1-corner, 3 lines
- L1: one corner cube (0,2,2 style, top-front) zooms out to a face net; 3 squares turn green, label "outside". Numbers: 3.
- L2: the other 3 squares turn grey with "×", label "touches an edge cube". Numbers: 3.
- L3: badge "3 painted" on the corner group; row `8 × 3 = 24`. Numbers: 3, 8, 24.

### sol1-edge, 5 lines
- L1: an edge cube (middle of the top-front edge) zooms to a net: 2 squares green ("outside"), 2 grey with "×"
  ("touches a corner cube"). Numbers: 2 (the "two" twice).
- L2: on the exploded figure, the two removed face-center cells next to that edge cube show as dashed purple ghost
  cubes; the last 2 net squares get a "?" then point at those ghosts. Numbers: none ("two" = the 2 net squares).
- L3: fingertip pokes into the hole; those 2 squares turn purple, label "faces a hole". Numbers: none.
- L4: row `2 + 2 = 4` (first 2 green, second 2 purple). Numbers: 2, 4.
- L5: badge "4 painted" on the edge group; row `12 × 4 = 48`. Numbers: 12, 4, 48.

### sol1-total, 3 lines
- L1: the center cell glows as a dashed cube; six arrows from it point to the six empty face-center cells (all dashed).
  Tag "no cube face here". Numbers: 6.
- L2: row `24 + 48 =` (no result yet). Numbers: 24, 48.
- L3: `= 72` lands; D chip gets ✓ and success colour; chime at line end. Numbers: 72.

### sol2 (chapter "Solution 2: outside plus holes"), 6 lines
- L1: figure re-assembles (k → 0); a "skin" outline glows around it. Numbers: none.
- L2: one big face flattened beside it as a 3×3 grid: 9 squares, the center square drawn as a dark hole; the 8 others
  turn green one by one; row `9 − 1 = 8`. Numbers: 9, 8 (the "1" is the hole: show it only as the dark square, or
  include "− 1" since "minus the hole" is said; OK).
- L3: row `6 × 8 = 48` with label "outside squares" (not a choice chip). Numbers: 6, 8, 48.
- L4: tunnel close-up: a square seen head-on, inner square smaller, 4 trapezoid walls in purple, labelled "4 walls".
  Numbers: 4.
- L5: rows `6 × 4 = 24` then `48 + 24 = 72`. Numbers: 6, 4, 24, 48, 72.
- L6: "When to use it" pill: "Shape with tunnels? Count the outside, then the walls inside." No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice letter + value; voiced card full opacity, others dimmed.
- L1 (A 48): mini figure with only the 12 edge cubes coloured, corners faded; row `12 × 4 = 48`. Numbers: 48, 12, 4.
- L2 (A 48 again): flattened face with 8 green squares, hole walls greyed; row `6 × 8 = 48` labelled "outside only".
  Numbers: 48 (6 and 8 may show since this is the same row as sol2 L3: keep it; they were said there. If you want strict
  shown==said, show just "outside only = 48").
- L3 (B 54): full 3×3×3 cube, no holes, row `6 × 9 = 54`, tag "nothing removed?" then strike. Numbers: 54, 6, 9.
- L4 (C 60): edge-cube net with 3 coloured squares + 1 purple square struck, label "3 per edge cube?". Numbers: 60, 3, 4.
- L5: rows `12 × 3 = 36`, `24 + 36 = 60`; then the edge net shows both purple squares, tag "2 holes, not 1".
  Numbers: 24, 36, 60, 2, 1.
- L6 (E 80): corner-cube net with 4 coloured squares, label "4 per corner cube?". Numbers: 80, 4, 3.
- L7: rows `8 × 4 = 32` then `32 + 48 = 80`, strike both rows; tag "too many!". Numbers: 8, 4, 32, 48, 80.

### variant (chapter "Your turn: an edge frame"), 2 lines
- L1: 4×4×4 edge frame (isometric, same projection, s = 70), neutral shading, card text "4 × 4 × 4, keep only the cubes
  on the 12 edges". Numbers: 4, 12.
- L2: paint-brush icon + "How many painted faces?". No numbers, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Edge frame: the answer"), 5 lines
Keep the two 24s visually distinct: the corner 24 is a green row on the LEFT ("from corners"), the edge-cube count 24 is
a purple label on the RIGHT ("edge cubes").
- L1: the 8 corners highlighted green; row (left) `8 × 3 = 24` "from corners". Numbers: 8, 3, 24.
- L2: the 2 middle cubes of each edge highlighted purple, edge by edge; row (right) `12 × 2 = 24` "edge cubes".
  Numbers: 2, 12, 24.
- L3: edge-cube net: 2 grey "×" ("touches a neighbor"), 4 green. Numbers: 2, 4.
- L4: rows `24 × 4 = 96`, then `24 + 96 =` (no result). Numbers: 24, 4, 96.
- L5: `= 120` lands, success colour, chime at line end. Numbers: 120.

### recap (chapter "Recap"), 3 lines
- L1: card "Sort the cubes by where they sit → count painted faces on each kind → multiply". No numbers.
- L2: card "A face that peeks into a hole still counts as touched", small hole icon. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Paint on!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Every Last Square?"**. Figure: the 3×3×3 frame big (s ≈ 120), neutral shading,
a paint brush beside it. Never 72, no choice row, no coloured inner faces (don't hint at the hole walls).

## Title + thumb pairs (picked: 1)
1. `Paint a Hollow 3×3×3: How Many Faces? | AMC 8 Counting` (54) / "Every Last Square?" ← picked: the problem's own 3×3×3
   + "hollow" promises the picture; the thumb adds the twist without repeating words.
2. `Holes in Every Face: How Much Paint? | AMC 8 Counting` / "Count Every Square" (hints at the holes too much).
3. `20 Cubes Painted, Then Pulled Apart | AMC 8 Counting` / "How Many Faces?"
4. `3×3×3 Cube, Center Holes: Painted Faces? | AMC 8 Counting` / "Name Your Number"
5. `Paint a Cube Frame, Then Pull It Apart | AMC 8 Counting` / "How Many Painted?"

## meta.json
Already written at `videos/2026-12-01-hollow-cube-paint/meta.json`; add the chapter lines from tts.py to the
description (after the kid lines, then "Sound effects: Freesound (CC0).").
