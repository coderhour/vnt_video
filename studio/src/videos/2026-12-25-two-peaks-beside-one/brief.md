# Builder brief: 2026-12-25-two-peaks-beside-one

Question `amc_practice_amc10_algebra_template:c6-106` (AMC 10, level 4).
Prompt: What is the largest value of \(\dfrac{x(x^2+1)}{x^4+11x^2+1}\) over all real numbers \(x\)?
Choices A 1/9, B 1/8, C 1/7, D 2/13, E 1/6. **Answer 1/6 (E)**, reached at x + 1/x = 3.
Core trick: divide by x², t = x + 1/x, value t/(t² + 9) ≤ 1/6 because (t − 3)² ≥ 0.
Variant: x(x² + 1)/(x⁴ + 18x² + 1) → t/(t² + 16) → **1/8**, reached at t = 4.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned): x = 2 and x = 1/2 both give 10/61. Paid off in `sol1-divide[3]`.
Nearest relatives: `2026-12-25-quartic-hidden-square` (t = x − 1/x, solves an equation) and `2026-12-15-mirror-quartic-roots` (t = x + 1/x, adds roots). This one finds a maximum.
Sign-off: `<SignOff start={at(<recap scene>, 2, 0.1)} text="Happy solving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py. If TTS forces a reword, update that line's key in `captions` too.

Title: "How Big Can This Fraction Get? | AMC 10 Maximum Value". **Thumb hook: "Think it's 2/13?"**
Pairs considered: (1) the chosen one; (2) "2 and 1/2 Give the Same Value. Why? | AMC 10 Algebra" + "Where's the peak?"; (3) "x = 1 Looks Like the Peak. Is It? | AMC 10 Algebra" + "Think it's 2/13?"; (4) "Two Peaks and a Dip at x = 1 | AMC 10 Algebra" + "How high?"; (5) "Fourth Power, One Small Swap | AMC 10 Algebra" + "Biggest value?".
(1) beat (3) because (3) gives away that x = 1 fails, and (1) carries the words people search ("maximum value", "fraction").

59 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x purple `#7b61ff`; 1/x orange; t green `#0cc281`; error red only for traps.
- **Never highlight choice E, or show 1/6 outside the choice chips, before `sol1-limit[3]`.** There it is a limit ("≤ 1/6"); the answer chip waits for `sol1-reach[3]`.
- **Never show t, x + 1/x or "÷ x²" before `sol1-divide`; never show t = 3 before `sol1-reach[0]`.**
- **Never show the graph before `traps[1]`** (except in the Thumb, with no peak height). Never show the decimal or root form of the winning x: only "a real x works".
- **Variant: never show 16 before `variant-a[1]`, 8t or 1/8 before `[2]`/`[3]`, t = 4 before `[4]`.**
- Write x + 1/x with a stacked `\\dfrac{1}{x}`, never a slash, so it can't be read as (x + 1)/x. Same for every fraction.
- Maths ≥ 48 px, digits of stacked fractions too; stage above y ≈ 860; rows end before x ≈ 1880. KaTeX in JS strings needs doubled backslashes.
- The question fraction stays in a card at the top left of every solution scene. "Top" and "bottom" light up when the voice says them.

## Scenes
**intro** (≤ 8 s). Frame 0: the fraction, big, in the centre. Line 0: tokens "x = 2" (left) and "x = 1/2" (right) slide in; both arrows end at the same value 10/61, with working under each: 2 · 5 / (16 + 44 + 1) = 10/61, and (5/8) / (61/16) = 10/61. An "=" joins them. Line 1: a "largest value = ?" card.

**question**: the whole question card is up from the scene's first frame: "What is the largest value of [fraction] over all real numbers x?" Line 0 sweeps the top; 1 the bottom; 2 the words; 3 lights chips A–E in turn, one neutral style. Line 4 (name line): nothing new.

**asked**: 0: number line with x tokens −2, 0, 2 dropping into a "fraction machine". 1: the output slot glows, "biggest value = ?"; the input slot greys.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-positive** (chapter):
- 0: "x⁴ ≥ 0", "11x² ≥ 0", so "x⁴ + 11x² + 1 ≥ 1".
- 1: sign table, two rows: "x < 0 → x(x² + 1) < 0 → value < 0"; "x = 0 → value 0". (x² + 1 is tagged "always +".)
- 2: third row "x > 0 → value > 0", green; the other two rows fade.

**sol1-divide**:
- 0: powers x⁴, x², 1 in a row, the middle one glows; then "÷ x²" lands on the top and on the bottom; "x > 0, so x ≠ 0".
- 1: "x(x² + 1) = x³ + x", then "(x³ + x) ÷ x² = x + 1/x".
- 2: "x⁴ ÷ x² = x²", "11x² ÷ x² = 11", "1 ÷ x² = 1/x²", joined as x² + 11 + 1/x². Then the new fraction (x + 1/x) / (x² + 11 + 1/x²).
- 3 (small aha): x and 1/x change places in the top, x² and 1/x² in the bottom, 11 stays. The intro's "x = 2 / x = 1/2 → 10/61" pair returns small. Move the terms along separate arcs so they never overlap.

