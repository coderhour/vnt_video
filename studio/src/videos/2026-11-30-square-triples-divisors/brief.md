# Builder brief: 2026-11-30-square-triples-divisors

Question `amc_practice_amc10_number_theory_template:c3-003` (AMC 10, level 5). Answer **A, 1652** (n = 144, 324, 400, 784).
Choices: A 1652, B 1733, C 2228, D 2277, E 2552. 60 lines. Hook pattern: **surprise** (the assigned one). Sign-off: "See you at the next one!"
`verify.py` asserts every number below. It is algebra / number theory, so there is no bank figure. The recurring visual is a
**growth-factor table** plus **divisor-count boxes** ("e + 1" and "2e + 1"). Line numbers below are 1-based within each scene.

## Title / thumb
- Title: "144² Has 3× the Divisors. Who Else? | AMC 10 Number Theory" (58 chars).
- Thumb (`ThumbFrame`, chip "AMC 10 Practice"): hook **"Square It, Triple It?"** at 96 px, with "Triple" in primary green.
  Figure: a big "n → n²" arrow, a left pill "15 divisors" (for 144) and a right pill "45 divisors", and a "×3?" badge on the arrow.
  Show 144 → 20736 small above the pills, or leave it out. Never 1652, no choice row.
- Runner-up was "Square It, Triple the Divisors?" with the thumb "15 → 45?". The chosen title leads with a number from the hook and keeps "Divisors" for search.

## Scenes
**intro** (chapter "The question"). Frame 0: big "144 → 144² = 20736" centre. Line 1: the factorization 144 = 2⁴·3² appears under it, and the pills "d = 15" and "d = 45" appear.
Line 2: "15 → 45" with a "×3" badge that pops on (the strong beat). End with "n = ?".

**question**: the full question card (KaTeX): "d(m) = number of positive divisors of m" and "Sum of all n ≤ 1000 with d(n²) = 3·d(n)?", plus a
choice row A–E (1652, 1733, 2228, 2277, 2552), all up by about 8 s. Line 3 = the name line.

**asked**: highlight "d(n²) = 3·d(n)" (Mark sweep) on line 1, then "n ≤ 1000" and "sum" on line 2.

**try1**: pause card, `<Countdown seconds={5}>`, with the question still visible.

**sol1-count** (chapter "Solution 1: a growth table"). L2: 72 = 2³ × 3². L3: a column of powers of 2, from 2⁰ to 2³ (4 chips), with a "4" bracket.
L4: a column of powers of 3, from 3⁰ to 3² (3 chips), "3" bracket, then "4 × 3 = 12 divisors". Optionally, a 4×3 grid of the 12 divisors
(1, 2, 4, 8 / 3, 6, 12, 24 / 9, 18, 36, 72) fills in. L5: the general box "exponent e → e + 1 choices".
L6: "n² : e → 2e", so the box becomes "2e + 1" (morph: the "e" doubles, then "+1").

**sol1-table**. L1: the formula (2e + 1)/(e + 1) as "growth factor" (use `\dfrac`). L2–L3: fill a table one row per line-part:
| e | e+1 | 2e+1 | factor |
| 1 | 2 | 3 | 3/2 |
| 2 | 3 | 5 | 5/3 |
| 3 | 4 | 7 | 7/4 |
| 4 | 5 | 9 | 9/5 |
L4: a ceiling line at "2" above the factor column (dashed red), with "2e + 1 < 2e + 2" beside it. Optionally, a small number line from 1.5 to 2 with
ticks at 3/2, 5/3, 7/4 and 9/5 creeping up to 2 but never touching it (no decimals spoken; any decimals on screen must be exact or "≈").

**sol1-primes**. L1: "1 prime: < 2 ✗" and "n = 1: 1 ✗". L2: "3 primes: ≥ (3/2)³ = 27/8 > 3 ✗". L3: "exactly 2 primes ✓", green.

