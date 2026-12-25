# Build brief: 2026-12-24-three-fourth-corners

Answer **64** (index 3, fourth choice). Variant ((1, 2), (3, 7), (7, 2)) answer **60**.
NEAR, nothing to reuse (the hints are a dot-grid maximum and an incircle). A sibling question in the batch asks for the sum of the x-coordinates of three fourth corners.

Question `amc_practice_amc8_geometry_template:c1-867` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "The points \((1, 1)\), \((4, 5)\) and \((9, 1)\) are three corners of a parallelogram. The fourth corner could be at three different points. These three points are the corners of a triangle. What is its area?"
Choices in order: \(16\), \(32\), \(48\), \(64\), \(128\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at(scene, 2, 0.1)} …>`.

## Not on screen before
- Any fourth corner, any finished parallelogram, the big triangle, a coordinate grid: sol1-points. 16, 8: sol1-area. 64 as a result: sol1-area L5.
- "four equal triangles", ×4: sol2. Variant's new corners and 15: variant-answer; 60: variant-answer L4.

## Shared figure
Before the pause: a SKETCH, no axes, no grid, tag "not to scale": A (300, 640), B (560, 260), C (860, 640) as dots with coordinate labels (off-scale, asserted).
After the pause: a coordinate grid, x from −5 to 13, y from −4 to 6, unit 62 px. A (1, 1), B (4, 5), C (9, 1).
New corners: (12, 5) across from A, (6, −3) across from B, (−4, 5) across from C. Small triangle teal, the three copies in three light tints.

## Scenes
- intro: three dots and a fourth "?" dot floating around, never resting where a real corner would be.
- question: L2 the coordinates appear one by one; L3 three "?" dots in a side tray (not placed); L4 a generic triangle icon, "area = ?"; L5 chips.
- asked: L1 labels A, B, C; L2 each letter pulses with "across from ?".
- sol1-points: L1 generic parallelogram, equal arrows on opposite sides. L2 the grid appears; arrows A→B (3 right, 4 up) and A→C (8 right). L3 arrow from B to (12, 5), parallelogram fills. L4 arrow from B to (−4, 5). L5 arrow from C, 3 left 4 down, to (6, −3). Each parallelogram fades to an outline before the next.
- sol1-area: L1 the big triangle; top side lights at height 5. L2 −4 to 12, 16. L3 −3 to 5, 8. L4 ½ × 16 × 8. L5 **64**, chip ✓.
- sol2: L1 only the small triangle ABC. L2 8, 4, area 16. L3 a parallelogram with its diagonal; the copy turns by a half turn about the middle of side BC (turn, don't flip). L4 the other two copies the same way. L5 at B, both outside edges and AC light, parallel marks. L6 the three straight sides draw: big triangle. L7 16 in each piece, 4 × 16 = 64. L8 "when to pick" card.
- traps: L1 **16** the top side lit, a ruler not an area. L2 **32** ½ × 16 × 4, half height marked. L3 **48** the three copies lit, the middle empty. L4 **128** the 16 × 8 rectangle around the triangle.
- variant: sketch dots with coordinates (1, 2), (3, 7), (7, 2), no grid.
- variant-answer: grid x −4 to 10, y −4 to 8. L1 6 and 5; L2 ½ × 6 × 5 = 15; L3 the three copies, ×4; L4 **60**; L5 corners (−3, 7), (9, 7), (5, −3).
- recap: L1 four-piece triangle; L2 middle, then the copies; L3 sign-off "See you next time!".

## Traps in one line
16 = the base, a length; 32 = half the height; 48 = the three outside copies only; 128 = no one half.

## Thumb
Hook "Where's the Last One?" (red "Last One?"). Figure: three labelled dots of the sketch and three small "?" marks in a tray. No big triangle, no placed fourth corner.
