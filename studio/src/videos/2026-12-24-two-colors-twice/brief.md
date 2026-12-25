# Two of One Color, Two of Another
Question `amc_practice_amc8_counting_template:c1-864` (Level 4). Answer **14 (choice D, index 3)**. Variant answer **19**. Parent: none (NEAR; stock lines from 2026-12-01-marble-colors-tie, a different question about equal counts).
Prompt: A box has 40 cards: 10 each of red, blue, green and yellow. Without looking, what is the fewest cards Jay must take to be sure he has two cards of one color and two cards of another color?
Choices: (A) 5 (B) 8 (C) 13 (D) 14 (E) 17
`narration.json` and `verify.py` are the contract. Shown == said: a line's numbers appear with that line, not before. Rows are KaTeX, >= 56 px; other numbers >= 48 px. Chime at the END of each reveal line.
Shared pieces: PauseCard with Countdown 5, trap cards (red border, one per wrong choice), SignOff on the last line.
Line numbers are 1-based inside each scene; `at()` counts from 0.
## Main visual: cards in four color columns
Columns red #ef6b4a, blue #3b82f6, green #0cc281, yellow #f5b700. A "goal line" sits above the 2nd card. Box on the left, hand on the right.
- intro: a fanned stack, face down, two empty slots of two cards each (two different outline colors).
- question: full card + choices up at L1; box label "40 cards", four piles labelled 10. L4 the two pairs of slots glow.
- asked: L1 hand 2 red + 2 blue, check. L2 hand 4 red, x "same color". L3 pill "Works for EVERY grab".
- sol1-worst: L2 red column grows to 10. L3 the other columns get a stop sign after the 1st card. L4 one blue, one green, one yellow land.
  L5 10 + 3 = 13, "only red reached two". L6 caps on the columns: 10, 1, 1, 1.
- sol1-plus1: L1 a face-down card; three mini panels blue / green / yellow. L2 each gets its 2nd card, glowing. L3 13 + 1 = ?. L4 14, choice D green.
- sol2: switch to the BOX view. L2 three piles with at least 9 cards still there, label "9 or more". L3 3 x 9 = 27.
  L4 40 - 27 = 13. L5 "13 can fail" / "14 never fails". L6 pill "Check from the other side".
- traps, cards A 5, B 8, C 13, E 17. L1 4 + 1 = 5, hand 2 red + 1 + 1 + 1: one color repeats. L2 4 x 2 = 8, then a hand of 8 reds.
  L3 columns 10, 1, 1, 1. L4 17 "sure, not the fewest".
- variant / try2: box label "48 cards", four piles labelled 12; slots of three + three.
- variant-answer: goal line above the 3rd card. L1 column of 12. L2 the others stop at 2: 3 x 2 = 6. L3 12 + 6 = 18. L4 18 + 1 = ?. L5 19.
- recap: L1 rule card, L2 one tall column and three short ones, L3 SignOff.
## Traps
A 5: repeats one color only. B 8: two of each color, but eight can be one color. C 13: stops at the biggest failing hand. E 17: sure, but more than needed.
## Not on screen before
Columns 10, 1, 1, 1 or a hand of 13: not before sol1-worst. 14 (outside the choices): not before sol1-plus1 L4. 18 / 19: not before variant-answer L3 / L5.
## Thumb
Hook "Blind Draw!" Figure: two pairs of card outlines in two colors with "?", face-down stack behind. Do not draw a tall red column with single cards beside it (trap C).
Counts are drawn true to number; nothing on screen is a length to measure, so no figure can act as a ruler.
