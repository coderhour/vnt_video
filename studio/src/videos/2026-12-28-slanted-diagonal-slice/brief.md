# Build brief: 2026-12-28-slanted-diagonal-slice

Question `amc_practice_amc10_geometry_template:c1-243` (AMC 10, level 4). Answer **16** (third choice, index 2). Variant (area 80, AE = 1/3 of AB) answer **14**.
Parent: `2026-11-29-midpoint-lines-diagonal` (rectangle 72, lines from A, diagonal BD, two midpoints, answer 12). Same scene order and panel layout.
**Differs from the parent:** a slanted parallelogram; the lines start at **D** (top-left) and cut diagonal **AC**; F is at one third of BC from B, not a midpoint;
cuts at 1/3 and 3/5, so PQ = 4/15 of AC (NOT a middle third); solution 2 trims triangle DEF (no dot grid); traps and variant are new. Take no number or label from the parent's Composition unchecked.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px, `\dfrac` for fractions,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Parallelogram \(ABCD\) has area \(120\). Point \(E\) is the midpoint of \(\overline{AB}\), and point \(F\) is on \(\overline{BC}\) with \(BF : FC = 1 : 2\). Segments \(\overline{DE}\) and \(\overline{DF}\) meet diagonal \(\overline{AC}\) at \(P\) and \(Q\). What is the area of triangle \(DPQ\)?"
Choices, in order: \(12\), \(15\), \(16\), \(20\), \(24\). **Chips WITHOUT letters** (A to E are points here); the reveal marks the 16 chip by value.

## Figure (checked in verify.py: true ratios, no two lines within 10 degrees of a right angle)
Main: A (110, 680), B (890, 680), C (1060, 390), D (280, 390), E (500, 680), F (946.67, 583.33), P (426.67, 583.33), Q (680, 506). Equation rows go right of x ~ 1150; scale the figure to about 0.8 when the prompt card is up.
Variant: A (130, 660), B (910, 660), C (1060, 430), D (280, 430), E (390, 660), F (960, 583.33), P (362.5, 602.5), Q (688, 522).
Do NOT use the bank SVG's coordinates: DE looks perpendicular to AC there.
Lines `#333333` 4 px, DPQ pale green `#0cc281`. P bowtie (PAE, PCD) purple `#7b61ff`; Q bowtie (QAD, QCF) amber `#f59e0b`. The share 16/120 is the same for any slant, so the figure is always to scale.

## Not on screen too early
- Before sol1: only the given figure, "Area = 120", E's midpoint ticks, BF : FC = 1 : 2. No ticks, fractions or lengths on AC, no triangle DEF outline (EF is not drawn).
- 1/3 not before sol1-p L5; 3/5 not before sol1-q L2; 15 pieces not before sol1-area L0; 60 not before L3; 16 or a tick on its chip not before L6 (L5 ends on `4 x 4 = ?`).
- 14 not before variant-answer L5 (L4 shows `7 x 2 = ?`); 1/4, 7/20 not in variant or try2.

