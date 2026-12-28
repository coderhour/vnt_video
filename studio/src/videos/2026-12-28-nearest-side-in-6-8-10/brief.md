# Build brief: 2026-12-28-nearest-side-in-6-8-10

Question `amc_practice_amc10_mock_test_template:c1-458` (AMC 10, level 4). Answer **B = 5/12** (index 1). Variant (legs 8, 15, hypotenuse 17; nearest the leg of length 8) answer **1/5**.
Parent (TWIN): `2026-12-22-closer-to-hypotenuse` (3-4-5 triangle). This triangle is the same shape at twice the size, so the parent's figure code works at half the px per unit.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px with `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A right triangle has legs \(6\) and \(8\). A point \(P\) is chosen at random inside it. What is the probability that \(P\) is closer to the hypotenuse than to either leg?"
Choices: A \(\frac{1}{3}\), B \(\frac{5}{12}\), C \(\frac{1}{2}\), D \(\frac{7}{12}\), E \(\frac{2}{3}\).

## What differs from the parent (leftover check)
- Labels 6, 8, 10 (not 3, 4, 5); whole area 24 (not 6); r = 2 (not 1); area of ABI = 10 (not 5/2); tangent segments `6-r`, `8-r`; slices 10 : 8 : 6 out of 24.
- The prompt does NOT give the hypotenuse or corner names: no 10 and no A, B, C before the new scene `sol1-setup`. The random point is called P.
- Answer letter B (parent C). No 1/4 choice here; E is 2/3. Letters: A 1/3, B 5/12, C 1/2, D 7/12.
- New line sol2-answer L2: 24 is both the perimeter and the area. New variant (8-15-17, nearest the SHORT leg). Sign-off "Happy solving!".

## Figure (maths coords, y up, to scale; screen = (260 + 70·mx, 760 − 70·my))
- C (0,0) → (260,760), right-angle mark. B (8,0) → (820,760). A (0,6) → (260,340). Labels: 6 on CA (left), 8 on CB (bottom), 10 on AB.
- Incenter I (2,2) → (400,620); incircle radius 2 → 140 px. Touch points: CA (0,2) → (260,620); CB (2,0) → (400,760); AB (3.2,3.6) → (484,508).
- Creases stop at I. Faint dashed extensions, if any: from A to (3,0) → (470,760); from B to (0,8/3) → (260,573).
- Fold demo: P0 (0.9,4.2) → (323,466), on the crease, 0.9 from both AC and AB. Step-off P1 (1.5,4.0) → (365,480): 0.7 from AB, 1.5 from AC.
- Medians (traps only): G (8/3,2) → (447,620); midpoints AB (4,3) → (540,550), CB (4,0) → (540,760), CA (0,3) → (260,550).
  G and I are at the same height, 47 px apart: G red with its lines, I a small grey ghost dot.
- Raindrop (3.2,2.0) → (484,620), on no crease.
- Variant: 44 px/unit from C (260,760): B (15,0) → (920,760), A (0,8) → (260,408). Incenter (3,3) → (392,628), r = 3 → 132 px. The leg of length 8 is the LEFT side; 15 is the bottom.
- Right panel for equations: x 960-1880. Colours: AB slice primary, CB slice secondary, CA slice amber, traps red, correct green.

## Not on screen too early
- 10 as a side not before sol1-setup L1. Circle not before sol1-region L3; labelled only "r" until sol1-r L5 (`r = 2`).
- In sol1 shade only ABI, from sol1-region L2. The three slices not before sol2-slices L1.
- 10/24 and a highlighted 5/12 not before sol1-answer L1; badge "B · 5/12" at L2. The 5/12 choice chip is fine.
- Variant: 1/5 not before variant-sol L1, r = 3 not before L2.

