# Build brief: 2026-12-28-domino-l-tiles-2x8

Question `amc_practice_amc10_mixed_template:c4-080` (level 5, no figure in the bank). Answer **D = 258** (index 3). Variant (2×7, every domino stands) answer **23**.
Parent: `2026-11-01-domino-tromino-2x6` (2×6, answer 53, choice C). Reuse its board, tile and table drawing.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, right edge x ~ 1880,
maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim, on the question card): "A \(2 \times 8\) board is to be covered, with no gaps or overlaps, by pieces of two kinds: \(1 \times 2\) dominoes (placed either way) and L-shaped pieces made of three squares (a \(2 \times 2\) square with one square removed, in any of its four turns). How many coverings are there?"
Choices: A \(34\), B \(117\), C \(234\), D \(258\), E \(280\).

## What differs from the parent
- Board 2×8, 16 squares; first-tile leftovers 2×7 and 2×6; zigzags 3 to **8** long; tables run to length 8, bumpy to 6.
- 53 is only a middle table value here, with no answer badge. The answer is 258, choice **D**.
- Traps are new (34, 117, 234, 280). Variant is new: no 2×2 squares, no 41. The voice says "L piece", so never write "tromino" on screen.
- No self-introduction, pauses are 5 s, sign-off is new.

## Conventions
- Board = 2 rows × n columns; (row, col), row 0 = TOP, col 0 = LEFT. Cell ~100 px for the 2×8 board (800 × 200 px), 45-55 px for mini boards.
- Dominoes green `#0cc281`, L pieces purple `#7b61ff`, each ONE outlined shape with a small inset. Pieces snap in cell-aligned, never overlapping, never half a cell off.
- "Standing" = one column, both rows. "Lying" = one row, two columns.
- Table: header "length", row "ways", working in KaTeX. "one shorter" and "two shorter" terms green, the zigzag part purple, with arrows from the cells used.
  The voice says "double two plus one plus one"; the screen always shows the brackets: `2\times(2+1+1)`.

## Not on screen too early
- 258, or a tick on D: not before sol1-table L11 (chips in question / try1 are plain). The length-8 cell is "?" until then.
- 117 as a table value: not before sol1-table L9. 53: not before L7. 20: not before L8. 44 and 88: not before L10.
- Variant: no 23 before variant-answer L6 (cell 7 is "?"). No original choice chips in variant, try2 or variant-answer.

## Scenes
- **intro**: L0 an empty 2×8 board from frame 0; dominoes snap in: standing, lying pair, lying pair, standing, lying pair (1+2+2+1+2 = 8 columns). Pill "dominoes only: 34 ways". L1 they clear, one L drops on (0,0),(1,0),(0,1); pill "with L pieces: ?".
- **question**: prompt card, empty board, a sample domino and L. L0-L1 highlight the spoken parts. L2 chips A, B, C as read. L3 chips D, E.
- **asked**: L0 labels 2 and 8, pill "16 squares". L1 domino in 2 positions, L in its 4 turns (2×2 box missing one corner each). L2 "each square exactly once"; small dominoes-only board with a check.
- **try1**: question card, board, chips, countdown.
- **sol1-cases** (main board left, case strip right):
  - L0 cell (0,0) pulses. L1 standing domino on col 0, cols 1-7 outlined, "2 × 7 left".
  - L2 lying domino (0,0)-(0,1). At (1,0) a ghost standing domino and a ghost L each get a red cross (they need a covered square). Then (1,0)-(1,1) snaps in, "2 × 6 left".
  - L3 good L's: (0,0),(1,0),(0,1) and (0,0),(1,0),(1,1). Bad L: (0,0),(0,1),(1,1); (1,0) flashes red, cross.
  - L4 take the first good L; bump cell is (1,1). Lying domino (1,1)-(1,2); the bump is now (0,2).
  - L5 closing L (0,2),(0,3),(1,3): a 4-long block, outlined.
  - L6 six mini zigzags, lengths 3 to 8 (3 per row, cell ~45 px). Length w: L (0,0),(1,0),(0,1); then w - 3 lying dominoes, number i = 0, 1, ... on columns 1+i, 2+i, bottom row for even i, top row for odd i; then the closing L = both cells of column w - 1 plus column w - 2 in the bottom row if w is odd, the top row if w is even. (`zigzag(w)` in verify.py checks these.)
  - L7 each flips top to bottom into its twin; "× 2" badge. Summary strip, stays: "standing → 1 shorter", "lying pair → 2 shorter", "zigzag (× 2) → 3 or more shorter".
