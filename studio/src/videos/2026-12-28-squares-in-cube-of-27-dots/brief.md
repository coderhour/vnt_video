# Build brief: 2026-12-28-squares-in-cube-of-27-dots

Question `amc_practice_amc10_geometry_template:c2-032` (level 5). Answer **C = 54** (index 2). Variant (same cube, center dot removed, 26 dots) answer **42**.
Parent: `2026-11-30-twisted-cube-rectangles` (same 27 dots, counts RECTANGLES, answer 288). Reuse its dot cube, `proj`, layer highlights and inset.
**Differs from the parent:** only squares count; there are no "groups 1/2/3" and no twisted figures; new choices, traps and variant; the method is
"one flat layer x 9 layers", then a proof that nothing lies outside a layer, then a second count by size. 81, 162, 45 (as group 3), 234, 288, 342 and the 3x3x2 block must not appear.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible, chime at the END of `total` L0 and `variant-answer` L5. The bank has no figure.

Prompt (verbatim): "The \(27\) points \((x,y,z)\) with each of \(x\), \(y\), \(z\) equal to \(0\), \(1\) or \(2\) are marked. How many squares have all four vertices among the marked points? The sides of a square do not have to be parallel to an axis."
Choices: A \(36\), B \(45\), C \(54\), D \(63\), E \(72\).

## Figures (all checked in verify.py)
- **Dot cube**, left half: `proj(x,y,z) = (160 + 170x + 75y, 800 - 45y - 170z)`; x right, y back, z up. Dots r 11, 12 big-cube edges thin grey, grid lines faint.
- Squares on the cube (corners in order; front-wall ones are true squares on screen, the others look like parallelograms, so add a projected right-angle mark):
  - small (0,0,0)(1,0,0)(1,0,1)(0,0,1) · big (0,0,0)(2,0,0)(2,0,2)(0,0,2)
  - tilted, front wall (1,0,0)(2,0,1)(1,0,2)(0,0,1) -> (330,800)(500,630)(330,460)(160,630)
  - tilted, floor (1,0,0)(2,1,0)(1,2,0)(0,1,0) -> (330,800)(575,755)(480,710)(235,755)
  - tilted, right wall (2,1,0)(2,2,1)(2,1,2)(2,0,1) -> (575,755)(650,540)(575,415)(500,630)
- **Slanted try that fails** (label it "a try", red dashed): (0,0,0)(1,1,0)(2,1,1)(1,0,1) -> (160,800)(405,755)(575,585)(330,630). Sides 2 and 2 (squared), diagonal squared 6, not 4. It never gets a right-angle mark.
- **Inset** (one flat layer seen straight on), right panel: dots at (1180 + 130a, 260 + 130b), a, b in {0,1,2}, r 12. Tilted square (1,0)(2,1)(1,2)(0,1). Rows below from y ~ 600 or at x >= 1500.
- Colours: small green `#0cc281`, big purple `#7b61ff`, tilted purple outline with a pale fill and a "tilted" tag. Step a square from dot to dot, never tween.

## Not on screen too early
- 54 only in the choice row (and choice L3) until `total` L0. No tick on C before that. After `layers` L2 the panel holds `6 per layer` and `9 layers` with NO product.
- The tilted square: only a flash in intro L1; not again before `layer` L3 (question, asked and the pauses show no solution figure).
- 36, 9 and 9 as counts not before `sizes`. 42 not before `variant-answer` L5; 36 and 6 there not before L0 and L4.

## Scenes
- **intro**: the dot cube from frame 0. L0 "How many squares?". L1 the front-wall tilted square flashes, a small arrow at its bottom corner (1,0,0), fades by the end of the line.
- **question**: full question card on the right with the choice row, up by ~8 s. L0 axis arrows x, y, z with tags 0 1 2, dots pulse. L1 "all four corners on dots" underlined. L2 last sentence underlined. L3-L4 choices pulse as read. L5 nothing new.
- **asked**: L0 tag `3 × 3 × 3`. L1 four dots of the small square pulse, tag "tilted ones count too".
- **try1**: countdown, card and cube.
- **layer** (chapter): L0 the front wall (y = 0, 9 dots) lights up and is copied to the inset. L1 small square slides through 4 spots, ghosts, counter ×4, tag "side 1". L2 big square, "side 2", ×1.
  L3 the four edge-middle dots pulse, then join up. L4 the four small squares faint behind it, their diagonals = the sides. L5 zoom tag at the corner (1,0): `45° + 45° = 90°` (the middle grid line splits the corner).
  L6 a knight-move side (0,0)->(1,2) in red, and its square needs a box 3 wide: draw the box running off the grid, tag "3 steps", crossed; reset. L7 row `4 + 1 + 1 = 6`, tag "6 per layer".
