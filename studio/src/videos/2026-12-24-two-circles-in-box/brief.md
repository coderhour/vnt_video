# Build brief: 2026-12-24-two-circles-in-box

AMC 8-style, question `amc_practice_amc8_counting_template:c1-732` (difficulty 4). Answer **260** (choice D, index 3). Variant answer **84 (2x2 window, 4 colors)**.
Nearest video: `2026-10-30-grid-coloring` (NEAR: other question, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing to draw off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, yellow `#f5b82e`, blue `#4a7cf6`, green `#2fb36b`, purple `#7b61ff`; put a small letter (R/Y/B/G/P) in each colored part.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "Two circles overlap inside a rectangle, as shown, making \(4\) regions. Each region is colored with one of \(5\) colors. Regions that share a border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. How many colorings are there?"
Choices: A 180, B 240, C 256, D 260, E 320.

Wording note: the moons (and outside / overlap) meet at two separate points; the prompt says "only one point". `asked` L3 settles that they may match.

## Not on screen before its line
- 260 or a tick on D: sol1-total L2. 80: sol1-same L3. 180 as a result: sol1-diff L3. 320 as a result: sol2-row L3. 60: sol2-fix L3. 84: variant-answer L5.
- Before the pause: no coloring in which the overlap and the outside have a color, no "match?" mark.

## Shared visual
Bank SVG: rect (10,10) 280x180, circles r 65 at (120,100) and (180,100). They cross at (150, 42.3) and (150, 157.7).
Four paths: outside = rect minus both circles, left moon, right moon, overlap. Scale x3 on the question, x2.6 at the left in the solutions.
Loop strip (sol2): four rounded squares 130 px in a row, labels outside / left moon / overlap / right moon, with a curved link from last to first.
Window (variant): four squares 200 px in a 2x2 block.

## Scenes
- intro: empty figure, five swatches. question: prompt card, figure, choice row; L2 the four regions pulse in turn; L3 one border glows "not equal".
- asked: L1 name tags land on the regions. L2 left moon's two borders glow, then the right moon's. L3 the two crossing points pulse, tag "only points: may match".
- sol1-cases: L1 both moons outlined, arrows to outside and overlap. L2 two empty panels "match" / "different".
- sol1-same: L1 outside and overlap both blue, "5". L2 moons take another color each, "4", "4". L3 `5 x 4 x 4 = 80`.
- sol1-diff: L1 outside blue, overlap red, "5", "4". L2 both swatches struck, "3", "3". L3 `5 x 4 x 3 x 3 = 180`.
- sol1-total: L1 `80 + 180 = ?`. L2 `260`, chip D green.
- sol2-row: L1 the figure's regions fly to the loop strip in order. L2 the last-to-first link fades. L3 `5 x 4 x 4 x 4 = 320`.
- sol2-fix: L1 the link returns red; strip blue, red, green, blue, struck. L2 arrow "overlap, not blue". L3 first three squares "5", "4", "3", `5 x 4 x 3 = 60`.
  L4 `320 - 60 = ?`. L5 `260`.
- traps: one card per choice (below). variant: empty window, four swatches; L2 a side glows "not equal"; L3 the center point pulses. L4 "how many ways?".
- variant-answer: L1 top left and bottom right outlined. L2 both one color, `4 x 3 x 3 = 36`. L3 two colors, `4 x 3 x 2 x 2 = 48`. L4 `36 + 48 = ?`. L5 `84`.
- recap: L1 the circles and the window side by side, their point-only pairs lit. L2 SignOff "Color away!".

## Traps
- 180 (A): only the case where outside and overlap differ. 320 (E): right moon may match the outside, a row and not a loop.
- 240 (B): `5 x 4 x 4 x 3`, the overlap always given 3 choices; it has 4 when the moons match. 256 (C): `4^4`, even the first region given 4.

## Thumb
Hook "Five Paints. Go!" (chip "AMC 8 Practice"). Figure: the two circles in the rectangle, left moon yellow, the rest white with "?", five swatches.
Never color the overlap and the outside. No numbers.
