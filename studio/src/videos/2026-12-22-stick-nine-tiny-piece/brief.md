# Builder brief: 2026-12-22-stick-nine-tiny-piece

Question `amc_practice_amc10_counting_template:c1-980` (AMC 10, level 5). Answer **1/9, choice C**.
Choices: A 1/27, B 2/27, C 1/9, D 8/27, E 11/27. `verify.py` asserts every number below.
Hook pattern: real-world setup (licorice rope story, then the question). Sign-off "Happy solving!" (`SignOff text="Happy solving!"`).
Title: "Shortest Under 1, Longest Under 5? | AMC 10 Probability". Thumb hook: **"Snap It Twice!"** (shares no word with the title).
Title pairs considered: (1) "Two Random Cuts on a Stick of 9" / "One Tiny, None Big?"; (2) "Think It's 11/27? Broken Stick Trap" / "Snap It Twice";
(3) "Stick of 9, Cut Twice: Tiny Piece Odds" / "Under 1? Under 5?"; (4) chosen; (5) "Cut a Stick Twice at Random" / "Under 1? Under 5?".
(4) beat (1): it puts the problem's own two numbers and the puzzle tension first; "stick" is still in description line 1 for search.
Overlap note: 2026-12-21-stick-triangle-tenth (c2-016) uses the same x–y triangle and "shrink to a smaller copy" idea, in fractional
lengths with area scaling. This video is told differently: integer grid of 81 equal small triangles (counting, not area scaling),
the complement twist (shortest UNDER 1 = all minus "every piece at least 1"), and a direct strip count. Keep that look: count triangles.

## Global figure (used in every solution scene)
Math coordinates, y UP, unit = 1 on the stick. Square [0,9]×[0,9]; we keep the TOP-LEFT half x < y:
big triangle T = (0,0), (0,9), (9,9). Pieces: left = x, middle = y − x, right = 9 − y.
Grid: lines x = k, y = k (k = 0..9) and slanted lines y − x = k (k = 0..9, slope 1, parallel to the diagonal) clipped to T.
They cut T into 81 equal small right triangles (36 full squares × 2 + 9 half squares on the diagonal). Draw thin grey grid lines;
fills/outlines in colour on top. Suggested scale ~80 px per unit (T is 720 px tall), figure on the left, equation rows on the right panel.
Don't put a perpendicular-looking extra line anywhere: the only slanted lines are slope 1.

Regions (all verified in verify.py, areas in small triangles):
- Corner "left ≥ 5" (x ≥ 5): (5,5),(5,9),(9,9) → 16. Corner "right ≥ 5" (y ≤ 4): (0,0),(0,4),(4,4) → 16.
  Corner "middle ≥ 5" (y − x ≥ 5): (0,5),(0,9),(4,9) → 16.
- Outer hexagon "every piece < 5": (0,4),(0,5),(4,9),(5,9),(5,5),(4,4) → 33.
- Inner triangle "every piece ≥ 1": (1,2),(1,8),(7,8) → 36 (side 6). Walls: x = 1, y = 8, y − x = 1.
- Inner corners (inside the inner triangle): x ≥ 5: (5,6),(5,8),(7,8); y ≤ 4: (1,2),(1,4),(3,4); y − x ≥ 5: (1,6),(1,8),(3,8) → 4 each.
- Inner hexagon "every piece in [1,5)": (1,4),(1,6),(3,8),(5,8),(5,6),(3,4) → 24.
- Winning strips (ring between the hexagons) → 3 each, 9 total:
  left < 1: (0,4),(0,5),(1,6),(1,4) = unit square (0,4)-(1,5) + small triangle (0,5),(1,5),(1,6);
  right < 1: (3,8),(4,9),(5,9),(5,8); middle < 1: (3,4),(4,4),(5,5),(5,6).

## Rules
- Never show 1/9, "9 out of 81", the shaded ring or the 9 count before sol1-answer line 2 ("Thirty-three minus twenty-four leaves nine").
- In sol1-min1 the outer hexagon fades to a thin grey outline (no fill) while the inner triangle/hexagon is built; the ring between
  them is never filled or counted until sol1-answer L2.
- No choice value appears in a running readout before its reveal.
- Every spoken number is on screen at that moment (16, 33, 36, 12, 24, 9, 81; variant 100, 16, 52, 49, 12, 37, 15, 3/20).

## Scenes
**intro** (≤ 8 s, chapter "The question" at 0:00). Frame 0: a horizontal red licorice-style stick with a 0–9 ruler under it.
L1: two scissor/snip marks drop at random-looking spots (use 2.3 and 6.1, deterministic) and the stick separates into three pieces.
L2: a small piece gets a green "tiny?" tag and the biggest a red "too big?" tag (no numbers 1/5 yet needed; may show "< 1" and "< 5").
**question**: full question card (prompt text, LaTeX) + the 5 choices row by about 8 s (L1). L2 highlight "shortest piece is shorter than 1",
L3 "longest piece is shorter than 5". L4 choices pulse. L5 name line only.
**asked**: two chips: "some piece < 1" (L1) and "longest < 5 ⇔ every piece < 5" (L2), with the stick showing three pieces each tagged "< 5".
**try1**: PauseCard, `<Countdown seconds={5}>`, question still visible.

