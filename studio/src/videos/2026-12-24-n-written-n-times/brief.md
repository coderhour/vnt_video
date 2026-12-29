# Build brief: 2026-12-24-n-written-n-times

Question `amc_practice_amc8_arithmetic_template:c1-873` (Level 4). Answer **945 (index 2, C)**. Variant answer **440**. Parent: none to copy (NEAR; nearest by wording: 2026-12-14-doubling-days-googol, unrelated).

Prompt (verbatim): In the list \(1, 2, 2, 3, 3, 3, 4, 4, 4, 4, \ldots\), each whole number \(n\) appears \(n\) times. What is the sum of the first \(100\) numbers in the list?
Choices (in order): 819, 931, 945, 959, 1015

## Global rules
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, one idea per row. Shown = said. Traps red #ef4343, correct green #21c45d. Stage above y ~ 860 (captions below).
- Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.
- Must not be on screen early: 13 full groups / "9 left" before sol1-stop L3 / L5; 945 (except on its chip) before sol1-sum L8; the elevens before variant-answer L1; 440 before variant-answer L4.

## Scenes
### Shared figure
The list as tiles in one long row: 1 | 2 2 | 3 3 3 | 4 4 4 4 | …, one color per group, running off the right edge. A "places" counter is added only in sol1.
### intro / question / asked / try1
- intro: tiles drop in group by group. question L2: the ten tiles glow as read. L3: a group of seven 7s slides past. L4: bracket "first 100 numbers", `sum = ?`. L5: five chips.
- asked L1: place marks 1, 2, 3, … under the tiles, the 100th place marked with a flag (tile face hidden). L2: two job cards "Where does it stop?", "What is the sum?". try1: Countdown 5.
### sol1-stop (chapter)
- L1: groups stack as rows (row n = n tiles of n), a triangle. L2: places counter beside the rows: 1, 3, 6, 10, 15, 21, 28, 36, 45, 55. L3: 66, 78, 91 at row 13. L4: row 14 ghosted, `91 + 14 = 105`, past the 100 flag. L5: nine tiles of row 14 turn solid, five stay ghosts.
### sol1-sum
- L1: 3 3 3 → 9, 4 4 4 4 → 16. L2: row n as `n × n`. L3: `1 + 4 + 9 + … + 169`. L4-L5: running total column 1, 5, 14, 30, 55, 91, 140, 204, 285, 385, 506, 650, 819. L6: `9 × 14 = 126`. L7: `819 + 126 =` EMPTY. L8: 945, chip C green (chime).
### sol2 (chapter)
- L2: the five ghosts turn solid (red edge). L3: `14 × 15 × 29 ÷ 6`, small `29 = 14 + 15`. L4: `1015`, "105 places". L5: five 14s fly off, `5 × 14 = 70`. L6: `1015 − 70 = 945`. L7: "When?" pill.
### traps (one red card per wrong choice)
- 819 (L1): nine tiles of row 14 missing. 1015 (L2): all fourteen kept, "105 places". 931 / 959 (L3): `819 + 8 × 14`, `819 + 10 × 14`.
- L4: places 92 to 100 numbered under the nine tiles. L5: `100 − 92 = 8` struck, place 92 pulses.
### variant, try2 (Countdown 5), variant-answer
- The list, flag at place 60. L1: 55 places after row 10, five tiles of 11. L2: 385 from the running total. L3: `5 × 11 = 55`, `385 + 55 =` EMPTY. L4: 440 (chime).
### recap
- L1: full rows, then the short last row. L2: places counter pulses. L3: `<SignOff … text="Make up your own list!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"Add the First 100"** (last word red). The colored tiles 1 | 2 2 | 3 3 3 | 4 4 4 4 running off the edge. No triangle of rows, no 13, 14 or 91.

## As built (Composition.tsx)
- The top tile row shows only the first 10 tiles, "…", a red "?" tile at place 100 / 60 and a second "…" (the list goes on). The 7s row (question L3) is a separate row of seven tiles.
- Rows triangle (`TriRows`): rows appear with their places counter as spoken; row 14 is a ghost row with a red cut bar after place 100; sol2 and recap reuse it. No separate flag graphic.
- sol1-sum: L1 two example rows, L2 `n + … + n = n × n`, L3 squares sum (stays beside the running total), L4-5 running total in two columns, L6-8 `9 × 14 = 126`, `819 + 126 = 945`, chip C.
- traps: four stacked red rows (A, E, B, D) that stay until "places" in L4; L4-5 the nine tiles with places 92 to 100, `100 − 92 = 8` (true, not struck), a red "8 places ✗" chip and "place 92 counts too: 9 places".
