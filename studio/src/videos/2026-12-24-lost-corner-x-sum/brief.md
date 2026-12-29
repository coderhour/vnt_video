# Build brief: 2026-12-24-lost-corner-x-sum

Answer **9** (index 2, choice C). Variant ((2, 1), (8, 3), (5, 9), sum of the y's) answer **13**.
NEAR, nothing to reuse from the hints. Sibling `2026-12-24-three-fourth-corners` (same setup, asks for an area) has a similar grid scene: keep the look, not its numbers.

Question `amc_practice_amc8_geometry_template:c1-845` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "The points \((1, 2)\), \((5, 3)\) and \((3, 7)\) are three corners of a parallelogram. There are three different places the fourth corner could be. What is the sum of their \(x\)-coordinates?"
Choices in order: \(3\), \(7\), \(9\), \(12\), \(18\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at('recap', 2, 0.1)} …>`.

## Not on screen before
- Any fourth corner, any finished parallelogram, a coordinate grid: sol1-steps. 9 as a result: sol1-sum L4.
- "+ + −", "one copy of each": sol2. Variant's new corners: variant-answer L4; 13: variant-answer L3.

## Shared figure
Before the pause: a SKETCH, no axes, no grid, tag "not to scale": P (300, 620), Q (900, 560), R (860, 240) as dots with coordinate labels (off-scale, asserted in verify.py).
After the pause: a coordinate grid at the left, x from −2 to 8, y from −3 to 9, unit 62 px. P (1, 2) green, Q (5, 3) violet, R (3, 7) orange.
Fourth corners: (7, 8) across from P, (−1, 6) across from Q, (3, −2) across from R. Right column (x > 1050) holds the working.

## Scenes
- intro: the sketch's three dots and a "?" dot that drifts around, never resting where a real corner would be.
- question: L2 coordinates appear one by one; L3 three "?" dots in a side tray (not placed); L4 "sum of x = ?"; L5 chips.
- asked: L1 labels P, Q, R; the first number of each pair lights. L2 each letter pulses with "across from ?".
- sol1-steps: L1 a generic parallelogram, equal arrows on opposite sides. L2 the grid appears; arrows P→Q (4 right, 1 up), P→R (2 right, 5 up). L3 the P→R arrow slides so that it starts at Q. L4 it lands on (7, 8), parallelogram P, Q, (7, 8), R fills. L5 the Q→P arrow slides to R, lands on (−1, 6), parallelogram fills. L6 the R→P arrow slides to Q, lands on (3, −2), parallelogram fills. Each parallelogram fades to an outline before the next.
- sol1-sum: L1 P, Q, R ticked one by one, each with its spot. L2 the x's 7, −1, 3 lift out of the labels into a row "7 + (−1) + 3". L3 "7 − 1 = 6", then "6 + 3 = ?". L4 **9**, chip ✓.
- sol2: L1 generic parallelogram, both diagonals, middle dot. L2 "x + x" on one diagonal = "x + x" on the other. L3 card "missing x = neighbor + neighbor − across". L4 row "5 + 3 − 1 = 7". L5 a 3 × 3 board: rows = across from P / Q / R, columns = 1, 5, 3; signs +, + and − (P row: −1 +5 +3; Q row: +1 −5 +3; R row: +1 +5 −3). L6 in each column one + and the − cancel, one copy stays. L7 "1 + 5 + 3 = 9". L8 "when to pick" card.
- traps: L1 **7** only spot (7, 8) lit. L2 **3** only spot (3, −2) lit. L3 **12** the y's lit, "8 + 6 − 2". L4 **18** the board of sol2 with every − cell empty (don't show the unspoken row totals).
- variant: sketch dots with (2, 1), (8, 3), (5, 9), no grid, "sum of y = ?".
- variant-answer: L1 the same board for y, columns 1, 3, 9. L2 "1 + 3 + 9 = ?". L3 **13**. L4 grid x −2 to 12, y −6 to 12 (unit 42 px), three spots (11, 11), (−1, 7), (5, −5). L5 "11 + 7 − 5 = 13".
- recap: L1 the grid with all three spots; L2 the two x rows "7 − 1 + 3" and "1 + 5 + 3", equals sign between; L3 sign-off "Have fun!".

## Traps in one line
3 and 7 = one spot's x only; 12 = the y's; 18 = neighbors added, across never subtracted.

## Thumb
Hook "It Has 3 Homes?" (red "3 Homes?"). Figure: the sketch's three labelled dots and three small "?" marks in a tray. No placed fourth corner, no sum.

## As built
Question/asked/pause sketches sit at y 580–790 (choices row at y 430). Grid G1 unit 60 (x0 160, top 120), variant grid unit 40. sol1-steps: the copied step grows from the start corner as a dashed arrow (no slide), dot edge to dot edge; right column rows (P/Q/R across) read "(5, 3) 2 right, 5 up → (7, 8)". Board (rows across P/Q/R, columns = x's) drawn by `Board`; sol2 L1 diagonals use x-dots, L3 labels the corners neighbor / across / missing. traps L3 shows "8 + 6 − 2" (no "= 12"). variant-answer L1–L3 keeps the sketch with P, Q, R at the left. Thumb as briefed.
