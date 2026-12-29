# Build brief: 2026-12-24-mia-builds-larger-cube
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_geometry_template:c1-675`. Answer **216 (B, index 1)**. Variant answer **1000 (edges 8 and 10)**.
Parent: 2026-12-14-eighteen-bare-cubes (NEAR: no shared scenes to copy, only helpers). The bank has no figure. Visual language: two cubes side by side that grow, then the same two cubes cut into big blocks.
Title: Mia's Cube Grows: How Many Pieces Now? | AMC 8 Geometry
Prompt (verbatim): "Mia builds a solid cube out of unit cubes. Then she builds a larger solid cube whose edges are \(1\tfrac12\) times as long, using \(152\) more unit cubes. How many unit cubes are in the larger cube?"
Choices: A \(152\), B \(216\), C \(228\), D \(304\), E \(343\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  A `captions` map writes fractions and short lists as digits: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from the question scene and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Before the pause: two plain solid cubes with NO unit grid, drawn off-scale with edges 300 and 400 px (ratio 4/3, not 3/2; asserted in verify.py), tags "edge" and "1½ × edge", chip "+152 unit cubes".
- Edges 4 and 6 first at sol1 L5; 216 as a result first at sol1 L8 (L7 shows `64 + 152 = ?` and `6 × 6 × 6 = ?` side by side).
- Block cuts first in sol2. Variant: no choices on the card; 1000 first at variant-answer L5 (L4 shows `125 × 8 = ?`). Edges 8 and 10 are never spoken: leave them off.
## Scenes
Reuse the isometric cube helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (bare wood `#f3ead8`; first cube teal `#0cc281`, added cubes amber `#f59e0b`, blocks outlined violet `#7b61ff`).
- intro: frame 0 a small plain cube alone; a larger plain cube slides in next to it.
- question: cubes left, card right. L3 tag "1½ × edge"; L4 chip "+152", then "?" on the larger cube; L5 pulse the choices.
- asked: L1 pulse the edge tag, then the chip; L2 ring the larger cube.
- sol1: table "first edge | larger edge | added". L2 an edge bar plus half a bar. L3 row `2 | 3`; L4 the 3-cube and 2-cube with real unit grids, `27 − 8 = 19`, red "too few".
  L5 row `4 | 6`. L6 `4 × 4 × 4 = 64`. L7 both sums with "?" and an equals sign between them. L8 `216`, tick B. L9 an arrow under the table: "longer edge, more added".
- sol2: L1 the first cube's edge cut in 2 parts; L2 the larger edge with 3 parts of the same length. L3 2×2×2 blocks, `8 blocks`. L4 3×3×3 blocks, `27 blocks`, the extra 19 in amber.
  L5 `152 ÷ 19 = 8`, one block opens into 2×2×2 unit cubes. L6 `27 × 8 = 216`. L7 tip card.
- traps: L1 A, the amber added cubes with a hole for the 64. L2-L3 C, `152 × 1½ = 228`, "edges, not cubes". L4-L5 D, `152 × 2 = 304`, first cube tag 152 struck, 64 instead.
  L6-L7 E, `7 × 7 × 7 = 343`, `343 − 152 = 191`, a number line with 5³ and 6³ and 191 between them (labels "5³", "6³" only).
- variant: two plain cubes, "1¼ × edge", "+488". variant-answer: L1 edges in 4 and 5 parts; L2 `64`, `5 × 5 × 5 = 125`; L3 `125 − 64 = 61`, `488 ÷ 61 = 8`; L4 `125 × 8 = ?`; L5 `1000`.
- recap: L1 both cubes in blocks; L2 "edge × 1½, cubes × more than 3"; L3 `<SignOff text="Bye for now!" />`.
## Traps in one line each
A 152 = only the added cubes (bank note); C 228 = 1½ × 152; D 304 = 2 × 152; E 343 = 7³, leaves 191, not a cube number.
## Thumb
"Fill It Up?": the small and the larger plain cube, no grid, no counts.

## As built
One `sol1` scene (all 9 lines) with the table at the right; sol1 L7 rows are `64 + 152 = ?` and `6 × 6 × 6 = ?` with a green `=` between, both turn to 216 at L8 with a B badge. Plain cubes use `Solid` (own helper, no import from another video); pre-pause cubes are drawn 3 : 4 (off-scale), after the pause 2 : 3. variant-answer uses the same teal / amber blocks (`grow`). sol2 colours the visible faces of the 3×3×3 cube (teal 2×2 front, amber rest). Thumb "Fill It Up?": two plain cubes, a "?" on the larger, "+ more" pill.
