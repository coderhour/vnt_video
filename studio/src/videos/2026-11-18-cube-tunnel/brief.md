# Build brief: 2026-11-18-cube-tunnel

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-778` (difficulty 5). Answer **12, choice B**
(the four corner cubes around the hole in each of the 3 middle slices: 3 × 4 = 12; or 27 − 3 − 12 = 12). Variant (7 × 7 × 7,
same 1 × 1 tunnel) answer **100**. `narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list it). `caption_digits` is on; arithmetic lines have caption overrides in `narration.json`
`captions`. Keep them. Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Hook pattern: **real-world setup** (a toy maker drills a tunnel, then paints). Intro = 1 line, 14 words.

Choices (letters fixed): A 9, B 12, C 18, D 24, E 27.

## The figure (base = the bank's SVG, an isometric 5 × 5 × 5 cube)
The bank draws the hole on the face that appears on the RIGHT in the picture. That face is the **front face** in the narration
(the tunnel runs from it to the back). Keep the bank's view (top + left + right faces visible) and call the hole face "front".

Cube cells (x, d, z): x = 0…4 left → right along the front face, d = 0…4 depth (front → back = tunnel direction), z = 0…4 up.
Tunnel = cells (2, d, 2) for all d. Corner points (u, w, h) with u = x-coordinate 0…5, w = depth 0…5, h = 0…5.
Projection (the bank SVG ×2.6, moved):
`P(u, w, h) = (560 + 58.5·u − 58.5·w,  830 − 33.8·u − 33.8·w − 67.6·h)`
- front bottom corner P(0,0,0) = (560, 830); front face = w = 0, corners (560, 830), (852.5, 661), (852.5, 323), (560, 492).
- left face = u = 0 (corners (560,830), (267.5,661), (267.5,323), (560,492)); top face = h = 5; top far corner P(5,5,5) = (560, 154).
- hole on the front face: P(2,0,2) = (677, 627.2), P(3,0,2) = (735.5, 593.4), P(3,0,3) = (735.5, 525.8), P(2,0,3) = (677, 559.6).
- Cube spans x 267–853, y 154–830. Right panel x ≈ 950–1880 for flat slices and equation rows.
- Face shades as in the bank: top `#f2f2f2`, left `#bfbfbf`, front (hole face) `#d9d9d9`, 1.5 px dark outlines. Inside the hole,
  the bank shows two tunnel walls: the **floor** (h = 2 plane, light) and the **right side wall** (u = 3 plane, dark). Those are
  "the two tunnel walls you can see in the picture" (traps L4). The ceiling and left wall are hidden. Labels "5" on the three
  edges, 48 px.

**Color meanings (whole video, one meaning each):** outside paint = purple `#7b61ff`; tunnel paint = orange `#f59e0b`;
bare (no paint) cube = warm wood `#f2d9a6` with dark outline; the hole = dark `#333333` square; the hidden 3 × 3 × 3 block =
wood color. Error red `#ef4343` only for traps, success green `#21c45d` only for the answer reveals.

**Flat slice (used in sol1, traps, variant-answer):** one slice across the tunnel, drawn face-on as a 5 × 5 grid of squares,
cell 100 px, at x 1150–1650, y 220–720 (right panel). Cell (x, z) with x left → right, z bottom → top; the hole is cell (2, 2),
drawn dark. Ring cubes = cells with x, z ∈ {1, 2, 3} except the hole. Side ring cubes: (2,3) above, (2,1) below, (1,2) left,
(3,2) right. Corner ring cubes: (1,1), (1,3), (3,1), (3,3).

## Scenes

**intro** (chapter "The question"), 1 line: the cube from frame 0, unpainted wood color. A small drill bit / arrow pushes into
the front-face hole spot and the hole opens (dark square) on "drills a tunnel"; on "paints everything" a purple sweep washes over
the three visible faces and an orange glow lights the inside of the hole. No numbers.

**question** — poster ≈ 1 s into L6 (prompt + figure + all five choices visible). Cube back to the bank's grey shades (keep the
hole). Question card in the right panel: the complete card may appear at L2 (full question by ~8 s); highlight each sentence as it is read.
- L1 name line, the cube stays.
- L2 card: "A 5 × 5 × 5 cube is built from unit cubes." The three "5" edge labels pulse.
- L3 card adds: "A 1 × 1 square tunnel goes straight through its middle, from the front face to the back face." A faint dashed
  line runs from the hole center P(2.5, 0, 2.5) = (706.3, 576.5) to the back P(2.5, 5, 2.5) = (413.8, 407.5) (shows the tunnel
  direction; draw it as "inside", behind the faces, e.g. dashed and 50 % opacity).
- L4 card adds: "So 5 unit cubes are missing. The outside and the inside of the tunnel are painted." Tag `5 missing` next to the
  dashed tunnel line.
