# Build brief: 2026-12-28-right-angles-on-nine-points

Question `amc_practice_amc10_mock_test_template:c1-578` (AMC 10, level 4). Answer **E = 44** (`correct_index` 4). Variant (x in 0..2, y in 0..1, six dots) answer **14**.
Parent (same count, other choices): `2026-12-14-nine-dot-right-triangles`. App-only repeat.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge **"AMC 10-style · Level 4"**, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many triangles have all three corners among the \(9\) points \((x,y)\) with \(x\) and \(y\) each in \(\{0,1,2\}\), and have a right angle?"
Choices: A \(28\), B \(32\), C \(36\), D \(40\), E \(44\).

## What differs from the parent
- The question gives coordinates, so the grid has axis numbers 0, 1, 2. Its order "plot, then see a 3 x 3 grid" is in `question` L0 and `asked` L0.
- Choices: 44 is **E** (parent: C), 36 is **C** (parent: A), 40 is **D** (parent: B). 28 and 32 are new; the parent's 48 and 52 do not exist here.
- New scene `sol1-check` (count by the dot at the square corner, 16 + 20 + 8). It matches the bank explanation and sets up traps A and C.
- `sol2` has a new L2 (no repeats) and reworded L6-L7. `traps`, `variant` and `variant-answer` are new. The parent's variant (center dot removed, 28) must not appear.
- Reuse the parent's `DotGrid` helpers and its `sol1-upright`, `sol1-slanted` and most `sol2` drawings (copy into this video's Composition; change every choice letter).

## Not on screen too early
- Intro, question, asked and try1: bare dots only, no triangle and no slanted line.
- No slanted leg before sol1-upright L6. No 44, no tick on E and no "+ 4 + 4" before sol1-slanted L8 (sum) and L9 (44).
- 5 and 8 per-dot badges: not before sol1-check. Tilted square: not before sol2 L5.
- Variant: no 12 before variant-answer L1, no 14 before L6 (L5 shows `12 + 1 + 1`).

## Figure coordinates (px, y down; maths y goes UP)
- **Main grid**, spacing 220, dots r = 14: x = 0, 1, 2 at 340, 560, 780; y = 0, 1, 2 at 690, 470, 250. Axis numbers 0 1 2 under the dots at y = 765 and left of them at x = 265, letters x at (870, 765) and y at (265, 170).
  Right panel for the card, rows and tallies: x 1000-1860.
- **sol2 grid**, spacing 180, no axis numbers: x at 380, 560, 740; y = 0, 1, 2 at 580, 400, 220. The off-grid point (1, -1) is at (560, 760).
- **Variant card grid**, spacing 220: x at 740, 960, 1180; y = 0, 1 at 640, 420, axis numbers at y = 715 and x = 665, question text above y = 340.
- **variant-answer grid**: x at 340, 560, 780; y = 0, 1 at 580, 360, axis numbers at y = 655 and x = 265; rows on the right panel.
- Corners (0,0) (2,0) (0,2) (2,2); side middles (1,0) (0,1) (2,1) (1,2); center (1,1).
- Equal spacing in both directions everywhere, or the 90 degree corners stop being true. Upright legs teal `#0cc281`, slanted legs purple `#7b61ff`, 8 px, square-corner mark 28 px turned with the legs.
- Step through triangles one at a time (ghosts, x n counter); corners jump dot to dot, never tween.

## Scenes
- **intro**: L0 nine bare dots, "Imogen" name tag with a notepad "36", red "?" on "skip". No tick or cross on 36.
- **question**: L0 axis numbers 0 1 2 light up along x, then y; the prompt card appears. L1 mark "all three corners" and "a right angle" in the card. L2 choices as read. L3 no change.
- **asked**: L0 dots pulse row by row, tags `3 × 3`, `9 points` and a "1" bracket between two neighbours. L1 square-corner icon, `90°`. L2 text pill "tilted ones count too" (nothing tilted drawn).
- **try1**: pause card, grid, question and choices.
- **sol1-upright**: L0 triangle (0,0)(1,0)(0,1), "leg" on the two sides at (0,0). L1 "row leg + column leg". L2 example dot (1,1): row neighbours (0,1)(2,1), column neighbours (1,0)(1,2), "2" and "2".
  L3 its four upright triangles in turn, `2 × 2 = 4`. L4 badge 4 on every dot, `9 × 4 = 36`. L5 "1 square corner each, no repeats". L6 Imogen's 36 returns; one purple diagonal (0,0)-(1,1) on "slant".
