# Build brief: 2026-12-24-2026ab-multiple-of-99

Question `amc_practice_amc8_mock_test_template:c2-123` (level 4). Answer **B = 8** (index 1; the number is 202653). Variant (718AB) answer **11** (71874).
Parent (TWIN): `2026-12-24-smudged-47ab-by-99` (sibling, 47AB). Same tiles, blocks and range bar; solution 2, traps and variant are new.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The six-digit number \(2026AB\), where \(A\) and \(B\) are digits, is a multiple of \(99\). What is \(A + B\)?"
Choices: A \(4\), B \(8\), C \(10\), D \(12\), E \(17\).

## Not on screen too early
- Blocks and 46: not before sol1-split. 53 not before sol1-add L4. 8 or a tick on B not before sol1-add L6 (L5 shows `5 + 3 = ?`).
- 74 not before variant-answer L3, 11 not before L4 (L3 shows `7 + 4 = ?`).

## Scenes
- **intro**: digit tiles `2 0 2 6` and two tiles hidden under a cloth. **question**: L1 the cloth lifts to letters A and B. L2 marks "multiple of 99" and "A + B". L3 choices as read.
- **asked**: L0 a 0-9 strip under A and B. L1 a bar cut into 99s, "nothing left over" (no count).
- **sol1-split**: L0 blocks `20 | 26 | AB`. L1 `100 = 99 + 1`. L2 hundred-square, 99 green and 1 amber. L3 `26 x 100 -> 26 left`. L4 `10,000 = 101 x 99 + 1`. L5 `20 x 10,000 -> 20 left`.
- **sol1-add**: as parent's sol1-add. L0 `20 + 26 + AB = 46 + AB`. L1 "= a multiple of 99". L2 top end `46 + 99 = 145`. L3 bottom end 46; 0 and 198 outside, crossed. L4 `99 - 46 = 53`. L5 A = 5, B = 3, `5 + 3 = ?`. L6 `= 8`, B green.
- **sol2**: L0 `99 = 9 x 11`. L1 `2 + 0 + 2 + 6 = 10`, `10 + A + B`. L2 `18 or 27`, `A + B = 8 or 17`. L3 signs + - + - + - over the tiles. L4 `A - B - 2 = 0 or -11`. L5 `A = B + 2`; `A = 0, B = 9` with sum 9, crossed.
  L6 17 crossed, `5 + 3 = 8`. L7 chip "asked for a digit sum? start with the nine test".
- **traps**: L0-L1 card E. L2 card C. L3-L4 cards A and D.
- **variant**: tiles `7 1 8 A B`. **variant-answer**: L0 cuts from the right `7 | 18 | AB`. L1 `7 + 18 = 25`. L2 range bar 25 to 124, tick at 99. L3 `99 - 25 = 74`, `7 + 4 = ?`. L4 `= 11`.
- **recap**: L0 a longer number cut from the right. L1 "blocks add to a multiple of 99 -> multiple of 99". L2 `<SignOff text="See you soon!" />`.

## Traps in one line each
A 4: digit total 14 · C 10: drops the first block (`99 - 26 = 73`, `7 + 3`) · D 12: digit total 22 · E 17: digits 8 and 9, block totals 135 and 144.

## Thumb
Chip "AMC 8 Practice", hook **"Finish This Number"** ("Number" red). Figure: tiles `2 0 2 6 ? ?` with a "multiple of 99" tag. No blocks, no 53.
