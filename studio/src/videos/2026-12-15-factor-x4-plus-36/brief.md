# Builder brief: 2026-12-15-factor-x4-plus-36

Question `amc_practice_amc10_algebra_template:c2-025` (AMC 10, level 5): for how many integers k with −100 ≤ k ≤ 100 can
x⁴ + kx² + 36 be written as a product of two non-constant polynomials with integer coefficients?
Choices A 10, B 17, C 18, **D 25** (correct_index 3), E 29. `verify.py` passes: a sympy brute force over all 201 values of k gives 25, and it also
checks every family, the repeats, every trap sum and the variant.
App-first (`"mp4": "pending"`): build the scenes and stills and the Thumb, but do NOT render video.mp4 (user: no mp4 yet, vnt only).
60 narration lines, `caption_digits: true` plus a `captions` override map in narration.json (keep it; the TTS text stays in words).
Hook pattern: **trap-first** (as assigned; the tempting 10 = only the (x²+a)(x²+b) factorings). Sign-off: "Keep exploring, and happy factoring!"
→ `<SignOff start={at('recap', 3, 0.1)} text="Keep exploring!" />`.

## The math (contract, do not change)
- (x²+px+c)(x²+qx+d): x³ coef p+q = 0 → q = −p; x coef pd+qc = p(d−c) = 0 → p = 0 or c = d; cd = 36.
- **Case 1, p = 0** (violet `C.violet`): (x²+a)(x²+b), ab = 36, k = a+b. Pairs 1·36→37, 2·18→20, 3·12→15, 4·9→13, 6·6→12, and negatives
  −37, −20, −15, −13, −12 → **10 values**.
- **c = 6** (green `C.primary`): (x²+px+6)(x²−px+6) = x⁴ + (12−p²)x² + 36, p = 1..10 → k = 11, 8, 3, −4, −13, −24, −37, −52, −69, −88
  (**10 values**; p = 11 → −109, out).
- **c = −6** (blue `C.blue`): (x²+px−6)(x²−px−6) = x⁴ + (−12−p²)x² + 36, p = 1..9 → k = −13, −16, −21, −28, −37, −48, −61, −76, −93
  (**9 values**; p = 10 → −112, out).
- 10 + 10 + 9 = 29; −13 and −37 are each in ALL THREE lists → remove 4 → **25**.
- −13: (x−2)(x+2)(x−3)(x+3). Pairings: (x²−4)(x²−9) [case 1]; (x²−5x+6)(x²+5x+6) [c = 6, p = 5]; (x²+x−6)(x²−x−6) [c = −6, p = 1].
- −37: (x²−1)(x²−36) = (x²−7x+6)(x²+7x+6) = (x²+5x−6)(x²−5x−6).
- Solution 2: x⁴+kx²+36 = (x²+6)² − (12−k)x² = (x²−6)² − (−12−k)x². 12−k ≤ 112 → squares 1..100 → 10; −12−k ≤ 88 → squares 1..81 → 9.
- Variant: x⁴ + kx² + 4, −30 ≤ k ≤ 30 → **12**. Pairs: 5, 4, −4, −5. c = 2: 3, 0, −5, −12, −21 (p = 1..5). c = −2: −5, −8, −13, −20, −29.
  Raw 14, −5 in all three lists → 12.

## Global rules
- Never show 25 as a result (or highlight choice D) before `sol1-repeats` line 3. The choice row in `question` is fine.
- Never highlight −13 / −37 as repeats before `sol1-repeats` line 1 (in the lists they appear as plain chips in their family colour).
- The running total shows 29 only from `sol1-repeats` line 0. Counters must step 1 by 1 (chip by chip), never tween through values.
- Variant answer 12 not before `variant-answer` line 3.
- Family colours are fixed everywhere (lists, trap cards, sol1-why pairings, Thumb): case 1 violet, c = 6 green, c = −6 blue; repeats amber
  `C.amber`; traps `C.red`; answer `C.green`.
