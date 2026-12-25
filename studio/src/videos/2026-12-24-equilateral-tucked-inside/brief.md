# Build brief: 2026-12-24-equilateral-tucked-inside

Question `amc_practice_amc8_mixed_template:c1-629` (AMC 8-style, Level 4).
Answer **150** (choice D, index 3). Variant (angle A = 50, PB = PC, angle BPC = 90) answer **135**.
Prompt (verbatim): "In triangle \(ABC\), \(AB = AC\) and \(\angle A = 40^\circ\). Point \(P\) is inside so that triangle \(PBC\) is equilateral. What is the value of \(x\)?"
Choices: 120, 130, 140, 150, 160. The bank figure marks x at angle APB, on the left. NEAR: nothing to reuse (2026-11-19-angle-chase-44 is another problem).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. `caption_digits` is on.
- Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d, text #333. Numbers >= 48 px, KaTeX rows >= 56 px, stage above y = 860.
- The prompt card and the choice row appear together at the start of `question`, so the full question is up by about 8 s.
- Point letters A-E are not choice letters A-E: on "Choice A" light the CHIP, never the point.
- Answer reveals are their own line: the number appears (chime, one strong beat) at the END of that line.

## Figure (OFF scale, coordinates from verify.py section 6)
A (560,238), B (310,800), C (810,800), P (560,480). Drawn: apex 48°, angle BPC 76°, so x reads 142° (nearest choice 140, not 150).
Draw sides AB, AC, BC and segments PA, PB, PC. One tick on AB and AC; two ticks on PB, PC and BC (drawn PB/BC = 0.81, so the ticks aren't honest: keep the "Not to scale" note up).
Label "40°" at A, "x" at P between PA and PB (left). In solution scenes keep the figure at the left, rows at x >= 1000.
Variant figure: A (560,295), B (280,800), C (840,800), P (560,611); "50°" at A, right-angle mark at P in BPC, two ticks on PB and PC only (BC has none).

## Scenes
- intro: big triangle, then the inner one fades in green; "?" at P.
- question: L2 light AB and AC, then 40°. L3 dot P, triangle PBC with double ticks. L4 "x" at P. L5 chips as read.
- asked: L1 "60°" at the three corners of PBC. L2 pulse x; pulse the note.
- try1: countdown 5.
- sol1-b: L1 tint triangle APB, "?" at its B and A corners. L2 light the big base angles. L3 rows "180 − 40 = 140", "140 ÷ 2 = 70"; 70° at B and C. L4 split B: 60° below PB, 10° above.
- sol1-a: L1 tint APB green and APC purple. L2 the three matching side pairs flash in turn. L3 one folds onto the other over line AP; "20°" on each half at A.
- sol1-close: L1 tags 10°, 20°, x; row "x = 180 − 10 − 20" with an empty box. L2 reveal 150°, chip D green.
- sol2: clean figure. L1 a full circle around P, "360°". L2 its three sectors in three colours. L3 60° in BPC, row "360 − 60 = 300". L4 "300 ÷ 2 = 150" on both twin sectors. L5 the 40° label fades. L6 A slides straight up and back, P, B, C fixed; x stays "150°" (the drawn angle at P doesn't change). L7 tip card.
- traps: L1 chip E, 180 − 20, the 10° at B flashes. L2 chip C, 180 − 40. L3 chip B, 180 − 10 − 40. L4 the two 20° halves at A, only the left one in triangle APB. L5 chip A, 360 ÷ 3. L6 60° in BPC next to the two wide sectors.
- variant, try2: variant figure, "∠APB = ?", no choices.
- variant-answer: L1 "360 − 90 = 270". L2 the twins, "270 ÷ 2" with an empty box. L3 reveal 135°. L4 tint PBC, 90° at P, 45° at B and C. L5 65° at the big corner B, minus 45°, 20° left above PB. L6 25° at A; "20 + 25 + 135 = 180".
- recap: L1 the fold. L2 the circle around P. L3 `<SignOff text="Keep exploring!" />`.

## Not on screen before
- 150, a tick on D: before sol1-close L2. 70, 10, 20, the fold line's halves at A: before sol1. The circle around P, 360, 300: before sol2.
- 135: before variant-answer L3.

## Traps
A 120 = 360 ÷ 3. B 130 = 180 − 10 − 40 (whole angle A). C 140 = 180 − 40. E 160 = 180 − 20 (forgets the 10° at B).

## Thumb
Chip "AMC 8 Practice"; hook "How Wide Is x?"; the off-scale figure, 40° at A, bold "x" at P. No 60, no circle around P, no 150.
