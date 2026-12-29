# Build brief: 2026-12-24-point-over-slanted-mirror

Answer **(1, 6)** (index 1, choice B). Variant (reflect (3, 7) over y = x − 2) answer **(9, 1)**.
NEAR; nearest `2026-11-19-circle-touches-axes`: a different problem, only stock lines reused. All scenes are new.

Question `amc_practice_amc8_geometry_template:c1-991` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "Point \((5,2)\) is reflected across the line \(y=x+1\). Where does it land?"
Choices in order: \((1,4)\), \((1,6)\), \((2,5)\), \((3,4)\), \((3,6)\). The bank has no figure.

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat.
- Points are always written (x, y). Never write a point's name with a letter A–E (those are choices).

## Not on screen before
- Grid, axis numbers, or the point on a grid: sol1-walk L1 (a grid lets the viewer count to the answer). (3, 4) as the meeting point: sol1-land L2. (1, 6) singled out: sol1-land L5.
- Variant grid: variant-answer L1. (9, 1): variant-answer L5.

## Off-scale opening sketch (intro to try1)
No grid, no axes numbers: a slanted mirror line from (560, 640) to (1160, 340) px (clearly flatter than 45°) and one dot at (1060, 620) labelled (5, 2). A "?" bubble floats at the top right, NOT where the image belongs. Small tag "not to scale".

## Shared visual: the grid
Grid 0 to 7 both ways, 1 unit = 90 px, origin at (300, 800) px, so it fills x 300–930, y 170–800. Mirror y = x + 1 from (0, 1) to (6, 7), violet, with a glassy shimmer. Our point: green dot at (5, 2). Right panel x 1040–1860 holds text rows.

## Scenes
- intro: opening sketch; the dot shines a faint ray at the mirror, "?" pulses.
- question: L2 prompt card, "(5, 2)" and "y = x + 1" highlighted; L3 "Where does it land?"; L4 five chips.
- asked: L1 row "height = across + 1". L2 a small loose stair icon "1 across, 1 up" (not on the sketch). L3 "?" on the far side.
- sol1-walk: the grid draws in. L1 a dotted path to the mirror, then an equal one past it (short generic arrows, no end point). L2 right-angle mark. L3 one grid square with its mirror diagonal lit (use the square from (1, 2) to (2, 3), away from the path, so it does not give (3, 4) away). L4 its other diagonal, right-angle mark; our dot at (5, 2) pulses under the mirror, arrow "1 left, 1 up".
- sol1-land: L1 hop to (4, 3), pill "3 ≠ 4 + 1". L2 hop to (3, 4), pill "4 = 3 + 1", mirror flashes. L3 counter "2 steps there, 2 steps past". L4 hop to (2, 5). L5 hop to **(1, 6)**, chip B ✓.
- sol2: same grid, path faded. L1 a vertical dashed line up from (5, 2). L2 it hits the mirror at (5, 6), "5 + 1 = 6". L3 brace "4 down". L4 the 45° angle marks: mirror to vertical, mirror to horizontal, both the same. L5 the 4-long segment swings over the mirror to lie flat from (5, 6) to (1, 6). L6 tip card.
- traps: grid with the mirror; each wrong point as a red dot. L1 (3, 4) on the mirror, "halfway". L2 dashed line y = x appears, (2, 5) is the image over it. L3 the gap of 1 between y = x and y = x + 1, small arrow "1 more step". L4 (2, 5) → (1, 4), "−1, −1". L5 halfway dot (3, 3), "3 ≠ 3 + 1". L6 arrow (5, 2) → (3, 6), "2 left, 4 up", crossed right-angle mark.
- variant: card "Reflect (3, 7) across y = x − 2". No grid.
- variant-answer: grid 0 to 10 across, 0 to 8 up, 1 unit = 75 px. Mirror y = x − 2 from (2, 0) to (10, 8). L1 "height = across − 2", dot (3, 7). L2 arrow "1 right, 1 down". L3 three hops. L4 two more hops. L5 **(9, 1)**.
- recap: L1 path icon with right-angle mark and equal ticks. L2 the halfway dot on the mirror, ✓. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
(3, 4) = the halfway point; (2, 5) = mirror y = x used instead; (1, 4) = swapped, then −1 from both; (3, 6) = no natural slip, the path is not square to the mirror.

## Thumb
Hook "Flip This Point" (red "Flip"). Never mention a swap here: it would rule out choice C. Figure: the off-scale sketch, slanted glassy mirror, dot (5, 2), big "?" on the other side. No grid, no other coordinates.

## As built
- Coordinates of path points are written in a right-panel trail (no labels on the grid); trap dots are unlabelled red dots, their choice chips sit in the panel.
- sol1-walk L1–L2: the walk-in / walk-out picture is a generic schematic in the right panel (no grid point), L3–L4 use the grid square (1,2)–(2,3).
- sol2 L4: a short flat stub at (5, 6), two 45° arcs and the labels "flat" / "upright"; L5 swings the 4-long segment from (5, 2) to (1, 6).
- Recap: the same schematic, centred, with "right angle", "same distance" and "halfway point = on the mirror".
- Thumb: "Flip This Point", slanted glassy mirror, dot (5, 2), red "?".
- After review: grids sit 10 px higher (origin y 790); path arrows stop at the edge of their dots; "1 left, 1 up" stays through sol1-land L2; sol2 L6 card adds "up → right" (true for the variant's mirror as well); each trap result holds until the next trap's first number.
