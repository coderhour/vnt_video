# Build brief: 2026-12-24-forty-eight-and-tick-marks
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-396` (level 4). Answer **24°** (choice B, index 1). Variant (x = 17°, find angle BAD) **34°**.
Prompt (verbatim): "In triangle \(ABC\), \(AB = AC\). Point \(D\) is on side \(BC\) and point \(E\) is on side \(AC\) so that \(AD = AE\), and \(\angle BAD = 48^\circ\), as shown. What is the value of \(x\)?"
Choices: A 12°, B 24°, C 32°, D 42°, E 48°. NEAR: row parent `2026-12-21-one-cut-two-isosceles`; closest real sibling `2026-10-30-equilateral-angle-chase`
(same figure, but equilateral, so every angle is a number there). Keep ours different: base angles are an unknown p, and p cancels.

## Figure (redrawn; the bank SVG is exactly to scale, don't use it)
AB = AC, AD = AE are true; BAD is drawn 60° (labelled 48°), x drawn 30° (nearest choice 32, not 24). Frame px, y down:
A (700, 249.8), B (200, 700), C (1200, 700), D (795.7, 700), E (1041.9, 557.8). Segments: triangle ABC, AD, DE.
Ticks: ONE on AD and AE as in the bank; AB = AC gets a DOUBLE tick. Arc "48°" at A between AB and AD; arc "x" at D between DE and DC. "Not to scale" from asked L2.
Colors: x purple, p blue-grey, 48° green. Angle tags ≥ 48 px, kept once written.

## Not on screen too early
- p, p + x: not before the line that says them. 24, a check on choice B: not before sol1-close L4. "2x = 48°" at sol1-close L2.
- Not before sol1-close L3: the hint that x is half of 48°. Variant card: "x = 17°", "?" at BAD; 34 only at variant-answer L3.

## Scenes (lines 1-based)
- intro: figure, the 48° arc at A pulses, then x.
- question: figure left, card right; L2 double ticks AB, AC; L3 D, E pulse, single ticks AD, AE; L4 48° then x; L5 choice chips.
- asked: L1 outline ABC, then tint ADE. L2 "?" at B and at C, note "not to scale".
- try1: Countdown 5 s, question visible.
- sol1-name: both "?" turn into p.
- sol1-e: L1 fill EDC, p and x glow. L2 p and x fly to angle AED, tag p + x. L3 ticks AD, AE, tag p + x at ADE.
- sol1-d: L1 one wide arc at D from DA to DC. L2 it splits into ADE and x; row ∠ADC = p + x + x. L3 fill ABD, tags p and 48° fly to D; row ∠ADC = p + 48°.
- sol1-close: L1 row p + 2x = p + 48°. L2 both p's fade out, 2x = 48°. L3 the 48 bar halves. L4 reveal x = 24°, chip B green, chime at line end.
- sol2: fresh figure (note stays); L1 card "try ∠C = 50°". L2 50° at B and C, 180° − 100° = 80° at A. L3 80° − 48° = 32°. L4 180° − 32° = 148°, 74° at D and E. L5 50° + 48° = 98°. L6 98° − 74° = 24°. L7 the row p + 2x = p + 48° returns with p struck. L8 tip card.
- traps (red cards): E 48 = the given ∠BAD (L1); A 12 = 48 halved twice (L2); D 42 = 90 − 48, that is ∠B if AD ⟂ BC (L3–L4, small inset with AD upright); C 32: 2 × 32 = 64 ≠ 48 (L5), it was ∠DAE for the 50° pick (L6); L7 habit card.
- variant / try2: same figure, no 48°, "x = 17°", "?" at BAD, no choices.
- variant-answer: L1 rows ∠ADC = p + 2x and ∠ADC = p + ∠BAD. L2 p's cancel, 2 × 17°. L3 reveal 34°. L4 arrows "x → ×2 → ∠BAD".
- recap: L1 card "one angle, two ways". L2 p fades. L3 `<SignOff text="Happy chasing!" />`.

## Thumb
Hook "Name That Angle?"; chip "AMC 8 Practice"; the figure with ticks, 48°, big purple x. No p, no 24, no 2x.
