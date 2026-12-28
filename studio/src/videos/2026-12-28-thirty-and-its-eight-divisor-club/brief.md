# Build brief: 2026-12-28-thirty-and-its-eight-divisor-club

Question `amc_practice_amc10_number_theory_template:c4-001` (AMC 10, level 4). Answer **C = 49** (index 2). Variant (up to 100, exactly 6 divisors) answer **16**.
Parent: `2026-12-24-exactly-18-divisors` (same rule and structure). `narration.json` (58 lines, don't split any) and `verify.py` are the contract.
Lines are 0-indexed. 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the
question card visible, chime at the END of each reveal line. App only: scenes + Thumb, no mp4; replace `CHAPTERS` in meta.json with the lines from tts.py.

Prompt (verbatim): "For how many positive integers \(n\le 300\) does \(n\) have exactly \(8\) positive divisors?"
Choices: A \(44\), B \(47\), C \(49\), D \(52\), E \(55\).

## What differs from the parent
- Limit is **300 and 300 counts** (`n <= 300`), not "less than 1000". 8 divisors, not 18. Three shapes, not four, and all three give numbers (the parent's p^17 is struck out; here p^7 gives 128).
- Shapes `p^7`, `p^3 q`, `p q r`; counts 1, 16, 32. No squares table, no 768 / 288 / 800 / 972, no "13 counts one family".
- `sol1-rule` (the 12 table) and `asked:0` are the parent's scenes as they are. The scoreboard and pair table are the parent's with new content.
- Solution 2 is new: sort by the number of twos (the parent's "square x prime" does not work here). All traps and the variant are new.

## Colours and pieces
`p^7` amber #f59e0b, `p^3 q` purple #7b61ff, `p q r` green #0cc281; too big / traps red #ef4343; pass #21c45d.
Scoreboard as parent: three cards at x 1440..1840, y 150 / 330 / 510, each 160 tall, shape on top, count below ("?" until found), up from `sol1-seventh` to `sol1-total`.
No bank figure and nothing drawn to scale, so no figure coordinates to check. No "!" after a number on screen.

## Not on screen too early
- 49 only as choice C before `sol1-total:1` (on :0 show `1 + 16 + 32 = ?`). A tick on C not before that line.
- Shapes not before `sol1-shapes:2`; 128 not before `sol1-seventh:0`; 16 not before `sol1-cubes:5`; 32 as a count not before `sol1-trios:9`.
- `intro` may show 30 and its divisors, but never `2 x 3 x 5`. Never say or show that 30 is a trio before `sol1-trios`.
- Variant 16 not before the end of `var-sol:3` (show `1 + 8 + 4 + 2 + 1 = ?` first).

## Scenes
- **intro**:0 big `30` with eight chips 1 2 3 5 6 10 15 30, badge 8; empty "?" number cards around it on "how many numbers".
- **question**: :0 full prompt card, marks on "n <= 300" and "exactly 8". :1 choices A B C on their words. :2 D E. :3 name, no change.
- **asked**: :0 12 with chips 1 2 3 4 6 12, badge 6. :1 goal chips `1 <= n <= 300`, `exactly 8 divisors`. **try1** pause card.
- **sol1-rule**: :0 `12 = 2^2 x 3^1`. :1 columns 2^0 2^1 2^2. :2 rows 3^0 3^1. :3 cells 1 2 4 / 3 6 12, `(2 + 1) x (1 + 1) = 3 x 2 = 6`.
- **sol1-shapes**: :0 `8 = ?`. :1 rows `8`, `4 x 2`, `2 x 2 x 2`. :2 each factor drops by 1 to an exponent: `7: p^7`, `3, 1: p^3 q`, `1, 1, 1: p q r`. :3 note "p, q, r: different primes".
- **sol1-seventh**: :0 `2^7 = 128`, `128 <= 300` tick, amber chip. :1 `3^7 = 2187` red; scoreboard amber = 1.
- **sol1-cubes**: three lanes, header `p^3 x q`. :0 `2^3 = 8`. :1 `300 / 8 = 37.5`, `q <= 37`. :2 prime chips with 2 struck, then 3 5 7 11 13 17 19 23 29 31 37, badge 11.
  :3 `3^3 = 27`: 2 5 7 11 tick (3 struck, "used up"), small `27 x 11 = 297`, badge 4. :4 `5^3 = 125`: `125 x 2 = 250` tick, `125 x 3 = 375` cross, badge 1.
  :5 `7^3 = 343` red; `11 + 4 + 1 = 16`; purple = 16.
- **sol1-trios**: table `start | product | last prime | how many`, x 120..1380, one row per line. :0 header `p < q < r`, note "30 = 2 x 3 x 5, listed once".
  :1 row `2, 3 | 6`, note `300 / 6 = 50`. :2 5 7 11 13 17 19 23 29 31 37 41 43 47, 13. :3 `2, 5 | 10`: 7 11 13 17 19 23 29, 7 (`300 / 10 = 30`).
  :4 `2, 7 | 14`: 11 13 17 19, 4 (`14 x 23 = 322` red). :5 `2, 11 | 22`: 13, 1 (`22 x 13 = 286`, `22 x 17 = 374` red). :6 `3, 5 | 15`: 7 11 13 17 19, 5 (`300 / 15 = 20`).
  :7 `3, 7 | 21`: 11 13, 2 (`21 x 13 = 273`, `21 x 17 = 357` red). :8 grey struck: `2 x 13 x 17 = 442`, `3 x 11 x 13 = 429`, `5 x 7 x 11 = 385`.
  :9 count column adds `13 + 7 + 4 + 1 + 5 + 2 = 32`; green = 32.
- **sol1-total**: :0 `1 + 16 + 32 = ?`. :1 REVEAL `= 49`, badge "49 (C)", chime.
- **sol2-odd**: table, one row per number of twos: 0, 1, 2, 3, "4, 5, 6", 7. Columns `twos | divisor count | odd part | how many`. :0 table with empty cells.
  :1 row 0: `3, 5` -> 5, `3, 7` -> 2, `27 x 5, 27 x 7, 27 x 11` -> 3; badge 10.
- **sol2-twos**: :0 row 1: `x 2`, "odd part: 4 divisors", small demo 15: 1 3 5 15, then doubled 2 6 10 30. :1 `300 / 2 = 150`; pairs starting with 3, 5, 7, 11: 13, 7, 4, 1
  (3 x 5..47, 5 x 7..29, 7 x 11..19, 11 x 13). :2 `27 = 3^3`, `125 = 5^3`; `25 + 2 = 27`, badge 27 (label "27 numbers" so it is not mixed up with 3^3).
  :3 row 2: `x 3`, "8 is not a multiple of 3", badge 0. :4 row 3: `x 4`, "odd part: 2 divisors, a prime", `8 x 3 .. 8 x 37`, badge 11.
  :5 row "4, 5, 6": `x 5, x 6, x 7` red, 0; row 7: `x 8`, odd part 1, 128, badge 1. :6 `10 + 27 + 11 + 1 = 49`. :7 tag "same numbers, new order".
- **traps**, one red card per line, every one a "what you'd get if": see below. Working in small text on the card.
- **variant**:0 card "up to 100, exactly 6 divisors", no choices. **try2** same card + countdown.
- **var-sol**: :0 `6: p^5`, `3 x 2: p^2 q`. :1 `2^5 = 32` tick, `3^5 = 243` red, 1. :2 `4 x`: 3 5 7 11 13 17 19 23, 8 (`100 / 4 = 25`).
  :3 `9 x`: 2 5 7 11, 4; `25 x`: 2 3, 2; `49 x`: 2, 1; then `1 + 8 + 4 + 2 + 1 = ?`, REVEAL 16 at the end of the line, chime.
- **recap**: :0 "find every shape, list from the smallest primes, stop at the limit" with the three shapes. :1 `<SignOff text="See you at the next one!" />`.

## Traps
- A 44: only 2 is cubed: `1 + 11 + 32`, missing 27 x 2, 5, 7, 11 and 125 x 2.
- B 47: misses 128 and 250, `49 - 2`.
- D 52: one step too far in the cube lists: `8 x 41 = 328`, `27 x 13 = 351`, `125 x 3 = 375`, `49 + 3`.
- E 55: one step too far in the six trio lists: `6 x 53 = 318`, `10 x 31 = 310`, `14 x 23 = 322`, `22 x 17 = 374`, `15 x 23 = 345`, `21 x 17 = 357`, `49 + 6`.
The bank has no choice notes, so keep the "what you'd get if" wording.

## Thumb
Title: "Thirty Has Eight Divisors. Who Else? | AMC 10 Number Theory" (59). Chip "AMC 10 Practice", hook **"How Many Match?"** ("Match?" red).
Figure: a big `30` card with its eight divisor chips, beside three blank cards marked "?" and a tag "up to 300". No shapes, no 128, no 49, no choices.

## As built
- Choices A-E are on screen from the start of `question` (lit on their words), and in `asked` / `try1`, so the card and choices show well before frame 240 of the question scene.
- `sol2` table columns are `twos | multiplier | odd part needs | how many` (the multiplier is the factor the twos put on the divisor count); details under the table.
- Scoreboard counts for p^7 / p^3q are on screen from the start of `sol1-trios`; `Total` shows `1 + 16 + 32 = ?` before `= 49`.
- Variant answer (16) shows as `1 + 8 + 4 + 2 + 1 = 16` at the end of `var-sol:3`, with a chime (no circle badge: it would overlap the captions).
