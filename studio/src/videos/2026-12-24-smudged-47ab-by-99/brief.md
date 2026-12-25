# Build brief: 2026-12-24-smudged-47ab-by-99

Question `amc_practice_amc8_mixed_template:c1-286` (level 4). Answer **B = 7** (index 1; the number is 4752). Variant answer **12** (8415).
Nearest video (NEAR, topic only): `2026-11-29-ababa-by-72` (digit tiles, tests for 8 and 9). New scenes; its tile style can be reused.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No figure in the bank: number tiles and equation rows only, nothing to scale.

Prompt (verbatim): "The four-digit number \(47AB\) is divisible by \(99\). What is \(A + B\)?"
Choices: A 5, B 7, C 9, D 11, E 13.

## Not on screen too early
- Cutting into blocks, 52, 4752: nothing before sol1. 52 not before sol1-add L4. 7 or a tick on B not before sol1-add L6 (L5 shows `5 + 2 = ?`).
- 8415, 84: 84 not before variant-answer L2, 12 not before L3 (L2 shows `8 + 4 = ?`).

## Scenes
- **intro**: four digit tiles `4 7 _ _`; the last two are grey ink smudges. No 99 yet.
- **question**: L0 prompt card and the choice row come up. L1 smudges become letters A and B. L2 marks "divisible by 99" and "A + B". L3 choices pulse as read.
- **asked**: L0 a 0-9 strip under A and under B. L1 a bar cut into equal pieces labelled 99, "nothing left over" (no count of pieces).
- **try1**: prompt card, choices, countdown.
- **sol1-split**: L0 tiles split into green block `47` and violet block `AB`. L1 `47AB = 47 x 100 + AB`. L2 `100 = 99 + 1`. L3 one hundred-square: 99 cells green, 1 cell amber.
  L4 `47 x 100 = 47 x 99 + 47`; the 47 amber cells gather into a chip `47`.
- **sol1-add**: L0 chips `47 + AB`. L1 "= a multiple of 99". L2 `47 + 99 = 146` as the top end of a range bar. L3 bottom end 47; ticks at 0 and 198 outside the range, crossed.
  L4 tick at 99 lights up; `47 + AB = 99`, `AB = 52`. L5 A = 5, B = 2, `5 + 2 = ?`. L6 `= 7`, B chip green, confetti.
- **sol2**: L0 title only. L1 `48 x 99 = 48 x 100 - 48`. L2 `4800 - 48 = 4752`, the 47 highlighted. L3 a step ladder: `4653` below (front 46, cross). L4 `4851` above (front 48, cross); 4752 tick.
  L5 `5 + 2 = 7`. L6 "pick this when you know the front of the number".
- **traps**: L0 `99 = 9 x 11`. L1 `4 + 7 = 11`. L2 card C: `A + B = 9`, the 4 and 7 greyed out. L3 all four digits: C `11 + 9 = 20`, A `11 + 5 = 16`, D `11 + 11 = 22`, E `11 + 13 = 24`. L4 crosses on 20, 16, 22, 24; `11 + 7 = 18` tick.
  L5 card D again: `4774 = 11 x 434`. L6 "test for 11: pass", `4 + 7 + 7 + 4 = 22`, "test for 9: fail".
- **variant**: tiles `A B 1 5`, card "The four-digit number AB15 is divisible by 99. What is A + B?" **try2**: same card.
- **variant-answer**: L0 blocks `AB + 15`. L1 range bar 25 to 114. L2 `AB = 99 - 15 = 84`, `8 + 4 = ?`. L3 `= 12`.
- **recap**: L0 a longer number cut into two-digit blocks from the right. L1 "blocks add to a multiple of 99 -> divisible by 99". L2 the smudges of the intro wipe away, then
  `<SignOff start={at(scene, 2, 0.6)} text="See you at the next puzzle!" />`.

## Traps in one line each
A 5: digit total 16 · C 9: forgets the 4 and 7 (total 20) · D 11: total 22; 4774 passes 11 but not 9 · E 13: total 24. None is a multiple of 9.

## Thumb
Chip "AMC 8 Practice", hook **"What Got Erased?"** ("Erased?" red); figure: tiles `4 7` and two ink smudges, with a "divides by 99" tag. No 52, no blocks, no choices.
