# Builder brief: 2026-12-22-function-loop-of-three

Question `amc_practice_amc10_algebra_template:c6-054` (AMC 10, level 4, functional equation). f(x) + f(1/(1 − x)) = x for every
real x ≠ 0, 1. Sum of all real x with f(x) = 2? Choices A 2, B 3, **C 4** (correct_index 2), D 6, E 8.
Variant: same rule, f(x) = 3 → **6** (cubic x³ − 6x² + 5x + 1 = 0, roots ≈ −0.166, 1.217, 4.949).
`narration.json`: 60 lines, `caption_digits` on plus a `captions` map (math lines as f(2), 1/(1 − x), x³ …). `verify.py` (sympy, ~2 s)
asserts the loop, the warm-up values, the formula, the cubic, the sign table, real roots (nroots + grid brute force of f(x) − 2), every trap
sum and the variant.
App-first: meta.json has `"mp4": "pending"`: build the Composition + Thumb, check stills, do NOT render video.mp4.
Hook pattern: which is bigger / guess first (assigned): "f(2) or f(−1)?"; answered in `sol1-system` line 9 (f(2) = 7/4 > f(−1) = 1/4).
Title: "No Formula for f, Yet f(x) = 2? | AMC 10 Functional Equation". **Thumb hook: "Loops Back Home?"**
Title pairs considered: (1) chosen + "Loops Back Home?"; (2) "f(x) + f(1/(1−x)) = x: When Is f(x) = 2? | AMC 10 Algebra" + "No Formula Given!";
(3) "Back to Start in 3 Steps | AMC 10 Functional Equation" + "f(2) or f(−1)?"; (4) "Which Is Bigger, f(2) or f(−1)? | AMC 10 Functional Equation" + "One Rule Only";
(5) "One Rule, Three Inputs, f(x) = 2 | AMC 10 Functions" + "Back in 3 Steps?". (1) wins: it promises the real puzzle (solve with no formula) and ends on the
search words; (4) would promise the side question instead of the bank question.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Line numbers below are 1-based within each scene.

## Math facts to keep straight
- Loop: A = x → B = 1/(1 − x) → C = (x − 1)/x → back to x. Working rows: 1 − 1/(1 − x) = −x/(1 − x), so next = (1 − x)/(−x) = (x − 1)/x;
  1 − (x − 1)/x = 1/x, so next = x.
