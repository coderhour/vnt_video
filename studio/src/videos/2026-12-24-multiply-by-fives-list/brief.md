# Build brief: 2026-12-24-multiply-by-fives-list

App-only AMC 8-style explainer, `amc_practice_amc8_number_theory_template:c1-008` (Level 4). NEAR: new script and scenes; topic only shared with
`2026-12-14-thousand-divisors-zeros`. Scene style (2 and 5 chips) as in `2026-12-24-ends-in-two-or-five`, none of its numbers. Here the TWOS run out first.
Answer **18 (choice C, index 2)**. Variant answer **11**. Lines are 0-based.

Prompt (verbatim): "How many zeros are at the end of the product \(5 \times 10 \times 15 \times 20 \times \cdots \times 100\)?"
Choices: A 4, B 10, C 18, D 20, E 24.

## Figure
20 number tiles 5 ... 100, two rows of ten: top row odd multiples 5, 15, ..., 95; bottom row even multiples 10, 20, ..., 100. Chips: 2 = blue, 5 = amber #f5a524, joined pair = green "10".

## Scenes
- intro: tiles hop in one by one with x signs, result strip "...???". No zeros drawn.
- question: L1 the product; L2 "zeros at the end = ?"; L3 choices one by one.
- asked: L0 long blurred digit strip, then its right end framed with "?" (no count of boxes).
- try1 / try2: PauseCard, 5 s, question card still visible.
- sol1-fives: L0 10 = 2 x 5; L1 pair slot; L2 one 5 chip per tile, "20"; L3 second chip on 25, 50, 75, 100; L4 "20 + 4 = 24 fives".
- sol1-twos: L0 top row dims; L1 one 2 chip on each bottom tile, "10"; L2 second chip on 20, 40, 60, 80, 100, "+ 5"; L3 third chip on 40, 80, "+ 2"; L4 80 = 16 x 5, fourth chip, "+ 1"; L5 160 off the end of the row.
- sol1-answer: L0 "10 + 5 + 2 + 1 = [ ]", 2 chips pair with 5 chips; L1 fills 18; L2 choice C ticks, 6 lonely 5 chips.
- sol2: L0-L1 every tile splits into 5 x k, k = 1 ... 20; L2 the 5s slide left as 5^20, the tiles 1 ... 20 stay; L3-L5 chips on 2, 4, ..., 20: 1, 2, 1, 3, 1 | 2, 1, 4, 1, 2, running totals 8 and 10; L6 18 twos beside 20 fives; L7 "When to use it" pill.
- traps: L0 E lonely 5 chips; L1 D 20 tiles each with a "0?"; L2 B bottom row only; L3 20 x 25 = 500; L4 A 5^20 greyed out; L5 1 x 2 x ... x 20 5, 10, 15, 20 lit (one 5 each), "4 fives, 4 zeros".
- variant: tiles 5 ... 70 (7 + 7). variant-answer: L0 14 x 5, amber chips; L1 seven 2 chips; L2 second chip on 20, 40, 60, third on 40; L3 "7 + 3 + 1 = [ ]"; L4 11.
- recap: L0 pair slot; L1 2 chips used up, 5 chips left; L2 SignOff "So long!".

## Not on screen before
Any 2 or 5 chip before sol1-fives; 18 (outside the choice row) before sol1-answer L1; variant 11 before variant-answer L4.

## Traps
A 4: zeros of 1 x 2 x ... x 20 alone, pulled-out fives forgotten (ours, worded "if"). B 10: only multiples of 10 (bank). D 20: number of factors (bank). E 24: factors of 5 (bank).

## Thumb
Hook "Which Runs Out?" would give the method: use "How Does It End?". Figure: tiles 5, 10, 15, 20, "...", 100 with x signs, then "...???". No chips, no zeros counted.

## As built
- Figure: two rows of ten (odd multiples 5 ... 95 above, even 10 ... 100 below), 5 chips in the left chip column, 2 chips in the right; compact rows (no chips) beside the pause ring and the trap cards.
- sol1-answer: all 18 twos and 24 fives show; twos ring green on "cover", 18 fives ring green on "Eighteen", the 6 lonely fives (top row 5, 15, 25, 35, 45, 55) ring red; at L2 the tally gives way to the choice row (C ticks).
- sol2: tiles split into 5 x k, the 5s slide into 5^20; chips on the bottom row only, row 2 has two separate sums, 1+2+1+3+1 = 8 and 2+1+4+1+2 = 10; L6 "18 twos / 20 fives / 18 zeros" beside it.
- traps: compact figure with cards E, D, B, A on the right (each struck when spoken); E rings the same six lonely fives as sol1-answer; L3 rings 20 and 25 (20 x 25 = 500); L5 swaps to a 1 ... 20 tile figure with a 5 chip on 5, 10, 15, 20.
- recap: 24 amber 5 chips over 18 blue 2 chips, the last 6 fives ring red, then SignOff "So long!".
- Every scene except intro, variant and recap sits 24 px lower (`low`), clear of the chapter pill.
- Thumb: "How Does It Finish?" (the title already says "End") + tiles 5 x 10 x 15 / 20 x ... x 100 and "...???".
