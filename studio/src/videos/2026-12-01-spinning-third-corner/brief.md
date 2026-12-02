# Build brief: 2026-12-01-spinning-third-corner

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-074` (difficulty 5, 3D coordinate geometry / lattice points).
Answer **8** (choice D, index 3). Variant (corners (0,0,0) and (5,5,0)) answer **4**.
App-first: `meta.json` has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on: captions show digits ("x = -2 or 5", "(4, -1)"); if a caption still wraps to 3 lines,
add a shorter caption override (same meaning), don't split the line.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates: px on 1920x1080, y down. Stage above y ~ 860.
KaTeX >= 56 px for equation rows, labels >= 48 px.

Bank prompt (verbatim on the question card): "A lattice point is a point (x,y,z) in space whose coordinates are all integers. An
equilateral triangle has vertices (0,0,0), (3,3,0) and a third vertex that is a lattice point. How many lattice points could be the
third vertex?" Choices A-E: 2, 4, 6, 8, 12.

Hook pattern: **trap-first** (assigned; fits: trap B = 4, from trying only x, y in 0..3).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.
Title: "3D Triangle: How Many Lattice Corners? | AMC 10 Geometry" (56 chars). Thumb hook: **"Think It's 4?"** ("4" in red).
Pairs considered: "Spin This Triangle: How Many Lattice Corners? | AMC 10 Geometry" (63, too long) / "Spin the Triangle!";
"Equilateral in 3D: How Many Third Corners? | AMC 10 Geometry" (60, hook is weaker, "Equilateral" eats the 40-char feed) / "Only Four?";
"Two Corners Fixed, How Many Thirds? | AMC 10 3D Geometry" (vague) / "Spin It!"; "Equilateral Triangle in Space: Third Corner? | AMC 10"
(no topic word at the end) / "Count Them All". Winner beats the runner-up (Equilateral in 3D) because it names "lattice" (the search
word) inside the first 40 chars and keeps "Geometry" at the end.

## Global rules
- Nothing marks choice D, shows "8" as a total, or shows all 8 corner dots before **sol1-answer L1-L2**. (The table builds them
  pair by pair in sol1-table; that's fine, but no running "total = 8" before sol1-answer L1.)
- Variant: never show the variant's 4 points as a count / "4" answer before variant-answer L5 (the per-row values are fine as read).
- Chimes at the END of: sol1-answer L2 (check on choice D), sol2-odd L8 (`= 8` boxed green), variant-answer L5.
- Pause cards: `<Countdown seconds={5}>` (hold 5), question card + choices stay visible (try2: variant card).
- Colours: O and A corners in text grey `#333`; side OA in primary `#0cc281`; found lattice corners as purple `#7b61ff` dots (r 12)
  with labels; rejected rows red `#ef4343`; "not a lattice point" spots hollow red circles.

## Core figure: 3D axes (orthographic camera, azimuth 10°, elevation 20°)
Projection for a point (x, y, z), scale s = 90, origin at (500, 440):
  sx = 500 + 90 * (-0.1736 x + 0.9848 y)
  sy = 440 - 90 * (-0.3368 x - 0.0594 y + 0.9397 z)
Use this exact formula (one helper), so every dot sits where it belongs. Key screen points:
- O (0,0,0) -> (500, 440); A (3,3,0) -> (719, 547); midpoint M (1.5,1.5,0) -> (610, 493).
- Axes: x from O to (5,0,0) -> (422, 592) (comes toward the viewer, down-left); y to (0,6,0) -> (1032, 472); z to (0,0,4) -> (500, 102).
  Thin grey arrows, labels "x", "y", "z" at 48 px. Optional faint floor grid on z = 0 for x, y in -1..4 (light grey, 1 px).
- The 8 corners: (0,3,3) -> (766, 202); (0,3,-3) -> (766, 710); (3,0,3) -> (453, 277); (3,0,-3) -> (453, 785);
  (-1,4,1) -> (870, 346); (-1,4,-1) -> (870, 516); (4,-1,1) -> (349, 471); (4,-1,-1) -> (349, 640).
  Labels as small chips beside each dot (40-48 px, e.g. "(0, 3, 3)"), placed outward from M so they don't collide; the figure is
  left of x ~ 1040, so labels for the (-1,4,±1) pair go right (x 890-1040).
