# Build brief: 2026-12-24-gym-empty-days

App-only AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-383` (Level 4). NEAR: new script and new scenes; nearest video by topic `2026-12-01-piano-solo-days` (style only, none of its numbers).
Answer **26** (choice B, index 1). Variant answer **48**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 6 / asked 2 / try1 1 / sol1-start 3 / sol1-rest 7 / sol2 8 / traps 5 / variant 2 / try2 1 / variant-answer 5 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "Four friends go to the gym. Amy goes every \(2\) days, Bo every \(3\) days, Cy every \(4\) days, and Dee every \(5\) days. All four went on day \(0\). On how many of days \(1\) through \(100\) does none of them go?"
Choices: A 20, B 26, C 27, D 34, E 40.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Numbers at least 48 px, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (with the chime), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Hundred chart, days 1-100, 10 per row (solutions). Before the pause show only a strip of days 0-10 with friend dots: Amy green #0cc281, Bo purple #7b61ff, Cy blue, Dee amber #f5a524. No day marked "empty" before the pause.

## Not on screen before
Full 100 chart before sol1-start L1; 33 before sol1-rest L1; 26 before sol1-rest L7 (sol2 may use it from L7); the block of 30 before sol2 L1; variant 42 before variant-answer L4, 48 before L5.

## Scenes
- intro: four friend chips with a gym door and a "?" day tile. No numbers beyond the friends.
- question: L2 chips "Amy: every 2", "Bo: every 3"; L3 "Cy: every 4", "Dee: every 5"; L4 day 0 with all four dots; L5 highlight "days 1 through 100", "none"; L6 choices pulse.
- asked: L1 "Amy: multiples of 2", "Bo: multiples of 3"; L2 rule card "not a multiple of 2, 3, 4 or 5".
- sol1-start: L1 100 chart; L2 even columns fade green, counter 100 - 50 = 50; L3 multiples of 4 flash inside the faded cells, "Cy: 0 new".
- sol1-rest: L1 row 100 / 3 = 33 remainder 1; L2 only the multiples of 6 stay ringed (already gone), row 6 x 16 = 96, "16 already gone"; L3 rows 33 - 16 = 17, 50 - 17 = 33; the 17 cells fade; L4 the ten odd multiples of 5 outlined; L5 15, 45, 75 turn from amber to purple rings (Bo's too), 10 - 3 = 7; L6 "33 - 7 = [ ]"; L7 fills 26 and ticks choice B; surviving cells glow.
- sol2: L1-L2 day strip 0-10 with the friends' dots, Cy's chip and dots grey out, 2, 3, 5 -> 30; L2 three bands of 30 days + the last 10 (bar to scale); L3 day tiles 1, 7, 11, 13, 17, 19, 23, 29 light as said; L4 "8 per block"; L5 3 x 8 = 24, day 90; L6 91 and 97 light (copies of 1 and 7); L7 24 + 2 = 26; L8 "When to use it" pill.
- traps: choice row on top, the current choice boxed red and struck, the picture under it switches with it; L1 A: Dee's 20 days; L2-L3 C: 100 x 1/2 x 2/3 x 4/5 = 26 2/3, rounded to 27, choice struck, "100 days = 3 blocks of 30, and 10 more days"; L4 D: "after Amy and Bo: 33", 34 on its word, then > 33; L5 E: 50 - 10 = 40, Bo's chip flashes "forgotten".
- variant: Kim every 3, Leo every 5, Max every 6, days 1-90, day strip 0-10 with their dots, a watering can. variant-answer: L1 Max greys out; L2 90 / 3 = 30, 90 / 5 = 18; L3 every 15 days: 6 shared; L4 30 + 18 - 6 = 42, "90 - 42 = [ ]"; L5 48.
- recap: L1 the 100 chart with cells crossed out; L2 "hidden schedule: leave it out", "shared day: cross out once"; L3 SignOff "Keep counting!".

## Traps (one line each)
A 20: Dee's days (bank note). C 27: fractions of 100, rounded. D 34: more than the 33 days left after Amy and Bo. E 40: Bo forgotten.

## Thumb
Hook "Nobody Came?". Figure: day strip 0-6 with friend dots and an empty gym door; no empty day marked, no count.

## Built
Reworded so the voice check passes ("Dee" was heard as "D"): sol1-rest L4 says "Last, multiples of five…", traps L1 says "counts one friend's days: every fifth day"; the name Dee is on screen in both.
