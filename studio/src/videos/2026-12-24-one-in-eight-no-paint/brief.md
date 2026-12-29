# Build brief: 2026-12-24-one-in-eight-no-paint
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_counting_template:c1-784`. Answer **24 (A, index 0)**. Variant answer **384 (chance 64/125, edge 10)**.
Parent: 2026-11-16-painted-box-36 (NEAR). Sibling: 2026-12-24-twice-as-many-one-face. The bank has no figure.
Title: 1 in 8 Cubes Has No Paint: Now What? | AMC 8 Painted Cubes
Prompt (verbatim): "A cube is painted on all six faces and then cut into equal unit cubes. If one unit cube is picked at random, the probability that it has no paint is \(\frac{1}{8}\). How many of the unit cubes have exactly one painted face?"
Choices: A \(24\), B \(48\), C \(54\), D \(64\), E \(96\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  Fractions are captioned as "1/3" through the `captions` map: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Any unit grid, edge length or cube total before the pause: a countable grid gives the size away. Draw a plain solid painted cube, plus three loose unit cubes as an icon.
- Edge 4 first at sol1 L5; 24 as a result first at sol1 L11 (L10 shows `6 x 4 = ?`).
- Edge 10 first at variant-answer L3; 384 first at L6 (L5 shows `6 x 64 = ?`). The variant card shows a plain cube and no choices.
## Scenes (reuse the isometric `Cube` / `Die` / `Table` / `RollDie` helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (paint blue `#3b82f6`, bare wood `#f3ead8`))
- intro: frame 0 a plain painted cube, a knife line sweeps across, a luggage tag "one chance: ?" hangs from it.
- question: L2 card highlight "painted on all six faces"; L3 tag fills with `1/8`; L4 a lone unit cube with one blue face; L5 pulse the choices.
- asked: L1 a "?" along the cube's edge. L2 eight loose cubes in a row, one bare and seven marked "paint" (generic icons, not the real pieces).
- sol1: L1-L2 shell turns glassy, violet hidden block; one edge row loses a cube at each end, tag "2 shorter". L3 the 1-wide and 2-wide cubes, "nothing inside".
  L4 3x3x3 with its hidden cube, `1/27`, red "too small". L5 4x4x4 with its hidden 2x2x2, `8` of `64`. L6 `8/64 = 1/8`, green.
  L7 edge rows of 4, 5, 6 with two end cubes grey, the violet part a growing share. L8 one side of the 4x4x4, middle amber.
  L9 border squares fade, 2x2 left, `4`. L10 `6 x 4 = ?`. L11 `24`, tick A.
- sol2: L2 `1/8 = 1/2 x 1/2 x 1/2`. L3 whole edge as a bar with half violet, then the same for width and height. L4 the other half is two grey cubes, so the bar is 4 long.
  L5 `6 x 4 = 24`. L6 tip card.
- traps: L1 D, whole 4x4x4, `64`. L2-L3 C, a 3x3 patch on a 4x4 side in red, `6 x 9 = 54`; then both row ends grey, `4 - 2 = 2`. L4-L5 E, all 16 squares of a side, `6 x 16 = 96`; an edge cube tagged x2, a corner x3.
  L6-L7 B, edge middles lit, `12 x 2 = 24` and `24 + 24 = 48`.
- variant: plain cube, tag `64/125`; L2 the one-blue-face cube with "how many?".
- variant-answer: L1 a 5x5x5 struck out, "hides only 27". L2 `64/125 = 4/5 x 4/5 x 4/5` (small row: `4 x 4 x 4 = 64`, `5 x 5 x 5 = 125` allowed). L3 edge bar in five fifths, four violet, the last = 2 cubes, whole = 10.
  L4 10x10 side, border fades, 8x8, `64`. L5 `6 x 64 = ?`. L6 `384`.
- recap: L1 card "chance of no paint = hidden share"; L2 "find the edge, then trim each side"; L3 `<SignOff text="Bye for now!" />`.
## Traps in one line each
B 48 adds the two-face cubes (24 + 24); C 54 uses a 3x3 middle (bank note); D 64 counts every cube (bank note); E 96 counts painted squares, 6 x 16.
## Thumb
"How Big Is It?": plain painted cube without a grid, tag "1 in 8: no paint". No 4, no 24.

## As built
- Own isometric helpers (copied from the parent, trimmed); paint is light blue, hidden block violet. Question card + choices sit left (x 60), the figure right; the pause cards keep a small cube.
- sol1 L1-L2 use an unlabelled 5-wide generic cube (peel); sol2 and the variant answer use cubes drawn at the true ratio (hidden edge 2 of 4, 4 of 5).
- sol1 L6 is three bars (end cubes grey, no numbers); L7-L8 is one flat 4 x 4 side; L9 six 2 x 2 faces. sol2 L2-L3 are edge bars. Traps: D whole cube, C flat side with a 3 x 3 patch, E and B the iso cube with edge/corner cells lit.
- Every reveal is keyed to words.json (`wf` / `sq` throw on a missing phrase). Thumb: "How big is it?", plain cube, tag "1 in 8: no paint".
- After review: hidden block = solid violet in a pale shell everywhere; sol1 L2 ends on the bare block plus a row of cubes ("one edge") that loses both ends. Results are held into the next line. Variant card and the 4/5 over the bar are inline fractions; each fifth of that bar splits into 2 cubes. Recap uses the 4-wide cube and a 4 x 4 side. verify.py also checks the drawn cubes.
