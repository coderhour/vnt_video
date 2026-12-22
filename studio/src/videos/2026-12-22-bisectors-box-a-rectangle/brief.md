# Builder brief: 2026-12-22-bisectors-box-a-rectangle

Question `amc_practice_amc10_mock_test_template:c2-086` (AMC 10, level 4). Parallelogram ABCD, AB = 10, BC = 6,
angle ABC = 60°; the four angle bisectors form a rectangle. **Answer: 4√3 (choice B, index 1).**
Variant: AB = 14, BC = 8, angle 60° → diagonal 6, sides 3 and 3√3, area **9√3**.
`verify.py` checks every number below (run it). 60 narration lines, `caption_digits: true`.
Hook pattern: which is bigger / guess first (is the rectangle more or less than 1/10 of the parallelogram? → more, exactly 2/15).
Sign-off: "You have got this!" → `<SignOff text="You have got this!" />` on recap line 2.
Title: "Parallelogram Bisectors Trap a Rectangle | AMC 10 Geometry". **Thumb hook: "More Than 1/10?"**

## Figure (math coords, y up) and screen mapping
Screen X = 380 + 80·x, Y = 740 − 80·y (stage above y 860; right panel x ≈ 1260–1880 for KaTeX rows).
| pt | math | screen | label offset |
|---|---|---|---|
| A | (0, 0) | (380, 740) | below-left |
| B | (10, 0) | (1180, 740) | below-right |
| C | (7, 3√3≈5.196) | (940, 324) | above-right |
| D | (−3, 5.196) | (140, 324) | above-left |
| R (D∩A bisectors) | (1.5, 2.598) | (500, 532) | left |
| P (A∩B) | (2.5, 4.330) | (580, 394) | up-left (only 70 px under DC: keep label clear of DC) |
| S (B∩C) | (5.5, 2.598) | (820, 532) | right |
| Q (C∩D) | (4.5, 0.866) | (740, 671) | below (70 px above AB) |
| E (A's bisector on DC) | (3, 5.196) | (620, 324) | above |
| G (C's bisector on AB) | (4, 0) | (700, 740) | below |
| H (foot of height from C) | (7, 0) | (940, 740) | below |

Bisector segments: A→P (passes R; AR = 3, AP = 5), B→P (passes S; BS = 3√3, BP = 5√3), C→Q (passes S; CS = 3, CQ = 5),
D→Q (passes R; DR = 3√3, DQ = 5√3). Rectangle R-P-S-Q: RP = QS = 2, PS = RQ = 2√3, diagonals RS = PQ = 4.
RS is truly horizontal (parallel to AB): fine to show. Diagonals RS and PQ meet at 60°, not 90°: don't draw them as perpendicular.
D's bisector hits AB at (6, 0), not G: don't extend D's bisector to AB in sol2 (it would look like it goes to G).
Triangle ADE is actually equilateral (AE = 6) and so is CBG; drawing it to scale is fine, narration only says isosceles.
Side labels: "10" under AB, "6" left of AD (and on BC), "60°" arc at B. Labels ≥ 48 px.

## Global rules
- Never show 4√3 as THE answer (highlighted, badge, area readout) before sol1-area line 3; choice chips in the question card are fine.
- Never show any rectangle side length (2, 2√3) before it is derived (sol1-legs 3 / sol1-area 2).
- The intro / question must not show the parallelogram's area, 30√3, 3√3 or a "more/less" verdict before sol1-guess lines 1–2.
- Never show RS = 4 before sol2-diag line 3 in solution 2 (solution 1 never shows the diagonal length).
- Captions: `caption_digits` turns "one tenth" into "1 tenth": override intro 0 and sol1-guess 2 captions to "1/10"; check
  "thirty-sixty-ninety" renders as "30-60-90" and "five root three" as "5√3"-style (add `captions` overrides where not).

## Scenes
- **intro** (figure from frame 0): full parallelogram, four bisector segments, rectangle RPSQ shaded green (#0cc281 ~35%).
  Line 0: a "1/10?" pill next to the rectangle, the shape outline pulses. Line 1: "MORE or LESS?" two chips. No numbers about area.
- **question**: question card (prompt text, KaTeX) + figure (smaller, right) with 10, 6, 60° labels; line 2 bisectors draw
  from each corner, rectangle fills; lines 3–4 choice row A–E (2√3, 4√3, 8, 6√3, 12), each chip lights as read.
- **asked**: line 0 highlight "10", "6", "60°"; line 1 two equal arcs at each corner (green tick marks) + "Area = ?" on the rectangle.
- **try1**: PauseCard, Countdown 5, question still visible.
- **sol1-angles**: line 0 row "∠A + ∠B = 180°"; line 1 arcs: 120° at A and C, 60° at B and D; line 2 split arcs: 60°+60° at A,
  30°+30° at B (C: 60/60, D: 30/30 dimmer); line 3 labels P, S, Q, R pop on the rectangle corners.
- **sol1-right**: line 0 shade triangle ABP (light purple); line 1 angles 60° at A, 30° at B, right-angle square at P;
  lines 2–3 a small reference 30-60-90 card on the right panel: longest side 2k, short leg k, long leg k√3.
- **sol1-legs**: line 0 labels AP = 5, BP = 5√3 along those segments (rows "AP = 10 ÷ 2 = 5", "BP = 5√3");
  line 1 shade triangle ADR (60° at A, 30° at D, right angle at R); line 2 "AR = 3" on segment AR;
  line 3 highlight segment RP on A's bisector, row "RP = 5 − 3 = 2".
- **sol1-area**: line 0 shade triangle BCS (30° at B, 60° at C, right angle at S), "BS = 3√3"; line 1 row "PS = 5√3 − 3√3";
  line 2 "= 2√3" and PS labelled; line 3 row "Area = 2 × 2√3 = 4√3"; line 4 Answer reveal "B: 4√3" (chime at line END).
- **sol1-guess**: line 0 dashed height from C to H (7, 0), triangle BCH with 60° at B, label "3√3"; line 1 row
  "Area = 10 × 3√3 = 30√3"; line 2 rows "30√3 ÷ 10 = 3√3", "4√3 > 3√3" and the intro's "MORE" chip turns green.
- **sol2-iso**: line 0 clean figure (bisectors from A, D only); line 1 extend A's bisector past P to E on DC;
  line 2 angle 60° at A (∠EAB) and the matching 60° at E (∠AED), parallel arrows on AB and DC; line 3 triangle ADE shaded,
  tick marks DA = DE = 6; line 4 D's bisector D→R, right-angle mark at R, tick marks AR = RE (midpoint).
- **sol2-diag**: line 0 C's bisector to G on AB, triangle CBG shaded, BG = 6 ticks, S = midpoint of CG (tick marks CS = SG);
  line 1 brackets AG = 4 and EC = 4 with rows "10 − 6 = 4"; line 2 outline parallelogram AGCE (purple), R and S dots pulse;
  line 3 draw RS (horizontal, green), label "4", parallel arrows matching AB.
- **sol2-finish**: line 0 rectangle back with RS as its diagonal, row "RS = 10 − 6"; line 1 60° arc at R between RP and RS;
  line 2 triangle RPS shaded, right angle at P, hypotenuse 4; line 3 rows "RP = 2", "PS = 2√3", "Area = 4√3" (no chime);
  line 4 a tip card "Bisectors in a parallelogram → subtract the sides".
- **traps**: one red card per choice, sums shown: line 0–2 "C: 4 × 2 = 8 ✗" (4 = diagonal, crossed as "not a side");
  line 3 "A: ½ × 2 × 2√3 = 2√3 ✗" with one triangle RPS shaded, then its twin RQS; line 4 "D: 3 × 2√3 = 6√3 ✗" with AR = 3 shown
  on the figure; line 5 "E: (2√3)² = 12 ✗" with a ghost square of side 2√3.
- **variant**: new parallelogram AB = 14, BC = 8, 60° (math coords A (0,0), B (14,0), C (10, 4√3), D (−4, 4√3);
  same mapping with scale ~75). Bisectors + rectangle drawn, "Area = ?".
- **try2**: PauseCard, Countdown 5, variant still visible.
- **variant-answer**: line 0 diagonal drawn, row "14 − 8 = 6"; line 1 "6 ÷ 2 = 3", "3√3" on the sides; line 2 "Area = 3 × 3√3 = 9√3" (chime).
- **recap**: line 0 isosceles triangle ADE flashes; line 1 "diagonal = AB − BC" card; line 2 SignOff "You have got this!".

## Thumb
ThumbFrame, chip "AMC 10 Practice", hook **"More Than 1/10?"** (96 px, dark text, "1/10" in purple #7b61ff), figure big on the right:
the parallelogram with its four bisector segments, rectangle shaded green, labels 10, 6, 60°. No area, no 4√3, no choices.
