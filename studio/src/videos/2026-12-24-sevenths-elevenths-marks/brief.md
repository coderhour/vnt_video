# Build brief: 2026-12-24-sevenths-elevenths-marks

Question `amc_practice_amc8_arithmetic_template:c1-821` (level 4). Answer **B = 1/77** (index 1). Variant (1/6 and 1/10) answer **1/30**.
Nearest video (NEAR, that one counts shortest pieces): `2026-11-19-stick-red-blue-marks`; reuse its ruler, ticks and gap-label helpers. All scenes are rebuilt with new numbers.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "On a number line from \(0\) to \(1\), a mark is placed at every multiple of \(\frac{1}{7}\) and at every multiple of \(\frac{1}{11}\). The marks cut the segment into pieces. What is the length of the shortest piece?"
Choices: A \(\frac{1}{154}\), B \(\frac{1}{77}\), C \(\frac{2}{77}\), D \(\frac{4}{77}\), E \(\frac{1}{18}\).

## Not on screen too early
- Before sol1-ruler: the 0-1 line has NO marks at all (labels "every 1/7" above, "every 1/11" below), so nothing can be measured. No 77-step ruler outside the choice row.
- 1/77 as the answer not before sol1-gaps L7 (L6 shows `1 step of 77 = ?`). Variant: line without marks; no 30 before variant-answer L0, no 1/30 before L4.

## Scenes
- **intro**: plain line 0 to 1, a red "1/7" stamp and a blue "1/11" stamp hover over it.
- **question**: L1 the line. L2 the two stamps with labels. L3 "shortest piece = ?". L4 choices A 1/154, B 1/77, C 2/77, D 4/77, E 1/18 as read.
- **asked**: L0 chips "1/7 spacing" and "1/11 spacing". L1 goal card "length of the shortest piece".
- **sol1-ruler**: L1 `7 x 11 = 77`, line becomes a 0-77 ruler, to scale. L2 `77 / 7 = 11`, red ticks. L3 `77 / 11 = 7`, blue ticks. L4 chips "sevenths: multiples of 11", "elevenths: multiples of 7".
- **sol1-gaps**: L0 red labels 11 22 33 44 55 66. L1 blue labels 7 14 21 28 ... 70. L2-L4 zoom on 0-22: marks 0 7 11 14 21 22, gap labels 7, 4, 3, 7, 1 as said; the 21-22 piece glows on L4.
  L5 chip "marks on whole steps -> every piece >= 1 step". L6 `1 step of 77 = ?`. L7 `1/77`, B green.
- **sol2**: L1 11 between 7 and 14, distances 4 and 3, cross. L2 21 | 22, tick, chip "whole steps: never closer than 1". L3 `2/7 - 3/11`. L4 `22/77 - 21/77 = 1/77`. L5 "read every gap" vs "hunt for neighbors".
- **traps**: one card per choice, below.
- **variant**: plain line, "every 1/6" and "every 1/10". **variant-answer**: L0 0-30 ruler. L1 `30 / 6 = 5`, `30 / 10 = 3`, ticks at 5 10 15 20 25 and 3 6 ... 27 (15 is shared). L2 5 and 6 glow.
  L3 `1 step of 30 = ?`. L4 `1/30`. L5 `2/60 = 1/30`.
- **recap**: L0 both tick rows on one ruler. L1 two closest marks glow. L2 `<SignOff text="See you next time!" />`.

## Traps in one line each
D 4/77: first two marks after 0 only, `1/7 - 1/11` (L0-L1) · C 2/77: a real piece, 33 to 35 (L2) · E 1/18: adds 7 + 11, longer than 4/77 (L3) · A 1/154: half a step, no marks that close (L4).

## Thumb
Chip "AMC 8 Practice", hook **"Tiniest Piece?"** ("Piece?" red). Figure: line 0 to 1 with stamps 1/7 and 1/11, no ticks, no 77.
