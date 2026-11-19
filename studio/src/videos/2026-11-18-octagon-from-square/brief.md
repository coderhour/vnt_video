# Build brief: 2026-11-18-octagon-from-square

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-536` (difficulty 5). Answer **200√2 − 200, choice E**
(≈ 82.84, never shown or said as a decimal before sol1-area L5).
`narration.json` (48 lines, ~820 words, ~6:55) and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on and every √ line has a caption override in `narration.json`
`captions`; if you reword a line that has a `captions` key, move the key with it.
Lines most likely to need TTS rewording: "x root two" / "t root two" lines, "one and ninety-six hundredths" (sol1-guess L1),
"two hundred root two minus two hundred". The octagon-side letter is **t** on purpose (an "s" variable reads as a plural); keep it t.
Hook pattern: **which is bigger / guess first** (more or less than 80% of the square survives?). The hook is paid off in sol1-guess
with an exact inequality, and reused to kill traps C and D.
Line numbers below are 1-based within each scene. Coordinates: frame px 1920×1080 (y down); keep the stage above y ≈ 860.

Choices (letters fixed, KaTeX chips ≥ 56 px): A `100\sqrt2-100`, B `400\sqrt2-500`, C `50+20\sqrt2`, D `150-50\sqrt2`, E `200\sqrt2-200`.

## The figure (base = the bank's SVG)
Bank SVG: square 240 px = 10 units (24 px/unit), corner cuts at 70.3 px = x ≈ 2.929. Rebuild it with your own scale, e.g.
**56 px/unit** → a 560 px square. Work in square units, origin at the square's bottom-left, y up (convert to screen: y_screen = top + (10 − y)·k).
- Square: (0,0), (10,0), (10,10), (0,10). Thin dark outline; the cut-off corners drawn dashed (as in the bank SVG).
- x = 10 − 5√2 ≈ 2.9289, t = octagon side = 10√2 − 10 ≈ 4.1421 (check: 2x + t = 10).
- Octagon (shaded light green tint of `#0cc281`, solid dark outline), counter-clockwise from bottom-left:
  (x,0), (10−x,0), (10,x), (10,10−x), (10−x,10), (x,10), (0,10−x), (0,x).
- Corner triangles: BL (0,0),(x,0),(0,x); BR (10,0),(10,x),(10−x,0); TR (10,10),(10−x,10),(10,10−x); TL (0,10),(0,10−x),(x,10).
- Label "10" under the bottom edge (≥ 48 px). Legs labelled `x`, slanted cut `x√2` / octagon sides `t` only once the line says them.
- The figure is a true regular octagon (verify.py checks all 8 sides equal, all angles 135°). Don't redraw it with "nice" numbers.

## Colours (one meaning each, whole video)
- octagon = primary green tint `#0cc281`; corner triangles = secondary violet `#7b61ff` (they are the "cut away" pieces in both solutions);
- leg x = violet label; octagon side t = green label;
- answer / correct = success `#21c45d`; traps = error `#ef4343`.

## KaTeX rows (right panel x ≈ 980–1860, ≥ 56 px, `\dfrac`, one idea per row; longest row must end before x ≈ 1880)
Never skip a step the voice skips; the in-between rows below are required. Every strike-through also shows the result.

## Scenes (what must be drawn / highlighted, and every number the screen shows per line; shown == said)

**intro** (chapter "The question"; one line, 14 words, ≤ 8 s). Figure big and centered from frame 0 (square + dashed cuts + octagon).
On "Snip off" the four violet corner triangles lift slightly off (small offset outward, no fly-away). On "eighty percent" a
gauge/chip `80%?` pops next to the figure. Numbers on screen: 80% only. NO area value, no 100, no answer.

**question** (no chapter). Full question card up at the START of L1 (name line) so it's on screen by ~8 s: figure at left
(x 120–680), text right: "The four corners of a square with side 10 are cut off to leave a regular octagon, as shown. What is the
area of the octagon?" (≥ 48 px). `80%?` chip can shrink into a corner and stay small until sol1-guess.
- L2 Mark sweep on "side 10" and "regular octagon". L3 ("Here are the choices") choice row A–E (KaTeX chips), each chip lighting as the row appears.
  Choice row stays until try1 ends. Numbers: 10 (L2); the five choices (L3).

