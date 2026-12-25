# Builder brief: 2026-12-25-boat-two-lighthouses

Question id: `amc_practice_amc10_geometry_template:c2-008` (AMC 10, level 4)
Prompt: Points \(A\) and \(B\) are \(12\) units apart. A point \(P\) moves so that \(PA=2\cdot PB\) at all times. What is the largest possible area of triangle \(PAB\)?
Core trick: a fixed distance ratio puts P on a circle (Apollonius); its radius is the greatest height over AB.

Choices A 24, B 36, C 48, D 72, E 96. Answer **C, 48**. Variant (AB = 8, PA = 3 · PB) → **12**.
`verify.py` asserts every number (brute force from side lengths, no circle) and prints the P positions. Hook: real-world setup (assigned): a boat between two lighthouses.
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`. Line numbers are 0-based within a scene.
Related, not a duplicate: `2026-12-15-ratio-circle-tangents` (also a 1 : 2 distance circle, but it asks for a tangent chord). Don't publish the two next to each other.
The bank also has `c5-104`, this problem with AB = 6: don't make it as a separate video.

## Packaging
Title: "A Boat, Two Lighthouses: Biggest Triangle? | AMC 10 Geometry" (60). Thumb hook: **"Always 2× as Far!"**
Pairs considered (title hook / thumb hook):
1. A Boat, Two Lighthouses: Biggest Triangle? / Always 2× as Far! (chosen)
2. PA Is Always Twice PB: Max Area? / It's Not 72!
3. Twice as Far, 12 Apart: How Big Can It Get? / Which P Wins?
4. How High Can P Go? / Triangle Limit?
5. The Moving Point With a Secret Path / Where Can P Go?
1 beats 2 because the picture is clear without notation, and its thumb adds the one rule the title leaves out.
Searches: "AMC 10 largest area of a triangle", "PA = 2PB geometry problem", "circle of Apollonius AMC 10".

## Global rules (never show X before Y)
- Never draw the circle, any part of it, or a trail behind P before sol2-answer L2. In intro, asked and sol1, P moves without a trail.
- P always sits at a TRUE position (formula below), also in motion. Never tween P in a straight line. Never let it stop at or pass the top (θ = 90°) before sol1-max L4.
- 8 as a height and 48 as an area appear only from sol1-max L3 / L6 (48 is an un-highlighted choice until then; "48 + 8x" in the algebra is a different 48, keep it plain dark).
- D and E (the points) appear only from sol2-spots. Points A, B, D, E clash with choice letters: points are plain dark letters on the figure, choices are always round chips.
- Variant: no 3 as a radius and no 12 as an area before the line that says it.
- Colours, the same everywhere: PA purple `#7b61ff`, PB blue, AB dark, height h orange, circle green `#0cc281`; traps red `#ef4343`; correct `#21c45d`.
- Maths ≥ 48 px, everything above y ≈ 860. Labels 12, 8, 4 on the base go BELOW line AB, with brackets, so they never meet the triangle.

## Figure (one coordinate plane, y up, used in every scene)
B(0, 0), A(−12, 0). `P(θ) = (4 + 8 cos θ, 8 sin θ)`, which always gives PA = 2 · PB. Line AB is drawn as a faint line from x = −14 to x = 14, with AB itself bold.
- **P1**, θ = 130°: (−1.142, 6.128), PA 12.47, PB 6.23. Used for the question and sol2 (angle APB is 71°, a clear angle to cut in half). Its foot is just before B.
- **P2**, θ = 45°: (9.657, 5.657), PA 22.38, PB 11.19. Used for sol1-setup and sol1-equation: foot F(9.657, 0) clearly past B. Label BF as `x` and AF as `12 + x`, never with numbers.
- **P3**, θ = 90°: (4, 8), the top. PA = √320, PB = √80. Foot 4 past B.
- D(−4, 0), E(12, 0), circle center M(4, 0), radius 8. M is NOT B: keep both dots and labels apart. D is not the midpoint of AB.
Scale: 40 px per unit for the full width (about 1120 px); 34 px beside the algebra panel. The half circle above the line is enough height; draw the lower half faint, or crop it.
**Variant plane**: B(0, 0), A(−8, 0), D(−2, 0), E(4, 0), center (1, 0), radius 3, top (1, 3). P(θ) = (1 + 3 cos θ, 3 sin θ). Show P at θ = 130° while the kid thinks.

