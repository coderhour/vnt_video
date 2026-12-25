# Build brief: 2026-12-24-tower-painted-underneath

Question `amc_practice_amc8_counting_template:c1-788`. Answer **10** (choice E, index 4). Variant answer **34**.
Parent: 2026-12-24-pyramid-7-5-3-1 (TRUE parent, TWIN: same tower, but there the bottom is NOT painted and the answer is 35; reuse its scenes). The assigned 2026-12-21-three-tunnel-cube is unrelated.

Prompt (verbatim): "A tower is built from unit cubes in four layers: a \(7 \times 7\) square, then \(5 \times 5\), then \(3 \times 3\), then one cube on top, as shown. Each layer is centered on the one below. The whole outside, including the bottom, is painted. Then the tower is taken apart. How many of the unit cubes have no paint?"
Choices, in this order: A \(1\) · B \(5\) · C \(8\) · D \(9\) · E \(10\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Before the reveal line: no answer, no ✓, no coloured choice chip. No variant answer before `variant-answer`.
intro / question / asked / try1: plain figure only, no solution colours, labels or counts beyond those in the prompt.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices. Font Nunito, numbers ≥ 48 px, traps #ef4343, correct #21c45d.

## Figure
Iso helper: cube (x, y up, z depth), size s: `X = ox + (x − z)·s·0.866`, `Y = oy − y·s + (x + z)·s·0.5`, painter's order, three shades per cube
(reuse the voxel drawing in `2026-12-21-three-tunnel-cube/Composition.tsx`). No length is a ruler for the answer (it is a count), so true scale is fine.

Solid: centered square layers 7, 5, 3, 1 (one cube high each). The parent may show the pyramid on a floor: here there is NO floor contact, show the tower lifted a little with a
violet underside, and remove any "except the bottom" text. Layer plans = flat squares seen from above. Clean cubes light wood #f3e2c2 with green glow, painted violet.

## Scenes
- intro: tower lifts, paint also sprays from below. question L2–L3: layers light up, labels 7 × 7, 5 × 5, 3 × 3, 1; L4: bottom flashes violet, "bottom too"; L5: choices.
- asked L1: faces outside + underneath tint; L2: goal chip "no paint at all".
- s1-rule L1: one cube; L2: six covers snap on one by one: left, right, front, back, top, bottom (the parent has five).
- s1-bottom L1: 7 × 7 layer alone. L2: seen from below, all violet, "49 painted".
- s1-second L1: 5 × 5 plan on a ghost 7 × 7. L2: outer ring violet. L3: ring peels, 3 × 3 left. L4: the 3 × 3 layer lands on top as roof. L5: `3 × 3 = 9`.
- s1-top L1: 3 × 3 plan, ring violet, center clean. L2: top cube as its roof, "+1". L3: top cube violet. L4: `9 + 1`. L5: `= 10`, choice 10 green (reveal).
- s2 L1: 7 × 7 plan from above, height map (center 4, ring of 8: 3, ring of 16: 2, ring of 24: 1). L2: one stack, top and bottom cube violet.
  L3–L4: side view, step of one on each side, neighbours of a roofed cube light up. L5: center stack, 2 clean. L6: ring of 8, 1 clean each, "8".
  L7: other stacks nothing; `2 + 8 = 10`. L8: chip "steps on all four sides".
- traps: L1 1 = cube under the top cube only. L2 9 = missed that cube. L3 8 = stacks of three only. L4 5: too few, the 5 × 5 layer alone hides 9.
  L5 35 (not a choice; grey card) = bottom left dry (25 + 9 + 1).
- variant: layers 9, 7, 5, 3, painted below too. variant-answer L1: 9 × 9 all violet. L2: 5 × 5 left, "25". L3: 3 × 3 left "9", top layer violet. L4 `25 + 9`. L5 `= 34`.
- recap L1: cube with six covers. L2: SignOff "See you at the next one!".

## Not on screen early
10: not before the reveal line (choice row excepted). 34: not before the last line of variant-answer. Solution counts and colours: not before the pause.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Who Stays Clean?" + the tower lifted, violet paint dripping from its underside, no numbers.
