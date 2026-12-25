# Build brief: 2026-12-24-five-numbers-lift-lowest
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-530`, Level 4. Answer **3** (C, index 2). Variant (mean 12, median 14, only mode 17) answer **5**.
Closest existing video: `2026-12-24-mode-twelve-smallest-ten` (seven numbers); listed parents `2026-12-14-toss-the-smallest` (one shared line in sol2) and `2026-12-21-all-eights-list` ask other questions.

Prompt (verbatim): "Five whole numbers have a mean of \(6\) and a median of \(7\). The only mode is \(8\). What is the largest possible value of the smallest number?"
Choices: A 1, B 2, C 3, D 4, E 7.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, with the chime at its end.
- The variant and try2 cards show the variant question only, no choices.
## Must not show early
- Before sol1-split L4: 3 as a result, a tick on C, the pair 3 + 4, the list 3, 4, 7, 8, 8. Before the pause: no total 30, no 8s placed in spots.
- Before variant-answer L5: 5 as a result, or the pair 5 + 7.

## Figure
Five equal cards in a row, 190 px wide, 30 px gap, centred, labelled 1st to 5th, each showing "?" until its number is said. Card heights never depend on the value.
Smallest number's card outlined green #0cc281, the median card violet #7b61ff. Beside the row a "total" counter (from sol1-forced L1).

## Scenes
- intro L1: five "?" cards, locked clue tags (mean, median, mode), the first card pulses and nudges upward.
- question L1: cards shrink to the top, prompt card and chips below. L2: mean 6, median 7. L3: only mode 8. L4: "largest possible value of the smallest number" underlined. L5: chips light one by one.
- asked L1: 7 drops into the 3rd card. L2: an up arrow on the 1st card.
- sol1-forced L1: 5 × 6 = 30 in the counter. L2: two "8" tokens appear. L3: they drop into cards 4 and 5. L4: 7 + 8 + 8 = 23, next row 30 − 23 = 7, bracket "7 left" over cards 1 and 2.
- sol1-split L1: seven unit dots above cards 1 and 2. L2: try 4 and "at least 4": eight dots needed, one missing, red. L3: "smaller one < 4". L4: **3** lands in card 1, chip C ticks. L5: 4 lands in card 2; the full list and total 30. L6: "8 twice" and ticks on all three clues.
- sol2 L1: ladder of choices 7, 4, 3 from the top. L2: 7, 7, 7 in cards 1 to 3, two free spots, "three 7s beat two 8s", cross. L3: 4 in card 1; a second 4 crossed out; 5 in card 2. L4: 4 + 5 + 7 + 8 + 8 = 32, "too much" (30 is the total), cross. L5: 3 + 4 + 7 + 8 + 8 = 30, tick. L6: tip card.
- traps L1: chip A, list 1, 6, 7, 8, 8, "works, not the largest". L2: chip B, list 2, 5, 7, 8, 8, same tag. L3: chip D, arrow to the 2nd card of 3, 4, 7, 8, 8. L4: chip E, arrow to the 3rd card, then two steps back to the 1st.
- variant: five "?" cards, tags mean 12, median 14, only mode 17.
- variant-answer L1: 5 × 12 = 60; 14 and two 17s land. L2: 14 + 17 + 17 = 48, next row 60 − 48 = 12. L3: 6 and 6 land, "6 twice, 17 twice: tie", red, and leave. L4: "smaller one < 6". L5: **5**. L6: list 5, 7, 14, 17, 17, total 60.
- recap L1: "mean → total → forced spots". L2: "split the rest evenly, no ties". L3: `<SignOff text="Happy hunting!" />`.

## Traps
- A 1 and B 2: real lists, not the largest smallest number. D 4: the second number. E 7: the median.

## Thumb
Chip "AMC 8 Practice", hook "How High Can It Go?". Five cards ?, ?, 7, ?, ? with an up arrow under the first. Don't place the 8s, no 3 or 4.