**sol1-t**:
- 0: the top x + 1/x is boxed: "t = x + 1/x".
- 1: "t² = x² + 2 · x · 1/x + 1/x²", side note "x · 1/x = 1", then "t² = x² + 2 + 1/x²".
- 2: "x² + 1/x² = t² − 2".
- 3: bottom: "x² + 1/x² + 11 = t² − 2 + 11 = t² + 9".
- 4: the big fraction morphs to t / (t² + 9). Strong but quiet beat.

**sol1-limit**:
- 0: "9 = 3²"; "(t − 3)²".
- 1: "(t − 3)² = t² − 6t + 9 ≥ 0", with "−6t = 2 · t · (−3)" small.
- 2: "+6t on both sides": "t² + 9 ≥ 6t".
- 3: a bar for the top, t, and a bottom bar at least as long as six copies of it; "t / (t² + 9) ≤ t / (6t) = 1/6".

**sol1-reach**:
- 0: "(t − 3)² = 0 → t = 3".
- 1: "x + 1/x = 3", "× x": "x² + 1 = 3x", then "x² − 3x + 1 = 0" (all three rows).
- 2: "x = (3 ± √(9 − 4)) / 2" with 9 − 4 = 5 highlighted, "5 > 0 → a real x works".
- 3: "3 / (3² + 9) = 3/18 = 1/6", then chip **1/6 · E**, light confetti, chime at the END of the line.

**sol2-test** (chapter):
- 0: chips A–E ordered by size, E glows with "biggest: test it"; "fraction ≤ 1/6 ?".
- 1: "bottom ≥ 1 > 0" ; "fraction ≤ 1/6 is the same as bottom ≥ 6 × top".
- 2: "6 · (x³ + x) = 6x³ + 6x".
- 3: "bottom − 6 × top = x⁴ + 11x² + 1 − 6x³ − 6x", then the terms travel into "x⁴ − 6x³ + 11x² − 6x + 1".

**sol2-square**:
- 0: coefficient tiles 1, −6, 11, −6, 1 land on the words; mirror line through 11; "(?)²".
- 1: 3 × 3 multiplication box (reuse the one described in the quartic-hidden-square brief): headers x², −3x, 1. Cells x⁴ ; −3x³, −3x³ ; 1. "−3x³ + (−3x³) = −6x³".
- 2: cells 1x², 9x², 1x² light: "1 + 9 + 1 = 11". The last two cells −3x, −3x light silently: "−6x", tick. Then "(x² − 3x + 1)²".
- 3: "bottom − 6 × top = (x² − 3x + 1)² ≥ 0", so "bottom ≥ 6 × top".
- 4: "x² − 3x + 1 = 0", tag "same as Solution 1: 5 > 0".
- 5: chip 1/6 · E again, a check mark, no confetti.
- 6: two tip cards: "answer choices → test the biggest" ; "no choices → pair x with 1/x".

**traps** (chapter): card left, graph right from line 1.
- 0, D: "x = 1: 1 · (1 + 1) / (1 + 11 + 1) = 2/13" ; "1 ↔ 1/1 = 1". Red strike at the end of the line.
- 1: graph of the fraction, drawn from the formula. x from 0 to 4.5 at 200 px per unit, y from 0.12 to 0.17 at 10,000 px per unit, tag "zoomed in" and a break mark on the y axis (it does NOT start at 0). Clip below 0.12 (curve enters at x ≈ 0.145). Dip at (1, 2/13 ≈ 0.1538), dot red "x = 1". Equal peaks at x ≈ 0.382 and x ≈ 2.618 on a dashed line labelled 1/6. It ends at (4.5, 0.1509). Don't label the peaks' x values.
- 2: "x² − 2x + 1 = (x − 1)² ≥ 0".
- 3: "÷ x (x > 0): x − 2 + 1/x ≥ 0", then "t = x + 1/x ≥ 2"; "x = 1 → t = 2", and "peak: t = 3".
- 4, A B C on one card: "1/7 = 2/14 < 2/13", under it "1/9 < 1/8 < 1/7". All three struck together.

**variant-q** (chapter): new card, line 0 the top, 1 the bottom, 2 the question text in full.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**:
- 0: "x > 0" ; "÷ x²" ; top "x + 1/x = t".
- 1: "x² + 18 + 1/x² = t² − 2 + 18 = t² + 16".
- 2: "16 = 4²" ; "(t − 4)² = t² − 8t + 16 ≥ 0".
- 3: "t² + 16 ≥ 8t" ; "t / (t² + 16) ≤ 1/8".
- 4: "t = 4 → x² − 4x + 1 = 0" ; "16 − 4 = 12".
- 5: "12 > 0 → a real x works" ; chip **1/8**, chime at END of line. Small screen-only note: "x = 1 gives only 2/20 = 1/10".

**recap** (chapter): line 0: "x ↔ 1/x" with "t = x + 1/x" ; line 1: "1. limit: (t − 3)² ≥ 0" and "2. reached? a real x with t = 3" ; line 2: `SignOff`. Check the chapter is ≥ 10 s after TTS.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 2/13?" at 96 px, "2/13?" in red. Figure: the two-peak curve from `traps[1]`, very large, thick purple stroke, bold axes, big red dot in the dip at x = 1 and a "?" above the right peak. The question fraction once, as large as fits. No 1/6, no choices, no t. Check at scale 0.25.
