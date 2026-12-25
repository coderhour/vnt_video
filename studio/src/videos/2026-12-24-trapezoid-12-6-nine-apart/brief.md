# 2026-12-24-trapezoid-12-6-nine-apart (amc_practice_amc8_mock_test_template:c2-448)
**Answer:** 18, choice C (index 2). **Variant** (20, 15, 14 apart) 60.

**Prompt (verbatim):** In trapezoid \(ABCD\), side \(AB = 12\) is parallel to side \(DC = 6\), and the distance between them is \(9\). The diagonals meet at \(P\). What is the area of triangle \(APD\)?
**Choices:** A 9, B 12, C 18, D 24, E 27

**Parent:** 2026-12-24-trapezoid-left-slice (TWIN: 10, 6, height 8 there; crossing E there, P here). Reuse its scenes one for one. **Differences:** all numbers; the ratio is 2 : 1 (heights 6 and 3); ACD splits into 3 slivers, not 8; the traps for B, D and E are new.
Colours: outline #333, green #0cc281, violet #7b61ff, amber #f5a524, traps red #ef4343. Px, y down. Fractions as \dfrac, never decimals. Line numbers start at 0 in each scene.
APD (shaded) violet, ABP amber, CDP green, BPC grey. The voice says "gray" in the intro: APD is gray (#d0d0d0) in the intro and question, and turns violet at sol1:0.

## Figures (A bottom-left, B bottom-right, C top-right, D top-left; diagonals AC, BD; dashed distance between AB and DC, label 9)
- **OFF-SCALE, intro to try1, and the Thumb:** A (160,780), B (860,780), C (775,280), D (250,280), P (511.4,494.3). DC : AB = 3 : 4, so rulers suggest 10, 22 and 24. Note "not drawn to scale"
  from question:1. The bank SVG is to scale: don't use it before the pause.
- **TRUE, 60 px a unit, from sol1:0 (morph):** A (160,780), B (880,780), C (700,240), D (340,240), P (520,420).
- **Variant off-scale (variant, try2):** A (160,780), B (880,780), C (660,330), D (300,330), P (493.3,480). **Variant true, 36 px a unit (variant-sol):** C (790,276), D (250,276), P (520,492).

## Not on screen before
- Heights 6 and 3: sol1-height:4. 36: sol1-answer:0. 18 or choice C lit: sol1-answer:2 (54 - 36 = ? on :1). Variant 8 and 6: variant-sol:1; 60: variant-sol:4 (140 - 80 = ? on :3).

## Scenes
- intro:0 AB and DC draw in, then the diagonals, then APD shades, "?".
- question:0 title card; :1 labels 12 and 6, parallel ticks; :2 dashed 9, dot P; :3 APD pulses; :4 choices pulse in order; :5 name line.
- asked:0 slanted side AD highlighted, "?"; :1 the 9 pulses, tag "height". try1:0 pause card, 5 s.
- sol1:0 morph to true, ABD outlined = APD + ABP; :1 base 12, height 9 (dashed from D), 12 × 9 ÷ 2 = 54; :2 ABP tinted, its height "?".
- sol1-height:0 ABP and CDP tinted; :1 arcs CAB = ACD and ABD = BDC; :2 CDP turns 180° about P, sits inside ABP as a ghost, returns; :3 12 = 2 × 6, "height × 2";
  :4 vertical bar through P: 6 below, 3 above, total 9.
- sol1-answer:0 12 × 6 ÷ 2 = 36 in ABP; :1 ABP lifts away, 54 - 36 = ?; :2 reveal 18, badge C (strong beat).
- sol2:0 clear, ACD outlined; :1 base 6, height 9, 6 × 9 ÷ 2 = 27; :2 DP splits ACD, APD violet, CDP green; :3 AC thick, perpendicular from D to line AC; :4 AP = 2 × PC marked on AC;
  :5 AC in 3 equal parts, lines from D, 27/3 = 9 each; :6 2 × 9 = 18, tick.
- traps:0 A: CDP red, 6 × 3 ÷ 2 = 9; :1 B: 36 ÷ 3 = 12 crossed out, PD = 1/2 of BP, "36 ÷ 2"; :2 D: 24 + 36 = 60; :3 ABD outlined, 54, "not 60"; :4 E: 54 ÷ 2 = 27, a false P at the middle
  of BD (red); :5 the real P, BP = 2 × PD.
- variant:0 off-scale figure, 20 and 15; :1 distance 14, APD shaded "?", "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-sol:0 true figure, 20 : 15 = 4 : 3, bar total 14; :1 heights 8 (below P) and 6; :2 20 × 14 ÷ 2 = 140, 20 × 8 ÷ 2 = 80; :3 140 - 80 = ?; :4 reveal 60.
- recap:0 AP : PC = 2 : 1 on the first true figure; :1 ABD minus ABP; :2 BPC glows "?" (it equals APD; don't print it), SignOff "See you soon!".

## Traps
- A 9: triangle CDP.
- B 12: a third of ABP, the wrong triangle.
- D 24: no natural slip; shown not to fit (24 + 36 = 60, not 54).
- E 27: half of ABD (bank note).

**Thumb:** chip "AMC 8 Practice", hook "The gray one?" (last word red), off-scale figure with 12, 6, 9, APD gray. No heights at P, no areas.
