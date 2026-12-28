# Builder brief: 2026-12-28-quarter-points-inner-triangle

Question `amc_practice_amc10_mock_test_template:c2-020` (AMC 10, level 5). Answer **4/13 (choice C, index 2)**. Variant answer **45**.
Parent: `2026-11-30-three-cevians-middle` (same layout: main figure left, rows right, tinted outer triangles, seesaw badges, grid + box).
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px (`\dfrac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "In triangle \(ABC\), point \(D\) is on \(\overline{BC}\) with \(BD=\frac14BC\), point \(E\) is on \(\overline{CA}\) with \(CE=\frac14CA\), and point \(F\) is on \(\overline{AB}\) with \(AF=\frac14AB\). The segments \(AD\), \(BE\) and \(CF\) form a small triangle inside \(ABC\). The area of the small triangle is what fraction of the area of triangle \(ABC\)?"
Choices: A \(\frac17\), B \(\frac14\), C \(\frac4{13}\), D \(\frac5{16}\), E \(\frac38\). The bank has no figure.

## What differs from the parent (no leftovers)
- All three sides are cut at one quarter (BD:DC = CE:EA = AF:FB = 1:3), so D is NOT a midpoint, and the three outer pieces are equal (3/13 each).
- The question asks for a fraction. There is no total area: never write 120 in the triangle. The middle is a share, not "12".
- One seesaw, then the names turn A->B->C->A (scene `sol1-turn` replaces the parent's `sol1-bcq` and `sol1-car`).
- The easy triangle has the right angle at A and legs 13 (parent: right angle at B, legs 10 and 20). All line equations and points are new.
- All five wrong-choice stories are new, and so is the variant (1:4 cuts, area 105).

## Figures (checked: no cevian is perpendicular to a side, no isosceles-looking triangle)
**Main** (screen px, y down): A(460,122) B(160,700) C(1012,700); D(373,700) E(874,555.5) F(385,266.5).
P = AD∩BE (379.7,655.5), Q = BE∩CF (819.1,566.6), R = CF∩AD (433.2,299.8). Shade PQR green.
Side ticks: every side in 4 equal pieces; the first piece going B->C, C->A, A->B is bold (BD, CE, AF).
P is close to D, Q to E and R to F. Put the labels P, Q, R inside the shaded triangle, and D, E, F outside the big one. PD is only 45 px long: zoom in on it for the 12:1 split.

**Grid** (Solution 2): maths plane, y up, 1 unit = 46 px, origin A at screen (180,780): px = (180+46x, 780-46y).
A(0,0)->(180,780), B(13,0)->(778,780), C(0,13)->(180,182); D(9.75,3.25)->(628.5,630.5), E(0,9.75)->(180,331.5), F(3.25,0)->(329.5,780).
P(9,3)->(594,642), Q(1,9)->(226,366), R(3,1)->(318,734). Light grid every unit, axis labels 5 and 10.

**Variant** (px): A(860,122) B(160,700) C(1012,700); D(330.4,700) E(981.6,584.4) F(720,237.6); P(355.6,672.5) Q(942.5,589.9) R(733.9,259.6). Sides ticked in fifths.

## Not on screen too early
- 4/13 appears only in the choices row until sol1-answer L1. 9/13 not before sol1-answer L0. 12/13 not before sol1-abp L5.
- The intro and the pause must not shade or outline the corner overlaps (AFR, BDP, CEQ). They first appear in traps L1.
- 45 not before variant-answer L3; 21 not before L1; 20 as an area not before L2 (the weight D = 20 is on L0).

## Scenes
- **intro**: main figure with PQR shaded from frame 0. L0 chip `\dfrac14 ?` with a red X. L1 magnifier passes over the whole figure, "counted twice?" chip, no region marked.
- **question**: question card and choices by ~8 s. L1 D and bold BD, tag `BD = \dfrac14 BC`. L2 E, `CE = \dfrac14 CA`. L3 F, `AF = \dfrac14 AB`. L4 draw AD, BE, CF, shade PQR, "What fraction?".
- **asked**: L0 a dot travels B->C, C->A, A->B, stopping at each quarter mark. L1 goal chip `\dfrac{[\text{small}]}{[ABC]} = ?`.
- **try1**: pause card.
- **sol1-plan**: L0 labels P, Q, R. L1 tint ABP purple, BCQ amber, CAR blue, one per name. L2 all three plus green PQR tile ABC. L3 row `\text{shaded} = 1 - [ABP] - [BCQ] - [CAR]`.
- **sol1-abp**: L0 AD bold, P pulses. L1 a small generic seesaw, heavy block near the pivot. L2 CE one piece, EA three; badges A = 1, C = 3. L3 BD one piece, DC three; row `3 \times 3 = 9`, badge B = 9.
  L4 badge D: `9 + 3 = 12`; P glows as the balance point of all three weights. L5 AD laid out as a bar of 13 equal parts, 12 on the A side: `AP : PD = 12 : 1`, `AP = \dfrac{12}{13} AD`.
  L6 outline ABP and ABD, shared tip B, bases on AD bold. L7 `[ABD] = \dfrac14`, `\dfrac{12}{13}\cdot\dfrac14 = \dfrac3{13}`; tag 3/13 on ABP (it stays).
- **sol1-turn**: L0 arrows A->B->C->A; the badges move one step (B = 1, A = 3, C = 9), BCQ tinted. L1 badge E = 12, `BQ = \dfrac{12}{13} BE`. L2 `[BCE] = \dfrac14`, `[BCQ] = \dfrac3{13}`, tag. L3 names turn again (C = 1, B = 3, A = 9, F = 12), tag 3/13 on CAR.
- **sol1-answer**: L0 `3 \cdot \dfrac3{13} = \dfrac9{13}`. L1 `1 - \dfrac9{13} = \dfrac4{13}`, Answer chip C, outer pieces fade, PQR glows.
- **sol2-shape**: L1 the main triangle morphs (affine) into the grid triangle, cevians included. L2 "same fraction" chip. L3 grid with A, B, C and the 13s on the legs. L4 the 13-part bar of AD from sol1-abp beside the leg of 13.
- **sol2-lines**: L0 D with steps 9.75 right and 3.25 up, row `x = 3y`. L1 F(3.25, 0), row `y = 13 - 4x`. L2 E(0, 9.75), row `3x + 4y = 39`.
  L3 dots P(9,3), Q(1,9), R(3,1) pop on the words, each with a check: `9 = 3\cdot3,\ 27+12=39`; `3+36=39,\ 13-4=9`; `13-12=1,\ 3=3\cdot1`.
- **sol2-box**: L0 dashed square x 1..9, y 1..9, `8 \times 8 = 64`. L1 outside triangles: right angle (9,9), legs 8 and 6 -> 24; right angle (1,1), legs 2 and 8 -> 8; right angle (9,1), legs 6 and 2 -> 6; `64 - 24 - 8 - 6 = 26`.
  L2 `[ABC] = \dfrac{169}2`, `26 = \dfrac{52}2`. L3 `\dfrac{52}{169} = \dfrac4{13}`, chime. L4 comparison card "seesaw: fast / grid: always works".
- **traps** (main figure, red cards): L0 card B, outline ABD, BCE, CAF, 1/4 each. L1 `1 - \dfrac34 = \dfrac14`; the overlaps AFR, BDP, CEQ light up red. L2 zoom on AFR: `[CAF] - [CAR] = \dfrac14 - \dfrac3{13} = \dfrac1{52}`.
  L3 `\dfrac{13}{52} + \dfrac3{52} = \dfrac{16}{52} = \dfrac4{13}` (show `\dfrac14 = \dfrac{13}{52}`). L4 card D `\dfrac14 + \dfrac1{16} = \dfrac5{16}`. L5 card A, thirds marks, "different cuts". L6 card E `\dfrac12 \cdot \dfrac34 = \dfrac38`.
- **variant**: L0 the variant triangle, "Area 105". L1 ratio tags 1:4 on each side, middle "?".
- **try2**: pause card.
- **variant-answer**: L0 badges A = 1, C = 4, B = 16, D = 20 (`16 + 4`). L1 `AP = \dfrac{20}{21} AD`, `[ABD] = \dfrac{105}5 = 21`. L2 `\dfrac{20}{21}\cdot 21 = 20`, tags 20, 20, 20. L3 `105 - 3\cdot 20 = 45`, chime.
- **recap**: L0 key-idea card "seesaw weights -> where the lines cut -> areas". L1 `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 1/7: cuts at one third · B 1/4: `1 - 3/4`, overlaps taken away twice · D 5/16: `1/4 + 1/16`, wrong overlap · E 3/8: half of 3/4.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook **"What Fraction?"** ("Fraction?" red). Main figure, big, quarter ticks, three cevians, PQR shaded green. No numbers in the figure, no overlaps marked, no choices.

## Notes
- meta.json has a placeholder line "CHAPTERS": replace it with the tts.py chapter lines.

## As built (differences from the plan above)
- Everything on screen sits DY = 50 px lower than the coordinates above (the chapter pill hid the apex label); grid and sol2 figures are unchanged.
- Question/asked/pause scenes show the question card (48 px) and the choices; the pause cards use a full-width card, a 0.6-scale figure, wrapped choices and the countdown at the right.
- sol1-abp L5 draws the 13-part bar in the panel and 13 ticks on AD; the zoom on AD was dropped. sol1-turn shows an A -> B -> C -> A arrow diagram in the panel.
- traps L2: AFR is emphasised (no zoom). sol2-box is not zoomed (the grid is already large).
- Thumb: "What Fraction?", viewBox 50 130 1060 720.
- Review: traps L5 slides the cuts to one third for choice A, then back; sol2-lines has two extra check rows (the 4 and the 39).
