# Build brief: 2026-12-24-corner-a-two-parts
AMC 8-style, `amc_practice_amc8_geometry_template:c1-069` (level 4). Answer **120** (choice E, index 4). Variant (angle D = 32°) **84**.
Prompt (verbatim): "Point \(C\) is on side \(BD\) of triangle \(ABD\), with \(AB = AC = CD\). If \(\angle ADB = 20^\circ\), what is \(\angle BAD\) in degrees?"
Choices: A 80, B 90, C 100, D 110, E 120. NEAR parent: `2026-12-21-four-equal-links` (style: colored triangles, angle tags on the figure, equation rows right).

## Figure (redrawn; the bank SVG is exactly to scale, don't use it)
A true AB = AC = CD picture for D = 24° (drawn BAD = 108°, nearest choice 110, not 120), labelled 20°. Frame px, y down:
D (1140, 700), C (740, 700), A (472.3, 402.7), B (204.6, 700). Shift/scale as a whole if needed. Sides AB, BD, AD + segment AC, one tick on each of AB, AC, CD.
Arc "20°" at D; arc "?" over the WHOLE corner at A (from AB to AD). "Not to scale" note from asked L2.
Fills: triangle ACD pale purple, triangle ABC pale green. Angle tags ≥ 48 px, kept once written.

## Not on screen too early
- 20 at CAD, any 40, 100 as an angle, 140: not before the line that says it. 120 or a check on choice E: not before sol1-close L3.
- Before the pause: only "20°" and "?". Variant card: only 32° and "?"; 64 at variant-answer L1, 84 only at L4.

## Scenes (lines 1-based)
- intro: figure with ticks, "20°", "?" at A pulsing. Hook, no choices.
- question: figure left, prompt card right; L2 C pulses on BD; L3 the ticks flash AB, AC, CD; L4 20° arc then "?"; L5 choice chips.
- asked: L1 AC draws itself, the two small triangles tint. L2 the wide arc at A sweeps from AB to AD; note "not to scale".
- try1: Countdown 5 s, question visible.
- sol1-right: L1 glow D. L2 fill ACD, ticks CA, CD. L3 tag 20° at CAD (copy flies from D).
- sol1-outside: L1 glow angle ACB. L2 the two 20° tags fly to C and merge: row 20° + 20° = 40°, tag 40° at ACB. L3 row ∠ACD + 20° + 20° = 180°. L4 straight-line half-disc at C, row ∠ACD + ∠ACB = 180° under it. L5 ∠ACD fades from both rows: ∠ACB = 20° + 20°.
- sol1-left: fill ABC, ticks AB, AC, tag 40° at B.
- sol1-close: L1 outline ABD, tags 40° and 20° glow. L2 row 40° + 20° = 60°, then 180° − 60°. L3 reveal ∠BAD = 120°, chip E green, chime at line end.
- sol2: L1 corner A splits into two colored wedges. L2 purple wedge 20°. L3 tags 40°, 40° (this C tag is ACB). L4 row 180° − 80° = 100°, green wedge 100°. L5 wedges join: 100° + 20° = 120°. L6 tip card.
- traps (red cards): C 100 = ∠BAC, one part (L1–L2); A 80 = 40 + 40, the angles at B and C (L3–L4); L5 test card "∠A + ∠B + ∠D = 180°"; B 90: 90 + 60 = 150 (L6); D 110: 110 + 60 = 170 (L7); L8 habit card.
- variant / try2: same picture, label 32°, no other tags, no choices. "Not to scale" stays.
- variant-answer: L1 32° at CAD, 32° + 32° = 64° at C. L2 64° at B. L3 64° + 32° = 96°, 180° − 96°. L4 reveal 84°. L5 wedges 52° + 32° = 84°.
- recap: L1 rule card. L2 20° at D travels to CAD, doubles at C, lands at B as 40°. L3 `<SignOff text="Chase those angles!" />`.

## Thumb
Hook "How Wide Is It?"; chip "AMC 8 Practice"; figure with ticks, 20°, "?" on the whole corner at A. No 100, no 120, no filled halves.
