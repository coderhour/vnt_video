# Build brief: 2026-12-24-rosa-even-move-climb
Answer **10** = choice B (index 1). Variant (8 steps, even number of moves) **17**. Question `amc_practice_amc8_counting_template:c1-806`, level 4.
Parent (TWIN): `2026-11-29-stair-moves-by-three`; its lines are reused word for word where they are true here.
Prompt: "Rosa climbs \(7\) steps. Each move, she goes up \(1\) step or \(2\) steps. In how many of her ways does she make an even number of moves?"
Choices: A 8, B 10, C 11, D 13, E 21.

## Rules for every scene
Captions use digits. Line numbers are 1-based inside each scene. Numbers >= 48 px. One-step = teal #0cc281 tile "1"; two-step = purple
#7b61ff tile "2", twice as wide, so every full climb is a strip of the same width. Staircase = equal steps with small step numbers.
The staircase carries no lengths, so nothing on it can be measured to guess the answer.
Question card + 5 lettered choice chips are up from question L1 and stay through try1. Each number appears when it is spoken, not before.
Not before sol1-total L2: "= 10", a tick on chip B. Not before sol1-cases L5: the pair 6 and 4. Not before variant-answer: 17, 15, the move list.

## Scenes (parent scene to reuse -> changes)
- intro: parent intro with 7 stairs, token "R". She hops one step, then two; a "moves: ?" counter and an "even?" badge.
- question: parent question, new card and chips. L4 highlights the chips in order.
- asked: L1 strip 2,2,1,1,1 with "= 7"; L2 chip "5 moves: odd" and the strip dims; L3 the parent's "1 2" vs "2 1" picture.
- try1: parent pause card.
- sol1-cases: parent table. L1 strip of seven 1-tiles, "7 moves". L2 two 1-tiles merge into one 2-tile, "-1 move". L3 row
  "moves = 7 - (number of two-steps)". L4 left column 0,1,2,3; a row "4" pops with "8 steps, too many" and is struck. L5 right column
  7,6,5,4, then rows 6 and 4 glow.
- sol1-six (parent sol1-nine): six slots; the purple tile steps from slot 1 to slot 6 (no smooth slide), counter x1..x6, badge "6 ways".
- sol1-four: four slots, three purple tiles and one teal; the teal tile steps through slots 1..4, badge "4 ways".
- sol1-total: "6 + 4 =" then "= 10" and the tick on B (strong beat).
- sol2 (NEW): the staircase from the ground to step 7, each step with two chips: even (green) over odd (orange).
  L2 a swap arrow between the chips. L3 two arrows into one step, from 1 below and 2 below. L4 crossing arrows: odd + odd -> even,
  even + even -> odd. L5 ground 1 / 0. L6 step 1 = 0 / 1, step 2 = 1 / 1, step 3 = 2 / 1. L7 step 4 = 2 / 3, step 5 = 4 / 4,
  step 6 = 7 / 6. L8 glow the odd 4 and the odd 6; step 7 even: "4 + 6 = 10". L9 pill "long staircases".
- traps: parent trap cards, in the spoken order A + D (one line, two cards), C, C, E.
  A 8: all ways up 5 steps. D 13: all ways up 6 steps. C 11: the odd ways, 1 (7 moves) + 10 (5 moves). E 21: every way, 10 + 11.
- variant / try2: 8 stairs, question card without choices.
- variant-answer: L1 strip of eight 1-tiles and "up to 4 two-steps". L2 list 8,7,6,5,4; 8, 6, 4 glow. L3 the all-1 strip and the all-2 strip,
  "1 way" each. L4 six slots, 2 purple. L5 "6 x 5 = 30", "30 / 2 = 15" with one pair picked in both orders. L6 "1 + 1 + 15 =". L7 "= 17".
- recap: parent cards for L1 and L2; L3 SignOff "Happy climbing!".

## Thumb
Hook "Count the Hops". Seven stairs, the "R" token, one teal hop and one purple hop, a "moves: ?" badge. No 10, no table, no 6 or 4.
