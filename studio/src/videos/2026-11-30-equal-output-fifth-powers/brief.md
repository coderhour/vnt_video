# Builder brief: 2026-11-30-equal-output-fifth-powers

Question `amc_practice_amc10_algebra_template:c2-061`. Answer **15 (E)**. Variant answer **72**.
Hook pattern: real-world setup (three friends, one machine). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).
60 narration lines. `verify.py` asserts every number below (run it). Algebra video: equations morph term by term, right-panel rows (one idea per row, end before x≈1880, KaTeX >= 48 px, `\dfrac`).

## Recurring figures
**Machine** (intro, question, asked, variant): a rounded box labelled `x^3 - 3x` (variant: `x^3 - 6x`), three input chips on the left
(a = primary #0cc281, b = secondary #7b61ff, c = orange-ish/amber) with arrows into the box, ONE output chip `k` on the right.
No numeric values on the chips (the voice never says any).

**Graph** (question/asked/sol2-vieta, thumb): maths plane, y up. Curve y = x^3 - 3x for x in [-2.3, 2.3], y window [-3, 3].
Turning points (-1, 2) and (1, -2) (do not label them). Horizontal dashed line y = k drawn at **k = 1** (label it only "y = k",
never "1"). It meets the curve at x ≈ -1.532, -0.347, 1.879: dots labelled a, b, c left to right (colours as above).
Axis ticks unlabeled or at integers only; no decimals on screen. This shows "same output, three inputs" and "a cubic crosses a line at most 3 times".
Not misleading: three distinct, nonzero crossings, which is exactly the setup (0 < |k| < 2).

## Scenes
Line numbers are scene-local (0-based), i.e. `at(scene, i, t)`.
- **intro** (lines 0–1): machine from frame 0; L0 chips a, b, c slide one by one into the box; L1 the same `k` pops out three times (stacked, merging into one chip).
- **question** (lines 0–4): L0 shared name line. L1 box label `x^3 - 3x` highlights (`Mark`). L2 full equation `a^3-3a = b^3-3b = c^3-3c` and "distinct, real, none 0". L3 target `\dfrac{a^5+b^5+c^5}{abc}`. L4 choice row (A) -15 (B) -5 (C) 5 (D) 9 (E) 15. Full question card up by ~8 s.
- **asked** (lines 0–1): L0 rows `a^3-3a=k`, `b^3-3b=k`, `c^3-3c=k`; graph with line y=k and the three dots appears. L1 goal box around the target fraction; small "numbers unknown" tag on the dots.
- **try1**: pause card, `Countdown seconds={5}`, question + choices visible.
- **sol1-factor** (lines 0–5, chapter "Solution 1: compare two at a time"): L0 `a^3-3a = b^3-3b`. L1 → `a^3-b^3 = 3(a-b)` (the -3a, -3b terms travel across). L2 → `(a-b)(a^2+ab+b^2) = 3(a-b)` (factor highlighted). L3 strike `(a-b)` on both sides with "a ≠ b" note (strike BOTH). L4 boxed `a^2+ab+b^2 = 3` (eq ①). L5 `b^2+bc+c^2 = 3` (eq ②).
- **sol1-sums** (lines 0–6): L0 ① − ②, the two `b^2` cancel (strike both). L1 `a^2-c^2+ab-bc = 0`. L2 `(a-c)(a+b+c) = 0`. L3 "a ≠ c" → green boxed `a+b+c = 0` (clue 1, keep as a pinned clue chip at top right for rest of solution). L4 `ab+bc+ca`, with `c = -a-b` substitution shown. L5 `= ab-(a+b)^2 = -(a^2+ab+b^2) = -3` (show the middle step; the bracket is ① = 3) → clue chip 2 `ab+bc+ca = -3`. L6 `a^2+b^2+c^2 = 0^2 - 2(-3) = 6` → clue chip `a^2+b^2+c^2 = 6`.
- **sol1-abc** (lines 0–4): L0 sum rows: `(a^3+b^3+c^3) - 3(a+b+c) = 3k` then `a^3+b^3+c^3 - 3·0 = 3k` → `a^3+b^3+c^3 = 3k`. L1 fact card: "if a+b+c = 0, then a^3+b^3+c^3 = 3abc". L2 `c = -a-b`: `a^3+b^3-(a+b)^3 = -3ab(a+b)` (show the expansion `(a+b)^3 = a^3+3a^2b+3ab^2+b^3` small above). L3 `-(a+b) = c` → `= 3abc`. L4 `3abc = 3k` → clue chip `abc = k`, note "k ≠ 0 (none of a, b, c is 0)".
- **sol1-fifth** (lines 0–5): L0 `a^3 = 3a + k`. L1 `a^5 = a^2·a^3 = a^2(3a+k)`. L2 `= 3a^3 + ka^2` (+ "same for b, c"). L3 `Σ a^5 = 3(3k) + k(6) = 15k` (the 3k and 6 fly in from the clue chips). L4 `\dfrac{15k}{k}`. L5 reveal **15**, choice E glows green, chime at END of line.
- **sol2-vieta** (lines 0–3, chapter "Solution 2: one cubic, three roots"): graph back. L0 `t^3 - 3t - k = 0`. L1 dots a, b, c pulse: "at most 3 roots". L2 `(t-a)(t-b)(t-c) = t^3 - (a+b+c)t^2 + (ab+bc+ca)t - abc` aligned UNDER `t^3 + 0t^2 - 3t - k` (write the 0t^2 explicitly); match t^2 column → `a+b+c = 0`. L3 match t column → `ab+bc+ca = -3`; constant column → `abc = k`.
- **sol2-ladder** (lines 0–5): a vertical ladder, rungs bottom-up labelled Σ a^0 … Σ a^5. Rule shown at side: `rung n = 3·(rung n-2) + k·(rung n-3)`, with arrows from the two lower rungs on each step. L1 rungs 0,1,2 fill: 3, 0, 6. L2 rung 3: `3·0 + k·3 = 3k`. L3 rung 4: `3·6 + k·0 = 18`. L4 rung 5: `3·3k + k·6 = 15k` → 15 again (soft chime at end). L5 tip card "equal outputs → one equation for all".
- **traps** (lines 0–3): four red trap cards, each with its sum:
  - A −15: "machine a^3 + 3a": then `ab+bc+ca = 3`, squares `-6`, ladder `rung n = -3·(n-2) + k·(n-3)`: `-3·3k + k·(-6) = -15k`.
  - D 9: `Σa^5 = 3·3k` (crossed-out `+ k·6`) `= 9k` → 9.
  - C 5: `\dfrac{15k}{3k} = 5` with "abc ≠ a^3+b^3+c^3 (= 3k)".
  - B −5: `\dfrac{-15k}{3k} = -5` (both slips).
- **variant** (lines 0–2, chapter "Your turn: cube minus six times"): machine relabelled `x^3 - 6x`; L1 `a^3-6a = b^3-6b = c^3-6c`, distinct reals; L2 target `a^4+b^4+c^4 = ?`. (No "nonzero" needed here; do not add it.)
- **try2**: pause card, `Countdown seconds={5}`.
- **variant-answer** (lines 0–4): L0 `a+b+c = 0`, `ab+bc+ca = -6`. L1 `a^2+b^2+c^2 = 0 - 2(-6) = 12`. L2 `a^4 = a·a^3 = a(6a+k) = 6a^2 + ka`. L3 `Σ a^4 = 6·12 + k·0`. L4 **72** reveal + "no k!" tag, chime at end.
- **recap** (lines 0–2): L0 machine + graph: "equal outputs → roots of one cubic". L1 three clue chips (sum 0, pairs −3, product k). L2 ladder icon "trade high powers for low ones"; SignOff on L2 with text "Happy solving!".

## Thumb
Chip "AMC 10 Practice". Hook (96 px): **"3 Inputs, 1 Output"** (shares no word with the title). Figure: the graph (curve y = x^3 - 3x, dashed y = k, three coloured dots a, b, c), big, with the expression `\dfrac{a^5+b^5+c^5}{abc} = ?` beside it. No answer, no choices.

## Title choice
Picked "Find a^5+b^5+c^5 Without Solving | AMC 10 Algebra" (49 chars) over "Fifth Powers With No Numbers Given | AMC 10 Algebra": it names the exact quantity people search for and the promise (never solve for a, b, c).
