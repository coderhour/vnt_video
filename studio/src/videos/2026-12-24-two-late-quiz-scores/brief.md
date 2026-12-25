# Build brief: 2026-12-24-two-late-quiz-scores

App-only AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-709` (Level 4). NEAR: new script and new scenes; nearest video by topic `2026-11-18-median-after-adding` (style only, none of its numbers).
Answer **6** (choice C, index 2). Variant answer **8**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 5 / asked 2 / try1 1 / sol1-ends 7 / sol1-fill 5 / sol2 8 / traps 5 / variant 2 / try2 1 / variant-answer 6 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "The dot plot shows the scores of \(9\) students on a quiz scored from \(0\) to \(10\). Two more students take the quiz, and each gets a whole-number score from \(0\) to \(10\). How many different values could the median of all \(11\) scores be?"
Choices: A 2, B 5, C 6, D 7, E 11.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Numbers at least 48 px, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (with the chime), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

Bank slip (not in the script): the bank's explanation says new scores k and 10 give median k; they don't (5 and 10 give 8). New scores k and 0 do. The answer 6 is right.

## Figure
The bank's dot plot, axis 0-10 "Quiz score": one dot at 1, 2, 3, 4, 8; two dots at 9 and at 10. In the solutions the dots drop into a line of score tiles: 1 2 3 4 8 9 9 10 10. Old scores grey-blue, new scores amber #f5a524, the middle seat ringed green #0cc281.

## Not on screen before
The sorted tile line, "6th" and any middle ring before sol1-ends; medians 4 and 9 (as medians) before sol1-ends L4 / L6; the count 6 before sol1-fill L5; variant 8 before variant-answer L6.

## Scenes
- intro: dot plot, two amber "?" dots hovering above it.
- question: L2 dot plot labels, "9 students", "0 to 10"; L3 two "?" dots; L4 "median of all 11 = ? How many values?"; L5 choices pulse.
- asked: L1 seven blank tiles in line, middle one ringed (no numbers); L2 two "?" tiles.
- sol1-ends: L1 tiles in order; L2 eleven seats, seat 6 ringed, "5 | middle | 5"; L3-L4 two amber 0 tiles enter at the front, everything shifts two seats, seat 6 = 4, badge "lowest: 4"; L5-L6 back to start, two amber 10 tiles at the end, seat 6 = 9, badge "highest: 9"; L7 range bar 4 to 9.
- sol1-fill: L1-L2 amber 0 enters: 0 1 2 3 4 fill seats 1-5, seat 6 ringed and open; L3 the other amber tile is 5, then 6, then 7 in seat 6; L4 then 8; list 4, 5, 6, 7, 8, 9 ticks, "count = [ ]"; L5 fills 6, choice C ticks.
- sol2: L1 tiles 1 2 3 with two amber tiles in front: seats 1-5; L2 the three highest (9, 10, 10) pushed past the middle; L3 both threes fade; L4 4, 8, 9 + two amber = 5 seats, seat 3 ringed; L5 low, low -> 4; high, high -> 9; L6 0 and k -> k with k sliding 4 to 8; L7 "4 to 9: 6 values"; L8 "When to use it" pill.
- traps: L1 A: only the ends 4 and 9; L2 B: 9 - 4 = 5, then "+ 1"; L3-L4 D: the 7 different scores 1, 2, 3, 4, 8, 9, 10 ringed, then an amber 5 as the median; L5 E: 11 tiles = number of scores.
- variant: tiles 1 2 2 5 9 9 10 + two "?". variant-answer: L1 nine seats, seat 5 ringed; 0, 0 -> 2; L2 10, 10 -> 9; L3 0 1 2 2 then 3 / 4 / 5 in seat 5; L4 1 2 2 5 then 6 / 7 / 8 in seat 5; L5 list 2 to 9, "count = [ ]"; L6 8.
- recap: L1 ringed middle seat with a left and right arrow; L2 gap in the dot plot with an amber dot; L3 SignOff "See you at the next puzzle!".

## Traps (one line each)
A 2: only the two end medians. B 5: 9 - 4, one end left out. D 7: different scores in the plot. E 11: number of scores (bank note).

## Thumb
Hook "How Many Medians?". Figure: the dot plot with two amber "?" dots; no ring, no 4-9 range.
