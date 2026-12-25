# Build brief: 2026-12-25-square-plus-23-few-divisors

Question `amc_practice_amc10_number_theory_template:c3-022` (AMC 10, level 4)
Prompt: What is the sum of all prime numbers \(p\) for which \(p^2 + 23\) has at most \(12\) positive divisors?
Choices: A 10, B 12, C 15, D 17, E 28. **Answer 17 (D).** Variant (p² + 71, at most 12 divisors): **10** (primes 2, 3, 5).
Core trick: for primes p ≥ 5, p² + 23 = (p² − 1) + 24 is a multiple of 24, so few divisors forces 24, 48, 72 or 96.
Note: the bank explanation skips the case 96 = 2⁵ × 3 (12 divisors, p² = 73, no prime). Its answer is right; our script includes the case.

Hook pattern: **real-world setup** (a marching band, 25 + 23 = 48 players). Sign-off: "Happy solving!"
`narration.json` and `verify.py` are the contract: don't change maths or meaning. Captions use digits (`caption_digits` + `captions`).
Line numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px, longest row ends before x ≈ 1880.

## Global rules
- Never show 17 as a result (only as the neutral choice D) before sol1-finish L3. The row in L2 ends "= ?".
- In `question`, `asked` and `try1` show no divisor counts, no prime marked as working, and no 24.
- Never show the variant's 10 or mark its primes before variant-sol. In variant-sol, mark 2 and 3 on L0 and 5 on L4 only.
- Colours: factor 2 blue, factor 3 orange, any other prime factor pink, in every factorisation. "Keeps" green `#21c45d` with ✓,
  "too many" red `#ef4343` with ✗. Always show the word or sign too, not only the colour.
- Write "24 × 2" style products in full; number of divisors is always labelled "divisors", never bare.
- One idea per row. Limits like "at most 12" are written "≤ 12 divisors" once the phrase has been read.

## Scenes
**intro** (2). Frame 0: a 5 × 5 square of green dots (r 20, pitch 64, first centre x 330, y 250, last x 586, y 506). L0 on "twenty-three more":
23 violet dots walk in on the right as a loose group (rows of 6, 6, 6, 5, pitch 64, first centre x 850, y 250), labels "5 × 5 = 25" and "+ 23".
L1 all 48 regroup into 6 rows of 8 (one valid line-up; step each dot straight to its place), tag "equal rows: how many ways?". No "10".

**question** (5). The full question card is up from the first frame: "What is the sum of all prime numbers p for which p² + 23 has at most 12
positive divisors?" L0 small dots inset beside it: "6 rows × 8 = 48", the 6 is tagged "a divisor of 48"; on "swap five", the labels 5 × 5 → p × p. L1 mark "p² + 23" and "at most 12
positive divisors". L2 mark "sum of all prime numbers". L3 choice chips A–E enter as read, all neutral. L4 no change (no wordmark).

**asked** (2). Card shrinks to the top. L0 pill "at most 12 → 12 is OK". L1 number strip of primes 2, 3, 5, 7, 11, 13, 17, 19, 23, … running off
the right edge, all neutral, with "where can we stop?".

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-tool** (3). L0 `2^2 + 23 = 4 + 23 = 27`. L1 `27 = 3^3`, then four chips: 3⁰, 3¹, 3², 3³ with 1, 3, 9, 27 below them. L2 `3 + 1 = 4` divisors,
then pill "add 1 to each exponent, then multiply".

**sol1-test** (5). Table, columns: p | p² + 23 | prime factors | divisors | ≤ 12? Row 2 (27, 3³, 4, ✓) is there from the start, then one row per line:
L0 3: `9 + 23 = 32`, `2^5`, `5 + 1 = 6` ✓. L1 5: `25 + 23 = 48`, `2^4 × 3`, `5 × 2 = 10` ✓, plus the small band dots with "10 ways to line up" (pays off the hook).
L2 7: `49 + 23 = 72`, `2^3 × 3^2`, `4 × 3 = 12` ✓ "just fits". L3 11: `121 + 23 = 144`, `2^4 × 3^2`, `5 × 3 = 15` ✗.
L4 empty row "p = ?" with a dashed border.

**sol1-split** (3). L0 `48 = 24 × 2`, `72 = 24 × 3`, `144 = 24 × 6`. L1 `p^2 + 23 = p^2 + 24 - 1`, then the −1 travels: `(p^2 - 1) + 24`.
L2 `p^2 - 1 = (p - 1)(p + 1)`; number line with three spots p − 1, p, p + 1, the outer two tagged "neighbors". Show a small check, `7^2 - 1 = 48 = 6 × 8`.

**sol1-why** (5). The three spots stay, with an example underneath: 10, 11, 12. L0 "odd" under p, "even" under both neighbors.
L1 number line of evens 8, 10, 12, 14, 16 with every second one (8, 12, 16) ringed "multiple of 4"; row `2 × 4 = 8`, "product = multiple of 8".
L2 the 12 ringed orange "multiple of 3", p crossed for 3 ("a prime bigger than 3"). L3 `8 × 3 = 24`; "(p − 1)(p + 1) = multiple of 24"; example `10 × 12 = 120 = 24 × 5`.
L4 `(p^2 - 1) + 24` with both parts tagged "multiple of 24"; example `120 + 24 = 144`.