- **sol1-table**: columns 0 to 8, cell 8 "?" outlined as the goal.
  - L0 a zigzag filling a 2×3 board, "nothing left = 1 way"; cell 0 = 1. L1 cell 1 = 1, cell 2 = 2 with minis.
  - L2 rule card, stays: "one shorter + two shorter + 2 × (zigzag leftovers)".
  - L3 `2 + 1 + 2\times 1 = 5`. L4 `5 + 2 + 2\times(1+1) = 11`. L5 `11 + 5 + 2\times(2+1+1) = 24`.
  - L6 `24 + 11 + 2\times(5+2+1+1)`, the bracket labelled 9 at the end of the line. L7 `24 + 11 + 18 = 53`.
  - L8 a third row "leftovers" under the table: lengths 3 to 6 show 1, 2, 4, 9; then `9 + 11 = 20` under length 7, arrow from cell 4 (11).
  - L9 `53 + 24 + 2\times 20 = 117`. L10 `20 + 24 = 44` under length 8, arrow from cell 5 (24); `2\times 44 = 88`.
  - L11 `117 + 53 + 88 = 258`; cell 8 = 258, chip D green, answer badge, chime.
- **sol2**:
  - L0 "flat" 2×4 beside "bumpy": 2×4 plus one cell to the LEFT of the top row. Label "bumpy 4 = 2 × 4 + 1 square".
  - L1 flat board: standing → flat 1 shorter, lying pair → flat 2 shorter; L (0,0),(1,0),(1,1) leaves (0,1) as the bump in front of columns 2 on: "bumpy, 2 shorter". L2 "× 2" (the other L gives the mirror board); rule `flat(n) = flat(n-1) + flat(n-2) + 2 × bumpy(n-2)`.
  - L3 lonely cell (0,-1) highlighted; lying domino (0,-1),(0,0); new bump (1,0), "bumpy, 1 shorter". L4 L (0,-1),(0,0),(1,0), "flat, 1 shorter"; rule `bumpy(m) = bumpy(m-1) + flat(m-1)`.
  - Two-row table: flat 1, 1, 2, 5, 11, 24, 53, 117, ? (lengths 0 to 8, copied from solution 1). L5 bumpy 1 = 1, bumpy 2 = `1 + 1 = 2`. L6 `2 + 2 = 4`, `4 + 5 = 9`. L7 `9 + 11 = 20`, `20 + 24 = 44`.
  - L8 `117 + 53 + 2\times 44 = 258`, check, chime. L9 pill "long boards → two short rules".
- **traps** (chips across the top, each turns red on its line):
  - L0 A: dominoes-only board and row 1, 2, 3, 5, 8, 13, 21, 34 for lengths 1 to 8. L1 B: the table cut after length 7, 117 circled.
  - L2 C: `2\times 117 = 234`, "+ 24" missing in red.
  - L3 the two sums stacked: length 8 `117 + 53 + 2\times 44`, length 7 `53 + 24 + 2\times 20`. The 53s match and fade; `2\times 44 - 2\times 20 = 2\times 24`; one 24 cancels the 24 below. Gain `= 117 + 24`, then `117 + 117 + 24 = 258`.
  - L4 E: 280 crossed; green "258 ✓ ✓".
- **variant**: L0 tray: standing domino, L in 4 turns; a lying domino crossed out. L1 empty 2×7 board and the card "Cover a 2 × 7 board with L pieces and dominoes, but every domino must stand up. How many ways?" **try2**: same, countdown.
- **variant-answer**: L0 case "lying pair" crossed. L1 bump cell (1,1) after the first good L: lying domino crossed, L (1,1),(1,2),(0,2) closes it; the twin beside it, "× 2".
  L2 rule card "one shorter + 2 × three shorter". Table 0 to 7: L3 1, 1, 1 and `1 + 2\times 1 = 3`. L4 `3 + 2\times 1 = 5`, `5 + 2\times 1 = 7`. L5 `7 + 2\times 3 = 13`. L6 `13 + 2\times 5 = 23`, chime.
- **recap**: L0 mini board, cell (0,0) highlighted, three arrows: standing / lying pair / zigzag × 2. L1 the table 1, 1, 2, 5, 11, 24, 53, 117, 258. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 34: dominoes only · B 117: the 2×7 board · C 234: 2 × 117, misses 24 · E 280: matches no count here, so only "too many" (invent no story).

## Thumb
Chip "AMC 10 Practice", hook **"How Many Ways?"** ("Ways?" red). Figure: an empty 2×8 board with one green domino and one purple L above it. No zigzag, no table, no numbers.

## As built
- Intro shows the full bank question card, the 2×8 board and the choice chips by about frame 150 (rule: question and choices by frame 240); question, asked, try1 reuse that card/board layout.
- Sol1 table has columns 0 to 8 and a "leftovers" row from L8; sol2 table has columns 0 to 8 (flat row copied from solution 1, bumpy 1 to 6).
- Traps: L3 stacks the length-8 and length-7 sums (53 matches 53, 2×44 − 2×20 = 2×24, gain = 117 + 24); L4 shows 117 + 117 + 24 = 258.
- Variant tray (standing domino, 4 L turns, crossed lying domino); table 0 to 7; answer 23 on the last line.
- All cues come from words.json (`wf`, throws if a phrase is missing). Thumb: empty 2×8 board, one domino, one L, "How Many Ways?".
