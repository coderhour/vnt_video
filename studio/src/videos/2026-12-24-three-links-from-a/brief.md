# Build brief: 2026-12-24-three-links-from-a
Question `amc_practice_amc8_geometry_template:c1-062` (Level 4, badge "AMC 8-style · Level 4"). Answer **84** (choice **E**, index 4). Variant answer: **105 (angle C = 50 given instead)**.
Prompt (verbatim on the card): "In triangle \(ABC\), point \(D\) is on \(AC\) with \(AD = DB = BC\). If \(\angle A = 32^\circ\), what is \(\angle ABC\) in degrees?"
Choices: (A) 52, (B) 58, (C) 64, (D) 76, (E) 84.
Nearest video: `2026-12-21-four-equal-links`. NEAR, not the same problem. Borrow colored small triangles, one fill per triangle; equal-side ticks; equation rows on the right panel. Not its x-ladder: this script uses real numbers, no x.
`narration.json` and `verify.py` are the contract. Lines below are 1-based within each scene (`at()` is 0-indexed).

## Figures (px on 1920×1080, y down; card and equation rows go right of x = 1040)
- Main: A (152, 760), B (818, 240), C (948, 760), D (688, 760). True AD = DB = BC chain, drawn with angle A = 38 (labelled 32°), so the drawn angle ABC is 66 (nearest choice 64) and the ticks are honest. Segments AB, BC, AC, BD; one tick each on AD, DB, BC; "32°" arc at A; "?" arc over the WHOLE angle ABC.
- Variant figure, drawn A = 33, C = 66: same ticks, label "50°" at C, "?" at B, no label at A. Points: A (140, 707), B (776, 293), C (960, 707), D (592, 707).
- Both figures say "not to scale". The angles named here are the DRAWN ones (from verify.py); labels show the question's numbers only.
- When the voice says "Choice A…E", light the CHIP, never the point with the same letter.

## Not before its line
- 64° anywhere: sol1-outside L2. 52° as an angle: sol1-dbc L3. 84 or a ✓ on chip E: sol1-close L3 (L2 shows `32° + 52° =` with an empty box).
- 25°: variant-answer L2. 105: variant-answer L4 (L3 shows `180° − 75° =` with an empty box).

## Scenes
- **intro**: the figure alone, corner B's arc pulses. Numbers: 3 (the ticks).
- **question**: prompt card and choice chips up from L1. L2 D pulses; L3 ticks flash AD, DB, BC in turn; L4 32° then "?"; L5 chips pulse.
- **asked**: L1 a dot travels A → D → B → C along the ticked segments; L2 "?" at B pulses, note "not drawn to scale".
- **try1**: Countdown 5 with the card, figure and chips.
- **sol1-abd**: L1 split the figure into teal ABD and violet DBC. L2 rule card: a small isosceles triangle, two ticks, two matching arcs. L3 arc ABD copies from A: "32°".
- **sol1-outside**: L1 arc BDC (C side of D). L2 the two 32° arcs fly into it: `32° + 32° = 64°`. L3 two rows: `∠ADB + ∠BDC = 180°` (line A–D–C glows) and `∠ADB + 32° + 32° = 180°` (triangle ABD glows).
- **sol1-dbc**: L1 the 64° copies to C. L2 `64° + 64° = 128°`. L3 `180° − 128° = 52°`, arc DBC gets "52°".
- **sol1-close**: L1 the two pieces of corner B glow, teal and violet. L2 `32° + 52° =`. L3 `= 84°`, chip E green ✓, chime at the END of the line.
- **sol2**: fresh big triangle, BD faded. L2 A 32°, C 64°. L3 `32° + 64° = 96°`; row `sum = 180°`. L4 `180° − 96° = 84°`. L5 tip card.
- **traps**: L1 chip A, arc DBC red. L2 chip C, arcs at D and C red. L3 chip B, inset triangle with a right-angle box at C, `90° − 32° = 58°`. L4 `∠C = ∠BDC = 64° ≠ 90°`. L5 chip D, `180° − 32° − 76° = 72° ≠ 64°`. L6 tip card.
- **variant / try2**: variant figure and card "AD = DB = BC, ∠C = 50°. ∠ABC = ?". No choices.
- **variant-answer**: L1 50° copies from C to BDC. L2 50° splits into two 25° arcs at A and ABD. L3 `25° + 50° = 75°`, `180° − 75° =`. L4 `105°`, chime at the end.
- **recap**: L1 the chain replay on the first figure. L2 corner B with its two pieces and the "?" over both. L3 `<SignOff text="Follow the tick marks!" />`.

## Traps, one line each
- A 52: angle DBC, one piece of B (bank note).
- B 58: C taken as a right angle, 90 − 32.
- C 64: angle BDC = angle C (bank note).
- D 76: no natural slip; it forces C = 72, but C must be 64.

## Thumb
Chip "AMC 8 Practice", hook **"Follow the Ticks"**, the figure with 32° and a big violet "?" over the whole corner B. No 52°, 64° or 84°, no split colors.