- KaTeX: `\dfrac` not needed; use `x^4+kx^2+36` with **k** in an amber box everywhere it's the unknown. Rows ≤ x 1880, stage above y 860.

## Scenes (line numbers 0-based)
**intro** (≤ 8 s, figure from frame 0): big `x^4 + \boxed{k}x^2 + 36` at top. Below, the 10 case-1 chips (37, 20, 15, 13, 12, −37, −20,
−15, −13, −12) in violet with a red "10?" badge. L0 "tempting answer is 10": red stamp "✗ not 10" over the badge. L1: two faint
dashed bracket tiles `( ? )( ? )` fade in beside them ("hiding").

**question**: question card (full prompt, LaTeX) by ~8 s; L2 polynomial highlight; L3 range chip `−100 ≤ k ≤ 100`; L4 "integer
coefficients, non-constant" underline (`Mark`); L5 choice row A 10 / B 17 / C 18 / D 25 / E 29 (`Choices`).

**asked** (1 line): goal card: "polynomial = (piece)(piece), no piece is just a number" + "count the k".

**try1**: PauseCard, `<Countdown seconds={5}>`, question still visible.

**sol1-shapes**: L1 two bars of length 4 split 1|3 and 2|2. L2–L3: number line with dots r and −r mirrored about 0 (no numbers needed);
label "only x⁴, x², constant: even powers". L3: (x−r)(x+r) = x² − r² → arrow "1+3 becomes 2+2"; 1|3 bar fades into the 2|2 bar.

**sol1-match**: L0 row `(x^2+px+c)(x^2+qx+d)`. L1 expanded row with the constant term `cd` boxed, = 36. L2 the x³ coefficient `(p+q)x^3`
highlighted → `p+q=0 \Rightarrow q=-p`. L3 the x coefficient `(pd+qc)x` → `pd - pc = p(d-c) = 0` (show the in-between row). L4 two
branches: `p = 0` (violet) and `c = d` (green/blue split).

**sol1-pairs**: L0 `(x^2+a)(x^2+b)`, `ab = 36`, `k = a + b`. L2–L3: a factor-pair table builds row by row in step with the voice: a, b, a+b
(1·36→37, 2·18→20, 3·12→15, 4·9→13, 6·6→12). L4: negatives column (−1·−36 → −37 … −6·−6 → −12) flips in; violet counter "10"; small red
note "the tempting 10" and "not done!".

**sol1-plus6**: L0 `c^2 = 36 \Rightarrow c = 6` or `c = -6`. L1 row `(x^2+px+6)(x^2-px+6)`. L2: `+px` and `−px` pieces collide and fade
(cancel), then `x^4 + (12 - p^2)x^2 + 36`; with p = 1: `(x^2+x+6)(x^2-x+6) = x^4+11x^2+36` (k = 11 chip, green). L3: green list builds
chip by chip p = 1..10: 11, 8, 3, −4, −13, −24, −37, −52, −69, −88, green counter → 10. L4: ghost chip p = 11 → −109 with red ✗ "below −100".

**sol1-minus6**: L0 `(x^2+px-6)(x^2-px-6)`, `k = -12 - p^2`. L1 blue list chip by chip: −13, −16, −21, −28, −37, −48, −61, −76, −93, counter 9.
Small ghost "p = 10 → −112 ✗" (not spoken, may stay faint/omit).

**sol1-repeats**: three lists stacked (violet 10, green 10, blue 9). L0: sum row "10 + 10 + 9 = 29". L1: −13 chips in all three
rows ring amber, then −37 chips. L2: "3 copies each → remove 2 each": two of each amber chip slide out/strike. L3: "29 − 4 = 25", Answer
badge D 25 (chime at END of the line).

**sol1-why**: L0 four factor tiles (x−2)(x+2)(x−3)(x+3) = x⁴ − 13x² + 36. L1 three pairings, one per row, each in its family colour:
(x−2)(x+2)·(x−3)(x+3) = (x²−4)(x²−9) violet; (x−2)(x−3)·(x+2)(x+3) = (x²−5x+6)(x²+5x+6) green; (x−2)(x+3)·(x+2)(x−3) =
(x²+x−6)(x²−x−6) blue. (Mention −37 only as a small note: "same for −37: ±1, ±6", optional.)

