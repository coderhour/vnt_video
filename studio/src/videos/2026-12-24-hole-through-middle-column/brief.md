# Build brief: 2026-12-24-hole-through-middle-column

Question `amc_practice_amc8_mixed_template:c1-892`. Answer **64** (choice D, index 3). Variant answer **192**.
Parent: `2026-12-24-tunnel-in-27-cubes` (TWIN: the same solid and question, bank c2-607; other choices, hook and variant). Its drawing plan is reused.

Prompt (verbatim): "A \(3\) by \(3\) by \(3\) cube is made of unit cubes. The middle column of \(3\) cubes, from the center of the front face to the center of the back face, is removed to make a square hole. What is the total surface area of the new solid, inside and out?"
Choices, in this order: A \(52\) · B \(54\) · C \(62\) · D \(64\) · E \(66\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Lines (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. intro / question / asked / try1: plain figure only, no solution colours or counts.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices. Numbers ≥ 48 px, traps #ef4343, correct #21c45d.

## Figure
Iso helper: cube (x, y up, z depth), size s: `X = ox + (x − z)·s·0.866`, `Y = oy − y·s + (x + z)·s·0.5`, painter's order, three shades per cube
(voxel drawing in `2026-12-21-three-tunnel-cube/Composition.tsx`). The answer is a count of squares, not a length, so true scale is fine.
Solid: 3 × 3 × 3 without the 3 cubes behind the center of the front face; 24 cubes left. "Column" here runs front to back, NOT up and down.

## Scenes
- intro: whole cube, a square peg pokes out of the back and light shines through.
- question L2: full cube "3 × 3 × 3", "27 unit cubes"; L3: the three cubes slide out front to back; L4: "inside and out"; L5: choice row.
- asked L1: a fingertip touches an outside square, then a tunnel square; L2: one square "area 1".
- sol1-outside L1: one face, "9". L2: `6 × 9 = 54`. L3: center squares of front and back turn red and drop. L4: `54 − 2 = 52`.
- sol1-tunnel L1: cutaway; floor, ceiling, left, right light up. L2: one wall as a strip of 3. L3: `4 × 3 = 12`.
- sol1-total L1: `52 + 12`; L2: `= 64`, choice D green (reveal, chime).
- sol2 L1: solid pulls apart into three rings of 8 cubes. L2: touching faces hatched, "hidden". L3: front 8 + back 8 = 16.
  L4: one ring, outer sides `4 × 3 = 12`. L5: hole sides +4, "16 per ring". L6: `3 × 16 = 48`, then `48 + 16 = 64`. L7: chip "every slice the same".
- traps: chip per line, red. L1 A; L2 B; L3 E `54 + 12 = 66`; L4 C `66 − 4 = 62`; L5 `66 − 2 = 64`, D green.
- variant: 5 × 5 × 5 with a 3 × 3 hole in the middle of the front (columns 2–4, rows 2–4), straight through; walls one cube thick.
- variant-answer L1 `6 × 25 = 150`. L2 `9 + 9 = 18`, `150 − 18 = 132`. L3: hole outline `4 × 3 = 12`. L4 `5 × 12 = 60`. L5 `132 + 60`. L6 `= 192`.
- recap L1: "− openings, + walls". L2: walls light up to the back. L3: SignOff "See you at the next one!".

## Traps
- A 52: the outside after the cut, without the tunnel walls (bank note).
- B 54: the plain cube (bank note).
- C 62: no bank note; "what you'd get if" each opening is subtracted twice, 66 − 4.
- E 66: walls added, openings not subtracted (bank note).

## Not on screen early
64: not before sol1-total L2 (choice row excepted). 192: not before variant-answer L6. Solution counts and colours: not before the pause.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Inside and Out" + the cube with the square hole, no numbers, no coloured walls.

## As built (differs from the plan above)
- Drawing: own perspective-camera cube renderer (`Cube`), not the iso helper; the camera swings from the 3/4 view to straight in for the tunnel walls.
- intro: a square peg pushes the column out of the back; the camera turns until light shows through.
- question L3: the three cubes slide out toward the viewer; arrows mark the front and back centers.
- sol1-tunnel: no cutaway: looking straight down the hole (cropped frame), four coloured walls + four strips of 3.
- sol2 L4: the single ring swings so all four outer sides are seen; L5 looks straight in.
- traps: one card per choice (A, B, E, C, then D green); the figure on the right changes with each line.
- recap L3: a string goes through the hole. Captions: overrides keep maths phrases on one line.
- The back is shown, not only named (after review): sol1-outside L3, sol2 L3 and variant-answer L2 turn the solid around ("seen from the front / back"); in the variant the 9 red squares show on both sides.
- sol2: the front + back panel stays up into L4 so "8 + 8 = 16" is readable for 2 s; the two 16s keep their colours (violet = one ring's sides, amber = front and back).
