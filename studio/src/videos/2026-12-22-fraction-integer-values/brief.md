# Builder brief: 2026-12-22-fraction-integer-values

Question `amc_practice_amc10_algebra_template:c6-111` (AMC 10, level 4). Answer **21 = choice C** (index 2).
f(x) = (x² + 3x + 6)/(x² + x + 1); integer values of f are 1–6 (range [(11 − 2√19)/3, (11 + 2√19)/3] ≈ [0.761, 6.573]).
Variant: g(x) = (x² + 5x + 7)/(x² + x + 1) → integers 1–7, sum **28**.
`verify.py` asserts all of it (run from this folder). 60 lines. Hook: trap-first (assigned).
Title: "Which Integers Can This Fraction Hit? | AMC 10 Range Problem". **Thumb hook: "Think It's 20?"** ("20" red).

## Global rules
- Never show 21 (as a sum or a badge) before `sol1-fences` line 7; the C answer chip/badge on line 8 (chime at END of line 8).
- Never show 28 for the variant before `variant-sol` line 6. Never show the choices row during the variant.
- In sol1 do NOT draw the y = 7 fence or the 6.57 peak label until `sol1-fences`; the numeric edges 0.76 / 6.57 first appear on `sol2-range` line 6.
- On screen use the `captions` forms: f(x) = \dfrac{x^2+3x+6}{x^2+x+1} in KaTeX (\dfrac, ≥ 48 px), −5/2 as \dfrac{-5}{2}.
- The function card f(x) = … stays pinned top-left (small but ≥ 48 px) from `asked` through `sol2-catch`.

## The graph (used in sol1, sol2, traps; must be the real curve, sampled from the formula)
Math plane, y up. x from −8 to 4, y from 0 to 7.5. Gridlines at whole y; y-axis ticks 0..7 labelled. Real points:
f(−8)=0.81, f(−6)=0.77, min ≈ (−4.66, 0.761), f(−3)=0.86, **(−2.5, 1)**, f(−2)=1.33, f(−1)=4, peak ≈ (−0.32, 6.573), **(0, 6)**,
f(1)=3.33, f(2)=2.29, f(4)=1.62. f → 1 on both far sides (below 1 on the left, above 1 on the right). The curve crosses y = 1 only at x = −2.5.
Note the peak is between −2.5 and 0 (curve goes above 6, then back down to 6 at x = 0); draw it faithfully, the narration only claims "no jumps".
Dashed grey y = 1 line (the "far out" level) appears in `traps` line 2 (also fine faintly in sol1-hits line 4).

