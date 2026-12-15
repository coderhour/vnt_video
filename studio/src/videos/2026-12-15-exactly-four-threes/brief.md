# Builder brief: 2026-12-15-exactly-four-threes

Question `amc_practice_amc10_number_theory_template:c3-001` (AMC 10, level 5): for how many integers n, 1 ≤ n ≤ 500, is 81
the largest power of 3 that divides 5ⁿ + 4ⁿ? Choices 18 / 19 / 28 / 37 / 55. **Answer B, 19**
(n = 9m, m odd, 3 ∤ m, m ≤ 55: n = 9, 45, 63, 99, 117, …, 477, 495). Core fact: even n → no 3s; odd n → threes = 2 + (threes in n).
Checks: `verify.py` (brute force + every number on screen). Variant: 27 the largest power of 3 dividing 7ⁿ + 2ⁿ, 1 ≤ n ≤ 100 → **11**
(n = 3m, m odd, 3 ∤ m, m ≤ 33: 3, 15, 21, 33, 39, 51, 57, 69, 75, 87, 93).
Hook pattern: trap-first (as assigned), trap = C, 28. Sign-off: "Keep exploring, and I'll see you next time!"
(`<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`). 59 lines (do not add lines). `caption_digits: true`
(add `captions` overrides if a caption reads badly, e.g. "5 to the n plus 4 to the n" is fine; "x y" may be shown as "xy").

Title: "When Does 81 Exactly Divide 5ⁿ + 4ⁿ? | AMC 10 Number Theory" (59 chars). **Thumb hook: "Think It's 28?"** (28 in red `#ef4343`).
Pairs considered: (1) "When Does 81 Exactly Divide 5ⁿ + 4ⁿ? | AMC 10 Number Theory" + "Think It's 28?" ← chosen;
(2) "Think It's 28? Count the Threes | AMC 10 Number Theory" + "Exactly 81?"; (3) "5ⁿ + 4ⁿ and Exactly Four 3s | AMC 10
Number Theory" + "Think It's 28?"; (4) "When Is 81 the Top Power of 3? | AMC 10 Number Theory" + "Four 3s, Not Five"; (5) "Nine Minus
Four Cracks 5ⁿ + 4ⁿ | AMC 10 Number Theory" + "How Many n?". (1) beat (3): it carries the searchable 81 and 5ⁿ + 4ⁿ and the
question itself, while the trap lives on the thumb, so the pair shares no word.

## Global rules
- Never show 19 as a result (badge, "= 19", ✓ on B) before sol1-count L6. Chime at the END of sol1-count L6 (and a soft one
  at the end of sol2 L9, "Nineteen again!"). Never show 11 (variant answer) before variant-sol L5 (chime at its end).
- Never show the count 28 (odd m ≤ 55) before sol1-count L4, the 9 (odd multiples of 3) before sol1-count L5. No running counter
  ticking through 18 / 19 / 28 / 37 / 55. Lists use "…" plus a final count chip.
- In the intro, "28" appears ONLY as the struck-through red trap chip; the choice row has no highlight until sol1-count L6.
- The table (sol1-table) must not show the pattern rule "2 + threes in n" before L5, and must not show rows for n = 9 / 15
  before L4.
- Colour code used all video: a "3" token = green `#0cc281` circle (r ≈ 34) with white digit 48 px; a 5th "3" that must NOT be there
  = red outline token with a red ✗. Even/no-threes = grey. In sol1-why, x = 5^m is purple `#7b61ff` and y = 4^m is orange
  `#f59e0b` (keep these two colours for x and y everywhere they appear). Traps `#ef4343`, correct ✓ `#21c45d`. Stage above y ≈ 860.
  All math ≥ 48 px; `\dfrac` never `\frac`; KaTeX in JS strings needs doubled backslashes.
- The core figure, reused all video: **the "threes meter"**: Tex `5^n + 4^n` (≥ 80 px) with a row of 5 token slots under it
  labelled `3^1 … 3^5`; slots 1–4 form a green-bordered box labelled `81 = 3^4` ✓ and slot 5 sits outside, labelled `243 = 3^5`
  with a red "must stay empty" frame. Filling tokens shows how many threes a given n gives (fill = token pops into its slot, one
  at a time, ~6 frames apart).

## Scenes

