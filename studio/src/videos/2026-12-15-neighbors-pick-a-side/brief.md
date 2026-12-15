# Builder brief: 2026-12-15-neighbors-pick-a-side

Question `amc_practice_amc10_number_theory_template:c4-142` (AMC 10, level 5): for how many n, 2 ≤ n ≤ 100, are there exactly 4
integers x, 0 ≤ x ≤ n − 1, with x² − x divisible by n? Choices A 30, B 32, C 34, **D 56** (correct_index 3), E 64.
`verify.py` passes (brute force 56; rule "good x count = 2^(number of different primes)" checked for n ≤ 2000; variant 24).
60 narration lines, `caption_digits: true`. Hook pattern: **surprise** (as assigned): "n = 30 has 8 good x, n = 32 only 2".
Sign-off: "Keep that pencil moving!" → `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Thumb hook: **"30 Beats 32?"** (title "x² − x Divisible by n: Why Exactly 4? | AMC 10 Number Theory"; runner-up title
"30 Has 8 Answers, 32 Has Only 2" lost: no search words "x² − x divisible by n").

Line numbers below are 0-based within each scene (`at(scene, i)`). Vocabulary on screen: a **good x** = x in 0..n−1 with n | x² − x.
Colours: block 4 (and any power of 2) = primary green `#0cc281`; block 3 = secondary purple `#7b61ff`; good x chips = success `#21c45d`.

## Global rules
- Never show **56** (or highlight choice D) before `sol1-count` line 6. Running totals in `sol1-count` must never pass through 56 early
  (show 36, then 36 + 13, then … only line 6 writes "= 56").
- Never show the rule "4 good x ⇔ 2 different primes" as text before `why-grid` line 4; never "2^k" / "doubles" before `why-grid` line 2.
- The variant answer **24** only on `variant-solve` line 1 (last line); never in the try2 card.
- Spoken = shown: every number the voice says is on screen at that moment (captions are digits).

## Scenes

### intro (chapter "The question", 2 lines) — figure from frame 0
Two number-chip strips, stacked: `n = 30`: chips 0..29 (two rows of 15 if needed), the 8 good ones green: **0, 1, 6, 10, 15, 16, 21, 25**,
with a counter "8 good x". `n = 32`: chips 0..31, only **0, 1** green, counter "2 good x". Small header "x² − x divisible by n".
Line 0: strips light up (30 first, then 32). Line 1: a red "bigger n, fewer answers?" tag between the counters.

### question (4 lines)
Full question card by ~8 s (KaTeX): "For how many integers n with 2 ≤ n ≤ 100 are there exactly 4 integers x with 0 ≤ x ≤ n − 1 for which
x² − x is divisible by n?" Line 3: choice row A 30, B 32, C 34, D 56, E 64 (`Choices`, ≥ 48 px). Lines 0–2 highlight the three clauses.

### asked (3 lines)
Line 0 "Hi, I'm Vantee." (shared name clip). Line 1: definition chip "good x: n divides x² − x". Line 2: goal chip "exactly 4 good x".

### try1 (pause, hold 5): `<Countdown seconds={5}>`, question card still visible.

### explore (chapter "Spot the pattern", 8 lines)
Left: equation morph x² − x → **x(x − 1)** on line 1, with two adjacent boxes labelled "x" and "x − 1" and a "neighbors" brace.
Right: a growing table `n | good x | count | primes`.
- Line 2: "0 · (−1) = 0, 1 · 0 = 0" small note; 0 and 1 marked "always".
- Lines 3–4: row n = 6: chips 0..5, check 3 (3 · 2 = 6) on line 3, 4 (4 · 3 = 12) on line 4 → good {0, 1, 3, 4}, count **4**.
- Line 5: row n = 8: good {0, 1}, count **2**.
- Line 6: row n = 12: good {0, 1, 4, 9}, count **4** (show 4 · 3 = 12, 9 · 8 = 72 = 6 · 12 as tiny checks).
- Line 7: fill the "primes" column: 6 = 2 · 3, 12 = 2² · 3 (both "2 primes", green), 8 = 2³ ("1 prime"). Circle the 2-prime rows.

### why-blocks (chapter "Why it doubles", 9 lines)
- Lines 0–1: two neighbor boxes x, x − 1; "gcd = 1"; line 1 shows "a common factor divides x − (x − 1) = 1".
- Line 2: 12 splits into two coloured blocks: **4** (green) and **3** (purple).
- Line 3: the 4-block refuses to split (a 2 in each box crossed out in red), then drops whole into one box.
- Line 4: the 3-block likewise; each block gets a two-way arrow "x or x − 1".
- Line 5: a 2 × 2 choice table (4 → x / x−1 by 3 → x / x−1) with "2 × 2 = 4".
- Line 6: cell [4 in x, 3 in x−1] → **x = 4** (check: 4 = 4·1, 3 = 3·1).
- Line 7: cell [3 in x, 4 in x−1] → **x = 9** (9 = 3·3, 8 = 4·2).
- Line 8: cells [both in x] → **0**, [both in x−1] → **1**. The four results match the n = 12 row {0, 1, 4, 9} from `explore`.

