# Build brief: 2026-12-28-corner-to-midpoint-double-layer

Question `amc_practice_amc10_geometry_template:c5-057` (AMC 10, level 4). Answer **105/2 = 52½** (third choice, index 2). Variant (sheet 24 wide, 36 tall, M the midpoint of CD) answer **330**.
Parent: `2026-12-14-fold-a-onto-m` (copy its Composition: same kind of fold, same labels P, Q, R, K, M). Script structure is close to `2026-12-28-two-layers-corner-to-top-edge` (same goal, side 18, point T; may not be built yet).
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
`\dfrac` never `\tfrac`, badge "AMC 10-style · Level 4". `caption_digits` is on, and `captions` writes halves as `7½`, `1½`; do the same on screen (`7\dfrac12` in KaTeX rows). No decimals.
Both pauses are `Countdown seconds={5}` with the question card visible. Chime at the END of sol1-answer L1 and variant-answer L5.

Prompt (verbatim): "Square sheet of paper \(ABCD\) has side length \(12\), and \(M\) is the midpoint of side \(\overline{CD}\). The sheet is folded once along a straight line so that corner \(A\) lands on \(M\). What is the area of the part of the folded sheet that is two layers thick?"
Choices, in order: \(45\), \(51\), \(\dfrac{105}{2}\), \(54\), \(72\). Show them as five value chips WITHOUT letters: A, B, C, D are corners of the square.

## What differs from the parent
- Side 12 and M the MIDPOINT (parent: 18, DM = 6). No "Flint".
- The goal is the **two-layer part** (flap minus overhang). The parent ADDS the overhang to the part that stayed; here it is TAKEN AWAY from the flap. The stayed area (90) is never used or shown.
- The parent draws the folded sheet, off scale, before the pause. Here the sheet stays **flat** until sol1, like the bank figure (square, dashed AM, 12), at exact scale.
- Sol 2 is new from L5 on (slant of PM, two bare corners, whole square minus three pieces). Traps, variant and recap are new.
- The parent's variant (side 24, midpoint, 366) is this square doubled: never reuse its numbers.
- Star visual: the doubled quadrilateral P M R Q in deep purple (`#7b61ff` ~45%). Overhang amber `#f5a524`; stayed sheet `#e8eef6`; flap pale purple ~20%.

## Not on screen too early
- Before sol1-crease: no crease, fold, flap shape, P, Q, R or K; no length but 12. DM = 6 not before sol1-crease L2.
- 54 as a result: not before sol1-area L1 (the choice chip may show). K and the amber piece: not before sol1-area L2. Overhang 1½: not before sol1-overhang L7.
- 105/2 or 52½ as a result, or a tick on its chip: not before sol1-answer L1 (L0 shows `54 - 1½ = ?`).
- Variant and try2: flat sheet, M and an arrow A to M only. 330 not before variant-answer L5 (L4 shows `384 - 54 = ?`).

## Figure coordinates (exact; maths y up; checked by verify.py)
Square, 45 px per unit, x = 220 + 45x, y = 800 - 45y:
A (0,0) = (220,800) · B (12,0) = (760,800) · C (12,12) = (760,260) · D (0,12) = (220,260) · M (6,12) = (490,260) · P (0,7.5) = (220,462.5) · Q (12,1.5) = (760,732.5) · R (12,4) = (760,620) · K (13.2,2.4) = (814,692).
Polygons: moved A B Q P (54) · flap P M K Q (54) · doubled P M R Q (52½) · overhang R K Q (1½, right angle at K) · bare corners P D M (13½) and M C R (24). 144 = 54 + 13½ + 24 + 52½.
Variant sheet, 15 px per unit, x = 220 + 15x, y = 800 - 15y:
A (0,0) = (220,800) · B (24,0) = (580,800) · C (24,36) = (580,260) · D (0,36) = (220,260) · M (12,36) = (400,260) · P (0,20) = (220,500) · Q (24,12) = (580,620) · R (24,27) = (580,395) · K (31.2,21.6) = (688,476).
Labels sit outside the sheet; M above CD; R and Q labels left of BC once the overhang shows. The main overhang is small (legs 90 and 67.5 px): zoom on it in sol1-overhang. Right panel from x ~ 900.
After the fold, the old place of A B Q P is empty table: dotted outline only, no paper fill.

## Scenes
- **intro**: flat square with corners, M (equal ticks on DM and MC), dashed AM and 12 from frame 0; a finger lifts corner A a little (curl only, no crease).
- **question**: full prompt card and chips from L0. L0 pulse 12 and M. L1 curved arrow A to M. L2 highlight the last sentence. L3 chips pulse as read. L4 nothing new.
- **asked**: flat figure plus a generic side-view icon: two sheets lying on each other, tag "2 layers". Don't draw the actual overlap.
- **try1**: question card, chips, flat figure, countdown.
- **sol1-crease**:
  - L0 fold line PQ dashed, no labels; a dot on it with equal ticked dashes to A and M.
  - L1 label P; AP = x, PM = x, PD = 12 - x.
  - L2 DM = 6, shade triangle PDM, right-angle mark at D.
  - L3 `x^2 = (12 - x)^2 + 6^2`.
  - L4 `x^2 = 144 - 24x + x^2 + 36` with both x^2 struck, `24x = 180`, `AP = 7\dfrac12`.
  - L5 label Q, BQ = y, right triangle ABQ, `QA^2 = 12^2 + y^2`.
  - L6 MC = 6, QC = 12 - y, right triangle MCQ, `QM^2 = 6^2 + (12 - y)^2`.
  - L7 `144 + y^2 = 36 + 144 - 24y + y^2` (144 and y^2 struck on both sides), `24y = 36`, `BQ = 1\dfrac12`.
