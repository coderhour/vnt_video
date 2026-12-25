# Build brief: 2026-12-24-extra-point-beside-equilateral
Question `amc_practice_amc8_geometry_template:c1-083` (Level 4, badge "AMC 8-style · Level 4"). Answer **30** (choice **B**, index 1). Variant answer: **35 (AB = AC, angle BAC = 70, angle CAD = 50)**.
Prompt (verbatim on the card): "Triangle \(ABC\) is equilateral. Point \(D\) is on the other side of line \(AC\) from \(B\), with \(AD = AB\) and \(\angle CAD = 40^\circ\). What is \(\angle BDC\) in degrees?"
Choices: (A) 20, (B) 30, (C) 40, (D) 60, (E) 70.
Nearest video: `2026-12-21-one-cut-two-isosceles`. NEAR, not the same problem. Borrow only its style (one glow per triangle, equation panel); the figure is new.
`narration.json` and `verify.py` are the contract. Lines below are 1-based within each scene (`at()` is 0-indexed).

## Figures (px on 1920×1080, y down; card and equation rows go right of x = 1040)
- Main: A (390, 760), B (930, 760), C (539, 240), D (170, 266). AB = AC = AD are true, but angle BAC is drawn 74 and CAD 40, so the drawn angle BDC is 37 (nearest choice 40). BC carries the same tick although it is drawn a little longer: the "not to scale" note must be on screen. A truly equilateral drawing always measures the answer, whatever CAD is: don't use the bank figure. Segments AB, BC, CA, AD, BD, CD; one tick on AB, BC, CA, AD; "40°" at CAD; "?" at BDC.
- Variant figure, drawn with BAC 58 and CAD 60: ticks on AB, AC, AD only (NOT BC), labels 70° and 50° at A, "?" at BDC. Points: A (402, 746), B (960, 746), C (698, 273), D (140, 254).
- Both figures say "not to scale". The angles named here are the DRAWN ones (from verify.py); labels show the question's numbers only.
- When the voice says "Choice A…E", light the CHIP, never the point with the same letter.

## Not before its line
- 70° at D: sol1-acd L4. 40° at D (angle ADB): sol1-abd L3. Before the pause no angle but CAD 40° is labelled (not even 60°).
- 30 or a ✓ on chip B: sol1-close L3 (L2 shows `70° − 40° =` with an empty box). The words "always 30": sol2 L4.
- Variant 35: variant-answer L5 (L4 shows `65° − 30° =`).

## Scenes
- **intro**: the figure; a violet view cone from D toward BC opens and pulses "?".
- **question**: prompt card and chips up from L1. L2 triangle ABC with ticks; L3 D appears across AC, then AD with its tick; L4 40°, then "?" at D; L5 chips pulse.
- **asked**: L1 all four ticks flash; L2 DB and DC glow, "?" between them, note "not drawn to scale".
- **try1**: Countdown 5 with the card, figure and chips.
- **sol1-acd**: L1 AB, BC, CA, AD glow in turn. L2 rule card (two ticks, two matching arcs). L3 triangle ACD teal, matching arcs at C and D. L4 `180° − 40° = 140°`, `140° ÷ 2 = 70°`. L5 "70°" at ADC.
- **sol1-abd**: L1 triangle ABD violet, matching arcs at B and D. L2 `60° + 40° = 100°` at A. L3 `180° − 100° = 80°`, `80° ÷ 2 = 40°`, "40°" at ABD and ADB.
- **sol1-close**: L1 zoom on D: the 70° arc from DA to DC, line DB cuts off the 40° next to DA. L2 `70° − 40° =`. L3 `= 30°`, chip B green ✓, chime at the END of the line.
- **sol2**: here draw ABC truly equilateral. L1 the 40° label becomes "t", D swings on the circle around A between t = 25 and t = 100 (true positions, one at a time); small tag "t < 120°, or B, A, D line up". L2 `∠ADC = (180° − t) ÷ 2`. L3 `∠ADB = (180° − t − 60°) ÷ 2`. L4 the difference: `60° ÷ 2 = 30°`. L5 tip card. KaTeX fractions with \dfrac.
- **traps**: L1 chip C, ADB red. L2 chip E, ADC red. L3 chip A, arc CBD red, `60° − 40° = 20°` (ABC 60° minus ABD 40°). L4 chip D, 60° copied from the triangle to D. L5 red ✗ on the copy. L6 tip card.
- **variant / try2**: variant figure and card "AB = AC = AD, ∠BAC = 70°, ∠CAD = 50°. ∠BDC = ?". No choices.
- **variant-answer**: L1 `180° − 50° = 130°`, `130° ÷ 2 = 65°` at ADC. L2 `70° + 50° = 120°`. L3 `180° − 120° = 60°`, `60° ÷ 2 = 30°` at ADB. L4 `65° − 30° =`. L5 `35°`, chime at the end.
- **recap**: L1 triangles ACD and ABD glow in turn. L2 zoom on D, one arc taken from the other. L3 `<SignOff text="Stay curious!" />`.

## Traps, one line each
- A 20: angle CBD, 60 − 40.
- C 40: angle ADB (bank note).
- D 60: an equilateral angle copied to D.
- E 70: angle ADC (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"What Does D See?"**, the figure with ticks, 40° and the violet "?" at D. No other angle, no answer.
