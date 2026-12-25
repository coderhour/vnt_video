# 2026-12-25-split-beats-b
Question: `amc_practice_amc10_algebra_template:c1-655` (AMC 10, level 4)
Prompt: How many ordered pairs \((a, b)\) of integers with \(1 \le a \le 10\) and \(1 \le b \le 10\) are there such that at least one integer \(x\) satisfies \(x^2 - ax + b < 0\)?
Choices: A 50, **B 57**, C 59, D 62, E 64. Variant (a 1..8, b 1..12): **40**.
Core trick: rewrite as b < x(a - x): the best whole-number split of a (floor(a^2/4)) must beat b.
Hook pattern: real-world setup (split seven coins into two piles, multiply). It pays off in `sol1-split` line 4 and `sol1-seven`.

Line numbers below count from 1 inside each scene. Colours: a = purple `#7b61ff`, b = green `#0cc281`, traps = red `#ef4343`.

## Global rules
- Never show 57 (outside the plain choice row), 17 + 40 or any row count before its line in `sol1-table`; never mark choice B before line 9.
- Never show the product 12 for the coins before `sol1-seven` line 2 (the intro asks, and doesn't answer).
- Never show 40 as the variant answer before `variant-a` line 4. (40 as "4 rows of 10" in the main solution is fine.)
- Signs: the inequality is strict everywhere. Ties are drawn as hollow red rings / hollow cells, never as filled ones.
- On graphs only integer x values get dots. The curve itself is thin, so "integer x" stays the point.
- The table is by ROWS (one row per a), because the narration says "rows".

## Scenes
**intro**: 7 gold coins in one line from frame 0, "? × ?" under them. L1: they part into a pile of 2 and a pile of 5 (labels 2 and 5, no product). L2: the coins hop on to 1 and 6, then back to 2 and 5, coin by coin; "biggest product = ?". Never stop on 3 and 4.

**question**: the full card is up from the first frame of the scene: "a and b are integers from 1 to 10", "How many ordered pairs (a, b) let at least one integer x satisfy", large `x^2 - ax + b < 0`, and the 5 choices. L1 marks the range, L2 marks "ordered pairs" and "at least one integer x", L3 marks the inequality, L4 pops the choices one by one.

**asked**: L1: two chips `(3, 1)` and `(1, 3)` with a "≠" between them, a in purple, b in green. L2: "count pairs (a, b)" with a check, "count x's" crossed out; mark "at least one integer x".

**try1**: the question and choices stay visible, `<Countdown seconds={5}>`.

**sol1-split** (one row per line, terms travel):
- L1: `x^2 - ax + b < 0` then `b < ax - x^2`. L2: `b < x(a - x)`. L3: brace under x and (a − x): `x + (a - x) = a`.
- L4: a bar of a coins cut into two piles labelled `x` and `a - x`. L5: "product > b → x works".
- L6: two small rows: `x < 0`: negative × positive < 0; `x > a`: positive × negative < 0; and `b ≥ 1`, so both are crossed out.

**sol1-seven**: 7 coins; the divider steps coin to coin (never between), products build in a list.
- L1: `1 × 6 = 6`, `2 × 5 = 10`. L2: `3 × 4 = 12` (highlight, it's the intro's answer). L3: `4 × 3 = 12`, `5 × 2 = 10`, `6 × 1 = 6` fade in greyed.
- L4: ring round 12, "best product". L5: b tiles 1–10, all turn green, "12 > b" and "a = 7 → 10 pairs".

**sol1-table**: table with columns `a`, `best split`, `best product`, ten small cells for b = 1..10 (numbered in the header), `pairs`. Ten rows of 62 px, y from 200 to 820, digits ≥ 48 px. Rows appear on their line:

| a | split | best | green b cells | pairs |
|---|---|---|---|---|
| 1 | 0 × 1 | 0 | none | 0 |
| 2 | 1 × 1 | 1 | none (hollow tie at 1) | 0 |
| 3 | 1 × 2 | 2 | 1 | 1 |
| 4 | 2 × 2 | 4 | 1–3 | 3 |
| 5 | 2 × 3 | 6 | 1–5 | 5 |
| 6 | 3 × 3 | 9 | 1–8 | 8 |
| 7 | 3 × 4 | 12 | 1–10 | 10 |
| 8 | 4 × 4 | 16 | 1–10 | 10 |
| 9 | 4 × 5 | 20 | 1–10 | 10 |
| 10 | 5 × 5 | 25 | 1–10 | 10 |

- L1 row 1 (its 0 in `pairs` waits for L2), L2 row 2 and both zeros, L3–L6 rows 3–6, L7 rows 7–10 (quick stagger). L8, right of the table: `1 + 3 + 5 + 8 = 17`, `4 × 10 = 40`. L9: `17 + 40 = 57`, Answer badge B, chime at the end of the line, confetti.

**sol2-square**: left: graph, right: equation rows.
- Graph of a = 4, b = 3 (label it `a = 4, b = 3`): dots (0, 3), (1, 0), (2, −1), (3, 0), (4, 3). Zone y < 0 lightly shaded green.
- L1 `y = x^2 - ax + b` and the curve draws. L2 shading, and the dot (2, −1) pulses.
- L3 `y = (x - \dfrac{a}{2})^2 + b - \dfrac{a^2}{4}`, with the in-between row `x^2 - ax + \dfrac{a^2}{4} + b - \dfrac{a^2}{4}` first. L4: `(\ldots)^2 \ge 0`, and the axis line x = a/2 (here x = 2) through the bottom.

**sol2-parity**: two graphs side by side, same scale (1 unit ≥ 180 px both ways so the quarter gap is visible; crop at y = 1.5).
- L1, left, "a even": a = 4, b = 3, bottom (2, −1) is a filled dot. Row: lowest = `b - a^2/4`.
- L2, right, "a odd": a = 5, b = 5, bottom (2.5, −1.25) is a small hollow diamond (not an integer x); filled dots (2, −1) and (3, −1); horizontal ½ arrows from x = 2.5 to each.
- L3: `(\tfrac12)^2 = \tfrac14`, vertical ¼ bracket between y = −1.25 and y = −1.
- L4: `b - \dfrac{5^2}{4} = b - 6\tfrac14` at the diamond, then `b - 6\tfrac14 + \tfrac14 = b - 6` at the two dots. L5: `b - 6 < 0`, so `b < 6`: tiles 1–5 green; a mini table of a → floor values 0, 1, 2, 4, 6, 9, 12, 16, 20, 25 "same as best products". L6: 57 badge; the link `x(a - x) \le \dfrac{a^2}{4}`, equal parts = the bottom of the U.

**traps** (cards; the active one is big):
- L1 card C 59: "any real x": rows give 0, 0, 2, 3, 6, 8, 10, 10, 10, 10 (a = 3 and a = 5 have one extra each, in red).
- L2: graph of `x^2 - 3x + 2`: zeros exactly at (1, 0) and (2, 0), bottom (1.5, −0.25), 1 unit ≥ 300 px. Shade only between 1 and 2; "no integer here". Dots at 1 and 2 are hollow red (they sit ON zero).
- L3: the same picture for `x^2 - 5x + 6`: zeros at 2 and 3, bottom (2.5, −0.25). Sum `57 + 2 = 59`.
- L4 card D 62: tie pairs (2, 1), (3, 2), (4, 4), (5, 6), (6, 9), `57 + 5 = 62`, `0 < 0` struck through.
- L5 card E 64: `64 > 62`. L6 card A 50: `40 + 17 > 50`.

**variant-q**: "1 ≤ a ≤ 8, 1 ≤ b ≤ 12" (changed numbers highlighted), `x^2 - ax + b < 0`, "at least one integer x". No choices, no hint of the ranges' sum.

**try2**: the variant stays visible, `<Countdown seconds={5}>`.

**variant-a**: the same table with 8 rows and 12 b cells. L1 rows 1–6 (0, 0, 1, 3, 5, 8). L2 row 7: 3 × 4 = 12, cells 1–11 green, 12 a hollow red tie, count 11. L3 row 8: 4 × 4 = 16, all 12 green. L4: `1 + 3 + 5 + 8 + 11 + 12 = 40`, badge, chime.

**recap**: L1: `x^2 - ax + b < 0` turns into `b < x(a - x)`, with coins split evenly. L2: "best product > b" check, "= b" red cross. L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />` (0-based index = last line).

## Title + thumb pairs
1. **"100 Pairs: How Many Dip Below 0? | AMC 10 Inequalities" + "Think it's 59?"** (chosen)
2. "Split 7 Coins, Crack a Quadratic | AMC 10 Algebra" + "Beat b?"
3. "One Integer Under the Curve | AMC 10 Quadratics" + "Does it count?"
4. "Does This Curve Dip Low Enough? | AMC 10 Algebra" + "No integer here!"
5. "x² − ax + b < 0: Count the Pairs | AMC 10 Algebra" + "59? Look again!"

1 beats 3 because its hook has a number and asks the whole question, and the thumb names the real trap (any real x).

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think it's" / "59?" (59 in red). Figure, big: the curve `x^2 - 3x + 2` crossing the axis at 1 and 2, its tiny dip shaded red with a "?" below it, axis ticks labelled 1 and 2. Never 57, no choice row.
