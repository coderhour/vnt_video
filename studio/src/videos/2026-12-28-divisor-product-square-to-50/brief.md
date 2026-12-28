# Build brief: 2026-12-28-divisor-product-square-to-50

Question `amc_practice_amc10_number_theory_template:c1-640` (AMC 10, level 4). Answer **C = 21** (index 2). Variant (n ≤ 30, perfect cube) answer **10**.
Parent: `2026-12-15-tenth-power-divisors`. `narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of `answer` L1 and `variant-sol` L3. The bank has no figure: visuals are number chips, divisor arcs, exponent rows and a shape table.

Prompt (verbatim): "For how many positive integers \(n \le 50\) is the product of all positive divisors of \(n\) a perfect square?"
Choices: A \(17\), B \(19\), C \(21\), D \(23\), E \(25\).

## What differs from the parent
- Power 10 -> 2, limit 500 -> 50, SUM of the n -> **COUNT** of the n. Rule "multiple of 20" -> **e·d is a multiple of 4**.
- Reusable from the parent's Composition: divisor arcs for 12 and 16 (`sol1-pair`), the exponent rows (`sol1-rule`), pinned rule cards, trap cards.
- New: `intro`, the shape table (`sol1-shapes`, `sol1-rest`; the parent's five-divides-d fork and p⁴·m table are gone), `sol2` L2-L7, all traps, the variant.
- Leftovers to remove: 1106, 1008, 1009, 1105, 674, 81/240/336/432 as solutions, "tenth power", 2¹⁰ as the reason 16 works (here it is 32²), "20 | e·d",
  "twenty-divisor", "sum of all n", choice E as the answer, 6th powers, 64.

## Not on screen too early
- 21 only in the choices row (question L3, try1) until `answer` L1. `answer` L0 ends at `19 + 2 = ?`.
- 19 as a total not before `answer` L0. No running total in the table: only each row's own count.
- 16 works: not before `sol1-pair` L5. 1 works: not before `sol1-rest` L4. In the shape table leave both out until their lines.
- Variant: 7 (as a count) and 10 not before `variant-sol` L3.

## Scenes
- **intro** (question in one compact line on top from frame 0). L0 chip `4 = 2²`, then `1 × 2 × 4 = 8` with a red "not a square". L1 chip `6`, then `1 × 2 × 3 × 6 = 36 = 6²`, green "square".
- **question**: full card. L0 marks "n ≤ 50"; L1 marks "product of all positive divisors" and "perfect square"; L2 marks "how many"; L3 choices as read.
- **asked**: L0 nothing new. L1 a 6 by 6 dot square, `36 = 6 × 6`. L2 two chips: "product is a square" ticked, "n is a square" crossed.
- **sol1-pair**: L0 chips 1 2 3 4 6 12 at equal spacing, arcs 1-12, 2-6, 3-4. L1 "= 12" at each arc, `12 × 12 × 12 = 12³`. L2 "d = number of divisors", "d/2 pairs", boxed `product = n^{d/2}` (stays pinned).
  L3 chips 1 2 4 8 16, arcs 1-16 and 2-8, dashed ring on 4. L4 `4 × 4 = 16`, "half a pair", `16^{5/2} = 4⁵`. L5 `1 × 2 × 4 × 8 × 16 = 1024 = 32 × 32`, tick on 16.
- **sol1-rule**: L0 `n = … p^e …` (p purple, e green). L1 `exponent of p in the product = e · \dfrac{d}{2}`. L2 `e · \dfrac{d}{2} is even` -> boxed `e · d is a multiple of 4, for every prime` (pin it through `sol1-rest`).
  L3 `16 = 2⁴: e = 4, d = 5, 4 × 5 = 20`, tick, small `20 = 4 × 5`.
- **sol1-shapes**: table, columns shape | d | e × d | numbers | count. L0 header, with `d = (e₁+1)(e₂+1)…` and the sample `6 = 2¹ × 3¹: d = 2 × 2 = 4`.
  L1 rows `p`: d 2, `1 × 2 = 2` ✗ (2, 3, 5, … 47) and `p²`: d 3, `2 × 3 = 6` ✗ (4, 9, 25, 49). L2 row `p·q`: d 4, `1 × 4 = 4` ✓. L3 its chips 6 10 14 22 26 34 38 46 ("8 even").
  L4 chips 15 21 33 35 39 ("5 odd"), `8 + 5 = 13`. L5 row `p³`: d 4, `3 × 4 = 12` ✓, 8 and 27, count 2.
  L6 row `p³·q`: d 8, `3 × 8 = 24` and `1 × 8 = 8` ✓, 24 = 2³·3 and 40 = 2³·5, count 2. L7 row `p·q·r`: d 8, `1 × 8 = 8` ✓, 30 = 2·3·5 and 42 = 2·3·7, count 2.
- **sol1-rest** (new page of the same table). L0 row `p⁴`: 16, `4 × 5 = 20` ✓, count 1. L1 row `p²·q`: `12 = 2² × 3`, d 6, for the 3: `1 × 6 = 6` ✗; same shape in grey: 18, 20, 28, 44, 45, 50.
  L2 `32 = 2⁵`, d 6, `5 × 6 = 30` ✗; `36 = 2² × 3²`, d 9, `2 × 9 = 18` ✗. L3 `48 = 2⁴ × 3`, d 10: `4 × 10 = 40` ✓ for the 2, `1 × 10 = 10` ✗ for the 3, whole row ✗.
  L4 card `n = 1`: divisors {1}, product `1 = 1 × 1` ✓, count 1. Optional grey footer: the twelve shapes use every number 1 to 50 once.
- **answer**: L0 groups fly in: `13 + 2 + 2 + 2 = 19` (labels p·q, p³, p³·q, p·q·r), then chips 1 and 16, `19 + 2 = ?`. L1 `= 21`, badge "C  21", confetti.
- **sol2**: pinned `product = n^{d/2}`. L0 `d = 4k -> d/2 = 2k, even`. L1 `n^{2k} = (n^k)²`, tick. L2 two groups: d = 4 (6 8 10 14 15 21 22 26 27 33 34 35 38 39 46) and d = 8 (24 30 40 42), `15 + 4 = 19`;
  small grey note "first with 12 divisors: 60".
  L3 `d/2 odd: exponent e × odd must be even -> e even for every prime -> n is a square`. L4 squares' lonely middle divisor from sol1-pair, "d is odd", contradiction, red ✗ "never".
  L5 `n = r²`, `product = r^d` with `16: r = 4, 4⁵`. L6 `r = 1 or 4 -> n = 1 or 16`; next `r = 9, n = 81 > 50` in grey; also `r = 2: 2³ = 8` ✗. L7 `19 + 2 = 21`, pill "fast if you count divisors".
- **traps**: one red card per line, see below.
- **variant**: card "How many n ≤ 30 have a divisor product that is a perfect cube?". **try2**: same card, countdown.
- **variant-sol**: L0 `e · \dfrac{d}{2} = multiple of 3` -> `e · d = multiple of 3` (small note "halving an even number keeps its 3"). L1 d = 3: 4, 9, 25; d = 6: 12, 18, 20, 28; chips light in spoken order, no count.
  L2 `1, 8 = 2³, 27 = 3³` (d = 1, 4, 4), no count. L3 `7 + 3 = 10`, green badge.
- **recap**: L0 `product = n^{d/2}`. L1 `square: e · d is a multiple of 4 for every prime`. L2 chips `1` and `p⁴ (16)`. L3 `<SignOff start={at('recap', 3, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
- B 19 (L0): `15 + 4`, only d a multiple of 4; 1 and 16 greyed out as missing.
- A 17 (L1): `21 - 4`, skips 24, 30, 40, 42 (d = 8).
- D 23 (L2): `21 + 2`, lets in 32 and 48 because they are multiples of 16 like 16 itself; show `32: 2¹⁵` ✗ and `48: 2²⁰ × 3⁵` ✗.
- E 25 (L3): `21 + 4`, lets in the squares of primes 4, 9, 25, 49; show products `8, 27, 125, 343` ✗ (= 2³, 3³, 5³, 7³).
A, D and E are "what you'd get if", not known student data; only B comes from the bank's choice note.

## Thumb
Chip "AMC 10 Practice", hook **"Which Ones Work?"** ("Work?" red). Figure: big chips `1 × 2 × 3 × 4 × 6 × 12` and `= ?²` in purple. No arcs (pairing is the key insight), no 21, no choices, no tick or cross.
Title: "1 to 50: Divisors Multiply to a Square? | AMC 10 Factors" (no word shared with the hook).

## As built
- Choices row also shown in `intro` from L1 (visible well before frame 240 of the scene list); `asked` L1 = 6x6 dot grid.
- sol1-shapes keeps six rows on one table (p, p², pq, p³, p³q, pqr); the pq chip lists fade at L5. sol1-rest has no header row; rows p⁴, p²q (+ grey list), p⁵, p²q², p⁴q, then the n = 1 card.
- sol2 L2 lists the 15 + 4 numbers as chips (no "60" note); traps use one red card per choice (B, A, D, E) with the products 2¹⁵, 2²⁰·3⁵ and 8, 27, 125, 343.
- After review: `intro` is ONE line (4 and 6 in it); `asked` also shows the choices; the rule card reads "e·d is a multiple of 4 for every prime"; sol1-rest has the header row and n = 1 gets its own page.
