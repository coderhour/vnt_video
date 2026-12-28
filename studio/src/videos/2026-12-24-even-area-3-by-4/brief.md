# Build brief: 2026-12-24-even-area-3-by-4

Question `amc_practice_amc8_geometry_template:c1-912`. Answer **36** (choice C, index 2). Variant (2 rows × 5 columns): **27**.
Parent: `2026-11-29-even-area-rectangles` (4 by 4 grid there, 3 rows × 4 columns here). `narration.json` and `verify.py` are the contract.
Prompt (verbatim): "In a grid of \(3\) rows and \(4\) columns of unit squares, how many rectangles have an even area? (A square counts as a rectangle.)"
Choices: A 24, B 30, C 36, D 40, E 60.

## Figure
- 4 columns wide, 3 rows tall. Rectangle = (left, right, bottom, top) grid lines, numbered 0 up from the left / from the bottom. Line numbers (L1…) are 1-based inside a scene.
- The parent's `Grid` takes one size `n` (square grid): give it `cols` and `rows`. Its line numbers and colors exist for upright lines only: add level ones.
- A plain unit grid has no labelled lengths, so nothing acts as a ruler; every cell is an equal square. Counting many copies: ONE rectangle or bracket steps from line to line with faint ghosts and a ×n counter, never a mesh, never a non-grid state.
- Colors as the parent: even lines blue `#3b82f6`, odd lines orange `#f59e0b`, from sol2 L4 on.

## Must not be on screen early
- Before the pause: only 3, 4, 1, 2, 4, 6 (asked L3) and the choices; no line numbers or line colors, no tallies.
- `24` as a result on sol1-cases L2; `24 + 12` without a result on L6; `36`, the green chip C and the chime on L7 only.
- Variant and try2: only the 2 × 5 grid and its question. `27` on the last line of variant-answer only.

## Scenes (parent scene → what changes)
- **intro**: the grid; a violet (0,2,0,3) and then an amber (3,4,0,3) rectangle are traced, each with a "?" tag. Chip "even or odd?".
- **question** (4 lines): new prompt and chips. L2 highlights "3 rows and 4 columns", L3 "even area" and the bracketed sentence, L4 pulses the chips.
- **asked** (3 lines): L1 (new) examples: one square (1,2,1,2), a block (0,2,0,2), the whole grid. L2, L3 = parent L1, L2; block (0,3,0,2). Question card and choices stay up.
- **try1**: as the parent.
- **sol1-widths** (5 lines): L1–L3 as the parent (five upright lines; tally width 4: 1, 3: 2, 2: 3, 1: 4). L4 `1 + 2 + 3 + 4 = 10 widths`; the 3 rows glow.
  L5 a second tally at the left edge, bracket stepping upward: height 3: 1, height 2: 2, height 1: 3, `6 heights`.
- **sol1-parity** (2 lines): as the parent, plus a "10 widths, 6 heights" chip.
- **sol1-cases** (7 lines), the parent's two buckets: L1 `3 + 1 = 4 even widths`. L2 `4 × 6 = 24`. L3 bucket 2 header. L4 `4 + 2 = 6 odd widths`.
  L5 "height 2: 2 spots", `6 × 2 = 12`. L6 `24 + 12`. L7 `= 36`, ✓ chip C.
- **sol2** (11 lines): L1–L7 as the parent, except L2 `10 × 6 = 60`. L8 (new) level lines 0–3 get numbers and colors; 0, 2 blue, 1, 3 orange;
  `2 × 2 = 4 odd heights`. L9 `6 × 4 = 24 odd`. L10 `60 − 24 = 36`. L11 "when to use it" pill.
  The "blue + orange → odd" chip sits under the grid and stays through L8.
- **traps** (5 lines), one card per choice (2 × 2; both A stories share card A):
  - L1 A 24: `6 × 4 = 24`, "the ODD ones", tag "we want EVEN".
  - L2 A 24 again: case one alone, "`+ 12` missing" tag.
  - L3 B 30: `60 ÷ 2 = 30`, "half and half?"; then `24 of 60 are odd`. Strike.
  - L4 D 40: `60 − 40 = 20 odd?` struck, `6 × 4 = 24` green.
  - L5 E 60: `10 × 6 = 60`, "every rectangle"; one odd example (0,1,0,3) in red.
- **variant** (2 lines), **try2**: a grid 5 columns wide, 2 rows tall.
- **variant-answer** (5 lines): L1 upright lines 0–5 numbered and colored, "3 blue", "3 orange", `3 × 3 = 9 odd widths`. L2 height 1: 2 spots, `9 × 2 = 18 odd`.
  L3 `1 + 2 + 3 + 4 + 5 = 15`. L4 (reworded: "The heights fit one plus two, so three ways.") `1 + 2 = 3 heights`, `15 × 3 = 45`, `45 − 18 =`. L5 `27`, chime.
- **recap** (3 lines): as the parent, `<SignOff text="Happy rectangle hunting!" />`.

## Thumb
Hook **"Which Rectangles?"**. Figure: the 3-row, 4-column grid with the two traced rectangles of the intro, "?" tags, no numbers.
Don't copy the parent's 4 × 4 grid; no line colors (the method), no counts.

## Title + thumb pair
"Even Areas in a 3×4 Grid: How Many? | AMC 8 Counting" + "Which Rectangles?": grid and condition in the title, the doubt in the thumb.
