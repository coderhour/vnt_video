# Build brief: 2026-12-24-six-grid-even-side

Question `amc_practice_amc8_mixed_template:c1-585`. Answer **297** (choice D, index 3). Variant (3 rows × 7 columns): **104**.
Parent: `2026-11-29-even-area-rectangles`. Same count idea on a 6 by 6 grid, but this question speaks about SIDES, not areas: write "side" on every label.
`narration.json` and `verify.py` are the contract.
Prompt (verbatim): "How many rectangles in a \(6\) by \(6\) grid of unit squares have at least one side of even length? (Squares count as rectangles.)"
Choices: A 144, B 225, C 288, D 297, E 441.

## Figure
- 6 × 6 grid (the parent's `Grid` with `n = 6`, cell about 80 px). Rectangle = (left, right, bottom, top) grid lines, numbered 0 up from the left / from the bottom. Line numbers (L1…) are 1-based inside a scene.
- A plain unit grid has no labelled lengths, so nothing acts as a ruler; every cell is an equal square. Counting many copies: ONE rectangle or bracket steps from line to line with faint ghosts and a ×n counter, never a mesh, never a non-grid state.
- Colors as the parent: even lines blue `#3b82f6`, odd lines orange `#f59e0b`, from sol2 L4 on.

## Must not be on screen early
- Before the pause: only 6, 6, the ruler ticks 1 to 6 (asked L2) and the choices; no line numbers or line colors, no tallies.
- `189 + 108` without a result on sol1-cases L6; `297`, the green chip D and the chime on L7 only. `441` as a result on sol2 L2, `144` on sol2 L8.
- Variant and try2: only the 3 × 7 grid and its question. `104` on the last line of variant-answer only.

## Scenes (parent scene → what changes)
- **intro**: the grid; a violet (0,2,0,3), then an amber (3,6,4,5) rectangle are traced. No numbers beside them. Chip "even?" in each; "6 rows", "6 columns" on the right.
- **question** (4 lines): new prompt and chips. L2 highlights "6 by 6 grid", L3 "at least one side of even length" and the bracketed sentence, L4 the chips.
- **asked** (3 lines): question card and choices stay on top, smaller grid and notes below. L1 examples: one square (2,3,2,3), a block (1,4,1,3), the whole grid. L2 ruler ticks 1 to 6 along the bottom.
  L3 three pills "width even", "height even", "both" (block (1,3,1,5) for both).
- **try1**: as the parent.
- **sol1-widths** (5 lines): seven upright lines glow. A bar as wide as the block steps through its spots, one row lower each time (all spots stay countable, no ×n counter; the tally row gives the count); tally L3 width 6: 1, 5: 2, 4: 3; L4 width 3: 4, 2: 5, 1: 6.
  L5 `1 + 2 + 3 + 4 + 5 + 6 = 21 widths`, upright green bars step up the grid: chip `21 heights`.
- No sol1-parity scene (that one is about areas).
- **sol1-cases** (7 lines), the parent's two buckets: L1 `5 + 3 + 1 = 9 even widths`. L2 `9 × 21 = 189`. L3 bucket 2 header.
  L4 `6 + 4 + 2 = 12 odd widths`. L5 `9 even heights`, `12 × 9 = 108`. L6 `189 + 108`. L7 `= 297`, ✓ chip D.
- **sol2** (10 lines): L1 "all − both sides odd". L2 `21 × 21 = 441`. L3 "no even side = both sides odd". L4 lines 0–6: 0, 2, 4, 6 blue, 1, 3, 5 orange.
  L5, L6 as the parent (`3 − 0 = 3`, blue + orange). L7 `4 × 3 = 12 odd widths`. L8 `12 × 12 = 144`, level lines numbered and colored too. L9 `441 − 144 = 297`.
  L10 pill "at least one → count none".
- **traps** (7 lines), one card per choice:
  - L1 A 144: `12 × 12 = 144`, "both sides odd", tag "the ones we DON'T want".
  - L2 E 441: `21 × 21 = 441`, "every rectangle"; one 1 × 3 example in red.
  - L3–L5 B 225: L3 "6 lines?"; L4 `1 + 2 + 3 + 4 + 5 = 15 widths`, `15 × 15 = 225`; L5 a row of 6 squares with its 7 lines counted, both ends ringed. Strike.
  - L6–L7 C 288: `441 − 288 = 153 odd?`, then `12 × 12 = 144` in green, strike the 153.
- **variant** (2 lines), **try2**: a grid 7 columns wide, 3 rows tall.
- **variant-answer** (6 lines): L1 upright lines 0–7 numbered and colored, "4 blue", "4 orange", `4 × 4 = 16`. L2 level lines 0–3, `2 × 2 = 4`.
  L3 `16 × 4 = 64`. L4 `1 + 2 + … + 7 = 28`, `1 + 2 + 3 = 6`. L5 `28 × 6 = 168`, `168 − 64 =`. L6 `104`, chime.
- **recap** (3 lines): L1 card "at least one = all − none". L2 a blue and an orange line joined by a bracket, "odd". L3 `<SignOff text="Keep counting!" />`.

## Thumb
Hook **"Width or Height?"**. Figure: the 6 × 6 grid with one violet outline (0,2,0,3), its bottom and left sides thick, a "?" on each.
Not the parent's two-rectangle figure; no line colors, no counts.

## Title + thumb pair
"6×6 Grid: At Least One Even Side | AMC 8 Counting" + "Width or Height?": the condition in the title, the doubt in the thumb.
