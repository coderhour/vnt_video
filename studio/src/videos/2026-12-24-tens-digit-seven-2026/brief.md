# Build brief: 2026-12-24-tens-digit-seven-2026
Question `amc_practice_amc8_mock_test_template:c2-222`. Answer **4** (choice C, index 2). Variant (tens digit of 24^75) answer **2**.
Prompt: "What is the tens digit of \(7^{2026}\)?" Choices: 0, 3, 4, 6, 9.
Parent: `2026-11-18-tens-digit-3-2026` (TWIN: base 3 there; this question is that video's own variant). Both solutions come from `2026-12-24-seven-2026-by-hundred` (its remainder is 49).
Space the three apart.

## Global
Line numbers are 1-based within a scene (`sol1-list L2`). `caption_digits` is on, with `captions` overrides: keep them. Math at 48 px or more, stage above y = 860.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s; each chip pulses
as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5), question still visible (try2: the variant question, no choices). Recap last line: SignOff card.
The chosen chip turns green, with the chime at the END of the line, only on the reveal line. Badge "AMC 8-style · Level 4".
Colors as in the parent: kept last two digits #0cc281, dropped hundreds grey #9aa3ad, the tens digit violet #7b61ff outline, `01` amber #f59f0a.

## Scenes
- intro / question: the parent's giant number (Figure A) with sevens: `7 × 7 × 7 × … × 7`, brace "2026 sevens", `= 7^{2026}`, digit boxes ending `? ?`, tens box violet. Chips on question L3.
- asked: L1 365 with its 6 ringed. L2 only the last two boxes stay lit.
- sol1-list: a 4-cell table `7^1 … 7^4`. L2 `100 × 7 = 700`, "still hundreds". L3 cell 07, `7 × 7 = 49`, cell 49. L4 `49 × 7 = 343` (3 grey), cell 43. L5 `43 × 7 = 301` (3 grey), cell 01 amber.
  L6 loop arrow from 01 back to 07.
- sol1-rounds: L1 2026 above the loop. L2 `4 × 506 = 2024`, ×506 counter. L3 `2026 − 2024 = 2`, marker takes two steps. L4 cell 49 big, tens box still "?". L5 the 4 gets the violet box and turns green, chip C green.
- sol2: L1 sevens pair up, each pair 49. L2 `2026 ÷ 2 = 1013`, `49^{1013}`. L3 `50 × 49 = 2450`. L4 `2450 − 49 = 2401`, 01 amber. L5 `…01 × …01 = …01`. L6 the 49s pair up, one left alone (1012 + 1).
  L7 `…01 × 49 = …49`, the 4 ringed.
- traps: the 4-cell table stays. L1 E 9: the ones digit of 49. L2 A 0: first cell 07. L3 A again: cell 01 after 2024, "+ 2 more". L4 B 3 and D 6: all four cells light in turn. L5 row "tens digits: 0, 4, 4, 0".
  L6 number the cells 1st to 4th.
- variant: `24^{75}`, "tens digit?".
- variant-answer: L1 `24 × 24 = 576` (5 grey), 76. L2 `76 × 24 = 1824` (18 grey), 24. L3 two-spot loop: odd → 24, even → 76. L4 75 "odd", 24 lit, tens box "?". L5 the 2 turns green.
- recap: L1 "keep two digits". L2 loop icon + leftover steps. L3 SignOff.

## Not on screen early
Any ending of a power of 7, or "4" as a loop length, before sol1-list; a marked 4 or chip C before sol1-rounds L5; the endings of 24 before variant-answer, the marked 2 before its L5.

## Traps
A 0: first spot 07 (bank), or stopping at 01. E 9: ones digit of 49 (bank). B 3 and D 6: never a tens digit of a power of 7 (0, 4, 4, 0).

## Thumb
Chip "AMC 8 Practice". Hook: "Find the **tens spot**". Figure: `7^{2026}` with boxes `… ? ?`, the tens box violet and glowing. No 49, no table.
