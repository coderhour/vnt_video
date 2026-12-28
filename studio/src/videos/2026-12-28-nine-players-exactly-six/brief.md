# Build brief: 2026-12-28-nine-players-exactly-six

Question `amc_practice_amc10_counting_template:c1-704` (level 4). Answer **C = 5** (index 2). Variant (7 players, exactly 5 wins) answer **3**.
Parent: `2026-12-01-chess-trophy-club` (10 players, 6 or more wins, answer 7). Reuse its `Composition.tsx` helpers: `RP` ring, `Tokens`, `Arrows`,
`Slots`, `LTag`, `EqSplit`, `QCard`, `ChoiceRow`, `Chime`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each lead-in line
(sol1-build L5, variant-answer L6). The bank has no figure.

Prompt (verbatim): "In a chess tournament, each of \(9\) players plays each other player once, and no game is a draw. What is the largest possible number of players who win exactly \(6\) games?"
Choices: A \(3\), B \(4\), C \(5\), D \(6\), E \(7\).

## What differs from the parent
- 9 players, not 10; EXACTLY 6 wins, not "6 or more" (so exactly 2 losses, never "at most"); "draw", not "tie". Badge AMC 10, not AMC 8.
- No Zainab, no trophies, no "trophy group": top players are green tokens, no trophy badge.
- Solution 1 is new (total wins, then the games left over). Solution 2 is the parent's inside-losses count with new numbers. The parent's "weakest player" is not used.
- Choices, all trap stories and the variant are new. Parent numbers that must not survive: 45, 28, 24, 3½, 48, 54, a ring of 7, "beats the next three".

## Figure coordinates (tokens 64 px, grey `#9aa3ad`, top players `#0cc281`; no letters or numbers on tokens)
- Ring of 9: center (560, 470), r 270, first token at the top, 40° steps clockwise. In `question` it shrinks to center (330, 420), r 162.
- Group test (sol1-test, sol2): same ring of 9; the first k tokens clockwise from the top turn green.
- Schedule: circle of 5 = center (480, 470), r 240, first at the top, 72° steps: (480,230) (708,396) (621,664) (339,664) (252,396).
  Outsiders, a square: (1250,340) (1470,340) (1470,560) (1250,560). Equation slot: x 1050-1860, y 640-820.
- Variant circle of 3 = center (480, 470), r 200: (480,270) (653,570) (307,570). Same four outsiders.
- Arrow = winner to loser, `#7b61ff`, arrowhead at the loser. Schematic seating only, nothing is a measurement.
- Outsiders' six games: 4 sides + 2 diagonals, each token beats the ones after it in the list above (3, 2, 1, 0 wins). No win tags on them.

## Not on screen too early
- Before the first pause: no 72, 36, 42, no group coloured green (one highlighted player is fine).
- `6 x 6 = 36` not before sol1-test L1. 5 as a tested size only from sol1-test L5, in neutral colour. Green 5 and the tick on C not before sol1-build L6.
- 3 as the variant's tested size from variant-answer L4, neutral; as the answer only at L7. The variant and try2 cards show no choices.

## Scenes
- **intro**: L0 the ring of 9 from frame 0, a "6 wins" tag and a big "?" at (1350, 420).
- **question**: L0 card and choice row slide in. L1 "AMC 10-style" badge. L2 marks "each other player once", "no game is a draw". L3 marks "largest possible number" and "exactly 6 games". L4 chips A-E light in order.
- **asked**: L0 one token with 8 faint lines; `8 games each`, `6 wins, 2 losses`. L1 several tokens blink one after another, then back to grey (never a fixed set, so no count is suggested).
- **sol1-games**: L0 the ring. L1 one token's 8 lines, `9 x 8 = 72`. L2 one game flashes from both ends, `72 / 2 = 36 games`. L3 a bar of 36 win cells (4 rows of 9), `36 wins`.
- **sol1-test**: win bar stays. L0 `7 x 6 = 42`, then `42 > 36` red. L1 6 tokens green, `6 x 6 = 36`, the whole bar fills. L2 the 3 grey tokens: "0 wins?". L3 the 3 lines among them, "3 games".
  L4 3 cells move to the grey players; `36 - 3 = 33`, then `33 < 36` red, cross on the group. L5 reset, 5 tokens green, `5 x 6 = 30`, `36 - 30 = 6`. L6 the 6 lines among the 4 grey tokens, `4 x 3 / 2 = 6`, last 6 cells fill.
