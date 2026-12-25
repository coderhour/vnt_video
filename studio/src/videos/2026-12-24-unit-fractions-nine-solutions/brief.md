# Builder brief: 2026-12-24-unit-fractions-nine-solutions

Question `amc_practice_amc10_mock_test_template:c2-072` (AMC 10, level 4). Answer **32 = choice C** (A 30, B 31, C 32, D 34, E 36).
Variant (exactly 15 solutions, n ≤ 60) = **8** (12, 18, 20, 28, 44, 45, 50, 52). `verify.py` asserts every number below.
Hook: "which is bigger / guess first" (n = 6 vs n = 97; 9 vs 3 solutions, settled in `sol1-nine` L5). Sign-off: `<SignOff text="You have got this!" />` on the last recap line.
Not a duplicate: `2026-11-16-unit-fractions-sixth` solves one equation (n = 6, unordered pairs); `2026-12-01-square-45-divisors` counts n² with 45
divisors, no equation; `2026-11-30-three-over-2024` is one fixed equation. This one joins both ideas and has a new second solution (sharing pieces).

Title: "Two Unit Fractions, Exactly 9 Ways | AMC 10 Number Theory" (57). Thumb hook: **"6 or 97?"**
Pairs considered: this one; "1/x + 1/y = 1/n: Count the n" + "Only Nine?"; "Which n Gives 9 Solutions?" + "Not Just 6"; "Small n, More Solutions?" + "6 vs 97";
"n² Hides the Solutions" + "Why Nine?". The winner beats "Which n Gives 9 Solutions?" because "unit fractions" is a search word and the thumb adds a second, guessable puzzle.

## Global rules
- Colours: `x` and its bracket green `#0cc281`, `y` and its bracket purple `#7b61ff`, wrong / too big red `#ef4343`.
- All fractions `\dfrac`, digits and exponents ≥ 48 px, stage above y ≈ 860. One idea per row.
- **Never before the line:** no solution counts for 6 or 97 (no 9 vs 3) before `sol1-nine` L3 / L5; the "9" in the question text is fine, but don't tie it to n = 6.
  No "p × q" or "p⁴" before `sol1-shape` L5 / L6. No 30 before `sol1-count` L7, no 32 or green C before L8 (the neutral choice row is fine). No running counter that passes 30–36 early.
  Variant: no 8, no `p²q` before `variant-sol`. `try2` shows only the variant.
- Order counts: a solution is an ordered pair. Always list (7, 42) and (42, 7) separately, (12, 12) once.
- `p`, `q` = different primes, always. Write "prime" under them the first time.
- Captions are overridden in `narration.json`: the key is the exact line text, so update the key if a line is reworded.

## Scenes
**intro** (frame 0): two equal-size cards side by side with "or" between: `\dfrac1x+\dfrac1y=\dfrac16` and `\dfrac1x+\dfrac1y=\dfrac1{97}`, a "n = 6" / "n = 97" label over each, "x, y positive integers" small below.
L1 pulses the left card, then the right on its number. L2 a "?" on both, same size, no hint.

**question**: full prompt card from the first frame: "For a positive integer \(n\), the equation \(\dfrac1x+\dfrac1y=\dfrac1n\) has some number of solutions in positive integers \((x,y)\), where \((x,y)\) and \((y,x)\) count as different. For how many integers \(n\le100\) are there exactly \(9\) solutions?"
L1 highlights the equation, L2 the ordered-pair phrase, L3 the last sentence. L4 choice row 30, 31, 32, 34, 36, each chip pulsing as read, none kept. L5 name line.

**asked**: `n = 2`. L1 three rows land on the words: `1/3 + 1/6 = 1/2`, `1/6 + 1/3 = 1/2`, `1/4 + 1/4 = 1/2`, each with its pair (3, 6), (6, 3), (4, 4).
L2 "n = 2 → 3 solutions", then goal pill "exactly 9 solutions, n ≤ 100".

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-clear** (rows stack and morph; keep every row):
- L1 `1/x + 1/y = 1/6`, chip "n = 6".
- L2 `× 6xy` tag on each of the three terms, with cancelled letters struck; result `6y + 6x = xy`.
- L3 `xy − 6x − 6y = 0`, then `xy − 6x − 6y + 36 = 36` (the +36 pops on both sides).
- L4 `(x − 6)(y − 6) = 36` in a big box. Beside it a 2×2 multiplication table with headers `x, −6` / `y, −6` and cells `xy, −6y, −6x, +36`, so the factoring is shown, not claimed.
- L5 a bar for `1/6` cut in two parts `1/x` and `1/y` (unequal, e.g. 40 % / 60 %); `1/x < 1/6 → x > 6`; both brackets get "> 0".

**sol1-nine**:
- L1 the boxed equation at top; slots `d × 36/d = 36`.
- L2 first table row: `1 × 36` → `x = 6 + 1 = 7`, `y = 6 + 36 = 42`.
- L3 the other rows roll in, columns `x − 6 | y − 6 | (x, y)`: 1·36 (7, 42); 2·18 (8, 24); 3·12 (9, 18); 4·9 (10, 15); 6·6 (12, 12); 9·4 (15, 10); 12·3 (18, 9); 18·2 (24, 8); 36·1 (42, 7). Lay out as a compact 9-column or 3 × 3 grid to stay ≥ 48 px. Badge "9 solutions ✓" at line end.
- L4 6 → n, 36 → n²: `(x − n)(y − n) = n²`; rule banner "solutions = number of divisors of n²" (keep as a small chip until the traps).
- L5 the intro's two cards return: 6 → "9", 97 → `97² : 1, 97, 97²` → "3". Card 6 gets the win beat.