- Equations: f(A) + f(B) = A, f(B) + f(C) = B, f(C) + f(A) = C. Sum: 2(f(A)+f(B)+f(C)) = A + B + C. f(A) = (A + B + C)/2 − B = (A − B + C)/2.
- f(x) = ½(x − 1/(1 − x) + (x − 1)/x) = (x³ − x + 1)/(2x(x − 1)) (the last form optional, small).
- Warm-up: 2 → −1 → 1/2 → 2. f(2) + f(−1) = 2, f(−1) + f(1/2) = −1, f(1/2) + f(2) = 1/2. Right sides sum 3/2, f-total 3/4.
  f(2) = 3/4 − (−1) = 7/4, f(−1) = 3/4 − 1/2 = 1/4 (f(1/2) = −5/4, not narrated: don't show it).
- Clearing: −1/(1 − x) = +1/(x − 1). (x − 1/(1 − x) + (x − 1)/x)·x(x − 1) = x²(x − 1) + x + (x − 1)² = x³ − x² + x + x² − 2x + 1 = x³ − x + 1.
  4·x(x − 1) = 4x² − 4x. → x³ − 4x² + 3x + 1 = 0.
- Roots ≈ −0.247, 1.445, 2.802 (never show decimals of roots; not narrated). Sign table g(−1, 0, 1, 2, 3) = −7, 1, 1, −1, 1.
- The −4x² comes only from moving the 4x² across (x³ − x + 1 has no x² term): show that with a coloured trace, so "4 = 4" isn't a coincidence.

## Global rules
- Never show 4 as the ANSWER (sum badge, "= 4" after r + s + t, the C chip highlighted) before `sol1-sum` line 3. The "= 4" in
  A − B + C = 4 (sol1-cubic line 1) is allowed (it's the doubled 2); the C answer badge lands on `sol1-real` line 4, chime at END of that line.
- Never show 7/4 or 1/4 before `sol1-system` lines 7 / 8; no "f(2) > f(−1)" verdict before line 9.
- Never show 6 for the variant before `variant-answer` line 3. No choices row during the variant.
- The rule card "f(x) + f\left(\dfrac{1}{1-x}\right) = x" stays pinned top-left (≥ 48 px) from `asked` through `sol2`.
- KaTeX: `\dfrac` everywhere (1/(1 − x), (x − 1)/x, 7/4 …), ≥ 48 px; doubled backslashes in JS strings.
- Colours: A = x green `#0cc281`, B purple `#7b61ff`, C amber/orange (e.g. `#f59e0b`); keep these colours for A/B/C in sol1-general, sol1-cubic, sol2, traps D.

## Scenes
- **intro** (2 lines, ≤ 8 s): from frame 0 the rule f(x) + f(1/(1 − x)) = x big, centred; below it two big cards "f(2)" and "f(−1)" with a
  purple "?" between them (balance/scale look is fine). Line 2: a "no formula" stamp: "f(x) = ???" crossed out lightly in grey.
- **question**: full question card: the rule, "for every real x except 0 and 1", "sum of all real x with f(x) = 2?", choices row
  A 2, B 3, C 4, D 6, E 8 (KaTeX). Up by ~8 s. Lines 2–6 read it.
- **asked**: line 1: rule card with the second input 1/(1 − x) boxed in purple, arrow "x → 1/(1 − x)". Line 2: highlight "f(x) = 2", "real",
  and "sum". Line 3: small grey chips "x ≠ 0", "x ≠ 1".
- **try1**: pause card, Countdown seconds=5, question visible.
- **sol1-loop**: build a triangle loop. Nodes (stage coords, 1920×1080): "2" at (960, 260), "−1" at (1260, 700), "1/2" at (660, 700),
  big circles r ≈ 70. Line 1: node 2, arrow 2 → −1 with working "1/(1 − 2) = −1" beside it. Line 2: arrow −1 → 1/2, "1/(1 + 1) = 1/2".
  Line 3: arrow 1/2 → 2, "1/(1 − 1/2) = 2", node 2 pulses green ("back home"). Line 4: whole loop glows, label "loop of 3".
  Arrows go clockwise around the triangle: 2 → −1 → 1/2 → 2.
- **sol1-system**: loop shrinks to the left (keep visible); right panel rows: line 1 "f(2) + f(−1) = 2", line 2 "f(−1) + f(1/2) = −1",
  line 3 "f(1/2) + f(2) = 1/2" (each row appears with its loop edge highlighted). Line 4: big "+" bracket adding the three rows.
  Line 5: row "2·[f(2) + f(−1) + f(1/2)] = 2 − 1 + 1/2 = 3/2" (colour-tag each f value twice). Line 6: "f(2) + f(−1) + f(1/2) = 3/4".
  Line 7: "f(2) = 3/4 − (−1) = 7/4" (strike out the middle row's pair, it's the "other two"). Line 8: "f(−1) = 3/4 − 1/2 = 1/4".
  Line 9: back to the hook cards: "f(2) = 7/4" > "f(−1) = 1/4", green check on f(2).
- **sol1-general**: line 1: same triangle, nodes relabelled A, B, C (coloured). Line 2: under the nodes: A = x, B = 1/(1 − x), C = (x − 1)/x.
  Line 3: arrow C → A with working rows "1 − (x − 1)/x = 1/x" and "1/(1/x) = x" (also show B → C working small:
  "1/(1 − 1/(1 − x)) = (x − 1)/x"). Line 4: three rows f(A)+f(B)=A, f(B)+f(C)=B, f(C)+f(A)=C; add → "f(A)+f(B)+f(C) = (A+B+C)/2";
  the B-row (f(B)+f(C)=B) highlighted and subtracted. Line 5: "f(A) = (A − B + C)/2" boxed. Line 6: "f(x) = ½ · (x − 1/(1 − x) + (x − 1)/x)".
- **sol1-cubic**: line 1: "½(A − B + C) = 2" → "A − B + C = 4". Line 2: row "x − 1/(1 − x) + (x − 1)/x = 4", then the sign-flip note
  "−1/(1 − x) = +1/(x − 1)", then "× x(x − 1)" over each term: "x²(x − 1) + x + (x − 1)² = 4x(x − 1)".
  Line 3: expand left "x³ − x² + x + x² − 2x + 1" (cancel ±x² with \cancel on BOTH) → "x³ − x + 1 = 4x² − 4x". Line 4: "x³ − 4x² + 3x + 1 = 0";
  colour the "4x²" on the right side and fly it to "−4x²" on the left.
- **sol1-sum**: line 1: "(x − r)(x − s)(x − t)". Line 2: "= x³ − (r + s + t)x² + …" with the x² term highlighted. Line 3: match against
  "x³ − 4x² + 3x + 1": arrows from −4x² to −(r+s+t)x² → "r + s + t = 4".
- **sol1-real**: line 1: "REAL?" amber chip. Line 2: table x: −1, 0, 1, 2, 3 → g: −7, 1, 1, −1, 1 (minus red, plus green); also a small
  real graph of y = x³ − 4x² + 3x + 1, x ∈ [−1, 3.2], y up: points (−1, −7), (−0.5, −1.63), (0, 1), local max (0.45, 1.63), (1, 1), (1.5, −0.13),
  (2, −1), local min (2.22, −1.11), (2.5, −0.88), (3, 1), (3.2, 2.41). Clip the y-axis at about −7.5..2.5. Line 3: three crossing dots on the x-axis
  (between −1 and 0, 1 and 2, 2 and 3) with green dots, "3 sign flips → 3 real roots", and red ✗ marks at x = 0, 1 "not roots" (g = 1 there).
  Line 4: answer badge "C  4", chime at END.
- **sol2**: line 1: title chip "Shortcut: pass the 2 along". Rows (A/B/C coloured): line 2 "f(A) = 2" and from row 1 "f(B) = A − 2";
  line 3 "f(C) + f(A) = C" → "f(C) = C − 2"; line 4 middle row "f(B) + f(C) = B" with both substitutions flying in → "(A − 2) + (C − 2) = B";
  line 5 "A − B + C = 4" boxed, a tag "same as before ✓". Line 6: two small cards "Formula: f anywhere" / "Pass along: f at one value".
- **traps**: four red trap cards, each with the cubic it would give and the root sum (all verified):
  line 1 A: "forgot ½: A − B + C = 2 → x³ − 2x² + x + 1 = 0 → sum 2"; line 2 B: "3 = how many roots, not the sum" (show the 3 green root dots);
  line 3 D: "C = (1 − x)/x ✗ → x³ − 6x² + 7x − 1 = 0 → sum 6"; line 4 E: "A − B + C = 8 → x³ − 8x² + 7x + 1 = 0 → sum 8".
  Keep the green C 4 chip visible at the side.
- **variant**: card: rule + "f(x) = 3. Sum of all real x?". No choices.
- **try2**: pause, Countdown 5, variant card visible.
- **variant-answer**: line 1 "A − B + C = 6"; line 2 "x³ − 6x² + 5x + 1 = 0" (optionally the cleared row "x³ − x + 1 = 6x² − 6x" above it);
  line 3 sign row x: −1, 0, 2, 5 → −11, 1, −5, 1 shown as −, +, −, + (values small, signs big), then badge "sum = 6", chime at END.
- **recap**: key-idea card: "Loop back in 3 steps? Write the rule at all 3 stops." + "x³ + bx² + … : sum of roots = −b, after checking they're real." (true only with x³ coefficient 1, so show the x³ + form)
  Small loop triangle icon. Last line: SignOff "Keep exploring!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: "Loops Back Home?" ("Home" in green). Figure: the loop triangle 2 → −1 → ½ → 2 big (coloured nodes,
clockwise arrows each labelled small "1/(1−x)"), with the rule f(x) + f(1/(1 − x)) = x above it. No answer, no choices, no captions.