- **sol1-area**:
  - L0 trapezoid ABQP in place, 7½ and 1½ marked parallel, `7\dfrac12 + 1\dfrac12 = 9`, 12 the distance between them.
  - L1 `\dfrac{9}{2} \times 12 = 54`, tag "flap".
  - L2 the flap flips over PQ (one flip about the crease, no sliding); K labelled; the piece past BC turns amber, tag "1 layer".
  - L3 `two layers = flap - overhang`; the doubled part turns deep purple.
- **sol1-overhang** (zoom on the right side from L4):
  - L0 PDM with 4½, 6, 7½ (PD, DM, PM); `(3, 4, 5) \times 1\dfrac12`. L1 right-angle mark at M between MP and MK, linked to old corner A.
  - L2 label R; three angles at M on line DC: teal DMP, 90, orange CMR; `teal + orange = 90`.
  - L3 PDM: angle at P is orange; MCR gets the same orange at M, teal at R; tag "same shape".
  - L4 PD (4½, the "3" side) pulses with MC = 6; `(3, 4, 5) \times 2`; CR = 8, MR = 10.
  - L5 MK = 12 (old AB), `12 - 10 = 2` (RK). L6 KQ = 1½ (old BQ), right-angle mark at K (old corner B).
  - L7 `\dfrac{2 \times 1\frac12}{2} = 1\dfrac12` (keep the inner half >= 48 px, or write `2 \times 1½ \div 2 = 1½`).
- **sol1-answer**: L0 `54 - 1½ = ?`, amber triangle snips off. L1 `= 52½`, then `= \dfrac{105}{2}` as its own row; the 105/2 chip turns green.
- **sol2** (exact square on a light unit grid, flap hidden at first):
  - L0 6 right, 12 up from A to M. L1 middle (3, 6), right-angle mark. L2 the step (1 right, 2 up) turns clockwise to (2 right, 1 down).
  - L3 from (3, 6): 3 left, 1½ up to P at height 7½. L4 9 right, 4½ down to Q at height 1½; tag "flap 54".
  - L5 a step arrow 4 right, 3 up lies along PM (PM is 1½ of these steps, so it runs a little short of M); it turns clockwise to 3 right, 4 down (flap corner is square).
  - L6 two of those steps from M: (9, 8), (12, 4) = R; 6 right, 8 down; CR = 8.
  - L7 whole square outline, 144; ABQP drawn as an empty dotted hole, 54.
  - L8 the bare corners light up: `\dfrac{6 \times 4½}{2} = 13½` on PDM, `\dfrac{6 \times 8}{2} = 24` on MCR.
  - L9 `144 - 54 - 13½ - 24 = 52½`, the doubled part deep purple. L10 pill "points on a grid: use steps".
- **traps** (one red card per value; voiced card at full opacity; strike the idea, not a true equation):
  - L0 54: whole flap, amber piece still on. L1 51: `54 - 3`, two amber pieces `1½ + 1½ = 3`.
  - L2 72: `144 \div 2`; the crease drawn with the center dot (6, 6) = (490, 530) clearly ABOVE it (the crease is at height 4½ there).
  - L3 45: triangle A B P (red crease from P to B), `\dfrac{12 \times 7½}{2} = 45`; the true Q beside it.
- **variant**: flat 24 by 36 sheet. L0 24 and 36. L1 M with equal ticks, arrow A to M. L2 the question. No choices. **try2**: same card.
- **variant-answer**:
  - L0 AP = 20, BQ = 12 with rows `x^2 = (36 - x)^2 + 12^2` and `24^2 + y^2 = 12^2 + (36 - y)^2`.
  - L1 `\dfrac{20 + 12}{2} \times 24 = 384`. L2 PDM: DM = 12, PD = 16, PM = 20; MCR: MC = 12 (matches PD), CR = 9, MR = 15; chip `x \dfrac34`.
  - L3 MK = 24 (old AB), `24 - 15 = 9` (RK). L4 KQ = 12 (old BQ), `\dfrac{9 \times 12}{2} = 54`, `384 - 54 = ?`. L5 `= 330`.
  - The variant's overhang is 54, the same number as the main flap: a coincidence, so always label it "overhang".
- **recap**: L0 folded square, doubled part purple, amber piece snipped, text "two layers = flap - overhang". L1 K pulses. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
54: whole flap (bank) · 51: overhang taken away twice (bank) · 72: half of 144 (bank) · 45: flap as triangle ABP (ours, "you'd get if"). All checked in verify.py.

## Thumb
Chip "AMC 10 Practice", hook **"Corner to Midpoint"** ("Midpoint" red; no word shared with the title). Figure: the flat square, big, 12, M with ticks, curved arrow A to M. No crease, no K, no 105/2.

## As built
- Figure shown at scale 45 px/unit in every main scene, origin y = 770 (not 800), so the "12" / "24" label sits below AB; B letter 22 px lower than A/C/D.
- sol1-overhang has no zoom (it slid under the chapter pill). Overhang labels 1½ on KQ at L6, area row at L7.
- Traps: figure changes per card (flap + amber, duplicated amber piece, centre dot above crease, red triangle ABP + true crease). Trap rows are plain HTML text (1½ etc.).
- Pause 1 card at x=960, figure scale 30; asked scene icon (two stacked sheets) + "2 layers" tag sit under the choice chips.