**sol1-shape**:
- L1 `36 = 2² × 3²`.
- L2 a 3 × 3 grid, columns 2⁰ 2¹ 2², rows 3⁰ 3¹ 3², cells 1 2 4 / 3 6 12 / 9 18 36. `3 × 3 = 9`.
- L3 arrows on the exponents: `(2 + 1)(2 + 1)`; second chip `n = p^a → n² = p^{2a}` "exponents double, so always even".
- L4 two empty cards "3 × 3" and "9".
- L5 card 1: `n² = p² q²` → `n = p × q` (6 = 2 × 3 as the example).
- L6 card 2: `8 + 1 = 9`, `n² = p⁸` → `n = p⁴`.

**sol1-count**: left: a row per p, the q-primes as chips; right: the counts.
- L1 `2⁴ = 16 ✓`, `3⁴ = 81 ✓`, `5⁴ = 625 ✗`; tag "2 numbers".
- L2 header `p × q ≤ 100, p < q`; sample "3 × 2 = 2 × 3, count once".
- L3 p = 2: `100 ÷ 2 = 50`; chips 3 5 7 11 13 17 19 23 29 31 37 41 43 47 → 14.
- L4 p = 3: `33 × 3 = 99`; chips 5 7 11 13 17 19 23 29 31 → 9.
- L5 p = 5: chips 7 11 13 17 19 → 5 (greyed next: 5 × 23 = 115 ✗).
- L6 p = 7: chips 11 13 → 2 (greyed 7 × 17 = 119 ✗); row p = 11: `11 × 13 = 143 ✗`.
- L7 `14 + 9 + 5 + 2 = 30`.
- L8 `30 + 2 = 32`, choice C green, Answer chime at line END. The one strong motion beat.

**sol2-share** (bar model, to scale: whole bar = 1/6, five equal pieces):
- L1 bar labelled `1/6`; cut into 5; first 2 green, last 3 purple; "2 : 3".
- L2 `1/6 ÷ 5 = 1/30` under one piece.
- L3 green bracket `2/30 = 1/15`, purple bracket `3/30 = 1/10`; `1/15 + 1/10 = 1/6 ✓`, "(15, 10)".
- L4 a second sharing: 4 : 6 written, then reduced to 2 : 3 ("lowest terms").
- L5 `x = \dfrac{6 × 5}{2} = 15` with 2 → 6 arrow ticked, 2 → 5 arrow crossed. Small note: "if a number divided 2 and 2 + 3, it would divide 3 too, but 2 : 3 is in lowest terms".
- L6 `y = \dfrac{6 × 5}{3} = 10`; then general `x = \dfrac{n(r+s)}{r}`, `y = \dfrac{n(r+s)}{s}` for ratio r : s; pill "r and s divide n, no shared prime". Small note "and every such pair works: r cancels into n" (this is why the count is exact).

**sol2-count**:
- L1 two prime tiles 2 and 3, three bins each: "first", "second", "neither"; `3 × 3 = 9`. Show the nine ratios as small chips: 1:1, 2:1, 1:2, 3:1, 1:3, 6:1, 1:6, 2:3, 3:2.
- L2 `16 = 2⁴`; ratios 2:1 4:1 8:1 16:1 (first), 1:2 1:4 1:8 1:16 (second), 1:1 (neither).
- L3 `4 + 4 + 1 = 9`; note "a prime with exponent e gives 2e + 1 ways: always odd"; `9 = 3 × 3 → pq`, `9 = 9 → p⁴`; `30 + 2 = 32 ✓`.
- L4 tip card: "product → count fast" / "sharing → see why".

**traps**: one red card per line; green chip `30 + 2 = 32` small in a corner.
- L1 A `14 + 9 + 5 + 2 = 30`, "16, 81 missing".
- L2 B `30 + 1 = 31`, 16 ✓, 81 missing.
- L3 D `30 + 4 = 34`, the four chips 4, 9, 25, 49.
- L4 `n = 4: n² = 16 = 2⁴ → 4 + 1 = 5` divisors 1 2 4 8 16; cross out all four squares.
- L5 E `32 + 4 = 36`, the same four chips crossed out.

**variant**: card "For how many integers \(n\le60\) does \(\dfrac1x+\dfrac1y=\dfrac1n\) have exactly \(15\) solutions?" with 60 and 15 highlighted; "(x, y) and (y, x) count as different". No choices.

**try2**: pause card, variant visible, `<Countdown seconds={5}>`.

**variant-sol**: L1 `15 = 15`: `n² = p¹⁴ → n = p⁷ ≥ 2⁷ = 128 > 60 ✗`. L2 `15 = 5 × 3`: `n² = p⁴q² → n = p²q`.
L3 `4 × 3, 5, 7, 11, 13 = 12, 20, 28, 44, 52` → 5 (4 × 17 = 68 ✗); `9 × 2, 5 = 18, 45` → 2 (9 × 7 = 63 ✗).
L4 `25 × 2 = 50` → 1 (25 × 3 = 75 ✗, 49 × 2 = 98 ✗); `5 + 2 + 1 = 8`, Answer chime at line END.

**recap**: L1 `1/x + 1/y = 1/n` morphs into `(x − n)(y − n) = n²`. L2 two cards `n = p × q` and `n = p⁴`, "9 divisors each". L3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px: "6 or 97?" ("97" in red). Figure below or right, big: two cards `\dfrac1x+\dfrac1y=\dfrac16` (green border) and `\dfrac1x+\dfrac1y=\dfrac1{97}` (red border) with "VS" between. No 9, 3 or 32 anywhere.

## Packaging
`meta.json` is written, `"mp4": "pending"`; replace the line `CHAPTERS` in the description with the chapter lines from `tts.py`.
