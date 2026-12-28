# Builder brief: 2026-12-28-pa-twice-pb-base-six

Question `amc_practice_amc10_geometry_template:c5-104` (AMC 10, level 4). App-only repeat. Answer **B = 12** (index 1). Variant (AB = 24, PA = 5 · PB) → **60**.
Prompt (verbatim): "Points \(A\) and \(B\) are \(6\) apart. Point \(P\) is not on line \(AB\), and \(PA=2\cdot PB\). What is the largest possible area of triangle \(PAB\)?"
Choices: A \(6\), B \(12\), C \(16\), D \(18\), E \(24\). The bank has no figure.
Parent: `2026-12-25-boat-two-lighthouses` (AB = 12, answer 48 = choice C). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
Badge "AMC 10-style · Level 4". 1920x1080, stage above y ~ 860, maths >= 48 px, both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of each reveal line.

## What differs from the parent
Same scenes, ids and line roles, so start from the parent's `Composition.tsx`. Every main-figure length is HALF the parent's: halve the coordinates and double px per unit, and the drawing keeps its pixels. Change every number, row, bracket and chip:
| | parent | here |
|---|---|---|
| AB, split at D, B to E, A to E, DE | 12, 8 + 4, 12, 24, 16 | 6, 4 + 2, 6, 12, 8 |
| radius, center past B, area | 8, 4, 48 (C) | 4, 2, 12 (**B**) |
| PB², PA² at the top | 80, 320 | 20, 80 |
| traps | A, D, E, then B on 2 lines (separate right triangle) | A, D, E, then **C on 1 line** (base DE): 4 lines, not 6 (the heading shares L0 with choice A); drop the 12-6 right triangle and the 180 / 144 row |
| variant | AB 8, 3 times, radius 3, area 12 | AB 24, **5 times**, radius 5, area 60 |
| sign-off | See you at the next one! | Keep exploring! |
Card text is this question's own prompt, "Point P is not on line AB" included.

## Not on screen too early
- No circle, no part of it, no trail behind P before sol2-answer L2. P sits at a TRUE position (formula below), also in motion; it never stops at or passes the top (θ = 90°) before sol1-max L4.
- 4 as a height: from sol1-max L3. 12 as an area and a green chip B: from sol1-max L6. (12x, "12 + 4x" and A to E = 12 are other twelves: keep them plain dark, never green.)
- 16 in `h² = 16 − (x − 2)²` is not choice C: no chip near it.
- D, E and M appear only from sol2-spots (M from sol2-answer L1). Points A, B, D, E are plain dark letters; choices are always round chips.
- Variant: 5 as a radius only from variant-answer L2, 60 only at L3. The 5 in `PA = 5 · PB` is the ratio.
- Colours: PA purple `#7b61ff`, PB blue, AB dark, height orange, circle green `#0cc281`; traps `#ef4343`; correct `#21c45d`.

## Figure (maths plane, y up; printed by verify.py)
B(0, 0), A(−6, 0). `P(θ) = (2 + 4 cos θ, 4 sin θ)`: always PA = 2 · PB. Line AB faint from x = −7 to 7, segment AB bold. 80 px per unit full width, 68 px beside the algebra.
- **P1** θ = 130°: (−0.571, 3.064), PA 6.23, PB 3.12. Question and sol2. Its foot is just before B.
- **P2** θ = 45°: (4.828, 2.828), PA 11.19, PB 5.60. sol1-setup, sol1-equation; foot F(4.828, 0) past B. Label BF `x` and AF `6 + x`, never numbers.
- **P3** θ = 90°: (2, 4), the top. PA = √80, PB = √20.
- D(−2, 0), E(6, 0), center M(2, 0), radius 4. M is NOT B, and D is NOT the midpoint of AB (that is −3): keep dots and labels apart.
**Variant plane**: B(0, 0), A(−24, 0), D(−4, 0), E(6, 0), center (1, 0), radius 5, top (1, 5), `P(θ) = (1 + 5 cos θ, 5 sin θ)`; at θ = 130°: (−2.214, 3.830). It is 30 units wide: 36 px per unit (1080 px), labels 48 px, the brackets for 4 and 6 on separate levels below the line.

## Scenes
- **intro**: water map from frame 0, lighthouses A and B, boat at P1, lines PA and PB. L0 "2×" on PA, "1×" on PB; the boat glides θ = 130° to 145°, no trail. L1 triangle fills lightly, "area = ?".
- **question**: full card and five chips from the first frame, plain figure at P1. L0 bracket 6 under AB. L1 line AB flashes "P not on this line", then `PA = 2 \cdot PB`. L2 triangle fills. L3 chips light in turn, neutral. L4 calm.
- **asked**: L0 AB bold with 6, dashed height, `\text{area} = \dfrac12 \cdot 6 \cdot \text{height}`. L1 P slides θ = 130° → 144° → 130° with its height, "how far?".
- **try1**: pause, question and choices visible.
- **sol1-setup** (P2): L0 h drops to F, right-angle mark. L1 brackets `x` and `6 + x`. L2 small sketch with P1, foot between A and B, "x < 0". L3 triangles PBF (blue) and PAF (purple) share h.
- **sol1-equation** (at most five rows, older ones fade): L0 `PB^2 = x^2 + h^2`. L1 `PA^2 = (6+x)^2 + h^2`. L2 `PA = 2 \cdot PB \Rightarrow PA^2 = 4 \cdot PB^2`. L3 `(6+x)^2 + h^2 = 4x^2 + 4h^2`.
  L4 `(6+x)^2 = 36 + 12x + x^2`, dropping in: `36 + 12x + x^2 + h^2 = 4x^2 + 4h^2`. L5 `36 + 12x = 3x^2 + 3h^2`. L6 ÷ 3 on every term: `12 + 4x = x^2 + h^2`.
