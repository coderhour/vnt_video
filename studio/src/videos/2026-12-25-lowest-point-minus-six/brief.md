# Builder brief: 2026-12-25-lowest-point-minus-six

Question `amc_practice_amc10_algebra_template:c1-569` (AMC 10, level 4)
Prompt: For some real numbers a, the smallest value of x^2 - 2ax + a on the interval 0 ≤ x ≤ 3 is -6. What is the sum of all such a?
Choices: A −6, B −3, C −2, D 1, E 3. **Answer −3 (B)**, from a = −6 and a = 3.
Core trick: the minimum of a sliding parabola on an interval depends on where the turning point x = a sits (left of, inside, right of the window): three cases, check each.
Variant: same curve, window 0 ≤ x ≤ 5, smallest value −12 → a = −12 or 4 → **−8** (twist: now the INSIDE case works and the right-edge case fails).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Hook pattern: **surprise** (as assigned): the lowest spot in a window need not be the turning point.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "When a Parabola Hides Its Lowest Point | AMC 10 Quadratics". **Thumb hook: "Think it's −6?"**
Pairs considered: (1) the chosen one; (2) "Three Places a Parabola Can Turn | AMC 10 Quadratics" + "Check the window!"; (3) "Slide the Curve Until It Hits −6 | AMC 10 Algebra" + "How many ways?"; (4) "The Lowest Point Isn't the Bottom? | AMC 10 Quadratics" + "Look closer!"; (5) "Minimum of a Quadratic on 0 to 3 | AMC 10 Algebra" + "Not −2!".
(1) beat (2) because it promises a puzzle, and its thumb names a real wrong choice (stopping after one case).

## Global rules
- Line refs are `scene[line]`, 0-based.
- Colours: curve violet; the window = amber posts at x = 0 and x = 3 with a light amber band; the curve is thick inside the band and thin/faint outside. Turning point = violet dot. Lowest spot in the window = primary green dot. Red only for traps and rejected values.
- **Never show a = −6 as a found value before `sol1-left[3]`, a = 3 before `sol1-middle[3]`, or the sum −3 / highlight B before `sol1-right[4]`** (the plain choice row is fine). In particular, whenever the curve slides before then, show NO a readout and no height readout.
- **Variant: never show −12 + 4 or −8 before `variant-a[5]`.** The wider window and the target −12 are given, so they may show.
- a = 3 belongs to case 3 (turning point ON the edge); case 2 is strictly 0 < a < 3. Write the cases as a ≤ 0, 0 < a < 3, a ≥ 3.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Double the KaTeX backslashes in JS strings.

**Curve graph** (left panel, about 900 px wide): y = x² − 2ax + a drawn from the formula, y UP, clipped to x ∈ [−3, 6], height ∈ [−14, 8]. About 95 px per x unit, 34 px per height unit (not equal scales, fine). Ticks 0 and 3 on the x-axis; label heights only on marked points. It is always the same U, only shifted: turning point (a, a − a²).

| a | turning point | height at 0 | height at 3 | lowest in window 0–3 |
|---|---|---|---|---|
| −6 | (−6, −42), off the graph | −6 | 39 | −6 at x = 0 |
| −2 | (−2, −6) | −2 | 19 | −2 at x = 0 |
| −1 | (−1, −2) | −1 | 14 | −1 at x = 0 |
| 1 | (1, 0) | 1 | 4 | 0 at x = 1 |
| 2 | (2, −2) | 2 | −1 | −2 at x = 2 |
| 3 | (3, −6) | 3 | −6 | −6 at x = 3 |
| 4 | (4, −12) | 4 | −11 | −11 at x = 3 |

Generic pictures: case 1 uses a = −1, case 2 uses a = 2, case 3 uses a = 4, always WITHOUT the numbers.

**Map graph** (Solution 2, right panel): across a ∈ [−8, 5], up ∈ [−14, 3]; about 62 px per a unit, 40 px per height unit. Axis names "a" and "lowest height". Pieces: y = a (a ≤ 0), y = a − a² (0 to 3), y = 9 − 5a (a ≥ 3). They join at (0, 0) and (3, −6). Hill top (1/2, 1/4): very low, so ring it.

## Scenes
**intro** (≤ 8 s). Frame 0: curve a = 4 whole, no numbers, turning point dot pulsing, no window. [0] arrow to the dot, "turning point". [1] the window posts and band drop in; outside the band fades to faint; the green dot pops at the right edge (3, −11), unlabelled.

**question**: the FULL card (y = x² − 2ax + a, "smallest value on 0 ≤ x ≤ 3 is −6", "sum of all such a?", choice row) is up from [0]. [1] highlights "0 ≤ x ≤ 3", then "−6". [2] highlights "sum of all such a". [3] lights each choice as read. [4] name line, nothing new.

**asked**: [0] the curve slides through a = −1 → 2 → 4 → 2, 3 faint ghosts, no readout; note "pick a → get a curve". [1] window band and posts, ticks 0 and 3. [2] dashed level line at height −6, label "−6"; goal chip "find every a, then add".

**try1** (pause): `<Countdown seconds={5}>`, question and choices visible.

