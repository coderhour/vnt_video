# Build brief: 2026-12-28-five-hundred-factorial-endings

Question `amc_practice_amc10_number_theory_template:c1-662` (level 4). Answer **B = 101** (index 1). Variant (n from 50 to 300) answer **51**.
Parent (TWIN): `2026-12-24-factorial-zero-counts-100` (n from 1 to 100, answer 21, variant 1 to 150). Its scenes fit, but the board, range, traps, variant and the
new scene `sol1-125` differ. For the 28 -> 31 jump see `sol1-125` in `2026-11-29-skipped-zero-counts`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860 (840 under two-line captions), maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). As \(n\) goes from \(1\) to \(500\), how many different numbers of zeros appear at the end of \(n!\)?"
Choices: A \(100\), B \(101\), C \(120\), D \(124\), E \(125\).

## What differs from the parent
- 500, not 100: 125, 250, 375 and 500 bring THREE fives and skip two numbers each. Never write "each jump skips one".
- 24 skipped numbers, too many to list aloud. The rule "every extra five skips one number" does the counting (20 + 4).
- The variant starts at 50, so the starting count is 12, not 0.
- Parent numbers that must not survive: 21 or 20 as an answer or choice, 24 as "the zeros of 100!" (24 here is only the number of skips, and 24! in the first jump), 150!, 37, 31 as an answer (31 is only the landing count at 125!).

## Main visual: the count board
Cells for the counts 0 to 124 in **5 rows of 25** (row starts 0, 25, 50, 75, 100): cell pitch 64 px, x 160 to 1760, y 220 to 540. Cells are too small for 48 px numbers, so leave them blank, with row-start
labels at the left at x 60 to 150. A zoom strip below (y 600 to 780, cells 96 px) shows the numbers being talked about at 48 px. Reached = light green, skipped = red outline + light red.
Skipped (24): 5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73, 79, 85, 91, 92, 98, 104, 110, 116, 122, 123. The other 101 are reached.

## Not on screen too early
- Before the pause: no fives, no jumps, no board (its 125 cells are choice E), no value of any n!, no hint that counts repeat.
- The board first appears in sol1-range L4, once 124 is spoken; sol1-jump and sol1-125 use only the zoom strip.
- 124 not before sol1-range L4. 125 as a cell count not before sol1-count L0 (125 as a factor of 5s is fine from sol1-125). 24 skips not before sol1-count L1.
- 101 or a tick on B not before sol1-count L3 (L2 shows `125 - 24 = ?`).
- 51 not before variant-answer L3 (L2 shows `50 + 1 = ?`). In variant and try2: no 12, 60 or 74 (12 is fine earlier, in sol1-jump).

## Scenes
- **intro**: factorial cards `1!`, `2!`, `3!`, ..., `500!` with hidden endings, pill "zeros: ?".
- **question**: at scene start the full card and the choice row. L1 marks the meaning of n!. L2 marks "1 to 500" and the end zeros. L3 marks "how many different numbers of zeros". L4 choices pulse as read.
- **asked**: L0 "every n -> zeros at the end of n! -> collect the counts". L1 pill "different = each number once".
- **sol1-fives**: L0 `10 = 2 x 5`. L1 many 2 tokens, few 5 tokens, "zeros = number of 5s". L2 rows `5! -> 1`, `10! -> 2`, `20! -> 4`; strip cells 1, 2, 4 green, and 3 on "each multiple of 5". L3 `10!, 11!, 12!, 13!, 14!` all 2 zeros.
- **sol1-jump**: L0 `25 = 5 x 5`. L1 `24! -> 4`, `25! -> 6`, hop over 5, cell 5 red. L2 `50!`: hop 10 -> 12 over 11. L3 `75!`: 16 -> 18 over 17; `100!`: 22 -> 24 over 23.
- **sol1-125**: L0 `125 = 5 x 5 x 5`, three 5 tokens. L1 long hop 28 -> 31, cells 29 and 30 red. L2 table "fives -> count goes up -> numbers skipped": `1 -> 1 -> 0`, `2 -> 2 -> 1`, `3 -> 3 -> 2`.
- **sol1-range**: L0 `1! = 1`, 0 zeros, cell 0 green. L1 `500 / 5 = 100`, "one five each". L2 `500 / 25 = 20`, "+1 extra each". L3 `500 / 125 = 4`, "+1 more each"; `5 x 5 x 5 x 5 = 625 > 500`. L4 `100 + 20 + 4 = 124`; the board appears, all grey, ends labelled 0 and 124.
- **sol1-count**: L0 "0 to 124: 125 numbers". L1 `20 + 4 = 24`, the 24 skipped cells turn red. L2 `125 - 24 = ?`. L3 `= 101`, the other cells turn green in one sweep, B green.
- **sol2**: L0 tag "count the changes". L1 step graph (below). L2 `500 / 5 = 100` new counts. L3 `1 + 100 = 101`, the flat start at 0 glows. L4 on the graph the step at 25 rises from 4 to 6: "one jump, one new count". L5 pill "big range? count the changes".
  Step graph, n from 1 to 29: x = 950 + 28n, y = 760 - 60 x count. Flat pieces: count 0 for n = 1 to 4, 1 for 5 to 9, 2 for 10 to 14, 3 for 15 to 19, 4 for 20 to 24, 6 for 25 to 29. Risers at n = 5, 10, 15, 20, 25 (x = 1090, 1230, 1370, 1510, 1650). Top at y = 400. Axis label "n" at the right end.
- **traps**: one card per choice, the voiced one at full opacity. L0-L1 card A. L2-L3 card D. L4 card C. L5-L6 card E.
- **variant**: the question card with "50 to 300" in purple. No choices, no board.
- **variant-answer**: L0 `50! -> 12 zeros` (`10 + 2`). L1 `300 / 5 = 60`. L2 `60 - 10 = 50`, `50 + 1 = ?`. L3 `= 51`. L4 `60 + 12 + 2 = 74`, labelled "multiples of 5, 25, 125". L5 a new board 12 to 74, 3 rows of 21 (row starts 12, 33, 54), "63 numbers".
  L6 red cells 17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73; tags "75, 100, ..., 300: 10 skips" and "125, 250: 1 more each". L7 `10 + 2 = 12`, `63 - 12 = 51`.
- **recap**: L0 "changes only at multiples of 5; each change = one new count". L1 "changes + 1 for the starting count". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 100: only the new counts, `500 / 5`; leaves out 0 (1! to 4! end in no zeros) · C 120: `100 + 20`, the zeros of 500! without the 4 extra fives of 125, 250, 375, 500 ·
D 124: the zeros of 500!, the biggest count · E 125: every number from 0 to 124, with the 24 skipped ones left in. The bank gives stories for A and D only; C and E are ours.

## Thumb
Chip "AMC 10 Practice", hook **"How Do They End?"** ("End?" red). Figure: cards `1!`, `n!`, `500!`, each with a "?" under it, below a big `n! = ...000` with glowing zeros. No fives, no step graph, never 101.

## As built
Built from the parent's helpers. sol1-fives uses a 4-cell strip (counts 1 to 4); sol1-jump has four 3-cell strips side by side (25!, 50!, 75!, 100!); sol1-125 has a 4-cell strip 28 to 31 and the table;
the 5x25 board (blank cells, row labels 0/25/50/75/100) first shows in sol1-range L4 and returns in sol1-count; the variant board is 3 rows of 21. sol2 graph as specified, "count 0" glows on L3.
Review: the variant opens on "n from 1 to 500" struck out; sol1-range L0 shows "first count: ?" before the 0 cell.
