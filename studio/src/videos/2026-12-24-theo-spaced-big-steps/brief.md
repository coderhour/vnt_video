# Brief: 2026-12-24-theo-spaced-big-steps (c1-807) - NEAR, layout parent 2026-11-19-steps-one-three-move
Answer **13, choice D (index 3)**. Variant (9 steps, moves of 1 or 3, never 3 then 3) **14**.
Prompt: "Theo climbs 7 steps. Each move, he goes up 1 step or 2 steps, and he never makes two 2-step moves in a row. In how many ways can he reach the top?"
Choices: A 8, B 10, C 12, D 13, E 21.
Style (builder): no bank figure. Draw a side-view staircase, equal steps rising left to right, treads numbered (>= 48 px), as in the
Composition of 2026-11-19-steps-one-three-move (its staircase, hop arcs, move chips and count badges can be reused). Every arc lands ON a tread.
Single (1-step move) = green #0cc281 chip "1", double (2-step move) = violet #7b61ff chip "2". Wrong = #ef4343, right = #21c45d.
Off-scale: the staircase has no lengths and nothing on it can be measured. No total of climbs on screen before the reveal.

## Scenes (L = line in the scene, from 1)
- intro: 7-step staircase from frame 0, Theo (dot or simple figure) at the bottom.
- question: L1 card "7 steps, 1 or 2 per move"; L2 card adds "never 2 then 2"; L3 choices row.
- asked: L1 name the two chips "single" and "double"; L2 [2][1][2] tick, [2][2] cross, then [1][2] vs [2][1] on "order matters".
- try1: pause card, Countdown 5, question and choices visible.
- sol1-few: a three-row table "doubles used: 0 / 1 / 2". L2 seven green chips, "1"; L3 one violet + five green;
  L4 the violet chip slides through its 6 spots (before, 4 between, after); L5 "6".
- sol1-two: L1 two violet + three green; L2 three green chips in a row with 4 numbered slots _1_1_1_; L3 one violet drops in a slot, a second one in
  the same slot is refused; L4 the pairs 12 13 14 / 23 24 / 34 light up; L5 "3 + 2 + 1 = 6".
- sol1-total: L1 three violet + one green; L2 two slots, the third violet has nowhere to go (cross), then "4 doubles = 8 steps > 7";
  L3 "1 + 6 + 6 ="; L4 13 (first time), choice D.
- sol2: count badges on the treads. L2 green arc from one below; L3 green-then-violet arcs from three below; L4 both badges light up; L5 ground 1, 1, 2;
  L6 3, 4, 6; L7 9, 13; L8 tag "tall stairs".
- traps: E "21 = no rule"; C "6 + 6 = 12", the all-singles row missing; A "1 + 6 + 1 = 8"; B "1 + 6 + 3 = 10": 21211, 12121, 11212 (L4), then the other
  three, 21121, 12112, 21112, appear (L5).
- variant: 9-step staircase; L1 card "9 steps, 1 or 3 per move"; L2 card adds "never 3 then 3". Triple (3-step move) = amber chip "3". try2: pause, Countdown 5.
- variant-answer: table "triples used: 0 / 1 / 2". L1 chip named "triple", nine green chips, 1; L2 one amber + six green, the amber slides through 7 spots, 7;
  L3 three green chips with 4 slots _1_1_1_ (the picture from sol1-two), two ambers, 6; L4 [3][3][3] crossed, "1 + 7 + 6 ="; L5 14.
- recap: L1 the table's row labels; L2 doubles dropping in slots; SignOff on L3, text "See you at the top!".

## Not on screen before
Table rows and slots: sol1-few L1. 13: sol1-total L4 (badges only in sol2). 14: variant-answer L5 (no triple rows or slots before variant-answer L1).

## Thumb
Hook "2 then 2? Nope!" + chip "AMC 8 Practice"; staircase with two violet arcs in a row, crossed out. No counts, no 13.
