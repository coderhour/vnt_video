# Build brief: 2026-12-24-tip-to-tip-triangles
AMC 8-style, `amc_practice_amc8_geometry_template:c1-533` (level 4). Answer **2√2 + 2√6** (choice E, index 4). Variant (AC = BC = 5, AB = 6) **4 + 3√3**.
Prompt (verbatim): "Triangle \(ABC\) has a right angle at \(C\) and \(AC = BC = 4\). Equilateral triangle \(ABD\) is built on the other side of \(AB\) from \(C\). What is \(CD\)?"
Choices: A 2√2, B 2√6, C 2√2 + 2√3, D 4√3, E 2√2 + 2√6. NEAR parent: `2026-12-14-half-circle-on-leg` (style only: right triangle, KaTeX rows right).

## Figure (redrawn; the bank SVG is exactly to scale, don't use it)
Before the pause (and traps), frame px, y down: C (300, 780), A (740, 780), B (300, 340), D (836.7, 243.3). CD dashed. Square corner at C, "4" on AC and BC.
D is drawn too close (CD reads as 6.9 against the 4s, nearest choice D 6.93, not 7.73); three equal ticks on AB, BD, DA. "Not to scale" from asked L2.
From sol1-mid on: rotate the whole figure 45° so AB is horizontal and CD vertical (C bottom, D top); may now be drawn true: AM = CM, MD = 1.73 × AM.
CM green `#0cc281`, MD purple `#7b61ff`.

## Not on screen too early
- M, the right angle at M, the mirror line, 4√2, any height: not before the line that says it. The dashed CD is part of the question, but it is not split before sol1-mid L3.
- The sum or a check on choice E: not before sol1-close L2. Variant: 4 + 3√3 only at variant-answer L4 (4 at L1, 3√3 at L2).

## Scenes (lines 1-based)
- intro: both triangles, the dashed line draws from C to D and pulses.
- question: figure left, card right; L2 square corner and the 4s; L3 ABD draws in with ticks, then CD "?"; L4–L5 choice chips as read (KaTeX).
- asked: L1 a dot runs C → D. L2 AB glows; note.
- try1: Countdown 5 s, question visible.
- sol1-ab: L1 AB glows. L2 row AB² = 16 + 16 = 32. L3 32 = 16 × 2, AB = 4√2 on the figure.
- sol1-mid: figure rotates. L1 dot M. L2 ticks CA = CB and DA = DB, the left half flips onto the right. L3 square corner at M, CM green, MD purple.
- sol1-cm: L1 45° + 45° at C. L2 45° at A, fill AMC, ticks AM = CM, tag 2√2 on both.
- sol1-md: L1 AD tag 4√2, row AD² = 32. L2 AM² = 4 × 2 = 8. L3 MD² = 32 − 8 = 24. L4 24 = 4 × 6, MD = 2√6.
- sol1-close: L1 the pieces slide end to end on a bar. L2 reveal 2√2 + 2√6, chip E green, chime at line end.
- sol2: number line 0–8. L2 CM = √8, 2½² = 6¼. L3 MD = √24, 4½² = 20¼. L4 2½ + 4½ = 7, region right of 7 shaded. L5 4√3 = √48 < √49 = 7, chip D greys. L6 √8 + √12 < √9 + √16 = 3 + 4, chip C greys. L7 chips A, B grey. L8 tip card.
- traps (red cards): A = CM only, B = MD only (L1); C: side 4 instead of 4√2, height 2√3 (L2–L3, small equilateral inset of side 4); D: not a piece, not the sum, < 7 (L4); L5 √2 + √6 ≠ √8.
- variant / try2: new figure: AC = BC = 5, AB = 6, no square corner at C, equilateral ABD, CD dashed "?". No M. "Not to scale" note, draw D a little low.
- variant-answer: L1 AM = 3, CM² = 25 − 9 = 16, CM = 4. L2 MD² = 36 − 9 = 27 = 9 × 3, MD = 3√3. L3 pieces slide together. L4 reveal 4 + 3√3.
- recap: L1 card, mirror line glows. L2 two heights add. L3 paper folds along CD, `<SignOff text="Catch you next time!" />`.

## Thumb
Hook "How Far Apart?"; chip "AMC 8 Practice"; the two triangles, two 4s, dashed CD with "?". No M, no heights.
