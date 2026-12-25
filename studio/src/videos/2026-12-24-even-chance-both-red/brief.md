# Build brief: 2026-12-24-even-chance-both-red
AMC 8-style (Level 4), `amc_practice_amc8_mock_test_template:c2-361`. Answer **15** (choice D, index 3). Variant answer **6**.
Nearest (NEAR): `2026-12-21-blue-before-second-red`: reuse its bag and marbles only. Script is new. The bank has no choice notes, so the "traps" scene shows why each number fails.
Prompt (verbatim): "A bag has some red marbles and 6 blue marbles. Two marbles are drawn at random without replacement. The probability that both are red is 1/2. How many red marbles are in the bag?"
Choices: A 9, B 10, C 12, D 15, E 18. Lines are 1-based within the scene.

## Global rules
- Red marbles `#ef4343`, blue marbles `#3b82f6`; wrong-choice cards use a grey card with a red ✗ so they don't mix with marble red. Correct `#21c45d`.
- Before sol1-solve L8 the red marbles are a covered heap with "r = ?"; never draw a countable number of reds.
- 15 (outside the choices row) and ✓ on D: not before sol1-solve L8. At L7 show the pair as `2 × ?`.
- Variant: 4 blue + covered reds; 6 as the answer not before variant-answer L7. At L6 show the pair as `1 × ?`.
- All equations in KaTeX, fractions stacked, no decimals.

## Scenes
- **intro**: bag with 6 blue marbles beside it and a covered red heap; two red marbles pop out, "even chance?".
- **question**: bag left, prompt card right. L3 two marbles come out, the first one stays outside. L4 "P(both red) = 1/2", "r = ?". L5 chips A–E.
- **asked**: L1 known "1/2 ✓", unknown "red: ?". L2 counter "all marbles: −1".
- **try1**: pause card, question visible, Countdown 5.
- **sol1-write**: L1 `red = r`, `total = r + 6`. L2 `r/(r+6)`. L3 one red leaves the bag, `(r−1)/(r+5)`. L4 the product `= 1/2`.
- **sol1-solve**: one equation row per line. L1 `2r(r−1) = (r+6)(r+5)`. L2 `2r² − 2r = r² + 11r + 30`. L3 `r² − 13r = 30`. L4 `r(r − 13) = 30`.
  L5 two boxes, "× = 30", "13 apart". L6 pairs `1, 30` (29 apart) ✗, `3, 10` (7 apart) ✗, `5, 6` (1 apart) ✗. L7 `2 × ?` glows. L8 **15**, ✓ on D, chime.
- **sol2**: L1 choice row, 12 glows. L2 `12/18 = 2/3`, `11/17 < 2/3`. L3 `2/3 × 2/3 = 4/9 < 1/2`, arrow "more red". L4 `15/21 = 5/7`, `14/20 = 7/10`. L5 the 7s cancel, `5/10 = 1/2` ✓.
  L6 a rising row of dots for the five choices crossing the 1/2 line at 15. L7 tip card.
- **traps**: a chance scale from 0 to 1 with a line at 1/2. L1 bag 6 red + 6 blue, "one draw: 6/12 = 1/2". L2 9 → `9/15 × 8/14 = 12/35`. L3 10 → `10/16 × 9/15 = 3/8`. L4 12 → `12/18 × 11/17 = 22/51`. L5 18 → `18/24 × 17/23 = 51/92`, above the line. Marks at true heights.
- **variant / try2**: bag with 4 blue, covered reds, "P(both red) = 1/3". Countdown 5.
- **variant-answer**: L1 `r/(r+4) × (r−1)/(r+3)`. L2 `3r(r−1) = (r+4)(r+3)`. L3 `2r² − 10r = 12`. L4 `r² − 5r = 6`, `r(r − 5) = 6`. L5 `2, 3` (1 apart) ✗. L6 `1 × ?`. L7 **6 red**, chime; the cover lifts: 6 red, 4 blue.
- **recap**: L1 "letter → chance → solve". L2 "red −1, total −1". L3 SignOff "Stay curious!".

## Why each wrong choice fails
A 9: 12/35, too low. B 10: 3/8, too low. C 12: 22/51, just too low. E 18: 51/92, too high.

## Thumb
Chip "AMC 8 Practice", hook **"What's Under There?"** ("There?" in red). 6 blue marbles, a covered red heap with a big "?", tag "both red: 1/2". No equation, no 15, no countable reds.
Title: "6 Blue, Some Red, 1 Clue: How Many Red? | AMC 8 Probability".
