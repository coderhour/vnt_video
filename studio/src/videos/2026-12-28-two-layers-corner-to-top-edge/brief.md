# Build brief: 2026-12-28-two-layers-corner-to-top-edge

Question `amc_practice_amc10_geometry_template:c1-866` (AMC 10, level 4). Answer **120** (first choice, index 0). Variant (sheet 14 wide, 16 tall, DT = 8) answer **85**.
Parent: `2026-12-14-fold-a-onto-m` (same square and fold). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` for fractions, badge "AMC 10-style · Level 4". `caption_digits` is on.
Both pauses are `Countdown seconds={5}` with the question card visible. Chime at the END of sol1-answer L1 and variant-answer L5.

Prompt (verbatim): "Square \(ABCD\) has side length \(18\). Point \(T\) is on side \(CD\) with \(DT=6\). The paper is folded so that corner \(A\) lands on \(T\). What is the area of the region where the paper is two layers thick?"
Choices, in order: \(120\), \(126\), \(132\), \(144\), \(162\). Show them as five value chips WITHOUT letters: A, B, C, D are corners of the square here.

## What differs from the parent
- The point on CD is **T** (parent: M). Replace every M label. No "Flint".
- The question is the **two-layer region** (flap minus overhang = 120), not the area of the folded shape. The parent ADDS the overhang; here it is TAKEN AWAY. Never show 204 or `198 + 6`.
- The answer chip is the FIRST one. Solution 2 has new lines L5-L9 (two bare corners). Traps, variant, recap are new.
- The parent draws the folded sheet, off scale, before the pause. Here the sheet stays **flat** until sol1 (like the bank figure), at exact scale.
- The star visual is the doubled quadrilateral P T R Q (deep purple `#7b61ff` ~45%). Overhang amber `#f5a524`; stayed sheet `#e8eef6`; flap pale purple ~20%.

## Not on screen too early
- Before sol1-crease: no crease, fold, flap shape, P, Q, R or K, no lengths but 18 and 6. The bank figure is flat too.
- 126 as a result: not before sol1-area L1 (the choice chip may show). K and the amber piece: not before sol1-area L2. Overhang 6: not before sol1-overhang L5.
- 120 as a result, or a tick on its chip: not before sol1-answer L1 (L0 shows `126 - 6 = ?`).
- Variant and try2: flat sheet, T and an arrow A to T only. 85 not before variant-answer L5 (L4 shows `91 - 6 = ?`).

## Figure coordinates (exact; maths y up)
Square, 30 px per unit, x = 220 + 30x, y = 800 - 30y:
A (0,0) = (220,800) · B (18,0) = (760,800) · C (18,18) = (760,260) · D (0,18) = (220,260) · T (6,18) = (400,260) · P (0,10) = (220,500) · Q (18,4) = (760,680) · R (18,9) = (760,530) · K (20.4,7.2) = (832,584).
Polygons: moved A B Q P (126) · stayed P D C Q (198) · flap P T K Q (126) · doubled P T R Q (120) · overhang R K Q (6, right angle at K) · bare corners P D T (24) and T C R (54).
Variant sheet, 32 px per unit, x = 220 + 32x, y = 800 - 32y:
A (0,0) = (220,800) · B (14,0) = (668,800) · C (14,16) = (668,288) · D (0,16) = (220,288) · T (8,16) = (476,288) · P (0,10) = (220,480) · Q (14,3) = (668,704) · R (14,8) = (668,544) · K (16.4,4.8) = (744.8,646.4).
T is NOT the middle of CD in the variant (TC = 6). Labels sit outside the sheet; T above CD; R and Q labels left of BC once the overhang shows. Right panel from x ~ 900.
After the fold, the old place of A B Q P is empty table: dotted outline only, no paper fill.

## Scenes
- **intro**: flat square with corners, T, 18 and 6 from frame 0; a finger lifts corner A a little (curl only, no crease). On "two layers thick" a small side-view icon of two stacked sheets.
- **question**: full prompt card and chips from L0. L0 pulse 18, T and 6. L1 curved arrow A to T. L2 highlight the last sentence. L3 chips pulse as read. L4 nothing new.
- **asked**: flat figure plus a generic side-view icon: two sheets lying on each other, tag "2 layers". Do not draw the actual overlap.
- **sol1-crease**:
  - L0 fold line PQ dashed, no labels; a dot on it with equal ticked dashes to A and T.
  - L1 label P; AP = x, PT = x, PD = 18 - x.
  - L2 shade triangle PDT, right-angle mark at D, hypotenuse PT.
  - L3 `x^2 = (18 - x)^2 + 6^2`.
  - L4 `x^2 = 324 - 36x + x^2 + 36` with both x^2 struck, `36x = 360`, `AP = 10`.
  - L5 label Q, BQ = y, right triangle ABQ, `QA^2 = 18^2 + y^2`.
  - L6 TC = `18 - 6 = 12`, QC = 18 - y, right triangle TCQ, `QT^2 = 12^2 + (18 - y)^2`.
  - L7 `324 + y^2 = 144 + 324 - 36y + y^2` (324 and y^2 struck on both sides), `36y = 144`, `BQ = 4`.
