# Builder brief: 2026-12-25-one-five-eight-last-stone

Question `amc_practice_amc10_mock_test_template:c2-078` (AMC 10, level 4). Answer **31, choice D** (index 3). Variant answer **9**.
Prompt (verbatim): A pile has \(n\) stones. Two players take turns, and on each turn a player removes \(1\), \(5\), or \(8\) stones. The player who takes the last stone wins. For how many values of \(n\) from \(1\) to \(100\) does the second player win when both play perfectly?
Choices (fixed order): A 28, B 29, C 30, D 31, E 32. No bank figure.
Core trick: color piles by who wins; the losing piles repeat every 13 (5 + 8 = 13).
`narration.json` + `verify.py` are the contract. Line numbers are 0-based inside each scene. Hook pattern: real-world setup (as assigned). 59 lines.
Relatives (different games, same red/green idea): `2026-11-07-halving-game` (reuse its `Tile`), `2026-12-24-subtract-a-divisor-game`.

## Global rules
- One meaning per color: **red = player to move loses, green = player to move can win**. Small "L" / "W" in the corner of colored tiles; legend visible wherever tiles are colored.
  Players are never red/green: first player ("they") = amber `#f59e0b`, second player ("you") = purple `#7b61ff`. Uncolored tile = white, grey border.
- Never color a tile before its own line. No colored tile before `table` L1 (L0 shows only the legend).
- 31 (except its neutral chip) not before `count` L5; D never highlighted before that. 32 may show from `count` L3 ("32 reds, with 0"), in neutral ink, not as an answer.
- "13" / "repeats" not before `table-repeat` L2. "5 + 8 = 13" not before `plan` L0. Variant: 9 as a total not before `variant-answer` L6 (tile 9 is fine).
- **One grid for the whole video:** rows of 13 that start at 0, so column = remainder: row 0 = 0–12, row 1 = 13–25, …, row 7 = 91–100 (10 tiles, then empty).
  Reds are always columns 0, 2, 4, 6. Tile 0 has a dashed border ("empty pile, not a start").
- Stage above y ≈ 860. Maths ≥ 48 px; grid numbers may be smaller (≈ 34 px) because the voice only names enlarged ones.

## Scenes
- **intro**: from frame 0 a heap of about 12 grey stones at (960, 560), amber avatar pill "1st" at (380, 480), purple pill "2nd" at (1540, 480). The last stone glows with "last stone wins". No number for the pile, no 1/5/8 yet.
- **question**: L0 full question card up at once; highlight "1, 5, or 8". L1 highlight "play perfectly", "1 to 100", "second player win". L2 five neutral chips.
- **asked**: L0 name line. L1 pill "1st player loses, whatever they take = 2nd player wins".
- **try1**: short question card, chips, `<Countdown seconds={5}>`.
- **table**: row of tiles 0–8, 130 px, centres x = 320 + 160k, y = 300; workspace below (y 450–800) for the current pile drawn as stones, with one arrow per legal move.
  L0 legend. L1 tile 0 red, empty dashed pile. L2 tile 1 green, arrow −1 to 0. L3 arrow 2 → 1 "only move", tile 2 red. L4 two rule cards: "GREEN: SOME move leaves a red", "RED: EVERY move leaves a green"; they stay small through table-repeat.
- **table-small**: L0 3 → 2 bold, tile 3 green; 4 → 3 only, tile 4 red. L1 5 → 0 (−5) green; 6 → 5 (−1) and 6 → 1 (−5), tile 6 red.
  L2 7 → 6, tile 7 green; 8 → 0 (−8), tile 8 green on "green"; "even = red?" struck out. L3 the row extends to 0–12 (tile 110, pitch 128, first centre x = 192); 9 − 5 = 4, 11 − 5 = 6, tiles 9 and 11 green.
  L4 10 − 8 = 2, 12 − 8 = 4, tiles 10 and 12 green.
- **table-repeat**: row 0 at y = 260, row 1 (13–25) starts under it at y = 400.
  L0 13 → 12, 8, 5, all ringed green; tile 13 red. L1 show the working as three rows: `15 → 14, 10, 7`, `17 → 16, 12, 9`, `19 → 18, 14, 11` (all green); the greens between as `14 → 13`, `16 → 15`, `18 → 17`, `20 → 19` (−1).
  Fill in number order 14, 15, …, 20: a red's working comes after the greens it uses. L2 bracket 13–20 and bracket 0–7 pulse together, "8 in a row match". L3 a window 8 tiles wide sits on 13–20 and points to 21 (21 → 20, 16, 13).
  L4 the same window on 0–7 points to 8; both next tiles green; 21–25 fill; badge "repeats every 13".
