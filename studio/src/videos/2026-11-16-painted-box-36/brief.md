# Build brief: 2026-11-16-painted-box-36

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-776` (difficulty 5). Answer **66, choice C**.
Hidden block (n−2)(n−2)(n−1) = 36 gives n = 5, box 5 × 5 × 6, hidden block 3 × 3 × 4; one-face cubes = 2 × 9 + 4 × 12 = 66.
`narration.json` (56 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and product/sum lines have caption overrides in `narration.json` `captions` (×, −, =). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **surprise** (intro = 1 line, 14 words, about 5 s).

The bank has **no figure**. Choices (letters fixed): A 54, B 60, C 66, D 72, E 84.

## Visual vocabulary (one meaning each, whole video)
- **Isometric box** (3D, cubes drawn as unit cells): a shared `IsoBox` helper that draws an a × b × c stack of unit cubes in isometric
  projection (top face lightest, left face mid, right face darkest). Paint colour = primary green `#0cc281` tints on the three
  visible faces; unpainted cube = plain light grey `#e9ecef` with `#cfd4da` outlines.
  Keep the long side (the "+1" side) as the HEIGHT (vertical) so the two square n × n faces are top and bottom.
- **Generic box** (intro, question, asked, find L1–L3): NOT 5 × 5 × 6. Draw it as a smooth (no cube grid) isometric box with side
  labels `n`, `n`, `n + 1` (≥ 48 px), the height a bit taller than the width. Never show a cube grid that reveals n = 5 before find L6.
- **Hidden block** = secondary violet `#7b61ff` (light fill `#e7e2ff`, violet outline). Always violet, whole video.
- **One-face cubes / face middles** = primary green `#0cc281` cells. Border cells of a face (edge/corner cubes) = grey with a thin
  amber `#f5a524` tint only when the line talks about edges (traps L6–L9); corners get a darker amber dot.
- **Net** (sol1, traps A/B/D): the box unfolded as a cross: two 5 × 5 squares (ends) and four 5 × 6 rectangles (long faces).
  Cell size 32 px. Lay the four 5 × 6 faces side by side (each 5 cells wide × 6 cells tall = 160 × 192 px), top-left corners at
  x = 520, 680, 840, 1000, y = 300; the two 5 × 5 squares (160 × 160) above and below the second face, top-left (680, 140) and
  (680, 492). Fold lines dashed.
  Total net spans x 520–1160, y 140–652; the right panel x 1240–1860 is for equation rows.
  Each face's 1-cell border is grey; its middle (3 × 3 on squares, 3 × 4 on rectangles) fills green.
- **Correct answer**: success green `#21c45d` chip. **Traps**: error red `#ef4343` strike/outline.
- Equation rows on the right panel (x 1240–1860), KaTeX ≥ 56 px, one idea per row.

## Scenes

**intro** (chapter "The question"; ≤ 8 s; figure on screen from frame 0)
- Frame 0: the generic box (smooth, labels n, n, n + 1), centre-left (x ≈ 520–1000, y ≈ 200–760), painted green faces.
- L1 on "thirty-six cubes have no paint": a ghosted violet block glows faintly INSIDE the box (dashed outline only, no grid),
  with a badge `36 no paint` beside it. On "tells us the box's size": a `?` pops on each of the three side labels. No numbers except 36.

**question** (no chapter)
- The question card goes up at the START of this scene (during L1, the name line), so the full question is on screen by ~8 s:
  "A box that is n × n × (n + 1) is painted on all six faces and then cut into unit cubes. Exactly 36 of the unit cubes have no
  paint. How many of the unit cubes have exactly one painted face?" (≥ 48 px, right/top area x 120–1800, y 80–420).
  The generic box shrinks to the left below (scale ~0.6).
- L2 Mark-sweep `n × n × (n + 1)` and `all six faces`. L3 Mark-sweep `36` / `no paint`. L4 Mark-sweep `exactly one painted face`.
- L5 choice row `(A) 54  (B) 60  (C) 66  (D) 72  (E) 84` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 on the generic box, the two `n` labels pulse together, then `n + 1` pulses with a small tag `one longer`.
- L2 three single-cube icons side by side (each an isometric unit cube, ≥ 140 px), labelled (≥ 48 px): `middle of a face: 1`
  (one green face), `edge: 2` (two green faces), `corner: 3` (three green faces); the `1` icon gets a green ring = "the ones we want".
  The choice row stays visible (small, bottom of stage, y ≈ 780).

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**find** (chapter "Find the box")
- L1 generic box centre; badge `36 no paint`. Show: 36.
- L2 a "peel" animation: the outer layer of the generic box lifts off (each face slides outward ~40 px and fades to 30 %), leaving
  the violet block. Arrows on one side: the length loses one cube at EACH end, tag `−1 at each end = 2 shorter`. Show: 2.
