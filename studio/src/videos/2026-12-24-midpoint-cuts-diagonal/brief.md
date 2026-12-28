# Build brief: 2026-12-24-midpoint-cuts-diagonal
Question `amc_practice_amc8_mixed_template:c1-725`. Answer **16** (first choice, index 0). Variant (15 by 12, AE = 5, CF = 4): **45**.
Parent: `2026-11-29-midpoint-lines-diagonal` (its scenes are named below). Contract: `narration.json` (50 lines) + `verify.py`.

Prompt (verbatim): "Rectangle \(ABCD\) is \(12\) by \(8\). \(E\) and \(F\) are the midpoints of \(AB\) and \(BC\). Diagonal \(AC\) meets \(DE\) at \(X\) and \(DF\) at \(Y\). What is the area of the shaded triangle \(DXY\)?"
Choices: 16, 18, 20, 24, 32. **Chips have NO letters** (A–E are points here); the voice names choices by value.

## Rules for every scene
- 1920×1080, stage above y ≈ 860; numbers ≥ 48 px, rows ≥ 56 px, `\dfrac`, one equation per row. In text chips write 1/3 (Nunito has no ⅓). Shown == said, line by line.
- Prompt card AND the choice row are on screen from question L1. Reveals: chime at the END of the line.
- `caption_digits` is on with a `captions` map. Line numbers are 1-based inside each scene.

## Figure = the parent's, flipped top to bottom
Rectangle corners keep their letters and places; the lines now start at D (top left). Parent names → here: A → D, B → C, C → B, D → A,
E → F, F → E, P → Y, Q → X, "area 72" → sides "12" (bottom) and "8" (left).
A (200, 700), B (960, 700), C (960, 320), D (200, 320), E (580, 700), F (960, 510), X (453.3, 573.3), Y (706.7, 446.7).
Drawn 2 : 1, not 12 : 8 (small grey tag "not to scale"). The shaded part is 1/6 of ANY such rectangle, so the two ruler readings (12 as ruler, 8 as ruler) always multiply to 16²:
one is ≤ 16, the smallest choice, whatever the shape (asserted). At 2 : 1 they read 12 and 21⅓, neither exactly 16, so 2 : 1 stays. Colours as in the parent: XAE / XCD purple, YCF / YAD amber, DXY pale green.

## Must not be on screen early
- Before the pause: no ticks on AC, no "1/3", no grid, no 96, no 48.
- 16 as a result or green on chip 16: not before sol1-area L5 (L4 shows `\dfrac13 \times 48 = ☐`).
- Variant: no "1/4" before variant-answer L2, no 45 before L6.

## Scenes
- **intro**: figure, DXY pulses with "?".
- **question** (parent): L2 labels 12 and 8; L3 E, F with midpoint ticks; L4 AC, DE, DF light up (the lines are drawn from the intro on), X, Y; L5 DXY glows, chips pulse.
- **asked** (parent, plus the question card and the choices): L1 DXY and its corner D glow; L2 X and Y get "?" hints along AC.
- **sol1-x** (parent `sol1-p`): bowtie XAE / XCD; rows `AE = \dfrac12 AB`, `AB = DC`, `AE = \dfrac12 DC`; L5 `AX = \dfrac12 XC`; L6 thirds ticks on AC, 1 and 2 parts.
- **sol1-y** (parent `sol1-q`): bowtie YCF / YAD; `CF = \dfrac12 CB`, `CB = AD`, `CY = \dfrac12 YA`; L3 `CY = \dfrac13 AC`.
- **sol1-area** (parent): L1 pieces AX, XY, YC marked as thirds. L2 `12 \times 8 = 96`, `96 \div 2 = 48` with DAC shaded. L3 dashed height from D to AC, foot (352, 624)
  (outside XY, fine). L4 `\dfrac13 \times 48 = ☐`. L5 **16**, chip 16 green.
- **sol2** (parent grid, flipped; no value inside the boxes): box = 253.3 × 126.7 px, count from D, down = screen down.
  L2 E at (1½ across, 3 down), measured first, then the staircase 1 across, 2 down. L3 arrows from D (1 across, 2 down) and from A along the diagonal (1 across, 1 up) meet at dot X.
  L4 F at (3 across, 1½ down), staircase 2 across, 1 down. L5 from D (2 across, 1 down) and from A (2 across, 2 up) meet at dot Y.
  L6 2 × 2 block from D, x 200–706.7, y 320–573.3. L7 each corner shown as half of its rectangle (1 × 2, 1 × 1, 2 × 1), then flies out: 1 (left, D–X), ½ (bottom right, X–Y), 1 (top, D–Y).
  L8 "1½ boxes left", `1½ \div 9 = \dfrac16`, `\dfrac16 \times 96 = 16`. L9 "Pick this when…" card, from "When the points" (16 stays up ≥ 2 s).
- **traps**: below.
- **variant / try2** (parent): same rectangle, labels 15 (bottom) and 12 (left); E (453.3, 700) with "5" on AE, F (960, 446.7) with "4" on CF,
  X (390, 605), Y (770, 415). No midpoint ticks, no choices.
- **variant-answer** (parent; DXY green only from L4, so the bowties read as one colour): L1 `5 : 15 = 1 : 3`. L2 `AX = \dfrac14 AC`. L3 `4 : 12 = 1 : 3`, `CY = \dfrac14 AC`. L4 `XY = \dfrac12 AC`.
  L5 `15 \times 12 \div 2 = 90`, `90 \div 2 = ☐`. L6 **45**.
- **recap**: L1, L2 cards. L3 `<SignOff text="Have fun drawing!" />`.

## Traps (one line each)
- 24: half of DAC, as if XY were half of AC. (L1–L2)
- 32: two thirds of DAC, the two white pieces DAX and DYC (left white, outlined in red). (L3)
- 18, 20: no natural slip. Three equal triangles fill 48, but `3 \times 18 = 54` and `3 \times 20 = 60`. (L4–L5)

## Thumb
Chip "AMC 8 Practice", hook **"What's the Green Part?"** (last word red). Figure: the flipped rectangle with 12, 8, AC, DE, DF and DXY green.
No thirds ticks, no 16, no choices. Not the parent's "How Much Is Shaded?".
Title: "12 by 8, Two Midpoints, One Triangle | AMC 8 Geometry".
