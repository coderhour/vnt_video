# Builder brief: 2026-12-25-small-cubic-root-lists

Question `amc_practice_amc10_mock_test_template:c4-055` (AMC 10, level 4).
Prompt: How many polynomials x³ + ax² + bx + c, with each of a, b and c in the set {−2, −1, 0, 1, 2}, can be written as (x − r)(x − s)(x − t) where r, s and t are integers (not necessarily different)?
Choices (A) 5 (B) 9 (C) 12 (D) 14 (E) 17. **Answer 14 (D)** (brute force two ways in `verify.py`; matches the bank).
Core trick: the coefficients are ± sum, pair sum and ± product of the roots, so small coefficients force small integer roots; split on whether 0 is a root. Second way: negating every root is a mirror; sort by the sum and double.
Variant: a, b, c each in {0, 1, 2, 3} → **7** (twist: no root can be positive).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. 59 lines, 918 words (about 6:50: keep holds as they are). `caption_digits` + `captions` are set.
Hook pattern: **trap-first** (as assigned): 5 = only the lists with three different roots. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Look
- Colours all video: sum = green `#0cc281`, pair sum = purple `#7b61ff`, product = amber `#d97706`, text `#333`, fail red `#ef4343`, pass `#21c45d`.
- A **root list** = a card with three round tokens, written with commas: `{1, −1, 2}`. Always biggest root first, true minus signs (−). Digits ≥ 48 px on teaching cards, ≥ 34 px in the collections of 4, 10 and 14.
- **Three gates** (sum, pair sum, product): a row of three meters, each a short number line with ticks −2, −1, 0, 1, 2 shaded green and equal gaps; a value outside sits beyond the shading in red with a cross. Extend a meter only as far as the value shown (never to ±8: put "−8" in a red pill at the end instead).
- Lines are L0, L1, … inside each scene. Stage above y ≈ 860. Lay out with one row per idea; suggested columns: left x 120–900, right x 980–1800.

## Global rules
- Never show 14 as the total before s1-answer L0; the choice row stays neutral until then. No running counter that passes through 5, 9, 12, 14 or 17: write each case's count when its line says it.
- "4 lists" (case 1) not before s1-zero L0; "10" not before s1-zero L6. 5 as a count of zero lists is fine from s1-zero L2.
- Never show 7, or "no positive roots", for the variant before variant-sol.
- Don't show which lists have equal roots as "the missing ones" in the intro; only an empty dashed card with "?".
- Name them sum / pair sum / product. If a, b, c are shown next to them, use a = −(sum), b = pair sum, c = −(product).
- Use real minus signs in KaTeX; escape backslashes.

