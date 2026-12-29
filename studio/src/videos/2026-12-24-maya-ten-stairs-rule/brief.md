# Brief: 2026-12-24-maya-ten-stairs-rule (mock_test c2-669) - NEAR, layout parent 2026-11-19-steps-one-three-move
Answer **41, choice B (index 1)**. Variant (11 steps, same rule) **60**.
Prompt: "Maya climbs a staircase of 10 steps. With each move she goes up either 1 step or 2 steps, but she never makes two 2-step moves in a row. In how many different ways can she climb the staircase?"
Choices: A 34, B 41, C 55, D 64, E 89.
Style (builder): no bank figure. Draw a side-view staircase, equal steps rising left to right, treads numbered (>= 48 px), as in the
Composition of 2026-11-19-steps-one-three-move (its staircase, hop arcs, move chips and count badges can be reused). Every arc lands ON a tread.
Single (1-step move) = green #0cc281 chip "1", double (2-step move) = violet #7b61ff chip "2". Wrong = #ef4343, right = #21c45d.
Off-scale: the staircase has no lengths and nothing on it can be measured. No total of climbs on screen before the reveal.
Same rule as the sibling 2026-12-24-theo-spaced-big-steps (7 steps), but here the step-by-step count comes first and the gaps second.

## Scenes (L = line in the scene, from 1)
- intro: 10-step staircase from frame 0, Maya (dot or simple figure) at the bottom.
- question: L1 card "10 steps, 1 or 2 per move"; L2 card adds "never 2 then 2"; L3 choices row.
- asked: L1 name the two chips "single" and "double"; L2 [1][1] tick, [2][2] cross, then [1][2] vs [2][1] on "order matters".
- try1: pause card, Countdown 5, question and choices visible.
- sol1-rule: zoom on one step of the stairs. L2 green arc from one below; L3 violet arc, with a second violet before it crossed out;
  L4 green-then-violet arcs from three below; L5 rule card "1 below + 3 below".
- sol1-climb: count badges on the treads, the two source badges light up for each sum. L1 ground 1, 1, 2; L2 3, 4; L3 6, 9; L4 13, 19; L5 28;
  L6 "28 + 13 ="; L7 41 on step 10, choice B.
- sol2-small: table "doubles used". L2 rows 0: 1 and 1: 9; L3 six green chips with 7 slots; L4 "7 x 6 = 42"; L5 two violet swap, same picture, "42 / 2 = 21".
- sol2-big: L1 four green chips, 5 slots, three filled; L2 the two empty slots marked, "5 x 4 / 2 = 10"; L3 two green, 3 slots, fourth violet crossed; five violet crossed;
  L4 "1 + 9 + 21 + 10 = 41".
- traps: E "89 = no rule"; L2 no-rule badges 34, 55, 89 on steps 8, 9, 10 (red); L3 55 circled = C; L4 34 circled = A;
  D "8 x 8 = 64", stairs split at step 5 (8 = no-rule ways up five steps), L6 a violet arc 4 to 6 over step 5.
- variant: 11-step staircase, same card, no badges. try2: pause, Countdown 5.
- variant-answer: L1 the badges come back on steps 0 to 10; L2 41 on step 10 and 19 on step 8 light up; L3 "41 + 19 ="; L4 60 on step 11.
- recap: L1 last-move arcs; L2 the green-then-violet pair; SignOff on L3, text "Keep climbing!".

## Not on screen before
Any badge: sol1-climb L1. 41: sol1-climb L7. 60: variant-answer L4.

## Thumb
Hook "10 stairs, 1 rule" + chip "AMC 8 Practice"; tall staircase, Maya below, two violet arcs in a row crossed out. No badges, no 41.

## As built (Composition.tsx; parent code = 2026-11-29-stair-moves-by-three helpers, scenes written new)
- Staircases: small (intro/question/asked/pause/variant), big 150x44 (sol1-rule, sol1-climb, recap), 136x40 for 11 steps (variant-answer), 134x28 inside the trap card.
- asked and try1/try2 show the question card, the choices (try2: the variant card) and the staircase at the bottom left. Tread badges are white circles (`TB`); source badges get green/violet rings.
- sol1-rule uses step 6 as the example ("?" badge); L2 keeps the violet arc 4 to 6 plus the crossed violet 2 to 4; L4 adds the green arc 5 to 6.
- sol2: a "doubles used / ways" table on the right (rows appear as spoken); the gaps row has the 1-chips and numbered dashed gaps, doubles are violet "2" chips above gaps (they swap on "counted twice").
- traps: one red card, heads E/C/A/D; badges 34, 55, 89 on steps 8-10; D shows the dashed split at step 5, "8 ways" over each half, "8 x 8 = 64" and, on the last line, the violet arc 4 to 6 over step 5.
- Thumb: "Count the Climbs?" + staircase, Maya at the bottom, two violet hops, the second crossed.
- Reworded for TTS: sol1-rule L1 "write how many ways there are to reach it".
- Review: arcs land on the treads; sol2-small L2 has a strip (ten singles, then a double visiting its nine spots); sol2-big L2 shows 5 x 4 = 20, 20 / 2 = 10.
