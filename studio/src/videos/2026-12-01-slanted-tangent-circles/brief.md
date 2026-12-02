# Builder brief: 2026-12-01-slanted-tangent-circles

Question amc_practice_amc10_mixed_template:c1-716 (AMC 10, level 5). Answer 5√2 = choice B. 60 lines.
Hook pattern: trap-first (as assigned). Sign-off: "Keep exploring, and watch out for slanted lines!" -> `<SignOff text="Keep exploring!" />` on recap line 1 (index 1).
verify.py asserts every number below. Do not change maths or narration meaning.

## Figure (maths coordinates, y up) — one plane reused in every scene
- Window about x in [-24, 18], y in [-14, 20] (unit ~ 22 px; plane on the left ~60% of the stage, equation rows on a right panel, stage above y ≈ 860).
- Points A = (0,0), B = (10,0) (dark dots, labels "(0, 0)" "(10, 0)", ≥ 48 px).
- Tangent line y = x + 10 (secondary #7b61ff), drawn across the window; label "y = x + 10" near (6,16).
- Small circle: centre (5,5), r = √50 ≈ 7.07 (primary #0cc281). Touches the line at T = (0,10) (on the y-axis: true, not a coincidence to hide; it is used in Solution 2).
- Big circle: centre (5,-35), r = √1250 ≈ 35.36; only its top arc is in the window (passes through A and B, top at y ≈ 0.36, touches the line at (-20,-10)). Draw it lighter/thinner (grey-violet) so it doesn't dominate; never label its radius before sol1-answer line 2.
- Nothing in the figure misleads: the small circle is NOT tangent to the axes (r 7.07 > 5); don't draw a square grid box that suggests it.
- Never show a radius readout or the value 5√2 before sol1-answer line 3 (index 3).

## Scenes
- **intro** (0–≤8 s): full figure (axes, A, B, line, both circles) from frame 0. Line 0: a red trap chip "10?" with a dashed vertical arrow from (5,5) straight up to (5,15) labelled "10" in red, then a red X over it on "It's wrong". Line 1: pulse both circles, then the slanted line, then a small "√2" pops near the line.
- **question**: question card (full prompt in KaTeX) + choices row A 5 / B 5√2 / C 10 / D 10√2 / E 25√2 by ~8 s; figure stays (smaller). Line 0 highlights A and B; line 1 the line; line 2 the word "smaller". Line 3 "Hi, I'm Vantee." (shared name clip).
- **asked**: line 0: zoom on T = (0,10) with a small "touches once" dot; line 1: both circles flash, the small one gets a green outline + "smaller → r = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-center** (chapter "Solution 1: Find the center"): hide both circles. Line 0: two equal dashed segments from a ghost centre to A and B. Line 1: draw the vertical dashed line x = 5 (perpendicular bisector) with a tick at (5,0). Line 2: ghost centre C at PLACEHOLDER (5,-3) labelled "C = (5, k)" (NOT (5,5); keep it below the line, generic).
- **sol1-radius**: from C=(5,-3) draw the radius to (0,0); right triangle (0,0)-(5,0)-(5,-3) with legs labelled "5" and "k" and a right-angle mark at (5,0). Row: r² = 25 + k².
- **sol1-slant**: line 0: perpendicular from C to the line (foot F = (-4,6) for C=(5,-3)), right-angle mark at F, labelled "r". Line 1: dashed vertical from C up to U = (5,15), dot U labelled "(5, 15)". Line 2: label the vertical "15 − k". Line 3: 45° arc mark at U between the vertical and the line. Line 4: shade triangle C-F-U, angle marks 45°, 45°, 90°. Line 5: highlight CU as the longest side; row r = (15 − k)/√2. Line 6: row r² = (15 − k)²/2.
- **sol1-solve** (right panel rows, one idea per row): (15 − k)²/2 = 25 + k² → (15 − k)² = 50 + 2k² → 225 − 30k + k² = 50 + 2k² → k² + 30k − 175 = 0 → (k − 5)(k + 35) = 0 → k = 5 or k = −35. On the last line the two centres appear on x = 5: (5,5) and (5,−35) (the second as an arrow pointing off-window down "(5, −35)"), and both circles redraw.
- **sol1-answer**: line 0: r² = 25 + 25 = 50 next to the small circle; line 1–2: r² = 25 + 35² = 25 + 1225 = 1250, r = 25√2 next to the big arc; line 3: green answer badge "r = √50 = 5√2", choice B highlighted, chime at the END of the line.
- **sol2-point** (chapter "Solution 2: Tangent-secant trick"): figure with small circle only. Line 1: P = (−10,0) dot where the line meets the x-axis. Line 2: brace P→A labelled "10", brace P→B labelled "20" along the x-axis. Line 3: row PT² = 10 × 20 = 200. Line 4: PT = √200 = 10√2, segment P→T on the line highlighted.
- **sol2-touch**: line 0: step-arrows from P: 10 across to (0,0), 10 up to (0,10) (dashed, labelled "10", "10"). Line 1: dot T = (0,10). Line 2: perpendicular from T with slope −1, right-angle mark at T. Line 3: from T arrows "5 →" to (5,10) and "5 ↓" to (5,5), x = 5 dashed. Line 4: centre (5,5), radius TC labelled "5√2" (green). Line 5: from P the other way 10√2 to (−20,−10) (10 back, 10 down), big arc lights up. Line 6: small tip card "Tangent line crosses the line through the points → tangent-secant".
- **traps** (chapter "Common traps"): one red card per wrong choice, figure on the left.
  - C 10: vertical dashed (5,5)→(5,15) labelled "15 − 5 = 10" in red; line 1 shows "10 ÷ √2 = 5√2" with the slanted radius in green.
  - A 5: card "k = 5 → centre height, not r", highlight (5,5)'s height.
  - D 10√2: card "PT = 10√2" (segment P→T) and "= 2 × 5√2 = diameter".
  - E 25√2: big arc highlighted, card "bigger circle".
- **variant** (chapter "Your turn: a variant"): new plane: A=(0,0), B=(14,0), line y = x + 2, window about x in [-10, 20], y in [-20, 14]. Do NOT draw the circles yet. Card: "Through (0,0) and (14,0), tangent to y = x + 2. LARGER radius?"
- **try2**: pause card `<Countdown seconds={5}>`.
- **variant-sol**: line 0: x = 7 dashed, centre (7,k), vertical gap to (7,9) labelled "9 − k". Rows: (9 − k)²/2 = 49 + k² → k² + 18k + 17 = 0 → (k + 1)(k + 17) = 0 → k = −1 or −17. Line 4: circles appear: centre (7,−1), r = 5√2 ≈ 7.07 (faint) and centre (7,−17), r = 13√2 ≈ 18.38 (green). Line 5: r² = 49 + 289 = 338. Line 6: badge "r = 13√2" (chime at end). Note the larger circle's tangent point is (−6,−4); the smaller's is (2,4).
- **recap** (chapter "Recap", hold 3): key-idea card: "Centre on the halfway line; distance to the tangent line = r", mini figure. Line 1: `<SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame, chip "AMC 10 Practice")
- Hook: "Think It's 10?" with "10" in red (96 px). (Title's "10" is only the contest name "AMC 10"; no other shared word.)
- Figure: big plane with A, B, the slanted line y = x + 10, the small circle (green) and the big arc (faint), plus the red dashed vertical (5,5)→(5,15) with a red "?" — no 5√2, no choices.

## Title choice (5 title + thumb-hook pairs)
1. "Circle Through 2 Points, Tangent to a Line | AMC 10 Geometry" (60) + "Think It's 10?" <- chosen
2. "Think the Radius Is 10? The Slant Says No | AMC 10 Geometry" (59) + "Two Circles?"
3. "Circle Tangent to y = x + 10: It's Not 10! | AMC 10 Geometry" (60) + "Smaller One?"
4. "Two Circles, One Slanted Line: Smaller Radius?" (too long with suffix, 64) + "Not 10!"
5. "It's Not 10! Circle Tangent to a Slanted Line | AMC 10 Geometry" (63, too long) + "Which Circle?"
Pick 1 over 2: it carries the search words parents/kids type ("circle through two points tangent to a line", "AMC 10 circle tangent line") while the thumb carries the trap.