- L3 the violet block's labels write in: `n − 2`, `n − 2`, `n − 1`; and a small side note row `(n + 1) − 2 = n − 1`. Shows: n − 2, n + 1, 2, n − 1.
- L4–L7 a guess-and-check table (right panel), one row per line, never pre-filled:
  | n | block | cubes |
  | 3 | 1 × 1 × 2 | 2 |
  | 4 | 2 × 2 × 3 | 12 (`too few`) |
  | 5 | 3 × 3 × 4 | 36 ✓ (green) |
  | 6 | 4 × 4 × 5 | 80 (`too many`, red) |
  On the left, a small isometric violet block re-draws with real unit cubes for each row (1×1×2, 2×2×3, 3×3×4, 4×4×5), so the kid
  sees it grow. The `36` cell lands on the "<short pause> thirty-six" of L6. L7 a small `↑ only grows` arrow beside the column.
- L8 the generic box turns into the real 5 × 5 × 6 cube-grid box (green outside), the 3 × 3 × 4 violet block visible inside
  (cut-away: draw the front-right quarter of the outer layer transparent or show it as a ghosted wireframe). Labels `5`, `5`, `6`
  on the box and `3`, `3`, `4` on the block. Shows: 5, 5, 6, 3, 3, 4.

**sol1** (chapter "Solution 1: face by face")
- L1 the 5 × 5 × 6 box unfolds into the net (faces fly out to net positions). Shows: 6 (faces).
- L2 the two 5 × 5 square faces flash with tag `5 × 5` (×2); the four long faces with `5 × 6` (×4).
- L3 on ONE long face, the border ring of cells tints grey-amber, tag `on an edge`; then its middle cells fill green, tag `one-face`.
- L4 on a 5 × 5 face: border cells fade, middle 3 × 3 fills green, label `3 × 3 = 9`. Shows: 5, 3, 9.
- L5 on a 5 × 6 face: middle 3 × 4 fills green, label `3 × 4 = 12`. Shows: 5, 6, 3, 4, 12.
- L6 both square faces fill green; right panel row `2 × 9 = 18`.
- L7 all four long faces fill green; row `4 × 12 = 48`.
- L8 row `18 + 48 = 66`; on "<short pause> sixty-six" the success chip `66 · C` and the chime (end of line). Highlight C in the choice row.

**sol2** (chapter "Solution 2: the hidden block's skin")
- L1 back to the isometric view: only the violet 3 × 3 × 4 block, centred (x ≈ 600–1100), labels 3, 3, 4.
- L2 green flat "plates" (unit squares, slightly thickened) snap onto the block's outside one at a time on one face, then a ×n counter
  speeds up across that face (`Slide`/`slideCount` style; never pop all at once). Tag `one-face cube`.
