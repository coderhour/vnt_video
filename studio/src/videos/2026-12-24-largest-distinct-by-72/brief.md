# Build brief: 2026-12-24-largest-distinct-by-72

Question `amc_practice_amc8_mixed_template:c1-299` (level 4). Answer **C = 98712** (index 2). Variant answer **10296**.
Nearest video (NEAR, topic only): `2026-11-29-ababa-by-72` (72 = 8 x 9 tests on digit tiles). New scenes; its tile and test-badge style can be reused.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No figure in the bank: number tiles and equation rows only, nothing to scale.

Prompt (verbatim): "What is the largest five-digit number that is divisible by \(72\) and has five different digits?"
Choices: A 98568, B 98640, C 98712, D 98730, E 98760.

## Not on screen too early
- 72 = 8 x 9, the tests, 987 as a start: not before sol1. A tick on C or 98712 as a whole number (outside the choice row): not before sol1-eight L5 (L4 shows `987 ? ?`).
- 10296: not before variant-answer L6 (L5 shows `102 ? ?`).

## Scenes
- **intro**: five empty tiles; digits 0-9 float in a tray above. No finished number in the tiles.
- **question**: L0 prompt card. L1 marks "largest" and "divisible by 72". L2 marks "five different digits". L3 chips A and B. L4 chips C, D, E, the last three digits underlined as said.
- **asked**: L0 example tiles `4 4` with a cross ("no repeats"). L1 marks "largest".
- **try1**: prompt card, choices, countdown.
- **sol1-tests**: L0 `72 = 8 x 9`. L1 two badges "8 test" (violet) and "9 test" (green) joined into "72". L2 9 test: all five tiles glow, "digits add to a multiple of 9".
  L3 8 test: last three tiles glow, `1000 = 8 x 125` small.
- **sol1-nine**: L0 tiles `9 8 7 _ _`. L1 `9 + 8 + 7 = 24`, `6 + 5 = 11`. L2 number line 24 to 35 with 27 lit. L3 `27 - 24 = 3`; endings `30`, `21`, `12`, `03` in a column in that order.
- **sol1-eight**: L0 arrow down the column. L1 `730 = 8 x 91 + 2`, cross. L2 `721` odd, cross. L3 `712 = 8 x 89`, tick. L4 `987 ? ?`. L5 `98712`, C chip green, confetti.
  L6 "other starts: 986..., 985..., all smaller".
- **sol2**: L0 `98765` ("largest with different digits", ignoring 72). L1 `98765 / 72 = 1371`, "53 left over". L2 `98765 - 53 = 98712`. L3 number line step from 98765 down 53, tick.
  L4 "pick this when long division feels quick".
- **traps**: L0 card E 98760: `9+8+7+6+0 = 30`, "9 test: fail". L1 card D 98730: "9 test: pass", `730 = 8 x 91 + 2`, "8 test: fail". L2 card B 98640: both pass, `98712 - 72 = 98640`, "not the largest".
  L3 card A 98568: "divisible by 72: yes", the two 8s ringed red.
- **variant**: card "What is the smallest five-digit number that is divisible by 72 and has five different digits?" **try2**: same card.
- **variant-answer**: L0 tiles `1 0 2 _ _`, `1 + 0 + 2 = 3`. L1 tray 3-9: `3 + 4 = 7`, `9 + 8 = 17`. L2 totals 10 to 20, 18 lit, `18 - 3 = 15`. L3 endings `69`, `78`, `87`, `96`.
  L4 `269` and `287` odd, `278 = 8 x 34 + 6`, crosses. L5 `296 = 8 x 37`, tick, `102 ? ?`. L6 `10296`.
- **recap**: L0 `72 = 8 x 9`, two badges. L1 staircase going down, one step lit. L2 `<SignOff start={at(scene, 2, 0.4)} text="See you next time!" />`.

## Traps in one line each
A 98568: repeats the 8 · B 98640: passes, but 72 smaller · D 98730: only the 9 test · E 98760: only the 8 test (digits add to 30).

## Thumb
Chip "AMC 8 Practice", hook **"No Repeats Allowed!"** ("Allowed!" red); figure: five empty tiles with a "divides by 72" tag and loose digits 0-9. No 98-start, no choices.

## As built (differs from the plan above)
- Fixed cue offsets (words.json bunches these; read from the waveform + whisper): sol1-nine L0 digits 124/148/164, L3 endings 94/136/176/220;
  sol2 L0 digits 168/187/201/220/236; variant-answer L3 endings 46/87/131/178 (frames from the line start).
- A digit tray 0-9 sits under the tiles in sol1-nine, sol2 L0, variant and variant-answer: used digits fade, the biggest / smallest left turn violet.
- An "=" appears only with the last term of its row (no "98765 = 72 x 1371" without the 53). sol2 L1 row: `98765 / 72 -> 1371 times, 53 left over`.
- Example tiles in `asked`: `_ 4 _ 4 _`. C chip stands alone in sol1-eight (no choice row there); traps show the full row, each trap struck when it fails.
- Traps use the same two rows (8 test, 9 test) with the working: 760 = 8 x 95, 640 = 8 x 80, 568 = 8 x 71 (all in verify.py).
- Recap L1 stairs: 98730, 98721, 98712. SignOff starts on "See you" (not 0.4), so the stairs stay up while "first winner" is said.
