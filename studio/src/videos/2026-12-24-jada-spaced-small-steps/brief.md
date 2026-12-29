# Brief: 2026-12-24-jada-spaced-small-steps (c1-813) - NEAR, layout parent 2026-11-19-steps-one-three-move
Answer **7, choice C (index 2)**. Variant (10 steps, same rule) **12**.
Prompt: "Jada climbs 8 steps. Each move, she goes up 1 step or 2 steps, and she never makes two 1-step moves in a row. In how many ways can she reach the top?"
Choices: A 5, B 6, C 7, D 13, E 34.
Style (builder): no bank figure. Draw a side-view staircase, equal steps rising left to right, treads numbered (>= 48 px), as in the
Composition of 2026-11-19-steps-one-three-move (its staircase, hop arcs, move chips and count badges can be reused). Every arc lands ON a tread.
Single (1-step move) = green #0cc281 chip "1", double (2-step move) = violet #7b61ff chip "2". Wrong = #ef4343, right = #21c45d.
Off-scale: the staircase has no lengths and nothing on it can be measured. No total of climbs on screen before the reveal.
The rule here is about SINGLES (the sibling videos with Theo and Maya forbid two doubles): the forbidden pair is always green-green.

## Scenes (L = line in the scene, from 1)
- intro: 8-step staircase from frame 0, Jada (dot or simple figure) at the bottom.
- question: L1 card "8 steps, 1 or 2 per move"; L2 card adds "never 1 then 1"; L3 choices row.
- asked: L1 name the two chips "single" and "double"; L2 [2][2] tick, [1][1] cross, then [1][2] vs [2][1] on "order matters".
- try1: pause card, Countdown 5, question and choices visible.
- sol1-sort: table "singles used". L2 rows 0, 2, 4 (1 and 3 grayed out: odd); L3 [2][2][2][2], "1".
- sol1-gaps: L1 two green + three violet; L2 three violet chips in a row with 4 numbered slots; L3 one green drops in a slot, a second in the same slot is
  refused; L4 "4 x 3 = 12"; L5 (1,2) and (2,1) merge into one pair, "12 / 2 = 6".
- sol1-total: L1 four green + two violet, 3 slots; L2 the fourth green has nowhere to go (cross); L3 "1 + 6 ="; L4 7 (first time as a count), choice C.
- sol2-rule: L2 violet arc from two below; L3 violet-then-green arcs from three below; L4 both badges light up.
- sol2-climb: badges on the treads. L1 ground 1, step 1: 1, step 2: 1; L2 2, 2; L3 3, 4; L4 5, 7.
- traps: E "34 = no rule"; B the row [2][2][2][2] missing; D "1 + 12 = 13" (L3), the same climb shown twice (L4); A badge 5 on step 7.
- variant: 10-step staircase, same card. try2: pause, Countdown 5.
- variant-answer: L1 row 0 singles: 1; L2 five slots, "5 x 4 / 2 = 10"; L3 [1][2][1][2][1][2][1], 1; L4 six green + two violet crossed, "1 + 10 + 1 ="; L5 12.
- recap: L1 violet chips line up; L2 green chips drop in different slots; SignOff on L3, text "Take big steps!".

## Not on screen before
Table and slots: sol1-sort L1. 7 as a count: sol1-total L4 (the tread label 7 is fine). 12 as the variant's answer: variant-answer L5.

## Thumb
Hook "1 then 1? Nope!" + chip "AMC 8 Practice"; staircase with two green arcs in a row, crossed out. No counts, no answer circled.

## As built (differs from the plan above)
- sol1-sort: tiles 0-8 for the number of singles (odd ones fade), then one tally row; not a table of rows.
- sol1-gaps / sol1-total: full width, no staircase; sol1-total L1 also lists 6 singles (2 gaps) and 8 singles (1 gap).
- traps E: the climb 1 1 2 2 2 as an example that 34 wrongly counts.
- variant-answer: four summary cards (0, 2, 4, 6 or more singles) fill in on top.
- Captions use non-breaking spaces to keep a number with its noun.
- The staircase has no labelled lengths, so nothing can be measured: no ruler check in verify.py.
- Pictures that replace each other (gap rows, trap pictures, texts in one slot) are hard cuts (`FD`), not cross-fades: their chips sit in different places and would overlap.
- sol2-rule: Jada hops 4 -> 6 with the violet arc. sol2-climb: each double's arc stays one row longer, since it is also the double before the next row's single.
