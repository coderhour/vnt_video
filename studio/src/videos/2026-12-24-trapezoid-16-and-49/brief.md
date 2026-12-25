# 2026-12-24-trapezoid-16-and-49 (amc_practice_amc8_geometry_template:c1-353)
**Answer:** 121, choice C (index 2). **Variant** (areas 9 and 25): 64.

**Prompt (verbatim):** The diagonals of trapezoid \(ABCD\) meet at \(E\), with \(AB\) parallel to \(DC\). Triangle \(DCE\) has area \(16\) and triangle \(ABE\) has area \(49\). What is the area of the trapezoid?
**Choices:** A 65, B 93, C 121, D 130, E 163

**Parent:** 2026-11-18-trapezoid-diagonals (TWIN: same four triangles). Reuse its figure helper, tints, matching-angle arcs, "same tip = same
height" highlights and trap cards. **Differences:** the crossing is E (not P); DC on top is the SHORT side; no side lengths are given, only two
areas, so drop the parent's lengths, heights and height solution; the scale 7/4 comes from the areas.

Colours: DCE green #0cc281, ABE violet #7b61ff, side triangles AED / BEC amber #f5a524, traps red #ef4343. Fractions as \dfrac, never 1.75.
Line numbers start at 0 in each scene.

## Figures (px, y down; A bottom-left, B bottom-right, C top-right, D top-left; diagonals AC and BD)
- **OFF-SCALE, intro to try1 and the Thumb:** A (160, 780), B (860, 780), C (730, 230), D (230, 230), E (492.5, 459.2). DC : AB = 5 : 7, so scaling
  up from 16 suggests 92 (nearest 93) and from 49 suggests 144 (nearest 130). Note "not drawn to scale" from question:2. The bank SVG is
  to scale (4 : 7): don't use its proportions before the pause.
- **TRUE, from sol1:0 (morph C and D):** C (660, 230), D (260, 230), E (478.2, 430). DC : AB = 4 : 7.
- **Variant, off-scale (variant, try2):** A (160, 780), B (860, 780), C (740, 330), D (240, 330). **Variant, true (variant-sol):**
  C (660, 330), D (240, 330), E (472.5, 498.8), DC : AB = 3 : 5.

## Not on screen before
- 7/4 or 4 : 7: sol1:5 / sol1:6. 28: sol1-sides:1. 121, or choice C lit: sol1-sides:4 (sum shows "= ?" on :3).
- 11 or the square picture: sol2:8. Variant 5/3, 15, 64: variant-sol (64 only on :3).

## Scenes
- intro:0 off-scale figure, 16 in DCE, 49 in ABE, "total = ?".
- question:0 full prompt card + choices at once; :1 parallel ticks on AB and DC; :2 E pulses, then DCE with 16, ABE with 49; :3 outline glows;
  :4 choices pulse in order; :5 name line.
- asked:0 four triangles tint in turn; :1 16 and 49 stay, "?" in AED and BEC. try1:0 pause card, 5 s.
- sol1 (parent `sol1-shape`):0 morph to the true figure, ghost of DCE turns 180° about E and grows onto ABE; :1 arcs: angle DCA = CAB, angle CDB = DBA;
  :2 vertical angles at E; :3 chip "ABE = DCE × scale" (sides); :4 base × s, height × s, "area × s × s"; :5 s × s = 49/16 = (7 × 7)/(4 × 4); :6 s = 7/4,
  AE = 7/4 × EC marked along AC.
- sol1-sides (parent `sol2`):0 AED and DCE lit, bases AE and EC thick, dashed perpendicular from D to AC; :1 16 × 7/4 = 28, 28 in AED; :2 BEC and DCE,
  bases BE and ED, perpendicular from C to BD, 28 in BEC; :3 16 + 28 + 28 + 49 = ?; :4 reveal 121, badge C (strong beat).
- sol2 (new):0 sides reset to "S?"; ADC outlined, then BDC; :1 base DC thick, two equal dashed heights from A and B up to line DC (extended);
  :2 DCE lifts out of both, AED and BEC remain, "="; :3 S in both, S/16 = AE/EC, tip D dot; :4 49/S = AE/EC, tip B dot; :5 S/16 = 49/S, S × S = 16 × 49;
  :6 4 × 4 × 7 × 7, regroup as (4 × 7) × (4 × 7), S = 28; :7 121, tick; :8 square cut 4 | 7 both ways, tiles 16, 28, 28, 49 in the triangles'
  colours; :9 11 × 11 = 121.
- traps:0 A: only 16 and 49 filled, 16 + 49 = 65; :1 B: one side filled, 65 + 28 = 93, the empty side pulses; :2 D: 2 × 65 = 130; :3 28 + 28 = 56,
  "not 65"; :4 E: 16 + 49 + 49 + 49 = 163; :5 AED and ABE lit, tip A, bases DE and EB on BD, DE < EB.
- variant:0 off-scale variant figure, parallel ticks; :1 9 in DCE, 25 in ABE, "total = ?", "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-sol:0 true variant figure, 25/9 = (5 × 5)/(3 × 3), scale 5/3; :1 9 × 5/3 = 15 in both sides; :2 9 + 15 + 15 + 25 = ?; :3 reveal 64;
  :4 square cut 3 | 5, 8 × 8 = 64.
- recap:0 DCE and ABE lit; :1 the two sides lit, "="; :2 SignOff "Draw your own trapezoid!".

## Traps
- A 65: only the two given areas (bank note).
- B 93: one side triangle instead of two (bank note).
- D 130: 65 doubled, as if the two sides matched top plus bottom.
- E 163: 49 for each side triangle (bank note).

**Thumb:** chip "AMC 8 Practice", hook "What's the total?" (last word red), off-scale figure with 16 and 49, "?" in the sides. No 28, no 121.
