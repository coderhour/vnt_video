# Builder brief: 2026-12-25-stamps-seven-twelve-mirror

Question `amc_practice_amc10_number_theory_template:c1-572` (AMC 10, level 4, no bank figure).
Prompt: Using only 7-cent and 12-cent stamps, how many amounts from 1 to 100 cents, inclusive, cannot be made?
Choices A 32, B 33, C 65, D 66, E 84. **Answer 33 (B).**
Core trick: every gap is at most 65, and n pairs with 65 − n so exactly one of each pair is a gap: 66 / 2 = 33.
Variant: 5¢ and 8¢ stamps, amounts 1 to 20 → 14 gaps in all, but 22 and 27 are past 20 → **12**.

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Hook pattern: **surprise** (as assigned): 31¢ can be made, the bigger 41¢ can't. 41 is reused in `asked`, Solution 1 and Solution 2.
Sign-off: `<SignOff start={at('recap', 3, 0.1)} text="Keep that pencil moving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Close relatives (different question asked): `2026-12-25-fives-nines-add-the-gaps` (sum of the gaps), `2026-12-22-mystery-coin-last-gap`
(find the size), `2026-11-19-coin-problems` (the formula). New here: the count, the mirror-pair proof, and the range check.
`2026-12-22-mystery-coin-last-gap/parts.tsx` already draws a 7-column amount grid: look there before writing one.

Title: "7¢ and 12¢ Stamps: What Can't You Make? | AMC 10 Coins". **Thumb hook: "Is 41 Possible?"**
Pairs considered: (1) the chosen one; (2) "Two Stamps, 100 Amounts: How Many Fail? | AMC 10 Coins" + "Is 41 Possible?";
(3) "33 or 66? Count the Missing Amounts | AMC 10 Coins" + "Halve It?"; (4) "The Largest-Gap Trap: 7¢ and 12¢ | AMC 10 Coins" + "How Many Gaps?";
(5) "Can You Make 41¢ From 7s and 12s? | AMC 10 Number Theory" + "Stamp Puzzle".
(1) beat (2) because it carries the problem's own two numbers; (3) half-spoils the answer, (4) names the trap, (5) sells the side example.
Search terms covered by title + first description lines: "AMC 10 coin problem", "AMC 10 number theory", "Chicken McNugget theorem".

Line refs are `scene[line]`, 0-based.

## Global rules
- Can be made = green cell `#21c45d`. Gap = red cell `#ef4343` with a small ✗ (colour is never the only cue). Not decided yet = white cell, grey outline.
  7¢ stamp = primary `#0cc281`, 12¢ stamp = purple `#7b61ff`. Stamps are small rectangles with a perforated edge and "7¢" / "12¢" inside (≥ 48 px).
- Outside the choice row, never show 33 as a count or highlight choice B before `sol1-count[4]`. The number 33 is also a table cell and half of the
  pair 32–33: draw it like every other cell, never pulse it.
- Never highlight 65 as a gap, or call it "last gap", before `sol1-count[3]`. No "66 / 2" before `sol2-formula[2]`.
- Variant: never show 12 as the count before `variant-answer[4]`. The cell 12 in the variant grid is an ordinary gap: don't pulse it.
- "Above" = toward the top of the screen (smaller amounts). Rows grow downward.
- 0 is green but is not one of the amounts 1–100: write "0 = no stamps" beside it.
- Maths ≥ 48 px, stage above y ≈ 860, rows end before x ≈ 1880. In JS strings double the KaTeX backslashes.

## Figures
**Grid A (7 columns)**: cell (row r, col c) = 7r + c, rows 0–10 (amounts 0–76). Cells 96 × 66 px, origin (110, 120), so it spans x 110–782, y 120–846.
Digits 48 px. Right panel x ≥ 860 for stamps and sums.
Starters (amount: row, column, gaps above it):
| starter | twelves | row | col | gaps above |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | none (0) |
| 12 | 1 | 1 | 5 | 5 (1) |
| 24 | 2 | 3 | 3 | 3, 10, 17 (3) |
| 36 | 3 | 5 | 1 | 1, 8, 15, 22, 29 (5) |
| 48 | 4 | 6 | 6 | 6, 13, 20, 27, 34, 41 (6) |
| 60 | 5 | 8 | 4 | 4, 11, …, 53 (8) |
| 72 | 6 | 10 | 2 | 2, 9, …, 65 (10) |
The number of gaps above a starter equals its row index, a good check of the drawing.
**Grid B (variant, 5 columns)**: cell = 5r + c, rows 0–6 (0–34). Cells 110 × 96 px, origin (140, 140): x 140–690, y 140–812.
Starters 0, 8, 16, 24, 32. Gaps: 3 | 1, 6, 11 | 4, 9, 14, 19 | 2, 7, 12, 17, 22, 27.
**Pair strip**: two rows folded like a hairpin: top 0 1 2 … 32 left to right, bottom 65 64 63 … 33 under them, so partners share a column.
33 full columns don't fit at 48 px: show columns 0, 1, 2, 3, "…", 24, "…", 31, 32 (bottom 65, 64, 63, 62, "…", 41, "…", 34, 33), 120 px each.

