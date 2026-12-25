# Build brief: 2026-12-24-five-bend-zigzag

AMC 8-style, `amc_practice_amc8_geometry_template:c1-040` (Level 4). Relation: NEAR. Answer **50** (index 2). Variant answer **65**.
Title: A Zigzag With 5 Bends: Find y | AMC 8 Parallel Lines. `narration.json` (44 lines) and `verify.py` are the contract.

Prompt (verbatim): Lines \(m\) and \(n\) are parallel. A zigzag path goes from \(A\) on \(m\) to \(B\) on \(n\). The three angles marked \(y^\circ\) are equal. What is the value of \(y\)?
Choices, in order: \(40\), \(45\), \(50\), \(55\), \(60\).

## Global rules
- Line numbers are 1-based inside each scene. Coordinates: 1920x1080 stage px, y down, drawn OFF scale (computed in `verify.py`); scale the figure as a group. Do not use the bank SVG: it is to scale.
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels); the reveal turns the right chip green by value.
- Caption overrides ("A P B" -> "APB", degrees sign) are in `captions`. Shown numbers = the spoken ones, on their line. KaTeX rows >= 56 px, other numbers >= 48 px.
- Pause cards: figure + question still visible, 5 s countdown, no helpers. Traps: one red card per wrong value, figure small at the left.
- Common pieces to reuse: figure/arc/Z-outline helpers of `2026-11-29-zigzag-bend-bisectors` (parent by topic only; new script).

## Not on screen before its line
- 50, 150 and "3y": sol1-add L6-L9 (3y at L6, 150 at L8, 50 at L9). Any left/right arrows or colours: sol1-add L1. Helper lines: sol1-split L1.
- The pieces 25/20/30/15/35 as split bends: sol2. Variant 65: variant-answer L3; 130 at L2.

## Figures
- m at y 200, n at y 735, x 160 to 1000. Drawn: ends 35 and 45, y bends 60, "45" bends 50 (labels are the question's).
- Main: A (300,200), P1 (500,340), P2 (350,410), P3 (500,480), P4 (350,585), P5 (500,625), B (390,735). Bends P1, P3, P5 = y (open left); P2, P4 = 45° (open right).
- 25° at A between m (right) and the path; 35° at B between n (right) and the path.
- Variant: m y 200, n y 715: A (300,200), P1 (630,320), P2 (370,470), P3 (630,565), B (370,715); labels 30°, y°, 60°, y°, 40°.

## Scenes
- intro: the path draws from A to B; the three y arcs pulse.
- question: figure left, prompt card right on L1, chips by L2; labels pulse as said.
- asked: L1 all seven arcs pulse (five bends, two ends); L2 the three y arcs pulse together. No left/right arrows here (that is the method).
- sol1-split: L1 five dashed helper lines; L2 each arc splits; L3 a Z outline on segment AP1, then on P1P2; L4 upper piece of P1 = 25 lights with A; L5 the matching runs down the path, each pair in the same colour, no sizes except 25.
- sol1-add: L1 y arcs get left arrows; L2 the 45s and the end angles get right arrows (no sums); L3 six numbered segments; L4 each pair flashes left (green #0cc281) and right (purple #7b61ff); L5 two columns "opening left" = "opening right"; L6 `y + y + y = 3y`; L7 `25 + 45 + 45 + 35`; L8 `3y = 150`; L9 `y = 50°`, chip green, strong beat.
- sol2: small table "upper | lower" per bend, one row per spoken pair: (25,25), (25,20), (20,30), (30,15), (15,35), then 35 = the angle at B with a check mark.
- variant / variant-answer: L1 the two columns; L2 `y = 130 ÷ 2`; L3 `65°`.
- recap: L2 card "left total = right total"; SignOff at L3, text "Keep zigzagging!".

## Traps
- 45: copies the other bends (3 × 45 = 135, not 150). 60: only the end angles, 25 + 35.
- 40: walk down gives 15, 30, 10, 35, then 5 at B. 55: gives 30, 15, 40, 5, then 50 at B. Show only the last number next to the 35.

## Thumb
Chip "AMC 8 Practice", hook **"y, y, y = ?"**. Figure: the main zigzag, big, with 25°, 35°, the 45s and three red y°. No helper lines, no left/right colouring, no 50.
