# Brief: 2026-12-24-two-digit-copy-paste

AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-082` (difficulty 4). Answer **8** (choice C, index 2). Variant answer **6**.
Prompt (verbatim): "How many four-digit numbers of the form \(\underline{a}\,\underline{b}\,\underline{a}\,\underline{b}\) are divisible by \(12\)?"
Choices: 4, 6, 8, 9, 12.
Parent: none (NEAR). Same idea, other block size: `2026-11-15-abcabc-div-88` (1001 trick). Keep the look different.

## Global rules
- `narration.json` and `verify.py` are the contract. "L2" = 1-based line in the scene (`at()` is 0-indexed). Stage above y = 860 of 1920x1080.
- Everything here is a fresh drawing: no scene is reused from another video, except the standard pause card, choice row and sign-off card.
- Before the pause (intro, question, asked, try1): no method, no count, no tick on a choice. Pause cards: `Countdown seconds={5}`.
- Choice row in bank order. The tick and the highlight come only on the reveal line. Traps red #ef4343, correct green #21c45d.
- Numbers at least 48 px. A number appears on the line that says it, never earlier. Badge text: "AMC 8-style".

## Letters
A and B are digits here, so the choice row has NO letters A-E in traps: name choices by value. The reveal (sol1-count L5) says "Choice C": letter the row only there, in small grey.
Write the number as A B A B with underlines, block 1 teal, block 2 purple.

## Scenes
- intro: a two-tile block is stamped twice by a "copy, paste" stamp; tiles blank; badge "÷ 12".
- question: prompt card. L3 31 | 31 becomes 3131. L5 choice row. asked: L1 a red 0 bounces off tile A; tiles 4 4 4 4 as "same digit is fine". L2 goal line.
- sol1-split: L2 3131 = 3100 + 31. L3 31 x 100 + 31 x 1 = 31 x 101. L4 ABAB = AB x 101.
- sol1-factor: L1 12 = 2 x 2 x 3 as three factor tiles next to 101. L2 101 is odd; 1 + 0 + 1 = 2; both crossed. L3 all three tiles slide to the block. L4 "AB is a multiple of 12".
- sol1-count: L1 12, 24, 36, 48. L2 60, 72, 84, 96. L3 next one greyed, "3 digits". L5 reveal 8.
- sol2: L1 12 = 3 x 4. L3 last two digits ringed = AB. L4 A + B + A + B = 2 x (A + B). L5 "AB is a multiple of 3". L6 AB is a multiple of 12; 99 / 12 is 8 and a bit (no decimals); 8 blocks.
- variant: ABAB with badge "÷ 15". variant-answer: L1 15 = 3 x 5. L2 101 crossed for 3 and 5. L4 15, 30, 45, 60, 75, 90, next greyed. L5 reveal 6.
- recap: AB x 101, "the block brings the rest".

## Traps
- 9 (L2): block 00 counted; 0000 is not a four-digit number.
- 4 (L3-L4): 12 doubled to 24, leaving 24, 48, 72, 96. Copying is x 101, not x 2.
- 6 (L5): the list stops at 72; 84 and 96 are missing.
- 12 (L6): the divisor itself; the twelfth multiple is 12 x 12 = 144, three digits.

## Must not be on screen early
101 before sol1-split L3. The list or any count before sol1-count; the number 8 as a total before L5. The variant's list or 6 before variant-answer.

## Thumb
Hook: "Copy. Paste. Count!" Figure: tiles A B A B in two colours with a "÷ 12" badge. No 101, no list.
