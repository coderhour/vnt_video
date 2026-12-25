# Build brief: 2026-12-24-ab2ba-by-nine
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-045` (Level 4). Answer **10** (choice C, index 2). Variant (AB5BA, A and B different) **9**.
No parent (NEAR). For digit tiles, look at `2026-11-15-abcabc-div-88`. Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "How many five-digit numbers of the form AB2BA are divisible by 9? Here A and B are digits, A ≠ 0, and they may be equal."
Choices, in order: A 8, B 9, C 10, D 11, E 20.

## Figure
Five big digit tiles A, B, 2, B, A: both A tiles violet, both B tiles green, the 2 grey. Same colours for A and B everywhere.

## Scenes
- **intro**: the five tiles from frame 0; an arrow reads them left to right, then right to left. Pill "÷ 9 ?". No other digits.
- **question**: L0 name clip. L1 prompt card, tiles light up in turn. L2 highlight "divisible by 9". L3 highlight "A ≠ 0" and "may be equal". L4 choice chips.
- **asked**: L0 arcs join A-A and B-B, the 2 pulses. L1 tiles flip to 3 4 2 4 3 (an example, no verdict on it), then back.
- **try1**: pause, Countdown 5 s, tiles and prompt.
- **sol1**: L0 "+" signs between the tiles. L1 rule card "9 divides the digit sum ⇔ 9 divides the number". L2 `A + B + 2 + B + A = 2A + 2B + 2`. L3 "even", then tiles 9 9 2 9 9, `38`.
  L4 chips 9, 18, 27, 36. L5 9 and 27 fade (odd), 18 and 36 stay.
- **sol1-list**: L0 `2A + 2B + 2 = 18`, `2A + 2B = 16`, `A + B = 8`. L1 table (A, B): (1,7) (2,6) (3,5) (4,4) (5,3) (6,2) (7,1) (8,0), count `8`. L2 (0, 8) in red, "can't start with 0". L3 `= 36`, `34`, `A + B = 17`.
  L4 (8, 9), (9, 8), count `2`. L5 `8 + 2` with no result. L6 `= 10`, Answer "10 C", chime.
- **sol2**: table with one row per A, 1 to 9. L0 empty rows, header "A + B = 8 or 17". L1 row 1: B = 7, 16 crossed out. L2 rows 2-7 fill one by one: 6, 5, 4, 3, 2, 1; bracket `7`. L3 row 8: 0 and 9, `2`. L4 row 9: 8, `1`. L5 `7 + 2 + 1 = 10`. L6 nothing new.
- **traps**, cards in choice order: A 8 (sum 17 missing); B 9 (eight pairs plus (0, 8), sum 17 missing); D 11 (10 plus 08280 = 8,280, four digits); E 20 (L3 `10 × 2`; L4 (1, 7) and (7, 1) both light up in the list).
- **variant**, **try2**: tiles A, B, 5, B, A; "A ≠ 0", "A and B different".
- **variant-answer**: L0 `2A + 2B + 5`, "odd", "at most 41" (tiles 9 9 5 9 9). L1 chips 9 and 27. L2 `A + B = 2`: (1, 1) red "equal", (2, 0) ✓, `1`. L3 `A + B = 11`: (2,9) (3,8) (4,7) (5,6) (6,5) (7,4) (8,3) (9,2), "11 is odd: never equal", `8`. L4 `1 + 8` with no result. L5 `= 9`, badge "9", chime.
- **recap**: L0 tiles with "+" signs; L1 the two pair lists, small; L2 `<SignOff text="See you next time!" />`.

## Traps
A 8: only A + B = 8. B 9: only A + B = 8, with A = 0 let in. D 11: A = 0 let in. E 20: ten doubled for swapped letters, though both orders are listed.

## Not on screen before
- 10 as a count: sol1-list L6 (its chip is fine). The digit sum, or any working pair: sol1 / sol1-list. The variant's sums, pairs or answer: variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"Can 9 fit?"**. Figure: the tiles A B 2 B A, violet / green / grey, with "÷ 9" beside them. No digits for A or B, no plus signs.
