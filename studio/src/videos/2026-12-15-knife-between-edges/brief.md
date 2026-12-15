# Build brief: 2026-12-15-knife-between-edges

AMC 10-style explainer (app-first, `mp4: pending`), question `amc_practice_amc10_geometry_template:c5-085` (difficulty 5).
Answer **2√5** (third choice, `correct_index` 2). Variant (edge 8, slice area 15) answer **√34**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (topic only, NOT the same problem): `2026-11-30-cube-diagonal-slice` (cube cut ⟂ space diagonal, hexagon),
`2026-12-15-octahedron-level-slice` (octahedron slice), `2026-12-15-tetrahedron-in-a-box` (tetrahedron in a box).
**Keep visuals different**: no cube around the tetrahedron, no water line, no hexagon. Space them apart when publishing.

Bank prompt (verbatim on the question card): "Regular tetrahedron \(ABCD\) has edge length \(6\). A plane parallel to both
\(\overline{AB}\) and \(\overline{CD}\) cuts the tetrahedron, and the cross-section has area \(8\). What is the length of a
diagonal of the cross-section?"
Choices (in this order): \(4\), \(3\sqrt2\), \(2\sqrt5\), \(2\sqrt6\), \(6\).

Hook pattern: **real-world setup** (one story line: Alistair slicing a wooden tetrahedron with a level knife). No size claim,
no choice ruled out, no method named.

## LETTER COLLISION (hard rule)
Vertices are A, B, C, D, so the narration never says "choice A/B/…". The choice row shows the five values as chips
**without letters** (no A–E labels anywhere). Traps are named by value. Vertex letters are always the tetrahedron's corners:
italic, dark text, 52 px, placed just outside the corner.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L3 at the latest). Intro is ONE line, figure from frame 0.
- Never show 2√5 (outside the choice row), √20, "20", "2 and 4", "2 × 4" or a ✓ on the 2√5 chip before sol1-solve. "x" and "6 − x" first appear in
  sol1-sides; "2" and "4" as side lengths first appear in sol1-solve L2; "20" in sol1-solve L4; **2√5 only on sol1-solve L6**
  (its own line; chime at the END of L6, ✓ + success green `#21c45d` on the 2√5 chip).
- Never show "rectangle", a right-angle mark in the slice, or "x + y = 6" before the pause (try1). The word "parallelogram"
  first appears sol1-shape L4, "rectangle" sol1-right L5.
- Variant: never show 3, 5, 34 or √34 before variant-answer. The variant and try2 cards show only the variant question
  (edge 8, area 15, no choices). √34 appears only on variant-answer L4 (chime at its end).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s (hold the result row; don't swap it out on the next line's first frame).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Fractions only as `\dfrac` (never `\tfrac`). One equation per row, no chained
  equations (write `x(6-x)=8` on one row, `2+4=6` and `2\times4=8` on separate rows; `2^2+4^2=4+16` then `=20` may sit on
  one row since every step is true).
- Trap cards use error red `#ef4343`.

## The 3D figure (pre-pause: OFF-SCALE slice)
Affine projection used in verify.py (θ = 15° about the vertical, 30° tilt, 70 px/unit, centre (960, 520)). Vertices:
A (1065, 300) top-back, B (855, 482) left-front, C (1142, 701) bottom-right, D (778, 596) bottom-left.
Edges: AB, AC, AD, BC, BD, CD solid dark `#333333` 5 px, **AD dashed** (the hidden back edge: D is the farthest corner, B the nearest; front faces ABC and BCD, so PQ and QR lie on back faces: draw them a little lighter).
You may scale the whole figure uniformly about (960, 520) by up to 1.4 (ratios unchanged) or translate it; don't change
proportions. Highlight AB in secondary violet `#7b61ff` and CD in primary green `#0cc281` (the two edges the cut copies;
keep these colors all video). Label "6" ONLY on AB (no other edge length labels before the pause).

**Pre-pause slice** (intro → try1): the cut quadrilateral at CP = 0.7 (near CD; verify.py checks that against ANY edge as a ruler
its diagonal PR never reads nearest 2√5). **Only diagonal PR (P→R) is ever drawn before the pause and on the thumb; never QS**
(QS reads nearest 2√5 against AC/AD): P (1130, 641) on AC, Q (821, 552) on AD, R (790, 579) on BD, S (1099, 668)
on BC. Fill pale orange `#ffb547` at 35 %, outline 4 px. A thin translucent "knife plane" sheet (wide parallelogram around
the slice, same direction PQ and PS) can slide down to it during the intro. Never draw the slice at the middle (square) or
at CP = 2 / 4 before the pause.

**After the pause** use the answer slice CP = 2 (sides PS = 2, PQ = 4):
P (1116, 568), Q (874, 498), R (804, 558), S (1046, 628). Middle square (for traps): P (1103, 501), Q (922, 448),
R (817, 539), S (998, 592). M = midpoint of CD = (960, 649).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tetrahedron (left-centre of stage), AB violet, CD green, "6" on AB. A small knife icon/plane sheet glides in
level with AB and CD and settles at the pre-pause slice, which fills orange. Caption only, no numbers besides 6.

### question, 5 lines
L1 ("Hi, I'm Vantee."): figure slides left (centre x ≈ 520, scale 0.9); the full prompt card appears on the right (x 980–1860)
and the choice row (5 unlettered chips) under it, both by ~8 s. L2: "6" pulses on AB. L3: AB and CD glow, slice outline
pulses; "area 8" chip appears on the slice. L4: "diagonal?" with a dashed orange line P→R on the slice (PR only, never QS). L5: chips pulse in turn.

