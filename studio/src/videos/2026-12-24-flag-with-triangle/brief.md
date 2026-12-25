# Build brief: 2026-12-24-flag-with-triangle

AMC 8-style, question `amc_practice_amc8_counting_template:c1-723` (difficulty 4). Answer **48** (choice A, index 0). Variant answer **540 (4 stripes, 5 colors)**.
Nearest video: `2026-10-30-grid-coloring` (NEAR: other question, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing to draw off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, yellow `#f5b82e`, blue `#4a7cf6`, green `#2fb36b`, purple `#7b61ff`; put a small letter (R/Y/B/G/P) in each colored part.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "The flag shown has \(3\) horizontal stripes and a triangle that touches all \(3\) stripes. Each of the \(4\) regions is one of \(4\) colors. Regions that share a border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. How many flags are possible?"
Choices: A 48, B 64, C 72, D 96, E 108.

## Not on screen before its line
- 48 or a tick on A: sol1-total L2. Choice counts 4, 3, 2, 2: sol1-first L3, L4, sol1-outer L2, L3. 24: sol2 L3. 540: variant-answer L6.
- Before the pause: no colored flag that is complete, no "busiest region" mark, no top = bottom coloring.

## Shared visual
Bank SVG: rect (10,10) 300x200, stripe lines y 76.7 and 143.3, triangle (10,10) (10,210) (140,110). The apex is INSIDE the middle stripe.
Scale x3: flag 900x600 on the question side, x2.4 at the left in the solutions with equations on the right.
Variant flag: same rect, stripe lines at y 60, 110, 160. The apex (140,110) sits on the line between stripes 2 and 3, so all 4 stripes touch the triangle.

## Scenes
- intro: empty flag, four paint swatches beside it.
- question: prompt card, flag, choice row. L2 stripes then triangle pulse. L3 one border glows with a "not equal" sign. L5 choices.
- asked: L1 the triangle's borders with the three stripes glow. L2 the two borders of the middle stripe glow; a gap mark between top and bottom.
- sol1-first: L1 title chip "most neighbors first". L2 triangle and middle get a "3 neighbors" tag. L3 triangle red, "4". L4 middle blue, red swatch struck, "3".
- sol1-outer: L1 top stripe outlined, its borders glow. L2 red and blue swatches struck, "2". L3 same for the bottom, "2". L4 a dashed "never touch" between them.
- sol1-total: L1 `4 x 3 x 2 x 2 = ?`. L2 `= 48`, chip A green.
- sol2: L1 two empty panels "match" / "don't match". L2 left panel flag red, blue, green top and bottom. L3 `4 x 3 x 2 = 24`. L4 right panel flag in 4 colors.
  L5 `4 x 3 x 2 x 1 = 24`. L6 `24 + 24 = ?`. L7 `48`. L8 pill "a good double check".
- traps: one card per choice (below). variant: the new flag, five swatches, question text only.
- variant-answer: L1 "5", "4". L2 second stripe "3". L3 stripes 3 and 4 "3", "3". L4 `5 x 4 = 20`, `3 x 3 x 3 = 27`. L5 `20 x 27 = ?`. L6 `540`.
- recap: L1 card with the triangle and middle stripe lit. L2 SignOff "Design your own flag!".

## Traps
- 72 (C): the triangle border with the top stripe forgotten, `4 x 3 x 3 x 2`. 108 (E): forgotten for both, `4 x 3 x 3 x 3`.
- 64 (B): middle stripe given 4 choices, `4 x 4 x 2 x 2`. 96 (D): bottom stripe any of 4 colors, `4 x 3 x 2 x 4`.

## Thumb
Hook "Paint This Flag" (chip "AMC 8 Practice"). Figure: the flag with a red triangle, stripes white with "?", four swatches. No numbers, no full coloring.
