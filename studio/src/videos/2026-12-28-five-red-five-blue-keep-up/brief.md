# Build brief: 2026-12-28-five-red-five-blue-keep-up

Question `amc_practice_amc10_counting_template:c1-794` (level 4). Answer **C = 1/6** (index 2; 42 good of 252). Variant (4 red, 3 blue) answer **2/5** (14 of 35).
Parent: `2026-11-15-marbles-red-ahead` (3 red, 3 blue; copy its `Composition.tsx`: marbles, bag, slots, scoreboard, numbered grid).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A bag has \(5\) red and \(5\) blue marbles. All ten are drawn one at a time at random without replacement. What is the probability that at every point during the drawing, at least as many red marbles as blue marbles have been drawn?"
Choices: A `\dfrac{1}{32}`, B `\dfrac{1}{18}`, C `\dfrac{1}{6}`, D `\dfrac{1}{5}`, E `\dfrac{1}{2}`.

## What differs from the parent
- 10 marbles and 10 slots (parent 6): `BAG_POS` needs 10 spots, slot rows need a smaller gap. Contest, level, choices and the letters of the choices all change.
- The parent's list / tree solution (`sol1-tree`) is GONE: 42 orders are too many. The grid is solution 1, split into `sol1` (all orders), `sol1-walk`, `sol1-fill`.
- Solution 2 (the swap) is new. The no-wall grid (corner 20) is not used. Traps 1/5, 1/18, 1/32 are new.
- Parent leftovers to grep for: 20, 15, 3/5, 9/15, 1/4, 1/20, 1/3, `RBRRBB`, "six draws", "AMC 8", "Red never behind?".

## Not on screen too early
- 252 not before sol1 L3 (L1 shows the product, L2 the `5·4·3·2·1 = 120` below it). No grid number before sol1-fill; each appears when spoken.
- 42 not before sol1-fill L8. 1/6 and the tick on C not before the end of L10 (L10 starts with `42/252 = ?`).
- sol2: 210 not before L7 (L6 shows the product over 24 and `= ?`). The 6-red-4-blue count not before L3.
- variant: 35 not before variant-sol L0, 14 not before L1, 21 not before L2, 2/5 not before the end of L3. The variant card and pause show no grid.

## Grid coordinates (sol1-walk, sol1-fill; y up)
6 x 6 dots, x = reds 0-5, y = blues 0-5: `GX = 170 + 112x` (170..730), `GY = 770 - 112y` (770..210), dot radius 40, text panel from x = 860.
Start (0,0) bottom-left, finish (5,5) top-right. Dashed diagonal from (0,0) to (5,5). The 15 dots with y > x are off-limits (grey, 0).
Numbers from x = y to x = 5: y0 `1 1 1 1 1 1`, y1 `1 2 3 4 5`, y2 `2 5 9 14`, y3 `5 14 28`, y4 `14 42`, y5 `42`.
Sample walk (good, touches the line): `R B R R B R B R B B` = (0,0) (1,0) (1,1) (2,1) (3,1) (3,2) (4,2) (4,3) (5,3) (5,4) (5,5).

