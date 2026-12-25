# Build brief: 2026-12-24-two-equal-perimeter-thirty

Question `amc_practice_amc8_mock_test_template:c3-169` (Level 4). Answer **7** (choice C, index 2). Variant (perimeter 40): **9**.
Nearest video `2026-11-18-isosceles-perimeter-20` counts every perimeter under 20 with a big table: same words "legs" and "base", but a
different list. Borrow its triangle drawing helpers only; none of its counts apply.
Prompt (verbatim): "An isosceles triangle has a perimeter of 30 and all side lengths are whole numbers. An equilateral triangle counts as
isosceles. How many different triangles are possible?" Choices: A 5, B 6, C 7, D 8, E 14.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based inside a scene. Badge "AMC 8-style · Level 4".

## Centrepiece
**String triangle**: a closed loop of string, length 30 units, held as an isosceles triangle; two green legs, violet base. Driven by the leg
length only: base = 30 − 2 · leg. To true scale after the pause (1 unit = 32 px; for legs above 13 use 28 px). When it can't close, the legs
fall from the two ends of the base and leave a red gap.

## Must not be on screen early
- Before the pause: no side lengths at all, only "perimeter 30". The loop morphs smoothly between tall and wide: never stop on a
  countable set of shapes.
- `7` as a count (and the green chip C, chime) first on sol1-list L5. On sol1-ends L2 write "one shorter", base 16, legs together 14; do not
  label the leg 7. No row counter on the list.
- Variant and try2: only the question. `9` on variant-answer L5 only; L4 shows `19 − 11 + 1 =` with nothing after it.

## Scenes
- **intro**: the loop, "perimeter 30", equal ticks on the legs, morphs tall, wide, tall.
- **question** (5): full card + chips from L1. L2 "isosceles", "30"; L3 "whole numbers" and an equilateral icon with a check; L5 chips pulse.
- **asked** (2): L1 legs green "leg", "leg", base violet "base". L2 `leg + leg + base = 30`.
- **try1**: PauseCard, Countdown 5.
- **sol1-rule** (4): L1 `base = 30 − 2 × leg`. L2 triangle 11, 11, 8, `30 − 22 = 8`. L3 "leg + leg > base". L4 "leg + base > leg", tag "always".
- **sol1-ends** (5): L1 8, 8, 14; `8 + 8 = 16`, "16 > 14". L2 legs one shorter, base 16, together 14, red gap. L3 legs shrink further, gap
  widens. L4 14, 14, 2; `30 − 28 = 2`. L5 legs 15 fold together, `30 − 30 = 0`, red cross.
- **sol1-list** (5): two-column list leg | base. L1 headings, "8 to 14", "base −2". L2 rows 8|14, 9|12, 10|10, 11|8. L3 rows 12|6, 13|4,
  14|2. L4 row 10|10 glows, "equilateral: counts". L5 big `7`, chip C.
- **sol2** (6): L1 violet base pulses. L2 `30 − even = even`. L3 `base < 15`. L4 tiles 1 to 14, odd ones fade, 2, 4, 6, 8, 10, 12, 14 stay.
  L5 example base 6: `24 = 12 + 12`; `7`. L6 "when to use it" pill.
- **traps** (6): L1 B row 10|10 greyed, `7 − 1 = 6`. L2 A "legs ≥ base?" ; L3 rows 10 to 14 lit, then 9, 9, 12 drawn, "isosceles too".
  L4 D 7, 7 over a base of 16, red gap. L5 E strip of legs 1 to 14. L6 1, 1 over a base of 28, tiny legs.
- **variant** (2), **try2**: card "Isosceles, whole-number sides, perimeter 40. How many?".
- **variant-answer** (5): L1 10, 10 lying flat on 20, "tie = flat". L2 11, 11, 18. L3 20, 20, nothing left; then 19, 19, 2.
  L4 strip 11 to 19, `19 − 11 + 1 =`. L5 `9`, chime.
- **recap** (2): L1 `base = perimeter − 2 legs`, "legs > base". L2 `<SignOff text="Happy bending!" />`.

## Traps in one line each
A 5: only legs at least as long as the base. B 6: 10-10-10 dropped. D 8: legs of 7 let in. E 14: no triangle check.

## Thumb
Hook **"Tall or Wide?"**: one tall and one low isosceles triangle, side by side, equal ticks, small tag "perimeter 30". No side lengths.

## Title + thumb pair
"Two Equal Sides, Perimeter 30: How Many? | AMC 8 Geometry": the title is the puzzle, the thumb shows two very different shapes.