## Scenes
**intro**: map from above from frame 0: calm water, lighthouses A and B on line AB, boat at P1, lines PA and PB. L0: PA and PB pulse, "2×" on PA and "1×" on PB; the boat glides slowly from θ = 130° to 145°, no trail.
L1: triangle PAB fills lightly, "area = ?".
**question**: full question card and the five choice chips complete from the first frame, plain figure at P1 on the right (lighthouses fade to dots). L0: bracket 12 under AB. L1: `PA = 2 \cdot PB`, lines lit. L2: triangle fills. L3: chips light up in turn, neutral. L4: calm.
**asked** L0: AB bold with 12, dashed height from P in orange; `\text{area} = \dfrac12 \cdot 12 \cdot \text{height}`. L1: P slides θ = 130° → 150° → 130°, the height moving with it, "how far?".
**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-setup** (P2) L0: h drops to F, right-angle mark at F. L1: bracket `x` on BF, then `12 + x` on AF. L2: small side sketch with P1: foot between A and B, "x < 0". L3: triangle PBF in blue, triangle PAF in purple, sharing h: pull them apart slightly, then back.
**sol1-equation**: figure left at P2, rows on the right, at most five rows (older ones fade).
L0 `PB^2 = x^2 + h^2` (small triangle lit). L1 `PA^2 = (12+x)^2 + h^2` (big triangle lit). L2 `PA = 2 \cdot PB \Rightarrow PA^2 = 4 \cdot PB^2`.
L3 `(12+x)^2 + h^2 = 4x^2 + 4h^2`, with the two sides travelling in from L0 and L1. L4 `(12+x)^2 = 144 + 24x + x^2`, dropping into the row: `144 + 24x + x^2 + h^2 = 4x^2 + 4h^2`.
L5: x² and h² leave both sides together: `144 + 24x = 3x^2 + 3h^2`. L6: ÷ 3 on every term: `48 + 8x = x^2 + h^2`.
**sol1-max** L0 `h^2 = 48 + 8x - x^2`. L1 `(x-4)^2 = x^2 - 8x + 16`; in-between row `8x - x^2 = 16 - (x-4)^2`, then `h^2 = 48 + 16 - (x-4)^2`. L2 `h^2 = 64 - (x-4)^2`.
L3: `(x-4)^2 \ge 0`, `h^2 \le 64`, `h \le 8`. L4: P moves along its path from θ = 45° to P3 (no trail), foot labelled 4 past B; `PB^2 = 4^2 + 8^2 = 16 + 64 = 80`.
L5: `PA^2 = 16^2 + 8^2 = 256 + 64 = 320 = 4 \cdot 80`, bracket 16 = 12 + 4 under AF. L6: triangle at P3 fills, `\dfrac12 \cdot 12 \cdot 8 = 48`, chip C green, chime at the END of the line.

**sol2-spots**: line AB only. L0: P shown as a dot on the line with "?". L1: D, brackets 8 and 4, "8 = 2 · 4". L2: bracket B to E 12, long bracket A to E 24, "24 = 2 · 12". L3: bracket D to E `4 + 12 = 16`.
**sol2-why** (P1; the strong motion beat of this solution)
L0: PD drawn; triangles PAD and PDB in two tints, bases 8 and 4, shared dashed height. L1: `\text{areas} = 8 : 4 = 2 : 1`, then `PA : PB = 2 : 1`.
L2: short perpendiculars from D to lines PA and PB, right-angle marks, equal ticks (they are equal: each is ½·base·height with bases 2 : 1 and areas 2 : 1); row `\dfrac12 \cdot PA \cdot d_1 = 2 \cdot \dfrac12 \cdot PB \cdot d_2`, so `d_1 = d_2`.
L3: equal arcs on angle APD and angle DPB. L4: side AP stretched past P as a dashed ray to the upper right (toward (9.7, 12.2); cut it at y ≈ 9), the second angle between PB and that ray tinted.
L5: brackets 24 and 12, PE drawn, `24 : 12 = 2 : 1`, equal arcs on both halves (other colour). L6: the four arcs along the straight line APray, `\dfrac12 \cdot 180^\circ = 90^\circ`, right-angle mark at P between PD and PE.
**sol2-answer** L0: right triangle DPE alone, DE lit as the longest side. L1: middle M of DE, three equal segments MD, MP, ME (note "two copies make a rectangle; its diagonals are equal and cross in the middle"). L2: `16 \div 2 = 8` on MP; P sweeps and the green circle draws for the first time.
L3: M at 4 past B, vertical radius 8 to the top P3. L4: `\dfrac12 \cdot 12 \cdot 8 = 48`, C badge, chime at the end. L5: two small cards: "remember the circle → Solution 2", "forgot it → Solution 1".

**traps**: the circle figure stays small on the left, red card per choice on the right. L0: heading. L1 A: `\dfrac12 \cdot 12 \cdot 4 = 24`, BD lit. L2 D: `\dfrac12 \cdot 12 \cdot 12 = 72`, BE lit, then M flashes "center".
L3 E: `\dfrac12 \cdot 12 \cdot 16 = 96`, DE lit; second row `12 \cdot 8 = 96` "no ½". L4 B: separate right triangle with legs 12 and 6 meeting at P: `\dfrac12 \cdot 12 \cdot 6 = 36`. L5: `AB^2 = 12^2 + 6^2 = 180`, against `12^2 = 144`, red cross.

**variant**: variant plane, bracket 8, `PA = 3 \cdot PB`. **try2**: pause, `<Countdown seconds={5}>`, the figure and "largest area = ?".
**variant-answer** L0: D, brackets 6 and 2, "6 = 3 · 2". L1: E, brackets 12 and 4, "12 = 3 · 4". L2: `2 + 4 = 6`, radius `6 \div 2 = 3`, circle draws. L3: P at the top (1, 3), `\dfrac12 \cdot 8 \cdot 3 = 12`, chime at the end.
**recap** L0: boat returns and sails once round the full circle, trail on. L1: D, E and the diameter, the radius standing up as the greatest height. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Always 2× as Far!" at 96 px, "2×" in red. Figure: lighthouses A and B, boat at P1, big PA (purple) and PB (blue) lines, triangle lightly filled, 12 under AB. No circle, no 8, no 48, no choices.
