# Build brief: 2026-12-24-ann-ben-cal-hour-turns

`amc_practice_amc8_arithmetic_template:c1-494` (Level 4). Answer **460** minutes = choice C (correct_index 2). Variant answer **270** minutes.
NEAR: all scenes new, no parent scene reused. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Ann can do a job alone in 6 hours, Ben in 8 hours, and Cal in 12 hours. They take turns working 1 hour each, in the order Ann, Ben, Cal, Ann, Ben, and so on, with only one person working at a time. How many minutes does the job take?"
Choices, in order: (A) 420 (B) 440 (C) 460 (D) 480 (E) 500

## Global rules
- Line numbers are 1-based within a scene. Badge "AMC 8-style · Level 4". Question card and five choice chips on screen from the question scene, all through both pauses.
- Numbers >= 48 px, each appears when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- A running total that equals a wrong choice never lights that chip. try1 / try2: pause card, 5 s countdown, question visible.

## Figure
Job = a 4-by-6 wall of 24 equal tiles, empty at first. Ann green #0cc281, Ben violet #7b61ff, Cal orange; each fills tiles in their own colour. Under it a timeline of hour blocks labelled A, B, C.
Before the pause: a plain wall with NO tile lines and three hour blocks A, B, C then "…"; never seven or eight blocks.

## Scenes
- intro: three workers pass a paintbrush. question: L2 cards 6 h, 8 h, 12 h. L3 blocks A, B, C, A, "…". L4 "? minutes". L5 chips 420, 440, 460, 480, 500.
- asked: L1 one worker lit, two dimmed. L2 a last block that is cut short, no number.
- sol1-parts: L1 tile lines appear, 24. L2 24 ÷ 6, 24 ÷ 8, 24 ÷ 12. L3 Ann 4 an hour. L4 Ben 3, Cal 2.
- sol1-rounds: L1 4 + 3 + 2 = 9, 3 hours, 9 tiles fill. L2 18 tiles, 6 hours, 6 left. L3 "9 > 6". L4 Ann fills 4: 7 hours, 2 left.
- sol1-last: L1 Ben's hour = three 20-minute parts. L2 two parts filled, 40. L3 7 × 60 = 420, "420 + 40 = ?". L4 reveal 460, wall complete.
- sol2: L1 title. L2 wall plus 3 tiles sticking out, 27, 9 hours. L3 Cal's 2 tiles and hour slide off: 25, 8 hours. L4 one Ben tile, 20 min. L5 480 − 20 = 460. L6 text only.
- traps: L1 420 (timeline stops after 7 blocks, 2 empty tiles). L2 480 (Ben's full block, last third unused). L3 still 480: "9 tiles in 3 h, 24 in 8 h". L4 round bar 4 | 3 | 2, uneven. L5 440 (one tile still empty). L6 500 (480 + 20, wrong direction).
- variant: Dan 5 h, Eve 4 h, blocks D, E, "…", plain wall. variant-answer: L1 20 tiles, 4 and 5. L2 9 in 2 hours, 18 in 4 hours. L3 2 left, half an hour. L4 "240 + 30 = ?". L5 reveal 270.
- recap: L1 one round bar. L2 the last, cut block. L3 SignOff "Happy working!".

## Not on screen early
Tiles, 24 or rates before sol1-parts; "7 hours" and "2 left" before sol1-rounds L4; 460 before sol1-last L4 (except its chip); 270 before variant-answer L5.

## Traps
420 = end of Ann's hour, job unfinished. 480 = Ben's whole hour, or the average pace of a round. 440 = Ben does one piece, not two. 500 = 20 minutes added, not taken away.

## Thumb
Hook "Who Finishes It?" Three workers, chips "6 h", "8 h", "12 h", one half-painted wall. No tiles, no timeline, no 7 or 8 hours; don't show who finishes.