## Scenes
- **intro**: L0 figure from frame 0, DPQ shaded with "?". The top side DC slides left and right (same height, E and F keep their ratios, P and Q recomputed) and settles on the main coordinates by the end of the line. No numbers.
- **question**: L0 prompt card and chip row come in. L1 "Area = 120". L2 E with midpoint ticks, F with `BF : FC = 1 : 2`. L3 DE, DF, AC, dots P and Q. L4 DPQ glows, each chip pulses as read.
- **asked**: L0 BC in three equal parts, BF 1 part, FC 2 parts. L1 DPQ glows; "?" beside P and Q.
- **try1**: pause card.
- **sol1-p**: L0 fill PAE and PCD. L1 AE and CD thicken, parallel arrows, equal-angle arcs at P, at A/C and at E/D. L2 PAE copies, turns 180 degrees about P and scales x2 onto PCD; label "bowtie". L3 rows `AE = 1/2 AB`, `AB = CD`, `AE = 1/2 CD`. L4 `AP = 1/2 PC`. L5 AC in 3 parts (1 + 2), `AP = 1/3 AC`.
- **sol1-q**: L0 fill QAD and QCF, "bowtie". L1 AD in 3 parts, FC in 2 parts of the same length, `AD : FC = 3 : 2`. L2 AC in 5 parts (3 + 2), `AQ : QC = 3 : 2`, `AQ = 3/5 AC`.
- **sol1-area**: L0 15 equal ticks on AC. L1 `AP = 1/3 = 5/15`, `AQ = 3/5 = 9/15`; counts 5 and 9 from A. L2 `9 - 5 = 4`, four pieces of PQ green. L3 triangle DAC shaded, `120/2 = 60`. L4 thin lines from D to all 15 ticks, one dashed height from D to AC (foot (346.5, 607.8), right-angle mark). L5 one thin triangle `60/15 = 4`, then the four in DPQ, `4 x 4 = ?`. L6 `= 16`, chip 16 green with a tick.
- **sol2** (clean figure, no ticks on AC): L0 draw EF, outline DEF, DPQ inside it. L1 the three corners DAE, DCF, EBF tinted; "half = 60". L2 diagonal DB dashed, DAB 60, DAE `60/2 = 30`. L3 DCB 60, DCF `2/3 x 60 = 40`. L4 DB off; line AF dashed, ABC 60, ABF `60/3 = 20`, EBF `20/2 = 10`. L5 `30 + 40 + 10 = 80`, `120 - 80 = 40` inside DEF.
  L6 Q bowtie flash, DF in 5 parts, `DQ : QF = 3 : 2`, `DQ = 3/5 DF`. L7 corner F slides along FD to Q (triangle DEF becomes DEQ), `3/5 x 40 = 24`. L8 P bowtie flash, DE in 3 parts, `DP = 2 PE`, `DP = 2/3 DE`. L9 corner E slides along ED to P, `2/3 x 24 = 16` green. L10 pill "Shares a corner with a bigger triangle? Trim it down."
- **traps** (red cards headed by the value): L0 card 20, F at BC's midpoint in red. L1 `1/3 x 60 = 20`; red Q at 2/3 of AC, then F and Q move back to their true places. L2 card 24, triangle DQC in red, `2/5 x 60 = 24`. L3 card 12, `1/3 x 3/5 = 1/5`, `60/5 = 12`. L4 `3/5 - 1/3 = 4/15` in green. L5 card 15, `60/4 = 15`. L6 15 pieces, 4 filled, `4/15 > 1/4`.
- **variant**: variant coordinates. L0 "Area = 80", `BF : FC = 1 : 2`. L1 E with AB in thirds, `AE = 1/3 AB`. L2 DE, DF, AC, P, Q, DPQ shaded "?". No choices. **try2**: pause card.
- **variant-answer**: L0 `AQ = 3/5 AC`. L1 P bowtie, `AE : CD = 1 : 3`, AC in 4 parts, `AP = 1/4 AC`. L2 20 ticks, `12 - 5 = 7`. L3 `80/2 = 40`, `40/20 = 2`. L4 `7 x 2 = ?`. L5 `= 14`.
- **recap**: L0 main figure with both bowties and the two cuts. L1 `PQ = AQ - AP`, DPQ inside DAC, "same fraction". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
12: multiplies the cuts (1/3 x 3/5 of 60) · 15: PQ as a quarter of AC · 20: F as a midpoint (PQ = 1/3 of AC) · 24: triangle DQC, standing on QC (2/5 of AC).

## Thumb
Chip "AMC 10 Practice", hook **"What's the Shaded Area?"** ("Area?" red). Figure: main figure with DPQ in bright green and "Area = 120". No ticks on AC, no EF, no 16, no choices.
Title pairs considered: "Slice of a Parallelogram: How Big Is It?" (picked: has the search word, no shared word with the hook) over "Two Cuts Across a Diagonal: How Big?" (no shape name).

## As built (2026-12-28)
Composition.tsx follows the scene plan. Differences: Thumb hook is three lines "What's the / Shaded / Area?" (Area? red) with "Area = 120" under the figure; at s <= 0.6 (pause cards, thumb) the area label sits below the figure;
dfrac rows need ~165 px, so sol1-p, sol1-area, sol2, traps and variant-answer show their rows in windows (earlier rows fade when the next group starts); sol1-area shows the 16 chip only at L6.
Review: three lines shortened (6:58 in all); the thirds ticks at dots E and F are not drawn; question figure 0.76, traps figure 0.74, pause figure 0.57 with label P left of the point.
