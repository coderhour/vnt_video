# Build brief: 2026-12-24-random-number-climbs

AMC 8-style, question `amc_practice_amc8_counting_template:c1-685` (level 4). Answer **7/75** (choice B, index 1). Variant (two-digit number, digits fall): **1/2** (45/90).
Prompt (verbatim): "A three-digit number is chosen at random. What is the probability that each of its digits is larger than the digit to its left?"
Choices: A 21/250, B 7/75, C 7/54, D 2/15, E 1/6.
Similar pictures: the stair digits of `2026-12-01-sofia-climbing-digits` and `2026-12-24-climbing-digits-sum-20`. The hinted parent is unrelated. Lines are 1-based inside a scene.

## Figure: digit stairs
- A number = three digit blocks whose heights follow the digits: 258 goes up, 255 has a flat last step. Digit bank = tiles 1–9 (0 shown apart, greyed).
- Climbing = green `#0cc281`, flat or falling = grey, red mark on the step that fails.

## Not on screen early
- 84 (climbers) first on sol1-count L2; `84/900 =` on L3 with no result; `7/75` and ✓ chip B on L4. "Zero can't be used" first on sol1 L3.
- Variant and try2: question only. 45 on variant-answer L3, `45/90 =` on L4, `1/2` on L5.

## Scenes
- **intro**: three digit reels roll and stop on "? ? ?", a staircase outline, chip "climbs?".
- **question** (5): prompt card and chips A–E by L2; L4–L5 pulse the chips.
- **asked** (3): L1 258 as stairs, `2 < 5 < 8`. L2 255, flat last step ✗. L3 "climbers ÷ all three-digit numbers".
- **try1**: pause card, countdown 5.
- **sol1** (5): L1 `100 … 999`, "900 numbers". L2 a 0 block slides to the front. L3 it is crossed out, then tiles 1–9, "all different". L4 tiles 7, 2, 4 slide into 247. L5 "1 set → 1 number".
- **sol1-count** (4): L1 `9 × 8 × 7 = 504`. L2 six orders of one set, `3 × 2 × 1 = 6`, `504 ÷ 6 = 84`. L3 `84/900`, "÷ 12". L4 reveal.
- **sol2** (6): a bar row by middle digit. L2 middle 5: first 1–4, last 6–9, `4 × 4 = 16`. L3 middle 2: first 1, last 3–9, `1 × 7 = 7`. L4 bars 1 and 9 empty.
  L5 bars 2–8: 7, 12, 15, 16, 15, 12, 7, total 84. L6 "when to use it" pill.
- **traps** (7): L1–L2 D 2/15 = 120/900: digits 0–9, a block like 047 ✗. L3–L4 A 21/250 = 84/1000: "0 … 999", 99 "two digits" ✗. L5–L6 C 7/54 = 84/648: "all different" pile, 255 left outside.
  L7 E 1/6: six orders of 2, 4, 7, then a number with a zero and one with a repeat left outside.
- **variant** (2), **try2**: two blocks going down, "? ?"; card "A random two-digit number. First digit larger than the second?".
- **variant-answer** (5): L1 `10 … 99`, "90 numbers". L2 70 with a green 0. L3 `10 × 9 ÷ 2 = 45`. L4 `45/90 =`. L5 `1/2`, chime.
- **recap** (3): L1 "1 set → 1 climbing number". L2 "÷ every number that could be chosen; where can 0 go?". L3 `<SignOff text="Bye for now!" />`.

## Thumb
Hook **"Up, Up, Up?"**. Figure: three rising blocks 3, 6, 9 on a staircase with a small climber. No fractions, no counts.
