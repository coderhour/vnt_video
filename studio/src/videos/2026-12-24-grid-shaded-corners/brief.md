# Build brief: 2026-12-24-grid-shaded-corners

Question `amc_practice_amc8_mixed_template:c1-575`. Answer **35** (choice C, index 2). Variant (5 by 5 grid, four corners): **81**.
Parent: `2026-11-29-rectangles-dodge-corners` (grid helpers, card, table). Solution scenes are closer to `2026-11-29-cover-middle-squares`
(`RowBand`, `ColBand`, `MStrip`): row blocks × column blocks. `narration.json` and `verify.py` are the contract.
Prompt (verbatim): "In the \(4\) by \(3\) grid shown, how many rectangles of any size contain at least one of the four shaded corner squares?"
Choices: A 12, B 25, C 35, D 48, E 60.

## Figure
- 4 columns wide, 3 rows tall. Cells (col, row), col 0 left, row 0 bottom. Shaded: (0,0), (3,0), (0,2), (3,2). Rectangle = (left, right, bottom, top) grid lines, numbered 0 up from the left / from the bottom. Line numbers (L1…) are 1-based inside a scene.
- A plain unit grid has no labelled lengths, so nothing acts as a ruler; every cell is an equal square. Counting many copies: ONE rectangle or bracket steps from line to line with faint ghosts and a ×n counter, never a mesh, never a non-grid state.
- Shaded squares stay grey `#d9d9d9`. Here holding one is GOOD: no red outline on them (the parent has one); rectangles that count are green.
- Row bands violet, column bands amber, as in cover-middle-squares.

## Must not be on screen early
- Before the pause: only 4, 3, 1, 2 and the choices; no edge highlights, bands or counts.
- `7 × 5 =` on sol1-count L1; `35`, the green chip C and the chime on L2 only. `60` as a result on sol2 L2, `25` on sol2 L7.
- Variant and try2: only the 5 × 5 grid and its question. `81` on the last line of variant-answer only.

## Scenes
- **intro**: the grid with its four shaded corners; a dashed rectangle (1,2,1,2) that holds none. Chip "grab one?".
- **question** (4 lines): parent Question; new prompt and chips. L2 "4 wide", "3 tall", the corners pulse. L3 "at least one". L4 the chips.
- **asked** (2 lines): L1 examples: one square (1,2,0,1), a block (1,3,0,2), the whole grid. L2 (0,2,1,3) holds one, (0,1,0,3) two, the whole grid four.
- **try1**: as the parent.
- **sol1-split** (4 lines): L1 a row band crosses a column band. L2 left and right edges glow, "AND", top and bottom edges glow.
  L3 (0,2,1,3): its left and top sides on the edges, the top-left corner square flashes ✓. L4 the same flash at the other three corners.
- **sol1-columns** (6 lines): L1 five upright lines. L2 `5 × 4 = 20`, `÷ 2 = 10`. L3 the two middle columns glow; bracket stays inside.
  Side edges red. L4 strips (1,2), (2,3), (1,3) turn grey and are struck; `10 − 3 = 7`. L5 four across lines, `4 × 3 ÷ 2 = 6`. L6 the middle-row strip turns grey; `6 − 1 = 5`.
- **sol1-count** (2 lines): L1 a few band crossings step through; `7 × 5 =`. L2 `35`, ✓ chip C.
- **sol2** (8 lines): L1 "all − misses". L2 `10 × 6 = 60`. L3 pills "neither side edge" OR "neither top nor bottom". L4 `3 × 6 = 18`. L5 `1 × 10 = 10`.
  L6 the three shared ones (1,2,1,2), (2,3,1,2), (1,3,1,2) step, "in both lists: 3". L7 `18 + 10 − 3 = 25`, `60 − 25 = 35`. L7 both miss bands stay lit. L8 "when to use it" pill, a red miss, then a green hit.
- **traps** (6 lines), four cards side by side in spoken order (B, A, D, E), the finished ones dimmed; each header chip is struck:
  - L1 B 25: "only the misses", "take them away:" `60 − 25`.
  - L2–L3 A 12: only the bottom-left square ringed; right side on lines 1–4, top on lines 1–3; `4 × 3 = 12`.
  - L4–L5 D 48: `12 × 4 = 48`; L5 (0,4,2,3) with "×2", then the whole grid with "×4", strike.
  - L6 E 60: `10 × 6 = 60`; the middle rectangle (1,3,1,2) in red, "holds none".
- **variant** (2 lines), **try2**: a 5 × 5 grid with its four corner squares shaded.
- **variant-answer** (5 lines): L1 `6 × 5 ÷ 2 = 15`. L2 column bands and mini strips inside the three middle columns: 3 singles, 2 pairs, 1 triple, `3 + 2 + 1 = 6`. L3 `15 − 6 = 9`.
  L4 top and bottom edges glow, "rows: same way", `9` row blocks; `9 × 9 =`. L5 `81`, chime.
- **recap** (3 lines): L1 as cover-middle-squares; L2 "all − misses", "watch for any counted twice"; L3 "split it: rows × columns", then on "Enjoy" `<SignOff text="Enjoy the puzzle hunt!" />`.

## Thumb
Hook **"1, 2 or All 4?"**. Figure: the 4-wide, 3-tall grid, grey corners without red, one dashed, unfilled rectangle (1,2,1,2).
Don't copy the parent's thumb (green block, red corners): here that block does not count. No counts.

## Title + thumb pair
"Grab a Corner: Rectangles in a 4×3 Grid | AMC 8 Counting" + "1, 2 or All 4?": the task in the title, the doubt in the thumb.
