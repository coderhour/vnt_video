# 2026-12-24-trapezoid-12-under-4 (amc_practice_amc8_mixed_template:c1-711)
**Answer:** 12, choice C (index 2). **Variant** (20, 5, height 15) 30.

**Prompt (verbatim):** Trapezoid \(ABCD\) has \(AB = 12\) parallel to \(DC = 4\), and height \(8\). The diagonals meet at \(P\). What is the area of the shaded triangle \(APD\)?
**Choices:** A 8, B 10, C 12, D 16, E 18

**Parent:** 2026-12-24-trapezoid-left-slice (TWIN: 10, 6, height 8 there; crossing E there, P here). Reuse its figure, angle-arc and equal-sliver scenes. **Differences:** sol1 takes a share of ABD along BD (the parent subtracts); sol2 is new (whole minus top and bottom, then halve).
The answer 12 equals the label AB = 12: before the reveal never put a 12 near APD, and keep "AB = 12" only at the bottom side.
Colours: outline #333, green #0cc281, violet #7b61ff, amber #f5a524, traps red #ef4343. Px, y down. Fractions as \dfrac, never decimals. Line numbers start at 0 in each scene.
APD (shaded) violet, ABP amber, CDP green, BPC grey.

## Figures (A bottom-left, B bottom-right, C top-right, D top-left; diagonals AC, BD; dashed height from C down to line AB, label 8)
- **OFF-SCALE, intro to try1, and the Thumb:** A (160,780), B (860,780), C (650,300), D (300,300), P (486.7,460). DC : AB = 1 : 2, so rulers suggest 7, 16 and 16. Note "not drawn to scale"
  from question:1. The bank SVG is to scale: don't use it before the pause.
- **TRUE, 60 px a unit, from sol1:0 (morph):** A (160,780), B (880,780), C (640,300), D (400,300), P (520,420).
- **Variant off-scale (variant, try2):** A (160,780), B (880,780), C (700,340), D (340,340), P (520,486.7). **Variant true, 36 px a unit (variant-sol):** C (520,240), D (340,240), P (448,348).

## Not on screen before
- 48: sol1:1. BP = 3 × PD: sol1:6. Area 12 or choice C lit: sol1-answer:3 (48/4 = ? on :2). Heights 6 and 2: sol2:2. Variant 150: variant-sol:0; five parts: :1; 30: :3 (150/5 = ? on :2).

## Scenes
- intro:0 trapezoid with 12 and 4, diagonals draw in, APD shades, "?".
- question:0 title card; :1 labels 12 and 4, parallel ticks; :2 height 8, dot P; :3 APD pulses; :4 choices pulse in order; :5 name line.
- asked:0 slanted side AD highlighted, "?"; :1 labels 12, 4 and 8 pulse (don't outline ABD before the pause: it gives the method away). try1:0 pause card, 5 s.
- sol1:0 morph to true, ABD outlined = APD + ABP; :1 base 12, height 8 (dashed from D), 12 × 8 ÷ 2 = 48; :2 BD thick, P pulses; :3 ABP and CDP tinted; :4 arcs CAB = ACD and ABD = BDC;
  :5 CDP turns 180° about P, sits inside ABP as a ghost, returns; :6 12/4 = 3, BP = 3 × PD on BD.
- sol1-answer:0 BD cut in 4 equal parts, 3 + 1; :1 lines from A to the cuts, four thin triangles, "="; :2 the one by D glows, 48/4 = ?; :3 reveal 12, badge C (strong beat).
- sol2:0 slivers clear, whole shape lit; :1 (12 + 4)/2 = 8, 8 × 8 = 64; :2 height bar through P: 6 below, 2 above, total 8; :3 12 × 6 ÷ 2 = 36 in ABP, 4 × 2 ÷ 2 = 4 in CDP;
  :4 64 - 36 - 4 = 24, APD and BPC remain; :5 ABD and ABC outlined, ABP lifts out of both, "="; :6 24 ÷ 2 = 12, tick.
- traps:0 A: ACD, 4 × 8 ÷ 2 = 16, 16 ÷ 2 = 8, a false P at the middle of AC (red); :1 the real P, AP = 3 × PC; :2 B: 4 × 10 = 40, "not 48"; :3 D: 48/3 = 16 crossed out, 3 + 1 = 4 parts; :4 E: ABP red, 36 ÷ 2 = 18.
- variant:0 off-scale figure, 20 and 5; :1 height 15, APD shaded "?", "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-sol:0 true figure, 20 × 15 ÷ 2 = 150; :1 20/5 = 4, BD in 5 equal parts, 4 + 1; :2 150/5 = ?; :3 reveal 30.
- recap:0 BP : PD = 3 : 1 on the first true figure; :1 the four slivers; :2 SignOff "Keep exploring!".

## Traps
- A 8: P taken as the middle of AC (half of 16).
- B 10: no natural slip; shown not to fit (4 × 10 = 40, not 48).
- D 16: a third of ABD instead of a quarter (bank note).
- E 18: half of ABP.

**Thumb:** chip "AMC 8 Practice", hook "Just the violet" (last word red), off-scale figure with 12, 4, 8, APD violet. No cuts on BD, no areas.
