# Review: 2026-12-24-nines-and-twelves-both
Solved again before opening the scenes: n + 5 is a multiple of 36, so 31, 67, ..., 499 = 14 (B); variant 16, 34, ..., 142 = 8. verify.py ok. No numbers left from leaves-five-leaves-seven.

1. MUST traps:4: only 23 of the 41 twelves are drawn when the line ends, and the row fades before it is complete. Fill from "forty-one", hold into the last line.
2. MUST sol1-step:1: the "multiple of 9" chip shows for under 1 s. Move both chips under the 12 / 24 / 36 cards and hold them.
3. MUST sol1-step:2: "= 3 x 12" shows for 0.6 s. Hold the row until the list starts.
4. MUST sol2:3-5: "n + 5 <= 505", "> 505" and "14 numbers" show under 2 s. Re-stack the rows so they stay.
5. MUST traps:0, :1, :3: "start not counted", "past the end" and 49 = 4 x 12 + 1 show under 2 s. Hold each into the next line.
6. MUST try1: no figure on the pause card. Add the pile, trays and cartons.
7. MUST sol2:2: "n + 5" runs straight on from the five eggs. Move the text right.
8. MUST sol2:6: the card nearly touches the caption, the rest of the screen is empty. Move the card up, keep the result under it.
9. MUST recap:1: "Count the start!" shows for 1.3 s. Start it at "don't forget", sign-off slightly later.
10. NICE sol1-first: "Leave 7 by 12" is bad wording, touches the chapter pill and goes after 1 s; "Now divide each one by 9" sits below its results. One header slot above the cards.
11. NICE sol2:4: 540 is never spoken. Clear as an equation, but bring it in step by step.
12. NICE traps:0: "13 hops" but the voice says steps; "left out" shows before the list.
13. NICE traps:1: 499 chip touches the "500" label; "past the end" is far from 535.
14. NICE variant-answer:1: "9 is not a multiple of 6" is spoken first but sits under the 18 row. Swap.
15. NICE asked, traps: question card and choices close to the chapter pill. Lower them.
16. NICE intro: empty for the first half second; sol1-step: 67 passes but stays grey; variant: card not in line with its chip.

## Fixed
1. The twelves start at "forty-one", all 41 are drawn by "full twelves" and stay until "seven" in the last line.
2. Chips sit under the cards from the time they are spoken until the list starts.
3. The 36 row stays until the list starts.
4. Rows re-stacked from the top; all stay until the "when" card, the 31 ... 499 row and "14 numbers" until the scene ends.
5. Each trap stays until the next choice's number is spoken.
6. Pile, trays and cartons on the pause card (shared `Pile`).
7. Text moved right of the eggs.
8. Card moved up, result row under it.
9. Starts at "don't forget"; sign-off 0.3 s later.
10. "÷ 12 leaves 7 → +12 each time" stays through the list, then "Now divide each one by 9" takes its place.
11. 504 + 36, = 540, > 505 come in one by one and stay on screen.
12. "13 steps"; "left out" comes with 499.
13. 499 moved left, "past the end" next to 535.
14. Swapped.
15. Lowered.
16. First clue at frame 0, 67 turns green, card in line with its chip.