## Scenes
**intro** (L0–1): frame 0: `(x − r)(x − s)(x − t)` large at the top, three empty tokens under r, s, t. L0: a red "5?" pill stamps in, then a "trap" cross. L1: a fan of dashed cards with "?" slides out from behind (don't draw a countable number of them: let the fan run off the frame edge).

**question** (L0–5): full question card from L0. L1 highlight `x³ + ax² + bx + c`. L2 highlight a, b, c and the set `{−2, −1, 0, 1, 2}`. L3 highlight `(x − r)(x − s)(x − t)`. L4 highlight "not necessarily different". L5 the neutral choice row.

**asked** (L0–2):
- L0: `(x − r)(x − s)(x − t) = 0`; when x = r the first bracket becomes 0, small tag "r, s, t = roots".
- L1: three tokens in a list card → arrow → `a, b, c` each in a −2…2 box.
- L2: `{1, −1, 2}` and `{2, 1, −1}` slide into the same order, "= same list"; under it, "different lists → different polynomials" with the small reason "each list says exactly where the polynomial is zero, and how many times".

**try1** (pause, hold 5): question + choices visible, `<Countdown seconds={5}>`.

**s1-expand** (chapter "Split on zero", L0–4): the three brackets on top; the expansion builds below, one term per line:
`x³ − (r + s + t)x² + (rs + st + tr)x − rst`.
- L0: light x, x in two brackets and the root in the third, three times (−t, −s, −r), collect in green: `−(r + s + t) x²`, tag "sum".
- L1: light x in one bracket and the other two roots, three times: `+(rs + st + tr) x`, purple, tag "pair sum". (Two minuses multiply to plus: small note.)
- L2: all three roots: `− rst`, amber, tag "product".
- L3: the two minus signs pulse (sum and product); the range −2…2 flips about 0 and lands on itself. Under it `a = −sum, b = pair sum, c = −product`.
- L4: the three gates appear, each shaded −2 to 2. They stay as a compact strip at the top through s1-zero.

**s1-test** (L0–2): card `{1, −1, 2}`.
- L0: `1 + (−1) + 2 = 2` ✓ on the sum gate. L1: `1·(−1) = −1`, `(−1)·2 = −2`, `2·1 = 2`, arcs join each pair; `−1 − 2 + 2 = −1` ✓. L2: `1·(−1)·2 = −2` ✓; card gets a green check. Optional small row: `x³ − 2x² − x + 2`.

**s1-nozero** (L0–6, hold 0.5): header "Case 1: no root is 0".
- L0: split diagram: Case 1 "no 0" / Case 2 "has a 0"; case 1 lit.
- L1: `product ≠ 0` and from −2 to 2 → size 1 or 2 (small tag "size = ignore the sign"); two shelves "sizes 1, 1, 1" and "sizes 1, 1, 2" (`1 = 1·1·1`, `2 = 1·1·2`).
- L2 (shelf 1): `{1, 1, 1}` sum 3 ✗, `{−1, −1, −1}` sum −3 ✗.
- L3: `{1, 1, −1}` sum 1, pairs 1 − 1 − 1 = −1, product −1 ✓; `{1, −1, −1}` sum −1, pairs −1 − 1 + 1 = −1, product 1 ✓.
- L4 (shelf 2): `{1, −1, 2}` ✓ (sum 2, pair sum −1, product −2); `{1, −1, −2}` ✓ (sum −2, pairs −1 + 2 − 2 = −1, product 2). Show "1 and −1 cancel in the sum".
- L5: `{1, 1, 2}` sum 4 ✗ and `{−1, −1, −2}` sum −4 ✗.
- L6: `{1, 1, −2}` and `{−1, −1, 2}`: for both, `1 − 2 − 2 = −3` ✗ on the pair-sum gate (matching ones multiply to +1, each one with the 2 gives −2).

**s1-zero** (L0–6, hold 0.5): header "Case 2: some root is 0".
- L0: the four case 1 cards shrink into a side chip "Case 1: 4 lists"; then card `{0, u, v}`, product `0·u·v = 0` ✓.
- L1: `0·u + u·v + v·0 = u·v`: the two zero terms fade. Two checks stay: `u + v` and `u·v`, both from −2 to 2.
- L2: row "another 0": `{0, 0, −2} {0, 0, −1} {0, 0, 0} {0, 0, 1} {0, 0, 2}`, tag 5.
- L3: "u, v not 0: size of u·v is 1 or 2" → sizes `1, 1` or `1, 2`.
- L4: `{0, 1, 1}` (sum 2, product 1), `{0, −1, −1}` (−2, 1), `{0, 1, −1}` (0, −1), tag 3.
- L5: `{0, 1, −2}` (−1, −2), `{0, 2, −1}` (1, −2), tag 2; faded red `1 + 2 = 3` ✗ and `−1 − 2 = −3` ✗.
- L6: `5 + 3 + 2 = 10`, chip "Case 2: 10 lists".

**s1-answer** (L0, hold 1.5): the two chips merge: `4 + 10 = 14` in `Answer`, choice D goes green, chime at the END of L0; all 14 cards as a quiet wall behind (two rows of 7).

**s2-mirror** (chapter "Use a mirror", L0–3): vertical mirror line in the centre; left `{1, −1, 2}`, right its flip `{1, −1, −2}` (written as −1, 1, −2 while flipping, then sorted).
- L0: each token flips its sign crossing the mirror. L1: sum 2 → −2, product −2 → 2, pair sum −1 → −1 (purple "same": two flips in each pair cancel).
- L2: columns "sum −2 | −1 | 0 | 1 | 2"; the left two dim, with arrows from +1, +2 labelled "mirror".
- L3: small callback to the two cases: "case 1 sizes 1, 2" and "case 2 sizes 0, 1, 2" → every root from −2 to 2.

**s2-list** (L0–4, hold 1.5): three columns "sum 2", "sum 1", "sum 0", each listed by the biggest root.
- L0, sum 2: `{2, 2, −2} {2, 1, −1} {2, 0, 0} {1, 1, 0}`; strike `{2, 2, −2}`: product −8. Tag "3 pass".
- L1, sum 1: `{2, 1, −2} {2, 0, −1} {1, 1, −1} {1, 0, 0}`; strike `{2, 1, −2}`: product −4. Tag "3 pass".
- L2, sum 0: `{2, 0, −2} {2, −1, −1} {1, 1, −2} {1, 0, −1} {0, 0, 0}`; strike the first three: pair sums −4, −3, −3.
- L3: `{0, 0, 0}` and `{1, 0, −1}` stay, each with a mirror line through it. Tag "2 pass".
- L4: `2 × (3 + 3) + 2 = 14`.

**s2-when** (L0): two method cards: "Split on 0: shows how big the roots can get" / "Mirror: quick double-check".

**traps** (chapter "Common traps", L0–3): choice row on top, one red card each.
- L0, A 5: `{1, −1, 2} {1, −1, −2} {1, 0, −1} {1, 0, −2} {2, 0, −1}`, "r, s, t may repeat!"
- L1, B 9: `4 + 3 + 2 = 9`, the five `{0, 0, k}` cards dimmed, "0 can repeat too".
- L2, C 12: `14 − 2 = 12`, missing `{0, 0, 2}` and `{0, 0, −2}` in dashed red.
- L3, E 17: `14 + 3 = 17`, with `{2, 0, −2}` pair sum −4, `{2, −1, −1}` −3, `{1, 1, −2}` −3.

**variant** (chapter "Your turn: a variant", L0): question card with `{0, 1, 2, 3}` highlighted; the polynomial and brackets as before, "integers, repeats allowed".
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.
**variant-sol** (L0–4, hold 1.5):
- L0: `x³ + ax² + bx + c` with x > 0: first term "> 0", the others "≥ 0" → total > 0. L1: number line, right side greyed; `a = −(r + s + t) = sum of the sizes ≤ 3`.
- L2: sizes `0, 0, 0`; then `0, 0, 1`, `0, 0, 2`, `0, 0, 3`. L3: `0, 1, 1`, `0, 1, 2`, `1, 1, 1`. Header "sizes (the roots are 0 or negative)"; under each the real list, e.g. `{0, −1, −2}`.
- L4: under each card pair sum and product size: 0, 0 for the first four; 1, 0; 2, 0; 3, 1: all ≤ 3 ✓. Then `1 + 3 + 3 = 7`, chime at the line end.

**recap** (L0–2): L0 card "integer roots + small coefficients → small roots". L1 four ticks in time with the words: split on 0, sum, pair sum, product; then a "repeats OK" chip with `{1, 1, −1}`. L2 = SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Roots Can Repeat!"** ("Repeat!" in red). Figure: `(x − 1)(x − 1)(x + 1)` big, with token card `{1, 1, −1}` under it, the two 1 tokens glowing the same colour and joined by an arc. No 14, no choice row. Shares no word with the title.

## Title choice (5 pairs considered)
1. "Only 5 Polynomials? Look Again! | AMC 10 Algebra" / "Roots Can Repeat!"  ← chosen
2. "Three Integer Roots, Tiny Coefficients | AMC 10 Algebra" / "How Many Fit?"
3. "Think It's 5? Zero Changes Everything | AMC 10 Algebra" / "Roots Can Repeat!"
4. "125 Cubics: How Many Break Apart? | AMC 10 Algebra" / "Integer Roots Only"
5. "Count the Cubics With Integer Roots | AMC 10 Polynomials" / "Think It's 5?"
#1 beat #4: it names a real wrong choice as a dare, while "break apart" is vague about what to count.
Query test: "AMC 10 polynomial problem", "integer roots polynomial", "Vieta's formulas AMC 10": words are in the title or first 3 description lines.
