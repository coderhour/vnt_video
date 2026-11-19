# Build brief: 2026-11-18-pentagon-equilateral

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-006` (difficulty 5). Answer **66°, choice D**.
`narration.json` (46 lines, ~750 words, ~6:00–6:30) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, and list every reworded line). `caption_digits` is on, and every line with spaced letters ("A B F") has a caption override in
`narration.json` `captions` (letters joined, "108°"); if you reword such a line, move/update its `captions` key with it.
Hook pattern: **trap-first** (48° is a real angle in the figure, FBC, but at the wrong corner). Paid off in sol1-split L4 and traps L1.
Lines that may need TTS rewording: "A B C D E", "angle B C F" (letter strings), "isosceles", "F C D", "halve it".
Line numbers are 1-based within each scene. Stage stays above y ≈ 860 (captions own the bottom).

Choices (letters fixed, chips ≥ 56 px): A `48`, B `54`, C `60`, D `66`, E `72` (show as 48° … 72° or plain numbers, but the same everywhere).

## The figure (base = the bank's SVG, y down)
Bank coordinates (viewBox 0 0 220 215, side AB = 100 units): A (60,190), B (160,190), C (190.9,94.89), D (110,36.12),
E (29.1,94.89), F (110,103.4). Pentagon A→B→C→D→E; triangle A-F-B; segment F-C. Labels A, B below; C right; D top; E left; F just
left of F. Scale ×3.2 (side 320 px) is a good size; the pentagon is then ~492 px tall. Keep these exact points (verify.py checks a true
regular pentagon and a true equilateral apex; F is inside). Don't "tidy" them.
- Solution 2 adds a circle centered at B, radius 100 units: it passes through A, F and C and dips 100 units below AB (down to y = 290)
  and right to x = 260, so leave room below/right of the pentagon in that scene (shrink the figure if needed).
- Diagonals for sol1-corner L2: A–C and A–D (from corner A).

## Colours (one meaning each, whole video)
- equilateral triangle ABF = primary green `#0cc281` tint/outline; the 60° marks = green;
- triangle FBC (the isosceles one) = secondary violet `#7b61ff`; the two equal sides BF, BC get matching double tick marks;
- the asked angle BCF = an arc at C with "?" until revealed; answer/correct = success `#21c45d`; traps = error `#ef4343`.
- Angle arcs: small arcs at the vertex with the number in a label just outside the arc (≥ 48 px), never on top of a side.

## Scenes (what must be drawn / highlighted; every number the screen shows per line; shown == said)

**intro** (chapter "The question"; 1 line, 13 words, ≤ 8 s). Figure big and centered from frame 0 (pentagon, triangle ABF, CF).
On "forty-eight degrees" the angle FBC (at B, between BF and BC) gets a small arc + `48°` label that pulses; on "the trap" the label
flicks red. Numbers: 48. No 66, no arc at C yet.

**question** (no chapter). Full question card up at the START of L1, figure at left (x ≈ 120–760), text right (≥ 48 px):
"ABCDE is a regular pentagon. Triangle ABF is equilateral, and F is inside the pentagon. What is the measure of ∠BCF in degrees?"
The intro's 48° label fades out (don't keep a trap value on the question card).
- L1 Mark sweep "regular pentagon". L2 Mark sweep "equilateral" + "F is inside". L3 sweep "∠BCF"; choice row A–E appears, chips
  lighting in order as they're read. Choice row stays through try1. L4 name line: nothing new. Numbers: the five choices (L3).

**asked** (no chapter). Question shrinks to the top; figure center-left.
- L1 the five pentagon sides get equal tick marks one by one, then five equal corner arcs. Number: 5 (tags "5 equal sides", "5 equal corners").
- L2 AB, BF, FA flash green with triple-tick marks; then the angle at C between CB and CF gets an arc with a big `?`. No numbers.

**try1** pause card `<Countdown seconds={5}>` (hold 5); question card + figure + choice row visible.

