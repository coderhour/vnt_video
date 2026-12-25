# Builder brief: 2026-12-25-three-equal-tangents

Question `amc_practice_amc10_mixed_template:c1-717` (AMC 10-style, level 4)
Prompt: A point \(P\) lies outside the three circles \(x^2+y^2=9\), \((x-8)^2+y^2=9\) and \(x^2+(y-9)^2=36\). The tangent segments from \(P\) to the three circles all have the same length. What is that length?
Choices: A 3 | **B 4 (correct)** | C 5 | D 6 | E 7. Variant (centers (0,0), (12,0), (0,10), radii 1, 5, 1): **7**, at P = (5, 5).
Core trick: tangent² = distance² − radius² (radical axes); set equal in pairs, the squares cancel, P = (4, 3), length 4.

60 lines. `verify.py` asserts every number and prints the variant's touch points. L0 = first line of a scene. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: **surprise**, as assigned (one circle is twice as wide, yet one point has equal tangents to all three: true, and the point is unique). Sign-off: "Happy solving!".

Title: "3 Circles, 3 Equal Tangents: How Long? | AMC 10 Geometry". **Thumb hook: "Where's P?"** It beat the runner-up because it is a second, shorter question that the figure raises by itself and it repeats no title word.
Other pairs: "One Point, 3 Circles: How Far Is the Touch? | AMC 10 Geometry" + "Same Reach?" (runner-up; "reach" is vague); "Equal Tangents to 3 Circles? | AMC 10 Geometry" + "One Magic Point"; "Radius 3, 3 and 6: One Tangent Length | AMC 10 Geometry" + "All the Same?"; "A Point That Touches 3 Circles Equally | AMC 10 Geometry" + "How Long?".

## Global rules
- Never show 4 as a length, P's coordinates, or the row y = 3 / x = 4 before their lines: x = 4 at `sol1-x` L3, y = 3 at `sol1-y` L4, P = (4, 3) at `sol1-answer` L0, length 4 and badge B at `sol1-answer` L2. The plain choices row on the question card is fine.
- Until `sol1-answer` L0 the figure has NO grid, ticks or axis numbers near P (a viewer could read P off). Center labels (0,0), (8,0), (0,9) are fine from `sol1-read` on.
- Until `sol2-line`, never draw the level tangent from P to (0, 3) or to (8, 3), and never mark (0, 3) where the two circles touch. It is Solution 2's reveal. Use the "low" touch points below.
- The three equal tangents carry the same single tick mark (given), never a number before the reveal.
- The tick/equal style is for tangents only. The center distances 5, 5, √52 are not all equal.
- Every radius drawn to a touch point gets a right-angle mark.
- Colours: circle 1 green `#0cc281`, circle 2 blue, circle 3 purple `#7b61ff` (pale fills), tangents orange, P dark `#333333`, traps red `#ef4343`. Use the same colour for each circle's equation and row.
- All maths ≥ 48 px, stage above y = 860. Captions stay near 100 characters: check that they stay on 2 lines.

## Figure (maths plane, y up, equal axes, to scale)
Circle 1: center A (0,0), r 3. Circle 2: center B (8,0), r 3. Circle 3: center C (0,9), r 6. P (4,3).
Low touch points: circle 1 (2.88, −0.84); circle 2 (5.12, −0.84); circle 3 (5.538, 6.692) (= (72/13, 87/13)). Each is 4 from P. Level touch points (Solution 2 only): (0,3) for circles 1 AND 3, (8,3) for circle 2.
Range x −6.5..11.5, y −3.5..15.5: about 43 px/unit gives 774 × 817 px, on the left half; equations on the right.
A, B, C are for this brief only: call them "circle 1, 2, 3" on screen, because the answer choices use the letters.
- ZOOM view: x −3.5..11.5, y −3.5..9.5, about 62 px/unit, circle 3 clipped at the top left. For sol1-tangent, sol2 and the trap cards.

## Scenes
**intro**: whole figure from frame 0, circles only. L0 circle 3 pulses with a width bar across it, then the bar's half fits across circle 1 and circle 2 (no numbers). L1 P pops, three low tangents draw out from P with one tick each.
**question**: full question card on the right with all three equations and the choices row from L0 (by about 8 s); figure stays on the left. L0 P pulses. L1 equation 1 then 2 light with their circles. L2 equation 3 with circle 3. L3 the tangents redraw, "same length" marked, "?" beside one. L4 name line, no wordmark.
**asked**: L0 one tangent (to circle 2) draws from P to its touch point; a dot pops there. L1 P gets "(?, ?)", goal chip "tangent length = ?".
**try1**: pause card with the question visible, `<Countdown seconds={5}>`.

**sol1-read** (chapter "Solution 1: Set the tangents equal"): a table on the right, one row per circle: equation → center → radius.
 L1 `x^2+y^2=9` → (0, 0), `3^2=9`, 3; center dot and radius on the figure. L2 `(x-8)^2+y^2=9` → (8, 0), 3; a ghost of circle 1 slides 8 right (arrow tagged 8). L3 `x^2+(y-9)^2=36` → (0, 9), `6^2=36`, 6; arrow 9 up from (0,0) to (0,9), drawn beside the figure if it gets crowded.
