# Build brief: 2026-12-24-mean-seven-one-mode-nine
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-211`, Level 4. Answer **4** (D, index 3). Variant (mean 11, median 12, one mode 15) answer **6**.
Parent (TWIN): `2026-12-24-five-numbers-lift-lowest` (mean 6, median 7, only mode 8). Reuse its five-card row and total counter. Solution 2 (balance) is new.

Prompt (verbatim): "A list of five positive whole numbers has mean \(7\), median \(8\) and exactly one mode, which is \(9\). What is the greatest possible value of the smallest number in the list?"
Choices: A 1, B 2, C 3, D 4, E 5.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving. The variant and try2 cards show no choices.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, chime at its end.
- No bank figure. Nothing is drawn to scale before the pause, so nothing on screen can be measured.
## Must not show early
- Before the pause: no total 35, no 9s in spots. Before sol1-split L4: no 4 as a result, no pair 4 + 5, no tick on D.
- Before variant-answer L5: no 6 as a result, no pair 6 + 7.

## Figure (parent's)
Five equal cards in a row, 190 px wide, 30 px gap, centred, labelled 1st to 5th, each "?" until its number is said. Card heights never depend on the value.
Smallest number's card outlined green #0cc281, the median card violet #7b61ff. A "total" counter beside the row from sol1-forced L1.

## Scenes
- intro L1: five "?" cards face down, three clue tags (mean, median, mode), the first card pulses.
- question L1: cards shrink to the top, prompt card and chips below. L2: "five positive whole numbers". L3: mean 7, median 8. L4: exactly one mode, 9. L5: "greatest possible value of the smallest number" underlined. L6: chips light one by one.
- asked L1: 8 drops into the 3rd card. L2: up arrow on the 1st card.
- sol1-forced L1: `5 × 7 = 35`. L2: two "9" tokens appear. L3: they drop into cards 4 and 5. L4: `8 + 9 + 9 = 26`, next row `35 − 26 = 9`, bracket "9 left" over cards 1 and 2.
- sol1-split L1: nine unit dots above cards 1 and 2. L2: 5 and "at least 5": `5 + 5 = 10`, one dot missing, red. L3: "smaller one < 5". L4: **4** lands in card 1, chip D ticks. L5: 5 lands in card 2; full list, total 35. L6: "9 twice" and ticks on all three clues.
- sol2: a horizontal level line "mean 7"; blocks above it for high numbers, holes below for low ones (1 block = 1). L1: the line. L2: 8 gets +1, each 9 gets +2, `1 + 2 + 2 = 5`. L3: "5 below" bracket under cards 1 and 2. L4: five holes split 2 and 3. L5: `7 − 2 = 5`, `7 − 3 = 4`, the 4 card glows. L6: 1 and 4 holes: the lower card sinks to 3, then back. L7: tip card.
- traps L1: chip E, arrow to the 2nd card of 4, 5, 8, 9, 9. L2: chip C, list 3, 6, 8, 9, 9, "works, not the greatest". L3: chip B, list 2, 7, 8, 9, 9, same tag. L4: chip A, list 1, 8, 8, 9, 9. L5: the 8s and the 9s ringed, "two modes", red.
- variant: five "?" cards; L1 tags mean 11, median 12; L2 exactly one mode 15.
- variant-answer L1: `5 × 11 = 55`; 12 and two 15s land. L2: `12 + 15 + 15 = 42`, next row `55 − 42 = 13`. L3: `7 + 7 = 14`, over 13, "smaller one < 7". L4: card 1 pulses "?". L5: **6**. L6: 6, 7, 12, 15, 15, total 55.
- recap L1: "mean → total → forced spots". L2: "split evenly, check every clue". L3: `<SignOff text="Have fun, clue cracker!" />`.

## Traps
- A 1: forces 8, 8, 9, 9, two modes. B 2 and C 3: real lists, not the greatest smallest number. E 5: the second number.

## Thumb
Chip "AMC 8 Practice", hook "Biggest Smallest?". Five cards ?, ?, 8, ?, ? with the first one ringed. Don't place the 9s, no 4 or 5.

## As built
- asked, try1 and try2 also show the question (variant question for try2), the choices (not try2) and the five cards at a smaller scale; variant shows the variant question, highlights and cards.
- sol1-split: dots as a 3×3 grid over cards 1 and 2; the choice row sits top right. Counter is 430 px wide, below the cards at x 1440, y 550.
- sol2: cards at the top, level line at y 520, blocks above, dashed holes below; L6 shows a red fourth hole and a red 3 and 6 (from "pushes") that go back at L7; the tip chip replaces the equations.
- Line 2 of traps reworded to "Choice B, the number two, …" (TTS heard "too").