**sol1-corner** (chapter "Solution 1: chase the angles"). Pentagon alone (triangle ABF dimmed), rows on a right panel (x ≈ 1000–1860).
- L1 corner arc at B with "?". No numbers.
- L2 draw diagonals A–C and A–D; the three triangles ABC, ACD, ADE fill with three light tints, numbered 1, 2, 3. Numbers: 2 (diagonals), 3.
- L3 row `3 \times 180^\circ = 540^\circ` (each triangle briefly shows "180°"). Numbers: 180, 3, 180, 540.
- L4 row `540^\circ \div 5 = 108^\circ`; all 5 corners get "108°" (or just B, with the others ticked equal). Numbers: 5, 540, 5, 108.

**sol1-split** (no chapter). Triangle ABF back; zoom on corner B (or enlarge the figure's lower right).
- L1 corner B's 108° arc splits into two arcs at line BF. Numbers: 108. ("in two" = two parts, no digit needed.)
- L2 arc ABF green `60°`. Number: 60.
- L3 arc FBC violet; row `108^\circ - 60^\circ = 48^\circ`, label `48°` on the arc. Numbers: 108, 60, 48.
- L4 the `48°` arc at B pulses; an arrow swings from B to C, where the `?` arc glows. No new numbers.

**sol1-iso** (no chapter).
- L1 BF highlighted, tick mark matching AB; row `BF = AB`. No numbers.
- L2 BC gets the same tick; rows `AB = BC` then `BF = BC` (boxed). No numbers.
- L3 triangle FBC fills violet; its two base angles (at C and at F) get matching arcs ("equal"). No numbers.
- L4 row `180^\circ - 48^\circ = 132^\circ`, the two base arcs labelled "share 132°". Numbers: 180, 48, 132.
- L5 row `132^\circ \div 2 = 66^\circ`; the `?` at C becomes `66°`; answer badge `66°` + choice D chip turn success green; chime at
  the END of the line (the strong motion beat). Numbers: 132, 66 (2 shown as ÷ 2), 66, D.

**sol2-circle** (chapter "Solution 2: the hidden circle").
- L1 segments BA, BF, BC flash, each labelled "1 side" (or matching ticks). No numbers.
- L2 a circle centered at B draws itself through A, F, C (radius = side; see the figure note about room). Center dot at B. No numbers.
- L3 rule card (small, top right): "corner on the circle = ½ × center angle" with a tiny generic diagram. No numbers (½ is "half").
- L4 the short arc from A to F (60° of the circle) glows; C is shown on the other part of the circle (tick "C ✓ not on the short arc").
- L5 center angle ABF `60°` (green); then lines CA, CF from C with arc ACF `30°`; row `60^\circ \div 2 = 30^\circ`. Numbers: 60, 30.

**sol2-add** (no chapter). Circle can fade to faint.
- L1 triangle ABC outlined (draw diagonal AC if not shown), BA and BC ticked equal, top angle at B `108°`. Number: 108.
- L2 rows `180^\circ - 108^\circ = 72^\circ`, `72^\circ \div 2 = 36^\circ`; arc BCA at C `36°`. Numbers: 180, 108, 72, 36.
  (72 here is a working value, not choice E: don't highlight it as a choice.)
- L3 at C the two arcs stack: BCA `36°` + ACF `30°`; row `36^\circ + 30^\circ = 66^\circ` with a check mark "same as Solution 1". Numbers: 36, 30, 66.
- L4 tip card: "Equal distances from one point → look for a circle". No numbers.

**traps** (chapter "Common traps"). One red trap card per choice (chip left, mini figure + working right).
- L1 card A `48`: mini figure with the arc at B labelled 48° (red), and the empty arc at C. Number: 48.
- L2 card B `54`: CF drawn as if it halved the corner at C (dashed red bisector), row `108^\circ \div 2 = 54^\circ`. Numbers: 54, 108, 2.
- L3 the real CF (solid) next to the dashed bisector; the two real arcs at C labelled BCF `66°` and FCD `42°` (unequal, so CF does
  not halve the corner); row `108^\circ - 66^\circ = 42^\circ`. Numbers: 108, 66, 42. (At C, ray CF is 66° from CB, past the 54°
  bisector, i.e. nearer CD: draw it from the true coordinates and add no "tilt" arrows.)
- L4 card C `60`: triangle FBC with all three arcs labelled 60 (red, crossed), then the real top angle at B `48°`. Numbers: 60, 48.
- L5 card E `72`: triangle FBC with angle BFC wrongly labelled 60 (red); row `180 - 48 - 60 = 72`. Numbers: 72, 60, 180, 48, 60.
- L6 at F: the green 60° arc is AFB (inside triangle ABF); the neighbouring arc BFC highlighted separately (no number). Number: 60.
- L7 habit card: "Check WHICH corner the question names" with "∠BCF → corner C" underlined. No numbers.

**variant** (chapter "Your turn: a square"). Card: "ABCD is a square. Triangle ABE is equilateral, with E inside the square.
What is ∠BCE in degrees?" (≥ 56 px) + figure, bank units: A (60,190), B (160,190), C (160,90), D (60,90), E (110,103.4); triangle
A-E-B green, segment E-C, arc at C with `?`. No numbers, no answer choices (open answer).

**try2** pause card `<Countdown seconds={5}>` (hold 5), variant card visible.

**variant-answer** (chapter "Square: the answer").
- L1 corner B arc `90°` split by BE: ABE `60°` (green), EBC row `90^\circ - 60^\circ = 30^\circ`. Numbers: 90, 90, 60, 30.
- L2 BE, AB, BC ticked equal; triangle EBC violet. No numbers.
- L3 rows `180^\circ - 30^\circ = 150^\circ`, `150^\circ \div 2 = 75^\circ`; `?` at C → `75°` success green, chime at the END of the line.
  Numbers: 180, 30, 150, 75.

**recap** (chapter "Recap").
- L1 rule card: "Triangle inside: polygon corner − 60°" with the pentagon mini figure (108 − 60). Number: 60.
- L2 "Isosceles: base angles = (180° − top) ÷ 2". Number: 180.
- L3 mini figure: triangle ABF flipped below AB (outside the pentagon), with "+ 60" and a `?` at C; `<SignOff start={at(scene, 2, 0.1)}
  text="Happy angle hunting!" />`. Number: 60. NEVER show the outside answer (6°, verified in verify.py only).

## Never on screen early
- No 66 anywhere before sol1-iso L5 (no arc readouts, no measuring animations at C).
- 48 only in intro (pulsing trap) and from sol1-split L3 on; fade it out for the question card.
- The variant answer 75 appears only on variant-answer L3. The flipped-outside answer never appears.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px, red): **"Think It's 48°?"**. Figure big on the right: pentagon, green equilateral triangle ABF,
violet segment CF, a red `48°` arc at B (the trap) and a big `?` arc at C. Letters A–F visible. No answer, no choices, no captions.

## meta.json text
- **title** (58 chars): `Think It's 48°? Wrong Corner! | AMC 8 Pentagon Angle Chase`
- **description**:
  ```
  A regular pentagon, an equilateral triangle inside it, and one angle to find. Can you get angle BCF?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on polygon angles: a regular pentagon with an equilateral triangle, solved with an angle chase and a hidden circle. (Level 5 of 5)
  We find the pentagon's corner, chase the angles, then solve it again with a circle. Every wrong choice gets its story, and there's a square version for you to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `ABCDE is a regular pentagon. Triangle ABF is equilateral, and F is inside the pentagon. What is angle BCF in degrees: 48, 54, 60, 66 or 72? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-006`, `created`: `2026-11-18`, `posts`: [].
