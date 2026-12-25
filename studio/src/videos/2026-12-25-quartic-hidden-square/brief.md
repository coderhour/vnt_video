# Builder brief: 2026-12-25-quartic-hidden-square

Question `amc_practice_amc10_mixed_template:c4-128` (AMC 10, level 4).
Prompt: What is the sum of the squares of the distinct real solutions of \(x^4-6x^3+7x^2+6x+1=0\)? Choices A 3, B 7, C 9, D 11, E 22. **Answer 11 (D).**
Core trick: the quartic is a perfect square, (x² − 3x − 1)² (or divide by x², t = x − 1/x, double root t = 3); count each solution once: 11, not 22.
Variant: x⁴ − 10x³ + 19x² + 30x + 9 = (x² − 5x − 3)² = 0 → **31**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned).
Nearest relative: `2026-12-15-mirror-quartic-roots` (true palindrome, u = x + 1/x, four real roots, a different sum). Here the sign flips, the quartic is a perfect square and "distinct" is the trap, so the lead method is the multiplication box. Its 3 × 3 box code can be reused.
Sign-off: `<SignOff start={at(<recap scene>, 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "One Word Changes This Quartic's Answer | AMC 10 Algebra". **Thumb hook: "Think it's 22?"**
Pairs considered: (1) the chosen one; (2) "Fourth Power, Tiny Quadratic Inside | AMC 10 Algebra" + "Solve this?"; (3) "x⁴ − 6x³ + 7x² + 6x + 1 = 0 | AMC 10 Quartic Equation" + "Think it's 22?"; (4) "Don't Solve This Quartic Equation | AMC 10 Algebra" + "Find the square!"; (5) "Sum of Squared Roots: Not 9! | AMC 10 Polynomials" + "Read it again!".
(1) beat (2) because "which word?" is a real open question, and the 22 on the thumb adds the trap; (2) gives the method away.

58 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x² parts purple `#7b61ff`; −3x parts blue (theme.ts); last part (−1) orange, never the error red; p and q green `#0cc281`.
- **Never highlight choice D or show 11 (outside the choice chips) before `sol1-sum[4]`.** Never show "9 + 2" before it.
- **Never show (x² − 3x − 1) or the factored square before `sol1-zero[0]`.** The box headers appear one at a time in `sol1-box`; the last header is "?" until `sol1-box[5]`.
- **Never show the graph before `traps[1]`** (except in the Thumb). No decimal values of p and q anywhere in the video; the graph's dots are labelled only "p" and "q".
- Do not say "4 roots" or show four root slots before `traps[0]`: "distinct" is only underlined in `asked`.
- **Variant: never show −5x before `variant-a[0]`, −3 before `[1]`, 37 before `[4]`, 31 before `[5]`.** (31 is the x² coefficient for the wrong sign +3, so don't show that failed check.)
- Fractions with `\dfrac`; maths ≥ 48 px; stage above y ≈ 860; rows end before x ≈ 1880. KaTeX in JS strings needs doubled backslashes.
- The equation x⁴ − 6x³ + 7x² + 6x + 1 = 0 stays in a strip at the top (y ≈ 90) of every Solution scene.

## The multiplication box (Solution 1)
It is a multiplication table, not an area picture (some entries are negative), so all 9 cells are the same size.
Top headers centred x ≈ 400, 610, 820 at y ≈ 240; side headers centred x ≈ 230 at y ≈ 360, 520, 680; cells 200 × 150 centred on those lines. Right half (x ≥ 1020) is for the "we need" list.
Final content, rows top to bottom:
| × | x² | −3x | −1 |
|---|---|---|---|
| **x²** | x⁴ | −3x³ | −x² |
| **−3x** | −3x³ | 9x² | 3x |
| **−1** | −x² | 3x | 1 |
Checklist at right, one row per term: x⁴ ; −6x³ ; +7x² ; +6x ; +1, each ticked when its cells are done.

## Scenes
**intro** (≤ 8 s). Frame 0: the equation, big, and a red-tinted "22?" card under it. Line 0: red strike on 22. Line 1: a card with a blurred/blank word and a magnifier: "one small word"; don't reveal which.

**question**: the full card is up from the scene's first frame: "What is the sum of the squares of the distinct real solutions of x⁴ − 6x³ + 7x² + 6x + 1 = 0?" Line 0 sweeps x⁴ − 6x³ + 7x²; line 1 sweeps + 6x + 1 = 0; line 2 underlines the words of the question; line 3 lights chips A–E in turn (3, 7, 9, 11, 22), all in the same neutral style. Line 4 (name line): nothing new.

**asked**: line 0: "distinct" marked, "= different"; a generic picture of tokens ■ ■ ▲ → ■ ▲ (shapes, not numbers). Line 1: "■² + ▲² = ?" is NOT used (it would tell how many); show the three words "solve → square → add".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-guess** (chapter):
- 0: the equation; the exponent 4 wobbles once.
- 1: x⁴ glows with "x² · x²" under it; then + 1 glows with "1 · 1" under it.
- 2: "( ? )( ? ) , same thing twice" and the empty 3 × 3 box slides in, headers empty.

**sol1-box**:
- 0: both x² headers, then the corner cell x⁴; tick x⁴.
- 1: the two cells next to the corner (row 1 col 2, row 2 col 1) light together: "−6x³ = −3x³ + (−3x³)"; tick −6x³.
- 2: headers −3x drop in (top and side), with "x² · (−3x) = −3x³".
- 3: bottom-right cell 1; last headers show "?"; "1 · 1 = 1" and "(−1)(−1) = 1" side by side; tick + 1.
- 4: cells row 2 col 3 and row 3 col 2 light: "+6x = 3x + 3x"; tick + 6x.
- 5: "(−3x)(−1) = +3x"; the "?" headers become −1 (both); "1" option greys out.
- 6 (aha beat): the diagonal cells −x², 9x², −x² light: "−1 + 9 − 1 = 7" and "→ 7x²"; tick + 7x²; all five ticks pulse.

**sol1-zero**:
- 0: box shrinks left; row "(x² − 3x − 1)² = 0"; then "□² = 0 only if □ = 0".
- 1: "x² − 3x − 1 = 0".
- 2: x = (3 ± √(9 + 4))/2 with `\\dfrac`; the part under the root is highlighted, "(−3)² − 4 · 1 · (−1) = 9 + 4 = 13".
- 3: "13 > 0 → 2 different real solutions": two green empty tokens.

**sol1-sum**: tokens become p and q.
- 0: "x² − 3x − 1 = (x − p)(x − q)".
- 1: row "(x − p)(x − q) = x² − (p + q)x + pq" lined up under x² − 3x − 1; match −(p + q) ↔ −3 and pq ↔ −1; boxes "p + q = 3", "p × q = −1".
- 2: "(p + q)² = p² + q² + 2pq".
- 3: "p² + q² = 3² − 2(−1)", with "3² = 9".
- 4: "= 9 + 2 = 11" → chip **11 · D**, light confetti, chime at the END of the line.

**sol2-divide** (chapter): coefficient tiles 1, −6, 7, 6, 1.
- 0: tiles land on the words; mirror line through 7; the 1s link green, −6 and 6 link with "sign flips".
- 1: "x = 0 → left side = 1 ≠ 0"; every term over x²: "x² − 6x + 7 + 6/x + 1/x² = 0" (`\\dfrac`). Show both the divided row and the result.
- 2: terms travel: "(x² + 1/x²) − 6(x − 1/x) + 7 = 0". Note for the eye: −6 · (−1/x) = +6/x.

**sol2-t**:
- 0: "t = x − 1/x" in a box; the matching group glows.
- 1: "t² = x² − 2 · x · 1/x + 1/x² = x² − 2 + 1/x²", with "x · 1/x = 1".
- 2: "x² + 1/x² = t² + 2".
- 3: "t² + 2 − 6t + 7 = 0" FIRST, then "t² − 6t + 9 = 0".
- 4: "(t − 3)² = 0 → t = 3".

**sol2-finish**:
- 0: "x − 1/x = 3" ; "x² − 1 = 3x" ; "x² = 3x + 1" (all three rows).
- 1: "p² = 3p + 1" and "q² = 3q + 1" stacked, line under, "p² + q² = 3(p + q) + 2".
- 2: small link "x² = 3x + 1 is x² − 3x − 1 = 0, so p + q = 3" ; "3 · 3 + 2 = 9 + 2 = 11", check mark.
- 3: two tip cards: "squares at both ends → try the box" ; "almost-mirror 1, −6, 7, 6, 1 → divide by x²".

**traps** (chapter): card on the left per choice, struck red after its line; graph on the right from line 1.
- 0, E: "(x² − 3x − 1)(x² − 3x − 1) = 0" ; "p² + q² + p² + q² = 11 + 11 = 22".
- 1: graph of y = (x² − 3x − 1)², x from −1.05 to 4.05, y from 0 to 11 (drawn from the formula; W shape, symmetric about x = 1.5, middle hump 10.56, y = 9 at x = −1 and x = 4). It TOUCHES the axis at x ≈ −0.30 and x ≈ 3.30 and never goes below. Different x and y scales are fine (x: 170 px per unit, y: 45 px per unit). Dots labelled "p" (left) and "q" (right), "each counts once". Mark y = 0 on the axis.
- 2, A and C on one card: "p + q = 3" struck at "Choice A", then "(p + q)² = 3² = 9" struck at "Choice C"; under them "p² + q² ≠ (p + q)²". 
- 3, B: "(x² − 3x + 1)² → p × q = +1 → 3² − 2(1) = 9 − 2 = 7", and small "its x term is −6x, but we need +6x" (screen-only reason).

**variant-q** (chapter): new card; line 0 brings x⁴ − 10x³ + 19x², line 1 + 30x + 9 = 0, line 2 the question text in full.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: the same box, rows at right.
- 0: header −5x; cells −5x³, −5x³ ("−10x³").
- 1: "(±3)² = 9" ; "+30x = 15x + 15x" ; "(−5x)(−3) = +15x" ; header −3.
- 2: diagonal −3x², 25x², −3x² ; "−3 + 25 − 3 = 19" tick.
- 3: "(x² − 5x − 3)² = 0 → x² − 5x − 3 = 0" ; "p + q = 5" ; "p × q = −3".
- 4: "25 + 12 = 37 > 0 → 2 different real solutions".
- 5: "p² + q² = 5² − 2(−3) = 25 + 6 = 31" chip, chime at END of line.

**recap** (chapter): line 0: "x⁴ … + 1" with x⁴ and 1 glowing → "( □ )²  ?" . Line 1: "p² + q² = (p + q)² − 2pq" and "distinct = count once". Line 2: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 22?" at 96 px, "22?" in red. Figure: the W graph from `traps[1]`, very large with a thick purple stroke and a bold axis, the two touch points as big green dots with "?" labels; the equation x⁴ − 6x³ + 7x² + 6x + 1 = 0 once above it, as large as fits. No 11, no factored form, no choices. Check at scale 0.25.
