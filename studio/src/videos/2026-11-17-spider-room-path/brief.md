# Build brief: 2026-11-17-spider-room-path

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-483` (difficulty 5). Answer **296, choice B**.
Room 10 long × 6 wide × 8 tall. Shortest surface path from floor corner A to opposite ceiling corner B: unfold floor + back
long wall into a 10 × 14 rectangle, d² = 10² + 14² = 296. Other unfoldings: 18 × 6 → 360, 16 × 8 → 320.
`narration.json` (57 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and equation lines have caption overrides in `narration.json` `captions` (², ×, +, =). Keep them.
Line numbers below are 1-based within each scene. Keep the stage above y ≈ 860.
Hook pattern: **which is bigger / guess first** (intro = 1 line, 15 words, about 5 s). The hook's question (long-wall vs
end-wall route) is answered at sol1-more L4 ("So the long wall wins!").

Choices (letters fixed): A 200, B 296, C 320, D 360, E 576.

## The room figure (base = the bank's SVG)
The bank's SVG is an oblique wireframe. Room coordinates in metres: x = length 0..10 (to the right), y = width/depth 0..6
(into the screen, drawn up-right), z = height 0..8 (up). The bank's projection (SVG units, y down):
`svg(x, y, z) = (16·x + 6.9333·y, −4·y − 16·z)`. Scale it up (≈ ×3.4, e.g. `px = 300 + 3.4·sx`, `py = 760 + 3.4·sy`, which puts
the room at x ≈ 300–985, y ≈ 243–760) and keep the bank's line styles: hidden edges dashed (the three edges from the back-bottom-left
corner (0, 6, 0)), the rest solid. Labels ≥ 48 px: `10` under the front bottom edge, `6` beside the right bottom depth edge, `8` left
of the front left vertical edge, dot + `A` at (0, 0, 0) (front bottom left), dot + `B` at (10, 6, 8) (back top right).
Face names (used in captions/tags, ≥ 40 px, only when a line names them): **back wall / long wall** = plane y = 6 (10 × 8);
**end wall** = right wall x = 10 (6 × 8); **front wall** = y = 0 (10 × 8); floor z = 0; ceiling z = 8.

Route points (room coordinates; project with the formula above). Every route is two straight pieces, one per face:
- **Long-wall route** (VIOLET `#7b61ff`): A → P1 = (30/7, 6, 0) ≈ (4.286, 6, 0) on the back-bottom edge (across the floor) → B (up the
  back wall). SVG units: A (0, 0), P1 (110.2, −24.0), B (201.6, −152.0).
- **End-wall route** (AMBER `#f59f0a`): A → P2 = (10, 10/3, 0) ≈ (10, 3.333, 0) on the right-bottom edge → B (up the end wall).
  SVG units: P2 (183.1, −13.3).
- **Walls-only route** (BLUE `#3c83f6`): A → P3 = (10, 0, 5) on the front-right vertical edge (across the front wall) → B (up the end wall).
  SVG units: P3 (160, −80).
- **Mirror twin** of the long-wall route (thin dashed violet): A → (40/7, 0, 8) ≈ (5.714, 0, 8) on the front-top edge (up the front wall)
  → B (across the ceiling). SVG units: (91.4, −128).
- **Edge walk** (red, trap E only): A → (10, 0, 0) → (10, 6, 0) → B, along three edges.
- **Flying line** (red dashed, trap A only): A → B straight through the room.
Colours stay the same whole video. Don't colour any route success-green before sol1-more L10 (no spoiler); then the violet
long-wall route gets a green `#21c45d` glow.

## Unfolded nets (2D, metres, draw with "up" = up on screen; one cell of a faint 1 m grid helps the kid read lengths)
Use about 34 px per metre. Floor always light grey fill `#e9ecef`; the unfolded wall light tint of its route colour.
- **Net 1 (10 × 14)**: floor [0,10] × [0,6]; back wall folded down flat above it [0,10] × [6,14]. A = (0,0), B' = (10,14). Crossing
  P1 = (30/7, 6) on the fold line. Side labels `10` (bottom), `6` and `8` (left, stacked, with a brace `14`). Straight violet diagonal.
