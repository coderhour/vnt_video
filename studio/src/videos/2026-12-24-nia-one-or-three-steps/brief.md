# Build brief: 2026-12-24-nia-one-or-three-steps

`amc_practice_amc8_mock_test_template:c2-261` (Level 4). Answer **28** = choice D (correct_index 3). Variant (8 steps, moves of 1 or 4) answer **7**.
NEAR `2026-11-29-stair-moves-by-three`; the ladder of counts is like `2026-11-19-steps-one-three-move`, but there are NO two-step moves here. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Nia climbs a staircase with \(10\) steps. Each move takes her up exactly \(1\) step or exactly \(3\) steps. In how many different ways can she reach the top?"
Choices, in order: (A) 13 (B) 19 (C) 24 (D) 28 (E) 41

## Global rules
- Line numbers are 1-based within a scene. Badge "AMC 8-style · Level 4". Question card and five choice chips on screen from the question scene, all through both pauses.
- Numbers >= 48 px, each appears when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- A running total that equals a wrong choice never lights that chip. try1 / try2: pause card, 5 s countdown, question visible.

## Figure
Side view of a staircase, floor + steps numbered 1 to 10. Small move (1 step) green #0cc281 arc, giant move (3 steps) violet #7b61ff arc. Count badges sit on the steps, clearly different from the step numbers.
Counts, floor to step 10: 1, 1, 1, 2, 3, 4, 6, 9, 13, 19, 28. Variant counts, floor to step 8: 1, 1, 1, 1, 2, 3, 4, 5, 7.

## Scenes
- intro: one small and one giant arc on the stairs. question: L2 "10 steps". L3 arcs +1, +3. L4 "? ways". L5 chips 13, 19, 24, 28, 41.
- asked: L1 the climb 3, 3, 3, 1. L2 [1][3] and [3][1], "different"; a +2 arc crossed out.
- sol1-rule: L1 empty badges on every step. L2 zoom on a step: arcs from 1 below and 3 below. L3 "one below + three below".
- sol1-fill: L1 floor 1. L2 steps 1, 2: 1, 1. L3 step 3: 1 + 1 = 2. L4 steps 4, 5: 3, 4. L5 steps 6, 7: 6, 9. L6 steps 8, 9: 13, 19. L7 arcs from steps 9 and 7, "19 + 9 = ?". L8 reveal 28.
- sol2: table giant moves | total moves | ways. L2 0 | 10 | 1. L3 one giant + 7 small = 8 moves. L4 8 ways. L5 two giant + 4 small = 6 moves. L6 six move slots, first giant in slot 1, second steps through slots 2 to 6: 5. L7 first giant in slot 2: 4, then 3, 2, 1; 5+4+3+2+1 = 15. L8 three giant + 1 small = 4 moves, 4 ways. L9 "4 giant = 12" crossed, 1 + 8 + 15 + 4 = 28. L10 text only.
- traps: L1 19 on step 9. L2 13 on step 8. L3 a dashed step 11 above, 28 + 13 = 41. L4-L5 24: the table with its last row missing, 1 + 8 + 15.
- variant: 8 steps, arcs +1 and +4. variant-answer: L1 rule arcs. L2 floor, 1, 2, 3 get 1. L3 step 4: 2; steps 5, 6, 7: 3, 4, 5. L4 "5 + 2 = ?". L5 reveal 7.
- recap: L1 rule arcs. L2 badges fill upward. L3 SignOff "See you next time!".

## Not on screen early
No count badges before sol1-rule; 13 and 19 only from sol1-fill L6 (except chips); 28 not before L8; step 11 only in traps; variant 7 as a count not before variant-answer L5 (the step number 7 is fine).

## Traps
13 = step 8. 19 = step 9 (bank note). 24 = climbs with three giant moves left out. 41 = step 11.

## Thumb
Hook "One or Three?" Nia at the foot of the stairs, one short and one long arc. No counts.