## Scenes
### intro
From frame 0: left "31¢", right "41¢" as two envelopes, with one 7¢ and one 12¢ stamp between them.
[0] stamps 12, 12, 7 land on the 31¢ envelope, "12 + 12 + 7 = 31", green check. [1] 41¢ gets a red ✗.
### question
[0] Full question card at once: "Using only 7-cent and 12-cent stamps, how many amounts from 1 to 100 cents, inclusive, cannot be made?" with both stamps.
[1] card stays; "from 1 to 100 cents, inclusive" and "cannot be made" light up on the words. [2] choice row A–E, all neutral. [3] card stays, small wave or greeting.
### asked
[0] Mark sweep on "Using only 7-cent and 12-cent stamps"; chips "any number of each" and "0 is OK". [1] "31 = 12 + 12 + 7" green; "41" red with the label "gap".
Under 41 show why: 41, 41 − 12 = 29, 29 − 12 = 17, 17 − 12 = 5, and "none is a multiple of 7". [2] Mark "from 1 to 100 cents, inclusive"; goal chip "How many gaps?".
### try1
PauseCard, `<Countdown seconds={5}>`, question and choices still visible.
### sol1-table
[0] Grid A draws row by row (0–6, 7–13, …), all cells white. [1] a 7¢ stamp drops from cell 5 to cell 12: "+7" arrow straight down.
[2] neutral demo: that arrow repeats down the column, with the label "works → all below work". Don't colour cells yet. [3] label "starter = first that works".
### sol1-starters
[0] cell 0 turns green, then its column (0, 7, …, 70); note "0 = no stamps". [1] "+7" stays in the column; the 12¢ stamp appears in the right panel.
[2] and [3] on each spoken number, that starter gets a purple ring and its column turns green from there down; the panel lists "1 × 12 = 12", …, "6 × 12 = 72".
[4] the 7 column tops pulse in order; panel "7 columns, 7 starters". [5] panel: "72: 6 twelves" with "0–5 twelves → other columns".
### sol1-count
Cells above the starters turn red with ✗ as they are named. [0] all remaining white cells get a red outline only.
[1] 5; then 3, 10, 17. [2] 1, 8, 15, 22, 29; then 6 … 41, with a pulse on 41. [3] 4 … 53; then 2 … 65. A small red count (1, 3, 5, 6, 8, 10) sits in the right panel next to each starter.
[4] running sum 1 + 3 + 5 = 9, then 15, 23, 33, one step per spoken number. [5] ring on cell 65, bar "1 … 65 … 100" with "no gaps from 66 on".
[6] choice row, B turns green, chime at the end of the line.
### sol2-pairs
[0] "last gap: 65" with a small Grid A thumbnail. [1] pair strip: columns 0–65 and 1–64 appear, header "n and 65 − n". [2] the strip runs to 32–33; "0 to 65 = 66 amounts → 33 pairs".
[3] a sample pair with two stamp piles sliding together into "65?". [4] red ✗ on 65; label "at least 1 gap per pair".
### sol2-why
[0] focus on column 24–41. [1] two cells from Grid A, 41 above 48, arrow "−7"; row "41 = 4×12 − 7". [2] row "65 = 6×12 − 7".
[3] row "65 − 41 = (6×12 − 7) − (4×12 − 7)", strike BOTH 7s, then "= 2×12 = 24", green check on 24.
[4] general row "gap = k×12 − j×7, with k at most 6 and j at least 1". [5] row "65 − gap = (6 − k)×12 + (j − 1)×7", with chips "6 − k: 0 or more" and "j − 1: 0 or more".
### sol2-formula
[0] every column of the strip shows one green and one red (red cells: 65, 1, 2, 3, 41, 34, 32); "33 pairs → 33 gaps".
[1] 7 → 6, 12 → 11. [2] "6 × 11 = 66", then "66 ÷ 2 = 33". [3] chip "7 and 12: no shared factor bigger than 1". [4] chips "table too big → use this" and "check the range".
### traps
One card per choice: A "33 − 1 = 32: missed one gap (like 65)". C "65 = the largest gap, not how many". D "6 × 11 = 66: forgot ÷ 2". E "7 × 12 = 84: too many, the gaps stop at 65".
### variant / try2
[0] stamps 5¢ and 8¢. [1] card "How many amounts from 1 to 20 cents, inclusive, cannot be made?", Mark on "20". try2: PauseCard, `<Countdown seconds={5}>`, card visible.
### variant-answer
[0] "4 × 7 = 28", "28 ÷ 2 = 14". [1] Grid B draws, with a dashed line under the row 15–19 and cell 20 marked as in range ("20" is green, so it changes nothing).
[2] starters 8, 16, 24, 32 ringed in turn, columns green below, red above. [3] 27 and 22 flash and turn grey with "past 20". [4] "14 − 2 = 12", chime at the end.
### recap
[0] small Grid A with starters ringed and gaps red. [1] "(7 − 1)(12 − 1) ÷ 2 = 33", chip "no shared factor bigger than 1". [2] chip "In range?" with a check. [3] SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Is 41 Possible?" (last word red). Figure: a big envelope marked "41¢" with an empty dashed stamp spot, and one 7¢ and one 12¢ stamp
beside it. No grid, no ✗, no 65, no 33.
