# Builder brief: 2026-12-15-geometric-sum-273

Question `amc_practice_amc10_algebra_template:c4-102` (AMC 10, level 5): how many increasing geometric sequences
a, b, c of three positive integers have a + b + c = 273? (Ratio need not be an integer.)
Choices (Tex chips): A 4, B 5, C 7, D 8, E 9. **Answer D = 8** (bank correct_index 3, `verify.py` passes).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet, only for vnt repo").

The 8 sequences (ratio p/q, value p²+pq+q², k = 273 / value):
| p/q | value | k | sequence |
|---|---|---|---|
| 2 | 7 | 39 | 39, 78, 156 |
| 3 | 13 | 21 | 21, 63, 189 |
| 4 | 21 | 13 | 13, 52, 208 |
| 9 | 91 | 3 | 3, 27, 243 |
| 16 | 273 | 1 | 1, 16, 256 |
| 5/2 | 39 | 7 | 28, 70, 175 |
| 6/5 | 91 | 3 | 75, 90, 108 |
| 11/8 | 273 | 1 | 64, 88, 121 |

Packaging
- Title: `How Many Geometric Sequences Sum to 273? | AMC 10 Algebra` (57 chars).
- **Thumb hook: "Think It's 5?"** (5 in red; it is the whole-number-ratio trap, choice B, not the answer).
- Pairs considered: (1) chosen title / "Think It's 5?"; (2) "Sum Is 273: Count the Geometric Sequences" / "Fractions Count!";
  (3) "Think It's 5? Geometric Sequences Summing to 273 | AMC 10" / "? × r × r = 273"; (4) "Three Terms, Sum 273, Any Ratio | AMC 10 Sequences" / "Not Just ×2";
  (5) "a + b + c = 273, Geometric: How Many? | AMC 10 Algebra" / "Ratio 5/2?".
  (1) beat (5): it carries the exact search words "geometric sequences sum" + "AMC 10 Algebra" in plain words, and the
  thumb's trap does not repeat any title word.