**asked** (no chapter). Question shrinks to the top; figure centre-left.
- L1 all eight octagon sides flash green one by one (8 small equal tick marks), then the 8 corners get small equal arcs.
  Number: 8 (show "8 equal sides", "8 equal corners" tags).
- L2 the four violet corners fade to ghosts; the green octagon gets a `Area = ?` tag. No numbers.

**try1** pause card `<Countdown seconds={5}>` (hold 5), question card + figure + choice row visible.

**sol1-angles** (chapter "Solution 1: find the cut legs").
- L1 octagon alone: from the bottom-left octagon vertex (x,0), draw 5 diagonals to the non-neighbour vertices, fanning it into
  6 triangles (number them 1–6), then row `6 \times 180^\circ = 1080^\circ`. Numbers: 6, 180, 1080.
- L2 row `1080^\circ \div 8 = 135^\circ`; mark the octagon angle at (x,0) "135°"; then on the square's bottom edge, the straight
  angle at (x,0) = 135° + the corner triangle's angle: row `180^\circ - 135^\circ = 45^\circ`, "45°" on the BL triangle at (x,0).
  Numbers: 8, 135, 180, 135, 45.
- L3 zoom the BL corner triangle (big, at left): angles 45°, 45°, 90° (right-angle box at (0,0)); both legs get equal tick marks and
  the label `x`. Numbers: 45, 45, 90.

**sol1-side** (no chapter). Zoomed BL triangle stays at left; rows at right.
- L1 row `x^2 + x^2 = 2x^2`, then the hypotenuse labelled `x\sqrt2` (row `\text{slanted side} = x\sqrt2`). Numbers: 2.
- L2 back to the full figure: the bottom edge splits into three coloured segments `x | x\sqrt2 | x` (violet, green, violet), with the
  bottom octagon side labelled `x\sqrt2` because all sides are equal; row `2x + x\sqrt2 = 10`. Numbers: 2, 10.
- L3 in-between row `x(2 + \sqrt2) = 10`, then `x = \dfrac{10}{2+\sqrt2}`. Numbers: 10, 2.
- L4 row `x = \dfrac{10(2-\sqrt2)}{(2+\sqrt2)(2-\sqrt2)}` and beneath it `(2+\sqrt2)(2-\sqrt2) = 4 - 2 = 2`. Numbers: 2, 4, 2.
- L5 row `x = \dfrac{20 - 10\sqrt2}{2} = 10 - 5\sqrt2` (box the result). Numbers: 20, 10, 2, 10, 5.

**sol1-area** (no chapter).
- L1 one corner triangle with a dashed mirror copy completing an x-by-x square (violet outline) → `\dfrac{x^2}{2}` per corner;
  then `4 \times \dfrac{x^2}{2} = 2x^2` with all four corners pulsing. Numbers: 2 (and 4 corners shown as 4 ×).
- L2 template row (small, grey): `(a - b)^2 = a^2 - 2ab + b^2`; then the expansion row
  `(10 - 5\sqrt2)^2 = 10^2 - 2\cdot10\cdot5\sqrt2 + (5\sqrt2)^2`, with `10^2 = 100` and `(5\sqrt2)^2 = 25 \times 2 = 50` lighting up.
  Numbers: 10, 100, 5, 50.
- L3 the middle term `2\cdot10\cdot5\sqrt2 = 100\sqrt2` lights, with its minus sign highlighted. Numbers: 2, 10, 5, 100.
- L4 row `x^2 = 150 - 100\sqrt2`, then `2x^2 = 300 - 200\sqrt2` with a violet "cut away" tag. Numbers: 150, 100, 300, 200.
- L5 row `100 - (300 - 200\sqrt2) = 200\sqrt2 - 200`, with the figure's green octagon glowing. Answer badge `200\sqrt2 - 200` and
  choice E chip go success green; chime at the END of the line (the strong motion beat). Numbers: 100, 200, 200, E.