**sol1-pair**. L1: "factor × factor = 3". L2: "smaller = A, A × A ≤ 3". L3: test the table rows: (3/2)² = 9/4 ✓ and (5/3)² = 25/9 ✓ (both ≤ 3),
(7/4)² = 49/16 > 3 ✗ (grey out e ≥ 3 as "smaller"). L4: 3 ÷ 3/2 = 2, and the "2" ceiling flashes red: "no factor reaches 2" ✗.
L5: 3 ÷ 5/3 = 9/5, which highlights the e = 4 row of the table ✓ (aha beat). L6: "n = p⁴ × q²" (p ≠ q) big.

**sol1-list**. A list card. L1: 2⁴ = 16, q² ≤ 1000/16 = 62.5, so q² ≤ 62. Show q ∈ {3, 5, 7}, with 11² = 121 crossed out.
L2: 16×9 = 144, 16×25 = 400, 16×49 = 784 (green chips). L3: 3⁴ = 81: 81×4 = 324 ✓, 81×25 = 2025 ✗ (> 1000).
L4: 5⁴ = 625: 625×4 = 2500 ✗. L5: 144 + 324 + 400 + 784. L6: "= 1652", `Answer` chip **A** with the chime at the line end.

**sol2** (chapter "Solution 2: factor the equation"). One equation per row, morphing:
L2: (2a + 1)(2b + 1) = 3(a + 1)(b + 1)
L3: 4ab + 2a + 2b + 1 = 3ab + 3a + 3b + 3
L4: ab − a − b = 2 (the moved terms travel)
L5: ab − a − b + 1 = 3 → (a − 1)(b − 1) = 3 (put both rows on screen)
L6: a − 1, b − 1 ≥ 0 ⇒ {1, 3}  L7: a, b = 2, 4 → p⁴q² ✓. L8: a "when to pick" note.

**traps** (chapter "Common traps"). One trap card per choice, red, each showing its sum:
- L1: "1652 + one extra number".
- B: 1652 + 81 = 1733. 81 = 3⁴, d: 5 → 9, ratio 9/5 ≠ 3.
- D: 1652 + 625 = 2277. 625 = 5⁴, d: 5 → 9, 9/5 ≠ 3.
- C: 1652 + 576 = 2228. 576 = 2⁶ × 3², d: 7·3 = 21 → 13·5 = 65, and 3 × 21 = 63 ≠ 65 (highlight 63 vs 65).
- E: 1652 + 900 = 2552. 900 = 2²·3²·5², d: 27 → 125, and 3 × 27 = 81 ≠ 125.
- L8: the flipped pair 3⁴ × 2² = 324 (a grey card, not a choice: dropping it would give 1328, which is no choice, so don't show 1328 as a choice).

**variant** (chapter "Your turn: a variant"): "How many n ≤ 100 have d(n³) = 5·d(n)?" **try2**: pause card with the countdown at 5.

**var-sol**. L1: factor (3e + 1)/(e + 1). Mini table: e = 1: 2, e = 2: 7/3, e = 3: 5/2 (= 10/4), e = 4: 13/5. L2: ceiling 3, "1 prime < 3 ✗",
"3 primes ≥ 2³ = 8 ✗". L3: (7/3)² = 49/9 > 5, so the smaller factor is 2 (e = 1). L4: 5 ÷ 2 = 5/2, which is e = 3, so n = q³ × p.
L5: 8×3 = 24, 8×5 = 40, 8×7 = 56, 8×11 = 88 (8×13 = 104 ✗). L6: 27×2 = 54 (125×2 ✗), then "5 numbers" with the chime.
Check: d(24) = 8, d(24³) = 40.

**recap** (chapter "Recap"): the card "d(nᵏ) ← each prime × its growth factor" and "count primes, then match factors". The last line is
`<SignOff text="See you at the next one!">`.

Notes: no figure coordinates. The table is the main visual: reuse it (or a mini copy) in sol1-pair so the e = 4 row lights up on L5.
Never show 1652 before sol1-list L6 (the choice row in the question scene is fine). Use `\dfrac` for every fraction, ≥ 48 px.
