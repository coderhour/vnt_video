# Build brief: 2026-12-24-corner-b-three-times
Question `amc_practice_amc8_geometry_template:c1-091` (Level 4, badge "AMC 8-style · Level 4"). Answer **80** (choice **D**, index 3). Variant answer: **72 (BD cuts corner B exactly in half)**.
Prompt (verbatim on the card): "In triangle \(ABC\), point \(D\) is on \(AC\) with \(AB = BD = DC\). Also \(\angle ABC\) is \(3\) times \(\angle ABD\). What is \(\angle BAC\) in degrees?"
Choices: (A) 40, (B) 60, (C) 70, (D) 80, (E) 100.
Nearest video: `2026-11-18-double-angle-perimeter`. NEAR, not the same problem. Borrow only the look of the angle chase; the problem is different (no lengths, no perimeter). The slice fans of `2026-12-21-one-cut-two-isosceles` (kx = k wedges) fit better.
`narration.json` and `verify.py` are the contract. Lines below are 1-based within each scene (`at()` is 0-indexed).

## Figures (px on 1920×1080, y down; card and equation rows go right of x = 1040)
- Main: A (140, 717), B (316, 283), C (960, 717), D (491, 717). True AB = BD = DC, drawn with angle C = 34, so the drawn angle A is 68 (nearest choice 70). One tick on AB, BD, DC. "?" arc at A. The bank figure is to scale: don't use it.
- Variant figure, drawn with C = 33: same ticks, two equal-angle marks at B (ABD and DBC), "?" at A, note "not to scale". Points: A (140, 707), B (324, 293), C (960, 707), D (508, 707).
- Both figures say "not to scale". The angles named here are the DRAWN ones (from verify.py); labels show the question's numbers only.
- When the voice says "Choice A…E", light the CHIP, never the point with the same letter.

## Not before its line
- No x before sol1-name L1; no degree value on the figure before sol1-close L2 (x = 20°).
- 80 or a ✓ on chip D: sol1-close L4 (L3 shows `4 × 20° =` with an empty box). 60° and 40° as angles: sol2 L4.
- Variant x = 36: variant-answer L3. 72: variant-answer L5 (L4 shows `2 × 36° =`).

## Scenes
- **intro**: figure with ticks flashing; corner B's arc pulses with a "clue" tag.
- **question**: prompt card and chips up from L1. L2 D pulses; L3 ticks flash AB, BD, DC; L4 whole corner B "3 ×" next to piece ABD, then "?" at A; L5 chips pulse.
- **asked**: L1 the two pieces of B glow, teal (ABD) and violet (DBC). L2 "?" at A, note "not drawn to scale".
- **try1**: Countdown 5 with the card, figure and chips.
- **sol1-name**: L1 one slice in ABD, "x". L2 whole corner `3x`, then `3x − x = 2x` as two slices in DBC.
- **sol1-dbc**: L1 triangle BDC glows with ticks DB, DC. L2 the two slices copy to C, "2x".
- **sol1-abd**: L1 arc ADB (A side of D), its two far angles DBC and C flash; rule tag "outside angle = two far angles added". L2 `2x + 2x = 4x`, four slices at ADB. L3 triangle ABD glows with ticks BA, BD; the four slices copy to A, "4x".
- **sol1-close**: L1 `4x + 4x + x = 9x`. L2 `9x = 180°`, `x = 20°`. L3 `4 × 20° =`. L4 `= 80°`, chip D green ✓, chime at the END of the line.
- **sol2**: big triangle, BD faded. L2 fans 4x, 3x, 2x at A, B, C. L3 `4x + 3x + 2x = 9x`, `9x = 180°`. L4 tags 80°, 60°, 40°. L5 `60° = 3 × 20°` ✓. L6 tip card.
- **traps**: L1 chip A, corner C red 40°. L2 chip B, corner B red 60°. L3 chip E, arc BDC red, `180° − 80° = 100°`. L4 chip C, test figure with A = ADB = 70°, ABD = 40°. L5 C and DBC 35°. L6 `40° + 35° = 75°`, `3 × 40° = 120° ≠ 75°`. L7 tip card.
- **variant / try2**: variant figure and card "AB = BD = DC, BD cuts ∠ABC in half. ∠BAC = ?". No choices.
- **variant-answer**: L1 slices x, x at B and x at C. L2 `x + x = 2x` at ADB, copied to A. L3 `2x + 2x + x = 5x`, `5x = 180°`, `x = 36°`. L4 `2 × 36° =`. L5 `72°`, chime at the end.
- **recap**: L1 slice x travelling around the first figure. L2 the row `9x = 180°`. L3 `<SignOff text="Chase on!" />`.

## Traps, one line each
- A 40: angle C (bank note).
- B 60: angle ABC (bank note).
- C 70: no natural slip; it gives ABC = 75, not 3 × 40.
- E 100: angle BDC, the straight-line partner of ADB.

## Thumb
Chip "AMC 8 Practice", hook **"Is That Enough?"**, the figure with its three ticks and a big "?" at A. No degrees, no x, no slices.
