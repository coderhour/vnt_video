# Builder brief: 2026-12-25-parallel-slice-perimeter-12

Question id: `amc_practice_amc10_mock_test_template:c4-121` (AMC 10, level 4)
Prompt: Triangle \(ABC\) has perimeter \(30\). A line that touches the inscribed circle of the triangle and is parallel to \(\overline{BC}\) cuts off a small triangle at vertex \(A\) with perimeter \(12\). What is the length of the part of this line inside triangle \(ABC\)?
Choices: A 36/25, B 12/5, **C 18/5 (correct)**, D 27/5, E 48/5. Variant (perimeter 32, BC = 12): **3**.
Core trick: equal tangents show the cut-off triangle's perimeter is two tangent lengths from A = 30 − 2·BC, so BC = 9; similar triangles with ratio 12/30 give the segment.

`verify.py` asserts every number below. Line refs = `scene[i]`, 0-based. 55 lines.
Hook pattern: **which is bigger / guess first**, as assigned (two walks from A; paid off as a tie in `sol1-walk[3]`).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the lines tts.py prints.
Related, not a duplicate: `2026-12-15-three-corner-incircles` (sides 13, 20, 21 given, three cuts, sum of inradii). Its figure helpers may be reused.

## Title + thumb pairs considered
1. **"Perimeters 30 and 12: Find the Cut | AMC 10 Geometry" + "No Sides Given?"** (chosen)
2. "No Side Lengths Given: Find This Cut | AMC 10 Geometry" + "Only 30 and 12?" (runner-up)
3. "One Line, Two Triangles: How Long? | AMC 10 Geometry" + "Which Walk?"
4. "A Slice That Touches the Circle | AMC 10 Geometry" + "How Wide?"
5. "Slice 12 Off a Perimeter of 30 | AMC 10 Geometry" + "Just Scale It?"
Chosen over #2 because the problem's own numbers lead the title, and the thumb adds the surprise in different words.

## Global rules
- Letters: K = touch point on AB, L on AC, T on the cut, M on BC; P (on AB) and Q (on AC) are the ends of the cut. No P or Q before `asked[1]`; no K, L before `sol1-tool[2]`; no T before `sol1-tool[3]`; no M before `sol1-side[2]`.
- Never show 2/5, 9 as BC, or 18/5 as the cut (or highlight C) before: BC = 9 at `sol1-side[4]`, 2/5 at `sol1-scale[2]`, 18/5 at `sol1-scale[3]`. The plain choice row on the question card is fine. Until then the cut is "?".
- Never show AK = 6 before `sol1-walk[3]`. Never show that the two walks are equal before `sol1-walk[2]`: no lengths and no progress race in the intro.
- Never label AB, AC, KB, BM, MC, CL, AP, AQ, PT or QT with a number. The drawing uses AB = 10, AC = 11, but the problem does not fix them (only AB + AC = 21).
- Variant: never show 24, 8, 1/4 or 3 before the `variant-sol` line that says it.
- The figure is to scale. No ruler, no unit grid, no "not to scale".
- Colours: big triangle ink `#333`; small triangle light green tint, outline primary `#0cc281`; cut line and "?" secondary `#7b61ff`; circle ink outline with a very light grey fill. Equal tangent pairs: from A green, at P and Q purple, at B orange, at C blue. Traps `#ef4343`, correct `#21c45d`.
- Maths in KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Main figure (maths plane, y up, equal axes; one helper in every scene)
- B (0, 0), C (9, 0), A (3.333, 9.428). Circle center I (4, 2.828), radius 2.828.
- K (1.333, 3.771), L (6.424, 4.285), M (4, 0), T (4, 5.657). P (2, 5.657), Q (5.6, 5.657).
- The cut line runs a little past the triangle on both sides (x from about 0.8 to 6.8) in a thinner stroke; the part PQ is thick.
- T is directly above M because the circle's vertical diameter joins them. A is NOT above T (x 3.333 vs 4): the altitude from A and the diameter are different lines, so never merge them.
- Screen: sx = 170 + 62x, sy = 780 − 62y → A (377, 195), B (170, 780), C (728, 780), P (294, 429), Q (517, 429), I (418, 605). Labels: A above, B left-below, C right-below, P and K outside left, Q and L outside right, T just above the cut, M below BC. Right panel x 880–1880.
- "Perimeter 30" pill outside to the lower right of the triangle, or in the panel; "perimeter 12" pill to the right of the small triangle with a thin leader.