**sol1-turn** (chapter; rows right, graph a = 2 left with no numbers)
- [0] x² − 2ax + a ; label "complete the square".
- [1] (x − a)² = x² − 2ax + a².
- [2] x² − 2ax + a = (x − a)² − a² + a ; −a² and +a glow as spoken.
- [3] (x − a)² ≥ 0, and = 0 at x = a ; dashed vertical from the turning point to the axis, tag "x = a".
- [4] height tag at the turning point: a − a².
- [5] curve slides left / inside / right; three case chips: "a ≤ 0", "0 < a < 3", "a ≥ 3". The chips stay as a tracker through Solution 1.

**sol1-left** (chip 1 lit, curve a = −1, no numbers)
- [0] turning point left of the post, a ≤ 0. [1] arrow climbs along the curve from the turning point through the window; green dot at the left edge.
- [2] 0² − 2a · 0 + a = a (0² and 2a · 0 fade). [3] a = −6 ; "−6 ≤ 0 ✓" ; curve jumps to a = −6 (crossfade, don't scrub), green dot at (0, −6) on the level line; "keep −6" drops into a "Kept" tray.

**sol1-middle** (chip 2 lit, curve a = 2, no numbers)
- [0] 0 < a < 3. [1] green dot lands on the turning point, tag a − a². [2] a − a² = −6, then a² − a − 6 = 0 (show both).
- [3] (a − 3)(a + 2) = 0, then a = 3 , a = −2.
- [4] number line for a with OPEN circles at 0 and 3 and the inside shaded; −2 falls outside ✗, 3 sits on the edge (grey "case 3 checks the edge"). Tray unchanged.

**sol1-right** (chip 3 lit, curve a = 4, no numbers)
- [0] a ≥ 3. [1] arrow falls along the curve through the window; green dot at the right edge.
- [2] 3² − 2a · 3 + a = 9 − 6a + a = 9 − 5a. [3] 9 − 5a = −6 → 5a = 15 → a = 3 ; "3 ≥ 3 ✓"; curve to a = 3, turning point exactly on the post at (3, −6); "keep 3" into the tray.
- [4] −6 + 3 = −3 → answer chip **−3 · B**, light confetti, chime at the END of the line.

**sol2-map** (chapter; small curve graph left, map right; the two move together: slide a, and a green dot carries the lowest height across to the map)
- [0] both panels. [1] axis names glow. [2] draw y = a from the left edge of the map to (0, 0), label "a". The −6 crossing isn't marked yet.
- [3] tag a − a²; dots at (0, 0) and (1, 0); rows 0 − 0² = 0 , 1 − 1² = 0. [4] draw the hill from 0 to 3, ring its top at a = 1/2 (`\dfrac12`), mirror arrows left and right of the top, then a falling arrow.
- [5] dots (2, −2) and (3, −6); rows 2 − 2² = −2 , 3 − 3² = −6. [6] draw y = 9 − 5a from (3, −6), label it; step marks (4, −11): "+1 across, −5".

**sol2-hits**: map full width. [0] green up arrow to the top, amber down arrow after it. [1] dashed line at −6; two rings at the meeting points. [2] drop lines to the a-axis: −6 and 3 ; row −6 + 3 = −3. [3] two tip cards: "cases → find each a" / "map → none missed".

**traps** (chapter; choice row on top, B green; order A, E, C, D)
- [0] A: ✗ card "left edge only: a = −6" ; "missing a = 3". [1] E: ✗ card "right edge only: a = 3" ; "missing a = −6".
- [2] C: a² − a − 6 = 0 → a = −2 ?
- [3] curve a = −2 with the window: red dot at the turning point (−2, −6) outside, tag "−6 is out here"; green dot at (0, −2), tag "lowest here: −2".
- [4] D: ✗ card 3 + (−2) = 1 ; "−2 fails the window check".

**variant-q** (chapter): new card, y = x² − 2ax + a, 0 ≤ x ≤ 5 , smallest value −12 , "sum of all such a?". [0] the right post slides from 3 to 5. [1] the target line.

**try2** (pause): `<Countdown seconds={5}>`, the variant card visible.

**variant-a**: rows right, graph left (window 0 to 5), case chips a ≤ 0, 0 < a < 5, a ≥ 5, tray.
- [0] a = −12 , −12 ≤ 0 ✓ , keep. [1] a − a² = −12 → a² − a − 12 = 0 → (a − 4)(a + 3) = 0 → a = 4 , a = −3.
- [2] 0 < 4 < 5 ✓ keep; −3 ✗. Curve a = 4: turning point (4, −12) inside the window.
- [3] 25 − 10a + a = 25 − 9a = −12. [4] 9a = 37 , a = `\dfrac{37}{9}` ≈ 4.1 ; needs a ≥ 5 ✗.
- [5] −12 + 4 = −8 → chip **−8**, chime at the END.

**recap** (chapter): [0] curve and window, "?" on the turning point. [1] the three mini pictures (left, inside, right) with the lowest spot marked green in each, a check mark on "does it fit?". [2] `SignOff`. The chapter must last ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: the letter a (it must be heard as the letter "ay"), "a minus a squared", "nine minus six a". If one mishears, reword around it ("the number a") without changing the maths, and change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's −6?" at 96 px, "−6?" in red. Figure: a thick violet U (a = 4 shape) with two amber posts and the band covering only part of its left arm, the turning point outside the band, a green dot at the band's right edge. No numbers on the figure, no choices.
