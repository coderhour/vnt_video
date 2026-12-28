# Builder brief: 2026-12-28-pa-twice-pb-12-apart

Question id: `amc_practice_amc10_mock_test_template:c4-118` (AMC 10, level 4). Badge "AMC 10-style · Level 4". App only.
Prompt: Points \(A\) and \(B\) are \(12\) units apart. Point \(P\) is not on line \(AB\), and \(PA=2\cdot PB\). What is the largest possible area of triangle \(PAB\)?
Choices A 24, B 36, C 48, D 96, E 192. Answer **C, 48**. Variant (AB = 24, PA = 3 · PB) → **108**.
`narration.json` and `verify.py` are the contract; `verify.py` asserts every number. Line numbers are 0-based within a scene. Maths ≥ 48 px, stage above y ≈ 860, both pauses `Countdown seconds={5}`.

## Parent: `2026-12-25-boat-two-lighthouses` (same problem and numbers, copy its Composition.tsx). What differs
- Choices: no 72. **D is 96 and E is 192** (parent: D 72, E 96). Every chip, the pause card and the trap cards change.
- question L1: "Point P is not on line AB, and PA = 2 · PB" (parent: "a point P moves").
- asked is ONE line. sol2-spots L0 is reworded ("Pretend P could sit on line AB").
- traps are all new; the variant is new (AB = 24, parent AB = 8). Everything else (intro, sol1, sol2-why, sol2-answer, recap) is the parent's text and drawing.
- Leftovers to delete: 72, "BE = 12 as a height", the 12-and-6 right triangle with 180, variant numbers 8 / 6 / 2 / 3 / 12, the parent's title and thumb hook.

## Global rules (never show X before Y)
- Never draw the circle, any part of it, or a trail behind P before sol2-answer L2. In intro, asked and sol1, P moves without a trail.
- P always sits at a TRUE position (formula below), also in motion. Never tween P in a straight line. Never let it stop at or pass the top (θ = 90°) before sol1-max L4.
- 8 as a height and 48 as an area appear only from sol1-max L3 / L6 (48 is an un-highlighted choice until then; "48 + 8x" in the algebra is a different 48, keep it plain dark).
- D and E (the points) appear only from sol2-spots. Points A, B, D, E clash with choice letters: points are plain dark letters on the figure, choices are always round chips.
- Variant: no 9 as a radius and no 108 as an area before the line that says it (108 also not on the pause card).
- Colours, the same everywhere: PA purple `#7b61ff`, PB blue, AB dark, height h orange, circle green `#0cc281`; traps red `#ef4343`; correct `#21c45d`.
- Maths ≥ 48 px, everything above y ≈ 860. Labels 12, 8, 4 on the base go BELOW line AB, with brackets, so they never meet the triangle.

