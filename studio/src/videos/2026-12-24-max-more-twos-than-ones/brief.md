# Build brief: 2026-12-24-max-more-twos-than-ones
Answer **22** = choice C (index 2). Variant (10 steps, same condition) **16**. Question `amc_practice_amc8_counting_template:c1-812`, level 4.
Parent (NEAR, for the stair and tile drawings only): `2026-11-29-stair-moves-by-three`.
Prompt: "Max climbs \(12\) steps. Each move, he goes up \(1\) step or \(2\) steps. In how many of his ways does he make more \(2\)-step moves than \(1\)-step moves?"
Choices: A 7, B 21, C 22, D 28, E 29.

## Rules for every scene
Captions use digits. Line numbers are 1-based inside each scene. Numbers >= 48 px. One-step = teal #0cc281 tile "1"; two-step = purple
#7b61ff tile "2", twice as wide, so every full climb is a strip of the same width. Staircase = equal steps with small step numbers.
The staircase carries no lengths, so nothing on it can be measured to guess the answer.
Question card + 5 lettered choice chips are up from question L1 and stay through try1. Each number appears when it is spoken, not before.
Not before sol1-total L2: "= 22", a tick on chip C. Not before sol1-cases: any split into twos and ones. Not before variant-answer: 16, 15.

## Scenes
- intro: 12 stairs, token "M", one purple hop and one teal hop; a tug-of-war bar "2s | 1s" with "?" on both sides.
- question: card and chips; L4 highlights the chips in order.
- asked: L1 a strip outline of total width "12", empty. L2 the parent's "1 2" vs "2 1" picture. L3 three bins "more 2s", "more 1s", "tie";
  the first bin glows. No numbers in the bins.
- try1: pause card.
- sol1-cases: table "twos | ones | more twos?". L2 row 6, 0, tick, with a strip of six 2-tiles. L3 the last 2-tile splits into two 1-tiles;
  row 5, 2, tick. L4 one more splits; row 4, 4, "tie" and a cross. L5 a dimmed row "fewer twos, more ones" and a cross, with a down arrow.
- sol1-six: strip of six 2-tiles, badge "1 way".
- sol1-five: seven numbered slots. L1 five purple and two teal tiles. L2 a teal tile fixed in slot 1, the other steps through slots 2..7,
  chip "6". L3 the first teal in slot 2, chip "5", then chips 4, 3, 2, 1. L4 "6 + 5 + 4 + 3 + 2 + 1 = 21".
- sol1-total: "1 + 21 =" then "= 22", tick on C (strong beat).
- sol2: L1 a tile pair 2+1 with a "3 steps" bracket. L2 four pairs side by side, "4 x 3 = 12", tag "tie". L3 number line of twos: 4 marked
  "tie", 5 and 6 glow, 7 crossed "14 steps" may stay off screen (it is not spoken). L4 "6 twos: 1 way" and seven empty slots.
  L5 "7 x 6 = 42", one pair picked in both orders, "42 / 2 = 21". L6 "1 + 21 = 22". L7 pill "tall staircases".
- traps: cards in the spoken order B, A, D, D, E.
  B 21: forgets the all-twos climb. A 7: moves in case two, not orders. D 28: eight spots instead of seven, 8 x 7 / 2. E 29: 28 + 1.
  For D draw seven slots plus an eighth one struck out.
- variant / try2: 10 stairs, question card without choices.
- variant-answer: same table. L1 row 5, 0 and "1 way". L2 row 4, 2 and "6 moves". L3 six slots, "6 x 5 / 2 = 15". L4 row 3, 4 and a cross.
  L5 "1 + 15 =". L6 "= 16".
- recap: L1 card "condition -> cases"; L2 card "count the orders in each case" with the all-twos strip; L3 SignOff "Mind your step!".

## Thumb
Hook "Big Moves Win?". Stairs with the "M" token and the tug-of-war bar between a purple 2-tile and a teal 1-tile. No 22, no table, no 5 or 6.

## As built (differences from the plan)
- asked, try1: question card, choices and the staircase stay on screen (pause: small staircase under the choices, no token).
- sol1-five: chips read "1st at move 1: 6 ways" … "1st at move 6: 1 way", and the first one-step moves on with each count; sol2 L3 circles 0-7 with 4 "tie", 5/6 "count", 7 struck; sol2 L5 tiles a/b = the two one-steps.
- traps D: "(8 × 7) ÷ 2 = 28" with 8 slots, the eighth struck at "only seven"; variant-answer table is hidden at "one plus fifteen".
- Thumb: "Big Moves Win?", tug bar 2 — 1 above the staircase, M token.
- After review: staircase at scale 0.6 beside the card; variant has two chips; try2 staircase under the card; variant-answer L4 keeps "4 twos, 2 ones: 15 ways".