**intro** (≤ 8 s; figure from frame 0). Frame 0: the threes meter centred (Tex at y ≈ 260, slots y ≈ 470, slots x 560–1360,
spacing 200). L1: a red chip "28?" drops in top-right (x ≈ 1550, y ≈ 160) and gets a red strike on "It's wrong". L2 ("one three too
many"): four green tokens drop into slots 1–4, then a fifth red token wobbles into slot 5 and flashes red. Do NOT label which n.

**question** L1–L2: full question card (Tex): "For how many integers n with 1 ≤ n ≤ 500 is 81 the largest power of 3 that divides
5ⁿ + 4ⁿ?" fully up by ~8 s (start it at L1 start). L3: `Choices` row (A) 18 (B) 19 (C) 28 (D) 37 (E) 55, no highlight. L4 name
line, no change.

**asked** L1: `81 = 3^4` → green check "divides"; `243 = 3^5` → red "does NOT divide"; the meter returns small at the right, with
4 green slots and the red 5th slot (empty). L2: `5^{500}` shown huge then shrinking with a "too big!" grey tag; text chip
"Count the 3s" (green).

**try1** pause card: question + choices visible, `<Countdown seconds={5}>`, tick per second.

**sol1-even** (chapter "Solution 1: count the threes"). A two-column "remainder by 3" panel. L1: header "÷ 3 → remainder".
L2: row `4 → 1`, then `4^2, 4^3, … → 1`; row `25 = 5^2 → 1` (do not show `5 → 2`: the voice never says it). L3: `n` even: `5^n = 25^{n/2} → 1`, `4^n → 1`,
`1 + 1 = 2` (sum row). L4: the meter shows 0 tokens, grey "no 3s"; big tag "n is odd" (purple). Keep everything said on screen.

**sol1-nine** L1: `5 = 9 - 4` with "by 9: 5 acts like −4" (Tex `5 \equiv -4 \pmod 9` is fine as a small side note; spoken
words are on screen as text). L2: `5^n \to (-4)^n = -4^n` (n odd, mark "odd n" in purple) and `-4^n + 4^n = 0` with the two
4ⁿ terms cancelling (strike both). L3: meter: 2 green tokens drop into slots 1–2, label "every odd n: 9 divides it".

**sol1-table** A table, columns `n` | `5^n + 4^n` | `3s`, rows appear on their lines (row height ≈ 80, x 300–1300):
- L2: `1 | 9 | 2`, then `3 | 189` (3s cell blank for now).
- L3: `= 27 \times 7`, 3s = 3; then rows `5 | 4149 = 9 \times 461 | 2` and `7 | 94509 = 9 \times 10501 | 2`.
- L4: `9 | 2215269 = 81 \times 27349 | 4` (highlight row green), `15 | … | 3` (value may be "…", it's big).
- L5: a fourth column "threes in n": 0, 1, 0, 0, 2, 1 fades in and the rule card `3s = 2 + (3s in n)` appears (purple border)
  at the right (x ≈ 1400–1860). Use the table helper so numbers stay ≥ 48 px; shrink the table font, not the digits, under 48.

**sol1-why** Right panel keeps the rule card small (top-right). Left: algebra rows, one per line, never skipping a step:
- L1: `x = 5^m`, `y = 4^m` (colour-coded), then `5^{3m} + 4^{3m} = x^3 + y^3`, with a "×3" arrow from m to 3m.
- L2: `x^3 + y^3 = (x + y)(x^2 - xy + y^2)`.
- L3: under it, `x^2 - xy + y^2 = (x + y)^2 - 3xy` (the second factor box slides down into this row).
- L4: under `(x+y)^2` a tag "≥ two 3s" (two green tokens), under `3xy` "exactly one 3" (one token) with small note
  "x, y: no 3s".
- L5: result `(x^2 - xy + y^2)` → "exactly one 3"; big tag "tripling n: +1 three" (green), meter-style +1 token.
- L6: new row: `x^k + y^k = (x + y)(x^{k-1} - x^{k-2}y + \dots + y^{k-1})` with "k terms" brace, k odd, 3 ∤ k (examples 5, 7).
- L7: each term gets a small "→ 1" (remainder by 3) under it; then "sum → same as k → not 0" and tag "×k: +0 threes" (grey).
  Example on screen for k = 5 is fine: five "1"s summing to 5, "5 → 2 by 3".

**sol1-count** L1: rule card big: `3s in (5^n + 4^n) = 2 + (3s in n)` with "proven ✓". L2: `2 + ? = 4 → ? = 2` → "9 | n, 27 ∤ n".
L3: `n = 9m`, "m odd", "3 ∤ m". L4: `9m \le 500 \Rightarrow m \le 55` (show `500 ÷ 9 ≈ 55.6`), then a strip of odd m
1, 3, 5, …, 55 (show as "1, 3, 5, …, 55") with count chip "28". L5: in that strip, red strikes on 3, 9, …, 51 shown as
"3, 9, 15, …, 51" with count chip "9". L6: `28 - 9 = 19` → badge "19" and ✓ on choice B (chime at line end).

**sol2** (chapter "Solution 2: nine minus four"). Equation rows, top to bottom:
- L1: `5^n = (9 - 4)^n`.
- L2: expansion `(9-4)^n = \dots + \binom{n}{2}9^2(-4)^{n-2} + \binom{n}{1}9(-4)^{n-1} + (-4)^n` (write from the 9³ end:
  `[\text{terms with } 9^3 \text{ or more}]` first); the `(-4)^n = -4^n` term strikes out against `+ 4^n` (both red-struck).
- L3: highlight term `9n \cdot 4^{n-1}` (green box) and label "9n × power of 4".
- L4: highlight `-\binom{n}{2} \cdot 81 \cdot 4^{n-2}` (purple box), label "minus sign" small.
- L5: grey box on the "9³ or more" part, label `9^3 = 729 = 3^6`: "6+ threes → never matter".
- L6: `81 \mid 9n \Rightarrow 9 \mid n`.
- L7: `\binom{n}{2} = \dfrac{n(n-1)}{2}` with "9 | n" → `\binom{n}{2}\cdot 81` "has 3^6" (grey it out like the 9³ box).
- L8: only `9n \cdot 4^{n-1}` remains bright; `243 \nmid 9n \Rightarrow 27 \nmid n`.
- L9: same rule card "n odd, 9 | n, 27 ∤ n" → "19" (soft chime at end).
- L10: tip card "Pick it when the bases add to 9: 5 + 4 = 9".

**traps** (chapter "Common traps"). Four red trap cards, one per line, each with its count shown as a sum/list:
- L1: C 28: "odd multiples of 9: 9, 27, 45, …, 495 → 28"; then n = 27 on the meter: 5 tokens (5th red) "2 + 3 = 5 threes".
- L2: D 37: "multiples of 9: 55, minus multiples of 27: 18 → 55 − 18 = 37"; tag "even n like 18 → 0 threes".
- L3: E 55: "500 ÷ 9 → 55 multiples of 9, no checks".
- L4: A 18: "19 − 1 = 18: missed n = 495 = 9 × 55" (495 highlighted, `495 \le 500`).

**variant** (chapter "Your turn: a variant"). L1: Tex `7^n + 2^n` big. L2: full variant card: "For how many n, 1 ≤ n ≤ 100, is
27 the largest power of 3 that divides 7ⁿ + 2ⁿ?" (no choices). Meter variant: 3 green slots + red 4th slot `81 = 3^4`.

**try2** pause card with the variant card visible, `<Countdown seconds={5}>`.

**variant-sol** L1: `7 + 2 = 9`; "even n: 1 + 1 = 2 by 3 → n odd" (7 → 1, `2^2 = 4` → 1). L2: rule card `3s = 2 + (3s in n)`,
`2 + ? = 3 → ? = 1`. L3: `n = 3m`, m odd, 3 ∤ m, `3m \le 100 \Rightarrow m \le 33`. L4: strip "1, 3, 5, …, 33" chip 17; red strikes
on 3, 9, 15, 21, 27, 33 (all six listed, spoken). L5: `17 - 6 = 11` badge (chime at end).

**recap** (chapter "Recap"). L1: card "a + b = 9, neither a multiple of 3 → write a = 9 − b" (`5 = 9 - 4`, `7 = 9 - 2` as
examples). L2: rule `\text{odd } n:\ 3s = 2 + (3s \text{ in } n)`; `\text{even } n: 0`. L3: `<SignOff … text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 28?" at 96 px, "28" in red `#ef4343`. Figure: big `5^n + 4^n` (≈ 150 px) with the
threes meter under it: four green "3" tokens in a green box labelled `81` and a fifth red "3" token with a red ✗ outside the box.
No answer (no 19), no choice row, no captions.
