# Builder brief: 2026-12-24-subtract-a-divisor-game

Question `amc_practice_amc10_mock_test_template:c1-979` (AMC 10, level 4). Replace m by m − d (d a divisor of m, d < m); a player facing 1 loses.
For how many n from 2 to 30 can the first player always win? Choices A 10, B 14, C 15, D 16, E 29. Answer **C, 15** (the even n).
`verify.py` asserts everything below. Hook pattern: guess first (as assigned). Sign-off: "You have got this!".
No bank figure. The figure is a **board** (rounded card with one big number) plus **number tiles** coloured by who wins.

Line numbers below are 0-based inside each scene.

## Global rules
- Colours have ONE meaning: green #21c45d = the player to move can win; red #ef4343 = the player to move loses. Uncoloured tile = white, grey border.
  Players are NOT red/green: You / first player = purple #7b61ff, opponent / second player = amber #f59e0b. Keep a small legend visible wherever tiles are coloured.
  Add "W" / "L" in the corner of coloured tiles so colour isn't the only cue.
- Never show a coloured tile before sol1-table line 0 (legend) and never colour a tile before its own line.
- Never show 15 as a result, "even" as the winning rule, or C highlighted before sol1-count lines 2–3. The five choices in neutral style before that.
- Never show "14 odds / second player" before sol2-count line 2 (the intro must not reveal who wins more).
- Never show 49 before variant-sol line 3 (nor a counter running through it).
- Everything above y ≈ 860. Math ≥ 48 px.

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: board with "6" in the centre (960, 420), purple avatar pill "1st player" left (420, 420),
amber pill "2nd player" right (1500, 420). A "?" between each pill and the board; text under it "Who wins from MORE starts?". No tiles.

**question**. Full question card up on line 0 (whole text visible at once, then highlighted as read):
"A number n is on the board. Players take turns replacing m with m − d, where d is a divisor of m and d < m. A player facing 1 can't move and loses.
For how many n from 2 to 30 can the first player always win?" L1: highlight "divisor, d < m". L2: highlight "1 … loses". L3: highlight "2 to 30" and "first player always win". L4: choice row A–E, neutral.

**asked**. L0: name line, board "6" slides in. L1: three arrows fan out from 6 at (960, 260): "−1" → 5 at (560, 600), "−2" → 4 at (960, 600), "−3" → 3 at (1360, 600);
note "divisors of 6 below 6: 1, 2, 3" ("6 itself is not allowed": 6 greyed and struck). All tiles uncoloured.
L2: pill "can always win = has a plan that beats EVERY reply".

**try1** pause: question card (short form) + choices + `<Countdown seconds={5}>`.

**sol1-table** (chapter "Solution 1: Test small numbers"). Row of nine tiles 1–9, 140 px wide, centres x = 320 + 160·(k−1), y = 300. Workspace for the current number's moves below (y 480–760).
L0: legend: red L "player to move loses", green W "player to move can win". L1: tile 1 red, note "no move". L2: arrow 2 → 1 (label −1), tile 2 green.
L3: arrow 3 → 2 (−1, "only move"), tile 3 red.

**sol1-rule**. Same row stays. L0: rule card "GREEN: SOME move lands on red". L1: second card "RED: EVERY move lands on green". L2: 4 → 3 (−1, bold, chosen) and 4 → 2 (−2, faint); tile 4 green.
L3: 5 → 4; tile 5 red. L4: 6 → 5 bold, 6 → 4 and 6 → 3 faint, tile 6 green on "six is green"; then 7 → 6, tile 7 red on "seven is red".

**sol1-count** (hold 1). L0: 8 → 7 bold (8 → 6, 8 → 4 faint), tile 8 green; tile 9 pulses. L1: 9 → 8 (−1) and 9 → 6 (−3), both landing tiles green ringed; tile 9 red.
L2: row grows into a 3 × 10 grid of 1–30 (10 per row; tile 110 px, pitch 130, first centre (375, 260), row pitch 130); colours fill in order 10, 11, … 30. Tile 1 keeps a dashed border ("not a start").
In this grid the greens are whole columns 2, 4, 6, 8, 10: correct, 5 columns × 3 rows. L3: `30 \div 2 = 15`, then choice C turns green with badge "C · 15"; chime at END of line.