## Scenes
- **intro**: L0 triangular garden with three fences from frame 0, a raindrop falls on the raindrop point. L1 three dashed distance lines to the fences, "?" at the longest. No numbers.
- **question**: L0 clean figure, legs 6 and 8, right-angle mark, full question card. L1 the dot, labelled P. L2 highlight "closer to the hypotenuse than to either leg". L3 choices A, B, C as read; L4 D, E. L5 name line, no change.
- **asked**: L0 chip "random point = compare areas". L1 `\dfrac{6\cdot 8}{2}=24`, whole triangle tinted. L2 `P=\dfrac{\text{area closer to the hypotenuse}}{24}`, both legs pulse on "BOTH" (write "probability" rather than `P`, which is the point here).
- **try1**: pause card.
- **sol1-setup** (new): L0 labels A, B, C appear, right-angle mark at C pulses. L1 `6^2+8^2=36+64=100=10^2`, then the label 10 on AB.
- **sol1-fold**: L0 dim CB, highlight AB and AC. L1 AC swings onto AB, crease A→I, "angle bisector". L2 P0 with two equal perpendicular ticks. L3 it steps to P1: AB tick shorter and green, AC tick longer and grey. Call the dot nothing (not P).
- **sol1-region**: L0 crease B→I. L1 tint the AB side of both creases. L2 shade ABI, label I. L3 three equal perpendicular ticks, then the circle, "incenter".
- **sol1-r**: L0 r from I to AB, base AB = 10. L1 the r by r square C, (2,0), I, (0,2). L2 equal tick marks on the two tangent segments from A, then the two from B. L3 labels `6-r` twice, `8-r` twice. L4 `(6-r)+(8-r)=10`. L5 `14-2r=10`, `2r=4`, `r=2`.
- **sol1-answer**: L0 `\dfrac{10\cdot 2}{2}=10`. L1 `\dfrac{10}{24}=\dfrac{5}{12}`. L2 badge B · 5/12, chime at the end.
- **sol2-slices**: L0 creases from A, B and C to I. L1 shade the slices. L2 bases in matching colours. L3 three equal r ticks. L4 bar of 24 equal blocks: 10 green, 8 purple, 6 amber.
- **sol2-answer**: L0 `\dfrac{10}{10+8+6}=\dfrac{10}{24}`. L1 `=\dfrac{5}{12}`, pill "no r needed". L2 two chips "perimeter 24" and "area 24", then `\text{area}=\dfrac{r\cdot\text{perimeter}}{2}=\dfrac{2\cdot 24}{2}=24`. L3 rule card `\dfrac{\text{that side}}{\text{perimeter}}`.
- **traps**: L0 card D, CB and CA slices outlined red. L1 card A, CB slice. L2 lines from each corner to the opposite side's middle, meeting at G. L3 G's three distance ticks, visibly different lengths. L4 card E, AB and CA slices together. L5 card C. End: check on B.
- **variant**: L0 the 8-15-17 triangle. L1 highlight the left leg (8). **try2**: pause card.
- **variant-sol**: L0 `8+15+17=40`. L1 `\dfrac{8}{40}=\dfrac{1}{5}`, slice C-A-I shaded. L2 `(8-r)+(15-r)=17`, `23-2r=17`, `r=3`, circle. L3 `\dfrac{8\cdot 3}{2}=12`. L4 `\dfrac{8\cdot 15}{2}=60`. L5 `\dfrac{12}{60}=\dfrac{1}{5}`, chime at the end.
- **recap**: L0 the 6-8-10 figure with its three slices and I. L1 `\dfrac{\text{side}}{\text{perimeter}}`. L2 `<SignOff text="Happy solving!" />`.

## Trap-card sums
D 7/12: `\dfrac{8+6}{24}=\dfrac{7}{12}` "NOT nearest AB" · A 1/3: `\dfrac{8}{24}=\dfrac13` "nearest CB"; also 3 equal slices from the medians · E 2/3: `\dfrac{10+6}{24}=\dfrac{16}{24}=\dfrac23` "added CA's slice" · C 1/2: a guess, `\dfrac{5}{12}<\dfrac{6}{12}`.

## Thumb
Chip "AMC 10 Practice", hook **"Where Will It Land?"** ("Land?" red). Figure: the big right triangle, legs 6 and 8, right-angle mark, one raindrop inside with three dashed distance lines. No 10, no slices, no incenter, no 5/12, no choices.

## As built
Scenes follow the plan above. Differences: the choice row is wider/larger in try1 (card x=600 w=800); sol2-answer shows `area = r·24/2 = 2·24/2 = 24` in one row; creases-to-medians in traps L2 (G with its ticks in L3). Variant card at y=120 and its eqs start at y=110.
Review pass: asked L2 puts the fraction on its own row; I is drawn in sol1-r; the variant's `r=3` box sits right of `23-2r=17`. The card and all choices slide in at frame 200 of the intro and each choice is ringed as it is read.
