# Build brief: 2026-12-24-equal-spokes-from-p
AMC 8-style, `amc_practice_amc8_geometry_template:c1-078` (level 4). Answer **70** (choice E, index 4). Variant (PAB = 27°, PBC = 22°) **63**.
Prompt (verbatim): "Point \(P\) is inside triangle \(ABC\) with \(PA = PB = PC\). If \(\angle PAB = 20^\circ\) and \(\angle PBC = 30^\circ\), what is \(\angle ACB\) in degrees?"
Choices: A 40, B 50, C 55, D 60, E 70. NEAR parent: `2026-12-21-four-equal-links` (style: colored small triangles, angle tags on the figure).

## Figure (redrawn; the bank SVG is exactly to scale, don't use it)
PA = PB = PC is true (radius 300); PAB drawn 26° (labelled 20°), PBC drawn 38° (labelled 30°), so corner C is drawn 64° (nearest choice 60, not 70).
Frame px, y down: P (700, 540), A (430.4, 671.5), B (969.6, 671.5), C (762.4, 246.6). One tick on PA, PB, PC. "Not to scale" from asked L2.
Pair colors: PAB triangle amber, PBC green, PCA purple. Angle tags ≥ 48 px, kept once written.

## Not on screen too early
- The second 20° / 30°, y, 40: not before the line that says it. 70 or a check on choice E: not before sol1-close L3.
- No circle anywhere before recap L3 (it is not used in the solutions). Variant card: only 27°, 22°, "?"; 41 at variant-answer L1, 63 at L3.

## Scenes (lines 1-based)
- intro: P appears, the three lines shoot out to A, B, C, the triangle closes; "?" at C. The two given arcs are there.
- question: figure left, card right; L2 ticks flash on PA, PB, PC; L3 arcs 20°, 30°; L4 wide "?" arc at C; L5 choice chips.
- asked: L1 the three small triangles tint in turn. L2 the arc at C sweeps from CA to CB; note.
- try1: Countdown 5 s, question visible.
- sol1-pairs: L1 fill PAB, ticks PA, PB. L2 20° at A and at B. L3 fill PBC, 30° at B and C. L4 fill PCA, y at C and A.
- sol1-sum: L1 the six tags lift off and line up in a row, sum bar = 180°. L2 20 + 20 + 30 + 30 = 100, 180 − 100 = 80. L3 y = 40°, tags update.
- sol1-close: L1 corner C glows, its two wedges 30° and y. L2 row 30° + 40°. L3 reveal ∠ACB = 70°, chip E green, chime at line end.
- sol2: L1 six tags as three pairs (two rows of 20°, 30°, y). L2 one row glows, 180° ÷ 2 = 90°. L3 row 20° + 30° + y = 90°. L4 corner C glows: 30° and y boxed, 20° outside the box. L5 90° − 20° = 70°. L6 the 30° tag fades. L7 tip card.
- traps (red cards): A 40 = ∠PCA (L1); B 50 = corner B = 20 + 30 (L2); D 60 = corner A = 20 + 40 (L3), or "equilateral" (L4; L5 inset equilateral triangle with six 30° tags, struck); C 55: 55 + 20 = 75 ≠ 90 (L6); L7 habit card.
- variant / try2: same picture, labels 27°, 22°, "?" at C, no choices, note stays.
- variant-answer: L1 27° + 22° + y = 90°, y = 41°. L2 22° + 41°. L3 reveal 63°. L4 90° − 27° = 63°.
- recap: L1 card, pairs glow. L2 90° row. L3 a circle centered at P draws through A, B, C. L4 the triangle around P glows; `<SignOff text="Keep exploring!" />`.

## Thumb
Hook "What's at C?" ; chip "AMC 8 Practice"; the figure with ticks, 20°, 30°, "?" at C. No circle, no pairs, no 40 or 70.
