# Builder brief: 2026-12-25-two-tents-in-a-square

Question: `amc_practice_amc10_mock_test_template:c4-098` (AMC 10, level 4)
Prompt: Square \(ABCD\) has side length \(1\). Equilateral triangles \(ABE\) and \(BCF\) are drawn inside the square, as shown. What is the area of the region that lies inside both triangles?
Choices: A (√3−1)/4, **B (6−3√3)/4 (correct, index 1)**, C (3−√3)/6, D √3/8, E (2√3−3)/2.
Core trick: at corner B, each triangle's side is the other triangle's mirror line, so the overlap is a kite with two right angles: area = BM × MX.
Variant (square side 2, total area the two triangles cover together): **5√3 − 6**.
`verify.py` asserts every number and coordinate below. 60 lines. Hook pattern: **which is bigger / guess first** (more or less than 1/4 of the square; answered in traps L1: less). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />` in recap.

Title: "Two Triangles in a Square: Overlap Area? | AMC 10 Geometry". Thumb hook: **"More than ¼?"**
Pairs considered: (1) the chosen one; (2) "Two Triangles, One Square: What's Shared? | AMC 10 Geometry" + "Over a quarter?"; (3) "A Kite Hides in This Square | AMC 10 Geometry" + "Find its area"; (4) "It Looks Easy: Two Triangles, One Patch | AMC 10 Area" + "How big?"; (5) "Two Tents in a Square: Guess the Patch | AMC 10 Geometry" + "Bigger than ¼?". (1) beats (2) because parents search "overlap area"; (3) spoils the key idea.

## Figure (maths coords, y up, to scale; 560 px per unit)
Screen = (160 + 560x, 800 − 560y). Compute points from formulas in code, don't type rounded values.

| point | maths | screen | label goes |
|---|---|---|---|
| A, B, C, D | (0,0), (1,0), (1,1), (0,1) | (160,800), (720,800), (720,240), (160,240) | outside the corners |
| E | (1/2, √3/2) | (440, 315) | above |
| F | (1−√3/2, 1/2) | (235, 520) | left |
| M = BF ∩ AE | (1/4, √3/4) | (300, 557.5) | left, slightly below: about (252, 575) |
| P = BE ∩ CF | (1−√3/4, 3/4) | (477.5, 380) | above, slightly right: about (490, 332) |
| X = AE ∩ CF | ((√3−1)/2, (3−√3)/2) | (365, 445) | up-left: about (328, 408) |

- Patch = B, P, X, M. M is the exact middle of AE and of nothing on BF (BM ≈ 0.866, not 1/2); P is the exact middle of CF. X looks close to the middle of CF and AE but is NOT: never put equal ticks beside X.
- Right angles only at M and P. The patch angle at B is 30°, at X it is 150°.
- Zoom view for the tip (sol1-lengths L2–L6): scale the same figure ×2.2 about the fixed point (400, 360) and clip it to the left stage (x 40–920, y 150–850), so E lands at (488, 261) and M at (180, 794). EP is only 75 px in full view, so it needs the zoom. Line weights and labels keep their screen size.
- Equation panel x ≈ 960–1880. The figure never crosses x = 900.
- Colours: triangle ABE green #0cc281, triangle BCF purple #7b61ff (thick outlines, very pale fills), patch amber fill, square dark ink. Traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos; `\dfrac` in KaTeX.
- A "1½" is always shown together with 3/2 ("√3 − 1½ = √3 − 3/2").

## Global rules: never show X before line Y
- No M, no right-angle mark and no 30° before the sol1-mirror line that says it. No P before sol1-mirror L5.
- No X label, cut B–X or the word "kite" before sol1-kite (L0, L0, L2). No "mirror line" before sol1-mirror L3.
- √3/2 not before sol1-lengths L1 (outside the choice chips); (6−3√3)/4 and the lit B chip not before sol1-finish L2.
- "less than ¼" as the answer to the guess: not before traps L1. No decimal area on screen, ever.
- Variant: no √3 and no 6 − 3√3 before variant-sol says them; labels of side 2 replace the 1s from variant L0.
- Captions own y > 860. Every spoken expression is on screen at that moment.

## Scenes (line numbers from 0)
**intro** Figure complete from frame 0 (square, both triangles, amber patch, corner letters). L0: the green triangle glows, then the purple one, then the patch pulses. L1: right side, a small square cut into 4 equal parts with one part shaded, "¼ of the square"; chips "more" / "less" with "?", equal weight and neutral colour.
**question** L0: prompt card on the right at once, in full; the square's bottom side gets the label 1 (below AB), then ABE and BCF outline as spoken. L1: patch pulses. L2–L4: choice chips light as they are read. L5: name line, nothing new.
**asked** L0: ticks and "1" on the three sides of ABE, then of BCF, "60°" in their corners (small arcs; keep the ones at B off, B is crowded). L1: the ticks fade; patch outline traces, its four corners get dots, B's dot pulses; goal chip "Area = ?".
**try1** `<Countdown seconds={5}>`, figure and choices visible.

**sol1-mirror** L0: everything dims except corner B; right-angle mark at B, "90°". L1: purple arc of radius ~150 px from BC down to BF, "60°"; then an arc of radius ~210 px from BA to BF, "30°" (between BA and BF), panel "90° − 60° = 30°". L2: green arc from BA to BE "60°", line BF splits it, "30° + 30°". Dim the purple triangle except BF. L3: THE aha beat: half of triangle ABE (corner A side: A, B, M) folds over line BF onto the other half (E, B, M) and back; dashed fold line along BF. L4: dot + label M; equal ticks on AM and ME; right-angle mark at M. L5: same for BCF with BE as the fold line, quick: dot + label P, equal ticks (a different tick style) on CP and PF, right-angle mark at P.
**sol1-kite** L0: label X; segment BX draws, dark. L1: the two right-angle marks pulse, BX glows. L2: BM and BP get matching thick strokes and "BM = BP"; the half B, P, X folds over BX onto B, M, X; then "kite" tag. L3: panel "½ × BM × MX", ×2, "Area = BM × MX", pinned at the top of the panel for the rest of Solution 1.
**sol1-lengths** L0: triangle ABM fills pale green: AM = ½, AB = 1, "BM = ?". L1: "BM² = 1² − (½)² = 1 − ¼ = ¾", "BM = √3/2", label it on BM. L2: zoom view; along AE a bracket "ME = ½" split at X into MX "?" and XE; panel "MX = ½ − XE". L3: tip E, P, X fills pale red-orange, right-angle mark at P (between PE and PX), "60°" at E. L4: "30°" at X; the tip mirrors over PX (E lands on the other side of P, along line EB) to a small equilateral triangle, faint; "XE = 2 × EP". L5: line BE as a bar, whole = 1, part BP = √3/2, "EP = 1 − √3/2" (BP = BM = √3/2 shown). L6: "XE = 2 × (1 − √3/2) = 2 − √3". L7: "MX = ½ − (2 − √3) = ½ − 2 + √3 = √3 − 1½", bracket opening shown as its own row.
**sol1-finish** full view. L0: "Area = √3/2 × (√3 − 3/2)". L1: two arrows: "√3/2 × √3 = 3/2", "√3/2 × 3/2 = 3√3/4", so "3/2 − 3√3/4". L2: "6/4 − 3√3/4 = (6 − 3√3)/4", chip B lit, patch solid amber, Answer badge; chime at the END of the line.

**sol2** clean full view, panel cleared; patch pale amber. L0: triangle ABX outlines (A, B, X), the part A, B, M slides 40 px down-left and fades, the half patch B, X, M stays amber; panel "½ patch = ABX − ABM"; pin it. L1: from X a dashed vertical down to AB, foot at (365, 800); "d" under A–foot, "h" beside the dashed line. L2: "60°" at A; panel mini 30-60-90: "½ → √3/2" next to "d → √3·d" (same shape as triangle ABM of Solution 1), "h = √3 d". L3: diagonal B–D draws dashed; the two triangles swap over it (outlines cross-fade, no tumbling); X's dot stays put and pulses. L4: "45°" at B between BA and the diagonal; foot–B along the bottom gets "h"; the full bottom reads d + h = 1. L5: "√3 d + d = 1", then "(1 + √3) d = 1". L6: "(√3 − 1)(1 + √3) d = √3 − 1", "(3 − 1) d = 2d". L7: "d = (√3 − 1)/2", "h = 1 − d = 2/2 − (√3 − 1)/2 = (3 − √3)/2". L8: ABX fills; "½ × 1 × h = (3 − √3)/4". L9: ABM fills (legs AM = ½, BM = √3/2 from Solution 1); "½ × ½ × √3/2 = √3/8". L10: "(3 − √3)/4 − √3/8 = (6 − 2√3)/8 − √3/8 = (6 − 3√3)/8", "× 2 = (6 − 3√3)/4" ✓. L11: tag "know the slopes? → subtract triangles". If the rows get crowded, fade L5–L6 rows at L8 but keep h.

**traps** full view left, one card at a time on the right.
- L0, D: half triangle E, B, M filled, tip E, P, X hatched red "cut this off"; "½ × ½ × √3/2 = √3/8".
- L1: "√3/8 < 2/8 = ¼ because √3 < 2", patch sits inside that half triangle; the intro chips return, "less" gets ✓ green.
- L2, E: MX glows, "MX = √3 − 3/2 = (2√3 − 3)/2", "length, not area", "× BM missing".
- L3, A: triangle A, D, X fills red, base AD = 1, distance d from the left side; "½ × 1 × (√3 − 1)/2 = (√3 − 1)/4".
- L4, C: BF stretches on to the left wall at (0, √3/3) = screen (160, 476.7), BE to the top wall at (1 − √3/3, 1) = screen (396.7, 240). Wedge B, (160, 476.7), D, (396.7, 240) fills pale red; "1 − 2 × (½ × 1 × √3/3) = 1 − √3/3"; then only the half below the diagonal stays; "½ × (1 − √3/3) = (3 − √3)/6".

**variant** same figure, scale 280 px per unit so it keeps the same screen size; no M, P, X labels; side label 2. L0: "2" on AB. L1: the union (both triangles together) fills amber, one outline around the whole shape; "Area = ?".
**try2** countdown 5, figure and question visible.
**variant-sol** L0: "½ × 2 × √3 = √3" each. L1: M, P, X return; "BM = √3, EP = 2 − √3" (BE = 2, BP = √3). L2: "XE = 4 − 2√3", "MX = 1 − (4 − 2√3) = 2√3 − 3". L3: "√3 × (2√3 − 3) = 6 − 3√3". L4: the patch darkens with a "×2" tag, then "×1"; "√3 + √3 − (6 − 3√3) = 5√3 − 6", answer badge, chime at the end.
**recap** L0: Solution 1's figure; the two folds replay fast, ending on the fold over BX. L1: kite with right-angle marks at M and P, "long side × short side" = "BM × MX". L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook lines "More" / "than ¼?" ("¼?" in red #ef4343). Figure: square with both triangles in thick green and purple outlines, the patch solid amber with a big dark "?" in its middle, about 560 px wide. No corner letters, no M / P / X, no cut B–X, no right-angle marks, no answer.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
