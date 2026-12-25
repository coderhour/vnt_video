# 2026-12-24-trapezoid-4-over-12 (amc_practice_amc8_mock_test_template:c2-922)
**Answer:** 48, choice D (index 3). **Variant** (AB 2, DC 8, area 2) 50.

**Prompt (verbatim):** In trapezoid \(ABCD\), \(AB\) is parallel to \(DC\), \(AB = 4\) and \(DC = 12\). The diagonals cross at \(P\). Triangle \(ABP\) has area \(3\). What is the area of the trapezoid?
**Choices:** A 36, B 39, C 42, D 48, E 60

**Parent:** 2026-11-18-trapezoid-diagonals (TWIN: 4, 10, area 8 there). Reuse its `sol1-shape`, `sol2`, `sol1`/`sol1-area` scenes in the order given here. **Differences:** AB is the TOP side here (the parent has it at the bottom), so the figure is upside down; the pieces come first, the height second; scale 3, not 2 1/2.
Colours: outline #333, green #0cc281, violet #7b61ff, amber #f5a524, traps red #ef4343. Px, y down. Fractions as \dfrac, never decimals. Line numbers start at 0 in each scene.
ABP green, CDP violet, ADP and BCP amber.

## Figures (A top-left, B top-right, C bottom-right, D bottom-left; diagonals AC, BD)
- **OFF-SCALE, intro to try1, and the Thumb:** A (360,300), B (660,300), C (800,700), D (200,700), P (506.7,433.3). DC : AB = 2 : 1, so rulers suggest 27, 32 and 72. Note "not drawn to scale"
  from question:1. The bank SVG is to scale: don't use it before the pause.
- **TRUE, 60 px a unit, from sol1:0 (morph):** A (360,380), B (600,380), C (870,740), D (150,740), P (487.5,470).
- **Variant off-scale (variant, try2):** A (400,340), B (580,340), C (730,760), D (280,760), P (494.3,460).
- **Variant true, 50 px a unit (variant-sol):** A (430,280), B (530,280), C (700,780), D (300,780), P (484,380).

## Not on screen before
- Scale 3: sol1:3. 27: sol1:5. 9: sol1-sides:1. 48 or choice D lit: sol1-sides:4 (sum shows "= ?" on :3). Heights 1 1/2, 4 1/2, 6: sol2:2 to :4. Variant 8 and 32: variant-sol:1; 50: variant-sol:3.

## Scenes
- intro:0 off-scale figure, 3 in ABP, "total = ?".
- question:0 title card; :1 labels 4 and 12, parallel ticks; :2 dot P, 3 in ABP; :3 outline glows; :4 choices pulse in order; :5 name line.
- asked:0 four triangles tint in turn; :1 3 stays, "?" in the other three. try1:0 pause card, 5 s.
- sol1:0 morph to true, a ghost of ABP turns 180° about P and grows onto CDP; :1 arcs CAB = ACD and ABD = BDC; :2 opposite angles at P; :3 12/4 = 3, "sides × 3"; :4 base × 3, height × 3,
  "area × 3 × 3"; :5 3 × 3 × 3 = 27 in CDP.
- sol1-sides:0 ADP and ABP lit, bases PD and BP thick, perpendicular from A to BD; :1 3 × 3 = 9 in ADP; :2 BCP and ABP, bases PC and AP, perpendicular from B to AC, 9 in BCP;
  :3 3 + 9 + 9 + 27 = ?; :4 reveal 48, badge D (strong beat).
- sol2:0 areas fade, height bar "?"; :1 ABP, base 4, area 3; :2 1/2 × 4 = 2, 2 × h = 3, h = 1 1/2 above P on the bar; :3 3 × 1 1/2 = 4 1/2 below P; :4 1 1/2 + 4 1/2 = 6;
  :5 formula; :6 (4 + 12)/2 = 8, 8 × 6 = 48, tick.
- traps:0 A: ACD red, 12 × 6 ÷ 2 = 36, ABC empty; :1 B: 3 + 9 + 27 = 39, one side empty; :2 C: 6 in both sides, 3 + 6 + 6 + 27 = 42; :3 "+ 3" crossed out, "× 3"; :4 E: 15 in both sides,
  3 + 15 + 15 + 27 = 60; :5 3, 9, 27 with "× 3" arrows.
- variant:0 off-scale figure, 2 and 8; :1 area 2 in ABP, "total = ?", "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-sol:0 true figure, 8/2 = 4; :1 8 in both sides, 2 × 4 × 4 = 32; :2 2 + 8 + 8 + 32 = ?; :3 reveal 50; :4 height bar 2 and 8, total 10; :5 (2 + 8)/2 = 5, 5 × 10 = 50.
- recap:0 ABP and CDP lit; :1 "12/4 = 3", then "side piece × 3, big piece × 3 × 3" on the first figure; :2 ADP and BCP glow, SignOff "Happy drawing!".

## Traps
- A 36: only triangle ACD, ABC left out.
- B 39: one side triangle missing (bank note).
- C 42: adding 3 for each side triangle instead of multiplying (6 each).
- E 60: side triangles taken as 15, halfway from 3 to 27.

**Thumb:** chip "AMC 8 Practice", hook "Just one clue?" (last word red), off-scale figure with 4, 12 and 3, "?" in the other pieces. No 9, 27, 48.