- **sol1-build**: L0 tokens move to circle + square. L1 the top token's 2 arrows, then step token to token leaving faint ghosts. L2 one pair 1 step apart, one pair 2 steps apart. L3 one token's 4 arrows to the square, the rest fast and faint; `2 + 4 = 6 wins` on each circle token.
  L4 the 6 arrows inside the square, "3 games each". L5 circle glows, no 5 shown. L6 big green 5, tick on C.
- **sol2**: ring of 9, 2 empty loss slots per green token. L0 "exactly 2 losses each". L1 6 green, 15 inside lines, `6 x 5 / 2 = 15 games`. L2 one line flashes, a loss tag drops on one end. L3 `6 x 2 = 12 spots`, 12 slots fill, leftover tags bounce (do not write "3 left"), `15 > 12` red.
  L4 7 green, `21 games`, `14 spots`, `21 > 14`. L5 5 green, `10 games`, `5 x 2 = 10 spots`, all slots fill. L6 circle + square, arrows circle to square only. L7 chip "Pick this when losses are few".
- **traps**: choice row on top, chip shakes. L0 card A. L1 3 green tokens each with 6 arrows outwards (`3 top players, 6 outsiders`), then arrows light among the 3. L2 card B, "fewer than half of 9". L3 `36 / 9 = 4` average, 5 circle tokens at 6, above the line. L4 card D, `36 / 6 = 6`. L5 the 3 grey tokens and their 3 games, "3 wins". L6 card E, `9 - 2 = 7` red. L7 `7 x 6 = 42`, then `42 > 36`.
- **variant**: 7 grey tokens (center (560, 470), r 240). Card: "7 players, each plays each other player once, no draws. Largest possible number who win exactly 5 games?"
- **variant-answer**: L0 `7 x 6 / 2 = 21 games`, `21 wins`. L1 `5 x 5 = 25`, `25 > 21` red. L2 4 green, `4 x 5 = 20`, `21 - 20 = 1`. L3 the 3 games among the others, "3 wins", cross. L4 3 green, `3 x 5 = 15`, `21 - 15 = 6`, the other four's "6 games".
  L5 circle of 3 (rock, paper, scissors arrows) + arrows to the square. L6 `1 + 4 = 5 wins`. L7 big green 3.
- **recap**: L0 "Add up the wins the group needs". L1 "Then check the games left over". L2 "Then build a schedule". L3 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 3: wins only from outsiders, `9 - 3 = 6` to beat · B 4: "fewer than half can beat the average" · D 6: `36 / 6`, ignores the other three's 3 games · E 7: `9 - 2` · the bank gives no trap stories, so all are worded "what you'd get if".

## Thumb
Chip "AMC 10 Practice", hook **"Crowded at the Top?"** ("Top?" red). Figure: the grey ring of 9, exactly 2 tokens green, and a big "?". No arrows, no 36, no 5 green tokens.

## As built (deviations)
- Circle of 5 = center (540,450) r 220, first at -78 degrees; circle of 3 = center (540,450) r 200, first at -65 degrees; outsiders at (1150,180) (1350,310) (1350,460) (1150,590), so no arrow runs through another player.
- asked shows the card and the choices; traps D and E show the ring with 6 / 7 green.
- Group tokens before the answer are amber (neutral), green only at sol1-build L6 / variant-answer L7; test groups of 6 and 7 green.
- Win cells (4 x 9) at x 1050, y 250; equation rows at y 470 / 555 / 640 (sol1-test). Traps A-B share one card; C-less: B uses 4 green tokens, then a bar chart (five bars at 6 against a dashed average 4).
- Thumb: "Crowded at the Top?", 9-ring, 2 green, big "?".
