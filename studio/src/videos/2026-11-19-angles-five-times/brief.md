# Builder brief: 2026-11-19-angles-five-times

Question `amc_practice_amc8_geometry_template:c1-090`. Answer **C = 9**. Variant (largest = 3 × smallest) answer **10**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
`narration.json` has `"caption_digits": true` (captions show 180, 25…; voice reads words). Line numbers are 0-indexed per scene.

Choices (letters fixed): A 7, B 8, C 9, D 10, E 17.

## Global rules
- Never show 9 (or a counter passing 7, 8, 9) before `sol1-count` L1. Never show 10 as a variant count before `variant-answer` L5.
  In `sol1-count` L0 show `25 − 17 + 1 = ?` (the "?" becomes 9 only on L1, after the pause tag).
- No bank figure. The base figure is a **schematic triangle** with three angle arcs labelled `x` (smallest, purple `#7b61ff`),
  `180 − 6x` (middle, neutral `#333`), `5x` (biggest, green `#0cc281`). Before the pause (intro → try1) draw it **off-scale and number-free**:
  e.g. vertices (300,700), (1100,700), (620,260) in a 1400×800 stage box. No degree values on it before the pause, so nothing can be measured.
  Angle labels ≥ 48 px. Angle-sum strip `x + (180 − 6x) + 5x = 180` uses the same three colors.
- After the pause, the try-value triangles may be drawn to true angles (it helps): use a small helper that builds a triangle from
  its three angles (law of sines, base on the bottom) and label each angle with its degree value in its color.
- Number line for x (used in sol1-edges, sol1-count, sol2, traps): integer ticks 14…28, tick labels ≥ 48 px. Working x = green dot,
  failing x = red `#ef4343` dot with ✗. Range 17…25 becomes a green bar in sol1-count L0.
- Trap cards: red border + ✗. Stage above y ≈ 860. Equation rows on a right panel, one idea per row, ending before x ≈ 1880.

## Shown == said, per line
### intro (1 line, figure from frame 0)
- L0: the schematic triangle (no numbers), labels `x` and `5x` only; text chips "biggest = 5 × smallest" and "every angle < 90°?" with a "?" that
  pops on "It can happen!". Do NOT show 17/78/85 here (17 is choice E).
