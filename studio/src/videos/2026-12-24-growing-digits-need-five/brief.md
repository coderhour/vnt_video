# 2026-12-24-growing-digits-need-five (amc_practice_amc8_mock_test_template:c2-921)
**Answer:** 56, choice B (index 1). **Variant answer:** 36.

**Prompt (verbatim):** How many four-digit numbers have digits that get larger from left to right (each digit is larger than the one before it) and include the digit \(5\)?
**Choices:** A 28, B 56, C 70, D 84, E 126

**Parent:** 2026-12-01-sofia-climbing-digits (NEAR: rising digits, but no divisibility here). Very close sibling: 2026-12-24-five-rise-with-a-five (five digits, two teams around the 5). Keep the looks apart.
This video's own look: a club with four spots and a queue of digit characters. Digits inside stand in order of height, like growing plants.

Conventions: line refs are scene:line, counted from 0. The 5 = green #0cc281 with a ticket, other digits violet #7b61ff. Traps red #ef4343, correct #21c45d. Numbers at 48 px or more, stage above y = 860.
No bank figure. Digit characters grow with their digit; nothing is measured, so nothing on screen can give the answer away.

## Scenes
- intro:0 four empty spots, a loose 5 beside them, a small "growing" arrow. No ticket yet.
- question:0 spots shrink; :1 prompt card (full bank wording); :2 underline "larger from left to right", then "include the digit 5"; :3 chips A to E.
- asked:0 2 4 5 9, tick; :1 2 4 6 9 cross "no 5", 2 5 5 9 cross on the flat step; :2 a 0 walks to the first spot, turns red, "only 3 digits". The question card and the chips stay on top.
- try1 pause card.
- ticket:0 the club, the 5 waits outside, shows its ticket and walks in; :1 three spots left, queue 1 2 3 4 6 7 8 9, label 8; :2 1, 7 and 4 walk in, all four line up as 1 4 5 7; :3 "1 group = 1 number".
- count:0 the queue on the right, a digit fades after each pick; slots 8, 7, 6, `8 × 7 × 6 = 336`; :1 1 7 4 and 4 7 1 in one box "same group"; :2 the box lists all six orders of 1, 4, 7, `3 × 2 × 1 = 6`, `336 ÷ 6`; :3 `336 ÷ 6 = ?`; :4 reveal 56, chip B green.
- sol2:0 strip 1 to 9 from the start; a big box "every growing number", a red part "no 5"; :1 "choose a set of 4"; :2 `9 × 8 × 7 × 6 = 3024`; :3 `4 × 3 × 2 × 1 = 24`; :4 `3024 ÷ 24 = 126` on the box.
- sol2-less:0 the 5 dims on the strip; :1 `8 × 7 × 6 × 5 = 1680`, `1680 ÷ 24 = 70` on the red part; :2 the red part slides off, `126 − 70 = 56`; :3 card "count what you don't want".
- traps, chip row on top (the chip turns red with its picture, struck at the flaw), one red card each: :0 A, 5 plus two digits, 28; :1 C, four digits with no 5, 70; :2 E, the whole box, 126; :3 D, `9 × 8 × 7 ÷ 6 = 84`, a cross at "0 in the queue"; :4 0 1 5 8 turns into 158.
- variant:0 three spots, falling steps 8 5 0; :1 underline "include the digit 5". try2 pause.
- variant-answer:0 the 5 is in, two spots left, the queue 1 2 3 4 6 7 8 9 appears, a 0 joins it and walks to the last spot, green tick, then goes back to the queue in :1; :1 queue 0 1 2 3 4 6 7 8 9; :2 `9 × 8 = 72`, `72 ÷ 2 = ?`; :2 also "8, 0 and 0, 8: same pair"; :3 the pair 8, 0 and the 5 line up in one falling order; :4 reveal 36.
- recap:0 the 5 walks in first, three others follow; :1 0 with a cross on the growing row, a tick on the shrinking row; :2 `<SignOff text="See you soon!" />`.

## Traps
- A 28: only two other digits, a three-digit number (bank).
- C 70: four digits from the other eight, so no 5 (bank).
- D 84: zero allowed in the queue.
- E 126: every growing number, 5 or not (bank).

## Not on screen before
The ticket and club: ticket:0. 336: count:0. 56 as the answer: count:4. The box and 126, 70 as counts: sol2 on. "Zero is welcome": variant-answer:0 (the example 850 in the variant is fine). 36: variant-answer:4. The choice chips are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Who Gets a Spot?"**, figure: four growing ? characters and a loose 5. No answer, no choices, no ticket.
