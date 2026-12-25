# Build brief: 2026-12-24-dot-triangle-corner-x

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-081` (Level 4 of 5). Answer **45°, choice C (index 2)**. Variant answer **90°**.
Relation: NEAR. No parent scenes reused (nearest `2026-10-30-dots-five-apart` shares the dot grid only).
`narration.json` and `verify.py` are the contract. Title: How Wide Is Corner x? | AMC 8 Geometry Angles

Prompt (verbatim): The dots are \(1\) unit apart. What is \(x\), the measure of \(\angle ABC\) in degrees?
Choices: A \(30\), B \(40\), C \(45\), D \(50\), E \(60\)

## Global rules
- Line numbers are 1-based within each scene. Stage above y = 860 (captions own the bottom). Numbers at least 48 px. Shown == said.
- Full question card with the A–E chips from the first question line on, through try1. The pause card's countdown = 5.
- Reveal: chime at the END of the reveal line; answer chip green `#21c45d`. Trap cards red `#ef4343`.

## Figure
Dots 5 across, 4 up, 1 unit apart. Maths plane: A (1, 0), B (4, 1), C (0, 3); px = 180 + 150x, py = 740 − 150y.
Triangle outline dark, arc at B labelled `x°`. Label only A, B, C (no coordinates: the voice never says any).
The dots ARE the data, so the figure is exact. No side is labelled with a length before the pause.

## Scenes
- **intro**: figure big from frame 0, arc at B pulses. No number.
- **question** L2 dots then triangle flash; L3 arc at B + `x°`; L4 chips light as read.
- **asked** L1 sides BA and BC glow, arc at B; L2 dots pulse.
- **sol1-steps** L2 step arrows from A: 3 right, 1 up (green `#0cc281`) to B; L3 1 left, 3 up (violet `#7b61ff`) to C; L4 two rows "3 right, 1 up" / "1 left, 3 up", the 3s and 1s joined by crossing lines.
- **sol1-turn** the step staircase (3 right, 1 up) with arrow AB rotates 90° counterclockwise about A and lands on AC. L2 small key: → becomes ↑, ↑ becomes ←. L4 equal ticks on AB and AC. L5 right-angle mark at A, `90°`.
- **sol1-base** L1 `180 − 90 = 90`; L2 equal arcs at B and C, `90 ÷ 2`; L3 `45°` at B, chip C.
- **sol2** rows: L2 `AB² = 3² + 1² = 10`; L3 `AC² = 1² + 3² = 10`; L4 legs 4 left, 2 up on BC, `BC² = 16 + 4 = 20`; L5 `10 + 10 = 20`, right-angle mark at A; L6 45°.
- **traps** L1 30 and 60 cards + a small 30-60-90 triangle; L2 its shorter sides unequal, ours ticked equal; L3 60 card, equilateral sketch, BC longer; L4 40 and 50 cards; L5 `40 + 50 = 90` with B ≠ C crossed out.
- **variant** new grid 6 across, 4 up: Q (3, 0), P (0, 2), R (5, 3) (labels P, Q, R only). L1 steps Q→P 3 left, 2 up; L2 steps Q→R 2 right, 3 up; L3 arc at Q with `?` (a round arc, NOT a square mark).
- **variant-answer** L2 staircase rotates 90° clockwise about Q; L3 lands on QR; L5 square mark + `90°`.
- **recap** L2 card: "numbers swap + exactly one direction flips → equal sides, right angle". L3 SignOff "Happy dot hopping!".

## Traps
A 30 and E 60: a 30-60-90 mix-up (its short sides differ, ours match). E 60: thinking equilateral (BC² = 20, not 10). B 40 and D 50: judged by eye; they pair to 90 but equal sides need equal angles.

## Not on screen before
Right-angle mark, equal ticks, `90°`: sol1-turn. `45` as a result, chip C lit: sol1-base L3. Step arrows: sol1-steps. Variant `90°` or square mark at Q: variant-answer L5.

## Thumb
Hook "No Protractor!" (last word red). Dot grid + triangle + `?` arc at B. No step arrows, no right-angle mark, no number.
