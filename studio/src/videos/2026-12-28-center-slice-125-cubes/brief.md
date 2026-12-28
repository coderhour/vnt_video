# Build brief: 2026-12-28-center-slice-125-cubes

Question `amc_practice_amc10_mock_test_template:c1-940` (level 5). Answer **C = 55** (index 2). Variant (4x4x4 cube, same kind of cut) answer **24**.
Parent: `2026-12-01-sliced-corner-64-cubes` (4x4x4, cut through the three corners next to A, answer 16). Reuse its oblique cube, top views,
single-cube score figure, address lists and trap tiles.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
`captions` in narration.json overrides some captions (7.5, (2, 2, 1) and so on).

Prompt (verbatim): "A \(5 \times 5 \times 5\) cube is made of \(125\) unit cubes. A plane passes through the center of the big cube and is perpendicular to one of its space diagonals. How many of the unit cubes does the plane pass through the inside of?"
Choices: A \(19\), B \(37\), C \(55\), D \(61\), E \(73\).

## What differs from the parent
- The cut goes through the CENTER and is a hexagon, not a corner triangle. It is x + y + z = 7.5, not 4. No parent triangle X4-Y4-Z4 anywhere.
- 7.5 is not whole, so no cube is "only touched" in the main question. That happens only in the variant (cut at score 6).
- Every layer has THREE diagonal rows (parent: two). Layer counts 9, 12, 13, 12, 9 (parent 7, 5, 3, 1). Lowest scores 5, 6, 7 (parent 2, 3).
- Variant is 4x4x4 (parent's was 5x5x5).
- Leftovers to remove: 64 / 16 / 31 / 22 / 10 in the main question, the "4" edge tags, "pointed corner piece", the "touched" trap card, "odd numbers" bonus.

## Figure: the big cube (parent's oblique view, same outline)
5x5x5: P(x,y,z) = (500 + 62.4x - 49.6y, 840 - 25.6x - 30.4y - 78.4z). The viewer sees faces y = 0 (front-right), x = 0 (front-left), z = 5 (top); 5x5 unit grid on each.
A (0,0,0) (500, 840) · (5,0,0) (812, 712) · (0,5,0) (252, 688) · (0,0,5) (500, 448) · (5,0,5) (812, 320) · (0,5,5) (252, 296) · G (5,5,5) (564, 168) · hidden (5,5,0) (564, 560). Center (532, 504).
Labels "A" at (470, 880), "G" at (564, 130), 52 px. Diagonal A-G dashed purple (inside the cube).
**Cut before the pause**: only a flat translucent green disc, radius 2, centered on the center and wholly inside the cube:
points (2.5,2.5,2.5) + 2(cos t * (1,-1,0)/sqrt2 + sin t * (1,1,-2)/sqrt6), projected with P. Add a right-angle mark between diagonal and disc
(legs along (1,1,1)/sqrt3 and (1,-1,0)/sqrt2, length 0.4). Cube faces at low opacity so it shows through.
**Hexagon** (from sol1-hexagon L3), corners in order: (5,2.5,0) (688, 636) · (2.5,5,0) (408, 624) · (0,5,2.5) (252, 492) · (0,2.5,5) (376, 372) · (2.5,0,5) (656, 384) · (5,0,2.5) (812, 516).
Solid edges (on visible faces): (0,5,2.5)-(0,2.5,5), (0,2.5,5)-(2.5,0,5), (2.5,0,5)-(5,0,2.5). The other three are dashed (hidden faces). It is a regular hexagon in space; the view squashes it, so write no lengths or angles on it.
**Top view**: 5x5 grid, squares 90 px, A at bottom-left (1150, 720), point (x,y) -> (1150 + 90x, 720 - 90y), square (i,j) from (i,j) to (i+1,j+1).
At height z the cut is the line x + y = 7.5 - z; layer k's strip lies between x + y = 7.5 - k and 6.5 - k, CLIPPED to the grid.
Shaded rows (i + j): layer 1: 5, 6, 7 · layer 2: 4, 5, 6 · layer 3: 3, 4, 5 · layer 4: 2, 3, 4 · layer 5: 1, 2, 3.

## Not on screen too early
- Hexagon, edge middles and 2.5: not before sol1-hexagon L2 (the point) / L3 (the hexagon). Score 7.5 not before sol2-score L2.
- Layer counts 9, 12, 13 only on their own lines. 55 (besides the choice row) and a tick on C not before sol1-stack L3; 62.5 not before L4.
- 18, 19 as group sizes not before sol2-count L2 / L4. Never show 24, 12, 4 or 5 as variant scores, or "touches" for the variant, before variant-answer.

## Scenes
- **intro**: cube, diagonal and disc from frame 0; "more than half?" tag. No choice values.
- **question**: L1-L3 question card on the right (x 960-1880), full text up at L1; L2 pulses center and right-angle mark; L3 underlines "the inside". L4-L5 choices as read.
- **asked**: L0 the diagonal draws from A through the center to G. L1 two small flat pictures: a line through a square (green tick), a line touching one corner (grey cross). No counts.
- **sol1-hexagon**: L0 disc and right-angle mark pulse. L1 a point on the disc with two equal dashed segments to A and G. L2 dot on (5,2.5,0), the middle of the hidden edge (5,0,0)-(5,5,0) (draw that edge dashed);
  walk from A: 5 along to (5,0,0), 2.5 across; walk from G: 5 down to (5,5,0), 2.5 across; tags `5`, `2.5` in two colors. L3 the 3 edges at A and 3 at G fade grey, the other six light up with middle dots, then the hexagon draws.
- **sol1-bottom**: L0 layer lines at z = 1 to 4 on the front faces, bottom layer tinted. L1 face y = 0: edge (5,0,2.5) to (2.5,0,5), tags "2.5 up", "2.5 in". L2 a 1-up 1-in step mark along that edge, starting at (5,0,2.5): (812, 516) -> up (812, 437.6) -> in (749.6, 463.2).
  L3 top view: lines x + y = 7.5 (tag "floor", (5,2.5) to (2.5,5)) and x + y = 6.5 (tag "1 up", (5,1.5) to (1.5,5)), strip shaded. L4 rows light up one by one: i+j=5 (4 squares), 6 (3), 7 (2).
  L5 zoom on one i+j=5 square and one i+j=7 square: a small green corner triangle inside each; `4 + 3 + 2 = 9`.
- **sol1-stack**: five mini top views (5x5, 30 px squares, 150 px wide, bottom-left corners at (980, 1160, 1340, 1520, 1700; 560)), headings 1-5 (1 = bottom). L0 strip slides, `5 + 4 + 3 = 12`. L1 `4 + 5 + 4 = 13`.
  L2 layers 4 and 5 fill as layers 2 and 1 turned half round, counts 12 and 9. L3 `9 + 12 + 13 + 12 + 9 = 55`, C green, chime. L4 `125 / 2 = 62.5`, `55 < 62.5`.
- **sol2-score**: L1 three arrows from A along the edges, sample corner (2,0,1): `2 + 0 + 1 = 3`. L2 the six middles each tagged by one pattern `5 + 2.5 + 0 = 7.5` (row on the panel, dots pulse in turn). L3 hexagon glows, `x + y + z = 7.5`. L4 parent's single cube, near corner "lowest", far corner "+3".
- **sol2-test**: L0 single cube with corner labels 5; 6, 6, 6; 7, 7, 7; 8 and tag "near corner (2, 2, 1)". L1 7.5 between 7 and 8: green cut near the far corner (a small triangle crossing the middles of the three edges that meet at the far corner). L2 number line: 4 to 7 left of the 7.5 mark, 8 to 11 right of it, both crossed. L3 bars 5-8, 6-9, 7-10 all cross the mark; rule card `5, 6 or 7`.
- **sol2-count**: list like the parent's. L0 `(i, j, k)`, each 0 to 4. L1 `(4,1,0) x6, (3,2,0) x6 -> 12`. L2 `(3,1,1) x3, (2,2,1) x3 -> 6`, `18`. L3 `(4,2,0) x6, (3,2,1) x6 -> 12`. L4 `(4,1,1) x3, (3,3,0) x3 -> 6`, `(2,2,2) x1`, `19`.
  Write "x6" as "6 orders". On L1 show the six orders of (4,1,0) once. L5 flip: `(4,3,0) from A = (0,1,4) from G`, 7 from A is 5 from G, `18`. L6 `18 + 19 + 18 = 55`, C green, chime.
- **traps**: tiles "lowest score 5 / 6 / 7" with 18, 19, 18 on top. L0 card A: tile 6 only, `19`. L1 card B: `19 + 18 = 37`, one outer tile dark. L2 card D: a full 5x5 slice, `61`. L3 `18 + 25 + 18 = 61`, 25 struck, 19 beside it. L4 card E: `18 + 19 + 18 + 18 = 73`, the extra 18 red.
- **variant**: 4x4x4 cube with the same outline (unit = parent's: P = (500 + 78x - 62y, 840 - 32x - 38y - 98z)), diagonal and disc (radius 1.6 about (2,2,2), same outline point (532, 504)). "64 unit cubes". Visible in try2.
- **variant-answer**: L0 `4 + 4 + 4 = 12`, half is `6`. L1 two single cubes: labels 3 to 6 (only the far corner is 6) and 6 to 9 (only the near corner is 6), tag "only touches", grey. L2 `4 or 5`. L3 `(3,1,0) x6, (2,2,0) x3, (2,1,1) x3 -> 12`. L4 flip as before, `12 + 12 = 24`, chime.
- **recap**: L0 single cube with corners on both sides of a green cut. L1 three chips: "score the corners", "which lowest scores?", "count each once". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 19: lowest score 6 only · B 37: `19 + 18`, one outer group left out · D 61: `18 + 25 + 18`, middle group taken as a full 5x5 slice · E 73: `55 + 18`, one group of 18 counted twice (our own "what you'd get if", the bank gives no story).

## Thumb
Chip "AMC 10 Practice", hook **"Through the Middle"** ("Middle" red). Figure: the 5x5x5 cube, big, with the dashed diagonal and the pre-pause disc. No hexagon, no numbers, no A/G labels.

## As built (differences from the plan above)
- Every reveal is keyed to `words.json` (`wf`); question card and all five choices are on screen from the start of `question` (choices dim, light up as read) so both are visible by frame 240; the intro shows no choice values.
- Figure labels: G sits to the right of the G dot (clear of the chapter pill); in `asked` and both pauses the figure is shrunk (`SMALL`) and the pause ring is scaled 0.8 beside it.
- `asked` L1: two small flat pictures under the shrunk figure ("inside" with a tick, "corner only" with a cross); no counts.
- `sol1-hexagon`: walks from A and G drawn as two coloured paths with tags 5 and 2.5; the other six edges light up with middle dots, then the hexagon draws and the disc fades.
- `sol1-bottom` L5: the top view is replaced by two zoomed squares (a row of 4, a row of 2) with the clipped corner triangle, then `4 + 3 + 2 = 9`.
- `sol1-stack`: layers 4 and 5 are layers 2 and 1 turned half a turn. Final lines `125/2 = 62.5`, `55 < 62.5` sit beside each other under the counts.
- `sol2-score` L2: the six edge-middle patterns in a 2 x 3 grid, then `5 + 2.5 + 0 = 7.5`; L4 shows the single cube with near / far and `+1` steps, `+3`.
- `sol2-test`: small figure left with the cube (2, 2, 1) marked; number line 4 to 11 with the 7.5 mark; rule card at L3.
- `sol2-count`: left column keeps the group totals 18 / 19 / 18; right panel one block per score; L5 flip is three short rows, L6 the choice row with C green plus `18 + 19 + 18 = 55`.
- `traps`: tiles for the three groups, cards A, B, D, E; D shows a full 5 x 5 slice (25 struck, 19 beside it).
- `variant-answer`: the two single cubes (lowest 3 and lowest 6) show the corner scores 3 to 6 and 6 to 9.