- L3 all visible faces covered with green plates; tag `one plate per square`. (This is true for every face square: each one-face
  cube touches exactly one square of the block, and each square has exactly one. The edge/corner cubes of the big box sit at the
  block's edges diagonally, touching no full square. Don't draw any plate on the block's edges or corners.)
- L4 tag `surface area` (≥ 56 px) under the block.
- L5 the three visible faces label: `3 × 3 = 9` (top), `3 × 4 = 12`, `3 × 4 = 12` (sides). Shows: 3, 3, 4, 9, 12.
- L6 row `9 + 12 + 12 = 33`, then each visible face "flips" a ghost twin to the hidden side, row `2 × 33 = 66` (green). Chime at end of line.
- L7 small chip `pick it when: the hidden block is known`.

**traps** (chapter "Common traps")
Use the net (small, left, scale ~0.75) with the faces re-coloured per trap; trap cards on the right panel with the red strike.
- L1 card `A · 54`: ALL six faces get a 3 × 3 green middle (on the long faces, the 3 × 3 leaves an extra row grey); row `6 × 9 = 54`.
- L2 the long faces' extra row flashes: their middles are really `3 × 4` (label). Strike `54`.
- L3 card `D · 72`: all six faces get a 3 × 4 middle (on the 5 × 5 squares the 3 × 4 pokes into the border: show the overflow row red);
  row `6 × 12 = 72`, strike.
- L4 card `B · 60`: a "swap" arrow between the square-face and long-face labels.
- L5 rows `4 × 9 = 36` (long faces), `2 × 12 = 24` (square ends), `36 + 24 = 60`; strike. Shows: 9, 4, 36, 12, 24, 60.
- L6 card `E · 84`: back to the isometric 5 × 5 × 6 box. Tag `NOT one-face`.
- L7 the 8 edges of length 5 (the 4 around the top square and 4 around the bottom square) light amber, their 3 middle cubes each;
  row `8 × 3 = 24`. Shows: 5, 3, 8, 24.
- L8 the 4 vertical edges (length 6) light amber, 4 middle cubes each; row `4 × 4 = 16`, then `24 + 16 = 40`. Shows: 4, 6, 16, 40.
- L9 row `36 + 40 + 8 = 84` (36 violet, 40 amber, 8 corner dots), strike `84` as "the wrong group". Shows: 36, 40, 8, 84.
- L10 row `5 × 5 × 6 = 150`. L11 row `150 − 84 = 66` in green, check mark. Shows: 150, 84, 66.

**variant** (chapter "Your turn: three different sides")
- L1 a new generic smooth box with labels `n`, `n + 1`, `n + 2` (no grid), card text "A box that is n × (n + 1) × (n + 2) is painted
  on all six faces and cut into unit cubes."
- L2 card continues: "Exactly 24 cubes have no paint. How many have exactly one painted face?" Mark-sweep `24`, `exactly one`.
**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "Three sides: the answer")
- L1 peel animation (as in find L2); block labels `n − 2`, `n − 1`, `n`.
- L2 table rows `3 | 1 × 2 × 3 | 6`, `4 | 2 × 3 × 4 | 24 ✓`.
- L3 row `5 | 3 × 4 × 5 | 60` (red, too many); box resolves to a 4 × 5 × 6 cube grid with the 2 × 3 × 4 violet block inside;
  labels 4, 5, 6. Shows: 3, 4, 5, 60, 4, 5, 6.
- L4 three face tiles (cell 40 px): `4 × 5` with middle `2 × 3 = 6` green; `4 × 6` with middle `2 × 4 = 8`.
- L5 `5 × 6` with middle `3 × 4 = 12`; each tile gets a `×2` badge.
- L6 row `12 + 16 + 24 = 52` (12 = 2 × 6, 16 = 2 × 8, 24 = 2 × 12 written small above each term). Chime at the end of the line.

**recap** (chapter "Recap")
- L1 the peel animation in miniature on the 5 × 5 × 6 box → violet block. Card "Peel one layer off every side → hidden block".
- L2 one net face with border grey, middle green; card "One-face cubes = face middles (trim the border, then add)".
- L3 the violet block with green plates; card "Hidden block? They match its outside squares, one for one".
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Bye for now!" />`.

## Numbers said per line (shown == said)
Every number spoken is listed in the scene notes above ("Shows: …") or is in the equation row of that line. Extra checks:
- question L5: 54, 60, 66, 72, 84 (choice chips).
- asked L2: 1, 2, 3 on the three cube icons ("one side", "two", "three").
- find L1: 36. L4: 3, 1, 1, 2, 2. L5: 4, 2, 2, 3, 12. L6: 5, 3, 3, 4, 36. L7: 6, 4, 4, 5, 80.
- traps L1: 54, 3, 3, six faces (6), 6 × 9.
- variant L2: 24.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"36 cubes. No paint."** (or "Only 36 unpainted?"). Figure: the generic painted box, big,
with a cut-away corner showing the violet hidden block inside and labels `n`, `n`, `n + 1`, and a `?` on the long side. Never 66, never
5 × 5 × 6 or 3 × 3 × 4, no choice row, no captions.

## meta.json text
- title (69 chars): `AMC 8 Practice: Painted Cube Counting — What Do 36 Hidden Cubes Tell?`
- description line 1: `AMC 8 practice problem on a painted box cut into unit cubes, solved by peeling off the outer layer and counting face by face. (Level 5 of 5)`
- lines 2–3: `A box n by n by n plus one is painted and cut into unit cubes, and 36 cubes have no paint. How many have exactly one painted face?
  Vantee finds the box, counts it two ways, walks through every trap, and gives you a variant to try.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `A box that is n × n × (n + 1) is painted on all six faces and cut into unit cubes. Exactly 36 cubes have no paint. How many have exactly one painted face? Comment your answer before you watch the solution!`
- created `2026-11-16`, question_id `amc_practice_amc8_counting_template:c1-776`, posts `[]`.
