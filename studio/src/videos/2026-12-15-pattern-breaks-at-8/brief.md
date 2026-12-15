# Builder brief: 2026-12-15-pattern-breaks-at-8

Question `amc_practice_amc10_algebra_template:c3-009` (AMC 10, level 5): P has degree at most 5, P(k) = 1/k for k = 1..6; P(8)?
Choices A −7/8, **B −3/4** (correct_index 1), C 1/8, D 3/4, E 1.
Variant: degree at most 4, P(k) = 1/k for k = 1..5, find P(6) = **1/3**.
`verify.py` asserts every number below (both difference tables, c = −1/720, 5040, every trap value, the variant).
App-first (`"mp4": "pending"`): build the scenes and stills, but do NOT render video.mp4.
60 narration lines. `caption_digits: true` (captions show digits; voice reads words).

Hook pattern: trap-first ("The tempting answer is one over eight. It's wrong."), as assigned.
Sign-off: "Keep exploring!" → `<SignOff text="Keep exploring!" />` on recap line 3 (index 2).

## Packaging
- Title (52 chars): **Think P(8) Is 1/8? Nope! | AMC 10 Polynomial Problem**
- Thumb hook: **"Pattern Breaks?"** (no word shared with the title).
- Pairs considered:
  1. "Think P(8) Is 1/8? Nope! | AMC 10 Polynomial Problem" / "Pattern Breaks?"  ← chosen
  2. "P(k) = 1/k for k = 1 to 6: Find P(8) | AMC 10 Polynomials" / "Not 1/8!" (no hook, reads like homework)
  3. "The 1/k Pattern Breaks at 7 | AMC 10 Polynomials" / "Trust It?" (gives away P(7) = 0, the solution's aha)
  4. "A Polynomial That Copies 1/x Six Times | AMC 10 Algebra" / "Then What?" (vague thumb)
  5. "Six Points Say 1/k. What Is P(8)? | AMC 10 Algebra" / "Just 1/8?" (weaker hook than naming the trap)
  Why #1 beat #2: it leads with the real trap (1/8) in the problem's own symbols and ends in the words a parent types
  ("AMC 10 polynomial problem"); the thumb adds the promise (the pattern breaks) without repeating a word.
- Query test: "AMC 10 polynomial problem", "P(k) = 1/k polynomial find P(8)", "polynomial interpolation trick": key words are in
  the title or description lines 1–3.

## Global rules
- Line numbers in this brief are 0-based within each scene (`at(scene, i, t)`).
- Never show a P value past x = 6 before `sol1-extend` line 3 (P(7) = 0), and never −45, −45/60 or −3/4 before
  `sol1-extend` line 6 / 7 / 8. Choice B is not highlighted before `sol1-extend` line 9 ("The answer is B!", chime at the END
  of that line).
- Never draw the real polynomial curve past x = 6 before `sol1-extend` line 4 (and past x = 7 before line 9). In intro/question/asked only the six dots and
  a faint dashed y = 1/x curve (labelled "y = 1/x") are drawn, plus a "?" at x = 8.
- Every number the voice says is on screen at that moment (the table cells appear as they are read).
- Use `\dfrac` for every fraction; ≥ 48 px everywhere, including choice chips and table cells.

## Shared figure: the graph (maths plane, y up)
- Plot window: x ∈ [0, 8.6], y ∈ [−0.9, 1.2]. Suggested pixel map (left stage, question card on the right):
  x px = 120 + 105·x (x = 8 at 960), y px = 520 − 300·y (y = 1 at 220, y = 0 at 520, y = −0.75 at 745). The x-axis is
  equal-spaced and the y-scale is uniform, so nothing is distorted. Keep the stage above y ≈ 860 (captions).
- Dots (green #0cc281): (1, 1), (2, 1/2), (3, 1/3), (4, 1/4), (5, 1/5), (6, 1/6), labelled 1, ½, ⅓, ¼, ⅕, ⅙ above-right.
- Dashed grey y = 1/x for x ∈ [0.8, 8.5] (it passes 1/8 at x = 8: that is the trap, mark it with a small red "1/8?" tag in
  intro only).
- Real P(x) (purple #7b61ff), from verify.py samples (draw it from the formula P(x) = (1 + Q(x))/x,
  Q(x) = −(x−1)(x−2)(x−3)(x−4)(x−5)(x−6)/720, for x ≥ 0.6): it hugs 1/x up to 6, then P(6.5) ≈ 0.119, P(7) = 0,
  P(7.5) ≈ −0.258, P(8) = −0.75. Clip both curves to the plot window (they rise past y = 1.2 near x = 0.8).

## Scenes
- **intro** (≤ 8 s): graph with the six dots + dashed 1/x + a big "?" at x = 8 from frame 0. Line 0: red "1/8?" tag at
  (8, 1/8) with a red ✗ stamp at the end of "It's wrong". Line 1: small wobble/crack icon on the dashed curve past x = 6
  (no real curve yet).
- **question**: question card on the right: "P(x) has degree ≤ 5", "P(k) = 1/k for k = 1, 2, 3, 4, 5, 6", "P(8) = ?"
  (each row appears on its line), then the 5 choice chips (A −7/8, B −3/4, C 1/8, D 3/4, E 1) on lines 3–4. Full question
  on screen by about 8–10 s. Line 5 is the shared name line (no visual change).
- **asked**: line 0: the six dots pulse one by one as "one … six" is said; line 1: "P = polynomial" vs "1/x ≠ polynomial"
  chips, and the "?" at x = 8 glows (goal).
- **try1**: PauseCard, `<Countdown seconds={5}>`, question still visible.
- **sol1-idea**: small difference table for squares: row 1, 4, 9, 16, 25 (line 1), row 3, 5, 7, 9 with little "−" brackets
  between neighbours (line 2), row 2, 2, 2 highlighted green as constant (line 3). Line 4: two chips "degree 2 → row 2
  constant", "degree ≤ 5 → row 5 constant".
- **sol1-table**: main table, cells staggered (each difference sits between the two cells above it). Columns x = 1..6, with
  space reserved for x = 7 and 8 (8 columns × ~165 px; check the right edge < 1880). Header row "x: 1 2 3 4 5 6".
  Line 0: "× 60" badge. Line 1: row 0 = 60, 30, 20, 15, 12, 10 (show "60·P(k)" label). Lines 2–5 fill rows 1–5:
  −30, −10, −5, −3, −2 / 20, 5, 2, 1 / −15, −3, −1 / 12, 2 / −10. Line 6: the −10 circled green ("constant").
- **sol1-extend**: line 0: a second −10 appears in row 5 (green, x = 7 column). Lines 1–3: the new column fills bottom-up,
  each cell with its small sum beside it: 2 + (−10) = −8; −1 + (−8) = −9; 1 + (−9) = −8; −2 + (−8) = −10; 10 + (−10) = 0.
  Line 3: "60·P(7) = 0". Line 4: on a small inset graph (or the graph returning) a purple dot at (7, 0) next to the grey 1/x at
  (7, 1/7): the gap is the aha; now draw the purple P curve from 0.6 to 7. Lines 5–6: x = 8 column: −10; −8 + (−10) = −18;
  −9 + (−18) = −27; −8 + (−27) = −35; −10 + (−35) = −45; 0 + (−45) = −45 (the line-6 voice reads −27, −35, −45: show each sum).
  Line 7: "60·P(8) = −45". Line 8: row "P(8) = −45/60 = −3/4". Line 9: Answer badge "B: −3/4" + chime at line end; extend the
  purple curve to (8, −3/4) here.
- **sol2-q**: line 0: rows "k · P(k) = k · 1/k = 1" for k = 1..6 (compact list). Line 1: "x·P(x) − 1 = 0 at x = 1, …, 6".
  Line 2: "Q(x) = x·P(x) − 1", "degree ≤ 6", "6 roots". Line 3–4: "Q(x) = c(x−1)(x−2)(x−3)(x−4)(x−5)(x−6)", each factor
  dropping in as a root is mentioned (one row, check width; split into two rows if needed).
- **sol2-c**: line 0: "Q(0) = 0·P(0) − 1 = −1". Line 1: "(−1)(−2)(−3)(−4)(−5)(−6) = 720" (six negatives, sign badge "+").
  Line 2: "720c = −1 → c = −1/720".
- **sol2-eight**: line 0: "(8−1)(8−2)…(8−6) = 7·6·5·4·3·2 = 5040". Line 1: "Q(8) = 5040 · (−1/720) = −7". Line 2:
  "8P(8) − 1 = −7 → 8P(8) = −6". Line 3: "P(8) = −6/8 = −3/4" + green check "same answer". Line 4: tip card
  "x·P(x) is the same at every known point → use Q(x) = x·P(x) − 1".
- **traps**: four red trap cards, one per line, each with its arithmetic:
  C: "1/8: the 1/x pattern" next to the graph point (8, 1/8) vs (8, −3/4) (both now allowed);
  A: "Q(8)/8 = −7/8 (forgot + 1)";
  E: "c = +1/720 → Q(8) = +7 → P(8) = (7+1)/8 = 1";
  D: "8P(8) = −6 → drop the minus → 6/8 = 3/4". All worded as "what you'd get if".
- **variant**: card "P has degree ≤ 4", "P(k) = 1/k for k = 1, 2, 3, 4, 5", "P(6) = ?" (lines 0–1). No graph needed.
- **try2**: PauseCard `<Countdown seconds={5}>`, the variant card still visible; small hint chip "watch the sign of c".
- **variant-sol**: line 0: "Q(x) = x·P(x) − 1 = c(x−1)(x−2)(x−3)(x−4)(x−5)". Line 1: "(−1)(−2)(−3)(−4)(−5) = −120",
  "−120c = −1 → c = 1/120" (sign flip highlighted: five negatives). Line 2: "5·4·3·2·1 = 120". Line 3: "Q(6) = 120/120 = 1",
  "6P(6) = 2", "P(6) = 1/3" + green answer badge, chime at line end. (Table cross-check, not spoken: ×60 values 60, 30, 20,
  15, 12 extend to 20 → 20/60 = 1/3.)
- **recap**: line 0: rule card "P(k) = 1/k → Q(x) = x·P(x) − 1"; line 1: "roots = your points; x = 0 gives c"; line 2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice"; hook **"Pattern Breaks?"** at 96 px (the word "Breaks?" in red #ef4343).
- Figure: the graph with the six big green dots on y = 1/x (labelled 1, ½, ⅓, ¼, ⅕, ⅙), the dashed 1/x continuing, and a big
  purple "?" at x = 8. No P curve, no −3/4, no choices, no captions.
