# Build brief: 2026-12-24-three-equal-one-marked

Question `amc_practice_amc8_mock_test_template:c2-397` (AMC 8-style, Level 4).
Answer **50°** (choice C, index 2). Variant (angle BAC = 114) answer **44**.
Prompt (verbatim): "In triangle \(ABC\), point \(D\) is on side \(BC\) so that \(AB = AD = DC\), and \(\angle BAC = 105^\circ\), as shown. What is the measure of \(\angle B\)?"
Choices: 25°, 40°, 50°, 55°, 75°. NEAR 2026-12-21-one-cut-two-isosceles (one cut, other equal pairs). Its angle fans made of equal x slices fit here: B 2, C 1. Take the drawing style, not the coordinates or labels.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. `caption_digits` is on.
- Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d, text #333. Numbers >= 48 px, KaTeX rows >= 56 px, stage above y = 860.
- The prompt card and the choice row appear together at the start of `question`, so the full question is up by about 8 s.
- Point letters A-E are not choice letters A-E: on "Choice A" light the CHIP, never the point.
- Answer reveals are their own line: the number appears (chime, one strong beat) at the END of that line.

## Figure (OFF scale, coordinates from verify.py section 5)
A (385,452), B (110,700), C (1030,700), D (660,700). Drawn B = 42° (nearest choice 40, not 50), C = 21°, A = 117°.
AB, AD and DC are truly equal, one tick each. "105°" arc at A spans the WHOLE corner BAC. Note "Not to scale".
Variant figure: from verify.py ("variant screen"): A (385,500), B (110,700), C (1000,700), D (660,700); drawn B = 36°, A = 126° (wider than the main figure, as the chapter says); label "114°" at A.

## Scenes
- intro: the figure, the three ticks pop in, 105° at A, "?" at B.
- question: L2 D pops on BC. L3 AB, AD, DC flash in turn. L4 105° arc, then "?" at B. L5 chips as read.
- asked: L1 split outline, left ABD green, right ADC purple. L2 the arc at A sweeps both parts; pulse the note.
- try1: countdown 5.
- sol1-right: L1 "x" at C. L2 light DA and DC, then "x" at angle DAC.
- sol1-left: L1 light angle ADB and the two far angles (C and DAC). L2 the two x's slide in: "2x" at ADB. L3 light AB and AD, "2x" at B.
- sol1-close: L1 tags B 2x, C x, A 105°. L2 rows "2x + x + 105 = 180", "3x = 75". L3 "x = 25°" goes to corner C. L4 row "∠B = 2 × 25°" with an empty box. L5 reveal 50°, chip C green. L6 triangle ABD: 50°, 50°, 80°; then 80 + 25 = 105 at A.
- sol2: clean figure. L1 "y" at B. L2 "y" at ADB. L3 straight line at D, "180° − y" at ADC. L4 triangle ADC, "y/2" at C and at DAC. L5 row "∠B + ∠C = 180° − 105° = 75°". L6 bar of three equal blocks of 25: one tagged C, two tagged B; "50°". L7 tip card.
- traps: L1 chip A, corner C lights. L2 chip E, 180 − 105 = 75. L3 test card "B + C = 75 and B = 2 × C". L4 chip B: 40 + 35, 2 × 35 = 70 ≠ 40. L5 chip D: 55 + 20, 2 × 20 = 40 ≠ 55.
- variant, try2: variant figure, "∠B = ?", no choices.
- variant-answer: L1 tags x and 2x. L2 rows "3x = 180 − 114 = 66", "x = 22". L3 "2 × 22" with an empty box. L4 reveal 44°. L5 44 + 22 + 114 = 180.
- recap: L1 x hops from C to DAC. L2 x + x becomes 2x at D. L3 `<SignOff text="Happy angle hunting!" />`.

## Not on screen before
- 50, a tick on C: before sol1-close L5. x, 2x: before sol1-right. 25 (as a found angle), 75 (as 180 − 105): before sol1-close L2-L3; the chips are fine.
- 44: before variant-answer L4.

## Traps
A 25 = angle C. B 40 and D 55: no natural slip, they fail "B is double C". E 75 = angles B + C together.

## Thumb
Chip "AMC 8 Practice"; hook "Enough Clues?"; the off-scale figure, three ticks, 105° at A, bold "?" at B. No x, no 25, no 50.
