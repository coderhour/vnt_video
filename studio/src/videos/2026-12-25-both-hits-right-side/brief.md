# Builder brief: 2026-12-25-both-hits-right-side

Question `amc_practice_amc10_mixed_template:c1-712` (AMC 10, level 4).
Prompt: For how many integers \(k\) does the line \(y=2x+k\) meet the circle \(x^2+y^2=20\) at two points that both have positive \(x\)-coordinates?
Choices: A 4, **B 5** (correct: k = −9, −8, −7, −6, −5), C 6, D 9, E 10.
Core trick: slide a slope-2 line; both hits are right of the y-axis only between "through the bottom point (0, −√20)" and "tangent at k = −10". Second way: 5x² + 4kx + k² − 20 = 0 with sum > 0, product > 0, discriminant > 0.
Variant: y = 3x + k, x² + y² = 40, both x NEGATIVE → k = 7 … 19 → **13**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned; true: at k = −9 the line is at (0, −9) on the y-axis, the circle's lowest point is about −4.47, and the line still hits twice).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Line Meets Circle Twice: Which k Work? | AMC 10 Geometry". **Thumb hook: "Think it's 9?"**
Pairs considered: (1) the chosen one; (2) "Both Hits on the Right Side | AMC 10 Geometry" + "Think it's 9?"; (3) "Slide a Line Across a Circle | AMC 10 Geometry" + "When Does It Miss?"; (4) "Too High, Too Low, Just Right | AMC 10 Line and Circle" + "Count the k's"; (5) "This Line Must Hit Twice | AMC 10 Geometry" + "Right Side Only!".
(1) beat (2) because "line", "circle" and "k" are the searched words, and the thumb still names the bank's own trap.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: circle dark `#333`; line purple `#7b61ff`; hits with x > 0 green `#0cc281` dots, hits with x < 0 orange/red dots; the right half-plane gets a very light green tint once `asked[1]` has said it. The crossing with the y-axis is a small gold diamond (it is NOT a hit).
- **Never show the count 5, the list −5 … −9, or highlight B before `sol1-count[1]` (list) and `sol1-count[2]` (count, B).** The plain choice row is fine.
- Never show "k = −10", the point (4, −2) or the tangent line labelled before `sol1-touch[5]`. Never show "−5 or lower" before `sol1-slide[6]`.
- While the line slides before `sol1-count`, show NO k readout. In `intro` no value of k either.
- **Variant: never show 7, 19, 20 or 13 before the line that says it** (`variant-a[1]`, `[5]`, `[4]`, `[5]`).
- On k number lines draw −√20, −10 (and √40, 20 in the variant) as OPEN circles.
- Dots sit exactly on the circle: compute them from the formula, x = (−2k ± √(100 − k²)) / 5, y = 2x + k. They must merge at the tangent, never jump.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figure (y UP, EQUAL scales, or the right angle will look wrong)
- Window LOW (intro, question, touch, count, most traps): 44 px per unit, origin at screen (440, 382); y from −10.5 to 5.5. Circle radius √20 ≈ 4.47 → 197 px.
- Window MID (`sol1-slide`, traps line 2): 52 px per unit, origin (480, 500); y from −7 to 7.
- Window VARIANT: 25 px per unit, origin (480, 690); y from −6.6 to 21. Circle radius √40 ≈ 6.32 → 158 px.
- Axes thin with labels x and y; no tick numbers except those named below. Clip the line to the window.

| line | hits (x) | points |
|---|---|---|
| k = −9 | 2.73, 4.47 | (2.73, −3.54), (4.47, −0.06) |
| k = −7 | 1.37, 4.23 | (1.37, −4.26), (4.23, 1.46) |
| k = −6 | 4/5, 4 | (0.8, −4.4), (4, 2) |
| k = −5 | 2 ± √3 ≈ 0.27, 3.73 | (0.27, −4.46), (3.73, 2.46) |
| k = −4 | −0.23, 3.43 | (−0.23, −4.47), (3.43, 2.87) |
| k = −10 | 4 (touch) | (4, −2) |
| k = 2 | −2.76, 1.16 | (−2.76, −3.52), (1.16, 4.32) |
| k = 6 | −4, −4/5 | (−4, −2), (−0.8, 4.4) |
| variant k = 10 | −4.73, −1.27 | (−4.73, −4.20), (−1.27, 6.20) |

