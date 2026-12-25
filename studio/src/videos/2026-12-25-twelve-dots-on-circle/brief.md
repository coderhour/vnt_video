# Builder brief: 2026-12-25-twelve-dots-on-circle

Question `amc_practice_amc10_mock_test_template:c1-222` (AMC 10, level 4).
Prompt: Chords are drawn between pairs of points with integer coordinates on the circle \(x^2 + y^2 = 25\). How many of these chords have a whole-number length?
Choices: A 6, B 8, C 10, **D 14** (correct), E 28.
Core trick: list the 12 lattice points on the radius-5 circle, measure from one dot of each kind (1 whole chord from (5, 0), 3 from (4, 3)), count ends, halve: (4·1 + 8·3)/2 = 14. Second way: 10 chords along grid lines + 4 slanted diameters; length 5 is killed by a checkerboard colouring.
Variant: x² + y² = 10 → 8 dots, only lengths 2 and 6 are whole (diameter is √40) → **8**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **which is bigger / guess first** (as assigned): a √50 ≈ 7.07 chord against a stick of length 7; answered in `sol1-side[2]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Is This Chord Exactly 7? | AMC 10 Coordinate Geometry". **Thumb hook: "Whole or Not?"**
Pairs considered: (1) the chosen one; (2) "Whole-Number Chords on a Circle | AMC 10 Geometry" + "Think It's 28?"; (3) "Grid Dots on a Circle: Count Them All | AMC 10 Geometry" + "28? Too Many!"; (4) "Which Chords Are Whole Numbers? | AMC 10 Geometry" + "Almost 7!"; (5) "Diameters Count Too! | AMC 10 Circle Problem" + "Only 8?".
(1) beat (2) because one chord and one number is a question you can guess at a glance, and the video opens with exactly it.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: circle dark `#333`; plain dots dark; the dot we stand on purple `#7b61ff`, a little larger; whole chords green `#0cc281`; chords that aren't whole thin grey; traps red `#ef4343`.
- **Never show all 12 dots, or the number 12, before `sol1-dots`.** Until then only the two hook dots (5, 0) and (0, 5) are marked. In `question` / `asked` the circle sits on a light grid.
- **Never show √50 or 7.07 before `sol1-side[1]` (50) and `[2]` (√50 > 7).**
- **Never show 28 or 14 as a result, or highlight D, before `sol1-total[1]` (28) and `[2]` (14, D).** The plain choice row is fine.
- Never draw all the whole chords at once before `sol1-total[2]`. Never show a chord count (4 sixes, 4 eights, 6 tens) before it either.
- **Variant: no dots before `variant-a[0]`, no whole chord before `variant-a[1]`, no 8 as an answer before `variant-a[4]`** (the 8 in "8 dots" at `[0]` and the squared length 8 at `[2]` are fine).
- Never slide a chord's endpoint along the circle: endpoints jump from dot to dot. A turn or flip of the WHOLE picture is fine.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figure (y UP, EQUAL scales, 1 unit = 1 grid square)
- MAIN: 60 px per unit, origin at screen (440, 440), circle radius 300 px (x 140–740, y 140–740). Light grid lines at every integer from −6 to 6, axes a bit darker. Right panel from x ≈ 860.
- Dots: (±5, 0), (0, ±5), (±4, ±3), (±3, ±4). Points label outside the circle.
- VARIANT: 85 px per unit, origin (440, 440), radius √10 ≈ 3.162 → 269 px. Dots (±3, ±1), (±1, ±3).
- (3, 4) and (4, 3) are only √2 ≈ 85 px apart: keep dots at radius ≤ 11 px and label only the ones named.

From (5, 0): (−5, 0) → 10² ; (0, ±5) → 25 + 25 = 50 ; (4, ±3) → 1 + 9 = 10 ; (3, ±4) → 4 + 16 = 20 ; (−3, ±4) → 64 + 16 = 80 ; (−4, ±3) → 81 + 9 = 90.

From (4, 3): (4, −3) → 6 ; (−4, 3) → 8 ; (−4, −3) → 8² + 6² = 100 → 10 ; (3, 4) → 1 + 1 = 2 ; (5, 0) → 1 + 9 = 10 ; (0, 5) → 16 + 4 = 20 ; (3, −4) → 1 + 49 = 50 ; (−3, 4) → 49 + 1 = 50 ; (0, −5) → 16 + 64 = 80 ; (−5, 0) → 81 + 9 = 90 ; (−3, −4) → 49 + 49 = 98.

