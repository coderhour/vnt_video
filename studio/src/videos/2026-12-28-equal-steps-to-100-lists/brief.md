# Build brief: 2026-12-28-equal-steps-to-100-lists

Question `amc_practice_amc10_mock_test_template:c1-273` (AMC 10, level 4). Answer **C = 20** (index 2). Variant (sum 40) answer **6**.
Parent (TWIN): `2026-12-01-hundred-can-stacks`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many increasing arithmetic sequences of positive integers have at least three terms and a sum of exactly \(100\)?"
Choices: A \(18\), B \(19\), C \(20\), D \(21\), E \(24\).

## What differs from the parent
- Prompt wording; choices D and E (parent: 22, 27); intro and hook; all of the traps for D and E; the variant (parent: sum 50, answer 8); sign-off.
- The parent's "step zero / flat lists" and "five-term steps 0 to 10" trap cards do NOT belong here.
- Reworded: sol1-lengths L3 (no factorisation of 200), count5 L2, count4 L2, count8 L3, count10 L0, sol2-blocks L0, sol2-table L1, L2 and L4.
- No "cans" in the voice. The rows of circles stay as the figure, but label them "terms", never "cans".

## Figure: rows of dots
Circles, 40 px pitch, rows centred on one vertical axis, shortest on top. Intro stack 9, 10, ..., 16: 8 rows, 640 x 320 px, centre about (960, 470).
sol2 stack 22, 24, 26, 28: 26 px pitch, left-aligned so the top-row block lines up; widest row 728 px. Both are real solutions (sum 100).

## Not on screen too early
- 20 as a count: not before sol1-total L1 (L0 shows `8 + 9 + 2 + 1 = ?`). The choice row is the only exception. The middle term 20 (count5) and
  first + last = 20 (count10) are maths, not the answer: always keep them labelled.
- Tally numbers 9, 8, 2, 1 only on the last line of their own scene. No list or row counter in the intro.
- Variant 6 not before variant-sol L4; L2 and L3 show 3 and 3 without adding them.

## Scenes
- **intro**: dot rows drop in, labelled 9 to 16 at the left; `9 + 10 + … + 16 = 100` at the end of L0. L1: the stack slides left, the prompt card and all five choices enter (up by frame 240).
- **question**: stack to the left third (scale 0.6), full prompt card on the right by L1. L3-L4 each choice is highlighted as read.
- **asked**: L0 marks "positive integers", "at least three terms"; notes `n ≥ 3`, `every term ≥ 1`. L1 marks "increasing arithmetic", "sum"; notes
  `step d ≥ 1`, `sum = 100`.
- **try1**: PauseCard, question visible.
- **sol1-pairs**: L0 chips `7 10 13 16`. L1 arcs 7-16 and 10-13, each 23. L2 reversed row `16 13 10 7` underneath, each column 23,
  `4 × 23 = 92 = 2 × 46`. L3 rule card `n × (first + last) = 2 × sum`, then `= 200`.
- **sol1-lengths**: L0 `1 + 2 + … + n`. L1 `1 + … + 13 = 91` tick, `1 + … + 14 = 105` cross. L2 `3 ≤ n ≤ 13`, "n divides 200".
  L3 chips 3 to 13; 4, 5, 8, 10 turn green, the others grey.
- **count5**: tally card top right with n = 4, 5, 8, 10, all "?". L0 `5 × (first + last) = 200`, `first + last = 40`. L1 five chips, middle 20, then
  `18 19 20 21 22`. L2 `2 11 20 29 38`; ghost row `0 10 20 30 40` with 0 red. L3 `steps 1 to 9`, tally 9.
- **count4**: L0 `first + last = 50`, middle pair 50. L1 number line, middle pair at half a step either side of 25 (d = 2: 24, 26).
  L2 `1 17 33 49`; `step 18 → starts at −2` red. L3 `2, 4, …, 16`, tally 8.
- **count8**: L0 `first + last = 25`. L1 `2 × first + 7 × step = 25`, step odd. L2 rows `9 … 16` and `2 5 8 11 14 17 20 23` (chip pitch 90 px or more,
  720 px). L3 `7 × 5 = 35 > 25` cross, tally 2.
- **count10**: L0 `first + last = 20`, `2 × first + 9 × step = 20`, step even. L1 `1 3 5 … 19`; `9 × 4 = 36 > 20` cross; tally 1.
- **sol1-total**: tally to the centre. L0 `8 + 9 + 2 + 1 = ?`. L1 `= 20`, Answer C.
- **sol2-blocks**: stack 22, 24, 26, 28. L0 rows appear. L1 first 22 dots of each row green, extras purple in blocks of 2 (0, 1, 2, 3 blocks).
  L2 labels 0, 1, 2, 3, "6 steps". L3 `4 × top + 6 × step = 100`, `88 + 12 = 100`.
- **sol2-table**: rows n = 3 to 13, `n × top + T × step` with T = 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78; shared factor for the failing rows
  3: 3, 6: 3, 7: 7, 9: 9, 11: 11, 12: 3 (use 3, not 6), 13: 13. L0 row 6. L1 row 7. L2 the other five fail, then 4, 5, 8, 10 glow.
  L3 `5 × top + 10 × step = 100`, `top + 2 × step = 20`, 9. L4 `6 × top + 15 × step = 3 × (2 × top + 5 × step)`, pill "3 doesn't divide 100 → n = 6 is out". 11 rows are tight: use two columns.
- **traps**: tally card stays visible, one red card per choice. L0 A: `20 − 2 = 18`, both eight-term lists greyed. L1 B: `20 − 1 = 19`,
  `1 3 5 … 19` greyed. L2 D: `20 + 1 = 21`, `0 10 20 30 40` with 0 red. L3 E: `20 + 4 = 24` and the next step size at each length:
  4 terms step 18 (−2, 16, 34, 52), 5 terms step 10 (0, 10, …, 40), 8 terms step 5 (−5, 0, …, 30), 10 terms step 4 (−8, −4, …, 28). All four do sum
  to 100. L4 first terms −2, 0, −5, −8 flash red, "every term ≥ 1".
- **variant** / **try2**: card "Same rules, sum = 40", PauseCard.
- **variant-sol**: L0 `n × (first + last) = 80`. L1 `1 + … + 9 = 45` cross; chips 3 to 8, with 4, 5, 8 green. L2 middle 8: `6 7 8 9 10`, `4 6 8 10 12`,
  `2 5 8 11 14`. L3 `7 9 11 13`, `4 8 12 16`, `1 7 13 19`. L4 `first + last = 10`, `2 × first + 7 × step = 10`: step 1 leaves 3 (odd), step 2 needs 14 (too big);
  then `3 + 3 = 6`.
- **recap**: L0 `n × (first + last) = 2 × sum`. L1 "lengths that fit → count the steps". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 18: no eight-term lists · B 19: no ten-term list · D 21: zero allowed as a term · E 24: one step size too many at each of the four lengths
(the bank gives no story for E and a different one for D, a third eight-term list; both stories here are checked in verify.py).

## Thumb
Chip "AMC 10 Practice", hook **"Spot Every List"** ("List" red). Figure: the dot rows 9 to 16 with a red "?". No 20, no choices, no pairing arcs.
