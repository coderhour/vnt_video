# 2026-12-24-one-red-two-blue-ratio (NEAR; no parent scenes, marble style as in 2026-12-21-blue-before-second-red)
Question `amc_practice_amc8_mock_test_template:c2-892`. Answer **21** (choice D, index 3). Variant answer **16**.
Prompt: "A bag has red and blue marbles in the ratio \(1:2\). Two marbles are drawn at random without replacement. The probability that both are red is \(\frac{1}{10}\). How many marbles are in the bag?"
Choices: A 9, B 15, C 18, D 21, E 30.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Traps #ef4343, right answer #21c45d. Reveal lines: chime at line end. One equation per row, never a chained false one.
question: prompt card + chips A to E up by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question still visible.

## Figure
A closed cloth bag (x 160-560, y 260-760) with a "?" tag; never show a countable pile in it before the answer. Marbles red #e2574c, blue #3b82f6, never lettered R / B.
Ratio strip above the bag: 1 red + 2 blue marbles. Right panel x >= 700.
**Not before the pause:** 1/3, 3/10, any bag size other than the choices. Not before sol1-second L5: 21 as a result, 7, 20, a tick on D.

## Scenes
- intro: bag + ratio strip at frame 0, "?" pulses. question L2: ratio 1 : 2. L3: two marbles rise from the bag, face down (grey). L4: 1/10 beside two red marbles.
- asked L1: strip repeats three times (red, blue, blue), "1 out of every 3". L2: a drawn marble moves to a tray and stays.
- sol1-first L1: 1/3 on slot 1. L2: strips of different length, red share always 1/3. L3: 1/3 x ? = 1/10. L4: ? = 3 x 1/10 = 3/10 on slot 2.
- sol1-second L1: groups of ten marbles, 3 red each, "left in the bag". L2: "marbles left: 10, 20, 30, ..." L3: "full bag: 11, 21, 31, ..." would give the answer away:
  show only "full bag = multiple of 10 + 1". L4: the five chips slide in, all equal. L5: chip D ticks, 21: main motion beat. L6: 21 / 3 = 7, open the bag: 7 red, 14 blue.
  L7: one red leaves, 6/20 = 3/10.
- sol2 L1: red = x. L2: blue 2x, all 3x. L3: (x - 1)/(3x - 1). L4: = 3/10, then 10(x - 1) = 3(3x - 1). L5: 10x - 10 = 9x - 3. L6: x = 7. L7: 3 x 7 = 21. L8: pill.
- traps: L1 A 9: 3/9 x 2/8 = 1/12. L2 B 15: 5/15 x 4/14 = 2/21. L3 C 18: "6 left" tag, 3 x 6 = 18, bag started with one more red. L4-5 E 30: 1/3 x 1/10 = 1/30, then a bracket
  over both slots "1/10 is already both".
- variant: new bag, strip 1 red + 3 blue, 1/20. No choices.
- variant-answer L1: 1/4. L2: 1/4 x 1/5 = 1/20. L3: reds x, bag 4x, 5(x - 1) = 4x - 1. L4: 5x - 5 = 4x - 1, x = 4, 4 x 4 (no result). L5: = 16; check 4/16 x 3/15 = 1/20.
- recap L1: ratio strip and slot 1. L2: slot 2 and the bag. L3 SignOff "Good luck!".

## Traps
A 9 and B 15: no natural slip, just tested and too small (1/12, 2/21). C 18: used the 6 reds left instead of 7. E 30: 1/3 x 1/10 read as "1 in 30".

## Thumb
Chip "AMC 8 Practice". Hook "Guess the Marbles". Closed bag with "?", two red marbles beside it, 1/10. No 7, no 21.

## As built
Marble-in-bag figure on the left (closed bag, "?" tag, 1R+2B strip; the tag turns into "21" at sol1-second L5, then the bag opens to 7 red + 14 blue). Right panel x >= 700. question: two grey marbles leave the bag and turn red beside 1/10.
asked: three (red, blue, blue) groups + "1 out of every 3", first marble lands in slot 1. sol1-first: strips of 3, 6, 12 marbles (all 1/3). sol1-second: boxes of ten (3 red), "marbles left: 10, 20, 30, ...",
"full bag = multiple of 10 + 1", chips slide in, D ticks. sol2: R/B rows, fraction, algebra rows shift up at line 6 to make room for x - 10 = -3, x = 7. traps: chips A/B/C/E struck; rows A-C fade for the E bracket.
variant-answer: slots shift to algebra at line 3; check 4/16 x 3/15 = 1/20 under "Sixteen marbles!". Thumb: bag "?", two red marbles, 1/10 (hook "Guess the Marbles").

## After review
Blue marbles carry a white stripe. asked: one row 1st slot, "stays out", 2nd slot. sol1-first keeps 1/3 x ? = 1/10 above ? = 3 x 1/10 = 3/10. sol1-second: "marbles left could be: 10, 20, 30, ...", "full bag = 1 + a multiple of 10";
the third box of ten fades at "twenty-one"; all 21 marbles appear in three rows of 7, the red row is ringed. traps: "≠ 1/10" on A and B. The bag tag turns into 21 (sol2) and 16 (variant-answer).
