# Builder brief: 2026-12-22-incircle-ratio-area

Question `amc_practice_amc10_mock_test_template:c2-135` (AMC 10, level 5): right triangle ABC, ∠C = 90°, AB = 29; incircle touches BC, CA, AB at D, E, F; AD, BE, CF meet at G with CG:GF = 29:35. Area?
Choices A 105, B 174, **C 210** (correct), D 240, E 420. Tangent lengths: from A x = 15, from B y = 14, from C r = 6 (the inradius); legs CA = 21, BC = 20. `verify.py` asserts every number below.
59 lines (~6:45). Hook pattern: **surprise** ("area = product of the two hypotenuse pieces", true for every right triangle, proved in sol2). Sign-off: "See you at the next one!" (`<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />` in recap).
No bank figure: draw it from the coordinates below.

## Figure (math coords, y up; to scale; reuse in every scene)
C = (0, 0), B = (20, 0), A = (0, 21). Incenter I = (6, 6), r = 6. D = (6, 0) on BC, E = (0, 6) on CA, F = (10.345, 10.138) on AB (AF = 15, FB = 14). G = (4.6875, 4.594).
Suggested screen mapping (28 px/unit, figure on the left): screen = (300 + 28·mx, 760 − 28·my) → C (300, 760), B (860, 760), A (300, 172), I (468, 592), circle radius 168, D (468, 760), E (300, 592), F (590, 476), G (431, 631). Equations go in a right panel x ≈ 960–1880.
- Checked: CG:GF on screen is truly 29:35 (G is NOT the circle's center: G sits inside the circle, about 2 units down-left of I; draw I as a small grey dot, labelled "center" only when sol1-pieces mentions it, and never call G the center).
- Legs 20 and 21 look almost equal: that is correct, but NEVER label the leg lengths, r = 6, x = 15, y = 14 before they are found (rules below). Right-angle mark at C always on.
- Labels A, B, C, D, E, F, G ≥ 48 px, placed outside the lines. Lengths shown as letters: x on segments AE and AF, y on BD and BF, r on CD and CE (same colour per letter: x primary #0cc281, y secondary #7b61ff, r orange/amber).

## Global rules
- Never show 6 as r before `sol1-solve` L1; never 14/15 before `sol1-solve` L2; never legs 20/21 before `sol1-solve` L3; no answer highlight / "C · 210" before `sol1-solve` L5 (chime at END of that line, one confetti beat). The 210 chip in the choice row is fine.
- In `sol1-solve` L2, x·y = 210 appears as an equation, not highlighted as the answer.
- Every spoken expression on screen at that moment as KaTeX (≥ 48 px, `\dfrac` for fractions): r(x+y), \dfrac{1}{x}, x y written as `xy`.
- Colours: traps #ef4343, correct #21c45d. Keep the stage above y ≈ 860 (captions). `caption_digits` is on.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: the figure (circle + touching point F, cevians not yet drawn). L0: the hypotenuse AB splits at F into two coloured bars (AF green, FB purple) with a pulse at F. L1: the two bars lift off into a row `▭ × ▭ = Area` (bars, no letters, no numbers), then the triangle's interior fills softly; small "every right triangle" tag.
**question** L0: question card top-right: full prompt text (KaTeX), figure gets labels A, B, C, AB = 29. L1: D, E, F dots pop on the words. L2: the three cevians AD, BE, CF draw in, G dot. L3: CG highlighted green, GF purple, ratio tag "CG : GF = 29 : 35" (full question visible by ~8–10 s). L4–L5: Choices row A 105, B 174, C 210, D 240, E 420, each lighting as read. L6: name line, no extra visual.
**asked** L0: chips "AB = 29" and "CG : GF = 29 : 35" marked (Mark sweep). L1: "legs ?", "radius ?" grey chips, goal chip "Area = ?" boxed.
**try1** pause card `<Countdown seconds={5}>`, figure + choices visible.

**sol1-pieces** (chapter "Solution 1: balance the corners"). L0: from A, two tangent segments AE and AF flash equal (tick marks). L1: label x on AE and AF; y on BD and BF. L2: grey center dot I + radii ID, IE; square CDIE shaded light with its 4 right-angle marks; label r on CD and CE. L3: AB brace "x + y = 29" (put this equation at the top of the right panel and keep it pinned).
**sol1-weights** L0: small seesaw icon: two weights on a beam, `weight × distance` equal on both sides. L1: weight blocks at A "1/x" and at B "1/y" (`\dfrac1x`, `\dfrac1y`). L2: AB as a beam on pivot F: rows `\dfrac1x · x = 1`, `\dfrac1y · y = 1`, a ✓ "balanced". L3: weight "1/r" at C; D gets the same check on BC (`\dfrac1y·y = \dfrac1r·r`), E on CA; then all three cevians glow and meet at G.
**sol1-ratio** L0: the A and B weights slide down along AB into F, F's block reads `\dfrac1x + \dfrac1y`. L1: segment CF as a seesaw beam with pivot G; C block "1/r", F block; G nearer C (heavier end) – show C's block slightly bigger. L2: row `\dfrac{CG}{GF} = \dfrac{\frac1x+\frac1y}{\frac1r}`. L3: row `= \dfrac{r(x+y)}{xy}` (show the in-between `\frac1x+\frac1y = \dfrac{x+y}{xy}` first). L4: `= \dfrac{29r}{xy}` (x+y swapped for 29, travelling from the pinned chip). L5: `\dfrac{29r}{xy} = \dfrac{29}{35}` → boxed `xy = 35r` (keep it pinned).
**sol1-pyth** L0: legs labelled `r + x` (CA) and `r + y` (BC). L1: row `(r+x)^2 + (r+y)^2 = (x+y)^2`. L2: expanded row `2r^2 + 2rx + 2ry + x^2 + y^2 = x^2 + 2xy + y^2`, the x² and y² terms struck with `\cancel` on BOTH sides; then the halved row `r^2 + rx + ry = xy`. L3: `r^2 + r(x+y) = xy` → `r^2 + 29r = xy` boxed.
**sol1-solve** L0: `35r = r^2 + 29r`. L1: divide by r: `35 = r + 29` → `r = 6` (r label on figure becomes 6). L2: `x + y = 29`, `xy = 210` → chips 14 and 15 (x = 15 at A, y = 14 at B on the figure). L3: legs `6 + 15 = 21` (CA), `6 + 14 = 20` (BC) labelled on figure. L4: `20^2 + 21^2 = 400 + 441 = 841 = 29^2` ✓. L5: `\dfrac{20 × 21}{2} = 210`, Answer chip **C · 210** (chime at end of line, confetti).

**sol2** (chapter "Solution 2: the area shortcut"). L0: the intro's `▭ × ▭ = Area` returns, now with x and y: `x · y = Area?` L1: two copies of the triangle form an (r+x) by (r+y) rectangle: "2 × Area = (r+x)(r+y)". L2: the rectangle splits into a 2×2 grid of r², rx, ry, xy cells; row `2·Area = r^2 + rx + ry + xy`. L3: "Area = r × half perimeter" (incircle with three radii to the sides, triangle split into three slices of height r). L4: `half perimeter = \dfrac{(r+x)+(r+y)+(x+y)}{2} = r + x + y`, row `Area = r^2 + rx + ry`. L5: subtract the rows: r², rx, ry cells fade, the xy cell stays → big `Area = xy` (green). L6: `Area = xy = 35r`. L7: `Area = r(r+29)` → `35 = r + 29`, `r = 6`, `35 × 6 = 210` ✓. L8: card "Only the area asked? Skip the legs."

**traps** (chapter "Common traps"), one red card each with its sum:
- A 105: `\dfrac{xy}{2} = \dfrac{210}{2} = 105` ✗ vs `Area = xy` ✓.
- B 174: `6 × 29 = 174` ✗ (radius × whole long side) vs `6 × 35 = 210` ✓ ("half perimeter = 35"; show `(20+21+29)/2 = 35`).
- E 420: `20 × 21 = 420` ✗ (no ÷2).
- D 240 (three lines): L3 "240 too big?" and `a^2 + b^2 = 841`; L4 `(a-b)^2 \ge 0 \Rightarrow 2ab \le 841`; L5 `Area = \dfrac{ab}{2} \le \dfrac{841}{4} = 210\tfrac14` and 240 (also 420) struck red as above the ceiling. Do not write 210.25 as a decimal in a spoken position; `210\tfrac14` matches the voice.
**variant** (chapter "Your turn: a variant"): card "Right triangle ABC, ∠C = 90°, AB = 20. The incircle touches the sides at D, E, F; AD, BE, CF meet at G, and CG : GF = 5 : 6. Area = ?" with a small figure of a 12–16–20 triangle WITHOUT any lengths but AB = 20 (math coords C (0,0), B (16,0), A (0,12); r = 4, I (4,4)). No choices.
**try2** pause card `<Countdown seconds={5}>`, variant visible.
**variant-sol** L0: `\dfrac{CG}{GF} = \dfrac{20r}{xy}`, `\dfrac56 = \dfrac{20}{24}`. L1: `xy = 24r`, `Area = xy = r(r+20)`. L2: `24 = r + 20 → r = 4`, `Area = 24 × 4 = 96` green; then legs `12, 16`: `\dfrac{12 × 16}{2} = 96` ✓ (labels 12 and 16 appear on the variant figure).
**recap** (chapter "Recap"): L0: card "Equal tangent pieces → weights → ratio" with the weighted figure small. L1: card "Right triangle: Area = x · y" (x, y coloured on the hypotenuse). L2: SignOff.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: **"Weigh the Corners?"** (no word shared with the title "CG:GF = 29:35. What's the Area? | AMC 10 Geometry").
Figure: the triangle big, incircle, the three cevians meeting at G; CG green and GF purple with "29" and "35" labels; three small weight blocks hanging at A, B, C marked "?". No area, no 210, no r = 6, no choices, no captions.

## Title / meta
Chosen: "CG:GF = 29:35. What's the Area? | AMC 10 Geometry" (49 chars) + thumb "Weigh the Corners?".
Considered: "Area = Two Pieces Multiplied? | AMC 10 Geometry" (+ "29 : 35 → ?"), "Three Lines, One Ratio, One Area | AMC 10 Geometry" (+ "Balance It?"), "Hypotenuse 29, Ratio 29:35: Area? | AMC 10 Geometry" (+ "Weigh the Corners?"), "Weigh the Corners to Find This Area | AMC 10 Geometry" (+ "Just One Ratio?"). Chosen wins: the problem's own numbers lead, short enough for the ~40-char feed, and the thumb adds the method promise; runner-up "Area = Two Pieces Multiplied?" matches the hook but hides that it is a contest problem.
meta.json description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter list.
