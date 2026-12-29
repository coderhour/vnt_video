# Build brief: 2026-12-24-four-squares-matching-neighbors

AMC 8-style, question `amc_practice_amc8_counting_template:c1-392` (difficulty 4). Answer **63** (choice C, index 2). Variant (5 colors) answer **365**.
Nearest video: `2026-11-30-three-color-board` (NEAR: another question, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths or areas in this
question, so nothing needs drawing off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, blue `#4a7cf6`, green `#2fb36b`; variant adds yellow `#f5b82e`, purple `#7b61ff`. Put the letter (R/B/G/Y/P) in every colored square.
Matching pair = a dark link across the shared side. Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "Each of the four squares in a \(2 \times 2\) grid is colored red, blue or green. How many colorings have at least one pair of squares that share a side and have the same color?"
Choices: A 18, B 57, C 63, D 72, E 78.

## Not on screen before its line
- 63 or a tick on C: sol1-total L3. 81: sol1-flip L2. 12: sol1-same L4. 6: sol1-diff L3. 18 as a count: sol1-total L1. 36 / 24: sol2 L5 / L7.
- 365: variant-answer L5. 80, 180, 260: L2, L3, L4.
- Before the pause: no words "opposite" or "none", no diagonal highlight as a method, no total.

## Shared visual
2x2 grid, cell 190 px, centered (960,430) up to try1; from sol1 on at (430,440), equations x 780 to 1880.
Squares TL, TR / BL, BR.

## Scenes
- intro: white grid, three paint cans; TL and TR flash the same color with a link, then clear.
- question: prompt card, grid, choice row on L4. L3 underlines "at least one" and "share a side".
- asked: L1 the four shared sides glow one after the other, counter to 4. L2 TL-BR joined by a dashed line with a grey "point only" tag. L3 a grid with one link, then a grid with two links, both ticked.
- sol1-flip: L1 two bins "some match" / "no match", the second lights up. L2 `3 x 3 x 3 x 3 = 81`. L3 `81 - no match`.
- sol1-same: L1 TL and BR glow. L2 both red, "3". L3 TR and BL flicker blue / green, "2", "2". L4 `3 x 2 x 2 = 12`.
- sol1-diff: L1 TL red "3", BR blue "2". L2 TR and BL turn green. L3 `3 x 2 x 1 = 6`.
- sol1-total: L1 `12 + 6 = 18`. L2 `81 - 18 = ?`. L3 `63`, chip C green.
- sol2: three columns "1 color / 2 colors / 3 colors". L2 three one-color mini grids, "3". L3 "3 pairs of colors", `2 x 2 x 2 x 2 = 16`.
  L4 four mini grids struck (RRRR, BBBB, two checkerboards), `16 - 2 - 2 = 12`. L5 `3 x 12 = 36`. L6 example: TL, TR red, BL blue, BR green, link on the reds.
  L7 `4 x 3 x 2 = 24`. L8 `3 + 36 + 24 = 63`.
- traps: one card per choice (below). variant: same white grid, five cans.
- variant-answer: L1 `5 x 5 x 5 x 5 = 625`. L2 TL = BR, `5 x 4 x 4 = 80`. L3 `5 x 4 x 3 x 3 = 180` (each other square loses two colors). L4 `80 + 180 = 260`, then `625 - 260 = ?`. L5 `365`.
- recap: L1 card "at least one = all - none". L2 SignOff "See you next time!" with a small calendar page.

## Traps
- 18 (A): the colorings with no match (opposite question).
- 57 (B): `81 - 24`, 24 = `3 x 2 x 2 x 2` around the grid TL, TR, BR, BL; L3 lights the side between BL and TL, the check it forgets.
- 78 (E): `81 - 3`, took away the one-color grids, which do have matches.
- 72 (D): `81 - 9`; but 12 colorings with matching diagonals have no matching neighbors, so 9 is too few.

## Thumb
Hook "How Many Have Twins?" (chip "AMC 8 Practice"). Figure: the 2x2 grid with TL and TR both red and a link between them, the bottom squares white with "?". No numbers.

## As built (differs from the plan above)
- Source: helpers copied from `2026-12-24-two-by-three-chance-coloring`. Choices are on screen from the start of `question` (pulse on L4).
- Solution 1 grid at (160,230), cell 200; right column = swatch rows (struck colors) with the count. sol1-diff keeps "(Case 1 gave 12)" on screen.
- sol2 L1 reworded for the voice ("Now let's check it a second way. Sort the matches by how many colors we use."). Card widths 530 / 680 / 590.
- B trap: an example coloring (R, B, G, R around the grid) shows the last square matching the first, red link.
- Y is written in dark ink on yellow. Recap calendar page says "365 days" beside the sign-off.
- After review: sol2 opens on "Is it really 63?" with one example grid; the three cards come in on "sort". Trap cards A and E stay until the next choice's
  number is said; B and D first show `81 - ? = 57` / `81 - ? = 72`. Recap opens with "Big idea" and the matching grid.
