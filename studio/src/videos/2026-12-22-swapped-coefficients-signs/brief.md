# Builder brief: 2026-12-22-swapped-coefficients-signs

Question `amc_practice_amc10_algebra_template:c6-105` (AMC 10, level 4). Integers 1 ≤ a, b ≤ 20. System
ax + by = 1, bx + ay = 2. Count ordered pairs (a, b) with a solution x ≥ 0, y ≥ 0.
Choices A 180, **B 200** (correct_index 1), C 220, D 380, E 400. Answer = 100 pairs with a ≥ 2b + 100 with b ≥ 2a.
Variant: ax + by = 1, bx + ay = 3, same range → a ≥ 3b or b ≥ 3a → 18+15+12+9+6+3 = 63, ×2 = **126**.
`verify.py` asserts every number below. 59 narration lines.
Hook pattern: real-world setup (two friends pick numbers). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).
Title: "ax + by = 1, bx + ay = 2: How Many Pairs? | AMC 10 Algebra". **Thumb hook: "Never Negative?"**
(beat the runner-up "Think It's 380? Check the Signs" because the equation itself is the search term a kid types, and the
thumb hook carries the sign trap without repeating a title word).

## Global rules
- Never show 200 as the answer (outside the A–E choice row) before `sol1-count` line 8. Never show "100" as a group
  count before `sol1-count` line 5.
- The middle wedge of the grid (pairs where a solution exists but one value is negative) has 180 dots: a coincidence
  with choice A. **Never label or count the wedge.**
- Colours: a = primary green `#0cc281`, b = secondary purple `#7b61ff` everywhere (equations, grid axes). Negative /
  excluded = error red `#ef4343`; working pairs = success green `#21c45d` dots.
- Choice lines: show the A–E choice row (KaTeX) under the question card during `question` lines 5–6.
- Every fraction with `\dfrac`, ≥ 48 px.

## Figure: the (a, b) dot grid (used in sol1-count, traps, sol2 end, variant-answer)
Math plane, y up. a on the horizontal axis 1..20, b on the vertical axis 1..20. Dot spacing 36 px:
screen x = 140 + 36(a − 1) (a = 20 → 824), screen y = 800 − 36(b − 1) (b = 20 → 116). Axis labels "a" (green) under
the axis at (850, 840), "b" (purple) at (100, 100); tick numbers 1, 10, 20 only, at 48 px.
Right panel x ≥ 920 for equations / counters.
- Diagonal a = b: 20 dots drawn as small red crosses (no solution).
- Region a ≥ 2b: dots on or below the line b = a/2 (line from (2, 1) to (20, 10)): green. Columns of the count are rows of
  constant b: b = 1 row has a = 2..20 (19 dots), b = 2 row a = 4..20 (17), …, b = 10 row only a = 20 (1).
- Region b ≥ 2a: mirror image across the diagonal, on or above b = 2a (line (1, 2) to (10, 20)): purple-tinted green.
- Other dots: light grey. The two boundary lines b = a/2 and b = 2a are drawn dashed; they are not perpendicular and
  are symmetric about the diagonal, which is true and fine.

## Scenes
- **intro** (figure from frame 0): two kid avatars (simple circles) each holding a number card, card faces "a" and "b",
  plus a 1–20 strip. Line 2: the two equations slide in, x and y with a "≥ 0 ?" tag. No choices yet.
- **question**: full question card (KaTeX) by ~8 s: "1 ≤ a ≤ 20, 1 ≤ b ≤ 20", `ax + by = 1`, `bx + ay = 2`, "x ≥ 0 and y ≥ 0".
  Lines 5–6: the choice row A 180, B 200, C 220, D 380, E 400.
- **asked**: line 1 "20 × 20 = 400 pairs" chip (faint 20×20 dot grid, all grey). Line 2: "solve → x, y → both ≥ 0? → count"
  pipeline of three small boxes; Mark highlight on "x ≥ 0 and y ≥ 0" in the card.
- **try1**: pause card, Countdown seconds={5}, question visible.
- **sol1-solve** (equation rows on the right, max one idea per row):
  - L2: row1 `a·(ax + by = 1) → a²x + aby = a`, row2 `b·(bx + ay = 2) → b²x + aby = 2b`; the `aby` terms highlighted.
  - L3: subtract row → `(a² − b²)x = a − 2b`, `aby` terms struck with `\cancel` (both).
  - L4: `(a² − b²)y = 2a − b` (show small in-between rows: `b·(ax+by=1) → abx + b²y = b`, `a·(bx+ay=2) → abx + a²y = 2a`).
  - L5–6: red box "a = b": `a(x + y) = 1` and `a(x + y) = 2` side by side, big red ✗, "20 pairs out".
  - L7: `x = \dfrac{a − 2b}{a² − b²}`, `y = \dfrac{2a − b}{a² − b²}` boxed; "same bottom" underline on both denominators.
