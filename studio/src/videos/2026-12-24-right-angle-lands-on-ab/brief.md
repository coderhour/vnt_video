# Build brief: 2026-12-24-right-angle-lands-on-ab
Question `amc_practice_amc8_mock_test_template:c2-483`. Answer **9** (index 1). Variant answer **4**. NEAR to `2026-11-16-right-angle-on-side` (the same rectangle, but it asks DP + PC: only its
rectangle-drawing code helps; its DP = 15 and PC = 20 labels are not used here).
Prompt (verbatim): "In rectangle \(ABCD\), \(DC = 25\) and \(BC = 12\). Point \(P\) is on side \(AB\), closer to \(A\) than to \(B\), and angle \(DPC\) is a right angle. What is \(AP\)?" Choices: 8, 9, 12, 13, 16.

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene. Numbers on screen = numbers spoken in that line.
- Full prompt card + five choice chips on screen by ~8 s. Value chips WITHOUT letters (A, B, C are points here, and the voice names choices by value).
- Pixels: 1920×1080 frame, y down; stage above y ≈ 860; figure on the left (x < 800), equation rows on the right (x 860–1880), one equality per row, KaTeX ≥ 56 px, `\dfrac` only.
- Colours: triangle / rectangle `#333333`, known or matching pieces `#0cc281`, unknown piece `#7b61ff`, traps `#ef4343`, correct `#21c45d`.
- Reveal lines: chime at the END of the line, the one strong motion beat. Pause cards: `<Countdown seconds={5}>`, question still visible.
- Chip "AMC 8-style · Level 4". Tag "not drawn to scale" on every pre-pause figure and on the variant card.
- Orientation as in the bank: A bottom-left, B bottom-right, C top-right, D top-left; P on the BOTTOM side.
- Never before sol1: angle arcs, 144, 16 as PB. Never 9 as AP before sol1-finish L5 (the reveal). Variant: never 4 before variant-answer L3.

## Figures
**P (intro → try1), OFF scale:** A = (120, 700), B = (720, 700), C = (720, 460), D = (120, 460), P = (240, 700).
(DC 600, BC 240, AP 120 px; the angle at P is truly 90°. With 25 or 12 as a ruler AP looks like 5 or 6: nearest 8.) Labels 25 above DC, 12 right of BC, "?" under AP, square mark at P.
**S (sol1 → traps, recap), TRUE, 25 px per unit:** A = (110, 720), B = (735, 720), C = (735, 420), D = (110, 420), P = (335, 720). Morph P → S at the start of sol1-angles.
**V-P (variant, try2), OFF scale:** A = (120, 740), B = (720, 740), C = (720, 452), D = (120, 452), P = (336, 740). Labels 20, 8, "?".
**V-S (variant-answer), TRUE, 30 px per unit:** A = (120, 700), B = (720, 700), C = (720, 460), D = (120, 460), P = (240, 700). (The same shape as figure P.)

## Scenes
- intro: rectangle draws, a square corner pops in at P on the bottom edge (don't slide it: the right angle also works at the mirror spot). No numbers.
- question: L2 labels 25 and 12; L3 P and its square mark pulse; L4 AP glows, chips pulse 8, 9, 12, 13, 16.
- asked: L1 25 copies down to AB, brackets AP and PB; L2 AP bracket, tag pulses.
- sol1-angles: L1 tint DAP green, PBC purple; L2 square marks at A and B; L3 the straight line at P: three arcs, 180°, then 90° in the middle; L4 the outer two arcs, `sum = 90°`;
  L5 arcs at D and P inside DAP, `sum = 90°`; L6 the arc at D and the arc at P in PBC get the same colour, pill "similar". Row order: angle DPA is in both sums, so the leftovers match.
- sol1-sides: L1 the triangles stand side by side, turned the same way; L2 AD gets its own label 12, `\dfrac{AP}{AD} = \dfrac{AP}{12}`, then `\dfrac{AP}{12} = \dfrac{12}{PB}`; L3 `AP × PB = 12 × 12`, `AP × PB = 144`.
- sol1-finish: table product 144 | sum. L1 header with 144 and 25; L2 row 12, 12 → 24; L3 row 8, 18 → 26 ✗ and an empty row between the two; L4 16 goes in that row as PB, `144 ÷ 16`, no result; L5 `144 ÷ 16 = 9`, 9 fills the row, chip 9 ✓ (reveal); L6 sum 9 + 16 = 25 ✓, `AP = 9` green on the figure.
- sol2: figure S. L2 `DP² + PC² = 25²`, `25² = 625`; L3 `DP² = 81 + 144`, `DP² = 225`; L4 PB 16, `PC² = 256 + 144`, `PC² = 400`; L5 `225 + 400 = 625` ✓, AP glows as the shorter piece; L6 "when to use it" pill.
- traps: L1 chip 16, PB red; L2 chip 12, BC red, `12 × 13 = 156`, `156 > 144`; L3 chip 13, `25 − 12 = 13`; L4 middle tick of AB, P ghost at 13 right of it; L5 chip 8, `8 × 17 = 136`, `136 ≠ 144`.
- variant / try2: V-P + card "DC = 20, BC = 8, P closer to A, angle DPC = 90°. AP = ?". No choices.
- variant-answer: V-S. L1 `AP × PB = 8 × 8`, `= 64`; L2 `AP + PB = 20`, `2 + 32 = 34` ✗; L3 `AP = 4`; L4 `4 × 16 = 64`, `4 + 16 = 20`.
- recap: L1 square corner on a line, two tints; L2 "product + sum"; L3 `<SignOff text="Until next time!" />`.

## Traps
16 = PB · 12 = BC · 13 = 25 − 12 · 8 = no natural slip: 8 × 17 = 136, not 144.

## Thumb
Hook "Where's the Corner?" (last word red). Figure P with 25, 12, the square mark and "?" on AP. No tinted triangles, no answer.