Variant dots: x = (−3k ± √(400 − k²)) / 10, y = 3x + k.

## Scenes
**intro** (≤ 8 s). Frame 0: LOW window, circle, line at k = −9, gold diamond at its y-axis crossing. Line 0: a vertical gap arrow from the circle's lowest point down to the diamond, tag "far below". Line 1: eye travels up the line, the two hits pop as green dots; "TWICE" pill. No numbers.

**question**: the FULL question card (prompt text + choice row) is up from line 0, figure beside it. Line 0 underlines y = 2x + k, then x² + y² = 20. Line 1 underlines "two points", then "positive x-coordinates". Line 2 lights each choice as read. Line 3 (name line) nothing new.

**asked**
- line 0: gold diamond labelled k; line slides gently up and down with a two-way arrow (no numbers).
- line 1: the right half-plane tints green, tag "x > 0".
- line 2: pill "count k".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-slide** (chapter; MID window left, notes right)
- line 0: radius arrow from (0, 0) to the edge; x² + y² = 20 → radius = √20.
- line 1: row 4² = 16 < 20 < 25 = 5² ; then 4 < √20 < 5. On the y-axis label the top √20 and bottom −√20.
- line 2: line at k = 2, gold diamond inside the circle; the segment of the y-axis inside the circle glows. Card 1 "crosses inside".
- line 3: two arrows run from the diamond along the line, one each way; an orange dot (left) and a green dot (right) pop. Card 1 gets "1 left, 1 right ✗".
- line 4: slide up to k = 6. The part of the line right of the axis glows climbing away above a dashed level at the circle's top; two orange dots on the left. Card 2 "crosses above → hits on the left ✗".
- line 5: slide down to k = −6 (values not shown). The part left of the axis glows dropping away under a dashed level at the circle's bottom; two green dots on the right. Card 3 "crosses below → hits on the right ✓".
- line 6: card 3 glows; row k < −√20 ; then integers: k ≤ −5. Small note: "at exactly −√20 one hit has x = 0, not positive".

**sol1-touch** (LOW window)
- line 0: line slides down from k = −6; the two green dots move together, merge, then the line misses. Then it slides back to touching. Tag "just touching". No k value.
- line 1: radius drawn to the touching point with a right-angle mark.
- line 2: a small step triangle on the line: 1 right, 2 up; it turns 90° clockwise into 2 right, 1 down.
- line 3: the same step, t times, from the origin along the radius: legs labelled 2t (right) and t (down); point (2t, −t).
- line 4: rows (2t)² + (−t)² = 20 ; 4t² + t² = 5t² = 20 ; t² = 4 ; t = 2 (note "t > 0, it's a length").
- line 5: point label (4, −2); rows −2 = 2 · 4 + k ; −2 = 8 + k ; k = −10.

**sol1-count**
- line 0: k number line from −11 to −3 on the right, open circles at −10 and −√20 (≈ −4.47), the stretch between glows. Figure: tangent line with one dot, tag "one point". Row −10 < k < −√20.
- line 1: −5, −6, −7, −8, −9 pop in the order read, the line in the figure stepping to each.
- line 2: answer chip **5 · B**, light confetti, chime at the END of the line.
- line 3: k = −6: points (4, 2) and (4/5, −22/5) as green dots; rows x = 4, x = 4/5 (`\dfrac`); small check 4² + 2² = 20.

**sol2-quad** (chapter; rows centre-left, small figure right)
- line 0: x² + y² = 20 → x² + (2x + k)² = 20 ; the block "2x + k" travels into y's place.
- line 1: (2x + k)² = 4x² + 4kx + k².
- line 2: x² + 4x² + 4kx + k² = 20, then 5x² + 4kx + (k² − 20) = 0 (keep it at the top for the next scene).
- line 3: the two hits drop dashed lines to the x-axis, labelled r and s. No values.

