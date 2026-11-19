# Builder brief: 2026-11-15-square-midpoints-quad

Question `amc_practice_amc8_mock_test_template:c1-020` (difficulty 5). Answer **C = 20**. Variant answer **80**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 60 lines total.
Hook pattern: real-world setup (a square garden with two paths). The garden story is only the intro; from `question` on it is "the square".

Choices (letters fixed): A 15, B 16, C 20, D 24, E 25.

## The figure (base = the bank's SVG, redrawn with our helpers)
Maths coordinates, **y up**, A = origin, 1 unit = one grid step. Bank SVG mapping: 18 px per unit, A at SVG (40,220),
SVG x = 40 + 18·x, SVG y = 220 − 18·y.
- Square: A (0,0) bottom-left, B (10,0) bottom-right, C (10,10) top-right, D (0,10) top-left. Bottom label "10".
- E (10,5) = midpoint of BC (right side). F (5,10) = midpoint of CD (top side). Equal tick marks on BE/EC and CF/FD.
- Segment AE (bottom-left corner to right-side midpoint), segment BF (bottom-right corner to top midpoint). G (8,4) = crossing.
- Shaded quadrilateral G E C F: G (8,4), E (10,5), C (10,10), F (5,10). Primary green `#0cc281` @ ~30% fill.
- **AE ⟂ BF is really true** (that's Solution 2's key fact), not an accident of the drawing. Don't nudge points. But do NOT show a
  right-angle mark at G before sol2-turn L3.
