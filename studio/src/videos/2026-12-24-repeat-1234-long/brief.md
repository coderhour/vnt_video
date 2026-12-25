# Build brief: 2026-12-24-repeat-1234-long

Question `amc_practice_amc8_mock_test_template:c2-226` (level 5). Answer **B = 1** (index 1). Variant answer **6**.
Parent (TWIN): `2026-11-18-repeat-1234-mod-11` (100 digits, no leftover digits, answer 6). Copy its Composition.tsx + parts.tsx. The difference:
2026 digits = 506 blocks **plus two extra digits 1, 2 at the right end**. Parent's Solution 3 is dropped.
`narration.json` (50 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920×1080, y down, stage above
y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, ticks on both pauses.

Prompt (verbatim): "A 2026-digit number is made by writing the digits 1, 2, 3, 4 over and over: \(123412341234\ldots\) What is the remainder when this number is divided by \(11\)?"
Choices: A 0, B 1, C 2, D 5, E 10.

## Not on screen too early
- The remainder 1 or ✓ on B: not before sol1-count L3 (L2 shows `12 − 11`, no result). 6: not before variant-answer L5 (L4 shows `50 − 44`, no result).
- 506, 1,012: 506 not before asked L1, 1,012 not before sol1-count L0.

## The strip
Parent `Strip` with the last tile changed: 5 tiles `1234`, "…", one tile `1234`, then a **half tile `12`** in amber (the extra digits), always at the right end.
Never let the strip end in 1234 in this video. The mark "ones digit" goes on the 2 of the half tile. In sol1-one and sol1-slide the parent's 1- and 2-block pictures stay as they are.

## Scenes
- **intro**: the strip types itself, counter "2026 digits", `÷ 11 = ?`. No keyboard.
- **question**: prompt card at L0; L1 marks "remainder … 11"; L2 choices as said; L3 nothing new.
- **asked**: L0 parent. L1 `2026 ÷ 4 = 506 blocks`, brace "506 blocks" over the tiles, half tile `12` tagged "2 extra digits". L2 parent.
- **try1**: parent.
- **sol1-one**, **sol1-slide**: parent, all lines and pictures unchanged (`1,234 = 11 × 112 + 2`; `10,000 = 9,999 + 1`; `9,999 = 11 × 909`).
- **sol1-tail** (new): L0 the row of tiles slides left two places and `12` lands behind it; tag "× 100" on the tiles. L1 `100 = 9 × 11 + 1`, `99 + 1`; every tile keeps its "leaves 2" chip.
- **sol1-count** (parent sol1-count): L0 `506 × 2 = 1,012`. L1 `1,012 = 92 × 11`, all full tiles fade, "leaves 0". L2 only `12` stays, `12 − 11`. L3 `= 1`, B badge, confetti.
- **sol2** (parent sol2): L0–L2 parent (place-value signs + − + − from the right). L3 the half tile: 2 gets +, 1 gets −: `2 − 1 = 1`. L4 the next tile: 4 +, 3 −, 2 +, 1 −:
  `4 − 3 + 2 − 1 = 2`; two more tiles copy it. L5 `506 × 2 = 1,012`, `1,012 + 1 = 1,013`. L6 `1,013 − 92 × 11 = 1`, with `92 × 11 = 1,012`, ✓. L7 parent.
- **traps** (parent TrapCards): L0 A 0: strip with the half tile greyed out, `1,012 = 92 × 11`, "leaves 0". L1 C 2: one tile, `leaves 2`. L2 D 5: `1 + 2 + 3 + 4 = 10`, `506 × 10 + 1 + 2 = 5,063`,
  `5,063 ÷ 9` leaves 5. L3 "digit sum: for 9, not for 11"; strike the D chip. L4 E 10: signs from the LEFT end, + − + −; total `−1,013`. L5 `−1,013 + 92 × 11 = −1`, then `−1 + 11 = 10`; strike the E chip; arrow "start here" at the ones digit.
- **variant**: card "A 50-digit number is made by writing 1357 over and over. What is the remainder when it is divided by 11?"; strip of `1357` tiles ending in a half tile `13`. **try2**: parent.
- **variant-answer**: L0 `50 = 12 × 4 + 2`, half tile `13`. L1 `3 − 1 = 2`. L2 `7 − 5 + 3 − 1 = 4`. L3 `12 × 4 = 48`, `48 + 2 = 50`. L4 `44 = 4 × 11`, `50 − 44`. L5 `= 6` badge.
- **recap**: L0 parent. L1 three chips "one block", "how many blocks", "extra digits" (the last amber). L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 0 forgets the extra 12 · C 2 is one block only · D 5 is the remainder by 9 (digit sum 5,063) · E 10 starts the signs on the left (−1,013).

## Thumb
Chip "AMC 8 Practice", hook **"What's Left Over?"** ("Over?" red); figure: the strip `1234 1234 1234 …` running off the right edge, with `÷ 11`. No half tile, no signs, no answer.
