# Build brief: 2026-12-28-count-pairs-77-divides

Question `amc_practice_amc10_number_theory_template:c4-049` (level 4). Answer **C = 273** (index 2). Variant (divisible by 15, 0 to 14) answer **45**.
Parent: `2026-12-15-pairs-divisible-by-65`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ordered pairs \((x,y)\) of integers with \(0\le x,y\le76\) have \(x^2-y^2\) divisible by \(77\)?"
Choices: A \(154\), B \(231\), C \(273\), D \(299\), E \(462\).

## What differs from the parent
- x² − y² (a difference), not a² + b². Modulus 77 = 7 × 11, letters x and y, range 0 to 76 = exactly ONE block: no 2 × 2 blocks scene, no "times 4".
- The per-prime count comes from (x − y)(x + y): "same" cells (green) and "opposite" cells (purple). No tables of square remainders, no lucky-square fact.
- Solution 2 uses x = 2 with partners 2, 75, 9, 68 (no magic multipliers), 4 rows with different counts. Traps, variant and intro are new.

## Not on screen too early
- 273 or a tick on C: not before sol1-glue L4 (from the words after the pause). In sol2-count the total 273 appears only on L5.
- 13 not before sol1-seven L5; 21 not before sol1-eleven L2; `13 × 21` not before sol1-glue L4.
- The split `7 × 11` not before sol1-split. The words "same / opposite" not before sol1-seven L2.
- No picture of all the good pairs on a 77 × 77 grid before sol1-glue L4 (none is needed).
- 45 not before variant-sol L3; 5 and 9 only on L1 and L2.

## Grids
Columns = remainder of x (left to right 0, 1, 2, ...), rows = remainder of y (top to bottom 0, 1, 2, ...), headers printed, axes labelled x and y.
- 7 × 7: top-left corner (200, 200), cell 84 px, so it ends at (768, 788); centre of (x, y) = (222 + 84x, 242 + 84y).
  Same (green): (0,0) (1,1) (2,2) (3,3) (4,4) (5,5) (6,6). Opposite (purple): (1,6) (2,5) (3,4) (4,3) (5,2) (6,1).
- 11 × 11: top-left corner (200, 200), cell 54 px, ends at (774, 794); centre = (207 + 54x, 227 + 54y).
  Same: (r, r) for r = 0..10. Opposite: (r, 11 − r) for r = 1..10.
The purple line is NOT the corner-to-corner diagonal: it starts one row or column in, because the headers start at 0. Never light (0,0) in purple.
Colours: same green `#21c45d`, opposite purple `#7b61ff`, traps red `#ef4343`. Work rows sit in the right panel, x 860 to 1840.

## Scenes
- **intro** (figure from frame 0): a 9 × 9 square of tiles with a 2 × 2 corner lifted out, `9² − 2² = 77` completes as spoken. Chip "(9, 2)" stays.
- **question**: L0 card slides in, header only. L1 `0 ≤ x, y ≤ 76`. L2 the full prompt. L3 choices A, B, C as read. L4 choices D, E. All neutral.
- **name**: shared name beat, card stays.
- **asked**: L0 chips `(9, 2) ≠ (2, 9)`. L1 number line of multiples `−77, 0, 77` with three small examples: `2² − 9² = −77`, `5² − 5² = 0`, `9² − 2² = 77`. L2 `77 × 77 = 5,929 pairs`.
- **try1**: pause card with the question.
- **sol1-split**: L0 `77 = 7 × 11`, "no common factor". L1 `77 | N` exactly when `7 | N` and `11 | N`. L2 `(x + 7)² = x² + 14x + 49`, `14x + 49` marked "multiple of 7", note "same for y, same for 11".
- **sol1-seven**: L0 `x² − y² = (x − y)(x + y)`. L1 `7 | (x − y)(x + y)` splits into `7 | x − y` or `7 | x + y` ("or both"). L2 the empty 7 × 7 grid fills its 7 green cells, tag "same: 7".
  L3 row `remainders add to 7, or both are 0`, outline (0,0) as already green. L4 the 6 purple cells one by one from (1,6), (2,5); tag "opposite: 6 new". L5 `7 + 6 = 13`, "13 of 49".