**sol1-setup** (chapter "Solution 1: count, then subtract").
L1 the stick with cut points labelled x and y. L2 the 9×9 square appears, axes 0..9, one dot (e.g. (2.3, 6.1)) linked to the two cuts.
L3 the diagonal y = x; bottom half fades out (mirror arrow), top triangle T stays. L4 three labels on the stick under the dot's cuts:
"x", "y − x", "9 − y". L5 draw grid squares + slanted lines; count "36 squares → 72". L6 the 9 diagonal half-squares flash: "+ 9 = 81".
L7 big row "chance = winners / 81".
**sol1-all5**. L1 label "left piece = x ≥ 5?". L2 vertical wall x = 5, corner (5,5),(5,9),(9,9) shades red, side marked "4".
L3 fill its rows one by one with counts 1, 3, 5, 7 → "16 = 4 × 4". L4 the two other corners (y ≤ 4 and y − x ≥ 5) shade red with "16" each.
L5 chip "5 + 5 = 10 > 9: no overlap". L6 row "81 − 3 × 16 = 33"; outer hexagon outlined green, label "every piece < 5: 33".
**sol1-min1**. L1 header "don't want: every piece ≥ 1". L2 three walls x = 1, y = 8, y − x = 1 draw one at a time (purple), each with its
label. L3 inner triangle (1,2),(1,8),(7,8) outlined purple, side marked "6". L4 "6 × 6 = 36". L5 inner corner (5,6),(5,8),(7,8) shades red,
side "2". L6 the other two inner corners shade; row "36 − 3 × 4 = 24"; inner hexagon purple fill, label "24".
**sol1-answer**. L1 inner hexagon gets a "no piece < 1" tag and is greyed/struck as removed. L2 row "33 − 24 = 9": the ring of 3 strips
lights up green (first time). L3 Answer badge "9/81 = 1/9", choice C highlighted, chime at END of line.

**sol2** (chapter "Solution 2: count the strips"). Fresh figure: T with grid, only the 3 green strips. L1–2 strips pulse, one per side of T.
L3 zoom on left strip, band 0 ≤ x ≤ 1 shaded. L4 lines y = 4 ("right < 5") and y = x + 5 ("middle < 5") drawn and labelled.
L5 two vertical arrows: at x = 0 from 4 to 5, at x = 1 from 4 to 6 (labels "4→5", "4→6"). L6 split the strip: square (2 triangles) +
small triangle (1) → "3". L7 chip "1 + 1 + 7 = 9: two short pieces force a third > 7 ≥ 5". L8 "3 × 3 = 9 → 9/81 = 1/9", chime at end.
L9 tip card "winners hug the edges → count strips".

**traps** (chapter "Common traps"). One card per choice, red, with the picture beside it:
E 11/27 = 33/81 (outer hexagon shaded) L1–2; D 8/27 = 24/81 (inner hexagon) L3–4; A 1/27 = 3/81 (one strip only) L5;
B 2/27 = 6/81 L6–7: each strip shows only its unit square shaded, the third triangle dashed; row "3 × 2 = 6, not 9".

**variant** (chapter "Your turn: a variant"). Card: stick of length 10, "shortest < 1, longest < 6". try2: PauseCard 5 s.
**variant-answer**: 10×10 version of the figure, T = (0,0),(0,10),(10,10). L1 "10 × 10 = 100". L2 corners x ≥ 6: (6,6),(6,10),(10,10);
y ≤ 4: (0,0),(0,4),(4,4); y − x ≥ 6: (0,6),(0,10),(4,10), side 4 → "100 − 3 × 16 = 52". L3 inner triangle (1,2),(1,9),(8,9), side 7 → "49".
L4 inner corners (6,7),(6,9),(8,9); (1,2),(1,4),(3,4); (1,7),(1,9),(3,9), side 2 → "49 − 12 = 37". L5 "52 − 37 = 15 → 15/100 = 3/20", chime at end.
L6 left strip (0,4),(0,6),(1,7),(1,4) = 2 squares + 1 triangle = 5 → "3 × 5 = 15 ✓".
**recap** (chapter "Recap"). Three short cards: "2 random cuts = 1 random dot", "equal small triangles: chance = count",
"some piece < 1 = all − (every piece ≥ 1)". L4 `<SignOff text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook 96 px: **"Snap It Twice!"**. Figure: the stick (length 9 with a 0–9 ruler) snapped into three pieces with tags "< 1?" on the small piece and
"< 5?" on the longest, plus the plain 81-triangle grid T beside it (outline only, NO shading of any region, no 9, no 1/9, no choices).