### why-grid (5 lines)
- Line 0: a 3-row × 4-column grid. Columns = remainder ÷ 4 (0,1,2,3, green header), rows = remainder ÷ 3 (0,1,2, purple header).
  Drop 0..11 in one at a time into their cells. Exact layout (row r, column c):
  row 0: `0 9 6 3`; row 1: `4 1 10 7`; row 2: `8 5 2 11` (checked in verify.py `GRID`). Highlight the 4 good cells:
  (col 0,row 0) = 0, (col 1,row 1) = 1, (col 0,row 1) = 4 ("x multiple of 4, x − 1 multiple of 3"), (col 1,row 0) = 9.
- Line 1: ghost a second number trying to enter a filled cell, red "differ by a multiple of 12 — but 0..11 are less than 12 apart".
- Line 2: doubling ladder: 1 prime → 2, 2 primes → 4, 3 primes → 8; tag "30 = 2 · 3 · 5 → 8" (callback to intro strip).
- Line 3: "32 = 2⁵ → 2".
- Line 4: rule card (big): **4 good x ⇔ exactly 2 different primes**.

### sol1-count (chapter "Solution 1: List the pairs", 7 lines)
Build a grouped list, one row per prime pair, with counts; running total in a corner box.
- Line 1: 2 & 3: 6, 12, 18, 24, 36, 48, 54, 72, 96 → **9**.
- Line 2: 2 & 5: 10, 20, 40, 50, 80, 100 → **6**; 2 & 7: 14, 28, 56, 98 → **4**; 2 & 11: 22, 44, 88 → **3**.
  NOTE: 56 appears here as a member of the 2 & 7 list; show it as a plain grey list number, never highlighted.
- Line 3: 2 & 13: 26, 52; 2 & 17: 34, 68; 2 & 19: 38, 76; 2 & 23: 46, 92 → **2 each**; 2 & 29/31/37/41/43/47: 58, 62, 74, 82, 86, 94 → **1 each**.
  Subtotal box "9 + 6 + 4 + 3 + 4·2 + 6·1 = **36**".
- Line 4: smallest prime 3: 3 & 5: 15, 45, 75 (3); 3 & 7: 21, 63; 3 & 11: 33, 99; 3 & 13/17/19/23/29/31: 39, 51, 57, 69, 87, 93 → "3 + 10 = **13**".
- Line 5: smallest prime 5: 35, 55, 65, 85, 95 → **5**; smallest prime 7: 77, 91 → **2**.
- Line 6: "36 + 13 + 5 + 2 = **56**", answer reveal (`Answer` with chime at the END of the line), choice D highlighted.

### sol2-leftovers (chapter "Solution 2: Count the leftovers", 6 lines)
A bar/strip "2 … 100: 99 numbers" split into three coloured segments.
- Line 2: "1 prime: 25 primes + 10 powers (4, 8, 16, 32, 64, 9, 27, 81, 25, 49) = **35**".
- Line 3: "3 primes: 30, 42, 60, 66, 70, 78, 84, 90 = **8**"; "4 primes: 2 · 3 · 5 · 7 = 210 > 100".
- Line 4: "99 − 35 − 8 = 56" with a green check "matches".
- Line 5: small "when to pick it" note.

### traps (chapter "Common traps", 8 lines) — four red trap cards, two lines each
- A **30** (lines 0–1): "only p · q, each prime once" = 30 numbers; missing example **12 = 2² · 3** (good x {0, 1, 4, 9}: 4 of them) shown green.
- B **32** (lines 2–3): "exactly 4 divisors" = 30 + {8, 27} = 32; 8 = 2³, 27 = 3³ each tagged "1 prime → 2 good x".
- C **34** (lines 4–5): "2 prime factors with repeats" = 30 + {4, 9, 25, 49} = 34; 9 = 3 · 3 → "1 prime → 2 good x".
- E **64** (lines 6–7): "at least 2 different primes" = 56 + 8 = 64; the 8 three-prime numbers (30, 42, 60, 66, 70, 78, 84, 90),
  30 tagged "3 primes → 8 good x". (56 is already revealed here, fine.)

### variant (chapter "Your turn: a variant", 1 line) + try2 (pause, hold 5, `<Countdown seconds={5}>`)
Card: "Same question, but 2 ≤ n ≤ 50: how many n have exactly 4 good x?" No answer on the card.

### variant-solve (2 lines)
- Line 0: "2 … 50: 49 numbers"; "1 prime: 15 primes + 8 powers (4, 8, 16, 32, 9, 27, 25, 49) = 23".
- Line 1: "3 primes: 30, 42 = 2"; "49 − 23 − 2 = **24**" (chime at end of line).

### recap (chapter "Recap", 3 lines)
Line 0: the two neighbor boxes with the blocks sliding to sides; key card "Neighbors share no factor → each prime block picks a side".
Line 1: ladder "1 prime → 2 · 2 primes → 4 · 3 primes → 8". Line 2: `SignOff` "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook **"30 Beats 32?"** at 96 px ("30" and "32" can be coloured, "Beats" in red). Figure: the intro's two chip strips, big:
"n = 30" with its 8 green chips (0, 1, 6, 10, 15, 16, 21, 25) and "n = 32" with only 0, 1 green; counters "8" and "2" in big badges.
No 56, no choices, no captions. Shares no word with the title.
