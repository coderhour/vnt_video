# Brief: 2026-12-24-three-tangents-one-triangle

Question amc_practice_amc10_mixed_template:c1-674. Answer D = 4. Variant (touch at -2, 0, 4) = 12. Hook pattern: surprise. Sign-off: "Happy solving!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
The bank has no figure; draw everything from the formulas (y up).

## Figure
- Curve y = x². Tangents: L1 (touch x=-1) y = -2x-1; L2 (touch x=1) y = 2x-1; L3 (touch x=3) y = 6x-9. One fixed color per line; use it for the matching equation, touch dot and gap.
- Touch points (round dots): (-1,1), (1,1), (3,9). Corners (a different marker, e.g. ringed): (0,-1) = L1∩L2, (1,-3) = L1∩L3, (2,3) = L2∩L3. Triangle filled softly.
- WIDE view: x from -1.8 to 3.4, y from -4 to 10, about 150 px per x unit and 52 px per y unit. ZOOM view: x from -0.6 to 2.6, y from -3.8 to 3.8, about 200 and 95. The axes have different scales, so ALWAYS show ticks / a light unit grid, and never call the picture "to scale", mark angles or suggest a right angle by looks. Lengths are read from the grid units.
- (1,1) lies exactly on the triangle's edge (0,-1)-(2,3), at its midpoint. The curve must visibly touch that edge from above there and never go into the fill.
- L1 and L3 are clipped to the view. Curve is drawn above the fill, below the dots.

## Never show X before line Y
- Corner coordinates: not before sol1-corners (each one on its own line: (0,-1) line 2, (1,-3) line 3, (2,3) line 4). Before that, corners are unlabeled rings.
- Line equations: not before sol1-lines. (Intro, question and asked show only touch x-values -1, 1, 3.)
- The number 4 as an area, or choice D highlighted: not before sol1-slice line 5. The slice LENGTH 4 appears on line 3, labeled "slice = 1 − (−3) = 4".
- Average / product rule: average not before sol2-average line 4; product not before sol2-product line 3.
- Variant corners, base, height, 12: not before their own lines in variant-sol. During `variant` and `try2` show only the curve, the three touch points and a "?" triangle without coordinates.

