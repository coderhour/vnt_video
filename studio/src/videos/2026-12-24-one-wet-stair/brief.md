# Brief: 2026-12-24-one-wet-stair (c1-805) - NEAR, layout parent 2026-11-19-steps-one-three-move
Answer **25, choice A (index 0)**. Variant (9 steps, step 6 wet) **16**.
Prompt: "Eli climbs 10 steps. Each move, he goes up 1 step or 2 steps. Step 5 is wet, so he never stands on it. In how many ways can he reach the top?"
Choices: A 25, B 34, C 40, D 64, E 89.
Style (builder): no bank figure. Draw a side-view staircase, equal steps rising left to right, treads numbered (>= 48 px), as in the
Composition of 2026-11-19-steps-one-three-move (its staircase, hop arcs, move chips and count badges can be reused). Every arc lands ON a tread.
1-step move = green #0cc281, 2-step move = violet #7b61ff. Wrong = #ef4343, right = #21c45d.
Off-scale: the staircase has no lengths and nothing on it can be measured. No running total of climbs before the reveal.
Step 5 is always drawn blue with a small puddle and a "wet" tag; no arc ever lands on it (except the red one in sol1-jump L2 and the trap D picture).

## Scenes (L = line in the scene, from 1)
- intro: 10-step staircase from frame 0, puddle on 5, Eli (dot or simple figure) at the bottom.
- question: L1 card "10 steps, 1 or 2 per move"; L2 puddle pulses, card adds "never on step 5"; L3 choices row.
- asked: L1 sample climb chips [1][1][2][2][1][2][1] = 10 on the stairs (stands on 1, 2, 4, 6, 7, 9, 10); L2 [1][2] vs [2][1]; L3 a jump arc over 5 (tick), a landing on 5 (cross).
- try1: pause card, Countdown 5, question and choices visible.
- sol1-jump: L2 red violet-dashed arc 3 to 5, splash; L3 arc 4 to 6 lights up; L4 staircase in three color bands: 0-4, jump 4-6, 6-10.
- sol1-parts: L1 zoom on steps 0-4; L2 [1][1][1][1]; L3-L4 [2][1][1], [1][2][1], [1][1][2], then 3;
  L5 [2][2]; L6 1 + 3 + 1 = 5;
  L7 the 0-4 block slides onto 6-10 and fits: "5"; L8 5 x 1 x 5; L9 "5 x 5 ="; L10 25 (first time), choice A.
- sol2: count badges on the treads. L2 two arrows into a step; L3 ground 1, then 1, 2, 3, 5; L4 0 on step 5; L5 5, 5; L6 10, 15, 25. L7 tag.
- traps: E all 10 steps, no puddle; D split at 5, "8 x 8 = 64", then "89 - 64 = 25"; C "5 x 8 = 40" with the last part starting at 5;
  B steps 5 and 6 cut out, an 8-step stair (L5), then a violet move across the cut (L6, step 3 to step 5 of the short stair).
- variant: 9-step staircase, puddle on 6. try2: pause, Countdown 5.
- variant-answer: L1 arc 5 to 7; L2 badges 3, 5, 8; L3 [1][1], [2]; L4 "8 x 2 ="; L5 16.
- recap: three-band staircase; "split, count, multiply"; SignOff on L3, text "Watch your step!".

## Not on screen before
25 or the 5 x 5 product: sol1-parts L9 / L10. The 4 to 6 jump: sol1-jump L3 (in asked L1 and L3 it may only pass as part of a sample, unlabeled).
16: variant-answer L5. The jump 5 to 7: variant-answer L1.

## Thumb
Hook "Don't touch step 5!" + chip "AMC 8 Practice"; staircase with a big puddle on 5 and Eli below. No arcs over the puddle, no counts, no 25.

## As built (differences from the plan)
- Right panel holds the question card + choices (y 130-520) in intro-free scenes; the pause countdown sits top-left over the empty sky (scaled 0.8).
- intro: puddle/"wet" tag + "How many ways?" on the right. asked L3: arc 4 to 6 (tick) and a red dashed 4 to 5 landing (cross), text rows "jump over 5 / land on 5".
- sol1-jump: three colour bands (0-4 green, 5 violet, 6-10 amber) on L4; sol1-parts: part-one rows on the right, the 0-4 band slides onto 6-10 in L7, stack "First part / Last part / Jump", "5 x 1 x 5", "5 x 5 =", 25.
- traps: stairs stay left; E no puddle, D/C coloured bands, B red cut over steps 5-6 then an 8-step stair with a violet 3 to 5 arc over step 4 (ring) and a red cross.
- variant-answer: wet tag raised (tagY) so the 5 to 7 arc clears it; recap: bands + three numbered cards.
- Thumb: "Stay dry!" + staircase with a big puddle on 5, Eli at the bottom.
- After review: bands sit behind the wet tag; Eli hops 0, 1, 3, 4, 6 (sol1-jump) and 0, 1, 3, 5, 7 (variant-answer); sol2 lists the sums for steps 6 to 10 as rows; recap card 1 = "Split at must-use steps"; Solution 1 chapter = "split around the wet step".
