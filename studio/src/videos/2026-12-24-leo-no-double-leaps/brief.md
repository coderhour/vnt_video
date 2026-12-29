# Build brief: 2026-12-24-leo-no-double-leaps
Answer **19** = choice B (index 1). Variant (9 steps, same rule) **28**. Question `amc_practice_amc8_mixed_template:c1-497`, level 4.
Parent (NEAR): `2026-11-19-steps-one-three-move`; stair and tile drawings also in `2026-11-29-stair-moves-by-three`.
Prompt: "Leo climbs a staircase of \(8\) steps. Each move takes him up either \(1\) step or \(2\) steps. He never makes two \(2\)-step moves in a row. How many different ways can he climb the stairs?"
Choices: A 18, B 19, C 20, D 21, E 34.

## Rules for every scene
Captions use digits. Line numbers are 1-based inside each scene. Numbers >= 48 px. One-step = teal #0cc281 tile "1"; two-step = purple
#7b61ff tile "2", twice as wide, so every full climb is a strip of the same width. Staircase = equal steps with small step numbers, no lengths.
Question card + 5 lettered choice chips are up from question L1 and stay through try1. Each number appears when it is spoken.
Not before sol1-total L2: "= 19", a tick on B. Not before sol1: gaps, the strip 2,1,2,1,2, the group sizes. Not before variant-answer L6: 28.

## Scenes
- intro: 8 stairs, token "L"; one purple hop, one teal hop, one purple hop; a second purple hop starts right after and bounces back with a red cross.
- question: card and chips; L3 shows two purple tiles side by side, struck out; L4 highlights the chips in order.
- asked: L1 strip 1,2,1,1,2,1 with "= 8"; L2 tick, the teal tiles between the purple ones glow; L3 strip 1,1,2,2,1,1 with a red cross on the 2|2 join.
- try1: pause card.
- sol1-idea: L1 empty table "2-steps | ways" (rows 0 to 4). L2 a row of teal tiles spreads out; dashed slots show between them and at both ends;
  a purple tile drops into one. L3 a second purple tile tries the same slot and is pushed to another.
- sol1-zero-one: L1 eight teal tiles, row 0 = 1. L2 six teal tiles, seven slots numbered 1..7; the purple tile steps slot to slot; row 1 = 7.
- sol1-two: L1 four teal tiles, five slots. L2 "5 x 4 = 20" with a first and a second purple tile. L3 the same pair picked in both orders,
  "20 / 2 = 10"; row 2 = 10.
- sol1-three: L1 two teal tiles, three slots. L2 all three filled: 2,1,2,1,2; row 3 = 1. L3 four purple tiles touching, red cross; row 4 = 0.
- sol1-total: "1 + 7 + 10 + 1 =", then "= 19" and the tick on B (strong beat).
- sol2: staircase with a number chip on each step (ground too). L2 teal arrow from one step below. L3 purple tile with a teal tile stuck in
  front of it, bracket "3 steps". L4 two arrows into one step, from 1 below and 3 below. L5 ground 1, step 1 = 1, step 2 = 2.
  L6 steps 3, 4, 5 = 3, 4, 6. L7 steps 6, 7 = 9, 13. L8 step 8: "13 + 6 = 19", glow steps 7 and 5. L9 pill "tall staircases".
- traps: cards in the spoken order E, A, C, D.
  E 34: every climb, touching or not. A 18: forgets eight 1-steps. C 20: adds 2,2,2,2, which touches. D 21: all climbs of 7 steps, no rule.
- variant / try2: 9 stairs, question card without choices.
- variant-answer: same table. L1 row 0 = 1, row 1 = 8. L2 five teal tiles, six slots, "6 x 5 / 2 = 15". L3 three teal tiles, four slots, one
  empty, = 4. L4 one teal tile, two slots, row 4 = 0. L5 "1 + 8 + 15 + 4 =". L6 "= 28".
- recap: L1 card "line up the others, then pick gaps" with the slot drawing; L2 SignOff "See you next time!".

## Thumb
Hook "Space Them Out?". Stairs, the "L" token, two purple hops with a red cross where they meet. No slots, no 19, no strip with three 2s.

## As built
Question/asked: stairs left, compact question card + 5 chips right (48 px). try1: card + chips top-left, small stairs below, countdown right. Solution 1 scenes use the full width (slot diagrams
at x 90–1290) and a "2-steps | ways" table at x 1350 (row values appear when spoken). Teal tiles start tight and spread when the gaps are named. Solution 2: staircase with "?" placeholders that
turn into the step counts. Traps cards: E, A, C, D with the chip value struck at the end of each line. Thumb hook "No two in a row?".
After review: sol2's "3 below" is a teal hop 2 to 3 then a purple hop 3 to 5; the variant's three-2-steps case numbers the empty gap 1 to 4; sol1-idea opens on the sample climb 1,2,1,1,2,1.