### asked, 1 line
Three ticks on the card: "edge 6", "cut ∥ AB and ∥ CD", "find the diagonal". Numbers: 6.

### try1 (pause), hold 5
Question card + choice chips + figure stay; `<Countdown seconds={5}>`.

### sol1-shape (chapter "Solution 1: Face by face"), 4 lines
Figure back to centre, slice now moves to the answer slice (CP = 2) at the start of this scene (no lengths shown yet).
L2: dots P, Q, R, S pop on AC, AD, BD, BC (labels P, Q, R, S in orange). L3: first half: faces ACD and BCD tint green
briefly, PQ and RS turn green with small "∥ CD" tags; second half ("in the other two"): faces ABC, ABD tint violet, PS and
QR turn violet with "∥ AB". L4: the slice outline flashes; word "parallelogram".

### sol1-right, 5 lines
L1: AB and CD glow (they never touch; no intersection point drawn). L2: M appears at (960, 649) on CD. L3: draw AM and BM (dashed grey); right-angle marks at M on CD for
both. L4: triangle ABM fills pale violet; CD shown passing straight through it (⟂ mark). L5: right-angle marks pop at the
slice's four corners (green meets violet); word "rectangle" (this is its first appearance).

### sol1-sides, 5 lines
Unfold face ABC as a flat equilateral triangle on the right (side ≈ 420 px, apex C at bottom to match the 3D figure or
any orientation, label A, B, C), with P on CA and S on CB at CP = CS = 1/3 of the side; PS ∥ AB in violet.
L1: P, S, Q named (also on the 3D figure). L2: triangle CPS shades violet, tick marks show it's equilateral. L3: "CP = x",
"PS = x". L4: swap the flat face to ACD (A, C, D labels), P on AC and Q on AD with AP = AQ = 2/3 of the side, PQ ∥ CD in green; triangle APQ shaded green;
"AP = 6 − x", "PQ = 6 − x". L5: back to the rectangle (flat, right side): sides "x" (violet) and "6 − x" (green), row
"x + (6 − x) = 6".

### sol1-solve, 6 lines (hold 1.5)
Flat rectangle on the right, sides labelled. L1: row `x(6-x)=8`. L2: rows `2+4=6`, `2\times4=8`; rectangle side labels
become 2 (violet) and 4 (green); draw it to scale 2:4 (e.g. 180 × 360 px). L3: diagonal drawn, right triangle with legs 2
and 4 shaded. L4: row `2^2+4^2=4+16=20`. L5: row `\sqrt{20}` (no "=" yet). L6: `=2\sqrt5` in success green, ✓ on the 2√5
chip, chime at line end. Hold ≥ 2 s.

### sol2 (chapter "Solution 2: Skip the sides"), 5 lines
Rectangle with sides x, y (no numbers). L1: rows `x+y=6`, `xy=8`. L2: `d^2=x^2+y^2`. L3: `(x+y)^2=x^2+y^2+2xy`. L4:
`x^2+y^2=36-16=20` (36 and 16 fly in from 6² and 2·8). L5: `d=\sqrt{20}` green; small tag "messy sides? use this".

### traps (chapter "Common traps"), 4 lines
Red trap cards, one per line, each with the value chip:
L1: "4": a square of area 8 (side √8 shown) with diagonal 4, labelled "square, area 8". L2: the 3D figure with the MIDDLE
square slice (coords above), "3 × 3", "area 9 ≠ 8", chip "3√2". L3: chip "2√6": the tetrahedron with a dashed segment from
A to the centroid of face BCD at (925, 593), right-angle mark there, labelled "height = 2√6", caption card "that's the height, not the slice". L4: chip "6": "2 + 4 = 6" crossed
out, next to the diagonal "shorter than 2 + 4".

### variant (chapter "Your turn: a variant"), 2 lines
New card: a regular tetrahedron (same drawing, recoloured outline), "edge 8", slice "area 15", "diagonal?". No choices.

### try2 (pause), hold 5
Variant card stays; `<Countdown seconds={5}>`.

### variant-answer, 4 lines (hold 1.2)
L1: rows `3+5=8`, `3\times5=15`; rectangle 3 by 5. L2: `3^2+5^2=9+25=34`. L3: `d=` (lead-in, no number). L4: `\sqrt{34}`
in green, chime at line end.

### recap (chapter "Recap"), 3 lines
L1: the 3D figure with the rectangle slice (after the pause, so "rectangle" is fine): "slice ∥ two opposite edges = rectangle". L2: "its sides add up to the edge".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep carving!" />`.
Sign-off line (exact): "Mold a clay tetrahedron tonight, and hunt for the rectangle hiding inside. Keep carving!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Cut Between Two Edges"**. Figure: the tetrahedron big, AB violet, CD green,
the pre-pause slice (CP = 0.7 coords) in orange, a dashed "?" diagonal P→R only. No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. "Slice a Tetrahedron, Area 8: Diagonal? | AMC 10 Geometry" (56) + "Cut Between Two Edges" ← picked
2. "Edge 6, Slice Area 8: How Long Across? | AMC 10 Geometry" (56) + "Knife Through a Tetrahedron"
3. "Tetrahedron Slice of Area 8: Its Diagonal | AMC 10 Geometry" (59) + "Level Cut?"
4. "One Level Cut Through a Tetrahedron | AMC 10 Geometry" (53) + "Area 8. Now What?"
5. "Cut Parallel to AB and CD: Diagonal? | AMC 10 Geometry" (54) + "What Shape Is the Slice?"
#1 beat #2: "Tetrahedron" + "slice" are the search words a parent types ("tetrahedron cross section AMC"), and it reads
on its own in ~40 chars; #2 hides the shape.