- **sol1-eleven**: L0 11 × 11 grid with `11 | x − y` or `11 | x + y`. L1 11 green cells, then 10 purple starting with (1,10). L2 `11 + 10 = 21`, "21 of 121".
- **sol1-glue**: L0 number 9 -> "remainder 2 by 7, remainder 9 by 11". L1 table of 7 rows × 11 columns, numbers 0 to 76 drop in, one per box, "77 numbers, 77 boxes".
  L2 two numbers trying one box: "difference would be 77 or more", but 0 to 76 are at most 76 apart. L3 both grids small, side by side, one lit cell in each joined by a line:
  7-cell (2,2) and 11-cell (9,2) -> the pair x = 9, y = 2. L4 `13 × 21 = 273`, answer chip, C green.
- **sol2-mix**: L0 "fix x, find y". L1 `x = 2`; column "by 7": `2` (same, green), `5` (opposite, purple). L2 column "by 11": `2` (same), `9` (opposite).
  L3 empty 2 × 2 table (rows by 7: same, opposite; columns by 11: same, opposite), "2 × 2 = 4". L4 same/same -> 2, opposite/opposite -> 75.
  L5 same by 7, opposite by 11 -> 9; opposite by 7, same by 11 -> 68. L6 ring the 9, the `9² − 2² = 77` tiles return small.
- **sol2-count**: table (kind of x | how many | partners each | pairs), one row per step. L0 "77 values" and row `0 | 1 | 1 | 1`. L1 row "multiples of 7 only", 10 values: 7, 14, ..., 70; side note `by 7: 0 is its own opposite`.
  L2 partners 2, `10 × 2 = 20` (example x = 7: y = 7, 70). L3 row "multiples of 11 only", 11, 22, ..., 66, `6 × 2 = 12` (example x = 11: y = 11, 66).
  L4 `77 − 1 − 10 − 6 = 60`, `60 × 4 = 240`. L5 `240 + 20 + 12 + 1 = 273`. L6 badges "see the pairs" / "double-check".
- **traps** (red cards): L0 A `77 × 2 = 154`. L1 on A's card: for x = 2 the partners 2 and 75 are kept, 9 and 68 are greyed as "missed". L2 B `77 × 3 = 231`, "partners per x: 1, 2 or 4". L3 D `13 × 23 = 299`, `23 = 1 + 11 × 2`.
  L4 `1 + 10 × 2 = 21`, the ten nonzero remainders 1 to 10 listed. L5 E `77 × 6 = 462`, "most: 4".
- **variant**: card `0 ≤ x, y ≤ 14`, `x² − y²` divisible by 15. **try2**: pause card with the variant.
- **variant-sol**: L0 `15 = 3 × 5`. L1 3 × 3 grid, green (0,0) (1,1) (2,2), purple (1,2) (2,1), `3 + 2 = 5`. L2 5 × 5 grid, green (r, r), purple (1,4) (2,3) (3,2) (4,1), `5 + 4 = 9`. L3 `5 × 9 = 45`, chime.
- **recap**: L0 three steps: split, count good cells, multiply. L1 chip (9, 2): "same by 7, opposite by 11". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 154: only y = x and its opposite (it also counts (0, 0) twice; the true count of that kind is 153) · B 231: three partners each, no x has three · D 299: 11 nonzero remainders by 11 instead of 10 · E 462: six partners each, the most is four.
The bank has no trap notes: these are "what you'd get if" stories, keep that wording on the cards.

## Thumb
Chip "AMC 10 Practice", hook **"What Else Works?"** ("Works?" red). Figure: the 9 × 9 tile square with the 2 × 2 corner lifted out, labels `9²` and `2²`. No remainder grid, no 7 × 11, no 273, no choices.
Title "Count the Pairs: 77 Divides x² − y² | AMC 10 Number Theory" beat "9² − 2² = 77. How Many More? | AMC 10 Number Theory", which hides that multiples of 77 count.

## As built
Scenes follow the plan; differences: `asked` and the pauses show a wrapped question card + choices (the number line and `77 × 77 = 5,929` sit below/right); the `x →` label sits right of the grid header (clear of the chapter pill); sol1-glue's 7 × 11 table uses 66 px cells (TX 170, TY 370) and the choices row appears with the two small grids; sol2-count keeps `77 − 1 − 10 − 6 = 60` as a note under the table (the cell just says 60); sol2-mix table sits at x 930 to 1650. Thumb: 9 × 9 tiles, 2 × 2 corner lifted, labels 9² and 2².
After review: question card and all choices show from the start (each choice is ringed as it is read); grids start at x 200 with the work rows at x 900; sol1-glue L3 spells out how the two cells give x = 9, y = 2; sol2-mix checks 75 and 68.
