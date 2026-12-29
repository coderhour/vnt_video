# Build brief: 2026-12-24-mean-ten-only-mode-fourteen
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-480`, Level 4. Answer **4** (C, index 2). Variant (mean 14, median 16, only mode 19) answer **7**.
Parent (TWIN): `2026-12-24-five-numbers-lift-lowest` (mean 6, median 7, only mode 8). Reuse its five-card row and total counter. Sibling `2026-12-24-mean-seven-one-mode-nine` has no tie trap in its answer step; here the tie 5, 5 is the main point.

Prompt (verbatim): "A list of five positive whole numbers has mean \(10\) and median \(12\). The only mode is \(14\). What is the greatest possible value of the smallest number in the list?"
Choices: A 1, B 3, C 4, D 5, E 6.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving. The variant and try2 cards show no choices.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, chime at its end.
- No bank figure. Nothing is drawn to scale before the pause, so nothing on screen can be measured.
## Must not show early
- Before the pause: no total 50, no 14s in spots. Before sol1-split L5: no 4 as a result, no pair 4 + 6, no tick on C.
- Before variant-answer L5: no 7 as a result, no pair 7 + 9.

## Figure (parent's)
Five equal cards in a row, 190 px wide, 30 px gap, centred, labelled 1st to 5th, each "?" until its number is said. Card heights never depend on the value.
Smallest number's card outlined green #0cc281, the median card violet #7b61ff. A "total" counter beside the row from sol1-forced L1.

## Scenes
- intro L1: five "?" cards, three clue tags (mean, median, mode), up arrow on the first card.
- question L1: cards shrink to the top, prompt card and chips below. L2: "five positive whole numbers". L3: mean 10, median 12. L4: only mode 14. L5: "greatest possible value of the smallest number" underlined. L6: chips light one by one.
- asked L1: 12 drops into the 3rd card. L2: up arrow on the 1st card.
- sol1-forced L1: `5 × 10 = 50`. L2: two "14" tokens appear. L3: they drop into cards 4 and 5. L4: `12 + 14 + 14 = 40`, next row `50 − 40 = 10`, bracket "10 left" over cards 1 and 2.
- sol1-split L1: ten unit dots above cards 1 and 2; "both above 5: more than 10" crossed. L2: dots split 5 and 5, both cards show 5. L3: "5 twice, 14 twice: tie" in red, the 5s leave. L4: "smaller one < 5". L5: **4** lands in card 1, chip C ticks. L6: 6 lands in card 2; full list, total 50. L7: "14 twice" and ticks on all three clues.
- sol2 L1: ladder 6, 5, 4 from the top. L2: 12, 14, 14 locked, "10 left" on cards 1 and 2. L3: 6 and "at least 6", `6 + 6 = 12`, over 10, cross. L4: 5 and 5, tie, cross. L5: 4 and 6, tick. L6: tip card.
- traps L1: chip D, 5, 5, 12, 14, 14 with "tie". L2: chip E, arrow to the 2nd card of 4, 6, 12, 14, 14. L3: chip A, list 1, 9, 12, 14, 14, "works, not the greatest". L4: chip B, list 3, 7, 12, 14, 14, same tag.
- variant: five "?" cards; L1 tags mean 14, median 16; L2 only mode 19.
- variant-answer L1: `5 × 14 = 70`; 16 and two 19s land. L2: `16 + 19 + 19 = 54`, next row `70 − 54 = 16`. L3: 8 and 8 land, "tie", red, leave. L4: "smaller one < 8". L5: **7**. L6: 7, 9, 16, 19, 19, total 70.
- recap L1: "mean → total → forced spots". L2: "split evenly, no ties". L3: `<SignOff text="Catch you soon!" />`.

## Traps
- A 1 and B 3: real lists, not the greatest smallest number. D 5: two 5s tie with two 14s. E 6: the second number.

## Thumb
Chip "AMC 8 Practice", hook "Lift the First One". Five cards ?, ?, 12, ?, ? with an up arrow under the first. Don't place the 14s, no 4, 5 or 6.

## As built
Composition copies the twin's scenes, timed by words.json (`wf`/`sq`). sol1-split: ten dots in two rows of five over cards 1-2 (split purple/amber at "could it be five"); sol2 has a "first two: 10" chip and `4 + 6 = 10`; the question card marks "five positive whole numbers" too.
Review changes: asked = prompt card, choices in two rows at its right, card row below; both pause cards show the card row; the split dots sit 5 over card 1 and 5 over card 2; trap A says "this list works", trap B "both work, not the greatest"; the recap keeps the finished list 4, 6, 12, 14, 14 on screen.
