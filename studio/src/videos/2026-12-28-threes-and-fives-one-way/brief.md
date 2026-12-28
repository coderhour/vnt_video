# Build brief: 2026-12-28-threes-and-fives-one-way

Question `amc_practice_amc10_number_theory_template:c1-511` (AMC 10, level 4). Answer **D = 165** (index 3). Variant (2x + 5y = n, same question) answer **65**.
App-only repeat. Parent: `2026-12-01-stamps-one-combo` (3¢ and 5¢ stamps: HOW MANY amounts from 1 to 50 have one combination, 14).
`narration.json` (56 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the sum of all positive integers \(n\) for which \(3x + 5y = n\) has exactly one solution in nonnegative integers?"
Choices: A \(150\), B \(155\), C \(160\), D \(165\), E \(177\).

## What differs from the parent
- Asks for the SUM, with no upper limit on n. The parent's 14 is a count: never show "14 numbers" or a count of singles as a result.
- No Lucia, no stamps, no cents, no "combination": use plain number tiles (3 teal `#0cc281`, 5 purple `#7b61ff`) and the word "pair" for (x, y).
- Chart is 1-30 (parent 1-50), and sol1-second L3-L4 show why no single comes back later.
- Solution 2 is new: "no swap" leaves a 3 x 5 table whose row sums give the answer. Traps are all new. Variant is 2 and 5 (parent 3 and 4).

## Not on screen too early
- 165 or a tick on D: not before sol1-sum L6 (L5 shows `31 + 60 + 74 = ?`). Before that 165 appears only in the choice row.
- No green "single" cells before sol1-sum L0. No chart, dots, 15 or swap in any scene before try1 ends. The swap (`5 threes = 3 fives`) not before sol2-swap L0.
- 65, 20, 45, 10 and the variant's rows: not before variant-answer; 65 not before L5 (L4 shows `20 + 45 = ?`). Variant and try2 cards have no choice row and no hints.

## Shared visuals
- **Chart 1-30**: 3 rows x 10 cells, cell 120 x 140, top-left (300, 200), so it spans to (1500, 620). Cell n: column (n-1) mod 10, row floor((n-1)/10). Number at the top (48 px), up to 3 dots
  (18 px) along the bottom. Dot colours: 0 fives teal, 1 five purple, 2 fives amber `#f5a524`, 3+ fives grey-blue `#64748b`. Fill: 0 dots white, 1 dot white too (no early hint), 2+ dots pale grey.
  Legend at x ~ 1540, one row per layer as it is added. Dots step one cell at a time (+3), never a whole layer at once.
- Final dot counts: 1, 2, 4, 7 have 0; 15, 18, 20, 21 and 23-29 have 2; 30 has 3; the other 14 cells have 1.
- **Table** (sol2): 3 rows (y = 0, 1, 2) x 5 columns (x = 0..4), cell 180 x 120, top-left (420, 300), so it spans to (1320, 660). Column heads above (y ~ 250), row heads left (x ~ 330), row sums right (x ~ 1460).

## Scenes
- **intro**: L0 one 3 tile and one 5 tile join into `3 + 5 = 8`, tag "only one way with 3s and 5s", then a "?" tile on "other totals".
- **question**: L0 full prompt card and the A-E choice row appear together. L1 highlight `3x + 5y = n`. L2 "exactly one solution in nonnegative integers". L3 "sum". L4 chips pulse as read.
- **asked**: L0 `0, 1, 2, ...`; `x = how many 3s`, `y = how many 5s`. L1 a pair card `(x, y)`; "0 is allowed". L2 `8 -> (1, 1)` tagged "one pair: counts", and a card "no pair: doesn't count" (no example number).
- **try1**: PauseCard, prompt and choices visible.
- **sol1-first**: L0 empty chart, pill "1 dot = 1 pair". L1 teal dots 3, 6 ... 30. L2 purple dots 5, 8 ... 29. L3 amber dots 10, 13 ... 28. L4 sweep: nobody has 2; dashed outline on 1, 2, 4, 7.
- **sol1-second**: L0 grey-blue dots 15, 18, 21, 24, 27, 30. L1 layer from 20 (20, 23, 26, 29), then from 25 (25, 28). L2 third dot on 30. L3 box round 28, 29, 30.
  L4 an arrow `+3` from the box to a dashed box `31, 32, 33` in a strip under the chart (y ~ 700), then `34, 35, 36`, then "...", all tagged "2 or more".
- **sol1-sum**: L0 cells 3, 5, 6, 8, 9, 10-14 turn green one by one. L1 16, 17, 19, 22 turn green, the rest dim. Below the chart (y 660-840), one row per line:
  L2 `3 + 5 + 6 + 8 + 9 = 31`. L3 `10 + 11 + 12 + 13 + 14 = 5 x 12 = 60` (12 marked as the middle). L4 `16 + 17 + 19 + 22 = 74`. L5 rows shrink to `31 + 60 + 74 = ?`. L6 `= 165`, D green, chime: the strong motion beat.
- **sol2-swap**: L0 tile strips `3 + 3 + 3 + 3 + 3 = 15` and `5 + 5 + 5 = 15`. L1 the strips flip into each other with a two-way arrow. L2 one 5 (`5`) and two 5s (`10`) each with a red "not a multiple of 3".
  L3 card "same total: pairs differ by 3 fives <-> 5 threes". L4 card "one pair = no swap: x < 5 and y < 3".
- **sol2-table**: L0 empty table with heads x = 0..4 and y = 0..2. L1 row y = 0 fills `0 3 6 9 12`, sum `30`. L2 the 0 cell goes pale, tag "+0". L3 row y = 1 `5 8 11 14 17`, sum `55`, small "+5" arrows down.
  L4 row y = 2 `10 13 16 19 22`, sum `80`. L5 `30 + 55 + 80 = 165`. L6 pill "bigger numbers? use the table".
- **traps**: one red card per wrong choice, the voiced one at full opacity, a dimmed row of the singles above. L0 card B `165 - 10 = 155`, pair `(0, 2)`. L1 card C `165 - 5 = 160`, pair `(0, 1)`.
  L2 card A `165 - 5 - 10 = 150`, tag "x can be 0". L3 card E `165 + 12 = 177`. L4 on card E, two lists `3, 6, 9, 12` and `10, 11, 12, 13, 14` with both 12s ringed, one struck out.
- **variant**: 2 tiles (amber) and 5 tiles (purple). L0 `2x + 5y = n`. L1 "sum of all n with exactly one solution?". **try2**: PauseCard over this card.
- **variant-answer**: L0 `2 + 2 + 2 + 2 + 2 = 10`, `5 + 5 = 10`. L1 `x < 5 and y < 2`. L2 a 2 x 5 table, row `0 2 4 6 8`, sum `20`. L3 row `5 7 9 11 13`, sum `45`. L4 `20 + 45 = ?`. L5 `= 65`, chime.
- **recap**: L0 five 3 tiles <-> three 5 tiles. L1 "can be made + nothing to swap = exactly one pair". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 150: leaves out 5 and 10 (the two singles with x = 0) · B 155: leaves out 10 · C 160: leaves out 5 · E 177: adds 12 twice.

## Thumb
Chip "AMC 10 Practice", hook **"Which Totals Count?"** ("Count?" red). Figure: a few 3 tiles and 5 tiles feeding a big "n = ?" box. No chart, no swap, no 165, no choice row.

## Title + thumb pairs
1. `3x + 5y = n: Exactly One Solution? | AMC 10 Number Theory` / "Which Totals Count?" <- **picked**
2. `Only 3s and 5s: Which Totals Work One Way? | AMC 10 Algebra` / "Add Them All"
3. `Can You Find Every One-Way Total? | AMC 10 Number Theory` / "Just 3s and 5s"
4. `3s and 5s: Count Again Before You Add | AMC 10 Number Theory` / "Which Totals Work?"
5. `It Looks Easy: 3x + 5y = n | AMC 10 Number Theory` / "Exactly One Pair?"
#1 beat #2 because the equation is what a student types, and its topic is the right one. Query test: "3x + 5y = n one solution", "AMC 10 number theory", "Diophantine equation AMC 10": title and first description lines.

## As built
Scenes follow the plan. Differences: question scene shows a big colored `3x + 5y = n` under the choices (no tile equation); sol1-first sweep is violet (no green before sol1-sum);
sol1-sum rows at y 630 / 695 / 760; sol2-swap L2/L3/L4 are three stacked cards; traps keep the A/B/C/E tab row and a singles row (left-out cells red, 12 amber) above one red card;
reworded for TTS: "nonnegative" is spoken as "whole numbers that are zero or more" / "Allowed values are..." (card text keeps "nonnegative integers").
After review: sol2-swap L0 opens on the dotted chart with 15 boxed; row sums read "sum 30", the pills "+5 each"; layer tags are "5 x b" / "3 x any", last layer "6 fives";
trap cards B/C go equation, "but 10 has exactly one pair:", check, pair; recap ends "Exactly one pair: can be made + nothing to swap".
