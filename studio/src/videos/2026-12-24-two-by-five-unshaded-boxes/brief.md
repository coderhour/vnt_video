# Build brief: 2026-12-24-two-by-five-unshaded-boxes

Question `amc_practice_amc8_counting_template:c1-517`. Answer **17** (choice C, index 2). Variant (2 rows × 6 columns): **24**.
Parent: `2026-11-29-rectangles-dodge-corners` (same "neither" question, 4 by 4 grid, corners there). Its solution 1 is solution 2 here, and the overlap is
FOUR rectangles, not one. `narration.json` and `verify.py` are the contract.
Prompt (verbatim): "In the grid shown, with \(2\) rows and \(5\) columns, two squares are shaded. How many rectangles of any size contain neither shaded square? (Squares count as rectangles.)"
Choices: A 13, B 15, C 17, D 19, E 28.

## Figure
- 5 columns wide, 2 rows tall. Cells (col, row), col 0 left, row 0 bottom. Shaded: TOP (1, 1) and BOTTOM (3, 0). Rectangle = (left, right, bottom, top) grid lines, numbered 0 up from the left / from the bottom. Line numbers (L1…) are 1-based inside a scene.
- A plain unit grid has no labelled lengths, so nothing acts as a ruler; every cell is an equal square. Counting many copies: ONE rectangle or bracket steps from line to line with faint ghosts and a ×n counter, never a mesh, never a non-grid state.
- Shaded cells grey `#d9d9d9` with the parent's red outline once the solution starts; good rectangles green, bad ones red.

## Must not be on screen early
- Before the pause: only 2, 5 and the choices; no runs, no counts.
- `7 + 7 + 3 =` on sol1-both L4; `17`, the green chip C and the chime on L5 only. `28` as a result on sol2 L8 (the choice chip E 28 is always there).
- Variant and try2: only the 2 × 6 grid and its question. `24` on the last line of variant-answer only.

## Scenes (parent scene → what changes)
- **intro**: the grid; a red (0,3,1,2) covers the top shaded square on "block" and fades, then a green (2,4,1,2) fits (built in the order the voice says it). Chip "how many?".
- **question** (5 lines): parent Question; new prompt and chips. L2 "2 rows and 5 columns", the two squares pulse. L3 each one in turn. L4 "neither shaded square". L5 chips.
- **asked** (2 lines): L1 examples: one square (0,1,0,1), a strip (0,3,0,1), the whole grid. L2 the first two turn green, the whole grid red.
- **try1**: as the parent.
- **sol1-rows** (6 lines, new; three piles on the right: "top row", "bottom row", "both rows"):
  L1 pile headers. L2 the bottom row dims, the top shaded square cuts the row. L3 (0,1,1,2), `1`. L4 a bracket steps in columns 3–5: 3 singles, 2 pairs, 1 triple,
  `3 + 2 + 1 = 6`. L5 `1 + 6 = 7`. L6 the grid makes a half-turn, the bottom row lands where the top row was; `7`.
- **sol1-both** (5 lines, new): L1 columns 2 and 4 turn red. L2 columns 1, 3, 5 glow, gaps between them. L3 (0,1,0,2), (2,3,0,2), (4,5,0,2) step, `3`.
  L4 `7 + 7 + 3 =`. L5 `17`, ✓ chip C.
- **sol2** (10 lines; the parent's Total, Corner and Overlap pictures): L1 "all − bad". L2 `6 × 5 ÷ 2 = 15`, labels "first line: 6 choices", "second line: 5 left". L3 `3` pairs, `15 × 3 = 45`.
  L4 around TOP: left lines 0, 1 and right lines 2, 3, 4, 5 glow, `2 × 4 = 8`. L5 rows as two labels, "1. top row alone", "2. both rows", each with a red example, `8 × 2 = 16`. L6 half-turn, label "bottom square, now on top", second `16`.
  L7 left lines 0, 1 and right lines 4, 5, both rows: `2 × 2 = 4`. L8 two lists, the shared 4 leave one; `16 + 16 − 4 = 28`. L9 `45 − 28 = 17`. L10 pill.
- **traps** (6 lines), one card per choice:
  - L1 E 28: `28` = the bad ones, arrow to `45 − 28`.
  - L2–L3 A 13: `45 − 32 = 13`; L3 the four shared rectangles, "taken away twice", strike.
  - L4–L5 D 19: `7 + 7 + 5 = 19`; L5 the tall columns 2 and 4 turn red, strike.
  - L6 B 15: `17 − 2 = 15`; the lone squares (0,1,1,2) and (4,5,0,1) ringed, "missed!".
- **variant** (3 lines), **try2**: 6 columns × 2 rows, shaded (2, 1) and (3, 0).
- **variant-answer** (6 lines): L1 runs in the top row: columns 1–2 and 4–6. L2 `2 + 1 = 3`, `3 + 2 + 1 = 6`, `3 + 6 = 9`. L3 half-turn, second `9`.
  L4 columns 3 and 4 red; columns 1–2 and 5–6, both rows: `3 + 3 = 6`. L5 `9 + 9 + 6 =`. L6 `24`, chime.
- **recap** (3 lines): L1 the three piles. L2 a row cut into runs. L3 a 2 × 5 grid with two other squares shaded, then `<SignOff text="Have fun!" />` from "and put the trick to work".

## Thumb
Hook **"What Still Fits?"**. Figure: the 2-row, 5-column grid with the two grey squares and one dashed rectangle (2,4,1,2), a "?" inside.
Don't use the parent's 4 × 4 grid; no counts, no three piles.

## Title + thumb pair
"2×5 Grid: Miss Both Shaded Squares | AMC 8 Counting" + "What Still Fits?": the task in the title, the doubt in the thumb.
