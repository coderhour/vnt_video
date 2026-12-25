# Build brief: 2026-12-24-eight-squares-black-apart

AMC 8-style, question `amc_practice_amc8_counting_template:c1-709` (difficulty 4). Answer **41** (choice C, index 2). Variant (2x5 grid) answer **99**.
Nearest video: `2026-11-17-grid-no-touching-squares` (NEAR: another question). Sibling: `2026-12-24-six-squares-black-white` (2x3, by number of blacks).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing needs drawing off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Black squares `#333333`, white squares `#ffffff` with a `#333` border. "Ends in white" = green `#0cc281`, "ends with a black" = violet `#7b61ff`.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A \(2\)-by-\(4\) grid has \(8\) unit squares. Each square is painted black or white, and no two black squares may share a side. How many ways can the grid be painted?"
Choices: A 34, B 40, C 41, D 49, E 81.

## Not on screen before its line
- 41 or a tick on C: sol1-total L2. 7: sol1-grow L1. 17: sol1-grow L4. 49: sol2 L2 (only as a choice before). 99: variant-answer L5; 51, 48: L3.
- Before the pause: no column cards, no cut line, no count.

## Shared visual
Grid 2 rows x 4 columns, cell 150 px, centered (960,400) up to try1. From sol1 on: grid at top (y 130 to 390, cell 130), and under it a table
"columns | ends in white | ends with a black | all", rows 1 to 4, filled as spoken.

## Scenes
- intro: white grid, a brush. question: prompt card, grid, choice row on L5.
- asked: L1 two side by side blacks, then two stacked, both struck. L2 two blacks corner to corner ticked, then the all-white grid ticked.
- sol1-column: L1 only column 1 visible. L2 three column cards W, T, B; both black struck. L3 "3"; table row 1: 1, 2, all 3.
- sol1-next: L1 W with arrows to W, T, B, "3". L2 T with arrows to W, B, "2". L3 B with arrows to W, T, "2".
- sol1-grow: L1 `1 x 3 + 2 x 2 = 7`, seven small two-column pictures. L2 the three ending white turn green, "3" (one per one-column painting). L3 "4" violet; row 2 full.
  L4 `3 x 3 = 9`, `4 x 2 = 8`, `9 + 8 = 17`. L5 row 3: 7 and 10; an arrow from "all 7" of row 2 to the 7.
- sol1-total: L1 `7 x 3 = 21`, `10 x 2 = 20`, `21 + 20 = ?`. L2 `41`, chip C green.
- sol2: L1 a dashed cut between columns 2 and 3, the halves slide apart. L2 `7 x 7 = 49`. L3 blacks on both sides of the cut in the top row, flash red.
  L4 the left block with black at its top right: column 1 cycles white / black on the bottom, "2". L5 the same for the right block, "2", `2 x 2 = 4`, then `4 + 4 = 8`. L6 both rows of the cut black at once, struck. L7 `49 - 8 = 41`.
- traps: one card per choice (below). variant: the grid grows a fifth column.
- variant-answer: table row 4 shows 17 (L1) and 24 (L2). L3 `17 x 3 = 51`, `24 x 2 = 48`. L4 `51 + 48 = ?`. L5 `99`.
- recap: L1 the grid builds column by column. L2 SignOff "Happy painting!".

## Traps
- 81 (E): `3 x 3 x 3 x 3`, rule checked inside columns only. 49 (D): `7 x 7`, the cut not checked.
- 40 (B): all-white left out. 34 (A): `17 x 2`, last column always two choices.

## Thumb
Hook "One Rule, How Many?" (chip "AMC 8 Practice"). Figure: the 2x4 grid, two black squares corner to corner on the left, "?" in the rest. No cut line, no numbers.
