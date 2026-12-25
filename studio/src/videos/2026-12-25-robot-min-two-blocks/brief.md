# Builder brief: 2026-12-25-robot-min-two-blocks

Question `amc_practice_amc10_mixed_template:c4-109` (AMC 10, level 4, no bank figure).
Prompt: A path goes from \((0,0)\) to \((8,8)\) using \(16\) steps of length \(1\), each to the right or up. A run is a longest block of steps in the same direction. How many such paths have every run of length at least \(2\)?
Choices A 63 | B 82 | C 126 | D 145 | **E 208**. Answer **208 (E)**. Variant (same rule, to (6,6)): **34**.
Core trick: split 8 into runs of at least 2 (1, 5, 6, 1 ways for 1-4 runs), then alternate the right runs and up runs.
Contract: `narration.json` (58 lines, `caption_digits: true` + `captions` overrides whose keys must equal the line text) and `verify.py` (asserts every number and example path below). Do not change the maths.
App-first (`"mp4": "pending"`): do NOT render an mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **real-world setup**. Below, L1 = first line of the scene; `at()` counts from 0. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Not a duplicate; nearest relative: `2026-12-14-three-turn-paths` (fixed number of turns on 4×4, runs of any length ≥ 1). Its runs figure can serve as a code base.

## Packaging
Title: "Grid Paths, No Quick Turns: How Many? | AMC 10 Counting" (55). Thumb hook: **"Two-Block Rule!"**
Pairs considered: (1) chosen; (2) "Can You Count This Robot's Routes? | AMC 10 Counting" / "No Quick Turns!"; (3) "8 Right, 8 Up, No Single Steps | AMC 10 Counting" / "How Many Routes?"; (4) "The Double-Start Trap on a Grid | AMC 10 Counting" / "Who Goes First?" (gives the key step away); (5) "It Looks Easy: Count These Grid Paths | AMC 10 Counting" / "Two-Block Rule!" (hides what is special). (1) beat (2): it has the search words "grid paths" and names the rule.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): lines "Two-Block" / "Rule!" at 96 px, "Rule!" in `#ef4343`. Figure right, big (about 600 × 600): the 8 × 8 street grid with GOOD drawn thick in ONE colour (`#0cc281`), start dot, finish dot, a small robot (rounded square, two eyes, two wheels) on the corner (5,2). No run lengths, no run colours, no count.

## Figure (one component for the whole video)
Streets: lattice (x, y), 0 ≤ x, y ≤ 8, **y UP**, equal units: `X = 150 + 84x`, `Y = 800 − 84y` (spans X 150–822, Y 128–800). Light grey unit streets, filled dark dots at (0,0) and (8,8) with coordinate labels (48 px, outside the grid, clear of the logo and chapter pill). Do not draw y = x: it plays no part here.
Right panel for text and equations: x from 920 to 1860. Stage above y ≈ 860, maths ≥ 48 px, one idea per row.
Colours: right runs `#0cc281`, up runs `#7b61ff`, everywhere (path pieces, chips, table use). Red `#ef4343` only for a broken rule / traps. Paths advance dot to dot, never a diagonal tween.

Example paths (corner points):
- GOOD, runs 3, 2, 2, 4, 3, 2 starting right: (0,0) (3,0) (3,2) (5,2) (5,6) (8,6) (8,8).
- BAD, runs 2, 3, 1, 5, 5 starting right: (0,0) (2,0) (2,3) (3,3) (3,8) (8,8). The single step is (2,3)→(3,3).
- CORE, two marked corners, nothing extra (runs 4, 3, 4, 5): (0,0) (4,0) (4,3) (8,3) (8,8). Marked corners (4,0), (8,3).
- FULL, two marked corners, both extras (runs 2, 3, 3, 3, 3, 2 starting up): (0,0) (0,2) (3,2) (3,5) (6,5) (6,8) (8,8). Marked corners (3,2), (6,5); the extra up run is (0,0)→(0,2), the extra right run is (6,8)→(8,8).

The **splits table** (a reusable widget, stays at the top of the panel from `sol1-split` L7 to `sol2-squares`):
| runs | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| ways to split 8 | 1 | 5 | 6 | 1 |

## Never show early
- **208** only as an unmarked choice until `sol1-answer`, at the word (chime at the END of the line). **63, 82, 126, 145** likewise unmarked until spoken; no running counter passes through a choice value.
- No run colours or run lengths before `asked` L1. No corner marks before `sol2-corners` L1.
- Table values land one by one as their split is counted in `sol1-split`; before that the cells show "?".
- **34** only at `variant-sol` L4. The variant's splits (1, 3, 1) only from `variant-sol` L1.

## Scenes
**intro**: streets on screen from frame 0 with the robot at (0,0), finish flag at (8,8). L1 the robot drives GOOD, one neutral colour, dot to dot (it need not finish). L2 "How many routes?" in the panel.

**question**: the full prompt card (text above) and the choice row are up from the scene start, right side; streets left. L1 small name moment, no wordmark. L2 (0,0) and (8,8) pulse, chips "16 steps", "→ 1", "↑ 1". L3 in the card highlight "A run is a longest block of steps in the same direction". L4 highlight "every run of length at least 2".

**asked**: L1 GOOD draws run by run in run colours, a length tag 3, 2, 2, 4, 3, 2 beside each run on its number, "6 runs", then a green check. L2 BAD draws; tags 2, 3, 1; the step (2,3)→(3,3) turns red, red cross. The rest of BAD stays grey. L3 back to GOOD: ring its first run (0,0)→(3,0) and its last run (8,6)→(8,8), "first and last count too".

**try1**: PauseCard, `<Countdown seconds={5}>`, question and choices visible, plain grid.

