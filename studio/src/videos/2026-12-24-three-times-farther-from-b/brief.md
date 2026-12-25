# Build brief: 2026-12-24-three-times-farther-from-b

Question `amc_practice_amc8_arithmetic_template:c1-826` (Level 4). Answer **6** (index 1, choice B; P = 12 and P = -6). Variant (12, 42, 4 times) answer **20** (P = 18 and P = 2).
Parent: 2026-12-01-mirror-decimal-sum (NEAR: only stock lines and layout ideas; all figures are new).

Prompt (verbatim): On a number line, \(A\) is at \(6\) and \(B\) is at \(30\). What is the sum of all numbers \(P\) on the line whose distance to \(B\) is \(3\) times their distance to \(A\)?
Choices A-E: -6, 6, 12, 18, 24

## Global
- Badge "AMC 8-style · Level 4". Prompt card and all five choices visible from question L2 on. App-only; `caption_digits` on, plus the `captions` map.
- Numbers on screen as they are spoken, >= 48 px; one equation per row, never chained. Traps red #ef4343, correct green #21c45d, accent purple #7b61ff.
- Line numbers are 1-based inside each scene. try1 / try2: PauseCard with a 5 s countdown, question still visible, no hint.
- The answer tile turns green only on the reveal line; chime at the end of that line.

## Not before
- No P marker on the line, no ticks and no zero before sol1-between; nothing left of A highlighted before sol1-outside.
- P = 12 first on sol1-between L5, P = -6 first on sol1-outside L3, the sum on sol1-outside L8.
- 6 has three roles: A's position (blue label under the line), one share (purple bracket above the line, "6 units"), and the sum (green). Never let them share a colour.
## Figure before the pause (no ruler)
Line from x = 200 to 1720 px with arrowheads; dots A (x = 700, label 6) and B (x = 1240, label 30) only.
## Scenes
- intro: A and B without numbers; a walker with "?" floats ABOVE the line, not at any spot.
- question: L2 labels 6 and 30; L3 chips "to A: 1x", "to B: 3x"; L4 "sum of ALL P"; L5 choices.
- asked: L1 bar model, 1 box and 3 boxes. L2 the whole line glows, evenly.
- sol1-between: to scale from here: zero at x = 560, 28 px per unit (A = 728, B = 1400, -6 = 392, 12 = 896). L1 three zones, tinted. L2 `30 - 6 = 24`. L3 brackets PA and PB fill the gap. L4 1 + 3 = 4 boxes over the gap. L5 `24 / 4 = 6`, P lands on 12. L6 brackets 6 and 18, `18 = 3 x 6`.
- sol1-outside: L1 P in the left zone; bracket PB = PA + gap. L2 3 boxes = 1 box + gap; `24 / 2 = 12`. L3 `6 - 12 = -6`, P lands. L4 brackets 12 and 36, `36 = 3 x 12`. L5 right zone crossed out. L6 dots A and B crossed: 0 and 24. L7 `12 + (-6)`. L8 `= 6`, tile B green.
- sol2: L1 `P - 6` and `30 - P`. L2 `3P - 18 = 30 - P`. L3 "+ P + 18" on both sides, `4P = 48`, `P = 12`. L4 `6 - P`, `3(6 - P) = 18 - 3P`. L5 `18 - 3P = 30 - P`, then "+ 3P" on both sides, `18 = 30 + 2P`. L6 `2P = -12`, `P = -6`. L7 right zone crossed out, both dots glow.
- traps (cards):
  - A -6 (L1): only the left point. C 12 (L2): only the point between.
  - D 18 (L3): midpoint, distances 12 and 12. E 24 (L4): the gap from A to B, not a sum.
- variant: same bare line, A = 12, B = 42, chip "4x"; no ticks.
- variant-answer: L1 `42 - 12 = 30`, 5 boxes, `30 / 5 = 6`. L2 `12 + 6 = 18`. L3 4 boxes = 1 box + gap, `30 / 3 = 10`. L4 `12 - 10 = 2`. L5 `18 + 2`. L6 `= 20`.
- recap: L1 the zones glow in turn. L2 "between: add shares", "outside: subtract shares". L3 SignOff "Check both sides!".
## Thumb
Hook "Can You Find It?". The bare line with A at 6 and B at 30, chips "1x" and "3x", a "?" above the line. No P on the line, no zones.
