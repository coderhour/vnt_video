# Build brief: 2026-12-24-seventh-plus-third-2026
Question `amc_practice_amc8_mock_test_template:c2-219`. Answer **1** (choice B, index 1). Variant (365th digit of 1/7 + 2/3) answer **2**.
Prompt: "What is the 2026th digit after the decimal point in \(\frac{1}{7} + \frac{1}{3}\)?" Choices: 0, 1, 4, 6, 9.
Parent: `2026-12-01-seventh-plus-thirteenth` (NEAR). Reuse its digit strip, column addition, block pills and long-division ladder. Sibling, same group: `2026-12-24-eleventh-plus-thirty-seventh`.

## Global
Line numbers are 1-based within a scene (`sol1-add L2`). `caption_digits` is on, with `captions` overrides: keep them. Math at 48 px or more, stage above y = 860.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s; each chip pulses
as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5), question still visible (try2: the variant question, no choices). Recap last line: SignOff card.
The chosen chip turns green, with the chime at the END of the line, only on the reveal line. Badge "AMC 8-style · Level 4".
No figure in the bank, nothing is to scale: only fraction cards, digit strips (one tile per digit) and equation rows. The target place has an amber outline (#f59f0a).

## Scenes
- intro: strip `0. ? ? ? …` rushing left, a place counter spinning up to 2026. Blank tiles only.
- question: L2 `1/7 + 1/3`. L3 full prompt card. L4 chips.
- asked: L1 strip of blank tiles. L2 first tile tagged 1, a far tile tagged 2026 with "?".
- sol1-decimals: L1 strip 142857 142857 …, bracket of 6. L2 strip of 3s. L3 six 3s slide exactly under 142857.
- sol1-add: L1 columns 142857 + 333333. L2 result 476190. L3 `476190 < 1,000,000`, "no carry out". L4 the sum strip repeats; the last tile 0 pulses.
- sol1-land: L1 block pills. L2 `6 × 337 = 2022`, a ×337 counter, ruler tag 2022. L3 four blank tiles 2023-2026, `2026 − 2022 = 4`. L4 tiles 4, 7, 6 fill; the fourth stays "?".
  L5 it fills with 1, chip B green.
- sol2: L1 bottoms become 21. L2 `3/21 + 7/21 = 10/21`. L3 10 becomes 100, `100 ÷ 21 = 4 R 16`, write 4. L4 ladder, remainders 16, 13, 4, 19, 1 small and grey, digits 7, 6, 1, 9, 0. L5 remainder 10 loops back to the top.
  L6 fourth digit ringed. L7-8 pill.
- traps: the block 476190 with places 1-6 stays on screen. L1 C 4 = place 1. L2 D 6 = place 3. L3 E 9 = place 5. L4 A 0 = place 6. L5-6 ruler 2022 | 2023 2024 2025 2026 over tiles 4 7 6 1.
- variant: `1/7 + 2/3`, "365th digit?".
- variant-answer: L1 strip of 6s, six under 142857. L2 `142857 + 666666 = 809523`. L3 "< 1,000,000". L4 `6 × 60 = 360`, five tiles 361-365, 8 0 9 5 then "?". L5 fills with 2, green.
- recap: L1 one block looping. L2 "place ÷ block length → remainder → digit". L3 "remainder 0 → last digit", then SignOff.

## Not on screen early
Any decimal digit, or 6 as a block length, before sol1-decimals; 476190 before sol1-add L2; a marked 1 in the fourth tile or chip B lit before sol1-land L5; 809523 before variant-answer L2, the ringed 2 before L5.

## Traps
A 0: remainder read as 0. C 4: remainder read as 1. D 6: as 3. E 9: as 5. (All four from the bank's notes.)

## Thumb
Chip "AMC 8 Practice". Hook: "How far is **that?**". Figure: `1/7 + 1/3 = 0. ? ? ? … ?`, last tile glowing with a small flag. No decimal digits, no answer.