**sol1-runs** ("Solution 1: count the runs"): L1 GOOD's pieces lift off the grid into a strip of 6 chips: → 3, ↑ 2, → 2, ↑ 4, → 3, ↑ 2. L2 sort them into two rows: `3 + 2 + 3 = 8` (green), `2 + 4 + 2 = 8` (purple). L3 card "8 = parts, each ≥ 2", empty table with "?" cells.

**sol1-split**: a bar of 8 unit blocks is cut.
- L1 one bar "8", cell 1 = 1. L2 five bars, one per number: 2+6, 3+5, 4+4, 5+3, 6+2 (ping the first part as it is said), cell 2 = 5.
- L3 the 2+6 and 6+2 bars pulse with "≠" between them.
- L4 three slots with 2 blocks each, `8 − 6 = 2`, two loose orange blocks.
- L5 left group "same part": 4+2+2, 2+4+2, 2+2+4 (3); right group "two different parts": 3+3+2, 3+2+3, 2+3+3 (3); `3 + 3 = 6`, cell 3 = 6.
- L6 2+2+2+2, cell 4 = 1; then `5 × 2 = 10 > 8`, "5 parts: impossible". L7 the bars clear, the table is read cell by cell.

**sol1-same**: L1 two chip strips: → ↑ → ↑ ("equal") and → ↑ → ↑ → ("differ by 1"); a strip → → with "= one longer run" struck out in small. L2 the 2 | 2 case: `5 × 5 = 25`, with "right split" green and "up split" purple over the factors. L3 rows `1 × 1 = 1`, `5 × 5 = 25`, `6 × 6 = 36`, `1 × 1 = 1`, then `1 + 25 + 36 + 1 = 63`. L4 the same strip twice: → ↑ → ↑ and ↑ → ↑ →; `2 × 63 = 126`.

**sol1-differ**: L1 strip → ↑ → with both ends ringed; "only one possible start". L2 `5 × 1 = 5` (2 →, 1 ↑). L3 `6 × 5 = 30` (3 →, 2 ↑), `1 × 6 = 6` (4 →, 3 ↑). L4 `5 + 30 + 6 = 41`. L5 colours swap (strip ↑ → ↑), `2 × 41 = 82`. Keep a small "126" card on screen, tagged "equal numbers"; tag the new card "one extra run".

**sol1-answer**: the two cards slide together, `126 + 82 = 208`, badge "E · 208" (the one strong beat), chime at line end.

**sol2-corners** ("Solution 2: mark one kind of corner"): grid left, chips right.
- L1 an inset of a right piece turning up with an orange ring, "→ then ↑ = marked"; an up-then-right corner beside it, unringed, "not marked".
- L2 CORE draws, orange rings on (4,0), (8,3); chips [→ ↑] [→ ↑].
- L3 swap CORE for FULL, rings on (3,2), (6,5); a dashed purple chip ↑ slides in at the START, a dashed green chip → at the END, each on its word. On the grid the two extra runs are dashed.
- L4 try to put chips → ↑ in the middle of the strip: a third ring appears in red, "3 marked corners"; they leave.
- L5 "→ runs: 2 or 3", "↑ runs: 2 or 3", two separate switches flipping independently.

**sol2-squares**: table on top. L1 cells 2 and 3 light, `5 + 6 = 11`. L2 `11 × 11 = 121`, green 11, purple 11. L3 a table, one column per number of marked corners (each number lands on its word):
| marked corners | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| ways per direction | 0 + 1 = 1 | 1 + 5 = 6 | 5 + 6 = 11 | 6 + 1 = 7 | 1 + 0 = 1 |
| squared (L4) | 1 | 36 | 121 | 49 | 1 |
Label the header row "c corners → c or c + 1 runs". Mini path for column 0: straight up to (0,8), then right to (8,8). L5 `1 + 36 + 121 + 49 + 1 = 208`, green check, chime at line end. L6 two cards: "Runs: equal or one extra", "Corners: add, square, add up".

**traps** (choice row on top, the current one lit; sums in red): L1 A `1 + 25 + 36 + 1 = 63`, strip → ↑ → ↑ solid, ↑ → ↑ → hollow "missing". L2 C `2 × 63 = 126`, strip → ↑ → hollow "missing". L3 B `2 × 41 = 82`, "equal numbers" hollow. L4 D `63 + 82 = 145`, with `2 × 63 + 82 = 208` in green under it. L5 "equal numbers: 2 starts" (both strips). L6 "one extra run: 1 start" (→ ↑ →, first chip ringed).

**variant**: NEW 6 × 6 grid (unit 105 px, `X = 150 + 105x`, `Y = 800 − 105y`), dots (0,0) and (6,6) labelled. Card: "A path goes from (0,0) to (6,6) using 12 steps of length 1, each to the right or up. How many such paths have every run of length at least 2?" No path, no table.
**try2**: `<Countdown seconds={5}>`, card visible.
**variant-sol**: L1 table for 6: 1, 3, 1, with 2+4, 3+3, 4+2 under the 3. L2 `1 × 1 + 3 × 3 + 1 × 1 = 11`, `2 × 11 = 22`. L3 `3 × 1 + 1 × 3 = 6`, `2 × 6 = 12`. L4 `22 + 12 = 34`, badge "34", chime at line end. L5 `(0+1)^2 + (1+3)^2 + (3+1)^2 + (1+0)^2`, then `1 + 16 + 16 + 1 = 34`, green check.

**recap**: L1 three steps light in turn: "describe by runs", "count the splits", "combine → and ↑". L2 "Which direction can start?" with strips → ↑ and ↑ →. L3 SignOff card.