- **layers** (chapter): L0 the cube. L1 light 3 floors (z = 0,1,2), then 3 front-type (y = 0,1,2), then 3 side-type (x = 0,1,2), one at a time, row `3 × 3 = 9`. L2 "9 layers"; a square in one layer glows, tag "only 1 layer".
- **outside** (chapter): L0 the slanted try appears with "?". L1 its two sides from (0,0,0) as arrows `side 1: right 1, back 1` and `side 2: right 1, up 1`; three direction chips "left-right", "front-back", "up-down".
  L2 bracket under the cube "2 steps wide"; card "each direction: side 1 + side 2 ≤ 2 steps". L3 both arrows' "right 1" glow, chip "left-right" gets a "shared" badge.
- **shared**: a balance on the right: left pan "diagonal²", right pan "side² + side²". L0 the diagonal of the try from (0,0,0) to (2,1,1) drawn, row `diagonal² = side² + side²`.
  L1 "used by one side": back `1 = 1`, up `1 = 1`, level. L2 "shared": sides `1² + 1² = 2`. L3 diagonal `(1+1)² = 4` or `(1-1)² = 0`. L4 one shared: `4 or 0 ≠ 2` (try crossed out: `6 ≠ 4`); two shared: `4 + 0 = 2 + 2` tick; three shared: `4, 0 can't make 6`, crossed.
  L5 swap the try for the tilted front-wall square, chips "left-right" and "up-down" shared, "front-back" empty. L6 "front-back: 0 and 0", the front wall lights up, tag "flat".
- **none**: L0 three chips dealt to two sides: `1 direction` + `at most 2 directions`; side 1 = `1 or 2` long. L1 small right triangles `√(1²+1²) = √2`, `√(1²+2²) = √5`, `√(2²+2²) = √8`, each crossed against 1 and 2. L2 the big front-wall square, both sides straight; card "every square is in a layer" tick.
- **total**: `9 × 6 = 54` boxed, choice C turns green, chime at the end.
- **sizes** (chapter): three rows. L1 small `9 × 4 = 36`. L2 big `9 × 1 = 9`, tilted `9 × 1 = 9`. L3 `36 + 9 + 9 = 54`.
- **traps** (chapter): one red card per line. L0 A `9 × 4 = 36`. L1 B `36 + 9 = 45`, tilted icon greyed "missing". L2 D `36 + 9 + 9 + 9 = 63`, two tilted icons. L3 E `9 × 8 = 72` crossed, `6 per layer`.
- **variant** (chapter): L0 the cube, center dot (1,1,1) at (405,585) blinks red and leaves an empty ring; tag "26 dots". L1 card with the question.
- **try2**: countdown, cube with the empty ring, card.
- **variant-answer** (chapter): L0 the six outside faces light in turn, `6 × 6 = 36`. L1 the middle layers x = 1, y = 1, z = 1 in turn, all through the ring. L2 inset with its middle dot gone: 4 small squares lose that corner and fade. L3 big and tilted stay, drawn around the ring. L4 `3 × 2 = 6`. L5 `36 + 6 = 42` boxed, chime at the end.
- **recap** (chapter): L0 three chips "one layer", "count layers", "check outside". L1 the inset with the tilted square. L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 36: small squares only (bank note) · B 45: small and big, no tilted (bank note) · D 63: 54 + 9, tilted counted twice (our "what you'd get") · E 72: 9 x 8, eight per layer instead of six (our "what you'd get").

## Thumb
Chip "AMC 10 Practice", hook **"Spot Them All"** ("All" red; no word shared with the title). Figure: the dot cube, big, with one small green square on the front wall. No tilted square, no count, no choice row.

## Notes
- Captions with symbols (√2, 45° + 45°, 1 + 1) are set in `captions`; `caption_digits` does the rest.
- `CHAPTERS` in meta.json: replace with the tts.py chapter list.

## As built (differences from the plan above)
- Sizes and traps use `per layer × 9` order (`4 × 9 = 36`, `1 × 9 = 9`) so each number shows when spoken. Trap B has no "missing" word (icon only).
- Pauses (try1/try2) shrink the cube to 0.6 at the bottom-left and show the full question card + choices (try2: the variant card).
- `shared` L4 rows: one shared `4 or 0 ≠ 2` (red), two shared `4 + 0 = 2 + 2` (green), three `4s and 0s ≠ 6` (red); `6 ≠ 4` + cross on the try. Hole ring is red dashed.
- Review: `outside` L2 card says `side 1 + side 2 ≤ 2 steps` (one line) and the two side lines return in L3; `sizes` shows the icons from L0 and the matching square on the cube; `none` draws side 1 (right 1) and side 2 (back 1, up 1) on the cube.