- **count** (key visual, the full grid; tile 78 × 66, pitch 92 × 76, top-left tile centre (150, 190), right panel from x = 1370):
  L0 rows 0–1 already there, rows 2–7 slide in, red columns light. L1 bracket rows 0–6 "0 to 90", panel `7 × 4 = 28`. L2 row 7 with a cut mark after 100. L3 tiles 91, 93, 95, 97 pulse, panel `28 + 4 = 32`.
  L4 tile 0 fades out of the reds, panel `32 − 1`. L5 `= 31`, chip D green, chime at line end.
- **plan**: L0 `5 + 8 = 13`. L1 card "red pile ÷ 13 → remainder 0, 2, 4 or 6", example `32 = 2 × 13 + 6`. L2 two reply cards (amber → purple): "5 → 8", "8 → 5". L3 pile of 32: they take 5, you take 8, `32 − 13 = 19`, `19 = 13 + 6`: remainder 6 both times.
- **plan-ones**: L0 reply card "1 → 1 (remainder 2, 4, 6)", example `30 (r 4) → 29 → 28 (r 2)`; mini map 6 → 4 → 2 → 0. L1 reply card "1 → 8 (remainder 0)", example `26 (r 0) → 25 → 17 (r 4)`, `1 + 8 = 9`, `13 − 9 = 4`.
  L2 six stones, amber takes 5, purple takes the last 1. Side note: "2 or 4 left: only 1s are possible". L3 a chain ending at 0: 32 → 19 → 6 → 0, purple hands back each; "you win".
  (Replies always have enough stones: every red pile above 6 has at least 13. No need to say it on screen.)
- **plan-count**: L0 green openings: `1, 3, 5, 7: take 1`, `9, 11: take 5`, `8, 10, 12: take 8` (remainders), each landing on 0, 2, 4 or 6. L1–L2 the grid again, columns light one by one: column 0 "13 … 91: 7" (tile 0 dashed, not counted), column 2 "2 … 93: 8", columns 4 and 6 "8" each.
  L3 `7 + 8 + 8 + 8 = 31`. L4 pills "Table: discover" / "Plan: prove and play".
- **traps** (red cards; chip row on top, D green): L0 **A 28** `7 × 4`, row 7 greyed out. L1 **B 29** list `…, 91, 93` with 95 and 97 dropped off. L2 **C 30** `\dfrac{4}{13} × 100 ≈ 30.8 → 30`. L3 row 7: its reds all sit left of the cut after 100. L4 **E 32** tile 0 circled, struck.
- **variant**: card "Take 1, 3 or 4. Last stone wins. n from 1 to 30: how many wins for the 2nd player?" No choices.
- **try2**: variant card + `<Countdown seconds={5}>`.
- **variant-answer**: rows of 7 starting at 0 (reds = columns 0 and 2). L0 tiles 0, 1, 2. L1 3 and 4 → 0; `5 − 3 = 2`, `6 − 4 = 2`. L2 7 → 6, 4, 3. L3 `8 → 7`, `9 → 8, 6, 5`, `10 → 9`; brackets 7–10 and 0–3 match ("4 in a row, biggest move 4"), then the rest fills to 30.
  L4 `4 × 2 = 8` (rows 0–27). L5 row 28, 29, 30: `8 + 2 = 10`, then 0 fades, `10 − 1`. L6 `= 9`, chime. Reds: 2, 7, 9, 14, 16, 21, 23, 28, 30.
- **recap**: L0 small grid, "Color small piles until it repeats". L1 "Full rows, then check the last row". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Grab the last!"** ("last!" in red). Figure: big grey heap of stones, one stone glowing on top, and three hand/grab chips "−1", "−5", "−8". No colored tiles, no 13, no choices.
Title: "Take 1, 5 or 8 Stones: Who Wins? | AMC 10 Game Theory".
Pairs considered: (1) chosen; (2) "The Last Stone Wins: Can You Always Get It?" + "Go second?" (runner-up); (3) "100 Piles of Stones. Which Are Traps?" + "Your move?"; (4) "Can You Beat This Stone Game?" + "1, 5 or 8?"; (5) "The Even Pile Trap in a Stone Game" + "Who wins?".
(1) beats (2) because the title gives the whole rule with its numbers, and "Go second?" hints at the asked player.
