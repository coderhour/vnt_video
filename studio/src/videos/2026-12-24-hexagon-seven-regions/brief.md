# Build brief: 2026-12-24-hexagon-seven-regions

AMC 8-style, question `amc_practice_amc8_counting_template:c1-735` (difficulty 4). Answer **6** (choice A, index 0). Variant (pentagon, ring of 5, 3 colors) answer **0**.
Nearest video: `2026-10-30-grid-coloring` (NEAR: another question). Sibling: `2026-12-24-ring-around-center` (target with a ring of 4): keep the look different (hexagon, no target).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing needs drawing off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, blue `#4a7cf6`, green `#2fb36b`, with a letter R/B/G in every colored region. Traps use error `#ef4343`, right answers `#21c45d`.
Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "The large hexagon shown is split into a small center hexagon and \(6\) pieces around it. Each of the \(7\) regions is colored red, blue or green. Regions that share a border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. How many colorings are there?"
Choices: A 6, B 12, C 18, D 24, E 27.

## Not on screen before its line
- 6 as a count or a tick on A: sol1-total L2 (the "six pieces" of the prompt is fine). Ring count 2: sol1-ring L5. 0: variant-answer L6.
- Before the pause: no colored center, no forced piece, no full coloring.

## Shared visual
Bank SVG (viewBox 240): outer hexagon 120,20 206.6,70 206.6,170 120,220 33.4,170 33.4,70; inner 120,75 159,97.5 159,142.5 120,165 81,142.5 81,97.5;
six cuts join matching corners. Scale x3 centered (960,440) up to try1; from sol1 on centered (450,440), equations x 860 to 1880.
Ring pieces clockwise: P1 top right, P2 right, P3 bottom right, P4 bottom left, P5 left, P6 top left.

## Scenes
- intro: white hexagon, three paint cans. question: prompt card, figure, choice row on L5; L2 center then the ring pulse; L3 one border glows "not equal"; L4 P1 and P3 with a grey "may match".
- asked: L1 the center's six borders glow. L2 P1 lit, its borders with P2 and P6 glow.
- sol1-center: L1 arrows from the center to all six pieces. L2 center red, "3". L3 red struck in the swatches, blue / green left.
- sol1-ring: L1 P1 blue, "2". L2 P2 green, P3 blue. L3 P4 green, P5 blue, P6 green (one by one, on the words). L4 the P6-P1 border glows, tick. L5 all six swap colors, "2 ways".
- sol1-total: L1 `3 x 2 = ?`. L2 `6`, chip A green, the six finished hexagons in a small row.
- sol2: fresh white hexagon. L2 center, P1, P2 outlined, they meet at one corner point. L3 `3 x 2 x 1 = 6`. L4 P3 with arrows from the center and P2, one swatch left. L5 the rest fills in, the P6-P1 border ticks.
- traps: one card per choice (below).
- variant: regular pentagon, same construction, five pieces, white.
- variant-answer: L1 center red. L2 pieces fill in blue, green, blue, green, blue. L3 the last-first border flashes red, struck. L4 colors swap, green meets green; pills "6 pieces: works", "5 pieces: stuck". L5 "?". L6 `0`.
- recap: L1 center lit, then arrows around the ring. L2 SignOff "Stay colorful!".

## Traps
- 12 (B): `3 x 2 x 2`, second outer piece given two choices; it has one.
- 18 (C): `3 x 6`, colors times pieces.
- 24 (D): `3 x 2 x 2 x 2`, P1, P3, P5 free. Picture for L6: center red, P1 blue, P3 green, so P2 has no color.
- 27 (E): `3 x 3 x 3`, three regions with three choices each; only the center has three.

## Thumb
Hook "Where Do You Start?" (chip "AMC 8 Practice"). Figure: the white hexagon, one outer piece blue, "?" in the others and in the center. Do not color the center (that is the key idea). No numbers.

## As built (where it differs from the plan above)
- No two regions of this hexagon meet at one point only (neighbors share a border, the others don't touch), so question L4 shows two plain squares touching at a
  corner ("meet at 1 point: may match") under the figure, not P1 and P3; L3 shows two squares sharing a side ("share a border: must be different"). They switch on "meet".
- Choices are up from the first frame of `question`; L5 pulses them. Pause card: small hexagon above a smaller countdown.
- sol1-ring L5: the big hexagon restarts green first; "blue first" and "green first" finished hexagons stand next to it.
- sol1-total: three hexagons with a red / blue / green center; on "six" each splits into its two colorings.
- traps: choice row on top, chip + figure + panel switch together on the choice's NUMBER (not on "Choice"; C 8 frames after it), so the result before it stays up 2 s. E ends with 3, 2, 1 in the regions.
- Panels in sol2 and variant-answer switch up to 34 frames after the line start for the same reason.
- variant-answer L3: under "they match", the last piece's three swatches, R and G crossed out at once, B on "blue too", "no color left".
