# Build brief: 2026-12-24-ninety-nine-to-itself

Question `amc_practice_amc8_mixed_template:c1-344` (level 4). Answer **E = 99** (index 4). Variant answer **1**.
Nearest video (NEAR, topic only): `2026-12-21-seventy-digit-sum` (remainder strips). New scenes. Don't draw its looping strips; here copies are cards that pair up.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No figure in the bank: number tiles and equation rows only, nothing to scale.

Prompt (verbatim): "What is the remainder when \(99^{99}\) is divided by \(100\)?"
Choices: A 1, B 9, C 89, D 91, E 99.

## Not on screen too early
- Pairs, 9801, "odd / even": nothing before sol1. "remainder 99" as the final answer or a tick on E: not before sol1-pattern L6 (L5 shows `remainder = ?`). The copy-1 remainder 99 is fine from sol1-start L1.
- Variant: a "remainder 1" badge only at variant-answer L4 (L1 shows `841 = 840 + 1`, L3 shows `remainder = ?`).

## Scenes
- **intro**: a wall of small cards, each `99`, with "x" between them, counter "99 copies".
- **question**: L0 prompt card. L1 the wall shrinks to `99^{99}`. L2 `/ 100`, "remainder?". L3 choice row, pulsing as read.
- **asked**: L0 exponent ringed, brace "99 copies" over `99 x 99 x ... x 99`. L1 a stack of 100-boxes sliding away, a "?" left; "smaller than 100".
- **try1**: prompt card, choices, countdown.
- **sol1-start**: a table "copies | leaves". L0 empty table. L1 row 1: 99. L2 `99 x 99 = 9801`. L3 `9801 = 98 x 100 + 1`, row 2: 1. L4 the 98 hundreds as boxes, `x 99`, still full boxes; they fade. L5 only the leftover chip stays.
- **sol1-pattern**: L0 `1 x 99 = 99`, row 3: 99. L1 `99 x 99 = 9801`, row 4: 1. L2 rows 99, 1, 99, 1 coloured green / violet. L3 arrows from each leftover to the next.
  L4 tags "odd -> 99", "even -> 1". L5 "99 copies: odd", `remainder = ?`. L6 `= 99`, E chip green, confetti.
- **sol2**: L0 cards slide into pairs, each pair gets a chip `1`. L1 `99 x 99 = 99 x 100 - 99`. L2 99 hundred-boxes: the last one loses 99 cells, 1 amber cell stays; `98 x 100 + 1`.
  L3 `49 pairs = 98 copies`, one lonely card. L4 `1 x 1 x 1 x ... = 1`. L5 `1 x 99 = 99`, tick. L6 "pick this when two copies leave 1".
- **traps**: L0 card A 1: "even number of copies" crossed, 99 is odd. L1 card B 9: last digit of ...99 ringed, "that's for / 10". L2 card C 89: `9^{99}` ends in 89. L3 `9 is not 99`, cross.
  L4 card D 91: last digit 1 ringed. L5 "odd copies leave 99 -> last digit 9", cross.
- **variant**: card "What is the remainder when 29^{50} is divided by 30?" **try2**: same card.
- **variant-answer**: L0 `29 x 29 = 841`. L1 `28 x 30 = 840`, `841 = 840 + 1`. L2 `50 copies = 25 pairs`, no lonely card. L3 `remainder = ?`. L4 `1`.
- **recap**: L0 giant number fades, the small table stays. L1 odd / even tags. L2 `<SignOff start={at(scene, 2, 0.4)} text="See you at the next one!" />`.

## Traps in one line each
A 1: exponent treated as even · B 9: last digit only (remainder for 10) · C 89: base 9 instead of 99 · D 91: would end in 1, but odd powers of 99 end in 9.

## Thumb
Chip "AMC 8 Practice", hook **"Can You Tame It?"** ("Tame It?" red); figure: big `99^{99}` over `/ 100`. No pairs, no 1, no choices.

## As built
Intro wall = 99 cards (11 per row, no shrink to 99^99; the exponent expression appears in `question`). sol1 table "copies | leaves" with rows 1-4; sol2 = 4 sample pairs + lonely card, a 10x10 "last hundred" grid (99 cells fade, 1 amber stays); asked L1 = four "100" boxes slide away, "?" sticky + "smaller than 100". Traps cards A top-left, B top-right, C/D below.
After review: asked = the exponent turns green (no ring); traps C strikes only "base 9", D strikes "our number ends in 1"; variant L0 = large 29^50, L1 = one-line card + "÷ 30"; variant-answer pair cards read 29, "29^50 ÷ 30" stays top right. Exponents have a base of at least 70 px.