## Scenes
**intro** (≤ 8 s). Frame 0: MAIN figure with grid, circle and the slanted chord (5, 0)–(0, 5). Line 0: a purple stick, exactly 7 units = 420 px, drawn beside the chord (parallel, shifted about 45 px outward from the center so it doesn't cover it), label "7". The chord's label is "?". Line 1: the stick slides up next to the chord with one end lined up; the ends almost meet (the gap is only about 4 px, so do NOT zoom yet).

**question**: the FULL question card (prompt text + choice row) is up from line 0, figure beside it, the stick gone. Line 0 underlines x² + y² = 25. Line 1 underlines "integer coordinates"; the two hook dots pulse. Line 2 underlines "whole-number length". Line 3 lights each choice as read. Line 4 (name line) nothing new.

**asked**
- line 0: center dot (0, 0), radius arrow to (5, 0), label 5; 5² = 25.
- line 1: zoom ring on (5, 0) where two grid lines and the circle meet, green tick; a second ring near (√24, 1) ≈ (4.9, 1), where the circle crosses the line y = 1 between grid corners, red cross.
- line 2: the chord (5, 0)–(0, 5) again, label "?". Pill "count the whole-number lengths".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-dots** (chapter; figure left, rows right)
- line 0: x² + y² = 25; squares 0, 1, 4, 9, 16, 25 as tiles.
- line 1: tiles 0 and 25 pair up; dots (5, 0), (0, 5), (−5, 0), (0, −5) pop in that order (right, top, left, bottom).
- line 2: tiles 9 and 16 pair up: (±3, ±4) and (±4, ±3); (3, 4) and (4, 3) pop first.
- line 3: 2 × 2 × 2 = 8 ; the other six dots pop.
- line 4: tile 1 with "24 ✗", tile 4 with "21 ✗"; 4 + 8 = 12 dots.

**sol1-plan**
- line 0: a few thin grey chords flicker in and fade (a hint of the mess). No count.
- line 1: the four end dots glow purple; the whole picture makes one quarter turn and lands on itself.
- line 2: the other eight glow orange; flip over the horizontal axis, then a flip over the diagonal y = x (swaps (4, 3) and (3, 4)). Two "stand here" pins drop on (5, 0) and (4, 3).
- line 3: a sample right triangle with legs "across" and "up"; row across² + up² = length². No numbers.

**sol1-side** (standing on (5, 0))
- line 0: pin on (5, 0); green chord to (−5, 0), label 10 ✓.
- line 1: chord to (0, 5) with legs 5 and 5 along the axes; 5² + 5² = 25 + 25 = 50.
- line 2: 7² = 49 < 50 → √50 > 7. The stick of length 7 returns along the chord; zoom inset at (0, 5) shows the small gap. Chip "√50 ≈ 7.07".
- line 3: mirror pairs light up one pair at a time with their leg triangles: 1² + 3² = 10, 2² + 4² = 20, 8² + 4² = 80, 9² + 3² = 90. Thin grey chords.
- line 4: perfect squares strip 1, 4, 9, 16, 25, 36, 49, 64, 81, 100 above the list 10, 20, 50, 80, 90: no match. Pin card "(5, 0): 1 whole chord".

**sol1-corner** (standing on (4, 3))
- line 0: green chord to (4, −3), label 6 (from 3 up to 3 down: 3 + 3).
- line 1: green chord to (−4, 3), label 8 (4 + 4).
- line 2: green chord to (−4, −3) through the center, label 10; the 6 and 8 with a dotted fourth side make the 6-8-10 triangle.
- line 3: grey chords in the order read, each with its sum: 1² + 1² = 2, 1² + 3² = 10, 4² + 2² = 20, 1² + 7² = 50, 7² + 1² = 50, 4² + 8² = 80, 9² + 3² = 90, 7² + 7² = 98. Two columns of 4 rows.
- line 4: same squares strip, no match (98 sits just below 100). Pin card "(4, 3): 3 whole chords".

**sol1-total**
- line 0: each end dot gets a small badge 1, each of the other eight a badge 3; rows 4 × 1 = 4 and 8 × 3 = 24.
- line 1: 4 + 24 = 28 ends; one chord glows with a dot at each end, "2 ends"; 28 ÷ 2.
- line 2: answer chip **14 · D**, light confetti, chime at the END of the line. All the green chords draw: 4 of length 6, 4 of length 8, 6 of length 10.

**sol2-grid** (chapter)
- line 0: two bins: "along a grid line" (one sample upright chord), "slanted" (one sample slanted chord).
- line 1: chord (4, −3)–(4, 3) with 6 unit ticks counted along it.
- line 2: upright chords at x = −4, −3, 0, 3, 4 (lengths 6, 8, 10, 8, 6), then flat ones at y = −4, −3, 0, 3, 4 (lengths 6, 8, 10, 8, 6). Upright in green, flat in purple so the crossing lines stay readable. 5 + 5 = 10. Note: "x = 5 and x = −5 have only one dot".

**sol2-slant**
- line 0: a slanted chord, e.g. (−3, 4)–(4, 3), with its right triangle: legs 7 and 1, hypotenuse glows.
- line 1: diameter = 2 × 5 = 10. Card "legs a, b; a² + b² = a square ≤ 100": 9 + 16 = 25, 36 + 64 = 100, small note "checked every pair". Two triangles 3-4-5 and 6-8-10 drawn to scale.
- line 2: the 3-4-5 triangle steps forward, "length 5?". Grid points take two colours (orange: x + y odd, light blue: x + y even), from −6 to 6.
- line 3: the 12 dots all orange. Rows: 5 + 0 = 5, 4 + 3 = 7, 4 − 3 = 1, and "their negatives: −5, −7, −1": all odd.
- line 4: from the orange dot (4, 3), walk 3 left and 4 down, one step at a time, colours switching 1…7, landing on (1, −1), light blue ✗. (It's inside the circle; the point is the colour.) 3 + 4 = 7.
- line 5: 3-4-5 struck through; 6-8-10 glows; "length 10 = diameter".
- line 6: four slanted diameters: (4, 3)–(−4, −3), (3, 4)–(−3, −4), (−3, 4)–(3, −4), (−4, 3)–(4, −3). 8 ÷ 2 = 4.
- line 7: 10 + 4 = 14 ✓.
- line 8: two tip cards: "symmetric picture: stand on a dot" / "fewer lengths to check: sort the chords".

**traps** (chapter): choice row on top from the first frame, D green. Order E, A, B, C; figure follows the card.
- line 0, E: ✗ 4 × 1 + 8 × 3 = 28, one chord counted from each end ("1", "2").
- line 1, A: ✗ 6 diameters drawn → 6.
- line 2, B: ✗ 4 sixes + 4 eights = 8 drawn, then the 6 diameters fade in dashed: 14 − 6 = 8.
- line 3, C: ✗ 5 upright + 5 flat = 10; the 4 slanted diameters pulse, "missing".

**variant-q** (chapter): new card with the full variant text: "Chords are drawn between pairs of points with integer coordinates on the circle x² + y² = 10. How many of these chords have a whole-number length?" Figure: VARIANT circle and grid, no dots.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a** (VARIANT window)
- line 0: 1 + 9 = 10; the 8 dots pop. Small note "0 + 10 ✗, 4 + 6 ✗".
- line 1: pin on (3, 1); green chords to (3, −1), label 2, and (−3, 1), label 6.
- line 2: grey chords: to (1, 3): 2² + 2² = 8 ; to (−1, 3): 4² + 2² = 20 ; to (1, −3): 2² + 4² = 20 ; to (−1, −3): 4² + 4² = 32.
- line 3: grey chord through the center to (−3, −1): 6² + 2² = 40 ; 36 < 40 < 49 ✗, tag "diameter, not whole".
- line 4: 8 × 2 = 16 ends ; 16 ÷ 2 = 8 → **8** chip, chime at END of line; all 8 green chords (4 of length 2, 4 of length 6).

**recap** (chapter): line 0: main figure, pins on (5, 0) and (4, 3), badges 1 and 3, then "ends ÷ 2". Line 1: hook chord with the 7 stick, "√50 ≠ 7". Line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Point names are spoken "the point five, zero". Risky: "three, four, five and six, eight, ten" (`sol2-slant[1]`); if it blurs, split it, keep the maths. If a line changes, change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Whole or Not?" at 96 px, "Not?" in red. Figure: thick circle on a light grid, big dots at (5, 0) and (0, 5), the slanted chord between them thick purple with a big "?" beside it. No other dots, no numbers, no choices.