## Scenes
- **intro**: frame 0: bag with 5 R + 5 B, a row of 10 empty slots, scoreboard `R 0 · B 0`. L1 the first three slots fill R, B, R with the score ticking; no verdict.
- **question**: prompt card and choices up by frame 240; bag at the side. L3 choices pulse as read, all neutral. L4 nothing new.
- **asked**: L0 scoreboard "reds so far : blues so far". L1 R, B -> 1 : 1 "tie OK"; a separate row B -> 0 : 1 with a cross "blue ahead". L2 `P(blue never leads) = ?`.
- **try1**: pause card with question, choices and bag.
- **sol1**: L0 one row of 10 colours (the sample walk's order). L1 five slots tagged red, `10·9·8·7·6` built factor by factor. L2 `\dfrac{10·9·8·7·6}{5·4·3·2·1}`, note `= 120` under the bottom. L3 `= 252`, "all equally likely".
- **sol1-walk**: L0 the row of 10 colours moves above the empty grid. L1 legend R = right, B = up. L2 start and finish dots, then the sample walk draws. L3 "ups ≤ rights at every step". L4 the diagonal draws, the walk touches it at (1,1), the 15 dots above fade.
- **sol1-fill**: walk gone. L0 empty grid. L1 bottom row of ones, left to right. L2 the two arrows (from the left, from below) on dot (3,2) with no numbers there; zeros on the grey dots. L3 dot (1,1): `0 + 1 = 1`.
  L4 (2,1)..(5,1) = 2, 3, 4, 5. L5 (2,2) = 2, (3,2) = 5. L6 (4,2) = 9, (5,2) = 14. L7 (3,3) = 5, (4,3) = 14, (5,3) = 28. L8 (4,4) = 14, (5,4) = 42. L9 (5,5) = `0 + 42 = 42`, "42 good orders".
  L10 `\dfrac{42}{252} = \dfrac{1}{6}` (small `42 × 6 = 252`), choice C.
- **sol2**: two marble rows, one under the other, 10 marbles each. L0 title "count the bad orders". L1 top row `R B B R R B R B R B`, scores under draws 1-3 (1:0, 1:1, 1:2), a bracket after draw 3, tag "1 red, 2 blue".
  L2 bottom row: the first three flip to `B R R`, the other seven drop down unchanged. L3 count tags top "5 red, 5 blue", bottom "6 red, 4 blue". L4 arrow from bottom to top, "6 > 4, so red leads at some moment"; the bottom row's first red lead is also draw 3 (scores 0:1, 1:1, 2:1); flip back.
  L5 `bad orders ↔ rows with 6 red, 4 blue`. L6 `\dfrac{10·9·8·7}{4·3·2·1} = ?` with 24 noted. L7 `= 210`, `252 - 210 = 42`, then `\dfrac{42}{252} = \dfrac{1}{6}` on "Same answer". L8 badges "grid: small bags" / "swap: big bags".
- **traps**: four cards, the wrong idea struck, never a true equation.
  L0-L1 card E `1/2`: "only draw 1 checked"; row R B B with 1 : 2 crossed at draw 3. L2-L3 card D `1/5`: `\dfrac{42}{210}` tagged "good ÷ bad"; fix "good ÷ ALL 252".
  L4-L5 card B `1/18`: "ties thrown out", `\dfrac{14}{252}`; why 14: R first, B last, the middle eight walk to dot (4,4) = 14 (small grid corner); tag "ties OK".
  L6-L7 card A `1/32`: five pair boxes each starting R, `\dfrac12·\dfrac12·\dfrac12·\dfrac12·\dfrac12`; then boxes `R R | B R`, scores 1:0, 2:0, 2:1, 3:1, tick, "pair 2 starts blue".
- **variant**: bag 4 R + 3 B, 7 slots, "Blue never ahead of red?". **try2**: same card with the countdown.
- **variant-sol**: L0 `\dfrac{7·6·5}{3·2·1} = 35`. L1 the numbered grid from sol1-fill, only x 0-4, y 0-3 lit; ring on (4,3) = 14 ("same start, same line, same rule"). L2 `\dfrac{7·6}{2·1} = 21`, tag "5 red, 2 blue", then `35 - 21 = 14`. L3 `\dfrac{14}{35} = \dfrac{2}{5}`.
- **recap**: L0 colours row -> walk. L1 small grid with the line, "good walks ÷ all walks". L2 `<SignOff text="Try it without me!" />`.

## Traps in one line each
A 1/32: (1/2)^5, a red start for each of five pairs · B 1/18: 14/252, no ties until the last draw · D 1/5: 42/210, good over bad · E 1/2: only the first draw.

## Thumb
Chip "AMC 10 Practice", hook **"Who Falls Behind?"** ("Behind?" red). Figure: the bag of 5 R + 5 B and the ten slots filled R, B, R, then "?". No grid, no choices.
Title pick: names the marbles and asks the question; beat "10 Marbles: Does Blue Ever Lead?", which hides the 5-and-5 setup.

## As built (differences from the plan above)
- sol1-walk: the row of 10 colours sits in the right text panel (y 235), not above the grid (no room above y 170); no start/finish labels, only the rings.
- `asked`, `try1`, `try2`, `variant` show the question card, choices and a small bag (the bag in `asked` is tiny, bottom left); `sol1-fill` L10 shows the choice row with C ticked.
- sol1-fill L10 reworded in variant-sol L1: "Now walk four right and three up. That dot is on our grid, with the number fourteen!" (the old wording was heard as "one four").
- traps card B shows `1/18`, "ties thrown out", then R + "middle 8 -> 14 ways" + B and `14/252`, "ties OK"; card A shows five pair boxes then the R R | B R demo.
- After review: sol2 opens with "252 orders = good + bad"; sol2 L5 flips the bottom row again (6 red, 4 blue) for the matching; the variant card asks the full question.
