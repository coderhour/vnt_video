# Build brief: 2026-12-28-stop-at-six-different-numbers

Question `amc_practice_amc10_mock_test_template:c2-009` (AMC 10, level 4). Answer **C = 7/2** (index 2). Variant (stop at an even number) answer **7/4**.
Parent: `2026-12-01-numbers-before-six` (same problem, same answer; its `Composition.tsx` and `brief.md` have the tiles, strips and race graphic).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` everywhere,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A fair six-sided die is rolled again and again until a \(6\) comes up. What is the expected number of different numbers that appear among all the rolls, counting the final \(6\)?"
Choices: A \(\frac{5}{2}\), B \(3\), C \(\frac{7}{2}\), D \(4\), E \(6\).

## What differs from the parent
- Choices B, D, E (parent: 10/3, 15/4, 9/2). Only A and C are the same. Delete every 10/3, 15/4, 9/2, 11/4, 11/20 and the "forgot spot 1" card.
- `traps`: 7 lines, order A, B, E, D; cards B, E, D are new.
- `variant` / `variant-answer`: stop at an even number, three stoppers (parent: 5 or 6, answer 7/3).
- Badge level (parent is level 5), prompt text, sign-off, Thumb. All other scenes: same lines, same pictures.

## Not on screen too early
- 1/2 not before sol1-race L3. 7/2 or a tick on C not before sol1-add L1 / L2 (it is on the choice row, unmarked, from question L2).
- 1/6 not before sol2-avg L0 (sol1-race L3 may show "1/6 per roll" on the two tiles); intro says only "same chance!".
- 1/4 not before variant-answer L2, 7/4 not before L3.

## Shared visuals
Die tile: 110x110 rounded square, digit (not pips) >= 64 px. The stopper is green #0cc281 with a white digit, the racer 3 purple #7b61ff. Strips at 130 px pitch, centred, y ~ 300 (y ~ 220 with equations below).

## Scenes
- **intro**: strip `4 4 2 6` on screen at frame 0. L0 a die tumbles in. L1 two mini strips, `6` and `3 1 5 2 4 6`, "same chance!" between them.
- **question**: L0 mark "until a 6 comes up". L1 mark "different numbers" and "counting the final 6". L2 choices A, B, C as read. L3 D, E.
- **asked**: L0 no change. L1 strip `2 5 2 6`, second 2 dims, rings on 2, 5, 6, "different: 3". L2 "expected = average over all the ways the rolls can go". L3 number line 1 to 6, 6 tile "always counts".
- **try1**: pause card with the question and choices.
- **sol1-split**: L0 tiles 1-5 grey, 6 tile apart with "+1 always". L1 "before the 6?" bubbles on 1, then 2, then 3-5. L2 "yes -> +1" tags; `average = 1 + P(1) + P(2) + P(3) + P(4) + P(5)`, legend "P(k) = chance k shows up before the first 6".
- **sol1-race**: L0 strip `4 1 4 3 5 6`, 3 purple. L1 cross out 4, 1, 4, 5. L2 3 came first: "yes"; second strip `5 6`, 5 crossed, 6 first: "no". L3 3 tile vs 6 tile, "1/6 per roll" each, `\dfrac12`. L4 "1/2" on 1, 2, 4, 5 too.
- **sol1-add**: L0 `1 + 5 \times \dfrac12`. L1 `= 1 + \dfrac52 = \dfrac72`. L2 C turns green (`Answer`, strong beat).
- **sol2-list**: L0 strip `4 4 2 6 2 1 4 5 1 3 ...`, fading right. L1 first appearances drop into the row `4 2 6 1 5 3` (checked), repeats dim. L2 slots "spot 1" to "spot 6", "every order equally likely". L3 stop line after the first 6 (4th roll), the rest grey. L4 bracket spots 1-3 `4 2 6`, "3 different numbers".
- **sol2-avg**: L0 the 6 tile steps (no tween) through spots 1 to 6, "1/6" on each. L1 spots 1 and 6 glow (flash the intro strips). L2 `\dfrac{1+2+3+4+5+6}{6}`. L3 `= \dfrac{21}{6} = \dfrac72`, "same answer!". L4 chip "random order hiding inside? find the spot".
- **traps** (red cards, one per choice):
  - L0 A: `5 \times \dfrac12 = \dfrac52`, the 6 tile a dashed outline.
  - L1 B: `6 \times \dfrac12 = 3`, tiles 1-6 all tagged 1/2. L2 the tag on the 6 is struck and becomes 1.
  - L3 E: tiles 1-6 all ticked, "count = 6". L4 the 6 tile in spot 6 of the row, `\dfrac16`.
  - L5 D: `4 - 1 = 3`. L6 `3 \div 5 = \dfrac35`, `\dfrac35 > \dfrac12` beside the 3-vs-6 race.
- **variant**: card "Roll a fair die until an even number appears. Expected number of different numbers, counting the last roll?" Tiles 2, 4, 6 green (stoppers), 1, 3, 5 white. **try2**: pause, card visible.
- **variant-answer**: L0 "+1 (the last roll)" over 2, 4, 6; "?" on 1, 3, 5. L1 purple 3 vs green 2, 4, 6, "1 face vs 3 faces". L2 `\dfrac14` on the 3 (1 of the 4 faces that matter), then on 1 and 5. L3 `1 + 3 \times \dfrac14 = 1 + \dfrac34 = \dfrac74`, chime.
- **recap** (hold 2.5): L0 card "Average count = add up the chances of each yes-or-no question". L1 race 3 vs 6. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 5/2: leaves out the 6 · B 3: gives the sure 6 a chance of 1/2 (`6 x 1/2`) · D 4: would need 3/5 for each of 1-5 · E 6: needs every number to show up, chance 1/6.
The bank says of D only "no single step gives this choice", so its card shows why 4 is too big, not a slip.

## Thumb
Chip "AMC 10 Practice", hook **"Who Shows Up?"** ("Up?" red; no word shared with the title). Figure: tiles `1 2 3 4 5` with "?" above each, then the green 6 with a stop bar after it. No fractions, no choices, no 1/2.

## As built
- Composition.tsx = the parent's scenes, reworded for this question; reveals keyed to `words.json` (`wf`, throws if a phrase is missing).
- intro: "or" (not "=") between the two strips. asked L0 keeps the question card and choices on screen.
- try1: full question card, choices left, countdown right.
- sol1-add: one row `1 + 5 x 1/2 = 1 + 5/2 = 7/2`; sol2-avg: one row `(1+...+6)/6 = 21/6 = 7/2`, all six tiles green during the average.
- sol2-list: each first appearance lights up on its spoken number.
- traps B: tiles 1-6 tagged 1/2, the tag on the 6 struck and a green 1 under it; E: ticks + `count = 6`, then spots 1-6 with `1/6`; D: `4 - 1 = 3`, `3 / 5`, `3/5 > 1/2` with the coin.
- variant: tiles 1-6 (2, 4, 6 green); variant-answer: row 1-6, 3 vs 2 4 6 with "1 of the 4 faces that matter", `1/4` on 1, 3, 5, `1 + 3 x 1/4 = 7/4`.
