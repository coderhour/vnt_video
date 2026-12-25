# Build brief: 2026-12-24-two-ticked-corners-x
Question `amc_practice_amc8_geometry_template:c1-080` (Level 4, badge "AMC 8-style · Level 4"). Answer **70** (choice **E**, index 4). Variant answer: **57 (angle B = 50, angle C = 64, AB ≠ AC)**.
Prompt (verbatim on the card): "In triangle \(ABC\), \(AB = AC\) and \(\angle A = 40^\circ\). Point \(D\) is on \(BC\), \(E\) is on \(AB\) with \(BE = BD\), and \(F\) is on \(AC\) with \(CF = CD\). What is \(x\), the measure of \(\angle EDF\)?"
Choices: (A) 40, (B) 55, (C) 60, (D) 65, (E) 70.
Nearest video: `2026-11-19-angle-chase-44`. NEAR, not the same problem. Borrow its tick styles, triangle glows and the straight-line-at-D row. CHANGED: D is on BC, E on AB, F on AC, with BE = BD and CF = CD; angle A is 40.
`narration.json` and `verify.py` are the contract. Lines below are 1-based within each scene (`at()` is 0-indexed).

## Figures (px on 1920×1080, y down; card and equation rows go right of x = 1040)
- Main: A (550, 240), B (296, 760), C (804, 760), D (499, 760), E (385, 578), F (670, 486). All tick marks are true, drawn with B = C = 64 (A = 52, labelled 40°), so the drawn x is 64 (nearest choice 65). BD = 0.4 BC. One tick on AB and AC (upper part, between A and the points E, F), two on BE and BD, three on CF and CD. "40°" at A, "x" at EDF. The bank figure is to scale: don't use it.
- Variant figure, drawn with B = 40, C = 52: NO tick on AB and AC as wholes; two ticks on BE, BD, three on CF, CD; labels 50° at B, 64° at C, "?" at EDF. Points: A (635, 292), B (140, 708), C (960, 708), D (509, 708), E (423, 471), F (682, 352).
- Both figures say "not to scale". The angles named here are the DRAWN ones (from verify.py); labels show the question's numbers only.
- When the voice says "Choice A…E", light the CHIP, never the point with the same letter.

## Not before its line
- 70° at B and C is needed working (sol1-big L2) and equals the answer: write it in grey, never next to x, and don't light chip E. x = 70° or a ✓ on chip E: sol1-line L5 (L4 shows an empty box).
- 55° at D: sol1-small L3 and L5. Nothing but 40° and x is labelled before the pause.
- Variant 57: variant-answer L5 (L4 shows an empty box).

## Scenes
- **intro**: the two corner triangles BDE (teal) and CDF (violet) slide in beside the "x" wedge at D.
- **question**: prompt card and chips up from L1. L2 single ticks; L3 40°, D pulses; L4 E with double ticks, then F with triple ticks; L5 "x" at D; L6 chips pulse.
- **asked**: L1 the three tick styles flash; L2 DE and DF glow, x between them, note "not drawn to scale".
- **try1**: Countdown 5 with the card, figure and chips.
- **sol1-big**: L1 matching arcs at B and C. L2 `180° − 40° = 140°`, `140° ÷ 2 = 70°`, tags at B and C.
- **sol1-small**: L1 triangle BDE teal, matching arcs at E and D. L2 `180° − 70° = 110°`, `110° ÷ 2 = 55°`. L3 "55°" at BDE. L4 triangle CDF violet, 70° at C. L5 "55°" at CDF.
- **sol1-line**: L1 line B–D–C glows, a half-disc at D with three wedges, "180°". L2 `55° + x + 55° = 180°`. L3 `55° + 55° = 110°`, `x = 180° − 110°`. L4 empty box. L5 `x = 70°`, chip E green ✓, chime at the END of the line.
- **sol2**: both small triangles side by side. L1 `180° + 180° = 360°`. L2 `70° + 70° = 140°`, `360° − 140° = 220°`. L3 the four base angles pair up by color; the two at D slide out: `220° ÷ 2 = 110°`. L4 `180° − 110° = 70°`. L5 tip card.
- **traps**: L1 chip A, angle A red. L2 chip B, BDE red. L3 chip C, triangle DEF with dashed EF and three fake ticks. L4 the ticks fall off, "DE ? DF". L5 chip D, `180° − 65° = 115° ≠ 110°`. L6 tip card.
- **variant / try2**: variant figure and card "BE = BD, CF = CD, ∠B = 50°, ∠C = 64°. ∠EDF = ?". No choices.
- **variant-answer**: L1 `180° − 50° = 130°`, `÷ 2 → 65°` at BDE. L2 `180° − 64° = 116°`, `÷ 2 → 58°` at CDF. L3 `65° + 58° = 123°`, `180° − 123° =`. L4 empty box. L5 `57°`, chime at the end.
- **recap**: L1 one corner triangle: corner taken from 180°, two equal shares. L2 the half-disc at D. L3 `<SignOff text="Trust the line!" />`.

## Traps, one line each
- A 40: angle A (bank note).
- B 55: angle BDE (bank note).
- C 60: triangle DEF assumed equilateral; no tick compares DE with DF.
- D 65: no natural slip; its neighbors would need 115, but they make 110.

## Thumb
Chip "AMC 8 Practice", hook **"Squeezed at D"**, the figure with the tick marks, 40° and a big violet "x". No 55°, no 70°.