- L5 card adds: "Then the cubes are pulled apart. How many unit cubes have no paint?"
- L6 Choices row (A) 9 (B) 12 (C) 18 (D) 24 (E) 27, ≥ 48 px.

**asked**
- L1 one small cube shown big in the right panel: one face purple `outside`, (then a second little cube) one face orange
  `tunnel wall`; tag `paint = a face touches paint`.
- L2 goal tag: "Count the cubes with no paint on any face" with a `?` badge.

**try1** pause, `<Countdown seconds={5}>`, figure + question + choices visible.

**sol1** (chapter "Solution 1: slice it like bread")
- L1 the 3D cube splits into 5 slices along the depth (each slice = cells with one d), sliding apart along the tunnel direction
  (offset per slice ≈ (−70, −40) extra gap), like a loaf. Number them 1–5 front to back, small.
- L2 the front slice slides out to the flat 5 × 5 grid in the right panel, hole dark; tag `5 × 5, hole in the middle`.
- L3 in 3D, slices 1 and 5 turn all purple; tag `front & back faces: all painted`.
- L4 flat grid now shows a middle slice (label "slice 2–4"): the 16 outer-ring cells turn purple, tag `on the outside`.
- L5 the 3 × 3 middle outlined; its 8 cells (around the hole) stay wood, counter `8 around the hole` (numbers: 3 × 3, 8).
- L6 the 4 side cells (2,3), (2,1), (1,2), (3,2) turn orange one by one with small arrows from the hole: `above`, `below`,
  `left`, `right` as said.
- L7 the 4 corner cells pulse; zoom inset on one corner cell touching the hole only at a corner point (a single shared edge of
  the 3D cubes, shown as a red dot / short line at the touching point), tag `only an edge: no paint`.
- L8 the 4 corner cells get a ✓ in wood color, tag `4 bare per middle slice`.
- L9 row `3 × 4 = 12`; on the 3D exploded loaf the 4 corner cubes of slices 2, 3, 4 glow. `12` success green + chime at the END
  of the line; choice (B) 12 lights green.

**sol2** (chapter "Solution 2: the hidden block")
- L1 the cube re-assembles, the hole fills in (no tunnel), tag `no tunnel (for now)`.
- L2 the outer shell fades to 25 % ghost (peel animation: faces lift away), revealing the hidden 3 × 3 × 3 block (cells with
  x, d, z ∈ {1, 2, 3}) in wood color; row `3 × 3 × 3 = 27`.
- L3 the tunnel column (2, d, 2) for d = 0…4 highlighted dark: d = 0 and d = 4 sit in the ghost shell, d = 1, 2, 3 inside the
  block. Tags `5 long`, `3 inside`.
- L4 those 3 inner tunnel cubes pop out; row `27 − 3`.
- L5 the 12 wall cubes (x, z) ∈ {(2,3), (2,1), (1,2), (3,2)} for d = 1, 2, 3 turn orange, layer by layer (3 steps of 4);
  row `4 × 3 = 12`.
- L6 row `27 − 3 − 12 = 12`, the final 12 success green + chime at the END of the line.
- L7 the orange cubes fade, leaving the 4 corner columns (x, z) ∈ {(1,1), (1,3), (3,1), (3,3)}, d = 1…3, in wood; tag
  `4 columns × 3`.
- L8 card "Easy to count without the tunnel? Start from the hidden block."

**traps** (chapter "Common traps"). Choice row at the top; each wrong chip gets a red ✗ when its trap starts. Use the flat slice
grid (one middle slice, ring of 8 + hole) on the right and a 3 × 3 × 3 block mini on the left as needed.
- L1 chip E `27`: the hidden block, whole, no tunnel; tag `forgot the tunnel`.
- L2 chip D `24`: the 3 tunnel cubes leave the block, the walls stay wood.
- L3 row `27 − 3 = 24`, then the 4 side cells of the slice flash orange with `painted too!`.
- L4 chip C `18`: the bank figure's hole zoomed: the floor and the right side wall (the two visible walls) outlined orange;
  the ceiling and left wall dashed grey `hidden`.
- L5 flat slice: ring of 8 (`8`), only (2,1) below and (3,2) right turn orange (`2`), the other 6 get wood ✓ (`6`); row
  `3 × 6 = 18`.
