# Double or Minus One: Get to 100
Question `amc_practice_amc8_mock_test_template:c1-018` (Level 4). Answer **10 (choice C, index 2)**. Variant answer **8**. Parent: 2026-10-31-calculator-90 (NEAR: its keys are +1 and x2 from 3 to 90; borrow the calculator and the arrow chain, not its numbers).
Prompt: A calculator screen shows the number 1. The calculator has only two keys: one doubles the number on the screen, and the other subtracts 1 from it. What is the fewest number of key presses needed to make the screen show 100?
Choices: (A) 8 (B) 9 (C) 10 (D) 11 (E) 12
`narration.json` and `verify.py` are the contract. Shown == said: a line's numbers appear with that line, not before. Rows are KaTeX, >= 56 px; other numbers >= 48 px. Chime at the END of each reveal line.
Shared pieces: PauseCard with Countdown 5, trap cards (red border, one per wrong choice), SignOff on the last line.
Line numbers are 1-based inside each scene; `at()` counts from 0.
## Main visual: calculator with two keys (x2 purple #7b61ff, -1 green #0cc281) and an arrow chain
- intro: calculator showing 1, target flag 100.
- question: full card + choices up at L1; L3 the x2 key glows, then the -1 key. L4 target 100.
- asked: L1 screen 3 -> 6 and 3 -> 2, side by side. L2 "FEWEST" swept with Mark.
- backward: L1 100 at the right end, 1 at the left. L2 undo cards: "x2 undone = half", "-1 undone = +1". L3 rule "odd: add 1". L4 rule "even: halve".
  L5 100 -> 50 -> 25. L6 25 -> 26 -> 13. L7 13 -> 14 -> 7 -> 8. L8 8 -> 4 -> 2 -> 1. One arrow per spoken step.
- count: L1 the arrows flip: 1, 2, 4, 8, 7, 14, 13, 26, 25, 50, 100, each arrow labelled x2 or -1 (order: x2 x2 x2 -1 x2 -1 x2 -1 x2 x2).
  L2 counters 7 and 3 fill, 7 + 3 = ?. L3 10, choice C green. Do not number the arrows before L3.
- doubles: L2 six x2 boxes: 64 < 100. L3 seven: 128, 128 - 100 = 28. L4 a -1 token passes through x2 boxes and grows.
  L5 table: 4 doubles to come: 16; 3: 8; 2: 4. L6 16 + 8 + 4 = 28, and the three -1 arrows of the chain light up in order.
- doubles2: L1 list 1, 2, 4, 8, 16, ... L2 28 is not on it, x. L3 16 + 16 = 32 too much, 16 + 8 = 24 too little, pill "need three: 7 + 3 = 10".
  L4 eight doubles: 256, 256 - 100 = 156. L5 156 not on the list; 8 + 2 = 10. L6 9 + 1 = 10; "10 is the fewest".
- traps, cards A 8 and B 9 (7 doubles leave 1 or 2 presses, not enough to remove 28), D 11 (the chain's 11 numbers, 10 arrows), E 12 (1 -> 2 -> 1, then the chain: 2 + 10).
- variant / try2: screen 1, target 52.
- variant-answer: L1 52 -> 26 -> 13. L2 13 -> 14 -> 7 -> 8 -> 4 -> 2 -> 1. L3 counter "?". L4 8. L5 64 - 52 = 12, 12 = 8 + 4.
- recap: L1 rule card "Start at the end, undo each press", L2 "even: halve, odd: add 1", L3 SignOff.
## Traps
A 8, B 9: after the seven doubles needed, one or two presses are left, which cannot remove 28. D 11: counts numbers, not arrows. E 12: two presses wasted.
## Not on screen before
Undo cards, any chain or the word "backward": not before the pause. 10 (outside the choices): not before count L3. The chain for 52: not before variant-answer L1; its count 8 not before L4.
## Thumb
Hook "Only 2 Keys!" Figure: calculator showing 1 with the two keys and a flag 100. No chain, no arrows to count.
Counts are drawn true to number; nothing on screen is a length to measure, so no figure can act as a ruler.