**sol1-guess** (no chapter). The `80%?` chip comes back, big.
- L1 row `1.4^2 = 1.96 < 2` → `\sqrt2 > 1.4`. Numbers: 1.4, 1.96, 2. (Screen shows 1.4 and 1.96 as decimals; the voice says them in words.)
- L2 rows `200\sqrt2 > 280` → `200\sqrt2 - 200 > 80`; the chip becomes `> 80%` in success green and the octagon fills a
  "80 of 100" bar just past the 80 mark (no exact readout; do not show 82.8 or 83). Numbers: 200, 280, 80, 80%.

**sol2** (chapter "Solution 2: four corners, one square"). Full figure centred-left, 56 px/unit.
- L1–L2 the four violet corner triangles **translate** (no rotation) along the diagonals toward the centre (5,5), each so its
  right-angle corner lands on (5,5): BL → (5,5),(5+x,5),(5,5+x); BR → (5,5),(5,5+x),(5−x,5); TR → (5,5),(5−x,5),(5,5−x);
  TL → (5,5),(5,5−x),(5+x,5). They form a diamond with vertices (5±x, 5), (5, 5±x): a square of side t standing on a corner.
  Its 4 sides are the slanted cuts: label one side `t` (green) on L2. Ghosts of the original corners stay faint dashed.
  Numbers: none on L1; `t` label on L2.
- L3 row `\text{cut-off area} = t^2`. No numbers.
- L4 the diamond's horizontal diagonal from (5−x,5) to (5+x,5) is highlighted as two violet legs end to end, labelled `x` + `x` = `2x`;
  side note `\text{diagonal} = \text{side}\times\sqrt2`. Numbers: 2.
- L5 row `2x = t\sqrt2`; then on the original figure's bottom edge `x | t | x` → `t + t\sqrt2 = 10`. Numbers: 2, 10.
- L6 rows `t = \dfrac{10}{1+\sqrt2}` then `t = \dfrac{10(\sqrt2-1)}{(1+\sqrt2)(\sqrt2-1)}`. Numbers: 10, 1.
- L7 `(1+\sqrt2)(\sqrt2-1) = 2 - 1 = 1` → `t = 10\sqrt2 - 10` (boxed). Numbers: 2, 1, 1, 10, 10.
- L8 `t = 10(\sqrt2 - 1)` (the bracket highlighted: the voice says "ten times the bracket"); `(\sqrt2-1)^2 = 2 - 2\sqrt2 + 1 = 3 - 2\sqrt2`. Numbers: 10, 1, 2, 2, 1, 3, 2.
- L9 `t^2 = 10^2(3 - 2\sqrt2) = 100(3-2\sqrt2) = 300 - 200\sqrt2` with a "same as Solution 1" check mark beside the earlier
  `2x^2 = 300 - 200\sqrt2` row (bring it back small). Numbers: 10, 100, 300, 200.
- L10 tip card: "Regular octagon in a square → the 4 corners make one square" with a mini diamond icon. Number: 4.

**traps** (chapter "Common traps"). One red trap card per choice (chip at left, working + mini figure at right).
- L1 card A: mini figure with only the horizontal middle band shaded red: rectangle from (0, x) to (10, 10−x), i.e. 10 wide and t
  tall; the top and bottom trapezoids of the octagon stay plain green-outline so the missing parts show. Row `10 \times t = 100\sqrt2 - 100`.
  Numbers: 10, 100, 100.
