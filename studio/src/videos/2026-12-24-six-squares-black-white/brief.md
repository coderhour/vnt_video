# Build brief: 2026-12-24-six-squares-black-white

AMC 8-style, question `amc_practice_amc8_mock_test_template:c1-022` (difficulty 4). Answer **17** (choice C, index 2). Variant (bottom right square cut off) answer **12**.
Nearest video: `2026-12-01-two-black-every-block` (NEAR: another question). Sibling: `2026-12-24-eight-squares-black-apart` (2x4, built column by column).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing needs drawing off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Black squares `#333333`, white squares `#ffffff` with a `#333` border. Traps use error `#ef4343`, right answers `#21c45d`, method accent `#7b61ff`.
Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A grid has 2 rows and 3 columns of squares. Each square is colored black or white, and no two black squares may share a side. How many different colorings are possible? (Coloring every square white counts.)"
Choices: A 13, B 16, C 17, D 18, E 21.

## Not on screen before its line
- 17 or a tick on C: sol1-total L2. Case counts 1, 6, 8, 2: sol1-few L2, L3, sol1-two L5, sol1-three L2. Side-column options: sol2 L2. 12: variant-answer L6.
- Before the pause: no list by number of blacks, no highlighted middle column.

## Shared visual
Grid 2 rows x 3 columns, cell 160 px, centered (960,420) up to try1; from sol1 on at (430,430), a case table at x 860 to 1880.

## Scenes
- intro: white grid, two squares blink black at opposite corners. question: prompt card, grid, choice row on L5; L4 all-white grid with a tick.
- asked: L1 two side by side blacks, then two stacked, both struck. L2 top left and bottom middle black, ticked.
- sol1-few: table rows "0 black", "1 black". L2 "1". L3 one black square steps through the six spots, counter to 6.
- sol1-two: L1 `6 x 5 = 30`. L2 `30 / 2 = 15`. L3 the four side by side pairs slide past, "4". L4 the three stacked pairs, "3", `4 + 3 = 7`. L5 `15 - 7 = 8`, row "2 black: 8".
- sol1-three: L1 the columns outlined, one black each. L2 the two patterns, row "3 black: 2". L3 a fourth black finds no column, "4 or more" struck.
- sol1-total: L1 `1 + 6 + 8 + 2 = ?`. L2 `17`, chip C green.
- sol2: L1 middle column glows, arrows to both sides. L2 the three column types as cards. L3 `3 x 3 = 9`. L4 middle black on top, side tops locked. L5 `2 x 2 = 4`. L6 mirrored, `4`. L7 `9 + 4 + 4 = 17`.
- traps: one card per choice (below).
- variant: the grid with the bottom right square falling off (five squares).
- variant-answer: L2 `3 x 2 = 6`. L3 `2 x 1 = 2`. L4 `2 x 2 = 4`. L5 `6 + 2 + 4 = ?`. L6 `12`.
- recap: L1 the case table. L2 the all-white grid, then SignOff "Keep that pencil moving!".

## Traps
- 16 (B): all-white left out. 18 (D): all-white counted twice.
- 13 (A): `1 + 6 + 4 + 2`, only the four corner-touching pairs; the four missed pairs sit in the two outer columns (same row or opposite rows).
- 21 (E): `1 + 6 + 12 + 2`, took away only the 3 stacked pairs from 15.

## Thumb
Hook "Which Ones Are Legal?" (chip "AMC 8 Practice"). Figure: the 2x3 grid with top left black and "?" in the square to its right. No numbers.
