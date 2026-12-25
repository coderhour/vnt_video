# Build brief: 2026-12-24-sum-of-other-two

Question `amc_practice_amc8_arithmetic_template:c1-969`. Answer **9** = choice **B** (index 1). Variant answer **13**. No parent (NEAR, nothing reused but stock lines).
Prompt (verbatim): "Three numbers are on a board. In each step, every number is replaced by the sum of the other two. After three steps, the numbers are 39, 43 and 46. What was the largest number on the board at the start?"
Choices: A 7, B 9, C 11, D 14, E 25.

## Global
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene. Level 4 of 5; chip "AMC 8-style". Shown == said.
KaTeX >= 48 px, one idea per row. Traps red #ef4343, correct #21c45d. Choice chips A-E on screen by question L2-3, highlighted as read; no tick before the reveal.
try1 / try2: pause card, 5 s countdown, question + figure still visible. Reveal lines get the one strong motion beat and a soft chime at the end of the line.
## Shared figure
A board = a rounded card with three number tiles in fixed columns. Four boards in a row (or stacked): Start, Step 1, Step 2, Step 3. **Columns stay put**: a tile and the tile it came from share a column.
Columns, start to step 3: 9 -> 7 -> 25 -> 39 | 5 -> 11 -> 21 -> 43 | 2 -> 14 -> 18 -> 46. Totals 16, 32, 64, 128 sit on the right.
Unknown boards show "?" tiles. Nothing is measured.

## Scenes
- intro L1: board 39, 43, 46 with three "?" boards before it.
- question L2-6: verbatim card; L3 arrows from two tiles into the third place; L4 the final board; L5 underline "largest" and "at the start"; L6 chips.
- asked: tiny board 1, 2, 3. L2 2+3 = 5 under the 1, 1+3 = 4 under the 2, 1+2 = 3 under the 3. L3 the new board 5, 4, 3 replaces all three at once.
- sol1-total: L1 totals 6 -> 12, "x 2". L2 each old tile sends two arrows. L3 going back: "half". L4 5 = 6 - 1, 4 = 6 - 2, 3 = 6 - 3. L5 reverse: 6 - 5 = 1 and so on.
- sol1-back: L1 total 128, half 64. L2 step-2 board 25, 21, 18. L3 total 64, half 32. L4 step-1 board 7, 11, 14.
- sol1-answer: L1 total 32, half 16. L2 the 2 and the 5 appear in their columns. L3 16 - 7 = "?". L4 **9**, chip B ticks. L5 play forward 2, 5, 9 -> 14, 11, 7. L6 -> 18, 21, 25 -> 46, 43, 39.
- sol2: number-line view. L1 39, 43, 46 with gaps 4 and 3. L2 the order flips (largest dot goes to the smallest place). L3 gaps stay: b + c and a + c share c. L4 three flips; 39 under "largest at the start". L5 bars: largest, largest - 4, largest - 7. L6 128 -> 64 -> 32 -> 16. L7 16 + 4 + 7 = 27 = 3 x 9. L8 note.
- traps: the four-board row, red ring on the board each choice comes from. E 25 = largest after step 2 (L1). D 14 = largest after step 1 (L2). A 7 and C 11 = smallest and middle after step 1 (L3).
- variant: board 23, 27, 34 with two "?" boards. No choices.
- variant-answer: L1 total 84, half 42: 19, 15, 8. L2 half 21: 2, 6, "?". L3 **13**. L4 column 13 -> 8 -> 34 highlighted, "2 flips".
- recap: L1 "x 2 forward, half back". L2 SignOff "Have fun!".

## Not on screen before
Step-2 and step-1 boards, totals: sol1-back. 9 outside its chip, 16 - 7 = 9: sol1-answer L4. 13: variant-answer L3.
The tiny board 1, 2, 3 is an example and must look different (small, grey) from the real board.
## Thumb
Hook "Rewind the Numbers"; figure: board 39, 43, 46 with a back arrow to a board of three "?". No other numbers.
