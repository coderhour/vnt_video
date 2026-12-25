# Build brief: 2026-12-24-touch-point-from-a
Question `amc_practice_amc8_geometry_template:c1-802`. Answer **6** (index 1). Variant answer **14**. NEAR to `2026-12-14-incircle-missing-leg` (same circle facts, other question: its
corner-square and equal-piece drawing code can be adapted; no scene is identical).
Prompt (verbatim): "Right triangle \(ABC\) has a right angle at \(C\), \(AC = 9\), \(BC = 12\) and \(AB = 15\). The circle inside the triangle touches all three sides and touches \(AB\) at \(P\), as shown. What is \(AP\)?"
Choices: 3, 6, 8, 9, 12.

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene. Numbers on screen = numbers spoken in that line.
- Full prompt card + five choice chips on screen by ~8 s. Value chips WITHOUT letters (A, B, C are points here, and the voice names choices by value).
- Pixels: 1920×1080 frame, y down; stage above y ≈ 860; figure on the left (x < 800), equation rows on the right (x 860–1880), one equality per row, KaTeX ≥ 56 px, `\dfrac` only.
- Colours: triangle / rectangle `#333333`, known or matching pieces `#0cc281`, unknown piece `#7b61ff`, traps `#ef4343`, correct `#21c45d`.
- Reveal lines: chime at the END of the line, the one strong motion beat. Pause cards: `<Countdown seconds={5}>`, question still visible.
- Chip "AMC 8-style · Level 4". Tag "not drawn to scale" on every pre-pause figure and on the variant card.
- Only P is marked before the pause: no other touch points, no radii, no corner square, no equal-piece ticks. Never AP = 6 before sol1-finish L5. Variant: never 28 or 14 before variant-answer.

## Figures (C bottom-left with the square corner, A above it, B to the right)
**P (intro → try1), OFF scale (tall and thin):** C = (300, 800), A = (300, 260), B = (570, 800); circle center (403.1, 696.9), radius 103.1; P = (495.4, 650.8).
(AC drawn twice BC. With 9, 12 or 15 as a ruler AP looks like 7.3, 19.4 or 10.9: never nearest 6.) Labels 9, 12, 15, "?" along AP.
**S (sol1 → traps, recap), TRUE, 50 px per unit:** C = (120, 800), A = (120, 350), B = (720, 800); center (270, 650), radius 150; touches AC at (120, 650), BC at (270, 800), AB at P = (360, 530).
Morph P → S at the start of sol1-square.
**V-P (variant, try2), OFF scale:** figure P's shape again, labels 20 (AC), 21 (BC), 29 (AB), "?" on AP.
**V-S (variant-answer), TRUE, 26 px per unit:** C = (120, 800), A = (120, 280), B = (666, 800); center (276, 644), radius 156; P = (383.6, 531).

## Scenes
- intro: P draws, circle rolls in and settles, P pops, "?" on AP.
- question: L2 square at C; L3 labels 9, 12, 15 pulse; L4 circle glows, P pulses; L5 AP glows, chips pulse 3, 6, 8, 9, 12.
- asked: L1 AP bracket; L2 tag pulses.
- sol1-square: L1 radii to AC and BC, label r; L2 right-angle marks, square fills green; L3 r on the leg pieces at C.
- sol1-pieces: L1 the third touch pair ticks (one tick at A, two at B, three at C); L2 `9 − r` on AC and on AP; L3 `12 − r` on BC and on PB.
- sol1-finish: L1 AP and PB slide into one bar, 15; L2 `(9 − r) + (12 − r) = 21 − 2r`, `21 − 2r = 15`; L3 `2r = 21 − 15`, `r = 3` (don't write `2r = 6`: 6 is the answer); L4 `AP = 9 − 3`, no result; L5 `AP = 6` green, chip 6 ✓; L6 `PB = 12 − 3 = 9`, then `6 + 9 = 15`.
- sol2: figure S, pieces coloured by corner (A green, B purple, C amber), no lengths on the pieces. L1 AC and AB light up, `9 + 15 = 24`; L2 four pieces fly to a bar: A, A, C, B; L3 BC = C + B, 12, under the bar;
  L4 C and B drop out, `24 − 12 = 12`; L5 `AP = 12 ÷ 2`, `AP = 6`; L6 pill with a non-right triangle and its circle.
- traps: L1 chip 3, radius red; L2 chip 9, AC red; L3 PB red, 9; L4 chip 12, `9 + 15 − 12 = 12`; L5 chip 8, `9 − 8 = 1`, `15 − 8 = 7`; L6 `1 + 7 = 8`, red `8 ≠ 12`.
- variant / try2: V-P + card "Right angle at C, AC = 20, BC = 21, AB = 29. AP = ?". No choices.
- variant-answer: V-S. L1 `20 + 29 = 49`; L2 `49 − 21 = 28`; L3 `28 ÷ 2`, no result; L4 `AP = 14`; L5 `r = 6`, `20 − 6 = 14`.
- recap: L1 tick pairs; L2 bar of pieces; L3 `<SignOff text="Keep exploring!" />`.

## Traps
3 = radius · 9 = all of AC (also PB) · 12 = 9 + 15 − 12, not halved · 8 = no natural slip: it would make BC 8.

## Thumb
Hook "Touchdown Spot?" (last word red). Figure P with 9, 12, 15, circle and P glowing. No radius, no square, no answer.