## Scenes
- intro: frame 0 has the WIDE figure with curve, 3 lines and filled triangle. Line 1: pulse the 3 touch dots, then the triangle fill. Line 2: "?" in the fill.
- question: full question card left, figure right. Line 1 curve + "y = x²"; line 2 each touch dot drops to its x tick (-1, 1, 3) and its line sweeps in; line 3 fill + goal; line 4 choices A 1, B 2, C 3, D 4, E 8; line 5 name line, calm.
- asked: line 1 zoom to one touch dot (use (-1,1)), "touches once"; line 2 ring the three crossings in purple, dim the touch dots, labels "corner" vs "touch point".
- try1: question and figure stay visible, Countdown 5.
- sol1-gap: L1 only. Line 1: vertical bars from the line up to the curve at x = -1.75 (gap 0.5625), 0 (1), 1 (4), 2 (9), label "gap = curve − line". Line 2: bar at x = -1 shrinks to a dot, "gap = 0". Line 3: "gap = x² + … , zero only at x = −1". Line 4: "gap = (x+1)²"; the bars above then read 1, 4, 9 at x = 0, 1, 2 (squares), so it can be seen.
- sol1-lines: line 1 "y = x² − (x+1)²"; line 2 in-between row "y = x² − x² − 2x − 1" with both x² struck, then "y = −2x − 1"; line 3 "y = x² − (x−1)² = 2x − 1"; line 4 "y = x² − (x−3)² = 6x − 9". Each equation gets a tag on its line in the figure.
- sol1-corners: WIDE to ZOOM. Rows: "−2x − 1 = 2x − 1 → x = 0, y = −1"; "−2x − 1 = 6x − 9 → 8 = 8x"; "x = 1, y = −2(1) − 1 = −3"; "2x − 1 = 6x − 9 → 8 = 4x → x = 2, y = 3". The two active lines glow; the corner lands with its label.
- sol1-slice: line 1 dashed vertical x = 1; line 2 top end (1,1), "2(1) − 1 = 1"; line 3 bottom (1,-3), bracket "1 − (−3) = 4"; line 4 (first half) left piece (0,-1),(1,1),(1,-3), horizontal arm from (0,-1) to (1,-1) labeled 1, "½ · 4 · 1 = 2"; line 4 (second half) right piece (1,1),(2,3),(1,-3), horizontal arm from (2,3) to (1,3) labeled 1 (dash the slice's line up to y = 3, and mark it as an extension), "½ · 4 · 1 = 2"; line 5 "2 + 2 = 4", Answer D, chime at line end.
- sol2-average: general picture with p, q as letters on the x-axis; draw it with p = -1, q = 3 (L1, L3), no numbers. Line 2: at the crossing's x, one vertical bar from the crossing up to the curve, "gap to line p = gap to line q". Line 3: "(x − p)² = (x − q)²", two equal horizontal arrows x→p and x→q. Line 4: "x = (p + q)/2" (use \dfrac). Small note: p ≠ q.
- sol2-product: rows "height = x² − (x − p)²"; "= 2px − p²"; "2x = p + q, so p(p + q) − p² = p² + pq − p² = pq" with both p² struck; line 4 rule card "tangents at p and q cross at ( (p+q)/2 , pq )" with tag "for y = x²".
- sol2-corners: 3-row table (pair | average | product | corner): −1, 1 | 0 | −1 | (0,−1); −1, 3 | 1 | −3 | (1,−3); 1, 3 | 2 | 3 | (2,3). Each row fills on its line, matching ring pulses.
- sol2-box: ZOOM. Box x 0..2, y -3..3, "2 × 6 = 12". Right triangles, one at a time: top-left (0,-1),(0,3),(2,3) "½·2·4 = 4"; bottom-left (0,-1),(0,-3),(1,-3) "½·1·2 = 1"; bottom-right (1,-3),(2,-3),(2,3) "½·1·6 = 3". "4 + 1 + 3 = 8", then "12 − 8 = 4" with a check. Line 4: pill "y = x² + touch points known".
- traps (red cards, one per line): E "4 × 2 = 8, no ½"; line 2 WIDE figure with the touch-point triangle (-1,1),(1,1),(3,9) dashed red, "½ · 2 · 8 = 8" (base from x=-1 to 1 at height 1, height 9 − 1 = 8), "touch points ≠ corners"; B "½ · 4 · 1 = 2, one piece"; A slice from (1,1) to (1,0) only, "½ · 1 · 2 = 1"; C slice from (1,0) to (1,-3) only, "½ · 3 · 2 = 3", then both parts join: "1 + 3 = 4 long, ½ · 4 · 2 = 4". Here the 2 is the full width of the triangle.
- variant / try2: y = x², touch points (-2,4), (0,0), (4,16). Tangents y = -4x-4, y = 0 (the x-axis itself: draw it as a colored line on the axis, with a "touches at 0" tag), y = 8x-16. View x -2.6..4.4, y -9..17, about 105 and 28 px per unit. Countdown 5 in try2.
- variant-sol: table as in sol2-corners: (−1, 0), (2, 0), (1, −8); line 4 zoom, base bracket "2 − (−1) = 3", height drop from (1,0) to (1,-8) "8"; line 5 "½ · 3 · 8 = 12", chime at line end.
- recap: line 1 "average", line 2 "product" on the rule card with "y = x²" tag plus mini figure; line 3 `<SignOff text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Think it's 8?" with the 8 in red (#ef4343). Figure: WIDE view, big, curve + three lines + bright filled triangle with "?", touch dots; no coordinates, no equations, never 4.

Title / thumb pairs considered:
1. "3 Tangents to a Parabola: What Area? | AMC 10 Geometry" / "Think it's 8?" (chosen)
2. "Three Lines Graze a Parabola: Area? | AMC 10 Geometry" / "Just multiply?"
3. "The Curve That Never Gets In | AMC 10 Geometry" / "Locked out!"
4. "Tangents at -1, 1 and 3: Triangle Area? | AMC 10" / "No calculus!"
5. "One Parabola Builds a Triangle | AMC 10 Geometry" / "How big?"
Pair 1 beats pair 2: it has the words people search (tangents, parabola, area) and the thumb names a real trap; pair 2 also reads like the lasers-graze-the-bowl title.
