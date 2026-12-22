# Builder brief: 2026-12-21-octagon-diagonal-regions

Question `amc_practice_amc10_mixed_template:c2-027` (AMC 10, level 5). All diagonals of a regular octagon: how many regions inside?
Choices A 72, B **80** (correct), C 86, D 91, E 99. `verify.py` asserts everything below (run it, don't change maths or meaning).
60 lines. Hook pattern: **surprise** (regular octagon gets FEWER pieces than a slightly wobbly one: 80 vs 91, verified).
Sign-off: "Spot the crowded points, and happy solving!" -> `<SignOff text="Happy solving!" />` on line 60.
Related older video: `2026-11-18-hexagon-diagonal-regions` (generic hexagon, the "1 + diagonals + crossings" rule); its helpers may be reusable.

## Geometry (unit coordinates, maths y-up; screen x = cx + R*x, y = cy - R*y)
Regular octagon, flat top, circumradius 1, labels clockwise on screen from top-left:
A(-0.3827, 0.9239) B(0.3827, 0.9239) C(0.9239, 0.3827) D(0.9239, -0.3827)
E(0.3827, -0.9239) F(-0.3827, -0.9239) G(-0.9239, -0.3827) H(-0.9239, 0.3827). Center O(0,0).
20 diagonals = every pair of non-adjacent corners. Long diagonals (through O): AE, BF, CG, DH.
49 interior meeting points: O (4 diagonals), 8 triple points, 40 ordinary crossings.
Triple points (all at distance sqrt2-1 = 0.4142 from O, two on each long diagonal):
- (0.3827, 0.1585): AD, BE, CG    - (0.1585, 0.3827): AD, BF, CH
- (-0.1585, 0.3827): AE, BG, CH   - (-0.3827, 0.1585): AF, BG, DH
- (-0.3827, -0.1585): AF, CG, EH  - (-0.1585, -0.3827): BF, DG, EH
- (0.1585, -0.3827): AE, CF, DG   - (0.3827, -0.1585): BE, CF, DH
Suggested full-figure size: R = 360 px, center (cx 700, cy 450) with a right panel for rows; stage stays above y 860.
Draw diagonals thin (2-3 px, mid-grey/teal), corner labels at R+40 px, 48 px font. The figure is exact, so nothing misleads;
do NOT draw it slightly perturbed except in the intro's "wobbly" ghost (see below).

Slice O A B (Solution 1) = triangle O(0,0), A, B. Its 10 pieces (unit coords), in counting order (bottom up):
1. triangle O, (0.1585,0.3827), (-0.1585,0.3827)                                   -> "The bottom triangle"
2. triangle (0,0.5412), (-0.1585,0.3827), (0.1585,0.3827)                           -> "the one above it. Two."
3,4. quads (0.1585,0.6997),(0,0.5412),(0.1585,0.3827),(0.2706,0.6533) and its mirror (x -> -x)   -> "Four."
5. kite "diamond" (0,0.7654),(-0.1585,0.6997),(0,0.5412),(0.1585,0.6997)           -> "Five."
6,7. triangles (0,0.7654),(0.1585,0.6997),B and mirror (with A)                      -> line 20 first half
8,9. slivers A,(-0.2706,0.6533),(-0.1585,0.6997) and mirror at B                    -> line 20 "Nine."
10. wide triangle A, B, (0,0.7654) along side AB                                      -> "Ten pieces"
Zoomed slice: scale so O-to-AB spans ~650 px (e.g. R_zoom = 720 with O at y 820 and AB at y ~155). Pieces 8-9 are thin; zoom enough
that each fill is visible. Fill each piece in its own colour as it is counted, with a running counter pill (1,2,4,5,7,9,10); don't
put numbers inside the slivers (no room), put the counter beside the slice.

## Global rules
- Never show 80 (or "8 x 10") before line 22. Never let any counter tick through 80 early. The 91 is fine from line 31 (and as a choice).
- Every spoken number on screen at that moment (KaTeX rows, >= 48 px, `\dfrac`).
- Choice chips: A 72, B 80, C 86, D 91, E 99 ("Choice X" lines highlight that chip).
- No region count overlay on the full figure before Solution 1 (the kid should try).

## Scenes
**intro (lines 1-2, <= 8 s, chapter "The question")**: figure on screen from frame 0. Line 1: the 20 diagonals draw in quickly over
the regular octagon. Line 2: split screen, left a regular octagon with label "regular", right a slightly wobbly octagon (move corners by
~0.03-0.05 unit so it visibly isn't regular), both with all diagonals; under them "fewer pieces" (left) vs "more pieces" (right).
Do NOT show 80 or 91 here (only the words). A small red ring may pulse on the regular one's center (4 lines meeting).
**question (3-5)**: full question card + figure by ~8 s; choice chips appear on line 5.
**asked (6-8)**: line 7 highlight one diagonal (e.g. AD) and one side (AB, crossed out: "side, not a diagonal"). Line 8: tick marks
for equal sides; goal chip "count regions inside".
**try1**: pause card, `<Countdown seconds={5}>`, figure + choices visible.

**sol1-slices (10-15, chapter "Solution 1: cut it into slices")**: line 11 dot + label O at center. Line 12 the four long diagonals
AE, BF, CG, DH glow (thicker, purple) one by one as named; other diagonals dim to faint grey. Line 13 the 8 slices tinted in
alternating light colours (pizza look). Line 14 the slice walls (long diagonals) stay highlighted; a note "walls = diagonals".
Line 15: rotate the full figure by 45 deg about O (smooth is fine here: every frame is a real regular octagon), a ghost of the
original stays, then they coincide; tick "same picture".
**sol1-count (16-23)**: line 16 zoom into slice OAB (others fade). Lines 17-21 fill pieces 1..10 as listed above, counter pill
updates 2, 4, 5, 9, 10 on the words. Line 22: zoom back out, all 8 slices get the same 10-colour pattern (copy rotated), row
`8 \times 10 = 80`, answer badge "B · 80" with the chime at the END of the line. Line 23: small tip card "shape repeats all around -> slices".

**sol2-rule (24-31, chapter "Solution 2: count the crossings")**: small demo first (lines 24-25): on a fresh plain octagon
add AD (+1: 2 regions); then add CF: it crosses AD once at (0.5412, 0) -> CF in 2 pieces, +2 regions (shade the two new splits). Rule card:
"new diagonal: +1, plus 1 per crossing point with earlier ones". Line 26: row `regions = 1 + diagonals + crossings` with the
note "(if no 3 meet)". Line 27: from corner A draw its 5 diagonals (AC, AD, AE, AF, AG); row `\dfrac{8 \times 5}{2} = 20`.
Line 28: corners A, C, D, F light up; draw quadrilateral ACDF faintly and its two diagonals AD and CF, one dot at their
crossing (0.5412, 0), an ordinary 2-line crossing (verify.py checks it). Don't use a group whose crossing is a triple point (e.g. A,B,D,F).
Line 29: row `8 \times 7 \times 6 \times 5 = 1680`. Line 30: row `4 \times 3 \times 2 \times 1 = 24`, then `\dfrac{1680}{24} = 70`.
Line 31: `1 + 20 + 70 = 91`, the 91 then gets a red "not yet!" stamp (NOT a trap X on chip D yet).
**sol2-crowded (32-42)**: line 32 the full figure, O pulses + 8 triple points pulse (orange rings). Line 33-34: show only the 4 long
diagonals at O; add them one at a time: 1st "passes through" (no dot), 2nd -> "+1", 3rd -> "+1", 4th -> "+1"; tally `0+1+1+1 = 3`.
Line 35: side note "91 gave the center: one per pair = 6 pairs" (show the 6 pairs as small chips AE-BF, AE-CG, AE-DH, BF-CG, BF-DH, CG-DH)
and row `91 - 3`. Line 36: dim all; draw CG as a dashed purple mirror line, AD and BE in two colours, a mirror arrow A<->E, D<->B.
Line 37: their crossing (0.3827, 0.1585) gets a dot exactly on CG, "3 meet here". Line 38: the second point on CG (-0.3827,-0.1585:
AF, CG, EH) appears, then the other 6 triple points appear two per long diagonal, counter "x 8". Line 39: all 9 crowded points
ringed, nothing else ringed. Line 40: "adds 2, counted 3" per point, row `91 - 3 - 8`. Line 41: `= 80`, chime at line end, badge
"80 again". Line 42 tip card: "no symmetry -> count crossings".

**traps (43-48, chapter "Common traps")**: trap cards (red, `#ef4343`), each with its sum:
- D 91: `1 + 20 + 70 = 91` "misses crowded points".
- E 99 (lines 44-45): circle through the 8 corners, all 28 chords (sides as chords too) drawn faintly; the 8 caps between the sides and
  the arc shaded red; `91 + 8 = 99`, "caps are outside!". (99 = 1 + 28 + 70 for a circle with chords in general position: the
  picture can be the regular octagon, the card just shows 91 + 8.)
- C 86 (46-47): center shown as ONE dot labelled "1" instead of 6 pairs; `91 - 5 = 86`, triple points shown un-ringed (missed).
- A 72 (48): triple points each labelled "+1" (should be +2); `80 - 8 = 72` or `1 + 20 + 3 + 8 + 40 = 72`.
**variant (49-50, chapter "Your turn: a regular hexagon")**: regular hexagon, all 9 diagonals, corners A..F; never show 24 before line 53.
**try2**: pause card `<Countdown seconds={5}>`.
**variant-answer (52-57)**: hexagon unit coords (start 120 deg, clockwise): A(-0.5,0.866) B(0.5,0.866) C(1,0) D(0.5,-0.866) E(-0.5,-0.866) F(-1,0).
Line 52: long diagonals AD, BE, CF glow, 6 slices. Line 53: slice OAB pieces filled (4 of them: verified), `6 \times 4 = 24`.
Line 54: `\dfrac{6 \times 5 \times 4 \times 3}{24} = 15`, "9 diagonals". Line 55: `1 + 9 + 15 = 25`. Line 56: center ring "3 meet: +2, not +3".
Line 57: `25 - 1 = 24`, chime at line end.
**recap (58-60, chapter "Recap")**: line 58 card "new line: +1, plus 1 per crossing point"; line 59 card "m lines through one point: adds m - 1";
line 60 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px, red for the number): **"Think It's 91?"** -- shares no word with the title. Figure: the big regular octagon with all
20 diagonals in teal/purple on the right half, the center and the 8 triple points given small orange dots (the "crowded" idea). No
answer, no choices, no captions.

Title (59 chars): "Octagon's 20 Diagonals: How Many Regions? | AMC 10 Counting". Pairs considered: (1) this / "Think It's 91?" (chosen: search words
"octagon diagonals regions" + the real trap number); (2) "Why a Perfect Octagon Gets FEWER Pieces | AMC 10 Geometry" / "Count Them All?"
(runner-up: strong surprise but drops "diagonals"/"regions" searches); (3) "Think It's 91? Octagon Diagonal Regions | AMC 10 Counting" / "20 Lines, 1 Shape";
(4) "All 20 Diagonals of an Octagon: How Many Regions? | AMC 10" / "Not 91!"; (5) "20 Diagonals, One Octagon: Count the Pieces | AMC 10 Counting" / "Crowded Center?".
meta.json description has a CHAPTERS placeholder line: replace it with the tts.py chapter list.
