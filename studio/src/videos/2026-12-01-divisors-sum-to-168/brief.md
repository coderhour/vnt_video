# Builder brief: 2026-12-01-divisors-sum-to-168

Question: `amc_practice_amc10_number_theory_template:c3-009` (AMC 10, level 5). σ(n) = 168: how many n? **Answer A, 6**
(n = 60, 78, 92, 123, 143, 167). Variant σ(n) = 42 → **3** (20, 26, 41). `verify.py` asserts everything below.
59 narration lines, `caption_digits` on + `captions` overrides (σ, ×, 1 + p written as math). Hook pattern: guess first.
Sign-off line: "You have got this!" → `<SignOff text="You have got this!" />`.
Note: the formula video `2026-11-19-sum-of-divisors` has a σ(n) = 72 "run it backwards" example (no question_id, so not a
duplicate by the rule); the variant here deliberately uses 42, not 72.

## Visual system (used in every scene)
- **Block tile**: rounded card, value big on top (e.g. `12`), underneath in small KaTeX `1 + 11` and a coloured prime tag
  (`p = 11`). Colour each tile by its prime: prime 2 = purple `#7b61ff` (tiles 3 and 7 — they MUST share this colour,
  it's the key to the "one prime, one block" rule and to trap B), other primes = green `#0cc281`. Failed divisors = grey tile with a red ✗ `#ef4343`.
- **Divisor strip** of 168: 16 chips in one row/2 rows, in order:
  `1 2 3 4 6 7 8 12 14 21 24 28 42 56 84 168`. Chips turn into block tiles or ✗ tiles during sol1-blocks.
- Product rows as KaTeX: `12 \times 14 = 168 \;\Rightarrow\; n = 11 \times 13 = 143`.
- Results board (right side, appears during sol1-build): six slots filled one by one: 167, 143, 123, 92, 78, 60. No counter
  "6" shown before line "So six numbers in all" (answer reveal: chime at END of that line, Answer badge "A  6").

## Scenes
**intro** (Chapter "The question", ≤ 8 s). Frame 0: big `σ(n) = 168` center-left, a row of 5 grey question tiles
`n = ?` on the right (5 tiles is just decor; do NOT show 6 tiles or any count). L1: "168" pulses. L2: two big pills
"More than 5?" / "Fewer?" with a bouncing "Guess now!". No answer.

**question**: full question card by ~8 s: prompt `For each positive integer n, let σ(n) be the sum of the positive divisors of n. How many positive integers n satisfy σ(n) = 168?`
+ choice row A 6, B 7, C 8, D 9, E 10 (KaTeX ≥ 48 px). L1 name line. L2 highlight "sum of the positive divisors". L3 highlight `σ(n) = 168`. L4 choices sweep in.

**asked**: L1 divisors of 6 as chips `1, 2, 3, 6` → `1 + 2 + 3 + 6 = 12`. L2 `σ(6) = 12`, then goal `σ(n) = 168`, find ALL n.
L3 a number line 1…168 with n's own chip highlighted inside its divisor list (`n ≤ σ(n)`, show `n < 168`); a fast-scrolling
counter 1, 2, 3 … that stops with a "slow!" snail/clock icon (do not scroll through any solution value with a mark).

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-formula** (Chapter "Solution 1: building blocks").
- L1 `60 = 4 \times 3 \times 5` written `60 = 2^2 \times 3 \times 5`.
- L2 three brackets: `(1 + 2 + 4)(1 + 3)(1 + 5)` in three colours.
- L3 expand: a 3×2×2 = 12 tree or grid of picks; show all 12 divisors of 60 popping out, each once:
  1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60 (each = one pick from each bracket). Keep it a grid (rows = 1,2,4; columns = 1,3,5,15) so it reads.
- L4 `σ(60) = 7 \times 4 \times 6 = 168` ✓ (green check "60 works").
- L5 generic block: `1 + p`, `1 + p + p^2`, `1 + p + p^2 + p^3` … as tile templates.

**sol1-blocks**: the divisor strip of 168.
- L1 `blocks multiply to 168 ⇒ each block divides 168`.
- L2 `168 = 2^3 \times 3 \times 7` and the 16-chip strip.
- L3 chips 3, 4, 6, 8 flip into tiles `1+2`, `1+3`, `1+5`, `1+7` (3 purple, others green).
- L4 chips 12, 14, 24 → `1+11`, `1+13`, `1+23`.
- L5 chips 42, 84, 168 → `1+41`, `1+83`, `1+167`.
- L6 side list of longer blocks `1+p+p^2+…` ≤ 168: 7, 13, 15, 31, 40, … (57, 63, 121, 127, 133, 156 small/grey "the rest"); only 7 divides → chip 7 becomes purple tile `1+2+4` (`p = 2`, i.e. 2²). 13, 15, 31, 40 get ✗.
- L7 chips 21, 28, 56 → grey ✗ tiles with `1+20`, `1+27`, `1+55` and "not prime".
- L8 chip 2 → ✗ `1+1` ("1 is not prime"); chip 1 also greys out (no label needed; it's not a block, multiplying by 1 changes nothing).
- End state: 11 tiles: 3*, 4, 6, 7*, 8, 12, 14, 24, 42, 84, 168 (* purple = prime 2).

**sol1-build** (results board appears on the right).
- L1 highlight tiles 3 and 7 together with a purple bracket "same prime 2: use only one".
- L2 tile 168 alone → `n = 167` (board slot 1).
- L3 `12 \times 14 = 168 ⇒ n = 11 \times 13 = 143`.  L4 `4 \times 42 ⇒ n = 3 \times 41 = 123`.  L5 `7 \times 24 ⇒ n = 2^2 \times 23 = 92`.
- L6 `3 \times 4 \times 14 ⇒ n = 2 \times 3 \times 13 = 78`.
- L7 `4 \times 6 \times 7 ⇒ n = 3 \times 5 \times 2^2 = 60` (link back to the 60 brackets).
- L8 `3 \times 7 \times 8` in red, struck through, purple tags on 3 and 7 flash ("both prime 2").
- L9 `3 \times 4 \times 6 \times 8 = 576 > 168` (red).
- L10 board complete (six values), count "6" appears, Answer badge "A  6", chime at end of line.

**sol2** (Chapter "Solution 2: sort by shape"). Left: list of shapes as rows; each row gets ✓ + n values or ✗.
- L1 header list: `p`, `p \times q`, `p^2 \times …`, `p \times q \times r`, `p^3 …`.
- L2 `σ(p) = p + 1 = 168 ⇒ p = 167` ✓ (167 prime).
- L3 `σ(pq) = (p+1)(q+1)`.
- L4 table of six factor pairs with "−1" underneath: (3,56)→2,55✗; (4,42)→3,41✓; (6,28)→5,27✗; (7,24)→6,23✗; (8,21)→7,20✗; (12,14)→11,13✓.
- L5 `1 + p + p^2`: 7, 13, 31 … only 7 divides 168 (p = 2).
- L6 `168 ÷ 7 = 24`: `24 = 1 + 23` → n = 92; `24 = 4 \times 6` → n = 2² × 3 × 5 = 60.
- L7 `24 = 3 \times 8` struck: 3 = 1 + 2 reuses prime 2.
- L8 triples (3,4,14)✓ → 2,3,13 → 78; (3,7,8)✗ (7−1 = 6); (4,6,7)✗ (6−1 = 5 ok but 7−1 = 6 not prime). Show all three with −1 rows.
- L9 same six numbers on the board, "use it to double-check".
  (Cubes: 1+p+p²+p³ = 15, 40, 156 none divides 168; put a small grey row `p^3: 15, 40, 156 ✗` on screen during L9 or L5; it's in verify.py. Not spoken separately; fine as a silent row, or drop it.)

**traps** (Chapter "Common traps"): one red trap card per choice, each with its extra product(s) and the total count.
- B 7: `6 + 1 = 7`: card shows `3 \times 7 \times 8 = 168`, 3 and 7 purple, "n would be 2 × 2² × 7, but 2 and 2² merge into 8: σ(56) = 120".
  (Keep that last sub-line silent/small or drop it; voice says "One prime, one block!")
- C 8: `6 + 2 = 8`: `6 \times 28`, `8 \times 21`; L next: `28 = 1 + 27`, `21 = 1 + 4 + 16`; then 27 and 4 crossed "not prime".
- D 9: `6 + 3 = 9`: adds `3 \times 56`, `56 = 1 + 55`, 55 = 5 × 11 not prime.
- E 10: `6 + 4 = 10`: adds `2 \times 84`, `2 = 1 + 1`, `σ(1) = 1`.
- A 6 green check stays at the side.

**variant** (Chapter "Your turn: forty-two"): `σ(n) = 42`, how many n? Divisor strip of 42: `1 2 3 6 7 14 21 42`.
**try2** pause, hold 5, countdown 5 (variant question visible).
**variant-answer** (Chapter "Forty-two: the answer"): L1 tiles 3 (purple), 6, 7 (purple), 14, 42; 21 grey ✗ `1+4+16`.
L2 `42 ⇒ n = 41`; `3 \times 14 ⇒ n = 2 \times 13 = 26`. L3 `6 \times 7 ⇒ n = 5 \times 2^2 = 20`. L4 answer badge "3 numbers: 20, 26, 41", chime at end.

**recap** (Chapter "Recap"): L1 rule card: "Divisor sum target → blocks `1 + p + p^2 + …` that divide it". L2 "multiply blocks to the target, each prime once" with a mini 3/7 purple reminder. L3 SignOff text "You have got this!".

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px): **"More Than 5?"** (shares no word with the title "Sum of Divisors = 168: Find Every n").
- Figure: huge `σ(n) = 168` (KaTeX) with, under it, three block tiles `1 + p`, `1 + p + p²`, `?` in green/purple and a row of
  grey "n = ?" tiles. No count, no list of n values, no choice row.

## Title / thumb pairs considered
1. "Divisors Add Up to 168: How Many Numbers?" / "Guess the Count" (64 chars: too long)
2. **"Sum of Divisors = 168: Find Every n | AMC 10 Number Theory" / "More Than 5?"** (chosen: 58 chars, search words "sum of divisors" + "AMC 10 Number Theory", thumb carries the guess-first hook)
3. "Think It's Just 167? Divisor Sum 168" / "How Many n?" (runner-up: invented-sounding trap, 167 is a real solution so it half-hints)
4. "Which Numbers' Divisors Sum to 168?" / "σ(n) = 168"
5. "Divisors Sum to 168: Find Every n | AMC 10 Sum of Divisors" / "Only One?"
