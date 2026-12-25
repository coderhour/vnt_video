# Build brief: 2026-12-24-roll-one-of-27-cubes
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_counting_template:c1-769`. Answer **1/3 (E, index 4)**. Variant answer **5/24 (4x4x4 cube, bottom not painted)**.
Parent: 2026-11-29-painted-cube-roll (NEAR: there any of the 5 visible faces counts, here only the top face). The bank has no figure.
Title: Roll 1 of 27 Cubes: Paint on Top? | AMC 8 Probability
Prompt (verbatim): "A \(3 \times 3 \times 3\) cube is painted on all six faces. Then it is cut into \(27\) unit cubes. One unit cube is picked at random and rolled like a fair die. What is the probability that its top face is painted?"
Choices: A \(\frac{1}{27}\), B \(\frac{1}{9}\), C \(\frac{1}{6}\), D \(\frac{2}{9}\), E \(\frac{1}{3}\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  Fractions are captioned as "1/3" through the `captions` map: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- 162, 54, "1/3" as a result, a tick on E, or the 8/12/6/1 sorting before the pause. 1/3 as a result first at sol1 L8.
- Variant: 384, 80 and 5/24 only from variant-answer on; 5/24 first at variant-answer L4. The variant card has no choices.
- No labelled length, area or angle is used as a ruler here, so nothing needs an off-scale figure: the 3x3x3 size is given.
## Scenes (reuse the isometric `Cube` / `Die` / `Table` / `RollDie` helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (paint blue `#3b82f6`, bare wood `#f3ead8`))
- intro: frame 0 the painted 3x3x3 cube; it comes apart slightly, one piece tumbles to a table with a "?" on top.
- question: cube small at left, card right. L2 ticks 3, 3, 3; L3 pieces separate, one rolls; L4 the top face of the rolled piece glows; L5 pulse the choices.
- asked: L1 three loose pieces, one with much paint and one bare. L2 two chips: "which cube?" and "which face on top?".
- sol1 (panel at right): L1-L2 all 27 pieces in a 9x3 tray, row `27 x 6 = 162`. L3-L4 chip "162 faces, all equally likely".
  L5-L6 back to the big cube, light one side's 9 squares, then a "6 sides" counter: `6 x 9 = 54` (only 3 sides are visible: use the counter, do not draw the hidden ones).
  L7 `54/162`, then three 54-long bars filling one 162-long bar. L8 `= 1/3`, tick E.
- sol2: tally rows, each group glowing on the cube. L2 corners `8 x 3 = 24`; L3 edge middles `12 x 2 = 24`; L4 side centers `6 x 1 = 6`;
  L5 shell fades, hidden cube, 0; L6 `8 + 12 + 6 + 1 = 27` tick; L7 `24 + 24 + 6 = 54`; L8 tip card.
- traps: L1 C, a die with a single painted face; L2 same card, beside a corner piece (3) and an edge piece (2). L3 D, the 6 center cubes lit, `6/27 = 2/9`.
  L4 A, the hidden cube alone, `1/27`. L5 B, `1/9 of 162 = 18`, two sides of 9 lit.
- variant: 4x4x4 cube, top and sides blue, a dashed wood-coloured bottom tag "no paint". L2 one piece rolls, "?".
- variant-answer: L1 `64 x 6 = 384`; L2 `5 x 16 = 80`; L3 `80/384`, both parts divided by 16; L4 `= 5/24`.
- recap: L1 card "Count faces, not cubes"; L2 `painted faces / all faces` in words; L3 `<SignOff text="Until the next roll!" />`.
## Traps in one line each
A 1/27 picks the hidden cube; B 1/9 needs 18 painted faces, only two sides' worth; C 1/6 one die face, paint ignored (bank note); D 2/9 = 6 center cubes of 27.
## Thumb
"Blue Side Up?": blue 3x3x3 cube, one piece mid-tumble with "?" on its top face. No fractions.
