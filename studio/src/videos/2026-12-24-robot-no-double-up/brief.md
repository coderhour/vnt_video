# Build brief: 2026-12-24-robot-no-double-up

`amc_practice_amc8_mock_test_template:c2-269` (Level 4). Answer **20** = choice C (correct_index 2). Variant ((6, 2)) answer **21**.
NEAR: new scenes; the grid may borrow the look of `2026-11-29-bug-sticky-dots`, without its dots. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "A robot moves from \((0,0)\) to \((5,3)\). Each step moves it one unit right or one unit up, and it never moves up two times in a row. How many different paths can it take?"
Choices, in order: (A) 10 (B) 15 (C) 20 (D) 35 (E) 56

## Global rules
- Line numbers are 1-based within a scene. Badge "AMC 8-style · Level 4". Question card and five choice chips on screen from the question scene, all through both pauses.
- Numbers >= 48 px, each appears when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- A running total that equals a wrong choice never lights that chip. try1 / try2: pause card, 5 s countdown, question visible.

## Figure
Square grid, x 0 to 5, y 0 to 3, equal units. R tiles green #0cc281, U tiles violet #7b61ff. It is a count, so the grid is true scale.
Before the pause: grid, start and end dots, one crossed example "U U". No gap marks, no highlighted vertical lines, no complete tile row.

## Scenes
- intro: robot on the grid, tries a second up, red cross. question: L2 dots (0, 0) and (5, 3). L3 one R arrow, one U arrow. L4 "U U" crossed. L5 chips 10, 15, 20, 35, 56.
- asked: L1 "5 R, 3 U" = 8 steps. L2 "R R" tick, "U U" cross.
- sol1-gaps: L1 five R tiles in a row. L2 slots glow before, between, after. L3 count 1 + 4 + 1 = 6 gaps. L4 two U in one gap, crossed. L5 three U in three different gaps, path drawn on the grid.
- sol1-count: L1 choices 6, 5, 4. L2 6 × 5 × 4 = 120. L3 three U tiles swap among the same gaps, 3 × 2 × 1 = 6. L4 "120 ÷ 6 = ?". L5 reveal 20.
- sol2: L1 the vertical lines x = 0 to 5 light up, numbered. L2 two ups on one line, crossed. L3 up on line 0, lines 1 to 5 open. L4 pairs 4, 3, 2, 1 = 10. L5 first on line 1: 3 + 2 + 1 = 6. L6 line 2: 3; line 3: 1. L7 10 + 6 + 3 + 1 = 20. L8 text only.
- traps: L1 56 (a path with U U). L2 35 (a seventh slot, crossed). L3 10 (one end slot missing). L4 a path starting with U, a path ending with U. L5 15 (only two U placed, third waiting).
- variant: grid to (6, 2). variant-answer: L1 six R tiles, 1 + 5 + 1 = 7 gaps. L2 7 × 6 = 42. L3 the two U swap, "42 ÷ 2 = ?". L4 reveal 21.
- recap: L1 R row. L2 U tiles drop into separate gaps. L3 SignOff "Happy exploring!".

## Not on screen early
Six gaps before sol1-gaps L3; 20 before sol1-count L5 (except its chip); seven gaps for the variant before variant-answer L1; 21 before its L4.

## Traps (bank notes)
10 = 5 gaps (an end forgotten). 15 = 2 gaps picked. 35 = 7 gaps. 56 = the rule ignored.

## Thumb
Hook "No Double Ups!" Robot on the grid, two stacked up arrows with a cross. No gap row, no count.
