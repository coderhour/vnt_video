# Build brief: 2026-12-24-four-square-on-diamond

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-387` (Level 4 of 5). Answer **14, choice C (index 2)**. Variant answer **28**.
Relation: NEAR (`2026-12-14-tilted-square-overlap` is another overlap: there the tilted sides cross between grid lines). Its grid and shading helpers may be borrowed, no scene is.
`narration.json` and `verify.py` are the contract. Title: How Much Do These Squares Share? | AMC 8 Area Problem

Prompt (verbatim): The dots are \(1\) unit apart. A \(4\) by \(4\) square overlaps a tilted square. What is the area of the shaded region inside both?
Choices: A \(12\), B \(13\), C \(14\), D \(16\), E \(18\)

## Global rules
- Line numbers are 1-based within each scene. Stage above y = 860 (captions own the bottom). Numbers at least 48 px. Shown == said.
- Full question card with the A–E chips from the first question line on, through try1. The pause card's countdown = 5.
- Reveal: chime at the END of the reveal line; answer chip green `#21c45d`. Trap cards red `#ef4343`.

## Figure
Dots 9 across, 9 up. Tilted square T (4, 0), (8, 4), (4, 8), (0, 4), violet outline `#7b61ff`; flat square S (3, 3), (7, 3), (7, 7), (3, 7), dark outline.
Shading (green 35%): (3, 3), (7, 3), (7, 5), (5, 7), (3, 7). px = 160 + 84x, py = 820 − 84y. Exact: the dots are the data. No lengths or coordinates on the figure before the pause (the card says "4 by 4").

## Scenes
- **intro**: figure from frame 0; shading pulses on "overlaps". No number.
- **question** L2 dots; L3 flat square flashes, then the tilted one; L4 shading pulses; L5 chips light as read.
- **asked** L1 S glows, then T, then the shading; L2 S alone (T and the shading faint), a `?` over it; the question, chips and figure stay up.
- **sol1-corners** rings on S's corners: L2 (3, 3) green tick; L3 (7, 3) and (3, 7) green ticks "on the edge"; L4 the triangle between those three corners tints; L5 (7, 7) red ring, the white piece glows.
- **sol1-cut** zoom on the top right. L1 staircase 1 left, 1 up along T's edge from (7, 5) to (6, 6) to (5, 7); L2 `2` on the right side from (7, 7) down to (7, 5), `2` on the top side to (5, 7); L3 right-angle mark at (7, 7); L4 `2 × 2 = 4`, `4 ÷ 2 = 2`.
- **sol1-area** L1 `4 × 4 = 16`; L2 `16 − 2`; L3 `14`, chip C.
- **sol2** pieces fly in: L2 rectangle (3, 3)–(7, 5) `8`; L3 square (3, 5)–(5, 7) `4`; L4 triangle (5, 5), (7, 5), (5, 7) `2`; L5 `8 + 4 + 2 = 14`.
- **traps** (each card stays until "what" in the next line) L1 card 16; L2 card 12, `16 − 2 − 2`, second triangle crossed out; L3 same card, `16 − 4`, the full 2 by 2 corner; L4 card 13, the 3 unit squares in the corner outlined; L5 1 whole + 2 halves = 2; L6 card 18, `16 + 2`, bigger than 16.
- **variant** dots 13 across, 13 up. T' (6, 0), (12, 6), (6, 12), (0, 6); S' (5, 5), (11, 5), (11, 11), (5, 11); coordinate labels on T' and on (5, 5), (11, 11). Shade the overlap.
- **variant-answer** L1 (5, 5), (11, 5) and (5, 11) ticked, (11, 11) red ring; L2 legs `4`, `4` to (11, 7) and (7, 11); L3 `4 × 4 ÷ 2 = 8`, `36 − 8`; L4 `28`; no (6, 12) label (the leg `4` sits there).
- **recap** L1 the outside triangle snips off; L2 four corner checks; L3 SignOff "See you next time!".

## Traps
A 12: two triangles removed, or the full 2 by 2 corner. B 13: all three partly outside small squares thrown out. D 16: the whole flat square. E 18: added instead of subtracted.

## Not on screen before
Corner ticks/rings: sol1-corners. Leg labels: sol1-cut L2. `14` as a result: sol1-area L3. Variant legs: variant-answer L2; `28`: L4.

## Thumb
Hook "Inside Both?" (Both red). The two squares with the shading, no lengths, no number, no cut line highlighted.