**sol2-parity** (chapter "Solution 2: Use odd and even"). L0: title "odd or even?". L1: card "ODD number" with example 9: divisors 1, 3, 9 (all tagged odd; 9 greyed as not allowed); "even divisor ✗ → the number would be even".
L2: `\text{odd} - \text{odd} = \text{even}` with `9 - 1 = 8`, `9 - 3 = 6`; big arrow ODD ⇒ EVEN labelled "every move". L3: card "EVEN number" with "1 divides every number", example `8 - 1 = 7`.
L4: big arrow EVEN ⇒ ODD labelled "subtract 1: your choice". The loop diagram: EVEN box left (560, 420), ODD box right (1360, 420), top arrow EVEN→ODD, bottom arrow ODD→EVEN.

**sol2-plan** (hold 0.8). Demo path as a descending chain of tiles, two rows if needed: 12 → 11 → 10 → 9 → 6 → 5 → 4 → 3 → 2 → 1. Each arrow has its mover's colour and its subtraction:
You (purple) 12→11, 10→9, 6→5, 4→3, 2→1, each −1; opponent (amber) 11→10 (−1), 9→6 (−3), 5→4 (−1), 3→2 (−1).
L0: plan card "Even? Subtract 1." L1: tiles 12, 11, 10, 9 appear on their words. L2: 6 (label −3), 5, 4, 3. L3: 2, 1; opponent pill lands on 1 with "stuck!"; "You win".
L4: under the chain two rows: "you face: 12, 10, 6, 4, 2 (even)" and "opponent faces: 11, 9, 5, 3, 1 (odd)"; 1 circled.

**sol2-count** (hold 1). L0: ODD start → (first player's move) EVEN → "second player uses the plan". L1: green strip 2, 4, …, 30 with "15" (first player). L2: red strip 3, 5, …, 29 with "14" (second player); then "15 vs 14". L3: two pills: "Table: discover the pattern" / "Odd & even: prove it, or go big".

**traps** (chapter "Common traps"). One card per choice, red border, letter + value; C stays green in the row.
- L0 **E 29**: `30 - 1 = 29` starts, "2, 3, …, 30"; counter-example `3 \to 2 \to 1`, first player stuck on 1.
- L1 **B 14**: `2, 4, …, 28` = 14, then `30` drops in: `14 + 1 = 15`.
- L2 **D 16**: `0, 2, 4, …, 30` = 16 with the 0 struck out in red; "n starts at 2".
- L3 **A 10**: `2, 3, 5, 7, 11, 13, 17, 19, 23, 29` (10 primes); circle 3: "prime, but loses".
- L4–5 smart move: board 4, two branches: `4 - 2 = 2` ✗ then (L5) opponent `2 \to 1`, "you're stuck"; `4 - 1 = 3` ✓ "hand back odd".

**variant** (chapter "Your turn: a variant"). Card "Same game. n from 2 to **99**. For how many n can the **SECOND** player always win?" Highlight 99 on L0, SECOND on L1. No answer.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: "second player wins ⇔ n is odd". L1: strip `1, 3, 5, …, 99` and `100 \div 2 = 50`. L2: strike the 1, note "n starts at 2". L3: `50 - 1 = 49` + green badge "49" (chime at END).

**recap** (chapter "Recap", hold 1.5). L0: tiles 1–9 coloured, "Test small numbers. Color who wins." L1: loop diagram EVEN ⇄ ODD with "Hand back an odd number".
L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Go first?"** ("first" in red). Figure: big board card "6" with three thick arrows to 5, 4, 3 labelled −1, −2, −3; all tiles white/uncoloured. Never "even", never 15, no choices.
Title "The Divisor Game: Stuck on 1, You Lose | AMC 10 Game Problem".
Pairs considered: (1) chosen above + "Go first?": the title gives the rule and the search words, the thumb asks the decision;
(2) "Who Wins the Subtract-a-Divisor Game?" + "Go first?" (runner-up: generic question, no stakes); (3) "Subtract a Divisor, Don't Get Stuck on 1" + "Your move?" (no room for search words);
(4) "29 Starts, Two Players, One Plan" + "Who wins?" (29 is a wrong choice, may mislead); (5) "The Number Game You Can Always Win" + "Odd or even?" (false for odd starts, gives the method away).
