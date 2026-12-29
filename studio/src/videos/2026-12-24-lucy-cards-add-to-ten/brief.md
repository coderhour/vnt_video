# Build brief: 2026-12-24-lucy-cards-add-to-ten

Question `amc_practice_amc8_counting_template:c1-875` (Level 4). Answer **12** (index 2, choice C). Variant (3 cards each, 1 to 8, sum 8) answer **14**.
Parent: 2026-12-01-marble-colors-tie (NEAR: only stock lines and layout ideas; all figures are new).

Prompt (verbatim): A box has \(20\) cards: two cards with each number from \(1\) to \(10\). Without looking, what is the fewest cards Lucy must take to be sure that two of her cards add up to \(10\)?
Choices A-E: 10, 11, 12, 13, 20

## Global
- Badge "AMC 8-style · Level 4". Prompt card and all five choices visible from question L2 on. App-only; `caption_digits` on, plus the `captions` map.
- Numbers on screen as they are spoken, >= 48 px; one equation per row, never chained. Traps red #ef4343, correct green #21c45d, accent purple #7b61ff.
- Line numbers are 1-based inside each scene. try1 / try2: PauseCard with a 5 s countdown, question still visible, no hint.
- The answer tile turns green only on the reveal line; chime at the end of that line.

Two fives count as a pair: they are two different cards (hinted in asked L2, used in sol1-special L2).
## Not before
- No pairing of numbers (1-9, 2-8 ...) and no special mark on 5 or 10 before sol1-pairs L2.
- "11" as a hand size first on sol1-special L4; 12 as the answer only on sol1-special L7. Variant: 14 only on variant-answer L6.
## Card grid
Ten columns, 1 to 10, two cards each (card 120 x 160 px). Before the pause it shows once, face up, in question L2, then the cards flip and drop into the box.
## Scenes
- intro: a closed box, a hand taking face-down cards, no count shown.
- question: L2 the grid, "2 of each, 1 to 10", `10 x 2 = 20`; L3 hand into the box; L4 "be sure" and "add up to 10" underlined; L5 choices.
- asked: L1 "every hand of that size". L2 a hand holding two 3s (do NOT use 5s here).
- sol1-pairs: L2 the grid regroups into four boxes 1|9, 2|8, 3|7, 4|6; 5 and 10 wait at the side, unmarked. L3 a 1 and a 9 joined, `1 + 9 = 10`, red. L4 1s grey out, both 9s kept, "at most 2". L5 8s, 7s and 6s kept. L6 `4 x 2 = 8`.
- sol1-special: L1 5 and 10 move to the centre. L2 `5 + 5 = 10` red, one 5 kept, `8 + 1 = 9`. L3 `10 + 0`, no 0 card; both 10s kept. L4 `9 + 2 = 11`, the hand 9 9 8 8 7 7 6 6 5 10 10. L5 group limits 2, 2, 2, 2, 1, 2. L7 `11 + 1 = 12`, tile C green.
- sol2: L1 all 20 face up. L2 both 1s thrown out, "at least 2". L3 `4 x 2 = 8`. L4 one 5 out, `8 + 1 = 9`. L5 `20 - 9 = 11`, `11 + 1 = 12`.
- traps (cards):
  - A 10 (L1): 10s forgotten, `9 + 1`. B 11 (L2): biggest safe hand, show it; one more card needed.
  - D 13 (L3): both 5s kept, `12 + 1`, but `5 + 5 = 10`. E 20 (L4): the whole box, sure but not the fewest.
- variant: eight columns, 1 to 8, three cards each; no pairing.
- variant-answer: L1 boxes 1|7, 2|6, 3|5, one side kept. L2 `3 x 3 = 9`. L3 `4 + 4 = 8`, one 4, 10 cards. L4 three 8s, 13 cards. L6 `13 + 1 = 14`.
- recap: L1 "biggest unlucky hand + 1". L2 icons: 5 with 5, and a lone 10. L3 SignOff "Shuffle and test it!".
## Thumb
Hook "Sure of a Match?". The box with a few face-down cards and two face-up cards 3 and 7 with a "+". No full hand, no 11 or 12.

## As built (deviations)
- Cards are 96 x 128 (not 120 x 160) so the 10-column grid, the prompt (3 lines) and the five choices fit above the captions. Question and pause scenes show a box with a hand (face-down cards); asked shows three face-up hands (no 5s, no pair summing to 10) then a hand with two 3s.
- sol1-pairs: all columns regroup at once on "one" (boxes appear on each spoken pair); 5 and 10 sit at the side. sol1-special: 5 and 10 are ringed in place instead of moving to the centre; limits "<= 2, 2, 2, 2, 1, 2" under the groups; hand row of 11 + a "?" card; L7 board fades, `11 + 1 = 12` + tile C green.
- Variant answer: boxes 1|7, 2|6, 3|5 with 4 and 8 at the side, equations in a right-hand column. Recap L2: cards 5 5 and 10 with a dashed 0.
- Thumb: "Sure of a Match?", box with face-down cards, face-up 3 and 7 with "+".