- The hinge circle (centre M, radius sqrt 13.5, in the wall x + y = 3): points M + r(cos t * (1,-1,0)/sqrt2 + sin t * (0,0,1)),
  r = 3.674; projected it spans x 339-880, y 176-811 (an upright ellipse). Draw dashed purple. All 8 corners lie exactly on it
  (verified), so the dots must sit on the ellipse: compute them with the same projection, never by hand.
- The wall x + y = 3: translucent green (8%) quad through (5,-2,±3.8) and (-2,5,±3.8), clipped to the stage (y >= 90, <= 850).
- The two flat-paper spots (z = 0, NOT lattice points): (1.5 ± 2.598, 1.5 ∓ 2.598, 0) -> (339, 558) and (880, 429). Hollow red circles.
- Not misleading: OA is drawn at its projected length; don't claim on screen that drawn lengths are equal (it's a 3D view). Add
  a tiny "3D view" tag near the axes origin in sol2-hinge.
Right panel for equations / table: x 1080-1860, y 140-840.

## Scenes
**intro** (chapter "The question"): frame 0: the 3D axes with O and A dots, side OA green, and a ghost third corner "?" at (0,3,3)
-> (766, 202) with dashed sides to O and A. A big red trap chip "4?" at right (x 1200-1700, y 300-520).
L1 the "4?" chip gets a red strike at "It's wrong". L2 the ghost corner wobbles; four faint "?" marks blink at the hiding spots
(-1,4,±1) and (4,-1,±1) screen positions (just "?", no dots, no count).

**question**: figure shrinks left (keep it), question card right (prompt text 44-48 px, 4-5 rows) + choice row by L2 (~8 s).
L3 highlight "all integers" in the prompt. L4 O and A pulse; coordinate chips "(0, 0, 0)" and "(3, 3, 0)". L5 "?" corner pulses.
L6 choices pulse as read (A, B, C, D, E).

**asked**: L1 three side ticks (equal-side marks) on the ghost triangle; chip "x, y, z integers". L2 chip "…, -2, -1, 0, 1, 2, …"
with the negatives in purple.

**try1** (pause): countdown, card + choices.

**sol1-eq** (chapter "Solution 1: subtract and list"): figure left, rows right.
L1 OA highlighted with "side² = ?". L2 a right-angle step on the floor from O: 3 along x to (3,0,0) -> (453, 531), then 3 along y
to A, both legs labelled 3; row `3^2+3^2=18`. L3 ghost corner "P (x, y, z)", dashed PO; row `x^2+y^2+z^2=18` (eq. 1, green tag).
L4 dashed PA; row `(x-3)^2+(y-3)^2+z^2=18` (eq. 2, purple tag). L5 row
`x^2-6x+9+y^2-6y+9+z^2=18` (show `(x-3)^2 = x^2-6x+9` as a small grey side note first).

**sol1-subtract**: L1 the two rows stacked, a big "−" between them, eq. 2 on top (the line says "first from the second").
L2 `x^2`, `y^2`, `z^2` in both rows struck through in red (cancel animation, the aha beat). L3 result row `-6x-6y+18=0`.
L4 `x+y=3` boxed green; in the figure the translucent wall x + y = 3 fades in, through M, between O and A. Tag "halfway wall".

**sol1-table**: right panel table, columns `x | y | x^2+y^2 | z^2 = 18 - (x^2+y^2) | z`, row height ~80, 48 px.
L1 header + formula chip `z^2 = 18 - x^2 - y^2`, `y = 3 - x`.
L2 row x=0: 0, 3, 9, 9, ±3 (green); dots (0,3,3) and (0,3,-3) pop on the figure.
L3 rows x=1 and x=2: 1,2,5,13,"✗" and 2,1,5,13,"✗" (red, "13 not a square").
L4 row x=3: 3, 0, 9, 9, ±3; dots (3,0,±3) pop.
L5 a purple "don't stop!" tag, row x=-1 starts (−1, 4). L6 that row fills: 17, 1, ±1; dots (-1,4,±1) pop.
L7 row x=4: 4, −1, 17, 1, ±1; dots (4,-1,±1) pop.
L8 rows x=−2 and x=5: 29, "−11 < 0" in red, "too big"; a grey "further out: bigger" arrow.
(Sort rows in reading order as added; it's fine that they're not in numeric order. No total yet.)

