# Build brief: 2026-12-24-top-cut-three-to-one
Question `amc_practice_amc8_geometry_template:c1-085` (Level 4, badge "AMC 8-style · Level 4"). Answer **120** (choice **D**, index 3). Variant answer: **144 (angle DAC = 7 times angle BAD)**.
Prompt (verbatim on the card): "In triangle \(ABC\), \(AB = AC\). Point \(D\) is on \(BC\) with \(AD = BD\), and \(\angle DAC\) is \(3\) times \(\angle BAD\). What is \(\angle BAC\) in degrees?"
Choices: (A) 90, (B) 100, (C) 108, (D) 120, (E) 135.
Nearest video: `2026-12-21-one-cut-two-isosceles`. NEAR, not the same problem. Borrow its x-slice fans (k wedges of x), its half-disc of slices and the equation panel. CHANGED: there is NO CD = CA here (never draw a tick on DC, no 2x at D); instead angle DAC = 3x. The answer and choices differ.
`narration.json` and `verify.py` are the contract. Lines below are 1-based within each scene (`at()` is 0-indexed).

## Figures (px on 1920×1080, y down; card and equation rows go right of x = 1040)
- Main: A (550, 404), B (140, 596), C (960, 596), D (390, 596). AB = AC and AD = BD are true, drawn with base angle 25 (top 130, nearest choice 135). One tick on AB and AC, two ticks on AD and BD, nothing on DC. "?" arc over the whole angle BAC. The bank has no figure.
- Variant figure, drawn with base angle 24: same ticks, "?" at the top, note "∠DAC = 7 × ∠BAD". Points: A (550, 409), B (140, 591), C (960, 591), D (386, 591).
- Both figures say "not to scale". The angles named here are the DRAWN ones (from verify.py); labels show the question's numbers only.
- When the voice says "Choice A…E", light the CHIP, never the point with the same letter.

## Not before its line
- No x and no slices before sol1-name L1; no angle values on the figure before sol1-close L3 (x = 30°).
- 120 or a ✓ on chip D: sol1-close L5 (L4 shows `4 × 30° =` with an empty box). 90° as an angle: sol1-check L2.
- Variant x = 18: variant-answer L3. 144: variant-answer L5 (L4 shows `8 × 18° =`).

## Scenes
- **intro**: triangle, the cut A → D draws itself; tags "small" and "3 × as big" on the two top pieces.
- **question**: prompt card and chips up from L1. L2 single ticks; L3 D and double ticks; L4 the two pieces at A with "3 ×", then "?"; L5 chips pulse.
- **asked**: L1 the cut redraws; L2 "?" at the top, note "not to scale".
- **try1**: Countdown 5 with the card, figure and chips.
- **sol1-name**: L1 one slice at B, "x". L2 ticks on AB, AC glow; one slice at C, "x".
- **sol1-top**: L1 triangle ABD glows, the slice at B copies to BAD. L2 three slices fill DAC, "3x". L3 the four slices glow: `x + 3x = 4x`.
- **sol1-close**: L1 the fans at B, C, A pulse. L2 `x + x + 4x = 6x`, `6x = 180°`. L3 `x = 30°`. L4 `4 × 30° =`. L5 `= 120°`, chip D green ✓, chime at the END of the line.
- **sol1-check**: L1 `30° + 30° + 120° = 180°` ✓. L2 BAD 30°, DAC 90°, `3 × 30° = 90°` ✓.
- **sol2**: a half-disc of 180°. L1 the top glows, then the two bases. L2 bars 2x and 4x. L3 the half-disc cut into three 60° wedges, one tagged "bases". L4 the other two tagged "top", `60° + 60° = 120°`. L5 test card "top = 2 × (both bases)". L6 tip card.
- **traps**: L1 chip A, DAC red 90°. L2 chip C, the whole top wrongly tagged "3x". L3 `5x = 180°`, `x = 36°`, `3x = 108°`. L4 the missing slice BAD lights "+x". L5 chip B, `180 − 100 = 80`, `2 × 80 = 160 ≠ 100`. L6 chip E, `180 − 135 = 45`, `2 × 45 = 90 ≠ 135`. L7 tip card.
- **variant / try2**: variant figure and card "AB = AC, AD = BD, ∠DAC = 7 × ∠BAD. ∠BAC = ?". No choices.
- **variant-answer**: L1 slices at B, C, BAD. L2 `7x + x = 8x`. L3 `x + x + 8x = 10x` and `10x = 180°`, then `x = 18°`. L4 `8 × 18° =`. L5 `144°`, chime at the end.
- **recap**: L1 slices copying around. L2 all six slices fly into a half-disc. L3 `<SignOff text="Happy angle hunting!" />`.

## Traps, one line each
- A 90: angle DAC only, 3 × 30.
- B 100: no natural slip; fails the test top = 2 × both bases.
- C 108: 3x taken as the whole top, x + x + 3x = 180.
- E 135: no natural slip; fails the same test.

## Thumb
Chip "AMC 8 Practice", hook **"One Cut, 3 to 1"**, the figure with its ticks and a big "?" at the top. No degrees, no x, no slices.
