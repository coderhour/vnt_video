# Build brief: 2026-12-24-stamp-2026-by-11

Question `amc_practice_amc8_number_theory_template:c1-089` (level 4). Answer **D = 11** (index 3). Variant answer **3**.
Assigned nearest is unrelated; the useful one is `2026-11-18-repeat-1234-mod-11` (NEAR: blocks mod 11, but it asks for a remainder). Its tile strip, `Sol1Slide` and `Sol2` sign dots
can be copied with digits `2026`; several lines are word for word its lines. The new idea here: the number of blocks n is the unknown.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No figure in the bank: number tiles and equation rows only, nothing to scale.

Prompt (verbatim): "Write \(2026\) over and over, \(n\) times in a row, to make the number \(20262026\ldots2026\). What is the smallest \(n\) for which this number is divisible by \(11\)?"
Choices: A 2, B 4, C 6, D 11, E 22.

## Not on screen too early
- "leaves 2", 10000, plus/minus signs: nothing before sol1. n = 11 or a tick on D: not before sol1-count L3 (L2 shows `2 x ? = 22`).
- Variant: 18 not before variant-answer L2, "3 blocks" not before L4 (at L2 show the totals 6, 12, 18 without counting the blocks).

## Scenes
- **intro**: a rubber stamp prints `2026` tiles in a row, 3 prints running off the right edge. No counter, no 11.
- **question**: L0 prompt card. L1 the row with a brace "n times". L2 marks "smallest n" and "divisible by 11". L3 choices pulse as read.
- **asked**: L0 two tiles, `n = 2: 20262026`. L1 "n = blocks, not digits", "nothing left over".
- **try1**: prompt card, choices, countdown.
- **sol1-one**: L0 one tile. L1 `11 x 184 = 2024`, `2026 = 2024 + 2`, chip "leaves 2".
- **sol1-slide** (parent scene): L0 first tile slides 4 places left, `x 10000`. L1 `10000 = 9999 + 1`. L2 `9999 = 11 x 909`. L3 slid tile = pile of 11s + a plain tile. L4 every tile gets a "2" chip.
- **sol1-count**: L0 `2 + 2 + ... + 2 = 2 x n`, "multiple of 11". L1 multiples of 11 on a line: 11 lit then crossed, "odd". L2 22 lit, `2 x ? = 22`. L3 `n = 11`, D chip green, confetti. L4 11 tiles, `11 x 4 = 44 digits`.
- **sol2** (parent scene): L0-L2 place-value signs, + - + - from the right. L3 tile `2 0 2 6`: `6 - 2 + 0 - 2 = 2`. L4 next tiles also start on +, each "2". L5 counter by twos 2, 4, ..., 22 with block counter 1 to 11. L6 "pick this when the block is long".
- **traps**: L0 card A 2: one tile, chip 2; two tiles `2 + 2 = 4`. L1 card B 4: the 4 digits of a tile numbered; `4 x 2 = 8`. L2 card C 6: `6 x 2 = 12`, `12 - 11 = 1`.
  L3 card E 22: `2 x 11 = 22`, 22 tagged "leftover total", 11 tagged "blocks". L4 `22 x 2 = 44 = 4 x 11`, "works, not the smallest".
- **variant**: tiles `312`, card "Write 312 over and over, n times in a row. What is the smallest n for which the number is divisible by 9?" **try2**: same card.
- **variant-answer**: L0 "digits add to a multiple of 9". L1 `3 + 1 + 2 = 6`. L2 totals 6, 12, 18; `18 = 2 x 9`. L3 "how many blocks?". L4 three tiles, `n = 3`. L5 `9 x 6 = 54`, "works, not the smallest".
- **recap**: L0 one tile with its chip. L1 chips stack up to a lit total. L2 `<SignOff start={at(scene, 2, 0.6)} text="See you there!" />`.

## Traps in one line each
A 2: what one block leaves · B 4: digits in a block (four blocks leave 8) · C 6: leaves 1 · E 22: the leftover total; 22 blocks work but aren't the smallest.

## Thumb
Chip "AMC 8 Practice", hook **"When Do We Stop?"** ("Stop?" red); figure: the stamp and a row of `2026` prints running off the edge. No 11 anywhere (the divisor is also the answer), no leftovers, no signs.