**sol1-cases** (5). L0 `24 = 2^3 × 3`, `4 × 2 = 8` divisors; on top "p ≥ 5: 24 × (extras)". L1 an extra pink tile "new prime" snaps on, `8 × 2 = 16`, ✗ "at least 16".
L2 it leaves; an extras table starts: none → 24, 8 divisors ✓. L3 rows: one 2 → `48 = 2^4 × 3`, `5 × 2 = 10` ✓; two 2s → `96 = 2^5 × 3`, `6 × 2 = 12` ✓;
one 3 → `72 = 2^3 × 3^2`, `4 × 3 = 12` ✓. L4 rows ✗: three 2s → `2^6 × 3`, `7 × 2 = 14`; two 3s → `2^3 × 3^3`, `4 × 4 = 16`; a 2 and a 3 →
`2^4 × 3^2`, `5 × 3 = 15`; note "more extras → even more divisors". The table has 7 rows: use row height ~85 px.

**sol1-finish** (4). L0 four columns 24, 48, 96, 72 (this order, as spoken), each "− 23" → p² = 1, 25, 73, 49.
L1 1 greys out ("1 is not prime"), 73 greys out ("not a square: 8² = 64, 9² = 81"), 25 → p = 5, 49 → p = 7 in green.
L2 tiles 2 and 3 (from the test table) slide in, `2 + 3 + 5 + 7 = ?`. L3 17, chip D green, the strong beat, chime at line end.

**sol2-partners** (5). L0 example 48 with arcs joining partners 1–48, 2–24, 3–16, 4–12, 6–8 ("partners multiply to 48").
L1 chips 1, 2, 3, 4, 6, 8, 12, 24, tag "8 divisors of 24", with N = p² + 23. L2 a second row under them, aligned: N/1, N/2, N/3, N/4, N/6, N/8, N/12, N/24;
the last is ringed "smallest". L3 `N > 24 × 24` gives `N/24 > 24`; a divider between the rows: "up to 24" and "bigger than 24", so no chip is in both.
L4 `8 + 8 = 16`, "at least 16 divisors" ✗.

**sol2-check** (3). L0 `24 × 24 = 576`; `23^2 + 23 = 552` (left of 576) and the next prime `29^2 + 23 = 864` (right of it, ✗).
L1 table rows light up as spoken: 11 → 144, 15; 13 → 192 = 2⁶ × 3, 14; 17 → 312 = 2³ × 3 × 13, 16; 19 → 384 = 2⁷ × 3, 16; 23 → 552 = 2³ × 3 × 23, 16. All ✗.
L2 2, 3, 5, 7 ✓ then a stop line after 7; pills "Prime factors: name every case" and "Partners: a safe place to stop".

**traps** (4). One red card per wrong choice, voiced card full opacity, others dimmed. L0 A `2 + 3 + 5 = 10`, 72 has 12 divisors, "12 is allowed".
L1 B `5 + 7 = 12`, missing chips 2 and 3 dashed. L2 C `3 + 5 + 7 = 15`, missing chip 2 dashed, "even prime".
L3 E `2 + 3 + 5 + 7 + 11 = 28`, `144 = 2^4 × 3^2`, `5 × 3 = 15` divisors ✗.

**variant** (2). L0 the 23 in "p² + 23" flips to 71. L1 card: "What is the sum of all primes p for which p² + 71 has at most 12 positive divisors?" No choices.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (5). L0 `4 + 71 = 75 = 3 × 5^2`, `2 × 3 = 6` ✓; `9 + 71 = 80 = 2^4 × 5`, `5 × 2 = 10` ✓. L1 `p^2 + 71 = (p^2 - 1) + 72`, `72 = 24 × 3`.
L2 chips 24, 48, 72, 96. L3 24 and 48 grey out ("less than 71"), `72 - 71 = 1`, `96 - 71 = 25`. L4 1 greys out, 25 → p = 5; `2 + 3 + 5 = 10`, green, chime at line end.
Optional small side note after "ten": `7^2 + 71 = 120`, 16 divisors ✗.

**recap** (3). L0 `5^2 = 24 + 1`, `7^2 = 48 + 1`, `11^2 = 120 + 1` with the +1s aligned. L1 strip: 2, 3 tagged "test by hand", then 5, 7, 11, … tagged "multiples of 24".
L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"12 Divisors / Max!"** ("Max!" in red `#ef4343`). Figure: big `p^2 + 23` above prime tiles 2, 3, 5, 7, 11, 13, …
all the same neutral colour with a "?" over the row. No tile marked as working, no 17, no choice row.

## Title / thumb pairs considered
1. **"p² + 23: Which Primes Make the Cut? | AMC 10 Number Theory" (58) + "12 Divisors Max!"** chosen
2. "Can a Giant Prime Sneak In? | AMC 10 Number Theory" + "12 Divisors Max!" (runner-up)
3. "48 Players, Equal Rows: How Many Ways? | AMC 10 Divisors" + "Now Try Primes"
4. "Why 24 Hides in p² + 23 | AMC 10 Number Theory" + "Pure Luck?" (gives the method away)
5. "Primes Forever, So Where Do You Stop? | AMC 10 Problem" + "Stop at 11?"
#1 beats #2: it puts the actual expression in the title, and the thumb adds the rule the primes must pass.
Query test: "AMC 10 number of divisors problem", "AMC 10 prime numbers", "AMC 10 number theory practice": all in the title or first description lines.
