# Build brief: 2026-12-24-twice-as-many-one-face
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_counting_template:c1-781`. Answer **64 (A, index 0)**. Variant answer **1000 (five times as many, inside length 10)**.
Parent: 2026-11-16-painted-box-36 (NEAR). Sibling: 2026-12-24-one-in-eight-no-paint; here the visuals are the balance of two piles and the edge rows. The bank has no figure.
Title: Painted Cube: One Pile Is Double | AMC 8 Painted Cubes
Prompt (verbatim): "A cube is painted on all six faces and then cut into equal unit cubes. The number of unit cubes with exactly one painted face is twice the number with exactly two painted faces. How many of the unit cubes have no paint?"
Choices: A \(64\), B \(96\), C \(125\), D \(216\), E \(512\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  Fractions are captioned as "1/3" through the `captions` map: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Any unit grid or edge length on the big cube before the pause: draw a plain painted cube. The two piles in the intro are heaps behind "?" tags, not countable, one drawn about twice as tall.
- Inside length 4 first at sol1 L6; 64 as a result first at sol1 L11 (L10 shows `4 x 16 = ?`).
- 10 as the inside length from variant-answer L2; 1000 first at L5. The variant card shows no choices.
- A cube with zero of each kind (2x2x2) also fits the wording; sol1 L8 deals with it, and the variant says "some of each kind". Keep both lines.
## Scenes (reuse the isometric `Cube` / `Die` / `Table` / `RollDie` helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (paint blue `#3b82f6`, bare wood `#f3ead8`); one-face cubes amber `#f59e0b`, two-face cubes teal `#0cc281`, hidden block violet `#7b61ff`)
- intro: frame 0 two heaps of cubes on a balance, tags "?" and "2 x ?".
- question: plain cube left, card right. L3 two unit cubes, one with one blue face and one with two, chip "one-face = 2 x two-face"; L4 a bare cube with "?"; L5 pulse the choices.
- asked: L1 on the plain cube, tint the middle zone of a side amber and the edge zones teal (zones only, no grid). L2 chip `middles = 2 x edges`, violet block hinted inside.
- sol1: table with columns "inside length | edges | middles", cube with that grid beside it. L1 an edge row with grey corner cubes and a bracket "inside length".
  L2-L3 row 1: 12, 6. L4 row 2: 24, 24. L5 row 3: 36, `6 x 9 = 54`. L6 row 4: 48, `6 x 16 = 96`, green "double". L7 arrow "past 4: more than double". L8 row 0: 0, 0, tag "not a choice".
  L9 edge row loses both corner cubes, violet part left. L10 violet 4x4x4 in layers of 16, `4 x 16 = ?`. L11 `64`, tick A.
- sol2: L1 six sides and twelve edges, chip `12 / 6 = 2 edges per side`. L2 one middle on a balance against four teal rods. L3 a middle shown as rows, each the length of one rod.
  L4 four rods slide together into a 4x4 square. L5 violet 4x4x4, `64`. L6 tip card.
- traps: L1 B, the amber cubes, `96`. L2 D, edge row `4 + 2 = 6`, whole 6x6x6, `216`. L3-L4 C, edge of 6 losing one end only, 5x5x5 `125`; then the other end goes too. L5-L6 E, `6 + 2 = 8`, `512`, a "hidden" block bigger than the cube, shaken off.
- variant: L1 plain cube, chip "one-face = 5 x two-face"; L2 bare cube with "?".
- variant-answer: L1 `5 x 2 = 10 edges`. L2 ten rods form a 10x10 square. L3 `12 x 10 = 120`, `6 x 100 = 600`. L4 violet 10x10x10. L5 `1000`.
- recap: L1 card "same inside length for both counts"; L2 a line growing by 1 beside a growing square; L3 `<SignOff text="See you soon!" />`.
## Traps in one line each
B 96 = one-face cubes (bank note); C 125 peels one end only; D 216 = every cube (bank note); E 512 adds 2 instead of subtracting.
## Thumb
"How Many Stay Bare?": balance with amber and teal cubes, plain painted cube behind. No counts.