**sol1-tangent**, ZOOM view on circle 1:
 L0 low touch point (2.88, −0.84), radius to it, right-angle mark. L1 dashed segment from (0,0) to P closes the right triangle: sides tagged "radius", "tangent", "distance" (distance = longest). L2 `tangent² + radius² = distance²`, then `tangent² = distance² − radius²`. L3 P tagged (x, y); legs x (across) and y (up) of the grey helper triangle (0,0), (x,0), P; `distance² = x² + y²`. L4 `tangent₁² = x² + y² − 9`.
**sol1-x**: rows. L0 `tangent₂² = (x−8)² + y² − 9` with a small helper on the figure (P is x − 8 across from the second center, and squaring removes the sign), then `x² + y² − 9 = (x−8)² + y² − 9`. L1 strike y² and −9 on BOTH sides. L2 `x² = (x−8)²`; number line 0 to 8 with two equal gaps from "x" (no 4 yet). L3 dot lands on 4, `x = 4`; small check `4² = 16 = (4−8)²`.
**sol1-y**: rows. L0 `x² + y² − 9 = x² + (y−9)² − 36`, strike x² on both sides. L1 `y² − 9 = (y−9)² − 36`. L2 `(y−9)² = y² − 18y + 81` (a small note: 9y + 9y = 18y). L3 `y² − 9 = y² − 18y + 81 − 36`, strike y², `81 − 36 = 45`. L4 `−9 = 45 − 18y`, `18y = 45 + 9 = 54`, `y = 3`.
**sol1-answer**: L0 P tagged (4, 3) on the figure, `4² + 3² = 16 + 9 = 25`. L1 `tangent² = 25 − 9 = 16`. L2 `tangent = √16 = 4`, badge "B  4", chime at the END of the line; the three ticks turn into three 4s. L3 legs from P to (0,9): 4 across, 6 up. L4 `4² + 6² − 6² = 16 + 36 − 36 = 16`, Check.

**sol2-line** (chapter "Solution 2: One line, three circles"), whole figure, P and low tangents faded out:
 L0 segment (0,0) to (0,9) tagged 9. L1 it splits at (0, 3) into 3 (green) and 6 (purple); `3 + 6 = 9`; dot at (0, 3). L2 level line y = 3 draws across, right-angle marks on both radii at (0, 3). L3 radius of circle 2 straight up to (8, 3), right-angle mark; the line glows as it touches all three.
**sol2-answer**, ZOOM view:
 L0 P appears on the line slightly off the middle (x = 5) with an unequal pair of pieces; left piece to (0, 3) coloured half green, half purple. L1 right piece to (8, 3) in blue. L2 bracket 8; P slides to x = 4, equal ticks, `8 ÷ 2 = 4`, tags 4 and 4. No length readout while P slides. L3 card "One line touches them all? → Solution 2" / "Otherwise → Solution 1". L4 note `x = 4 and y = 3 were forced → only one P`.
**traps** (chapter "Common traps"), ZOOM view beside one card per choice:
 L0 C: dashed (0,0)–P tagged 5, `√(4² + 3²) = 5`, red "forgot − 9", then `√(25 − 9) = 4`. L1 A: height 3 from (4,0) up to P, and radius 3. L2 D: radius 6 of circle 3 (whole figure if it is clipped). L3 E: `4 + 3 = 7`. L4 whole figure: dashed center distances 5, 5 and `√52` (`> 5`), while the three tangents still read 4.
**variant** (chapter "Your turn"): card "Centers (0, 0), (12, 0), (0, 10). Radii 1, 5, 1. P has equal tangents to all three circles. How long?"
 Figure to scale: circles (0,0) r 1, (12,0) r 5, (0,10) r 1, range x −1.5..17.5, y −5.5..11.5, about 42 px/unit. L0–L2 one circle per line with its center and radius labelled. L3 P pops with three ticked tangents, "?"; no coordinates, no grid. Touch points to use: (0.8, −0.6), (7.27, −1.622), (0.8, 10.6). Do not use (12, 5): that tangent is level by coincidence.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `y² − 1 = (y − 10)² − 1`, halfway mark between 0 and 10, `y = 5`. L1 "12 ÷ 2 = 6" in red, struck out: different sizes. L2 `x² − 1 = (x − 12)² − 25`. L3 rows `x² − 1 = x² − 24x + 144 − 25` (strike x²), `−1 = 119 − 24x`, `24x = 120`, `x = 5`. L4 P (5, 5), `5² + 5² − 1 = 49`, `√49 = 7`, chime at line end; small check for circle 2: `7² + 5² − 25 = 49`.
**recap** (chapter "Recap"): first figure again. L0 `tangent² = distance² − radius²` with the right triangle on circle 1. L1 `tangent₁² = tangent₂²` with x² and y² struck; P lands at (4, 3). L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Where's" / "P?" at 96 px, "P?" in red `#ef4343`. Figure on the right, big (about 36 px/unit, range as the main figure, circle 3 may run off the top): three coloured circles and three orange ticked low tangents meeting at a red dot with a "?". No equations, coordinates, level line, length, or choices.
