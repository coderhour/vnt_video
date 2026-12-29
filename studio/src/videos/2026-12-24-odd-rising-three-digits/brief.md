# 2026-12-24-odd-rising-three-digits (amc_practice_amc8_counting_template:c1-678)
**Answer:** 50, choice C (index 2). **Variant answer:** 34.

**Prompt (verbatim):** How many odd three-digit numbers have each digit larger than the digit to its left?
**Choices:** A 28, B 35, C 50, D 56, E 84

**Parent:** 2026-11-29-one-step-digits (NEAR: format only). Close sibling: 2026-12-24-even-climbing-digits (four digits, even; its variant is this very question, so keep the two apart in playlists).
This video's own look: three doors in a row, the last one with a number plate. The plate picks the case.

Conventions: line refs are scene:line, counted from 0. Endings: 3 = blue #3c83f6, 5 = green #0cc281, 7 = violet #7b61ff, 9 = amber #f5a524. Traps red #ef4343, correct #21c45d. Numbers at 48 px or more, stage above y = 860.
No bank figure. Nothing is measured, so nothing on screen can give the answer away.

## Scenes
- intro:0 three doors with ? plates, each a step higher; an "odd" tag on the last one.
- question:0 doors shrink; :1 prompt card, underline "each digit larger than the digit to its left"; :2 underline "odd three-digit numbers"; :3 chips A to E.
- asked:0 doors 2 4 7 with up arrows, tick; :1 doors 2 4 8, the 8 turns red, cross; :2 a 0 tries the first door, struck out.
- try1 pause card.
- ends:0 the last door lights up; :1 plates 1, 3, 5, 7, 9 above it, the 1 is struck out; :2 two tiles slide into order in the first two doors, "1 pair = 1 number".
- small-ends:0 plate 3: tiles 1 2, number 123, count 1; :1 plate 5: tiles 1 2 3 4; :2 pairs drawn as links from 1 (3), from 2 (2), from 3 (1), count 6; :3 plate 7: tiles 1 to 6, `5 + 4 + 3 + 2 + 1 = 15`.
- end-nine:0 plate 9: tiles 1 to 8, `8 × 7 = 56`; :1 tiles 3 6 and 6 3 merge into one pair, `56 ÷ 2 = 28`; :2 `1 + 6 + 15 + 28 = ?` in the four colours; :3 reveal 50, chip C green.
- sol2:0 the middle door lights up, labels "below" and "odd above"; a table grows, one row per middle digit: :1 `1 × 4 = 4`; :2 `2 × 3 = 6`; :3 `3 × 3 = 9`; :4 `4 × 2 = 8`, `5 × 2 = 10`;
  :5 `6 × 1 = 6`, `7 × 1 = 7`; :6 a 1 and a 9 try the middle door, both struck out; :7 `4 + 6 + 9 + 8 + 10 + 6 + 7 = 50`; :8 card "small products".
- traps, one red card each: :0 A, only the amber case, 28; :1 B, the violet case missing, `50 − 15 = 35`; :2 E, all rising numbers, 248 inside, 84; :3 D, `8 × 7 = 56` with the ÷ 2 missing.
- variant:0 three doors, an "even" tag on the last one. try2 pause.
- variant-answer:0 plate 2, only a 1 below, struck out; :1 plate 4, 3; :2 plate 6, `4 + 3 + 2 + 1 = 10`; :3 plate 8, `7 × 6 ÷ 2 = 21`; :4 `3 + 10 + 21 = ?`; :5 reveal 34.
- recap:0 the last door lights first, then the two before it; :1 `50 + 34 = 84`; :2 `<SignOff text="See you on the next climb!" />`.

## Traps
- A 28: only the numbers that end in nine (bank).
- B 35: endings in seven left out (bank).
- D 56: endings in nine only, and the halving forgotten.
- E 84: the odd rule ignored (bank).

## Not on screen before
Struck-out 1 and "fix the last digit": ends. Counts 1, 6, 15: small-ends; 28 as a count: end-nine:1. 50 as the answer: end-nine:3. The middle-digit table: sol2. 34: variant-answer:5. The choice chips are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Where Do You Start?"**, figure: three rising doors with ? plates and an "odd" tag. No answer, no choices, no list.

## As built
Doors are 150×190 arches, each a step higher, with "<" between them; ending tally (3, 5, 7, 9 and 2, 4, 6, 8) at x 1500; digit pool tiles under the doors.
ends:2 tiles 6 and 3 slide into the first two doors; small-ends:2 uses arcs between pool tiles; end-nine:1 pairs 3 6 and 6 3 merge; sol2 table on the right (x 1020), sum under the doors.
Traps are a 2×2 grid of cards with ending plates (struck = left out) instead of a figure. Caption of end-nine:1 reads "3 then 6" (no hyphen wrap).
After review: ends:2 uses 9 as the example last digit (369); sol2 has a strip of the digits 1 to 9 under the doors (middle violet, below green, odd above amber);
trap E shows the endings 3 to 9 with 4, 6, 8 struck; variant-answer:1 has pair arcs, :2 partner counts, and :0 says why ending in 2 gives 0.