- **sol1-area**:
  - L0 trapezoid ABQP in place, 10 and 4 marked parallel, 18 the distance between them.
  - L1 `\dfrac{10 + 4}{2} \times 18 = 126`, tag "flap".
  - L2 the flap flips over PQ (one flip about the crease, no sliding); K labelled; the piece past BC turns amber, tag "1 layer".
  - L3 `two layers = flap - overhang`; the doubled part turns deep purple.
- **sol1-overhang** (zoom on the top right):
  - L0 PDT with 6, 8, 10 (PD = 8, DT = 6, PT = 10); right-angle mark at T between TP and TK.
  - L1 label R; three angles at T on line DC: teal DTP, 90, orange CTR; `teal + orange = 90`.
  - L2 PDT: angle at P is orange; TCR gets the same orange at T, teal at R; tag "same shape".
  - L3 PD = 8 to TC = 12, chip `x 1\dfrac{1}{2}`; `6 x 1 1/2 = 9` (CR), `10 x 1 1/2 = 15` (TR).
  - L4 TK = 18 (old AB), `18 - 15 = 3` (RK).
  - L5 KQ = 4 (old BQ), right-angle mark at K (old corner B), `\dfrac{3 \times 4}{2} = 6`.
- **sol1-answer**: L0 `126 - 6 = ?`, amber triangle snips off. L1 `= 120`, the 120 chip turns green.
- **sol2** (exact square on a light unit grid, flap hidden at first):
  - L0 6 right, 18 up from A to T. L1 middle (3, 9), right-angle mark. L2 the step (1 right, 3 up) turns clockwise to (3 right, 1 down).
  - L3 crease grows from (3, 9): 3 left, 1 up to P at height 10; 15 right, 5 down to Q at height 4.
  - L4 stayed trapezoid, PD = 8, QC = 14, `\dfrac{8 + 14}{2} \times 18 =`. L5 `= 198`; the flap lies on it, the two bare corners flash.
  - L6 P to T as two steps of 3 right, 4 up; one step turns clockwise to 4 right, 3 down (flap corner is square).
  - L7 three steps from T: (10,15), (14,12), (18,9) = R; 12 right, 9 down; CR = 9.
  - L8 `\dfrac{6 \times 8}{2} = 24` on PDT, `\dfrac{12 \times 9}{2} = 54` on TCR. L9 `198 - 24 - 54 = 120`. L10 pill "points on a grid: use steps".
- **traps** (one red card per value; voiced card at full opacity):
  - L0 126: whole flap, amber piece still on. L1 132: `126 + 6`. L2 144: `\dfrac{10 + 6}{2} \times 18`, the 6 in red, true BQ = 4 beside it.
  - L3 162: `324 \div 2`, a small square folded exactly in half. L4 cards 132, 144, 162 against a bar for the flap, 126.
- **variant**: flat 14 by 16 sheet; L0 14 and 16; L1 T, 8, arrow A to T; L2 the question. No choices. **try2**: same card.
- **variant-answer**:
  - L0 AP = 10, BQ = 3 with rows `x^2 = (16 - x)^2 + 8^2` and `14^2 + y^2 = 6^2 + (16 - y)^2`.
  - L1 `\dfrac{10 + 3}{2} \times 14 = 91`. L2 PDT: PD = 6, DT = 8, PT = 10; `TC = 14 - 8 = 6`; TCR matches it (TC = 6, CR = 8, TR = 10).
  - L3 TK = 14 (old AB), `14 - 10 = 4` (RK). L4 KQ = 3, `\dfrac{4 \times 3}{2} = 6`, `91 - 6 = ?`. L5 `= 85`.
- **recap**: L0 folded square, doubled part purple, amber piece snipped, text "two layers = flap - overhang". L1 `<SignOff start={at(scene, 1, 0.1)} text="You have got this!" />`.

## Traps in one line each
126: whole flap · 132: overhang added · 144: BQ taken as 6 · 162: half of 324. Only the 126 story comes from the bank; the rest are "what you'd get if", checked in verify.py.

## Thumb
Chip "AMC 10 Practice", hook **"Two Layers Where?"** ("Where?" red; no word shared with the title). Figure: the flat square, big, 18 and 6, T, curved arrow A to T. No crease, no K, no 120.

## As built
Composition.tsx follows this brief; deviations: sol1-crease puts the "18" label at x = 13 (so the QA dashed line does not cross it); the equation `324 + y^2 = 144 + 324 - 36y + y^2` is shown on two lines (too wide for the panel); traps L4 shows bars 126 (flap) vs 132 / 144 / 162; Thumb hook lines "Two Layers" / "Where?".

After review: angle P is orange like angle CTR; sol2's stairs turn into a straight crease; rows with the A to T steps on the right; the snipped overhang really disappears; traps cards re-spaced; try2 repeats the givens.
