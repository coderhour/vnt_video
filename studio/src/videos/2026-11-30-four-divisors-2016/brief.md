# Build brief: 2026-11-30-four-divisors-2016

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-097` (difficulty 5). Answer **5** (choice C, index 2).
Variant (exactly 4 divisors adding up to 1464) answer **2** (n = 1331 = 11³ and n = 974 = 2 × 487).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. Hook pattern: "guess first" (as assigned).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.

**No bank figure.** The hero visual is the **divisor rectangle**: a rectangle (1 + p) tall × (1 + q) wide, cut by one
horizontal and one vertical line into 4 pieces: top-left 1×1 square "1", top-right 1×q strip "q", bottom-left p×1 strip
"p", bottom-right p×q block "pq". Use it schematically (not to scale; make the pq block clearly biggest). Suggested:
outer rect x 260–1060, y 160–760; cut lines at x = 360 and y = 260 (so "1" is a 100×100 square, "q" a 700×100 strip,
"p" a 100×500 strip, "pq" a 700×500 block). Side labels "1" and "p" on the left (brace), "1" and "q" on top (brace),
all ≥ 48 px. Piece fills: 1 grey, p and q primary #0cc281 at low alpha, pq secondary #7b61ff at low alpha. Right panel
(x ≥ 1150) holds the equation rows.

## intro (The question)
- Frame 0: big "4 divisors → sum = 2016" with the empty rectangle drawing itself, and a big "How many n?" with a "?" counter.
- L1 "Guess first": a pill "Guess first!" pops. L2: show "1? … or more?" as two cards (do NOT show 5 or any choice value
  as an answer; showing "1" is fine since it is not a choice).

## question
- L1 name line. L2–L3: full question card (prompt text, KaTeX), up by ~8 s. L4: choices row A 3, B 4, C 5, D 6, E 10 (≥ 48 px).

## asked
- L1 highlight "exactly 4 divisors" (Mark sweep). L2 highlight "add up to 2016" and "How many" (the goal: a COUNT of n).

## try1 — PauseCard, Countdown seconds={5}, question + choices stay visible.

## sol1-shape (Solution 1: Factor pairs)
- L2: "15 = 3 × 5" and its divisor chips 1, 3, 5, 15 pop one by one, count badge "4".
- L3: general row "n = p × q → 1, p, q, pq" (p ≠ q, both prime).
- L4: "n = p³ → 1, p, p², p³" with the example chips 1, 2, 4, 8 (n = 8).
- L5: small grey side note: "9 → 1, 3, 9 (3 divisors)", "12 → 6 divisors". Then keep two shape cards: "p × q" and "p³".

## sol1-cube
- Highlight the "p³" card. L1: row "11³ = 1331: 1 + 11 + 121 + 1331 = 1464". L2: row "13³ = 2197: … = 2380".
- Number line from 1464 to 2380 with 2016 marked in the gap between them (red tick). L3: "smaller p → smaller sum"; cross
  out the p³ card (red X). Keep these exact values: 1464 is reused in the variant.

## sol1-rect (the key visual)
- L1: draw the rectangle with side braces 1 + p (tall) and 1 + q (wide).
- L2: the two cut lines draw in; the labels 1, p, q, pq fade into the 4 pieces one at a time, synced to the words.
- L3: equation row: "1 + p + q + pq = (1 + p)(1 + q)" (area = sum of pieces).
- L4: check with 15: relabel sides 1 + 3 = 4 and 1 + 5 = 6 (pieces 1, 3, 5, 15); row "4 × 6 = 24 = 1 + 3 + 5 + 15". Green check.
- L5: back to letters; boxed goal row "(1 + p)(1 + q) = 2016".

## sol1-parity
- L1: "odd + 1 = even" chip; "only even prime: 2".
- L2: row "p = 2: 3 × (1 + q) = 2016 → 1 + q = 672". L3: "q = 671 = 11 × 61" with red X ("not prime").
- L4: row "(1 + p)(1 + q) = even × even" boxed.

## sol1-table (the factor-pair table, right panel or full width)
- L1: "2016 = 2⁵ × 3² × 7".
- L2: table builds, smaller factor first, with a "stop line" after 42 and note "44² = 1936 < 2016 < 2025 = 45²".
- L3: the 12 even×even pairs (two columns of 6 is fine): 2×1008, 4×504, 6×336, 8×252, 12×168, 14×144, 16×126, 18×112,
  24×84, 28×72, 36×56, 42×48. (32 × 63 is NOT in the list: 63 is odd.)
- L4–L5: write "a − 1" next to each small factor; strike rows 2 (1), 16 (15), 28 (27), 36 (35) in red. 8 rows left.
- L6: "b − 1" next to each big factor; 336 → 335 red ("ends in 5"). L7: 144 → 143 = 11 × 13 red; 112 → 111 = 3 × 37 red.
- L8: 504 → 503: show "primes ≤ 22: 2, 3, 5, 7, 11, 13, 17, 19 — none divide 503; 23² = 529 > 503". Green check.
- L9: green checks on 251, 167, 83, 47. Five green rows remain: (3, 503), (7, 251), (11, 167), (23, 83), (41, 47).
  Optional small n column: 1509, 1757, 1837, 1909, 1927 (only if it fits; it is not spoken, so keep it faint/small).
- L10: Answer reveal "5" (choice C) with chime at the END of the line; the one strong motion beat. Do not show "5" earlier
  (no running counter of survivors that lands on 5 before L10; a count of crossed rows is fine).

## sol2 (Solution 2: Prime ladder)
- A vertical ladder of odd primes 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43 (top at 3).
- L2: "(1 + p)² < 2016 → 1 + p ≤ 44 → p ≤ 43" row.
- L3: next to each rung "does 1 + p divide 2016?". L4: rungs 19 (20), 29 (30), 37 (38), 43 (44) turn grey with red X.
- L5: 9 rungs pass; each gets its partner q = 2016 ÷ (1 + p) − 1: 3→503, 5→335, 7→251, 11→167, 13→143, 17→111, 23→83, 31→62, 41→47.
- L6: red X on 62 ("even"), 335 ("ends in 5"), 111 ("1 + 1 + 1 = 3"). L7: red X on 143 = 11 × 13; five green rungs remain.
- L8: "When would you pick this one?" card: "many factors → check primes, not pairs".

## traps (Common traps) — four red trap cards, one per choice
- L1–L2 card E "10": "3 × 503 and 503 × 3 → same n": show the 5 pairs doubled (10 ordered pairs), then halve → 5.
- L3 card D "6": "143 looks prime … 143 = 11 × 13" → 5 + 1 = 6.
- L4 card B "4": table excerpt with the stop line; 42 × 48 hidden just below 44 → 5 − 1 = 4 ("41 and 47 both prime").
- L5 card A "3": 503 and 251 crossed as "too big to check" → 5 − 2 = 3; note "test primes up to √".

## variant (Your turn: a variant) + try2 (PauseCard, seconds={5})
- Card: "exactly 4 divisors, sum = 1464. How many n?" Keep it visible during the pause.

## variant-answer
- L1: callback to the sol1-cube row "11³ = 1331 → 1 + 11 + 121 + 1331 = 1464" — green check, counter "1".
- L2: "p = 2: 1 + q = 1464 ÷ 3 = 488". L3: "q = 487, no prime ≤ 22 divides it" — green check, counter "2", "n = 2 × 487 = 974".
- L4: even pairs of 1464 = 2³ × 3 × 61 struck in red: 2 × 732 (1), 4 × 366 (365 = 5 × 73), 6 × 244 (243 = 3⁵), 12 × 122 (121 = 11²).
- L5: answer "2": 1331 and 974 (chime at end of line).

## recap (Recap)
- L1: the two shape cards "p × q" and "p³". L2: the divisor rectangle with "(1 + p)(1 + q)". L3: SignOff.

## Thumb
- Chip "AMC 10 Practice". Hook (96 px): **"Only One? Guess!"** (shares no word with the title). Figure: the divisor
  rectangle, big, with pieces 1, p, q, pq and a bold "= 2016" beside it. No answer, no choices.
