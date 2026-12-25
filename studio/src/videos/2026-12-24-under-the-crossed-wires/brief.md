# Build brief: 2026-12-24-under-the-crossed-wires

`amc_practice_amc8_geometry_template:c1-598` (Level 4). Answer **5** = choice B (correct_index 1). Variant answer **12**.
NEAR of `2026-11-01-fence-corner`. `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "Two poles stand straight up, \(20\) m apart. One is \(4\) m tall and the other is \(12\) m tall. A wire runs from the top of each pole to the bottom of the other. How far from the shorter pole is the point on the ground directly below where the wires cross, in meters?"
Choices, in order: (A) 3 (B) 5 (C) 10 (D) 15 (E) 16

## Global rules
- Badge "AMC 8-style". Question card and the five choice chips on screen from question L1. Numbers ≥ 48 px. Captions carry the maths as digits.
- Numbers appear when spoken, not before. Traps in red #ef4343, the answer in green #21c45d. Strong beat + chime only on the two reveal lines.

- Before the pause: no triangles shaded, no crossing height, no split of the ground. No 5 before sol1-split L5 on the figure, no 1 : 3 before sol1-split L2,
  no 3 m crossing height before sol2 L5. Variant: no 12, no 2 : 3 before variant-answer.

## Figure
- Pre-pause, OFF-scale (px, ground y = 0, y up; verify.py checks): shorter pole x = 0, height 180; taller pole x = 900, height 280. Wires top → other foot,
  crossing at x = 352, height 110. Labels 4, 12, brace 20, "?" brace from the shorter pole to the point below the crossing (thin dashed drop line).
- From sol1 on, true scale 42 px per meter: poles 168 and 504 tall, 840 apart; crossing at (210, 126).
- Variant pre-pause, OFF-scale: poles 350 and 380 tall, 900 apart, crossing at x = 432. True scale (30 px/m) in variant-answer: 180, 270, 900, crossing x = 360.
- Small triangle green #0cc281, big triangle violet #7b61ff, wires amber.

## Scenes (all new drawings)
- intro: wires glow; a raindrop falls from the crossing to the ground, "?" where it lands. No numbers.
- question: L2 brace 20; L3 labels 4 and 12; L4 the wires draw themselves; L5 dashed drop line + dot; L6 "?" brace, chips pulse in order.
- asked: L1 arrow along the ground from the shorter pole. L2 heights and gap glow, "?" at the crossing height.
- try1: pause card, 5 s countdown, question visible.
- sol1: L1 shade both triangles (the bow tie: pole – crossing – pole). L2 name the sides 4 and 12. L3 parallel marks on the poles, equal angle arcs.
  L4 a copy of the small triangle turns 180° and grows ×3 onto the big one, exact fit.
- sol1-split: L1 12 = 3 × 4. L2 widths under each triangle: 1 part | 3 parts. L3 four equal blocks along the ground, brace 20. L4 "20 ÷ 4", first block glows.
  L5 reveal 5, chip B green.
- sol2: L1 a walker under the wires. L2 ticks at 5, 10, 15, 20. L3 first wire heights 4, 3, 2, 1, 0 at the ticks. L4 second wire 0, 3, 6, 9, 12.
  L5–6 at the first tick both read 3 and the crossing pulses. L7 text only.
- traps: A the drop line, height 3; C the middle, 10 | 10; D brace 15 to the taller pole; E "20 − 4 = 16" crossed out; L5 1 : 3 blocks.
- variant / try2: new figure 6, 9, 30, "?"; pause card.
- variant-answer: L1 6 : 9 = 2 : 3. L2 five blocks, 2 + 3. L3 "30 ÷ 5 = 6". L4 reveal 12. L5 12 | 18.
- recap: L1 bow tie. L2 ground split a : b. L3 SignOff "See you soon!".

## Traps
A 3 = crossing height (our story); C 10 = halfway; D 15 = from the taller pole; E 16 = 20 − 4.

## Thumb
Hook "Lands Where?". Off-scale poles and crossed wires, a raindrop below the crossing, "?" on the ground; no shading, no split.
