# Build brief: 2026-12-24-long-painted-loaf
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_counting_template:c1-782`. Answer **48 (D, index 3)**, box 2 x 2 x 12. Variant answer **72** (box 2 x 2 x 18).
Parent: 2026-12-21-box-from-two-counts (NEAR: there two counts and an unknown box; here a fixed 2 x 2 end and one unknown length). The bank has no figure.
Title: Long Painted Box: How Many Cubes? | AMC 8 Painted Cubes
Prompt (verbatim): "A \(2 \times 2 \times n\) box is painted on all six faces and then cut into unit cubes. Exactly \(40\) of the unit cubes have exactly two painted faces. How many unit cubes are there in all?"
Choices: A 36, B 40, C 44, D 48, E 52

## Global rules
- `narration.json` and `verify.py` are the contract. L1, L2... are 1-based lines within a scene; `at()` is 0-indexed.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Any unit grid along the length before the pause. The 2 x 2 grid on the end face is fine (it is given). 10 middle slices first at sol1 L6, 12 at L7, 48 as a result at L9
  (L8 shows `12 x 4 = ?`). The words "end slice" and the 8 corner cubes: not before sol1.
- Figure before the pause is OFF-scale: plain painted box, length 5 times its width, length labelled n, "not to scale". verify.py checks that this length
  points to choice B (40), not 48.
- Variant: 72 first at variant-answer L4; no choices on its card.
## Colours
Paint blue `#3b82f6`, bare wood `#f3ead8`, two-face cubes green `#0cc281` outline, end cubes (three faces) violet `#7b61ff` outline.
## Scenes (the isometric box helper of `2026-11-29-painted-cube-roll/Composition.tsx` can draw the 2 x 2 x n box; the long axis runs left to right)
- intro: frame 0 the plain long box; a few cuts flash, no countable grid; the length arrow shows "?".
- question: box left, card right. L2 ticks 2, 2, n; L3 one loose cube with two blue faces, chip `40 cubes like this`; L4 chip "all cubes = ?"; L5 pulse the choices.
- asked: L1 width, height, then length light up. L2 loose cubes with different paint, all circled.
- sol1: draw a loaf with a break in the middle ("..."), so slices cannot be counted. L1 one 2 x 2 slice slides out, `2 x 2 = 4`.
  L2 a middle slice stays out, the long edge through one cube glows. L3 that cube alone, turned: 2 blue faces, 4 bare. L4 all four cubes of the slice ringed green, chip "+4".
  L5 the end slice: each cube with a third blue face, ringed violet. L6 row `40 / 4 = 10`, middle slices line up. L7 both violet ends snap on, `10 + 2 = 12`.
  L8 `12 x 4 = ?`. L9 `48`, tick D, the whole 2 x 2 x 12 drawn true with its grid.
- sol2: the true box. L1 two empty bins "2 faces" and "3 faces". L2 end view of the 2 x 2, no hidden middle. L3 the 8 corner cubes fly to the violet bin, `8`.
  L4 the rest go to the green bin, `40`. L5 `40 + 8 = 48`. L6 tip card.
- traps: L1 B: only the green cubes, the violet ones ghosted. L2 C: loaf with one end, `40 + 4 = 44`. L3-L4 A: `40 - 4 = 36`, then "smaller than 40?" in red.
  L5-L6 E: `52 / 4 = 13`, `13 - 2 = 11`, `11 x 4 = 44`, red "not 40".
- variant: the plain long box again, a little longer, length n; chip `64 cubes with 2 painted faces`.
- variant-answer: loaf with break. L1 `64 / 4 = 16`. L2 `16 + 2 = 18`. L3 `18 x 4 = ?`. L4 `72`. L5 `64 + 8 = 72`.
- recap: L1 box with violet ends; L2 card "middle slices, then both ends"; L3 `<SignOff text="Save the crusts for last. Bye!" />`.
## Traps in one line each
A 36 = 40 - 4; B 40 = two-face cubes only (bank note); C 44 = one end only (bank note: n - 1 middle layers); E 52 = 13 slices, which has 44 two-face cubes.
## Thumb
"Guess the Length": the plain long blue box, "?" on its length, one loose cube with two blue faces. No grid along the length, no 48.

## As built
Loaf = two 3-slice stubs with a gap and three dots between (`Loaf`, cut faces bare wood, middles turn green and ends violet); sol1 right panel shows one slice, a single cube (2 blue faces, 4 bare), the end slice, then the row 10 green + 2 violet slices and `40 ÷ 4 = 10`, `10 + 2 = 12`, `12 × 4 = 48`.
sol2 sorts squares into the "2 faces" / "3 faces" bins. Traps use a slice row (10 green + ends). Variant box is 2 × 2 × 12 (off-scale, labelled n). Level badge: Level 4.
