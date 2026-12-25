# Build brief: 2026-12-24-three-cards-cancel
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-780`. Answer **8** (choice C, index 2). Variant answer **13**.
NEAR (`2026-12-14-three-temps-gaps-twenty` also picks 3 numbers from a list, but for gaps). All scenes new.

Prompt: "Nine cards show the numbers \(-4, -3, -2, -1, 0, 1, 2, 3, 4\), one number on each card. In how many ways can you choose three of the cards so that their numbers add to \(0\)?"
Choices A-E: 4, 6, 8, 12, 16.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based in each scene. Numbers >= 48 px, stage above y = 860.
- Shown == said: no result appears before its line. Reveal lines: big number, green check on the choice chip, chime at line END.
- Pause scenes: `<Countdown seconds={5}>` with the question card still visible. Traps red #ef4343, correct green #21c45d.
- No figure to scale before the pause (cards and text only).

- Before the pause show only ONE solved set, {-1, 0, 1} (asked L1). Not on screen before sol1-add L2: a count of 8, or a counter that reaches 8.
- Key visual: a row of nine playing cards. Positive green #0cc281, negative violet #7b61ff, zero grey. A found set flies out as a small copy into a "found" shelf;
  the nine cards stay in the row. Shelf left = "with 0", right = "without 0".

## Scenes
- intro: the nine cards fan out; three blank slots "? + ? + ? = 0".
- question: prompt card + card row on L1; "add to 0" pulses on L4; choice row on L5.
- asked: L1 cards -1, 0, 1 lift: "-1 + 0 + 1 = 0". L2 the three reshuffle, "same set"; a second copy of a card gets a red cross.
- try1: pause card, card row visible.
- sol1-zero: L1 two empty shelves. L2 card 0 + two slots. L3 {1, -1}, {2, -2}, {3, -3}, {4, -4} fly in, each with 0. L4 tag "4".
- sol1-nozero: L1 three greens, crossed out. L2 one violet card facing two green ones (balance). L3 the lone violet card "size = sum". L4 {-3, 1, 2}.
  L5 {-4, 1, 3}; {-4, 2, 2} crossed out. L6 tag "2", then signs flip. L7 {3, -1, -2} and {4, -1, -3}, tag "2".
- sol1-add: L1 "4 + 2 + 2" (no result). L2 "8 ways", check on C.
- sol2: table with rows "biggest 4 / 3 / 2 / 1". L2 {4, 0, -4}, {4, -1, -3}. L3 {3, 0, -3}, {3, -1, -2}, {3, 1, -4}. L4 {2, 0, -2}, {2, 1, -3}, {1, 0, -1}.
  L5 row "biggest 0 or less" crossed out. L6 "2 + 3 + 2 + 1 = 8". L7 pill.
- traps: chips turn red. L1 only the left shelf lit. L2 the flipped sets greyed, "4 + 2". L3-L4 {4, -2, -2}, {-4, 2, 2}, {2, -1, -1}, {-2, 1, 1}, crossed out, "8 + 4".
  L5 "8 × 2". L6 a set with 0, like {2, 0, -2}, flips into itself.
- variant: eleven cards from -5 to 5, "three cards, sum 0, how many ways?"; no choices. try2: pause.
- variant-answer: L1 five sets with 0. L2 {-3, 1, 2}, {-4, 1, 3}. L3 {-5, 1, 4}, {-5, 2, 3}, "4", flip, "4". L4 "5 + 4 + 4". L5 "13 ways".
- recap: L1 the two shelves. L2 a set flipping signs. L3 `SignOff` "Happy zero hunting!".

## Traps
4: only the sets with 0. 6: forgot the flipped sets (4 + 2). 12: allows one card twice (8 + 4). 16: doubles all 8. (Only 4 is in the bank's notes.)

## Thumb
Hook "Make Them Vanish". A fan of cards -4 to 4, three blank slots "= 0". No solved set, no count.
