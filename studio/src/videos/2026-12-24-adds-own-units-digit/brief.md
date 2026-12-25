# Build brief: 2026-12-24-adds-own-units-digit
Question `amc_practice_amc8_mixed_template:c2-001`. Answer **494 (B, index 1)**. Variant (start at 7, 40th number) answer **206**.
Parent: none (NEAR 2026-11-29-list-adds-its-place, which adds the place, not the digit, and wants a sum). No bank figure.
Prompt (verbatim): A list starts with \(3\). Each next number is the number before it plus its own units digit, so the list begins \(3, 6, 12, 14, 18, \ldots\) What is the \(100\)th number in the list?
Choices: A \(492\) · B \(494\) · C \(496\) · D \(498\) · E \(500\)

## Global rules
- Line numbers are 1-based within a scene; `narration.json` + `verify.py` are the contract. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style · Level 4".
- Purple #7b61ff = unknown / in focus, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card and A-E choice row together from the "five choices" line at the latest and through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: value and choice chip appear on that line only (one strong beat + chime). recap last line = SignOff card.
- Main object: **number trail**, a row of rounded tiles with the place (1st, 2nd, ...) in grey below, the units digit in purple, and "+digit" on the arrow to the next tile. Trail and places >= 48 px; scroll, never shrink.

## Scenes
- **intro**: one tile 3, its digit lifts off and lands as "+3"; the next tile shows "?".
- **question**: L2 rule chip "+ its own units digit". L3 tiles 3, 6, 12, 14, 18 land on the words. L4 far tile "100th: ?". L5 choices.
- **asked**: L1 12, digit 2 lit, 12 + 2 = 14. L2 trail fades to the 100th tile, "99 steps".
- **loop**: L1 tiles 26, 32. L2 34, 38, 46, 52. L3 units digits drop into a second row from the 3rd tile, brackets of four. L4 wheel 2, 4, 8, 6 with arrows. L5 2 + 4 + 8 + 6 = 20. L6 hops of +20 over 12, 32, 52.
- **jump**: L1 3rd = 12, 100 - 3 = 97. L2 97 = 24 x 4 + 1. L3 24 x 20 = 480, 12 + 480 = 492. L4 tile 99th: 492, arrow +2 to "?". L5 reveal 494, chip B.
- **sol2**: L1 every fourth tile lights up. L2 4th 14, 8th 34, 12th 54. L3 hops +20. L4 100 = 25 x 4, 24 jumps. L5 14 + 480 = 494. L6 chip "place is a multiple of the loop length".
- **traps**: trail 492 (99th), 494 (100th), 498 (101st); cards A, D on their tiles; C 496 beside the arrow with no tile; E 5 x 100 = 500 with 20 / 4 = 5 as the average step; L5 wheel, no 0 on it.
- **variant / try2**: start tile 7, far tile "40th: ?". **variant-answer**: L1 tiles 7, 14, 18, 26, 32, 34, digits 4, 8, 6, 2 on the wheel. L3 40 - 2 = 38, 38 = 9 x 4 + 2. L4 9 x 20 = 180, 38th: 194. L5 39th: 198, "+8". L6 reveal 206.
- **recap**: wheel + "+20 per loop"; sign-off.

## Not on screen
Tiles after 18 before loop L1; "20" or a bracket of four before loop L3; 492, 494, 498 other than as choices before jump L3-L5 (498 before traps); 14, 18 of the variant before variant-answer; 206 before its L6.

## Traps
A 99th number. D 101st number. C never in the list (494 is followed by 498). E average step 5 times 100; no number in the list ends in 0.

## Thumb
Chip "AMC 8 Practice", hook "Where Will It Land?" (last word red), trail 3, 6, 12, 14, 18, "?". No loop, no choices.
