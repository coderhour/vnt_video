# Build brief: 2026-12-24-twelve-with-digit-sum-thirty
Question `amc_practice_amc8_number_theory_template:c1-098`. Answer **5988** (choice D, index 3). Variant (digit sum 27) answer **2988**.
Prompt: "What is the smallest positive multiple of \(12\) whose digits add up to \(30\)?" Choices: 3999, 4998, 5898, 5988, 6888.
Parent: `2026-12-15-nines-fall-short` (NEAR: digit sum 2024 and 11). Its digit-tile strip can be reused; script is new.

## Global
Line numbers are 1-based within a scene (`sol1-x L2`). `caption_digits` is on, with `captions` overrides. Math at 48 px or more.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s;
each chip pulses as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5) with the question still visible; try2 has no choices.
Recap last line: SignOff card. The chosen chip turns green only on the reveal line.

## Main visual
Four digit tiles, about 150 px, first digit left. Badge "sum 30" (green when met) and badge "÷ 4: last two digits" framing the last two tiles.
The voice reads a four-digit number in pairs ("fifty-nine eighty-eight"); always show it as one number: 5988.

## Scenes
- intro: empty tiles "? ? ? ?" with the badges "sum 30" and "÷ 12". Do not commit to four tiles: let the row flicker between 2 and 6 tiles.
- question: L1-2 greeting and badge, L3 card, L4 chips.
- asked: L1 two job cards. L2 "smallest" arrow.
- sol1-rules: L1 `12 = 3 × 4`. L2 "digit sum 30 = 3 × 10 ✓". L3 `… 00 + last two`, frame on the last two tiles. L4 `9 + 9 + 9 = 27 < 30`, a fourth tile appears.
- sol1-low: L1 first tile, `30 − 27 = 3`. L2 3999, 99 odd ✗. L3 4 + {9, 9, 8}. L4 endings 89, 98, 99, each ✗.
- sol1-five: L1 5 + "25 left". L2 `25 − 18 = 7` for the second digit. L3 57 | 99 ✗. L4 58 | 89 ✗, 98 ✗. L5 59 | 79 ✗, 88 ✓, 97 ✗, `88 = 4 × 22`.
  L6 tiles assemble face down. L7 5988, chip D green.
- sol2: L1 frame on the last two tiles. L2 "_8": 88, sum 16. L3 "_6": 96, sum 15. L4 "_4 or less": at most `9 + 4 = 13`; 16 wins. L5 `30 − 16 = 14`.
  L6 `14 − 9 = 5`. L7 5, 9, 88. L8 pill.
- traps: A (L1) 3999, 99 ✗. B (L2) 4998, `98 = 4 × 24 + 2`. C (L3) 5898, 98 ✗. E (L4-5) 6888: both jobs ✓, then `6 + 8 = 5 + 9 = 14`, 5988 < 6888.
- variant: the card with "digits add up to 27".
- variant-answer: L1 27 = 3 × 9 ✓. L2 999 odd ✗, fourth tile. L3 `27 − 16 = 11`. L4 `11 − 9 = 2`, first tile 2. L5 other tiles face down. L6 2988; small check `2 + 9 + 8 + 8 = 27`.
- recap: L1 12 splits into 3 (digit sum) and 4 (last two digits). L2 sign-off.

## Not on screen early
5988 (outside the chips), or 59 and 88 joined, before sol1-five L7; the variant's 9 and 88 before variant-answer L6.

## Traps
A forgets the rule for 4 (bank). B even, but 98 is not a multiple of 4. C the same ending. E works but is not the smallest.

## Thumb
Chip "AMC 8 Practice". Hook: "How **Small?**". Figure: blank digit tiles with badges "sum 30" and "÷ 12". No candidate number.