**sol2**: L0 `(x^2+6)^2 = x^4 + 12x^2 + 36` under our polynomial, aligned term by term. L1 `x^4+kx^2+36 = (x^2+6)^2 - (12-k)x^2`.
L2 `12 - k = p^2` box → "difference of squares" chip `A^2 - B^2 = (A-B)(A+B)`. L3 `(x^2+6-px)(x^2+6+px)` with A = x²+6, B = px.

**sol2-count**: L0 a strip of squares 1, 4, 9, …, 100 (10 green ticks) under "12 − k ≤ 112" (121 greyed). L1 `x^4+kx^2+36 = (x^2-6)^2 -
(-12-k)x^2`, `−12 − k = p^2`, then on the same line squares 1..81 (9 blue ticks) under "−12 − k ≤ 88" (100 greyed). L2 "10 + 10 + 9,
minus repeats = 25". L3 tip card: "first and last terms are perfect squares → complete the square".

**traps** (trap cards in red, each with its sum): A 10 = "case 1 only: 10"; C 18 = "10 + 8 new (plus-6 family)"; B 17 = "10 + 7 new
(minus-6 family)"; E 29 = "10 + 10 + 9, repeats kept". L1 shows both C and B cards (C first, then B, matching the voice). L3: card
"no real roots ≠ can't factor": `x^4+11x^2+36 > 0` for every x, `= (x^2+x+6)(x^2-x+6)`.

**variant**: `x^4 + kx^2 + 4`, `−30 ≤ k ≤ 30`. **try2**: PauseCard 5 s, variant visible.

**variant-answer**: L0 violet chips 5, 4, −4, −5 (pairs 1·4, 2·2 and negatives). L1 `k = 4 - p^2`, green chips 3, 0, −5, −12, −21. L2 `k = -4
- p^2`, blue chips −5, −8, −13, −20, −29. L3 "4 + 5 + 5 = 14", −5 rings amber in all three rows, "14 − 2 = 12" answer badge (chime at line end).

**recap**: L0 card 1: "factor pairs a·b of the constant → k = a + b". L1 card 2: "constant = c²: (x²+px+c)(x²−px+c), k = 2c − p²". L2
card 3: "use c and −c, then cross out repeats". L3 SignOff.

## Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook (2 words, 96 px): **"Hidden Splits?"** with "Hidden" in red. Figure, big: `x^4 + \boxed{k}x^2 + 36` (k box amber) on one row, under it
`= (\;?\;)(\;?\;)` with the two bracket tiles in violet and green. No answer, no choices, no 25/29.
Title/thumb pairs considered (chosen first):
1. "When Does x⁴ + kx² + 36 Factor? \| AMC 10 Algebra" / "Hidden Splits?"  ← chosen: carries the search words (polynomial, factor)
   and the hook reads alone in 31 chars; the runner-up (3) leads with the trap but has no search words for "factor x^4".
2. "x⁴ + kx² + 36: How Many k Make It Split? \| AMC 10 Algebra" / "Only 10 Pairs?"
3. "Think It's 10? The Hidden Factorings \| AMC 10 Algebra" / "x⁴ + kx² + 36"
4. "Only 10 Values of k? Hidden Factorings \| AMC 10 Algebra" / "Find Every Split"
5. "Factor x⁴ + kx² + 36: Not Just Pairs \| AMC 10 Algebra" / "How Many k?"
(The trap "10" was kept off the thumb because the title already says "AMC 10".)
Query test: "AMC 10 factoring polynomial problem", "x^4 + kx^2 + 36 factor", "how many k polynomial factors integer coefficients"
→ title has x⁴ + kx² + 36 / Factor / AMC 10; description line 1 and 3 have integer coefficients, x^4 + kx^2 + 36, factoring.

meta.json: description ends with a `CHAPTERS` placeholder line. Replace it with tts.py's chapter list.