**sol1-answer**: L1 the four green rows get "2 each" chips, `4\times2=8`; all 8 dots glow on the ellipse positions (the ellipse
itself is NOT drawn yet). L2 choice D green check; chime at end of L2.

**sol2-hinge** (chapter "Solution 2: spin around the side"): figure centred bigger (or same), rows right.
L1 floor (z = 0) highlighted; the two hollow red flat spots (339, 558) and (880, 429) with faint flat triangles to O and A.
L2 the triangle O-A-(0,3,3) rotates around OA (hinge motion: animate the third corner along the ellipse param t; the one strong
motion beat), a hinge icon at M. L3 the dashed ellipse is traced as the corner spins; M marked "(1.5, 1.5, 0)".
L4 height segment from M to the third corner, labelled h; half-side segment M to A labelled; row `(\tfrac{1}{2}\text{side})^2=\dfrac{18}{4}=4.5`
(use `\dfrac{18}{4}`). L5 row `h^2 = 18-4.5 = 13.5`, right-angle mark at M between MA and the height.

**sol2-odd**: rows right, figure left with the ellipse.
L1 from M, a step "d" along x and "−d" along y drawn on the floor (small arrows); rows `x = 1.5 + d`, `y = 1.5 - d`.
L2 `d^2 + d^2 + z^2 = 13.5`. L3 `k = 2x-3 = 2d` (chip "odd"), row `k^2 + 2z^2 = 27`.
L4 chips: `1, 9, 25` (odd squares ≤ 27), `49` greyed "too big".
L5 `27-1=26,\; z^2=13` ✗ red. L6 `27-9=18,\; z^2=9,\; z=\pm3` ✓. L7 `27-25=2,\; z^2=1,\; z=\pm1` ✓.
L8 `2\times2\times2=8` (rows × signs of k × signs of z), boxed green; chime at end of L8. On the figure, the four dots of the
z = ±3 row glow, then the z = ±1 row.

**sol2-when**: strategy chip "spins around an edge → think circle". Also show (no narration needed, visual only) the 8 dots on the
ellipse with mirror lines: z → −z (horizontal-ish flip), x ↔ y.

**traps** (chapter "Common traps"): four red trap cards in a 2x2 grid (x 160-1760, y 150-830). Each: choice letter + value (64 px)
and a one-line note; small figure snippet if room.
- L1-L2 card B "4": a 0-3 box for x and y, dots (0,3,±3), (3,0,±3) in purple, the other four ghosted with "missed: negatives".
  Sum: `2+2 = 4`.
- L3 card C "6": number line x = 0, 1, 2, 3, 4, … with (4,−1,±1) caught, (−1,4,±1) ghosted. Sum: `2+2+2 = 6`.
- L4 card A "2": a flat triangle with its 2 spots as hollow red circles, tag "not lattice points".
- L5 card E "12": rows x = 1, 2 with `z^2 = 13` and a red "13 ≠ square"; sum `8 + 4 = 12` struck.

**variant** (chapter "Your turn: a variant"): L1 variant card "Equilateral triangle, corners (0, 0, 0) and (5, 5, 0), third corner a
lattice point." L2 "How many lattice points?" No choices for the variant. (Optional mini 3D axes with O and (5,5,0) using s = 60.)

**try2** (pause): countdown, variant card stays.

**variant-answer** (chapter "Variant: the answer"): table like sol1-table, columns `x | x^2+y^2 | z^2 = 50 - (x^2+y^2)`.
L1 `5^2+5^2=50`, `x+y=5`. L2 row x = 0 or 5: 25, 25, z = ±5 ✓. L3 rows x = 1 or 4: 17, 33 ✗; x = 2 or 3: 13, 37 ✗.
L4 x = −1 or 6: 37, 13 ✗; x = −2 or 7: 53, "too big" ✗. L5 `2\times2 = 4` boxed green; chime at end of L5.

**recap** (chapter "Recap"): L1 rule card: eq. 1 and eq. 2 stacked, squares struck → linear `x+y=3`, tag "subtract: squares cancel".
L2 rule card: mini table with a highlighted negative row, tag "check negative coordinates". L3 SignOff "Keep exploring!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 4?" at 96 px, "4" in red `#ef4343`. Figure: the 3D axes, big, with O and A dots, side OA
green, one dashed purple ghost triangle to a "?" corner at (0,3,3), and the dashed hinge ellipse. No other corner dots (don't show
the count), no answer, no choices.