- **sol1-signs**: two case columns. L1–2 "Case 1: a > b": bottom "+", tops `2a − b > 0` ✓ (grey "automatic"),
  `a − 2b ≥ 0` → **a ≥ 2b** (green box). L3–4 "Case 2: b > a": bottom "−", `a − 2b < 0` automatic, `2a − b ≤ 0` → **b ≥ 2a**.
  L5: test card (5, 2): `5 ≥ 4` ✓, `x = \dfrac{1}{21}`, `y = \dfrac{8}{21}` both green. L6: test card (3, 2): `3 < 4`,
  `x = −\dfrac{1}{5}` in red (y = 4/5 shown small grey).
- **sol1-count**: L1 build the grid (all grey), crosses on the diagonal. L2 light the b = 1 row a = 2..20 one sweep, counter
  "19". L3 b = 2 row, "17", note "−2 each step". L4 rows b = 3..10 fill row by row (step, not tween), counter list
  19, 17, 15, 13, 11, 9, 7, 5, 3, 1 on the right. L5 arcs pairing 19+1, 17+3, 15+5, 13+7, 11+9 → "5 × 20 = 100".
  L6 mirror region fills (purple tint) "+100". L7 the two regions shown never touching: "a ≥ 2b and b ≥ 2a → a ≥ 4a ✗".
  L8 Answer badge "200" (choice B) with chime at end of line; Confetti optional.
- **sol2**: L1 the two equations stacked, swap arrows a ↔ b. L2 add row `(a + b)(x + y) = 3`. L3 subtract row
  `(a − b)(x − y) = −1`. L4 `x + y = \dfrac{3}{a + b} > 0`. L5–7 number-line picture: a "total" bar of length T and a "gap"
  bar G; the two numbers are (T + G)/2 and (T − G)/2, the smaller = (T − |G|)/2, label "smaller = (total − |gap|) ÷ 2";
  show it going negative when the gap bar sticks out past the total bar. L8 `|x − y| = \dfrac{1}{|a − b|} \le \dfrac{3}{a + b}`.
  L9 `a + b \le 3|a − b|`. L10 `a + b \le 3a − 3b \Rightarrow a \ge 2b` + "Same rule!" pill. L11 small card "swapped
  coefficients → add & subtract".
- **traps** (trap cards, red border, sums on the card):
  - L1–3 card A 180: grid with the 20 boundary dots (a = 2b: (2,1),(4,2)…(20,10); b = 2a: (1,2)…(10,20)) flashing red;
    example (2, 1) → `x = 0, y = 1` with "0 is allowed ✓"; sum `200 − 20 = 180`.
  - L4 card C 220: `200 + 20 = 220`, diagonal crosses highlighted, "no solution".
  - L5 card D 380: `400 − 20 = 380`, "no sign check".
  - L6 card E 400: `20 × 20 = 400`, "no checks at all".
- **variant**: card `ax + by = 1`, `bx + ay = 3`, `1 ≤ a, b ≤ 20`, "How many pairs?".
- **try2**: pause card, Countdown seconds={5}.
- **variant-answer**: L1 `x + y = \dfrac{4}{a + b}`, `|x − y| = \dfrac{2}{|a − b|}`. L2 `a + b \le 2|a − b| \Rightarrow a \ge 3b`
  or `b ≥ 3a`. L3 grid with the line b = a/3; rows b = 1..6 fill: 18, 15, 12, 9, 6, 3. L4 `63 × 2 = 126` answer badge (chime).
- **recap**: key-idea card: "Swapped coefficients? Add and subtract." then `x + y` and `x − y` with "both ≥ 0 ⇔ |gap| ≤ total".
  Last line `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Never Negative?" at 96 px (dark text, "Negative" in red). Figure: the two equations very
large, stacked, `ax + by = 1` over `bx + ay = 2`, a in green and b in purple, with two curved arrows showing a and b
trading places between the lines; a small "1 ≤ a, b ≤ 20" chip under them and "x, y ≥ 0 ?" tag. No grid shading, no
numbers 100/200, no choice row.