- L2 row `1.4 < \sqrt2 < 1.5` (the 1.4 side recalled from sol1-guess), with `1.5^2 = 2.25` beneath. Numbers: 1.4, 1.5, 2.25.
- L3 row `100\sqrt2 - 100 < 150 - 100 = 50`, and a "less than half" tag; the octagon in the mini figure covers far more than half
  the square (show a faint half-line at y = 5 so it's visible). Numbers: 150, 100, 50.
- L4 card B: four red x-by-x squares at the corners, (0,0)–(x,x) etc.; each pokes past its dashed cut into the octagon (hatch the
  overlap red). Row `100 - 4x^2`. Numbers: 4 (as 4x²).
- L5 rows `4x^2 = 600 - 400\sqrt2` (violet "cut away" tag) and `100 - (600 - 400\sqrt2) = 400\sqrt2 - 500` (the 100 is the
  square, shown as the "100 − 4x²" row from L4). Numbers: 600, 400, 400, 500.
- L6 card C: `20\sqrt2 < 30` (from `\sqrt2 < 1.5`), then `50 + 20\sqrt2 < 80`. Numbers: 20, 30, 50, 20, 80.
  (Do not show the in-between `50 + 30`; the voice doesn't say it.)
- L7 card D: `50\sqrt2 > 70` (from `\sqrt2 > 1.4`), then `150 - 50\sqrt2 < 80`; then both C and D chips sit under an "80" line,
  and E's `> 80` chip above it. Numbers: 50, 70, 150, 50, 80.

**variant** (chapter "Your turn: start from the octagon"). Card: "A regular octagon has sides of length 2. It was cut from a square
the same way. What is its area?" (≥ 56 px), plus the same octagon figure with **one octagon side labelled 2** and the surrounding
square dashed (no side length on the square, no x value). Numbers: 2. No answer choices (open answer).

**try2** pause card `<Countdown seconds={5}>` (hold 5), variant card visible.

**variant-answer** (chapter "Octagon side two: the answer"). Same figure, now in "side 2" units.
- L1 BL corner triangle: hypotenuse labelled 2; row `x\sqrt2 = 2 \Rightarrow x = \sqrt2` (small aside `\sqrt2 \times \sqrt2 = 2`).
  Numbers: 2, 2.
- L2 bottom edge `\sqrt2 | 2 | \sqrt2` → `\sqrt2 + 2 + \sqrt2 = 2 + 2\sqrt2`. Numbers: 2, 2, 2.
- L3 rows `(2 + 2\sqrt2)^2 = 2^2 + 2\cdot2\cdot2\sqrt2 + (2\sqrt2)^2` and `= 4 + 8\sqrt2 + 8 = 12 + 8\sqrt2`
  (`(2\sqrt2)^2 = 4 \times 2 = 8` small). Numbers: 4, 8, 8, 12, 8.
- L4 corners slide into the diamond (side 2) → `2^2 = 4`; row `12 + 8\sqrt2 - 4 = 8 + 8\sqrt2`, answer badge success green, chime at
  the END of the line. Numbers: 2, 4, 8, 8.

**recap** (chapter "Recap").
- L1 rule card: the figure's bottom edge as `\text{leg} + \text{side} + \text{leg} = \text{square side}`. No numbers.
- L2 `\text{leg} = \dfrac{\text{side}}{\sqrt2}` and a mini diamond: "4 corners → 1 square". Number: 4 (as icon count).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Never on screen early
- No readout of 82.8 / 83 / any decimal of the answer anywhere. No animation that passes through a choice value before its line.
- The variant answer `8 + 8\sqrt2` appears only on variant-answer L4.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px, 2–5 words): **"80% Left?"** (or "More Than 80%?"). Figure: the square with the green octagon and
the four violet corners popped slightly outward (as in the intro), big on the right half. Never the answer, no choices, no captions.

## meta.json text
- **title** (70 chars, checked with `len`): `AMC 8 Practice: Area of a Regular Octagon in a Square — More Than 80%?`
- **description** line 1: `AMC 8 practice problem on the area of a regular octagon cut from a square, solved with 45-45-90 corner triangles and a slide-the-corners trick. (Level 5 of 5)`
  lines 2–3: `Snip four corners off a 10-by-10 square so a regular octagon is left. How much area survives? We find the cut length two ways, check a guess about 80%, look at every wrong choice, and finish with a "your turn" octagon.`
  then a blank line and the chapter lines from tts.py.
- **pinned_comment**: `A square with side 10 has its four corners cut off to leave a regular octagon. What is the area of the octagon? And does more than 80% of the square survive? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-536`, `created`: `2026-11-18`, `posts`: [].