- **Net 2 (18 × 6)**: floor [0,10] × [0,6]; end wall unfolded to the right [10,18] × [0,6]. B' = (18,6). Crossing P2 = (10, 10/3).
  Labels `10` and `8` (bottom, brace `18`), `6` (left). Amber diagonal.
- **Net 3 (16 × 8)**: front wall [0,10] × [0,8]; end wall unfolded to the right [10,16] × [0,8]. B' = (16,8). Crossing P3 = (10, 5).
  Labels `10` and `6` (bottom, brace `16`), `8` (left). Blue diagonal.
All three diagonals are true straight lines through the fold-line points above (check: P1 lies on A–B' because 6/14 · 10 = 30/7).
Equation rows on a right panel (x ≈ 1240–1860), KaTeX ≥ 56 px, one idea per row.

## Scene by scene

**intro** (chapter "The question"; 1 line)
- The room figure from frame 0 (large, centre-left). The violet long-wall route and the amber end-wall route draw themselves
  (violet first, then amber), each with a tag: `long wall?` (violet, near the back wall) and `end wall?` (amber, near the right wall).
  Big `?` between them. Never show any length or 296/360. Shows: no numbers (the figure's 10, 6, 8 labels are fine).

**question** (6 lines)
- L1 "Hi, I'm Vantee." Question card slides in on the right (full prompt text) with the figure still on the left; routes fade out.
  The full question must be readable by ~8 s, so the card is up at the start of L1.
- L2 Mark-sweep `10 m`, `6 m`, `8 m` in the card; the figure's `10`, `6`, `8` pulse. Shows: 10, 6, 8.
- L3 the floor, walls and ceiling faces flash light grey in turn. L4 dots A and B pulse.
- L5 Mark-sweep `d` and `d²` in the card.
- L6 choice row (≥ 48 px): `A 200  B 296  C 320  D 360  E 576`. Shows: 200, 296, 320, 360, 576.

**asked** (2 lines)
- L1 tag `walk on surfaces only` + a crossed-out dashed line through the air (grey, not red: it's not trap A's reveal yet). No number.
- L2 goal chip: `shortest walk A → B, then square it: d²`.

**try1** pause card `<Countdown seconds={5}>`, question card + figure still visible.

**sol1** (chapter "Solution 1: unfold the room")
- L1 tag `Unfold it flat`. A quick hint animation: one face of the room hinges open (the back wall), then closes. No numbers.
- L2 the violet long-wall route draws on the 3D room (A → P1 across the floor, P1 → B up the back wall); floor and back wall tint violet-soft.
- L3 the back wall rotates down about the back-bottom edge into the floor plane, morphing the 3D view into **Net 1** (floor + back wall
  as one 10 × 14 rectangle). B moves to B'. If a true 3D hinge is hard, cross-fade the room into Net 1 with the floor in the same place.
- L4 labels `10` (bottom), `6` + `8` on the left side with the brace `6 + 8 = 14`. Shows: 10, 6, 8, 14.
- L5 the violet straight diagonal A → B' draws; tag `straight line = shortest`. The fold-line crossing point P1 gets a small dot.
- L6 right triangle legs highlighted (10 along the bottom, 14 up the side); row `d² = 10² + 14²`. Shows: 10, 14.
- L7 row `= 100 + 196 = 296` (violet chip `long wall: 296`, NOT green, no chime yet). Shows: 100, 196, 296.

**sol1-more** (no chapter)
- L1 back to the 3D room (small, top-left) with the amber end-wall route (A → P2 → B) drawn; violet chip `long wall: 296` stays in a
  results column on the right.
- L2 **Net 2**: floor + end wall unfolded to the right, labels `10` + `8` with brace `10 + 8 = 18`, `6` on the left. Amber diagonal.
  Shows: 10, 8, 18, 6.
- L3 row `18² + 6² = 324 + 36 = 360`; amber chip `end wall: 360` in the results column. Shows: 18, 6, 324, 36, 360.
- L4 the hook payoff: the two chips side by side, `296 < 360`, the violet one bounces; tag `long wall wins!`. Beside Net 2, tag
  `long, skinny strip` with the 18-long side highlighted. Shows: 296, 360 (on the chips).
- L5 3D room again with the blue walls-only route (A → P3 on the front-right vertical edge → B), front wall and end wall tinted blue.
- L6 **Net 3**: front wall + end wall side by side, labels `10` + `6` with brace `10 + 6 = 16`, `8` on the left. Blue diagonal.
  Shows: 10, 6, 16, 8.
- L7 row `16² + 8² = 256 + 64 = 320`; blue chip `walls only: 320`. Shows: 16, 8, 256, 64, 320.
- L8 3D room with the dashed violet mirror twin (front wall → ceiling); tag `mirror twin → 296`. (Optional: ghost the other two twins
  faintly: left end wall → back wall (crossing (0, 6, 3)) is the twin of walls-only; left end wall → ceiling (crossing (0, 8/3, 8))
  is the twin of end wall.) Shows: 296 (the tag).
- L9 tag `3+ faces: never shorter` (small, under the results column). No number.
- L10 results column `296 · 320 · 360`; on "<short pause> two hundred ninety-six" the 296 chip turns success green, answer chip
  `296 · B`, chime at the END of the line, highlight B in a small choice row. The violet route on the room gets the green glow.

**sol2** (chapter "Solution 2: the square trick")
- L1 row `14²` (from Net 1). Shows: 14.
- L2 a 14 × 14 square (about 30 px per unit, 420 px) with the side split `6 + 8` on both the top and left edges. Shows: 6, 8.
- L3 the square splits: 6 × 6 (top-left, violet-soft), 8 × 8 (bottom-right, violet-soft), two 6 × 8 rectangles (amber-soft), each
  labelled `6 × 6`, `8 × 8`, `6 × 8`, `6 × 8`. Shows: 6, 8.
- L4 row `d² = 10² + 6² + 8² + 2 × 6 × 8` (the `2 × 6 × 8` term amber, matching the two rectangles).
- L5 the three squared terms `10² + 6² + 8²` get a box labelled `same in every unfolding`. Shows: 10, 6, 8.
- L6 row `100 + 36 + 64 = 200`. Shows: 100, 36, 64, 200.
- L7 row `d² = 200 + 2 × (the two sides you paired)` with the extra term amber. Tag `the extra`.
- L8 table row 1: `6 & 8 → 2 × 48 = 96`. Shows: 6, 8, 48, 96. (Write `2 × 6 × 8 = 2 × 48 = 96` if it fits.)
- L9 table rows 2–3: `6 & 10 → 2 × 60 = 120`, `8 & 10 → 2 × 80 = 160`. Shows: 6, 10, 60, 120, 8, 80, 160.
- L10 the 96 row highlights (smallest); row `200 + 96 = 296` (green), chime at the end of the line. Shows: 200, 96, 296.
- L11 chip `corner → opposite corner: keep the longest side alone`. No numbers beyond the room's labels.

**traps** (chapter "Common traps")
Trap cards on the right (`A · 200` etc., red strike after each explanation); the 3D room small on the left for the route visuals.
- L1 card `A · 200`; row `10² + 6² + 8² = 200` with `+ extra` crossed out ("no extra"). Shows: 200.
- L2 red dashed straight line A → B through the air in the room; tag `through the air`, spider "can't fly" (a small no-wings icon
  or just the tag). Strike `200`.
- L3 card `C · 320`; the blue walls-only route on the room; row `16² + 8²` (small Net 3 thumbnail is a bonus). Shows: 320, 16, 8. Strike.
- L4 card `D · 360`; the amber end-wall route; row `18² + 6²`. Shows: 360, 18, 6. Strike.
- L5 card `E · 576`; the red edge walk A → (10,0,0) → (10,6,0) → B lights up edge by edge with tags `10`, `6`, `8`; row `10 + 6 + 8 = 24`.
  Shows: 576, 10, 6, 8, 24.
- L6 row `24 × 24 = 576`; tag `real path, long way round`. Strike `576`. Shows: 24, 576.
- L7 habit chip: `Path around a box? Unfold it → Pythagoras`.

**variant** (chapter "Your turn: a tall box")
- L1 a NEW tall box (oblique, same projection style): 3 long (x), 2 wide (depth), 12 tall, labels `3 cm`, `2 cm`, `12 cm` (≥ 48 px).
  Card: "A tall box is 3 cm long, 2 cm wide and 12 cm tall." Shows: 3, 2, 12.
  (Tall-box projection: `svg(x, y, z) = (k·x + 0.433k·y, −0.25k·y − k·z)` with k ≈ 48 px/cm so 12 cm ≈ 576 px tall; keep it above y 860.)
- L2 dot `A` at the bottom front-left corner (0,0,0), dot `B` at the top back-right corner (3,2,12). Card adds "An ant walks on its
  faces from A to the opposite top corner B."
- L3 card adds "How long is its shortest path?" with `not squared!` mark-swept. NO route drawn (don't hint the answer).
**try2** pause card `<Countdown seconds={5}>`, the variant card and box still visible.

**variant-answer** (chapter "Tall box: the answer")
- L1 the `12` label pulses (`longest`), then `3` and `2` join with a bracket `pair`. Shows: 12, 3, 2.
- L2 the route draws: A → (3, 0, 12·3/5) = (3, 0, 7.2) on the front-right vertical edge (up the front wall, 3 × 12) → B (up the right
  side wall, 2 × 12). Front and side wall tint; floor stays untinted, tag `skips the floor`.
- L3 the two walls unfold side by side into a 5 × 12 strip (3 + 2 = 5 wide, 12 tall), straight diagonal; labels `3`, `2`, brace
  `5`, `12`. Shows: 3, 2, 5, 12.
- L4 row `5² + 12² = 25 + 144 = 169`. Shows: 5, 12, 25, 144, 169.
- L5 row `13 × 13 = 169`, then answer chip `d = 13 cm` (green) on "<short pause> thirteen", chime at the end of the line. Shows: 13, 169.

**recap** (chapter "Recap")
- L1 mini room → Net 1 unfold with the straight diagonal; card "Shortest path on a box: unfold it flat, draw a straight line".
- L2 card "Try every unfolding, keep the shortest. Corner → opposite corner: pair the two shortest sides" with the three result
  chips `296 · 320 · 360` small beside it (296 green).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy exploring!" />`.

## Numbers said per line (shown == said)
Every number spoken is in the scene notes ("Shows: …") or in that line's equation row. Extra checks:
- question L2: 10, 6, 8. L6: 200, 296, 320, 360, 576.
- sol1 L4: 10, 6, 8, 14. sol1-more L2: 10, 8, 18, 6. L6: 10, 6, 16, 8.
- sol2 L5: ten, six and eight said as the three squares' sides (10², 6², 8² on screen).
- traps L1: 200. L3: 320, 16, 8. L4: 360, 18, 6. L5: 576, 10, 6, 8, 24.
- variant L1: 3, 2, 12 (cm).
- The variant answer (13 / 169) appears NOWHERE before variant-answer L4.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Long wall or end wall?"** Figure: the room, big, with labels `10`, `6`, `8`, dots A and B, the
violet long-wall route and the amber end-wall route drawn thick, a small spider icon at A (simple drawn dot-and-legs, not clip art),
and a `?`. Never 296 or 360, no choice row, no captions, no unfolded net.

## meta.json text
- title (63 chars): `AMC 8 Practice: Shortest Path on a Box — Long Wall or End Wall?`
- description line 1: `AMC 8 practice problem on the shortest path across the surface of a box, solved by unfolding the faces flat and using the Pythagorean theorem. (Level 5 of 5)`
- lines 2–3: `A spider walks on the floor, walls or ceiling of a 10 by 6 by 8 room, from one corner to the opposite ceiling corner. What is the square of its shortest path?
  Vantee unfolds the room every way, shows a quick square trick, walks through every trap, and gives you a tall-box variant to try.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `A room is 10 m long, 6 m wide and 8 m tall. A spider walks on the floor, walls or ceiling from floor corner A to the opposite ceiling corner B. If d is the length of its shortest path, what is d²? Comment your answer before you watch the solution!`
- created `2026-11-17`, question_id `amc_practice_amc8_geometry_template:c1-483`, posts `[]`.
