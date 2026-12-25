# Build brief: 2026-12-24-tunnel-in-27-cubes

Question `amc_practice_amc8_mock_test_template:c2-607`. Answer **64** (choice E, index 4). Variant answer **184**.
Parent: 2026-12-24-cube-three-tunnels / 2026-11-29-cube-crossed-holes for the drawing only (NEAR: one 1 × 1 tunnel, nothing crosses). `amc_practice_amc8_mixed_template:c1-892` is the same question with other choices.

Prompt (verbatim): "A \(3\) by \(3\) by \(3\) cube is built from \(27\) unit cubes. The \(3\) cubes in a straight line from the center of the front face to the center of the back face are removed, making a tunnel, as shown. What is the surface area of the new solid, including the inside of the tunnel?"
Choices, in this order: A \(52\) · B \(54\) · C \(58\) · D \(60\) · E \(64\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Before the reveal line: no answer, no ✓, no coloured choice chip. No variant answer before `variant-answer`.
intro / question / asked / try1: plain figure only, no solution colours, labels or counts beyond those in the prompt.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices. Font Nunito, numbers ≥ 48 px, traps #ef4343, correct #21c45d.

## Figure
Iso helper: cube (x, y up, z depth), size s: `X = ox + (x − z)·s·0.866`, `Y = oy − y·s + (x + z)·s·0.5`, painter's order, three shades per cube
(reuse the voxel drawing in `2026-12-21-three-tunnel-cube/Composition.tsx`). No length is a ruler for the answer (it is a count), so true scale is fine.

Solid: 3 × 3 × 3 without the column of 3 cubes behind the center of the front face; 24 cubes left. Front = lower-left face in the bank figure: in the helper z grows TOWARD the viewer, so the front is z = 2, the back z = 0.

## Scenes
- intro: the cube turns a little, light shines through the tunnel. question L2: full cube "3 × 3 × 3"; L3: three cubes slide out in a line, front to back; L4: tunnel walls glow; L5: choices.
- asked L1: a fingertip touches one outside square, then one tunnel square; L2: one square "area 1".
- sol1-outside L1: one face, "9". L2: `6 × 9 = 54`. L3: center squares of front and back turn red and drop. L4: `54 − 2 = 52`.
- sol1-tunnel L1: cutaway; floor, ceiling, left, right light up. L2: one wall as a strip of 3 squares. L3: `4 × 3 = 12`.
- sol1-total L1: `52 + 12`; L2: `= 64`, choice 64 green (reveal).
- sol2 L1: solid pulls apart into three rings of 8 cubes. L2: touching faces hatched, "hidden". L3: front ring 8 + back ring 8, "16".
  L4: one ring, outer sides `4 × 3 = 12`. L5: hole sides +4, "16 per ring". L6: `3 × 16 = 48`, `48 + 16 = 64`. L7: chip "every slice the same".
- traps: L1 52 = outside only. L2 54 = plain cube. L3–L4 58 = 54 + 4 (one square per wall, openings kept). L5 60 = 52 + 8 (tunnel two deep).
- variant: 5 × 5 × 5, slot 1 wide × 3 tall in the middle of the front (column 3, rows 2–4), straight through.
- variant-answer L1 `6 × 25 = 150`. L2 `150 − 6 = 144`. L3: slot outline `1 + 3 + 1 + 3 = 8`. L4 `5 × 8 = 40`. L5 `144 + 40`. L6 `= 184`.
- recap L1: "− openings, + walls". L2: walls light up to the back. L3: SignOff "Happy tunneling!".

## Not on screen early
64: not before the reveal line (choice row excepted). 184: not before the last line of variant-answer. Solution counts and colours: not before the pause.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Step Inside!" + the cube with a bright tunnel mouth, no numbers.
