# Build brief: 2026-12-24-domino-on-shaded-pair

AMC 8-style, question `amc_practice_amc8_counting_template:c1-816` (difficulty 4). Answer **4** (choice C, index 2). Variant (2x7 board, top squares 4 and 5 shaded) answer **6**.
Nearest video: `2026-12-21-standing-dominoes-apart` (NEAR: another question; its domino drawing helpers can be reused). Sibling: `2026-12-24-exactly-three-standing`.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. Unit squares only, no
lengths to compare, so nothing needs drawing off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Standing domino green `#0cc281`, lying domino violet `#7b61ff`, the shaded pair `#d9d9d9` (its domino: violet with a grey outline). Rounded rects inset 6 px.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "The \(2 \times 6\) board shown is covered with \(1 \times 2\) dominoes, with no gaps or overlaps. In how many coverings is the shaded pair of squares covered by one domino?"
Choices: A 2, B 3, C 4, D 5, E 8.

## Not on screen before its line
- 4 as a count or a tick on C: sol1-total L2. The second domino under the shaded one: sol1-under L5. The two side blocks: sol1-sides L1. 6 as an answer: variant-answer L8 (the "2 x 6" label is only in the question).
- Before the pause: only the board, the shading and the one domino on it. No column numbers.

## Shared visual
Board 2 rows x 6 columns, cell 130 px, centered (960,380); columns 3 and 4 of the top row shaded (bank figure). From sol1 on at y 150 to 410, equations below, y 520 to 820.

## Scenes
- intro: the board, a violet domino drops onto the shaded pair. question: prompt card, board, choice row on L5; the shading pulses on L3 and L4.
- asked: L1 the domino on the shaded pair locks (small padlock). L2 the ten open squares pulse.
- sol1-under: L1 the square at bottom row, column 3 glows. L2 a ghost standing domino bounces off; ghost lying dominoes left and right. L3 it lies on bottom columns 2 and 3;
  the three squares left (both of column 1, top of column 2) glow, "3 squares". L4 "3 is odd", red, struck. L5 it moves to bottom columns 3 and 4, glow (aha beat).
- sol1-sides: L1 the two 2x2 blocks outlined. L2 left block: two standing, then two lying, "2". L3 right block, "2", a times sign between them.
- sol1-total: L1 `2 x 2 = ?`. L2 `4`, chip C green.
- sol2: four mini boards in a 2x2 layout, filled on L2 to L5 with counters 1 to 4 (standing/standing, standing/lying, lying/standing, lying/lying).
- traps: one card per choice (below).
- variant: 2x7 board, cell 120, top columns 4 and 5 shaded, domino on it.
- variant-answer: L1 the bottom square of column 5 glows. L2 its domino goes right to column 6; both of column 7 and the top of column 6 glow, red. L3 it moves under the shaded one.
  L4 right block "2", left block 2x3 outlined. L5 one standing in column 1, then the 2x2 block both ways, "2". L6 a lying pair in columns 1 and 2, then one standing, "2 + 1 = 3". L7 `3 x 2 = ?`. L8 `6`.
- recap: L1 the board: middle first, then both sides. L2 SignOff "Bye for now!".

## Traps
- 2 (A): one side only. 3 (B): standing/lying and lying/standing taken as one; show both side by side with a mirror line.
- 5 (D): coverings of a 2x4 board. L5: the one with a lying domino across the join (standing, lying pair, standing), then the middle columns push the sides apart.
- 8 (E): `2 x 2 x 2`, the middle given two ways.

## Thumb
Hook "What Goes Around It?" (chip "AMC 8 Practice"). Figure: the 2x6 board with one violet domino on the shaded pair, the rest empty. No second domino, no numbers.