### question (4 lines). Full prompt + choices on screen by the end of L1 (~8 s). Poster fallback: ~1 s into L2.
- L0: question card with the bank prompt text; Mark-sweep "three different angles" and "whole number of degrees".
- L1: Mark-sweep "largest angle is 5 times its smallest" and "How many such triangles (sets of angles)".
- L2: Choices row A 7, B 8, C 9, D 10, E 17 (highlight each as it's read).
- L3: name line; nothing new.
### asked (2 lines)
- L0: three rule chips: "whole numbers", "all different", "biggest = 5 × smallest".
- L1: fourth chip "angles add to 180°" (+ the triangle's three arcs flash).
### try1 (pause, hold 5): PauseCard `seconds={5}` with prompt + choices visible.
### sol1-setup (2 lines)
- L0: label smallest `x`, biggest `5x` on the schematic triangle.
- L1: row `x + \text{middle} + 5x = 180` → row `\text{middle} = 180 - 6x`; middle arc label becomes `180 − 6x`.
### sol1-try (5 lines)
- L0: chip `x = 20`; row `5 \cdot 20 = 100`.
- L1: row `180 - 6 \cdot 20 = 60`.
- L2: triangle with angles 20°, 60°, 100°; check row `20 < 60 < 100`, `20 + 60 + 100 = 180` ✓ (green).
- L3: chip `x = 10`; rows `5 \cdot 10 = 50`, `180 - 6 \cdot 10 = 120`.
- L4: triangle 10°, 120°, 50°; red mark: `120 > 50` — "5x is not the biggest" ✗. Red dot at 10 is off the 14…28 line, so just show the ✗ card.
### sol1-edges (7 lines) — number line appears on L0.
- L0: two small arrows: "x + 1 → middle − 6, biggest + 5" (rows `180-6x` ↓6, `5x` ↑5).
- L1: row `180 - 6 \cdot 25` (result hidden).
- L2: `= 30`, `30 > 25` ✓; green dot at 25.
- L3: row `180 - 6 \cdot 26 = 24`, `24 < 26` ✗; red dot at 26.
- L4: row `6 \cdot 17 = 102`.
- L5: rows `180 - 102 = 78`, `5 \cdot 17 = 85`, `17 < 78 < 85` ✓; green dot at 17.
- L6: rows `180 - 6 \cdot 16 = 84`, `5 \cdot 16 = 80`, `84 > 80` ✗; red dot at 16.
### sol1-count (3 lines)
- L0: green bar 17…25 on the number line; row `25 - 17 + 1 = \ ?`.
- L1: "?" → **9** with the answer reveal beat (Answer chip "C · 9"), chime at END of line.
- L2: triangle 17°, 78°, 85° (drawn to true angles), with each label and a "all < 90°" green check. Hook payoff.
### sol2 (8 lines)
- L0: sandwich row `x < \text{middle} < 5x` (middle term in a highlighted box between two "bread" terms).
- L1: two rows: `x + x + 5x = 7x` and `x + 5x + 5x = 11x`.
- L2: row `7x < 180 < 11x`.
- L3: rows `7 \cdot 25 = 175` ✓ (< 180), `7 \cdot 26 = 182` ✗ (> 180); chip `x \le 25`.
- L4: rows `11 \cdot 16 = 176` ✗ (< 180), `11 \cdot 17 = 187` ✓.
- L5: chip `x \ge 17`; the number-line bar 17…25 again, "9" chip (already revealed, OK).
- L6: rows `\text{middle} = x \iff 7x = 180`, `\text{middle} = 5x \iff 11x = 180`, both with "no whole x" (180 ÷ 7 and 180 ÷ 11 not whole).
- L7: small "when to use": "trying values slow → sandwich".
### traps (6 lines) — one card per choice, red border + ✗.
- L0: E 17: number line with 17 circled, label "smallest x, not the count".
- L1: B 8: row `25 - 17 = 8` (true arithmetic; do NOT strike it) with a red tag "forgot + 1" pointing to where `+ 1` belongs; the count row `25 - 17 + 1 = 9` under it in green.
- L2: A 7: dots 18…24 only (ends 17 and 25 hollow) → "7".
- L3: D 10: dots 16…25 → "10".
- L4: the 16 dot turns red: `180 - 96 = 84 > 80 = 5 \cdot 16` ✗.
- L5: habit chip "test the edge values themselves".
### variant (1 line): card "Your turn": "Three different whole-number angles. Largest = 3 × smallest. How many triangles?" Schematic triangle
  with `x`, `180 − 4x`, `3x`, drawn off-scale and number-free (same rule as before the first pause).
### try2 (pause, hold 5): PauseCard `seconds={5}` with the variant card visible.
### variant-answer (6 lines)
- L0: rows `x < \text{middle} < 3x`, `x + x + 3x = 5x`, `x + 3x + 3x = 7x`, `5x < 180 < 7x`.
- L1: rows `7 \cdot 25 = 175` ✗, `7 \cdot 26 = 182` ✓; chip `x \ge 26`.
- L2: row `5 \cdot 36 = 180` (not < 180); triangle chip `36°, 36°, 108°`.
- L3: the two 36° labels flash red "must be different" ✗; chip `x \le 35`.
- L4: row `35 - 26 + 1 = \ ?`.
- L5: "?" → **10** reveal, chime at END.
### recap (3 lines)
- L0: three steps: "name the smallest: x" → "write the others with x" → "keep them in order".
- L1: "two edges → test each → count both ends".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep those angles in order!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px): **"5× the Smallest, Still Acute?"**; figure: the schematic triangle, big, arcs labelled `x` and `5x`
only. No degree values, no 9, no choices.

## meta.json (videos/2026-11-19-angles-five-times/meta.json)
- title: `Five Times the Smallest, Yet Acute? | AMC 8 Geometry`
- description:
```
A triangle's largest angle is 5 times its smallest, and all three angles are different whole numbers. How many triangles are possible?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on the angles of a triangle, solved by naming the smallest angle and turning the order of the angles into limits (Level 5 of 5).
Try values, then use the sandwich trick to find the edges fast.
Every wrong choice explained, plus a variant to try yourself.

<chapter lines from tts.py>
```
- pinned_comment: `A triangle has three different whole-number angles, and its largest angle is 5 times its smallest. How many such triangles (sets of angles) are possible? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_geometry_template:c1-090`, posts `[]`.
