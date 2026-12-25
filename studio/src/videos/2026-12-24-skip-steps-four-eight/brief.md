# Brief: 2026-12-24-skip-steps-four-eight (c1-830) - NEAR, layout parent 2026-11-19-steps-one-three-move
Answer **42, choice C (index 2)**. Variant (9 steps, only step 5 off limits) **58**.
Prompt: "Nora climbs 10 steps. Each move, she goes up 1, 2 or 3 steps. She never stands on step 4 or step 8. In how many ways can she reach the top?"
Choices: A 26, B 32, C 42, D 52, E 274.
Style (builder): no bank figure. Draw a side-view staircase, equal steps rising left to right, treads numbered (>= 48 px), as in the
Composition of 2026-11-19-steps-one-three-move (its staircase, hop arcs, move chips and count badges can be reused). Every arc lands ON a tread.
1-step move = green #0cc281, 2-step move = violet #7b61ff, 3-step move = amber #f59e0b. Wrong = #ef4343, right = #21c45d.
Off-scale: the staircase has no lengths and nothing on it can be measured. No running total of climbs before the reveal.
Steps 4 and 8 are gray with a small red "no" sign; no arc lands on them.

## Scenes (L = line in the scene, from 1)
- intro: 10-step staircase from frame 0, "no" signs on 4 and 8, Nora (dot or simple figure) at the bottom.
- question: L1 card + chips [1] [2] [3]; L2 the two signs pulse; L3 choices row.
- asked: L1 [1][2] vs [2][1]; L2 an arc over 4 (tick), a landing on 4 (cross).
- try1: pause card, Countdown 5, question and choices visible.
- sol1-start: green count badges on the treads. L2 three arrows into a sample step (from 1, 2, 3 below); L3 ground 1; L4 1, 1 + 1 = 2;
  L5 1 + 1 + 2 = 4; L6 0 on step 4.
- sol1-rest: each line lights the three badges below the step and shows the sum: L1 2+4+0=6; L2 4+0+6=10; L3 0+6+10=16; L4 0 on step 8;
  L5 10+16+0=26; L6 "16 + 0 + 26 ="; L7 42 on step 10, choice C.
- sol2-top: clear the badges; new VIOLET badges ("ways to finish"). L2 arrows going up, top 1, 0 on 8 and 4; L3 9:1, 7:2 (1 on step 9 + 1 on step 10);
  L4 6: 2+0+1=3; L5 5: 3+2+0=5.
- sol2-bottom: L1 3: 0+5+3=8; L2 2: 8+0+5=13; L3 1: 13+8+0=21; L4 ground 21+13+8=42.
- traps: A badge 26 on step 9; B "16 x 2 = 32" with arcs 7-9-10 and 7-10, then (L3) amber arc 6 to 9 and "10 climbs";
  D "10 + 16 + 26 = 52" (L4), then a 4-step arc 6 to 10 crossed out (L5); E signs fade, 274.
- variant: 9-step staircase, sign on 5 only. try2: pause, Countdown 5.
- variant-answer: badges L1 1, 2, 4; L2 7, 0; L3 11, 18; L4 29; L5 "11 + 18 + 29 ="; L6 58 on step 9.
- recap: L1 three arrows into one step; L2 a 0 on an off-limits step; SignOff on L3, text "See you on the stairs!".

## Not on screen before
Any count badge: sol1-start L3. 42: sol1-rest L7. 58: variant-answer L6 (no badges on the variant staircase before variant-answer L1).

## Thumb
Hook "Skip 4 and 8!" + chip "AMC 8 Practice"; staircase with the two "no" signs and Nora below. No badges, no 42.
