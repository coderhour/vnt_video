# Build brief: 2026-12-24-roll-piece-of-24-box
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mixed_template:c1-909`. Answer **13/36 (C, index 2)**. Variant answer **2/5 (2x2x5 box)**.
Parent: 2026-11-29-painted-cube-roll (NEAR). Sibling with the same key idea: 2026-12-24-roll-one-of-27-cubes; use a different paint colour and layout (box standing up, paint teal `#0cc281`). The bank has no figure.
Title: Painted 2×3×4 Box: Roll One Piece | AMC 8 Probability
Prompt (verbatim): "A \(2\) by \(3\) by \(4\) box is painted on all six faces and cut into \(24\) unit cubes. One of the cubes is picked at random and rolled like a die. What is the probability that a painted face lands on top?"
Choices: A \(\frac{1}{4}\), B \(\frac{1}{3}\), C \(\frac{13}{36}\), D \(\frac{5}{12}\), E \(\frac{1}{2}\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  Fractions are captioned as "1/3" through the `captions` map: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- 144, 52, 26, the side areas, or 1/n along a direction before the pause. 13/36 as a result first at sol1 L8.
- 120, 48, 2/5 only from variant-answer on; 2/5 first at variant-answer L5. The variant card has no choices.
- The box's three lengths are all given in the prompt, so it may be drawn true to its 2, 3, 4 with a unit grid.
## Scenes (reuse the isometric `Cube` / `Die` / `Table` / `RollDie` helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (paint blue `#3b82f6`, bare wood `#f3ead8`); generalise `Cube` to a w x d x h box)
- intro: frame 0 a cloth bag with unit cubes peeking out; one rolls out onto a table, "?" above it.
- question: box at left, card right. L2 length ticks 2, 3, 4; L3 it separates into 24 pieces, one rolls; L4 top face glows; L5 pulse the choices.
- asked: L1 light the three visible sides in three tints (no areas yet). L2 rolled piece, arrow to its top.
- sol1: L1 `24 x 6 = 144`. L2-L3 chip "144 faces, all equally likely". L4 the six sides unfold as three pairs of rectangles.
  L5 areas 6, 8, 12 land on their rectangles. L6 `6 + 8 + 12 = 26`, twins slide in, `2 x 26 = 52`. L7 `52/144`, divide both by 4. L8 `13/36`, tick C.
- sol2: box standing 4 tall. L1 three double arrows (up-down, left-right, front-back). L2 pull out one stack of 4; draw its cubes slightly apart so all
  8 up/down faces show as short bars. L3 the first and last bar are teal: `2/8 = 1/4`. L4 a row of 3, 6 bars, 2 teal: `2/6 = 1/3`. L5 a row of 2, 4 bars, 2 teal: `2/4 = 1/2`
  (the voice says only the simplified value; the 2/6 and 2/4 may be shown). L6 three equal columns "each cube: 2 + 2 + 2 faces".
  L7 `1/2 + 1/3 + 1/4 = 13/12` (twelfths 6, 4, 3 as a bar). L8 `13/12 / 3 = 13/36`. L9 tip card.
- traps: L1-L2 E, a corner piece (3 painted), then the 8 corners lit on the box. L3-L4 B, a 2-face piece; chips "8 cubes: one more" and "4 cubes: one less".
  L5 A, unfolded sides with the 2x4 pair greyed out, `36/144`. L6-L7 D, the 2x4 pair replaced by 3x4 in red, `60`, `8 too many`.
- variant: long box lying down, ticks 2, 2, 5; L2 one piece rolls, "?".
- variant-answer: L1 `20 x 6 = 120`; L2 two ends, `2 x 4 = 8`; L3 four long sides, `4 x 10 = 40`, `8 + 40 = 48`; L4 `48/120`, divide by 24; L5 `= 2/5`.
- recap: L1 card "painted faces / all faces"; L2 three twin pairs of sides; L3 `<SignOff text="See you at the next one!" />`.
## Traps in one line each
A 1/4 leaves out the 2x4 pair (36/144); B 1/3 gives every cube two painted faces; D 5/12 uses 3x4 for 2x4 (60/144); E 1/2 treats every cube as a corner. The bank has no notes: all are "what you'd get if".
## Thumb
"What Lands Up?": teal 2x3x4 box with one piece tumbling off, "?" on top. No fractions.