- **sol1-slanted**: tally `upright 36` stays. L0 one small square with its diagonal, "1 across, 1 up". L1 V of two slanted legs from (1,0) to (0,1) and (2,1), square mark. L2 rays from (1,1) to the four corners.
  L3 four triangles in turn: corners (0,0)(2,0), (2,0)(2,2), (2,2)(0,2), (0,2)(0,0); opposite corners flash as "a line, not a triangle"; tally `center 4`.
  L4 dot (1,0), legs to (0,1) and (2,1). L5 repeat at (2,1), (1,2), (0,1); tally `side middles 4`.
  L6 dot (0,0), ray to (1,1), its partner direction leaves the grid (dashed, grey X); tally `corners 0`. L7 (0,0) to (1,2), partner direction (2,-1) leaves the grid (dashed, grey X).
  L8 `36 + 4 + 4 = ?`. L9 `= 44`, tick on E, strong beat.
- **sol1-check**: dots coloured in three groups. L0 group legend. L1 corner badges 4, side-middle badges `4 + 1 = 5`. L2 center badge `4 + 4 = 8`. L3 rows `4 × 4 = 16`, `4 × 5 = 20`, `16 + 20 + 8 = 44`.
- **sol2**: amber `#f5a623` outlines. L0 rectangle (0,0)(2,0)(2,1)(0,1), one corner fades. L1 its four triangles in turn, `1 rectangle → 4 triangles`. L2 one triangle; its only possible fourth corner blinks in, "1 rectangle each".
  L3 3 column pairs, 3 row pairs. L4 one outline steps through the 9 upright rectangles; `3 × 3 = 9`, `9 × 4 = 36`. L5 square (1,0)(2,1)(1,2)(0,1), `+ 4`.
  L6 triangle (0,0)(1,1)(2,0), dashed fourth corner (1,-1), tag "off the grid"; then flash the other three. L7 `36 + 4 + 4`, then `= 44`. L8 pill "rectangles easier to spot than triangles".
- **traps** (one card per choice, voiced one bright): L0 card A, X over the four corner dots. L1 `4 × 4 = 16`, `44 - 16 = 28`. L2 card B, center dot struck, upright only, `8 × 4 = 32`. L3 card C, upright ghosts, `9 × 4 = 36`.
  L4 card C second row `44 - 8 = 36`, center dot struck. L5 card D `36 + 4 = 40`, center's four slanted triangles red. L6 card D "rectangles only", `10 × 4 = 40` may be shown small only if the words "10 rectangles" stand beside it.
- **variant**: L0 the row y = 2 fades out of the grid, six dots stay, `x: 0, 1, 2` and `y: 0, 1`, tag "6 dots". L1 question card, no choices.
- **try2**: pause card over the variant card.
- **variant-answer**: L0 dot (0,0): row neighbours (1,0)(2,0), column neighbour (0,1). L1 `2 × 1 = 2`, `6 × 2 = 12`, badge 2 on every dot. L2 (1,0) to (0,1) and (2,1), tally `+ 1`. L3 (1,1) to (0,0) and (2,0), tally `+ 1`.
  L4 the four end dots (0,0)(2,0)(0,1)(2,1) go grey. L5 `12 + 1 + 1`. L6 `= 14`, green, chime.
- **recap** (no own chapter: it stays inside "Your turn"): L0 card with a teal upright corner and a purple slanted corner. L1 `<SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 28: no square corners at the corner dots (44 - 16) · B 32: upright only and no center dot (8 x 4) · C 36: upright only (9 x 4), or center dot forgotten (44 - 8) · D 40: center's slanted four missed, or rectangles only (10 x 4).

## Thumb
Chip "AMC 10 Practice", hook **"Got Them All?"** ("All?" red). Figure: the nine dots, big, axis numbers 0 1 2, one teal upright triangle (0,0)(2,0)(0,1). No slanted triangle, no 36, no 44, no choices.
Title: "9 Points: How Many Right Triangles? | AMC 10 Counting" (no shared key word).

## As built (Composition.tsx)
Scenes follow the plan above. Differences: `asked` chips `3 x 3` / `9 points` sit at y 105 (clear of the top row); the variant grid is one fixed figure (spacing 220, centered x 960) whose y = 2 row shrinks away; side chips `x: 0, 1, 2`, `y: 0, 1`, `6 dots`;
sol2 L2 shows one triangle, its only fourth corner and the chip "1 rectangle each". Trap cards are A, B, C, D (E is the answer). Duration 355 s. Chapters in meta.json.
