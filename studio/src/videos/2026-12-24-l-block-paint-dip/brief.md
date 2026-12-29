# Build brief: 2026-12-24-l-block-paint-dip

Question `amc_practice_amc8_counting_template:c1-783`. Answer **10** (choice D, index 3). Variant answer **18**.
Parent: 2026-12-24-deep-staircase-paint (same side-map idea, but NEAR: other solid, three faces instead of two; assigned 2026-11-29-painted-cube-staircase)

Prompt (verbatim): "The solid shown is \(4\) cubes long from front to back, and every front-to-back slice is the same L shape of \(5\) squares. The whole outside, including the bottom, is painted. Then it is taken apart into \(20\) unit cubes. How many of the unit cubes have exactly three painted faces?"
Choices, in this order: A \(4\) · B \(6\) · C \(8\) · D \(10\) · E \(12\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Before the reveal line: no answer, no ✓, no coloured choice chip. No variant answer before `variant-answer`.
intro / question / asked / try1: plain figure only, no solution colours, labels or counts beyond those in the prompt.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices. Font Nunito, numbers ≥ 48 px, traps #ef4343, correct #21c45d.

## Figure
Iso helper: cube (x, y up, z depth), size s: `X = ox + (x − z)·s·0.866`, `Y = oy − y·s − (x + z)·s·0.5`, z = depth away from the viewer, draw large x + z first, three shades per cube
(voxel drawing: `2026-12-21-three-tunnel-cube/Composition.tsx`, whose own mkP has + (dx + dz) with dx, dz toward the viewer: feed it cells dx = 3 − z, dy = y, dz = 2 − x and it draws exactly this, so the L is on the lower-right face and the 4-long side on the lower left, as in the bank figure; visible faces: top, z = 0 front, x = 0 left). No length is a ruler for the answer (it is a count), so true scale is fine.

Solid: L front (lower right in the bank figure, z = 0) = column of 3 squares at the left (x = 0, the near edge), foot 2 more squares to the right (x = 1, 2); 4 cubes deep. 20 cubes.
Flat "map" = the same L as five 110 px squares. Squares: T (top), U (under it), K (corner), F (foot middle), E (foot end). Tips = T and E.

## Scenes
- intro: solid big, a violet paint wave runs over it. question L2: depth label "4"; L3: the front L outlined; L4: paint incl. an arrow under the bottom, "20 unit cubes"; L5: choices.
- asked L1: two glued cubes, the shared face stays white; L2: goal chip "exactly 3 painted faces".
- sol1-map L1: solid pulls apart into 4 slices along the depth. L2: flat map. L3 T: left, top, right edges glow, "3". L4 U "2", K "2" (left, bottom).
  L5 F "2" (top, bottom), E "3" (top, right, bottom). L6: tips violet, the other three grey-blue.
- sol1-middle L1: one middle slice between its two neighbours. L2: tips highlighted in it. L3: both middle slices, `2 × 2 = 4`.
- sol1-ends L1: front slice, +1 on every map square (4, 3, 3, 3, 4). L2: tips dim. L3: the three 3s glow, "3". L4: back slice same, `3 + 3 = 6`.
- sol1-total L1: `4 + 6`; L2: `= 10`, choice 10 green (reveal beat).
- sol2 L1: solid regroups into five rods of 4. L2: end cubes outlined. L3: tip rod labels 4 3 3 4, the 3s glow. L4: other rod 3 2 2 3, the 3s glow.
  L5: "2" on each rod, `5 × 2 = 10`. L6: chip "same slice all the way → rods".
- traps: red cards. L1 4 = middle slices only. L2 6 = end slices only. L3–L4 8 = 2 tips × 4 slices; end-slice tips show 4 faces. L5 12 = 3 × 4 slices; middle has 2.
- variant: L 4 tall, 4 wide (7 squares), 6 deep, 42 cubes. L1 the L, L2 depth "6" + paint, L3 question.
- variant-answer L1: map with 3 on the two tips, 2 on the other five. L2 `4 × 2 = 8`. L3 `2 × 5 = 10`. L4 `8 + 10`. L5 `= 18`.
- recap L1: map + "end slice: +1". L2: SignOff "See you at the next one!".

## Not on screen early
10: not before the reveal line (choice row excepted). 18: not before the last line of variant-answer. Solution counts and colours: not before the pause.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Paint Bath!" + the solid half dipped in violet paint, no numbers on cubes, no map.

## As built (where it differs from the plan above)
- Slices are pulled 3.2 cubes apart so every slice shows its whole L; glued faces are white, painted ones violet. Slice names sit at the lower left.
- question L3 also labels "5 squares"; asked shows the full question card, the choices, the solid and two cubes pulled apart (white = glued face).
- sol1-ends: the map shows 3+1 / 2+1 on "one more", then 4 on "four" and 3 on "to three".
- sol2: a grey note "painted faces you can't see count too" explains the 3 on cubes that show one coloured face. The rods are laid out like the L itself; no separate "2" labels, the text rows say "2 cubes count".
- traps: one stage instead of four cards: choice row on top (current trap red, x), the four flat slices below; violet = what the trap counts, amber = missed, red = wrong, green = right.
- variant-answer: the map of the new L plus six small slices (front, 4 middle, back).
- Thumb: hook "Why White Inside?" (no title word); the painted solid on a pale violet card with the front foot-end cube slid out, so two glued white faces show. No water, no slices (that is Solution 1).
- Captions: no-break spaces keep numbers with their words (narration.json `captions`), nothing re-voiced.