**sol2-rules**
- line 0: 5(x − r)(x − s).
- line 1: = 5x² − 5(r + s)x + 5rs ; matching terms glow in pairs with the quadratic: −5(r + s) = 4k → r + s = −4k/5 ; 5rs = k² − 20 → rs = (k² − 20)/5 (`\dfrac`).
- line 2: two chips: "rs > 0: same sign", "r + s > 0: so both are positive".
- line 3: −4k/5 > 0 → k < 0 ; (k² − 20)/5 > 0 → k² > 20.
- line 4: quadratic formula with b² − 4ac glowing under the root ; b² − 4ac > 0.
- line 5: b² − 4ac = (4k)² − 4 · 5 · (k² − 20) ; = 16k² − 20k² + 400 ; = 400 − 4k² > 0 (show all three rows) ; 4k² < 400 → k² < 100.
- line 6: k < 0 and 20 < k² < 100. Table k: −4 −5 −6 −7 −8 −9 −10 ; k²: 16 25 36 49 64 81 100 ; the middle five light green, 16 and 100 struck. Chip "5 ✓".
- line 7: two tip cards: "picture: slide it" / "algebra: hard-to-draw picture".

**traps** (chapter): choice row on top from the first frame, B green. Figure follows the card. Order D, E, C, A.
- line 0, D: ✗ −1, −2, …, −9 → 9.
- line 1: figure k = −4: diamond just inside the circle, left hit x ≈ −0.23 in orange. It is tiny: add a zoom inset at the bottom of the circle showing the dot left of the axis. −4, −3, −2, −1 struck.
- line 2, E: ✗ −9 … −5 and 5 … 9 → 5 + 5 = 10 ; MID window, line at k = 6, both dots orange on the left.
- line 3, C: ✗ −10, −9, …, −5 → 6 ; figure k = −10 touching at (4, −2), one dot.
- line 4, A: ✗ −9, −8, −7, −6 → 4.
- line 5: figure k = −5 with the same zoom inset: left dot just RIGHT of the axis. Rows 5x² − 20x + 5 = 0 → x² − 4x + 1 = 0 → x = 2 ± √3 ; "√3 < 2, so 2 − √3 ≈ 0.27 > 0".

**variant-q** (chapter): new card with the full variant text. Line 0: y = 3x + k and x² + y² = 40 underline. Line 1: "NEGATIVE" in orange, left half-plane tints. Figure: circle and axes only, no line position that hints at the answer.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a** (VARIANT window)
- line 0: line at k = 10, diamond above the circle, two dots on the left (green now: x < 0 is wanted here; say so with the tint). No k value.
- line 1: 6² = 36 < 40 < 49 = 7² ; k > √40 → k ≥ 7.
- line 2: step triangle 1 right, 3 up turns 90° anticlockwise into 3 left, 1 up.
- line 3: (−3t)² + t² = 10t² = 40 ; t² = 4 ; t = 2 ; point (−6, 2), right-angle mark.
- line 4: 2 = 3 · (−6) + k = −18 + k → k = 20, tag "only touches ✗".
- line 5: number line, open circles at √40 and 20, 7 … 19 glow; 19 − 6 = 13 (note "1 to 19, minus 1 to 6") → **13** chip, chime at END of line.

**recap** (chapter): line 0: the main figure, line sliding from inside to below to tangent, the two change moments flash. Line 1: the bottom point (0, −√20) flashes, then the touching point (4, −2); between them the k number line with −9 … −5 lit. Line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "two t", "k x", "r and s". If one mishears, reword around it ("two times t") without changing the maths. If a line changes, change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 9?" at 96 px, "9?" in red. Figure: thick circle with both axes, right half tinted green, the k = −7 line crossing at two big green dots, one faint grey k = 2 ghost line. No k values, no choices, no 5.