## Figure (one coordinate plane, y up, used in every scene)
B(0, 0), A(−12, 0). `P(θ) = (4 + 8 cos θ, 8 sin θ)`, which always gives PA = 2 · PB. Line AB is drawn as a faint line from x = −14 to x = 14, with AB itself bold.
- **P1**, θ = 130°: (−1.142, 6.128), PA 12.47, PB 6.23. Used for the question and sol2 (angle APB is 71°, a clear angle to cut in half). Its foot is just before B.
- **P2**, θ = 45°: (9.657, 5.657), PA 22.38, PB 11.19. Used for sol1-setup and sol1-equation: foot F(9.657, 0) clearly past B. Label BF as `x` and AF as `12 + x`, never with numbers.
- **P3**, θ = 90°: (4, 8), the top. PA = √320, PB = √80. Foot 4 past B.
- D(−4, 0), E(12, 0), circle center M(4, 0), radius 8. M is NOT B: keep both dots and labels apart. D is not the midpoint of AB.
Scale: 40 px per unit for the full width (about 1120 px); 34 px beside the algebra panel. The half circle above the line is enough height; draw the lower half faint, or crop it.
**Variant plane**: B(0, 0), A(−24, 0), D(−6, 0), E(12, 0), center (3, 0), radius 9, top (3, 9). P(θ) = (3 + 9 cos θ, 9 sin θ). About 24 px per unit. Show P at θ = 130° while the kid thinks.
(AD = 18 and DE = 18 are both true: label them on separate levels so they don't read as one length.)

## Scenes
**intro**: as the parent: map from above from frame 0, lighthouses A and B, boat at P1, lines PA and PB. L0: "2×" on PA, "1×" on PB; the boat glides from θ = 130° to 145°, no trail. L1: triangle PAB fills lightly, "area = ?".
**question**: full question card and the five chips (24, 36, 48, 96, 192) from the first frame, plain figure at P1 on the right (lighthouses fade to dots). L0: bracket 12 under AB. L1: the faint full line AB pulses with P (still at P1) above it, then `PA = 2 \cdot PB`, lines lit. L2: triangle fills. L3: chips light up in turn, neutral. L4: calm.
**asked** (one line): first half AB bold with 12, `\text{area} = \dfrac12 \cdot 12 \cdot \text{height}`; second half dashed orange height, P slides θ = 130° → 150° → 130°, "how far?".
**try1**: pause, question and choices visible.

**sol1-setup** (P2) L0: h drops to F, right-angle mark at F. L1: bracket `x` on BF, then `12 + x` on AF. L2: small side sketch with P1: foot between A and B, "x < 0". L3: triangle PBF in blue, triangle PAF in purple, sharing h: pull them apart slightly, then back.
**sol1-equation**: figure left at P2, rows on the right, at most five rows (older ones fade).
L0 `PB^2 = x^2 + h^2` (small triangle lit). L1 `PA^2 = (12+x)^2 + h^2` (big triangle lit). L2 `PA = 2 \cdot PB \Rightarrow PA^2 = 4 \cdot PB^2`.
L3 `(12+x)^2 + h^2 = 4x^2 + 4h^2`, with the two sides travelling in from L0 and L1. L4 `(12+x)^2 = 144 + 24x + x^2`, dropping into the row: `144 + 24x + x^2 + h^2 = 4x^2 + 4h^2`.
L5: x² and h² leave both sides together: `144 + 24x = 3x^2 + 3h^2`. L6: ÷ 3 on every term: `48 + 8x = x^2 + h^2`.
**sol1-max** L0 `h^2 = 48 + 8x - x^2`. L1 `(x-4)^2 = x^2 - 8x + 16`; in-between row `8x - x^2 = 16 - (x-4)^2`, then `h^2 = 48 + 16 - (x-4)^2`. L2 `h^2 = 64 - (x-4)^2`.
L3: `(x-4)^2 \ge 0`, `h^2 \le 64`, `h \le 8`. L4: P moves along its path from θ = 45° to P3 (no trail), foot labelled 4 past B; `PB^2 = 4^2 + 8^2 = 16 + 64 = 80`.
L5: `PA^2 = 16^2 + 8^2 = 256 + 64 = 320 = 4 \cdot 80`, bracket 16 = 12 + 4 under AF. L6: triangle at P3 fills, `\dfrac12 \cdot 12 \cdot 8 = 48`, chip C green, chime at the END of the line.

**sol2-spots**: line AB only. L0: P shown as a faint ghost dot on the line with "?" and a small note "just pretending" (the question says P is NOT on the line). L1: D, brackets 8 and 4, "8 = 2 · 4". L2: bracket B to E 12, long bracket A to E 24, "24 = 2 · 12". L3: bracket D to E `4 + 12 = 16`.
**sol2-why** (P1; the strong motion beat of this solution)
L0: PD drawn; triangles PAD and PDB in two tints, bases 8 and 4, shared dashed height. L1: `\text{areas} = 8 : 4 = 2 : 1`, then `PA : PB = 2 : 1`.
L2: short perpendiculars from D to lines PA and PB, right-angle marks, equal ticks (they are equal: each is ½·base·height with bases 2 : 1 and areas 2 : 1); row `\dfrac12 \cdot PA \cdot d_1 = 2 \cdot \dfrac12 \cdot PB \cdot d_2`, so `d_1 = d_2`.
L3: equal arcs on angle APD and angle DPB. L4: side AP stretched past P as a dashed ray to the upper right (toward (9.7, 12.2); cut it at y ≈ 9), the second angle between PB and that ray tinted.
L5: brackets 24 and 12, PE drawn, `24 : 12 = 2 : 1`, equal arcs on both halves (other colour). L6: the four arcs along the straight line APray, `\dfrac12 \cdot 180^\circ = 90^\circ`, right-angle mark at P between PD and PE.
**sol2-answer** L0: right triangle DPE alone, DE lit as the longest side. L1: middle M of DE, three equal segments MD, MP, ME (note "two copies make a rectangle; its diagonals are equal and cross in the middle"). L2: `16 \div 2 = 8` on MP; P sweeps and the green circle draws for the first time.
L3: M at 4 past B, vertical radius 8 to the top P3. L4: `\dfrac12 \cdot 12 \cdot 8 = 48`, C badge, chime at the end. L5: two small cards: "remember the circle → Solution 2", "forgot it → Solution 1".

**traps**: the circle figure stays small on the left, one red card per choice on the right.
L0 A: B to center M lit, bracket 4 flat on the line, just past B; `\dfrac12 \cdot 12 \cdot 4 = 24`. L1 B: a red dashed circle on diameter AB, center (−6, 0), radius 6; `\dfrac12 \cdot 12 \cdot 6 = 36` (hide the green circle while it shows).
L2: its top point (−6, 6) with equal ticks on PA and PB; `PA = PB`, not `PA = 2 \cdot PB`, red cross. L3 D: `12 \cdot 8 = 96`, the missing `\dfrac12` blinks in. L4 E: diameter DE = 16 lit; `12 \cdot 16 = 192`, the missing `\dfrac12` blinks in.

**variant**: variant plane, bracket 24, `PA = 3 \cdot PB`. **try2**: pause, the figure, 24, `PA = 3 \cdot PB` and "largest area = ?".
**variant-answer** L0: D, brackets 18 and 6, "18 = 3 · 6". L1: E, brackets 36 and 12, "36 = 3 · 12". L2: `6 + 12 = 18`, radius `18 \div 2 = 9`, circle draws. L3: P at the top (3, 9), `\dfrac12 \cdot 24 \cdot 9 = 108`, chime at the end.
**recap** L0: boat returns and sails once round the full circle (the 12-apart figure), trail on. L1: D, E and the diameter, the radius standing up as the greatest height. L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 24: height 4 = distance from B to the circle's center · B 36: circle with diameter AB, height 6 · D 96: 12 × 8, no half · E 192: 12 × 16, whole diameter and no half.

## Packaging
Title "PA Is Twice PB. How Big Is the Triangle? | AMC 10 Geometry" (58). Thumb hook **"Where's the Limit?"** ("Limit?" red): it shares no key word with the title and leaves the path of P secret.
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice". Plain dots A, B and P at P1, triangle lightly filled, "2×" on PA (purple), "1×" on PB (blue), 12 under AB. No circle, no 8, no 48, no choices, no lighthouses (the parent's cover has them).

## As built
Traps: no heading; rows A, B (+ `PA = PB \ne 2 \cdot PB`, no cross), D and E (`no ½` blinks in on the word "half"). Variant labels 18, 6, 12, 36, `6 + 12 = 18`. Asked is one line keyed to words.json. Thumb hook "Where's the Limit?" (no lighthouses). sol2-answer (28 px per unit) and recap (30) use a smaller plane so the whole circle stays above the captions; sol2-answer L1 draws the dashed second copy (the rectangle).