- L6 the ceiling cell (2,3) and left cell (1,2) turn orange too, labels `floor`, `ceiling`, `left`, `right` around the hole.
- L7 chip A `9`.
- L8 flat slice: the hole + its 4 side cells outlined as a plus sign, `5`; then the 3D block shows 3 plus signs, row `3 × 5 = 15`.
- L9 row `27 − 15 − 3 = 9` with the `− 3` in red and a tag `tunnel counted twice` (the 15 already holds the tunnel's 3). Keep
  the row true as written; no strike-through needed.
- L10 habit card: "Paint reaches a cube only through a face. Touching at an edge doesn't count." (mini: two cubes meeting at an
  edge with a ✗, two cubes sharing a face with a ✓).

**variant** (chapter "Your turn: a bigger cube"): question card "A 7 × 7 × 7 cube is built from unit cubes. A 1 × 1 square tunnel
goes straight through its middle, from the front face to the back face. The outside and the inside of the tunnel are painted.
How many unit cubes have no paint?" (no choices). Figure: same view, 7 × 7 × 7, `P(u, w, h) = (560 + 41.8·u − 41.8·w,
830 − 24.1·u − 24.1·w − 48.3·h)`, u, w, h = 0…7 (same overall size as the 5-cube), hole on the front face at u 3…4, h 3…4.
Edge labels "7".
- L1 card + 7-cube appear. L2 card's paint sentence + question.

**try2** pause `<Countdown seconds={5}>`, variant card + 7-cube visible. No slices, no numbers beyond the 7s.

**variant-answer** (chapter "Bigger cube: the answer")
- L1 shell peels off the 7-cube, hidden 5 × 5 × 5 block in wood; row `5 × 5 × 5 = 125`.
- L2 tunnel column highlighted, tags `7 long`, `5 inside`; row `125 − 5`.
- L3 the 4 wall cubes per layer orange, 5 layers; row `4 × 5 = 20`.
- L4 row `125 − 5 − 20 = 100`, success green + chime at the END of the line.
- L5 flat 7 × 7 slice (cell 70 px, x 1155–1645, y 225–715, hole at cell (3, 3)): outer ring purple, the 5 × 5 center outlined.
- L6 the plus sign (hole + 4 side cells) marked, row `25 − 5 = 20`, the 20 wood cells get ✓.
- L7 the 7 slices in a row (mini), front and back purple, the middle 5 tagged `5`; row `5 × 20 = 100` ✓.

**recap** (chapter "Recap")
- L1 card: "Start with the hidden block: the cubes the outside paint can't reach." (mini: 3 × 3 × 3 block inside a ghost shell)
- L2 card: "Take away the tunnel, and every cube that shares a face with its walls." (mini: flat slice, plus sign orange, corners
  wood)
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Numbers that must be on screen per line (shown == said)
- question L2: 5 × 5 × 5; L3: 1 × 1; L4: 5; L6: 9, 12, 18, 24, 27.
- sol1 L1: 5 slices; L2: 5 × 5; L4: the outer ring; L5: 3 × 3, 8; L6: 4 side cells; L7: 4 corner cells; L8: 4; L9: 3, 3 × 4 = 12.
- sol2 L2: 3 × 3 × 3 = 27; L3: 5 long, 3 inside; L4: 27 − 3; L5: 4 × 3 = 12; L6: 27 − 3 − 12 = 12; L7: 4 columns × 3.
- traps L1: 27; L2: 24, 3; L3: 27 − 3 = 24; L4: 18, 2 walls; L5: 8, 2, 6, 3 × 6 = 18; L6: 4 walls; L7: 9; L8: 4, 5, 3 × 5 = 15;
  L9: 27 − 15 − 3 = 9.
- variant L1: 7 × 7 × 7, 1 × 1. variant-answer L1: 5 × 5 × 5 = 125; L2: 7 long, 5 inside, 125 − 5; L3: 4 × 5 = 20;
  L4: 125 − 5 − 20 = 100; L5: 5 × 5; L6: 5, 25 − 5 = 20; L7: 7 slices, 5, 5 × 20 = 100.
- The choices row is exempt. Never show 12 (or a tally of bare cubes reaching 12, or the 4 corner columns of the whole block glowing)
  before sol1 L9. Never show 100, 125, 20 or any variant count before variant-answer L1 (after the try2 pause).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How many stay unpainted?"** Figure: the 5 × 5 × 5 cube, big, bank view, outside faces
purple-painted, the tunnel hole glowing orange inside, a small paint brush / drip near the top edge. No slices, no highlighted
corner cubes, no 12 or any choice value, no captions, no choice row.

## meta.json text (step 7)
- **title** (69 chars): `AMC 8 Practice: Painted Cube With a Tunnel — How Many Stay Unpainted?`
- **description**:
  ```
  AMC 8 practice problem on counting unpainted unit cubes in a painted cube with a tunnel, solved by slicing the cube and by starting from the hidden inside block. (Level 5 of 5)
  A 5 × 5 × 5 cube of unit cubes has a 1 × 1 tunnel straight through its middle. The outside and the inside of the tunnel are painted. How many unit cubes have no paint?
  Vantee solves it two ways, shows the trap behind every wrong choice, then gives you a bigger cube to try yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `A 5 × 5 × 5 cube is built from unit cubes. A 1 × 1 square tunnel goes straight through its middle, from the front face to the back face, so 5 unit cubes are missing. The outside and the inside of the tunnel are painted, then the cubes are pulled apart. How many of the unit cubes have no paint?\n(A) 9  (B) 12  (C) 18  (D) 24  (E) 27\n\nComment your answer before you watch the solution!`