- Labels A B C D E F G ≥ 48 px, placed outside the shaded piece (G label below-left of G, like the bank SVG's (180,166)).
- Number hygiene: no "20" readable anywhere before sol1-split L7 (the choice chips excepted); no `[BGE] = 5` label before sol2-shapes L6;
  no coordinates of G before sol1-walk L2/L3. Grid appears only at sol1 L0.
- Keep the stage above y ≈ 860 (captions). Figure on the left (~640 px square), rows/cards on the right (x 1000–1880).
- Intro only: garden styling allowed (soft green square = lawn, the two segments drawn as light sandy "paths", the shaded
  piece as a flower bed with a few small flower dots). From `question` L0 the figure turns into the clean maths figure
  (crossfade), same geometry and same position.

## intro — chapter "The question" (2 lines, 19 words). Figure on screen from frame 0.
- L0: the garden square is already there; path AE then path BF self-draw (corner → midpoint) on "two straight paths".
- L1: the corner bed GECF fills in / pulses; a "?" area chip on it. No number.

## question (7 lines). Full prompt card + A–E choice chips go up together at L0 (full question on screen by ~8 s).
- L0: "AMC 8-style" chip + full prompt text (bank wording) + Choices row A–E: 15, 16, 20, 24, 25 (KaTeX ≥ 48 px), all at once.
  L1–L5 only highlight what's already there:
- L1: labels A B C D pulse, "10" on the bottom side. L2: E with tick marks on BE = EC, then F with ticks on CF = FD.
- L3: AE and BF highlighted, G pulses. L4: Mark-sweep on "area of the shaded quadrilateral GECF"; shaded piece glows.
- L5: choice chips pulse in turn. L6 ("Hi, I'm Vantee."): nothing new.

## asked (2 lines)
- L0: corners G, E, C, F pulse in order; E, C, F get a green ✓ ("known"), G gets a purple "?" ("where the paths cross").
- L1: plan card on the right: "1. find G" / "2. find the shaded area".

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, figure + choices visible.

## sol1 — chapter "Solution 1: use a grid" (3 lines)
- L0: faint 1-unit grid inside the square; A tagged (0,0). Small chips E = (10, 5), F = (5, 10) so the across/up numbers are visible.
- L1: AE highlighted; step arrows along it from A: "2 across, 1 up" repeated (five times to E). Row: "on AE: up = ½ × across".
- L2: BF highlighted; from B step arrows "1 left, 2 up" (five times to F). Screen direction: left and UP (y up on screen).
  Row: "BF: 1 left, 2 up".

## sol1-walk (4 lines) — key visual: a dot walking BF stop by stop, checked against AE.
- L0: dot at B (10,0). Row header "stop | half of across | up".
- L1: dot steps to (9,2). Row: `(9, 2)`: ½·9 = 4.5 ≠ 2 → red ✗. At x = 9, AE is at height 4.5, so the dot (height 2) sits
  BELOW AE; a tiny dashed vertical from the dot up to AE shows the gap.
- L2: dot steps to (8,4). Row: `(8, 4)`: ½·8 = 4 = 4 → green ✓. Dot lands on the crossing.
- L3: G label snaps on with chip `G = (8, 4)`; dashed guides from G to the axes (8 along the bottom, 4 up the left).

## sol1-split (8 lines)
- L0: dashed diagonal G→C draws; the shaded piece splits into triangle GEC (green) and triangle GCF (purple).
- L1: GEC: base EC on the right side bracketed "5" (from E (10,5) up to C (10,10)).
- L2: horizontal dashed height from G (8,4) to the line x = 10 (foot (10,4), on side BC but below E, outside segment EC: that's fine,
  the height of GEC on base EC is measured to the LINE through E and C). Label "10 − 8 = 2".
- L3: row `\tfrac12 \cdot 5 \cdot 2 = 5` (use \dfrac). Number "5" inside GEC.
- L4: GCF: base CF along the top bracketed "5" (from F (5,10) to C (10,10)).
- L5: vertical dashed height from G (8,4) up to the top line (foot (8,10), on CF). Label "10 − 4 = 6".
- L6: row `\dfrac12 \cdot 5 \cdot 6 = 15`. "15" inside GCF.
- L7: row `5 + 15 = 20`; Answer chip **C = 20** (strong motion beat), chime at END of line.

## sol2 — chapter "Solution 2: big minus small" (3 lines). Clean figure, no grid, no coordinates.
- L0: card "big triangle − small triangle".
- L1: triangle BCF (B (10,0), C (10,10), F (5,10)) outlined/tinted purple; legs BC "10" and CF "5"; row `\dfrac12 \cdot 10 \cdot 5 = 25`.
- L2: inside BCF, the small triangle BGE (B (10,0), G (8,4), E (10,5)) tinted red-ish; shaded GECF = BCF minus it.
  Row: `GECF = 25 - [BGE]` with [BGE] as a "?" chip.

## sol2-turn (4 lines) — key visual: the quarter turn.
- L0: triangle ABE (A (0,0), B (10,0), E (10,5)) outlined green; legs AB "10", BE "5".
- L1: animate a copy of ABE rotating 90° counter-clockwise about the square's centre (5,5): A→B, B→C, E→F. Rotation map
  (x, y) → (10 − y, x). Show the vertex labels travelling. Never let it leave the square badly; a clean rigid rotation is fine.
- L2: the copy lands exactly on BCF (flash), and the copied AE lands on BF.
- L3: right-angle mark at G (between GE and GB). Tag "90°".

## sol2-shapes (9 lines) — key visual: altitude BG splitting ABE into two similar triangles.
- L0: triangle ABE alone highlighted, segment BG drawn as its "height" onto the long side AE (right-angle mark at G stays).
- L1: two triangles tinted: BGE (small, red-ish) and AGB (big, green).
- L2: angle arcs: the angle at E (shared by BGE and ABE) one colour, the angle at A (shared by AGB and ABE) another; right
  angles at G (both small triangles) and at B (ABE). Tag "same angles → same shape".
- L3: long sides (hypotenuses) labelled: BE "5" on BGE, AB "10" on AGB.
- L4: optional: pull the two small triangles out side by side, turned to match, AGB drawn ×2 the size of BGE. Row "×2 wide, ×2 tall → ×4 area".
- L5: row `[ABE] = \dfrac12 \cdot 10 \cdot 5 = 25`.
- L6: a bar of 5 equal blocks: 1 block = BGE, 4 blocks = AGB; each block "5". Row `25 ÷ 5 = 5`, so `[BGE] = 5`.
  (Do NOT label AGB = 20 on screen; the narration doesn't say it.)
- L7: row `25 - 5 = 20`; Answer chip **C = 20** again (smaller beat), chime at END of line.
- L8: tip pill "G hard to find? Look for the right angle."

## traps — chapter "Common traps" (7 lines). One red trap card per wrong choice on the right, figure on the left.
- L0: card "E: 25". Figure: BCF tinted with BGE still included (no cut). Row `\dfrac12 \cdot 10 \cdot 5 = 25` "forgot − BGE".
- L1: card "A: 15", header "wrong height for BGE".
- L2: wrong (red) dashed vertical from G down to AB, labelled "4"; row `\dfrac12 \cdot 5 \cdot 4 = 10`, `25 - 10 = 15`.
- L3: correct (green) dashed horizontal from G to line BC, labelled "2"; "BE is on the right side → height is sideways".
- L4: card "B: 16": dashed triangle A, (8,0), G drawn with legs 8 (along the bottom) and 4 (up to G); row `\dfrac12 \cdot 8 \cdot 4 = 16`.
- L5: that triangle highlighted red near corner A; shaded GECF glows separately: "not the shaded piece".
- L6: card "D: 24": "near miss, no step gives 24".

## variant — chapter "Your turn: a variant" (2 lines)
- L0: new square, side "20" (same picture, same proportions), E and F midpoints with ticks. Do NOT show G's coordinates.
- L1: AE, BF, G drawn; triangle ABG (A (0,0), B (20,0), G (16,8)) shaded purple, "?" chip. Mini prompt card:
  "Side 20, E and F midpoints. Area of triangle ABG?"

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, variant figure + prompt visible.

## variant-sol (4 lines)
- L0: dot walks BF from B (20,0): (19,2), (18,4), (17,6), (16,8) (step arrows "1 left, 2 up"). Grid optional (2-unit spacing ok).
- L1: row `½ · 16 = 8` ✓, chip `G = (16, 8)`.
- L2: height of ABG: dashed vertical from G down to AB labelled "8", base AB "20". Row `\dfrac12 \cdot 20 \cdot 8 = 80`;
  Answer chip **80**, chime at END.
- L3: check rows: `[ABE] = \dfrac12 \cdot 20 \cdot 10 = 100`, `[BGE] = 100 ÷ 5 = 20`, `100 - 20 = 80` ✓.

## recap — chapter "Recap" (3 lines)
- L0: figure: big triangle BCF outlined; card "big triangle that holds it".
- L1: BGE lifts out (cut away), leaving GECF; card "− the overlap" + `\dfrac12 \times \text{base} \times \text{height}`.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Go sketch your own garden!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"How big is this piece?"** (or "Shaded area?" if space is tight).
- The figure big on the right: square, AE, BF, shaded GECF in green, labels A–G; "10" on the bottom. No 20, no G coordinates,
  no choices, no captions.

## meta.json (write in step 7; created 2026-11-15)
- title (69 chars): `AMC 8 Practice: Shaded Area with Square Midpoints — Find the Crossing`
- description line 1: `AMC 8 practice problem on the shaded area inside a square with two midpoints, solved with coordinates and with similar triangles. (Level 5 of 5)`
  Then: `Two segments cross inside a square. Find where they meet, then find the shaded area two ways: on a grid, and as a big triangle minus a small one.`
  `Then try a variant on your own!`
  (+ blank line + chapter lines from tts.py)
- pinned_comment: `Square ABCD has side 10. E is the midpoint of BC, F is the midpoint of CD, and AE and BF meet at G. What is the area of quadrilateral GECF: 15, 16, 20, 24 or 25? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_mock_test_template:c1-020`
