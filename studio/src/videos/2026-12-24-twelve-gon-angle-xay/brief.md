# Build brief: 2026-12-24-twelve-gon-angle-xay

Question `amc_practice_amc8_mixed_template:c1-681`. Answer **10** (choice D, index 3). Variant answer **7**.
Nearest video by wording: `2026-12-15-right-angle-diagonals` (NEAR: new script; only stock lines shared).

Prompt (verbatim): "\(A\) is one vertex of a regular 12-sided polygon. \(X\) and \(Y\) are two different vertices, both different from \(A\). How many different values can the measure of angle \(XAY\) have?"
Choices: A 5, B 6, C 9, D 10, E 11

## Global
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. Badge "AMC 8-style · Level 4", never a real-contest label.
- Pause cards: Countdown 5. Question card + choice row visible from question L2 on; choice chips light up as spoken in the last question line.
- Answer reveals get their own beat (chime at line end). Stage above y = 860; numbers at least 48 px.
- Traps: one red (#ef4343) card per wrong choice, headed letter + value; the spoken card is bright, the others dim.
- Variant card shows only the variant question: no choices, no hint, no answer before the reveal line.

## Figure
Regular 12-gon, circumcentre (500, 480), radius 330, A at the bottom (500, 810); corners numbered 1 to 11 clockwise from A only in our notes, not on screen.
Before the pause X and Y wander (they never rest on a labelled angle) and NO degree value is shown. No circle, no diagonals from A before sol1.

## Scenes
- **intro**: polygon, A glows, a flashlight beam from A sweeps with fuzzy edges. **question / asked / try1**: polygon left, card right; X at corner 3 and Y at corner 8 as the example; asked L2: X and Y hop corner to corner, A stays.
- **sol1-circle** L1: the circle through all corners. L2: 12 equal arcs, `360° ÷ 12 = 30°`. L3: angle at A and its opposite arc in the same purple, `angle = arc ÷ 2`. L4: `15° per arc`.
- **sol1-ends** L1: X, Y neighbours (corners 5, 6): 1 arc, 15°. L2: X, Y at corners 1 and 11. L3: arcs A–X and A–Y turn grey. L4: from X = 1, Y hops from corner 2 to 11, the arc strip grows (no total written yet).
- **sol1-answer** L1: `12 − 2`. L2: badge **10**. L3: chip D green. L4: 15°, 30°, 45°, …, 150°.
- **sol2** L2: 10 triangles from A, `10 × 180° = 1800°`. L3: `1800° ÷ 12 = 150°`. L4: 9 diagonals from A drawn one by one. L5: the ten slices, alternating tints, each on one arc. L6: `150° ÷ 10 = 15°`. L7: slices light up 1, 2, …, 10.
- **traps** E (L1–L2): a strip of 11 arcs bumping into A. C: the 9 diagonals lit, slices unlit. A: 30, 60, 90, 120, 150 with "forgot to halve". B (L5–L6): X at corner 1, Y at corner 6 gives 75°; X at corner 3, Y at corner 10 (also 5 steps apart, past A) gives 105°.
- **variant / try2**: regular 9-gon, same radius, A at the bottom, X and Y wandering. **variant-answer** L1: `360° ÷ 9 = 40°`, `40° ÷ 2 = 20°`. L2: the two arcs beside A grey. L3: `9 − 2`. L4: badge **7**, then 20°, 40°, …, 140°.
- **recap** L1: angle and arc in one colour. L2: sign-off "See you at the next one!".

## Must not appear early
The circle, any degree value, 12 − 2, the ten slices or chip D before their lines above.

## Thumb
Hook "What Can A See?"; the 12-gon, A glowing with a fuzzy beam. No fan of diagonals, no degrees.
