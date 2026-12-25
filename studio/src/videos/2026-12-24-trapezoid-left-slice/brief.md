# 2026-12-24-trapezoid-left-slice (amc_practice_amc8_geometry_template:c1-351)
**Answer:** 15, choice C (index 2). **Variant** (12, 8, height 10): 24.

**Prompt (verbatim):** In trapezoid \(ABCD\), \(AB = 10\) is parallel to \(DC = 6\), and the height is \(8\). The diagonals meet at \(E\). What is the area of the shaded triangle \(AED\)?
**Choices:** A 9, B 12, C 15, D 16, E 25

**Nearest video:** 2026-11-18-trapezoid-diagonals (NEAR: there an area is given and the whole is asked; here lengths are given and one side triangle is asked).
Its figure helper, matching-angle arcs and trap cards can be adapted; the long side is at the BOTTOM here and the crossing is E.
Colours: main shape outline #333, green #0cc281, violet #7b61ff, amber #f5a524, traps red #ef4343. Px, y down. Fractions as \\dfrac. Line numbers start at 0 in each scene.
AED (shaded) violet, ABE amber, CDE green.

## Figures (A bottom-left, B bottom-right, C top-right, D top-left; diagonals AC, BD; dashed height from C down to AB, label 8)
- **OFF-SCALE, intro to try1:** A (160,780), B (860,780), C (545,280), D (300,280), E (445.2,409.6). Note "not drawn to scale" from question:1. The bank SVG is to scale: don't use it before the pause.
- **TRUE, 70 px a unit, from sol1:0 (morph):** A (160,780), B (860,780), C (720,220), D (300,220), E (510,430).
- **Variant off-scale (variant, try2):** A (160,780), B (832,780), C (540,340), D (300,340).
- **Variant true, 56 px a unit (variant-sol):** C (698,220), D (250,220), E (482.8,444).

## Not on screen before
- Heights 5 and 3: sol1-height:4. 25: sol1-answer:0. 15 or choice C lit: sol1-answer:2 (40 - 25 = ? on :1).
- Variant 6 and 4: variant-sol:1. 24: variant-sol:4 (60 - 36 = ? on :3).

## Scenes
- intro:0 trapezoid, the two diagonals draw in, AED shades, "?".
- question:0 title card; :1 labels 10 and 6, parallel ticks; :2 dashed height 8, dot E; :3 AED pulses; :4 choices pulse in order; :5 name line.
- asked:0 slanted side AD highlighted, "?"; :1 outlines of ABD and ACD flash in turn. try1:0 pause card, 5 s.
- sol1:0 morph to true, ABD outlined = AED + ABE; :1 base 10, height 8 (dashed from D), "10 × 8 ÷ 2 = 40"; :2 ABE tinted, its height "?".
- sol1-height:0 ABE and CDE tinted; :1 angle arcs EAB = ECD and EBA = EDC; :2 CDE turns 180° about E, sits inside ABE as a ghost, returns; :3 "10 : 6 = 5 : 3";
  :4 vertical bar through E split 3 above, 5 below, total 8.
- sol1-answer:0 "10 × 5 ÷ 2 = 25" in ABE; :1 ABE lifts away, "40 - 25 = ?"; :2 reveal 15, badge C (strong beat).
- sol2:0 clear, ACD outlined; :1 base 6, height 8, "6 × 8 ÷ 2 = 24"; :2 DE splits ACD, AED violet, CDE green; :3 AC thick as the shared base line, the shared height from D
  (in this true figure AC and BD happen to cross at a right angle, so that height lies exactly on DE: mark DE as the height, draw no second line); :4 AE : EC = 5 : 3 marked on AC; :5 AC in 8 equal ticks, lines from D make 8 equal slivers, each 3; :6 5 slivers glow, 5 × 3 = 15.
- traps:0 CDE red, 6 × 3 ÷ 2 = 9; :1 ABE red, 25; :2 a false E at the middle of AC (red dot), 24 ÷ 2 = 12; :3 real E, 5 : 3; :4 (10 + 6)/2 = 8, 8 × 8 = 64; :5 64 ÷ 4 = 16, then the four true areas filled in, 25 + 9 + 15 + 15 = 64.
- variant:0 off-scale figure, 12 and 8; :1 height 10, AED shaded "?", "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-sol:0 true figure, 12 : 8 = 3 : 2; :1 heights 6 (below E) and 4; :2 60 and 36; :3 60 - 36 = ?; :4 reveal 24.
- recap:0 5 : 3 on the first true figure; :1 ABD minus ABE; :2 BEC glows, then SignOff "Try the right-hand slice!".

## Traps
- A 9: triangle CDE (bank note). E 25: triangle ABE (bank note).
- B 12: E taken as the midpoint of AC. D 16: a quarter of 64.

**Thumb:** chip "AMC 8 Practice", hook "How much violet?" (last word red), off-scale figure with 10, 6, 8, AED violet. No heights at E, no areas.
