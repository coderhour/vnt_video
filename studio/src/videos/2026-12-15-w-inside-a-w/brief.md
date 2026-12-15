# Builder brief: 2026-12-15-w-inside-a-w

Question `amc_practice_amc10_mock_test_template:c3-003` (AMC 10, level 5). f(x) = |2x² − 12x + 11|. For how many integers k
does f(f(x)) = k have at least 6 distinct real solutions? Choices A 8, B 10, C 11, **D 12** (correct_index 3), E 25.
Answer: k = 0, 1, …, 11. Variant: f(x) = |x² − 10x + 14| → **15** (k = 0…14).
`verify.py` (≈4 s) asserts everything below: exact sympy root counts of all four sign-case quartics for k = −3…30, the
layer method, a numeric scan, every root y quoted here, the trap counts and the variant.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Hook pattern: **trap-first** ("The tempting answer here is eleven. It's wrong." — 11 = choice C, dropping one end, k = 11).
Sign-off: "Now go try the variant again without me!" → `<SignOff start={at('recap', 2, 0.1)} text="Try the variant without me!" />`.
58 narration lines.

## Title / thumb (chosen)
- Title: `f(f(x)) = k: When Are There 6 Solutions? | AMC 10 Functions` (59 chars).
- Thumb hook: **"Think It's 11?"** ("11" in red `#ef4343`). Shares no word with the title.
- Pairs considered: (1) "f(f(x)) = k: When Are There 6 Solutions?" / "Think It's 11?"; (2) "Think It's 11? f(f(x)) = k" / "One Sneaky k";
  (3) "A W Inside a W: How Many k?" / "Think It's 11?" (too close to sibling "At Least 3 Solutions: How Many k?");
  (4) "Nested Absolute Value: At Least 6 Roots" / "Count the k's"; (5) "Not 11! The k That Gives Exactly 6" / "Watch y = 0"
  (half gives the answer's mechanism). (1) wins over (2): it carries the literal search term f(f(x)) plus "6 Solutions",
  and the trap lives on the thumb instead of being spent in the title.

## Global rules
- **Never show 12 as the answer (or highlight choice D) before `sol1-sweep` line 9.** In the sweep, show a k-chip row with ✓/✗
  per k but NO running total until line 9. Never show 15 before `variant-answer` line 2.
- Never show the k = 11 analysis (y = 0 and y = 6) before `sol1-sweep` line 6.
- The intro may show "11" crossed out in red (the hook says it is wrong). It must not show 12.
- Maths-style coordinate plane, y up (like `2026-10-29-triangle-in-square`). x and y scales differ: always draw tick labels
  so the W's proportions aren't read as true.
- Colours: W curve primary `#0cc281`; level line / k line secondary `#7b61ff`; "green zone" (0 < y < 7 on the input axis)
  success `#21c45d` band; y = 0 wall + forbidden region grey hatch; traps `#ef4343`; the y = 0 hit at k = 11 in gold/amber.
- Name the inner variable **y** everywhere (spoken "y"). In layer 2 the HORIZONTAL axis is y (input of the outer f),
  the vertical axis is k. Label the axes on screen ("y", "f(y)") so the switch from x to y is visible.
- Math ≥ 48 px; `\dfrac` for (7+k)/2; doubled backslashes in JS strings.

## The function (shared by every graph; compute from the formula, as in verify.py)
f(x) = |2(x−3)² − 7|. Key points: zeros 3 ± √3.5 ≈ 1.129, 4.871; bump top (3, 7); f(0) = 11; f(6) = 11; f(7) = 25;
arms reach height 13 at x = 3 ± √10 ≈ −0.162, 6.162.

## Scenes

### intro (2 lines, ≤ 8 s) — figure on screen from frame 0
- W graph (window x ∈ [−0.6, 6.6], height 0…13), the equation `f(f(x)) = k` and "at least 6 solutions?" small heading.
- Line 0: big "11" drops in; line 0 end: red cross over it. Line 1: a purple dashed horizontal line labelled "k" slides up
  and down once (no numbers on it).

### question (4 lines)
- Full question card by ~8 s: `f(x) = |2x^2 - 12x + 11|`, "For how many integers k does f(f(x)) = k have at least 6 distinct
  real solutions?", choice row A 8 · B 10 · C 11 · D 12 · E 25 (line 3, chips appear one by one with "Choice A…").
- Line 0 "Hi, I'm Vantee." — shared name clip.

### asked (2 lines)
- Line 0: highlight "integers k" and `f(f(x)) = k`. Line 1: highlight "at least 6" and restate as a chip "≥ 6 different x's".

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, question still visible.

### sol1-shape (chapter "Solution 1: count in layers")
- Line 0: row `2x^2 - 12x + 11`. Line 1: in-between rows on screen (the voice skips them):
  `= 2(x^2 - 6x) + 11` → `= 2(x-3)^2 - 18 + 11` → `= 2(x-3)^2 - 7`.
- Line 2: graph the plain parabola 2(x−3)² − 7 (dip to (3, −7), dashed), then animate the part below the x-axis
  reflecting up (between x = 1.129 and 4.871) → the W. Label the bump "7" at (3, 7) and the vertex brace "7 high".

### sol1-layer1 — how many x's for f(x) = y (the table builds on the right)
- Window x ∈ [−0.6, 6.6], height −1…13. A horizontal purple line labelled "y" STEPS between sample heights (no smooth tween
  through 7 or 0 while a count is shown; dots pop at the intersections, a "hits" counter beside it):
  - line 1: height 4 → hits x = 3 ± √5.5 ≈ 0.655, 5.345 and 3 ± √1.5 ≈ 1.775, 4.225 → **4**. Table row "0 < y < 7 → 4".
  - line 2: height 7 → x = 3 − √7 ≈ 0.354, 3 (the bump top, touch), 3 + √7 ≈ 5.646 → **3**. Row "y = 7 → 3".
  - line 3: height 10 → x = 3 ± √8.5 ≈ 0.085, 5.915 → **2**. Row "y > 7 → 2".
  - line 4: height 0 → the two bottom tips x ≈ 1.129, 4.871 → **2**. Row "y = 0 → 2"; then line at −1 with no dots, row "y < 0 → 0".
- Keep the finished table (5 rows) as a small panel for the next scenes.

### sol1-layer2
- Line 0: the chain `x → f → y → f → k` as three boxes with arrows; `y = f(x)`.
- Line 1: `f(y) = k`; then a stamp "y ≥ 0" (because f is an absolute value).
- Line 2: new graph: HORIZONTAL axis **y**, window y ∈ [−1.5, 7.5], vertical axis f(y) 0…13. Same W shape (same formula,
  input renamed). The part left of y = 0 fades to grey with a hatched "forbidden" region and a solid vertical wall at y = 0.
- Line 3: dot at (0, 11) labelled "f(0) = 11".

### sol1-sweep — the main visual
- Line 0: colour the horizontal (y) axis by what each y brings (from the layer-1 table): dot at y = 0 "×2"; green band
  0 < y < 7 "×4"; tick at y = 7 "×3"; orange band y > 7 "×2" (only 7…7.5 visible; say nothing about it).
- Line 1: horizontal purple line "k" appears at height 0. Under the graph: a row of k chips 0 1 2 … 12 (grey).
  A negative-k note: brief ghost line at −1 with "no hits" (f(f(x)) is never negative).
- Step the k line integer to integer (snap, no smooth tween); at each stop drop dots on the graph at the roots y, drop
  vertical stems to the y-axis, and show the sum on a card "4 + 4 = 8" etc. Chip turns green ✓ (≥ 6) or red ✗:
  - line 2: k = 0 → y = 3 ± √3.5 ≈ 1.129, 4.871 → card **4 + 4 = 8** ✓.
  - line 3: k = 1…6, step through each; at k = 3 freeze: y = 3 ± √5 ≈ 0.764, 5.236 and 3 ± √2 ≈ 1.586, 4.414 →
    card **4 + 4 + 4 + 4 = 16** ✓ (chips 1–6 ✓).
  - line 4: k = 7 → y = 3 − √7 ≈ 0.354, 3 (bump top), 3 + √7 ≈ 5.646 → **4 + 4 + 4 = 12** ✓.
  - line 5: k = 8, 9, 10 → y = 3 ± √((7+k)/2): k = 8: 0.261, 5.739; k = 9: 0.172, 5.828; k = 10: 0.085, 5.915 → **4 + 4 = 8** ✓.
    The bump is now below the line (show it). The left dot creeps toward the wall.
  - line 6: k = 11 → left dot lands ON the wall at y = 0 (gold ring pulse); right dot at y = 6.
  - line 7: card **2 + 4 = 6** ✓ (the "2" in gold from the y = 0 "×2" label, "≥ 6" tick).
  - line 8: k = 12 → left root 3 − √9.5 ≈ −0.08 would sit in the hatched forbidden region: draw it hollow grey with ✗;
    right dot y = 3 + √9.5 ≈ 6.082 → card **4** ✗ (chip 12 red). Optional faint note "12 to 24: 4 · 25: 3 · above: 2".
  - line 9: chips 0–11 bracketed → **12** (the one strong motion beat + chime at the END of the line); choice D lights up.

### sol2 (chapter "Solution 2: the wall at zero") — equation rows on the left, small y-axis strip on the right
- l1: `2(y-3)^2 - 7 = k` or `= -k`. l2: `y = 3 \pm \sqrt{\dfrac{7+k}{2}}` labelled "outer pair", and
  `y = 3 \pm \sqrt{\dfrac{7-k}{2}}` labelled "inner pair (k ≤ 7)".
- l3: `k \le 7:\ \sqrt{\dfrac{7+k}{2}} \le \sqrt 7` → `3-\sqrt7 \le y \le 3+\sqrt7` with "≈ 0.35 … 5.65" in small grey (never spoken).
  On the strip, that interval sits inside the green 0…7 band.
- l4: "×4 each, at least 2 y's → ≥ 8" ✓ for k = 0…7.
- l5: `3+\sqrt{\dfrac{7+k}{2}} < 7 \iff \dfrac{7+k}{2} < 16 \iff k < 25`.
- l6: the wall: `3-\sqrt{\dfrac{7+k}{2}} \ge 0 \iff \sqrt{\dfrac{7+k}{2}} \le 3`.
- l7: `\dfrac{7+k}{2} \le 9 \iff k \le 11`.
- l8: `k = 11:\ y = 3 \pm 3 = 0,\ 6` → `2 + 4 = 6` ✓.
- l9: `0, 1, \dots, 11` → **12**, choice D (chime at line end). l10: card "Pick this when you need the exact cut-off".

### traps (chapter "Common traps") — one red card per choice, each with its count
- A 8: chips 0…7 (8 chips) → then chips 8, 9, 10, 11 flash green with "8, 8, 8, 6 solutions" (line 1).
- B 10: chips 1…10 → line 3: chip 0 "8 solutions", chip 11 "exactly 6" both green.
- C 11: chips 1…11 or 0…10 (show both rows small) → "≥ 6 includes 6".
- E 25: chips 1…25 with "f(7) = 25" → line 6: chips 12…25 red "one y → at most 4".

### variant (chapter "Your turn: a variant") + try2 (pause, hold 5, `<Countdown seconds={5}>`)
- Card: `f(x) = |x^2 - 10x + 14|` (call it f on screen too, as the voice does; "new f" tag), "how many integers k give f(f(x)) = k at least 6 real solutions?".
  Keep it visible during the pause.

### variant-answer
- l0: `x^2 - 10x + 14 = (x-5)^2 - 11`; small W, bump (5, 11), zeros 5 ± √11 ≈ 1.683, 8.317, green band 0 < y < 11.
- l1: dot (0, 14) "f(0) = 14"; k = 14 line: y = 5 ± √(11+14) = 5 ± 5 = 0, 10 → **2 + 4 = 6** ✓.
- l2: k = 15 left root below 0 ✗ → chips 0…14 → **15** (chime at line end).

### recap (chapter "Recap")
- l0 card: "1. Count how many x's each inner value y brings (4 / 3 / 2 table)". l1: "2. Find the y's; throw out any f can't output (y < 0)".
- l2: `SignOff`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook 96 px: **"Think It's 11?"** with "11" in red.
- Figure: the big W (window x ∈ [−0.4, 6.4], height 0…13, thick green stroke), a purple dashed horizontal line at height
  ≈ 9.5 labelled "k" and a KaTeX `f(f(x)) = k` label ≥ 48 px in a free corner. No answer, no chips, no captions.