- Hook pattern: real-world setup (coin stacks), as assigned.
- Sign-off: "Happy solving!" → `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

Global rules (all line numbers L0, L1… are 0-based within each scene)
- Never show 8 as a count, and never a "×8" / "total 8" counter, before `answer` line 3 (the reveal). The running tally may
  show 5 (end of step 1) and "+3" only on `answer` line 3. Do not show the 8-divisor count (`traps` line 4) before the reveal either:
  in `frac-sum` list the 8 divisors as chips WITHOUT a count.
- Never show the three fraction-ratio sequences 75,90,108 / 64,88,121 before `answer` lines 1–2 (28,70,175 is allowed from `frac-form` line 0).
- The constant 91, 91, 91 appears only in `traps` line 3, struck out in red.
- Ratios on screen as `\dfrac{p}{q}` (≥ 48 px), "× 5/2" arrows as `\times\dfrac{5}{2}`.
- Terms always sorted increasing left to right.

Scenes
- **intro** (frame 0, figure up at once): three coin stacks on a floor line, heights in ratio 1 : 2 : 4 (39, 78, 156 coins:
  draw stack heights proportional, about 80 / 160 / 320 px, coins as stacked ellipses), labels "?" under each, curved
  arrows between stacks labelled "× same". L0: stacks grow in left to right. L1: a total badge "= 273" slides in at right; "How many ways?" pill.
  Do not label the stacks 39/78/156 (keep "?").
- **question**: question card (KaTeX): "increasing geometric sequence a, b, c of positive integers, a + b + c = 273" + "(ratio need not be a whole number)" + choice chips A–E. L2: highlight the ratio note. L3 name line.
- **asked**: L0: `a \xrightarrow{\times r} b \xrightarrow{\times r} c`, same r on both arrows highlighted. L1: chips "r > 1", "a, b, c whole".
- **try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.
- **whole-setup**: L0 `a,\; ar,\; ar^2`. L1 same row. L2 morph to `a(1 + r + r^2) = 273` (the a travels out front). L3 box `1 + r + r^2` with "divides 273".
- **whole-list**: L0 `273 = 3 \times 7 \times 13`. L1: a horizontal strip r = 2…16 with `1+r+r^2` under each: 7, 13, 21, 31, 43, 57, 73, 91, 111, 133, 157, 183, 211, 241, 273
  (reveal one by one; two rows if needed, ≥ 48 px). L2: the 273 under r = 16 glows; "stop". L3: green ticks on 7, 13, 21, 91, 273 only
  (red-free grey for the rest; note 133 is NOT a divisor of 273, don't tick it). L4: r chips 2, 3, 4, 9, 16. L5: a table of the five
  sequences appears (39,78,156 / 21,63,189 / 13,52,208 / 3,27,243 / 1,16,256), tally "5 so far".
- **frac-form**: L0: three stacks / numbers 28, 70, 175. L1: arrows "× 5/2" between them and "= 273". L2: `r = \dfrac{p}{q}` "lowest terms".
  L3: `a,\; a\dfrac{p}{q},\; a\dfrac{p^2}{q^2}`. L4: highlight `q^2` under the last term → "q² divides a". L5: `a = kq^2`.
  L6: `kq^2,\; kpq,\; kp^2`. L7: under it, the example `7\cdot 2^2 = 28,\; 7\cdot5\cdot2 = 70,\; 7\cdot5^2 = 175` (k=7 green, p=5, q=2 coloured consistently).
- **frac-sum**: L0: `k(p^2 + pq + q^2) = 273`. L1: box `p^2+pq+q^2` → "a divisor of 273". L2–L3: divisor chips 1, 3, 7, 13, 21 then 39, 91, 273 (no count).
  L4: `2^2 + 2\cdot1 + 1^2 = 7` (smallest), chips 1 and 3 fade grey ("too small"; 3 would need p = q = 1).
- **hunt** (the main visual): a triangular grid, columns p = 2…16, rows q = 1…9 (row label left, column label top), each cell = p²+pq+q².
  Stage x ≈ 140–1860, y ≈ 140–820; ~100 px columns, ~70 px rows, numbers ≥ 48 px where possible (if 15 columns don't fit at 48 px,
  drop to the smallest size ≥ 40 px and say so in the report). Cells (coprime only; non-coprime cells shown as a faint "–"; cells past 273 empty):
  - q=1: p2 7, p3 13, p4 21, p5 31, p6 43, p7 57, p8 73, p9 91, p10 111, p11 133, p12 157, p13 183, p14 211, p15 241, p16 273
  - q=2: p3 19, p5 39, p7 67, p9 103, p11 147, p13 199, p15 259
  - q=3: p4 37, p5 49, p7 79, p8 97, p10 139, p11 163, p13 217, p14 247
  - q=4: p5 61, p7 93, p9 133, p11 181, p13 237
  - q=5: p6 91, p7 109, p8 129, p9 151, p11 201, p12 229, p13 259
  - q=6: p7 127, p11 223
  - q=7: p8 169, p9 193, p10 219, p11 247
  - q=8: p9 217, p11 273
  - q=9: p10 271
  L0: rows fill in row by row (fast). L1: a row's last cell then a red "> 273" stop mark. L2: highlight the "–" at (p4,q2) with a note "4/2 = 2".
  L3: a ghost row q=10 with "11/10 → 331 > 273" crossed out. L4: circle 7, 13, 21, 91, 273 in row 1 (green). L5: circle 39 (5/2) and 91 (6/5) in purple.
  L6: circle 273 at (11, 8) purple. L7: link the two 91s and the two 273s with a "twins" bracket. Exactly 8 circles; no count label yet.
- **answer**: L0: `k = 273 \div (p^2+pq+q^2)`. L1: `\dfrac{6}{5}: k=3 → 75, 90, 108`. L2: `\dfrac{11}{8}: k=1 → 64, 88, 121`.
  L3: the full 8-row table (left: five whole ratios, right: three fraction ratios incl. 28, 70, 175), tally "5 + 3 = 8", `Answer` badge D = 8, chime at line end, light confetti.
- **traps** (red cards, each with the sum shown): L0 card "B: 5 — whole ratios only" (5 rows ticked, 3 fraction rows greyed).
  L1 card "A: 4 — also missed 1, 16, 256". L2 card "C: 7 — missed a twin" (e.g. the 6/5 or 11/8 row greyed).
  L3 card "E: 9 — + 91, 91, 91": show `91 + 91 + 91 = 273` and `\times 1` arrows, then strike in red "not increasing".
  L4–L5: divisor chips 1, 3, 7, 13, 21, 39, 91, 273 with "8 divisors", then 1 → "0", 3 → "0 (only 91,91,91)", 91 → "2", 273 → "2" (others "1").
- **variant-q**: card "increasing geometric a, b, c of positive integers, a + b + c = 133. How many?".
- **try2**: pause card `<Countdown seconds={5}>`.
- **variant-a**: L0 `133 = 7 \times 19`, divisor chips 1, 7, 19, 133. L1 `2: k=19 → 19, 38, 76`. L2 `\dfrac{3}{2}: 3^2+3\cdot2+2^2 = 19, k=7 → 28, 42, 63`.
  L3 `11: 121+11+1 = 133` and `\dfrac{9}{4}: 81+36+16 = 133`. L4 rows `1, 11, 121` and `16, 36, 81`, badge "4".
- **recap**: key rule card `kq^2,\; kpq,\; kp^2` and `(p^2+pq+q^2) \mid \text{sum}` (write "divides the sum" in words, not the `\mid` symbol), then SignOff.

Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice"): hook "Think It's **5**?" (5 in red, 96 px). Figure: three coin
stacks (1 : 2.5 : 6.25 proportion is fine, or plain growing stacks) with "?" labels, "× r" arrows and a big "= 273" badge. No answer, no 8, no choice row.

Notes for the builder
- Only one complete method exists at kid level, built in two steps (whole ratios, then fraction ratios); the table hunt is the
  search part. There is no second independent kid-friendly solution, so chapters are "Step 1" / "Step 2" / "Hunting for p and q".
- Related older video `2026-10-31-geometric-144` (last term fixed at 144) uses the same kq², kpq, kp² form but a different count;
  this one is about the SUM, which forces p²+pq+q² to divide 273.
