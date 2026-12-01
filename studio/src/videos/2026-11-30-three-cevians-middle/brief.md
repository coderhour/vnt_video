# Builder brief: 2026-11-30-three-cevians-middle

Question `amc_practice_amc10_mock_test_template:c4-074` (AMC 10, level 5). Answer **12 (choice C)**. Variant answer **10**.
`verify.py` checks everything below (exact fractions). `narration.json` = 58 lines. Hook: trap-first (20).
Choices on screen as A 8, B 10, C 12, D 15, E 20 (KaTeX, >= 48 px).

## Figures

**Main figure (bank SVG scaled x3.4, offset (60,20))**: screen px, y down.
A(400,122) B(196,700) C(1012,700); D(604,700) midpoint of BC; E(808,507.3) on CA, 1/3 of the way from C;
F(349,266.5) on AB, 1/4 of the way from A. Cevians AD, BE, CF.
Crossings: P = AD∩BE (563.2,584.4), Q = BE∩CF (746.8,526.6), R = CF∩AD (481.6,353.2).
Shaded triangle PQR. Right panel from x ~ 1080 for rows. Nothing special-looking (AD not perpendicular to BC; PQR not isosceles-looking). OK.
Side marks: two equal tick marks on BD and DC; CE cut into 1 piece + EA into 2 equal pieces (small ticks dividing CA into thirds); AF 1 piece + FB 3 pieces (ticks dividing AB into quarters).

**Grid figure (Solution 2)**: maths plane, y up, 1 unit = 32 px, origin B at screen (180,780): px = (180+32x, 780-32y).
A(0,20)->(180,140), B(0,0)->(180,780), C(10,0)->(500,780), D(5,0)->(340,780), F(0,15)->(180,300),
E(20/3,20/3)->(393.3,566.7), P(4,4)->(308,652), Q(6,6)->(372,588), R(2,12)->(244,396). Light grid every unit, axis labels at 5,10 / 5,10,15,20.
It is a right triangle on purpose (the narration says we picked an easy one). For the box step, zoom (scale ~2) on box x 2..6, y 4..12.

## Scenes