## Scenes
- **intro**: frame 0 = full figure, no numbers; only point A labelled. [0] walk 1: a green dot goes round the small triangle, trail drawn just INSIDE its outline; then walk 2: a purple dot goes from A down side AB to the touch point (plain dot there, no letter) and back, trail as two lanes just OUTSIDE AB. Both trails stay visible. [1] the two trails pulse in turn with a "?" pill. Do not lay the trails side by side as straight bars.
- **question**: figure left, full question card + choice row A–E from the scene's first frame. Trails gone. [0] name line, no wordmark. [1] big outline sweeps, "30", then the circle. [2] parallel arrows on the cut and BC, touch point pops, small triangle tints, "12". [3] segment between the sides glows with "?".
- **asked**: [0] panel "big perimeter = 30", "small perimeter = 12", then three empty tags "AB = ?", "BC = ?", "AC = ?". [1] labels P and Q pop, "PQ = ?".
- **try1**: pause card, question and figure still visible.
- **sol1-tool**: [0] demo with only A, the circle and the two sides: the two tangent segments glow green. [1] draw line A–I as a dashed fold line; the left segment flips across it and lands on the right one. Draw the radii to both touch points with right-angle marks. Only the segments and the circle fold: the triangle itself is not symmetric. [2] labels K and L, equal ticks on AK and AL, panel "AK = AL". [3] the cut returns, label T; tick pair PT, PK then QT, QL; panel "PT = PK", "QT = QL".
- **sol1-walk**: [0] trace A→P→T→Q→A; panel "small perimeter = AP + PT + TQ + QA". [1] PT swings about P (through the inside of the trapezoid) onto PK, then QT swings about Q onto QL. Rotation only, length constant. Leave faint ghosts on the cut. [2] panel morphs to "= AK + AL"; show the intro's walk 2 (A→K→A) next to it. [3] "tie!" pill, "AK + AL = 12", "AK = AL = 6".
- **sol1-side**: [0] panel bar of total length 30: a green part "AK + AL = 12" and a grey rest. [1] rest = "18", figure highlights K→B→C→L; "KB + BC + CL = 18". [2] label M; KB swings about B onto BM (orange), CL swings about C onto CM (blue); panel "KB = BM", "CL = CM". [3] "BM + CM = BC", grey part of the bar splits into two equal halves, each "BC". [4] "2 · BC = 18", "BC = 9"; 9 appears under BC.
- **sol1-scale**: [0] parallel arrows, single angle arcs at P and B, double arcs at Q and C, A shared. [1] a copy of the big triangle shrinks toward A until it lies on the small one. [2] "12/30 = 2/5", tag "scale". [3] "PQ = 9 · 2/5 = 18/5", badge C; the "?" becomes 18/5; chime at the end of the line.
- **sol2-strip**: fresh figure without the 9 and the 18/5. [0] "scale = 12/30 = 2/5". [1] a vertical height bar left of the triangle (screen x ≈ 90, y 195–780) in five equal parts, faint dotted lines at A's level, at the cut and at BC; the top two parts green, the bottom three grey. [2] the diameter T–M drawn through I with right-angle marks at T and M, "strip = 2r". [3] "3 parts = 2r", then "1 part = (2/3) r". [4] "height = 5 · (2/3) r = (10/3) r".
- **sol2-area**: [0] join I to A, B, C, tint the three triangles; draw radii IK, IL, IM with right-angle marks. [1] "area = ½·AB·r + ½·BC·r + ½·CA·r", then "= ½ · 30 · r". [2] altitude from A to BC (dashed, foot at x = 3.333), "area = ½ · BC · height". [3] "½ · BC · (10/3) r = ½ · 30 · r", strike ½ and r on BOTH sides, "BC · 10/3 = 30", "BC = 9". [4] "9 · 2/5 = 18/5", badge C, chime. [5] two pills: "radius given → heights", "perimeters given → swing the tangents".
- **traps** (figure left with BC = 9 and scale 2/5 shown; one red card at a time on the right):
  [0] "BC = 9", "scale = 2/5". [1] B: "6 · 2/5 = 12/5 ✗", AK glows with "6". [2] E: "24 · 2/5 = 48/5 ✗", with "30 is the WHOLE perimeter". [3] "30 − 24 = 6": a base of length 24 with two arms whose lengths total 6 (3 and 3) lying along it from its ends, a wide gap left between them. [4] D: "9 · 3/5 = 27/5 ✗", and "9 − 18/5 = 27/5 = how much shorter". [5] A: "9 · (2/5)² = 36/25 ✗", with "lengths: × 2/5", "areas: × (2/5)²".
- **variant**: new triangle, B (0, 0), C (12, 0), A (4.333, 7.888), center I (5, 2.958), radius 2.958, K (2.407, 4.382), L (7.121, 5.020), M (5, 0), T (5, 5.916), P (3.25, 5.916), Q (6.25, 5.916). Screen: sx = 130 + 54x, sy = 740 − 54y → A (364, 314), C (778, 740). Question card on the right: "A triangle ABC has perimeter 32 and BC = 12. A line parallel to BC touches the inscribed circle and cuts off a small triangle at A. How long is the part of this line inside the triangle?" Label "12" under BC, "?" on the cut. No other lengths.
- **try2**: pause card, card and figure visible.
- **variant-sol**: [0] labels K, L, M; KB and CL swing onto BC; "KB + BC + CL = 2 · 12 = 24". [1] "32 − 24 = 8", small triangle tints with "8". [2] "8/32 = 1/4". [3] "12 · 1/4 = 3", badge, "?" becomes 3; chime at the end. [4] red card "32 − 12 = 20", "20/32 · 12 = 7½ ✗", then "take away 12 twice".
- **recap**: main figure with BC = 9 and the cut 18/5. [0] PT and QT swing onto the sides once more, "small perimeter = AK + AL". [1] "30 − 12 = 2 · BC". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "No Sides" / "**Given?**" ("Given?" in red). Right: the main figure, big (about 62 px/unit), small triangle tinted green with a large "12" next to it, a large "30" at the lower right outside the big triangle, thick purple cut with a large "?". No vertex letters, no 9, no 18/5, no choices.
