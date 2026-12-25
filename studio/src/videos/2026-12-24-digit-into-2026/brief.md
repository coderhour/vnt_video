# Brief: 2026-12-24-digit-into-2026

AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-093` (difficulty 4). Answer **4** (choice C, index 2). Variant answer **3**.
Prompt (verbatim): "Put one more digit into \(2026\) (at the front, at the end, or between two digits) to make a five-digit number. How many different five-digit numbers made this way are divisible by \(11\)?"
Choices: 2, 3, 4, 5, 8.
Parent: none (NEAR). Hints `2026-12-14-flip-still-by-four` and `2026-11-15-no-neighbor-digits` are different problems.

## Global rules
- `narration.json` and `verify.py` are the contract. "L2" = 1-based line in the scene (`at()` is 0-indexed). Stage above y = 860 of 1920x1080.
- Everything here is a fresh drawing: no scene is reused from another video, except the standard pause card, choice row and sign-off card.
- Before the pause (intro, question, asked, try1): no method, no count, no tick on a choice. Pause cards: `Countdown seconds={5}`.
- Choice row in bank order. The tick and the highlight come only on the reveal line. Traps red #ef4343, correct green #21c45d.
- Numbers at least 48 px. A number appears on the line that says it, never earlier. Badge text: "AMC 8-style".

## Scenes
Digit tiles 2 0 2 6 with five "+" slots: front, between 2 and 0, between 0 and 2, between 2 and 6, end. The new tile is yellow with "?".
Teams: spots 1, 3, 5 green (#0cc281), spots 2, 4 purple (#7b61ff). Team colour belongs to the SPOT, so tiles change colour when the new tile pushes them along.
- intro: the yellow tile hovers over 2026. question: L3 the five slots blink; L5 choice row. asked: L1 slots numbered; L2 "0 to 9", front slot "not 0".
- sol1-rule: five empty spots coloured by team; "tie, or differ by 11, 22, ..."
- Each place = one row, kept in a list at the left (place | teams | number):
  - sol1-front: ? 2 0 2 6. Green ? + 0 + 6, purple 2 + 2, lead ? + 2, from 3 to 11 (L2). Digit 9: 92026 (L3).
  - sol1-middle L1-L2: 2 ? 0 2 6. Green 8, purple ? + 2, tie, digit 6: 26026.
  - L3-L4: 2 0 ? 2 6. Green 8 + ?, purple 2, lead 6 to 15, digit 5: 20526.
  - L5-L6: 2 0 2 ? 6. Green 10, purple ?, lead 1 to 10: red cross, "nothing fits".
  - sol1-end L1-L2: 2 0 2 6 ?. Green 2 + 2 + ?, purple 0 + 6, tie, digit 2: 20262.
- sol1-end L3: the list, no count. L4 reveal 4.
- sol2: L2 20026 leaves 6 (tile 0 in the middle place). L3 +100 = 99 + 1, leftover +1. L4 leftover counter 6, 7, 8, 9, 10, 11: digit 5, 20526. L5 the other four places: leftover +1 per step at the front and the end, -1 before the 0 and before the 6; three ticks, one cross (before the 6), as in solution 1.
- variant: tiles 4 8 6 with four "+" slots. variant-answer: L1 2486 (10 and 10); L2 4686 (12 and 12); L3-L4 4 8 ? 6: purple 14, green 4 + ?, cross; L5 4862; L6 reveal 3.
- recap: five slots, each tested on its own.

## Traps
- B 3 (L1): front slot left out; 92026 is the one missed.
- A 2 (L2-L3): only ties counted: 26026 and 20262. The leads of 11 are 92026 and 20526.
- D 5 (L4): a digit in every place; the slot just before the 6 has none.
- E 8 (L5-L6): needs two digits in one place; the lead moves by 9 at most, multiples of 11 are 11 apart.

## Must not be on screen early
Any of 92026, 26026, 20526, 20262, a filled-in digit, team colours or a running count before their lines. No count of rows before sol1-end L4; no variant count before variant-answer L6.

## Thumb
Hook: "Where Does It Fit?" Figure: tiles 2 0 2 6, a yellow "?" tile above, a "÷ 11" badge. No arrow at a slot.