## Scenes
- **intro** (1 line, ≤ 8 s): the function card big from frame 0, plus a red trap chip "20?" crossed out at end of line; small "1" circled in red on "the number one".
- **question**: full question card: f(x) definition, the question text, choices row A 14, B 20, C 21, D 27, E 28 (KaTeX). Read lines 2–5. Card is up by ~8 s.
- **asked**: machine graphic: x (any real, e.g. chips "−5/2", "0.3", "7") → [f] → output. Line 2: highlight "integers" and "sum".
- **try1**: pause card, Countdown seconds=5, question visible.
- **sol1-hits**: line 1: input chip x = 0 → row "f(0) = 6/1 = 6"; plot the point (0, 6) on the graph, green tick "6 ✓". Line 3: hits list starts: [6]. Line 4: row "x²+3x+6 = x²+x+1" (top = bottom). Line 5: x² terms struck (\cancel both), row "2x + 5 = 0". Line 6: "x = −5/2"; "top = 19/4, bottom = 19/4 → f = 1"; plot (−2.5, 1); hits list [1, 6].
- **sol1-between**: line 1: show "x² + x + 1 = (x + 1/2)² + 3/4 > 0" small note (never 0). Line 2: a dot traces the curve from x = −2.5 to x = 0 (follow the real curve, incl. over the peak). Line 3: as the dot passes heights 2, 3, 4, 5 drop dashed horizontal ticks at those heights and add green chips; hits list becomes 1 2 3 4 5 6. Line 4: "7?" chip with a question mark.
- **sol1-fences**: right panel rows: line 1 "7(x²+x+1) − (x²+3x+6)"; line 2 "= 6x² + 4x + 1"; line 3 "= 2x² + (2x+1)²" (show the expansion check small: 2x² + 4x² + 4x + 1); line 4: "≥ 0" under each square, note "x = 0 → (2x+1)² = 1", so "> 0". Line 5: red dashed fence at y = 7 on the graph, label "f < 7". Line 6: "x²+3x+6 = (x + 3/2)² + 15/4 > 0" and the bottom row from before, floor at y = 0 "f > 0". Line 7: row "1 + 2 + 3 + 4 + 5 + 6 = 21". Line 8: answer badge "C  21", chime at end.
- **sol2-setup**: rows: "y = \dfrac{x^2+3x+6}{x^2+x+1}" → "y(x²+x+1) = x²+3x+6" → line 4 "(y−1)x² + (y−3)x + (y−6) = 0", colour a = y−1, b = y−3, c = y−6 (three colours). Line 6: "b² − 4ac ≥ 0".
- **sol2-range**: line 1 "(y−3)² − 4(y−1)(y−6) ≥ 0"; line 2 show the expansion step "y² − 6y + 9 − 4y² + 28y − 24" then "= −3y² + 22y − 15". Lines 3–4 table y: 0..7 → −15, 4, 17, 24, 25, 20, 9, −8 (0 and 7 red, 1–6 green). Line 5 edges "(11 − 2√19)/3" and "(11 + 2√19)/3"; line 6 "≈ 0.76" and "≈ 6.57", and shade the band 0.76 ≤ y ≤ 6.57 on the graph (it touches the min and the peak exactly).
- **sol2-catch**: line 1: highlight the a = y − 1 term → "= 0 when y = 1" (amber "not a quadratic!"). Line 2: "−2x − 5 = 0 → x = −5/2 ✓", back to the point (−2.5, 1). Line 3 (when-to-pick): two small cards "Hits + fences: quick picture" / "Discriminant: exact range".
- **traps**: four red trap cards, each with its sum (verified): B "2+3+4+5+6 = 20" (drops 1; line 2 show the far-out graph approaching the dashed y = 1, line 3 green dot at (−2.5, 1) "f = 1 exactly"); E "1+2+…+7 = 28" (line 4, "6.57 → 7?" rounding; line 5 the y = 7 fence, red ✗ on 7); D "2+3+…+7 = 27" (both mistakes); A "2+3+4+5 = 14" (neither end). Order on screen: B, E, D, A, as narrated.
- **variant**: card g(x) = \dfrac{x^2+5x+7}{x^2+x+1}, question line 2. No choices.
- **try2**: pause, Countdown 5, variant card visible.
- **variant-sol**: line 1 "(y−1)x² + (y−5)x + (y−7) = 0"; line 2 "Δ = −3y² + 22y − 3"; line 3 table y = 0..8: −3, 16, 29, 36, 37, 32, 21, 4, −19 (0 and 8 red, 1–7 green); line 4: small sketch of a downward parabola in y with roots between 0 and 1 and between 7 and 8 (real roots ≈ 0.14 and 7.19), negative outside; line 5 "y = 1: −4x − 6 = 0 → x = −3/2 ✓"; line 6 "1 + 2 + … + 7 = 28" badge.
- **recap**: key idea card: "Set f(x) = y, solve for x: real x ⇔ discriminant ≥ 0" + "check when the x² term vanishes". Last line: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **20**?" (20 in error red). Figure: the f(x) fraction big in KaTeX on the left, and on the right the curve
(same real curve, x −8..4) with the dashed y = 1 line, a red circle on the point (−2.5, 1) with a "?" — NO axis numbers, no choices, no 21.

## Title + thumb pairs considered
1. "Which Integers Can This Fraction Equal? | AMC 10 Algebra" / "Think It's 20?"
2. "The Number 1 Trap: Range of a Fraction | AMC 10 Algebra" / "Can It Hit 7?"
3. "Sum of Every Integer f(x) Can Hit | AMC 10 Range Problem" / "Think It's 20?"
4. "Is 1 Ever an Output? A Range Trap | AMC 10 Algebra" / "Sum = 20?"
5. **"Which Integers Can This Fraction Hit? | AMC 10 Range Problem" / "Think It's 20?"** (chosen: concrete question-first hook that reads alone in 40 chars, and "Range Problem" passes the query test "AMC 10 range of a function"; #1 lacked "range", #2 gives away that 1 is the trap word in both title and thumb.)
