# Build brief: 2026-12-24-ring-around-center

AMC 8-style, question `amc_practice_amc8_counting_template:c1-742` (difficulty 4). Answer **72** (choice A, index 0). Variant answer **420 (same figure, 5 colors)**.
Nearest video: `2026-10-30-grid-coloring` (NEAR: other question, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing to draw off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, yellow `#f5b82e`, blue `#4a7cf6`, green `#2fb36b`, purple `#7b61ff`; put a small letter (R/Y/B/G/P) in each colored part.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A circle with a small center circle has its outer ring cut into \(4\) parts, as shown. Each of the \(5\) regions is colored with one of \(4\) colors. Regions that share a border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. How many colorings are there?"
Choices: A 72, B 84, C 96, D 108, E 144.

## Not on screen before its line
- 72 or a tick on A: sol1-total L3. 12: sol1-same L3. 6: sol1-diff L3. 18: sol1-total L1. 84 as a ring count: traps L3 (again variant-answer L4). 420: variant-answer L6.
- Before the pause: no colored center, no full coloring, no matching opposite parts.

## Shared visual
Bank SVG: center (110,110), outer r 90, center circle r 35, four cuts on the diagonals, so the ring parts are top, right, bottom, left.
Scale x3.1: r 280 at (560,470); in the solutions r 220 at (420,470), equations x 820 to 1880. Tags top / right / bottom / left from sol1-center L3.

## Scenes
- intro: empty target, four paint cans. question: prompt card, figure, choice row; L2 center, then the ring parts pulse; L3 a border glows "not equal".
- asked: L1 the center's border with all four parts glows. L2 one part lit, its two side borders glow, the opposite part tagged "never touch".
- sol1-center: L1 center yellow, "4". L2 yellow struck in the swatches, red / blue / green left. L3 arrows from left and right to top and bottom, "match?".
- sol1-same: L1 top and bottom red, "3". L2 left "2", right "2", blue / green flicker. L3 `3 x 2 x 2 = 12`.
- sol1-diff: L1 top red "3", bottom blue "2". L2 left and right green. L3 `3 x 2 = 6`.
- sol1-total: L1 `12 + 6 = 18`. L2 center cycles its 4 colors (the ring recolors with it, never an invalid picture), `4 x 18 = ?`. L3 `72`, chip A green.
- sol2: L1 ring alone, center yellow, "2 colors" / "3 colors" panels. L2 red, blue, red, blue; `3 x 2 = 6`. L3 one color twice, on opposite parts.
  L4 the pair top-bottom, then left-right, "2"; color "3". L5 last two parts swap, "2"; `2 x 3 x 2 = 12`. L6 `6 + 12 = 18`, `4 x 18 = ?`. L7 `72`.
- traps: one card per choice (below). variant: same target, five swatches (add purple).
- variant-answer: L1 center "5", four swatches left. L2 `4 x 3 x 3 = 36`. L3 `4 x 3 x 2 x 2 = 48`. L4 `36 + 48 = 84`. L5 `5 x 84 = ?`. L6 `420`.
- recap: L1 center lit, then the ring. L2 SignOff "Happy painting!" as an arrow joins the last ring part to the first.

## Traps
- 96 (C): ring as a row, `4 x 3 x 2^3`; the ends may match. L2 shows a strip of four closing up, red meets red, struck.
- 84 (B): a ring in all 4 colors, center forgotten. 144 (E): `4 x 3 x 3 x 2 x 2`, left and right always given 2.
- 108 (D): `4 x 27`; even a row of four has only `3 x 2^3 = 24`.

## Thumb
Hook "Four Paints Only" (chip "AMC 8 Practice"). Figure: the target, top part red, right part blue, the rest white with "?". Center stays white. No numbers.