- **intro** (figure from frame 0, shaded PQR): line 0 big red "20?" chip + red X; line 1 briefly flash-outline the corner triangle AEF (dashed red), no number on it, then fade back to shaded PQR. (AEF really is 20; CDE is also 20 but show only AEF.)
- **question**: full question card + figure by ~8 s; choices row. Highlight D's ticks on line 2, E ratio "CE:EA = 1:2" on line 2, "AF:FB = 1:3" on line 3; draw the three cevians and shade PQR on line 4.
- **asked**: line 0 show BD = DC ticks and CE = 1/3 CA; line 1 AF = 1/4 AB; goal chip "Area of shaded = ?" (no number). Keep "Area 120" label in the triangle.
- **try1**: pause card, Countdown seconds=5, question and figure visible.
- **sol1-plan**: line 0 label P, Q, R at the crossings (labels >= 48 px, placed outside the shaded triangle where possible: P below-left, Q right, R left). Line 1 tint ABP (secondary purple), BCQ (orange/amber), CAR (blue) one by one. Line 2 all three tints + green PQR, show they tile ABC. Line 3 row: `\text{shaded} = 120 - [ABP] - [BCQ] - [CAR]`.
- **sol1-abp**: seesaw idea: weights as round badges on the vertices. Line 1 B=2, C=2 (badges), line 2 show E balancing C (1 piece) and A (2 pieces), line 3 A=1, D=4 (badge at D = 2+2). Line 4 seesaw along AD: A(1)...P...D(4), AP:PD = 4:1 (5 equal segments along AD, 4 on A side). Line 5 "AP = 4/5 AD". Line 6 highlight ABP and ABD sharing tip B (both outlined, base on AD bold). Line 7 rows `[ABD] = \tfrac12 \cdot 120 = 60`, `[ABP] = \tfrac45 \cdot 60 = 48`. Keep 48 on screen (tag on ABP).
- **sol1-bcq**: clear old badges, fresh set (say "new weights" visually: badge colour change). Line 1 F balancing A (1 piece) and B (3 pieces): A=3, B=1. Line 2 C=6. Line 3 E=9 (=3+6), BQ:QE = 9:1 (10 ticks along BE). Line 4 rows `[BCE] = \tfrac13 \cdot 120 = 40`, `[BCQ] = \tfrac{9}{10}\cdot 40 = 36`; tag 36 on BCQ.
- **sol1-car**: fresh badges B=1, C=1, A=3, F=4 (=1+3) on line 1; line 2 CR:RF = 4:1 along CF; line 3 rows `[CAF] = \tfrac14\cdot 120 = 30`, `[CAR] = \tfrac45 \cdot 30 = 24`; tag 24.
- **sol1-answer**: row `120 - 48 - 36 - 24 = 12` built term by term on line 0, the 12 lands on line 1 with Answer chip "C: 12" + chime at the end of line 1. Outer pieces fade, PQR glows green.
- **sol2-shape**: line 1 animate the main triangle being stretched/slanted into the right triangle (piece tints keep the same proportions; it's an affine map so draw the cevians with the same ratios throughout). Line 3 the grid triangle with B at origin, C (10,0), A (0,20). Line 4 row `\text{area} = \tfrac12\cdot 10\cdot 20 = 100`.
- **sol2-lines**: line 0 dots + labels D(5,0), F(0,15); line 1 E(20/3, 20/3) and the line y = x through B and E; line 2 draw AD `y = 20 - 4x`, CF `y = 15 - \tfrac32 x` (rows on the right); line 3 P(4,4), Q(6,6), R(2,12) dots pop on the words (show the solving rows: `x = 20-4x \Rightarrow x=4`, `x = 15-\tfrac32x \Rightarrow x = 6`, `20-4x = 15-\tfrac32x \Rightarrow x=2`).
- **sol2-box**: zoom on the inner triangle. Line 0 dashed box x 2..6, y 4..12, row `4 \times 8 = 32`. Line 1 tint the three outside right triangles with their areas: R-(2,4)-P legs 8 and 2 -> 8; P-(6,4)-Q legs 2 and 2 -> 2; Q-(6,12)-R legs 6 and 4 -> 12; row `32 - 8 - 2 - 12 = 10`. Line 2 rows `\tfrac{10}{100} = \tfrac1{10}`, `\tfrac1{10}\cdot 120 = 12`, chime at end of line. Line 3 small comparison card "seesaw: fast / grid: always works".
- **traps** (red trap cards, back on the main figure): line 0 card "E: 20" with `\tfrac14 \cdot \tfrac23 \cdot 120 = 20`, and line 1 shade corner triangle AEF red-dashed vs green PQR. Line 2 card "B: 10": `\tfrac1{10}` is a fraction, and grid area 10 (out of 100) not scaled. Line 3 cards "D: 15", "A: 8" with `48 + 36 + 24 = 108`, `120 - 108 = 12` (15 would need 105, 8 would need 112, can show small).
- **variant**: new triangle (any non-special shape, e.g. verify.py's (3,17),(0,0),(21,0) scaled), area 70, each side cut 1:2 going around: BD:DC, CE:EA, AF:FB = 1:2 (tick marks: thirds, the point one third from B, from C, from A). Shaded middle triangle "?".
- **try2**: pause card, seconds=5.
- **variant-answer**: badges A=1, C=2, B=4, D=6 on line 0; line 1 `AP = \tfrac67 AD`, `[ABD] = \tfrac13 \cdot 70`; line 2 `\tfrac67\cdot\tfrac{70}{3} = 20`, tint ABP, then BCQ and CAR also 20; line 3 `70 - 3\cdot 20 = 10`, chime at end.
- **recap**: key-idea card ("seesaw weights -> where the lines cut -> areas"), then `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 20?"** with "20" in red. Figure: the main triangle, big, with the three cevians, shaded PQR in green, side ticks (midpoint, thirds, quarters) and "120" inside near A. No answer, no choices.
Title is "Area 120, Three Cevians: Find the Middle | AMC 10 Geometry" (no shared words with the hook).

## Notes
- Every number said is on screen at that moment (rows above). Keep captions to 2 lines.
- Description in meta.json has a placeholder line "CHAPTERS": replace with the tts.py chapter lines.