- **sol1-max**: L0 `h^2 = 12 + 4x - x^2`. L1 `(x-2)^2 = x^2 - 4x + 4`; in-between rows `4x - x^2 = 4 - (x-2)^2`, `h^2 = 12 + 4 - (x-2)^2`. L2 `h^2 = 16 - (x-2)^2`. L3 `(x-2)^2 \ge 0`, `h^2 \le 16`, `h \le 4`.
  L4 P moves along its path θ = 45° → 90° (no trail), foot 2 past B; `PB^2 = 2^2 + 4^2 = 4 + 16 = 20`. L5 bracket `6 + 2 = 8` under AF, `PA^2 = 8^2 + 4^2 = 64 + 16 = 80 = 4 \cdot 20`. L6 triangle fills, `\dfrac12 \cdot 6 \cdot 4 = 12`, chip B green.
- **sol2-spots** (line AB only): L0 P as a faint ghost dot on the line, "?", note "just pretending" (the question says P is NOT on the line). L1 D, brackets 4 and 2, "4 = 2 · 2". L2 E, brackets 6 (B to E) and 12 (A to E), "12 = 2 · 6". L3 `2 + 6 = 8` from D to E.
- **sol2-why** (P1; the strong motion beat): L0 PD drawn, triangles PAD and PDB tinted, bases 4 and 2, shared dashed height. L1 `\text{areas} = 4 : 2 = 2 : 1`, `PA : PB = 2 : 1`.
  L2 perpendiculars d₁, d₂ from D to PA and PB, equal ticks, `\dfrac12 \cdot PA \cdot d_1 = 2 \cdot \dfrac12 \cdot PB \cdot d_2`, so `d_1 = d_2`. L3 equal arcs on angles APD and DPB.
  L4 AP stretched past P as a dashed ray toward (4.86, 6.13), cut at y ≈ 4.5; second angle tinted. L5 brackets 12 and 6, PE drawn, `12 : 6 = 2 : 1`, equal arcs in another colour. L6 four arcs along the straight line, `\dfrac12 \cdot 180^\circ = 90^\circ`, right-angle mark between PD and PE.
- **sol2-answer**: L0 right triangle DPE alone, DE lit. L1 M, equal segments MD, MP, ME; note "two copies make a rectangle: its diagonals are equal and cross in the middle". L2 `8 \div 2 = 4` on MP; the circle draws for the first time.
  L3 M 2 past B, radius 4 up to P3, small tick "the top works: checked in Solution 1". L4 `\dfrac12 \cdot 6 \cdot 4 = 12`, chip B green. L5 two cards: "remember the circle → Solution 2", "forgot it → Solution 1".
- **traps** (small circle figure left, red card right): L0 heading, then A `\dfrac12 \cdot 6 \cdot 2 = 6`, BD lit. L1 D `\dfrac12 \cdot 6 \cdot 6 = 18`, BE lit, M flashes "center". L2 E `\dfrac12 \cdot 6 \cdot 8 = 24`, DE lit; second row `6 \cdot 4 = 24` "no ½".
  L3 C `\dfrac12 \cdot 8 \cdot 4 = 16`: triangle DPE with P at P3 lit red on base DE = 8, then triangle PAB outlined on base AB = 6.
- **variant**: variant plane, P at θ = 130°, bracket 24, `PA = 5 \cdot PB`. **try2**: pause, "largest area = ?".
- **variant-answer**: L0 D, brackets 20 and 4, "20 = 5 · 4". L1 E, brackets 30 and 6, "30 = 5 · 6". L2 `4 + 6 = 10`, `10 \div 2 = 5`, circle draws. L3 P at (1, 5), `\dfrac12 \cdot 24 \cdot 5 = 60`.
- **recap** (main plane): L0 the boat sails once round the circle, trail on. L1 D, E, the diameter, the radius standing up. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 6: height 2 (B to D) · C 16: base DE = 8 instead of AB = 6 · D 18: height 6 (B to E) · E 24: height 8 (the diameter), or no ½.

## Packaging
Title: "6 Apart: How Big Can Triangle PAB Get? | AMC 10 Geometry". Searches: "PA = 2PB largest area triangle", "AMC 10 circle of Apollonius".
Thumb: chip "AMC 10 Practice", hook **"Where's the Limit?"** ("Limit?" red). Plain figure at P1 (dots, not the parent's lighthouses): purple PA tagged "2×", blue PB tagged "1×", triangle lightly filled, 6 under AB. No circle, no 4, no 12, no choices.

Built: scenes follow this brief; traps scene keeps the circle figure (DPE red, PAB green on L3); pause card shows the full question.
After review: sol2-answer is drawn at 70 px and recap at 62 px per unit so the whole circle clears the caption; trap list sits at x = 760 with the "no half" row beside E; spoken results (20, 80, 8, 90°, 10, 5) appear on their word.
