# Builder brief: 2026-12-01-cube-remainders-tie

Question `amc_practice_amc10_mock_test_template:c2-153`. Answer **C = 25** (n = 4, 8, ..., 100). Variant answer **7**.
`verify.py` asserts every number below. 59 lines. Hook pattern: which is bigger / guess first. No figure in the bank: the
"figure" is two division cards side by side. Line numbers are 0-based within each scene.

Recurring visual = **two division cards**: left card `n³ ÷ (2n+1)` with remainder `r` (secondary #7b61ff),
right card `n³ ÷ (2n−1)` with remainder `s` (primary #0cc281). A tie = both remainders glow success green with "=" between.

## intro (chapter "The question")
- Frame 0: the two cards already on screen with `?` as remainders. L0 highlight `2n+1` then `2n−1`.
- L1: a "r > s ?" / "s > r ?" pair of guess chips with a balance-scale wobble; on "sometimes they tie" a third chip "r = s" pops. No values shown.

## question
- L0–L2: full question card (KaTeX): r(n) = remainder of n³ ÷ (2n+1); s(n) = remainder of n³ ÷ (2n−1); "For how many n, 1 ≤ n ≤ 100, is r(n) = s(n)?". Up by ~8 s.
- L3–L4: Choices row A 1, B 24, C 25, D 26, E 50 (≥ 48 px). L5 name line, no visual change.

## asked
- L0: same number n³ highlighted (Mark) in both cards; two different divisors underlined.
- L1: goal pill "count n with r(n) = s(n), 1 ≤ n ≤ 100".

## try1: pause card, `<Countdown seconds={5}>`, question still visible.

## sol1-table (chapter "Solution 1: make a table")
- Table: columns n = 1..12, rows r(n), s(n). Values (verified):
  n: 1 2 3 4 5 6 7 8 9 10 11 12
  r: 1 3 6 1 4 8 13 2 7 13 20 3
  s: 0 2 2 1 8 7 5 2 15 12 8 3
- L1: worked column n = 2: `8 ÷ 5 = 1 R 3`, `8 ÷ 3 = 2 R 2`; fill r=3, s=2. L2: column turns red-ish/grey "close, not a tie".
- L3: n = 4: `64 ÷ 9 = 7 R 1`. L4: `64 ÷ 7 = 9 R 1`; column 4 green, "tie!".
- L5: fill the rest of the table column by column (stepwise, no tween through values). Show which is bigger with tiny ">" "<" marks per column: r>s at 1,2,3,6,7,10,11; s>r at 5,9.
- L6: green rings around columns 4, 8, 12. L7: under them write "1, 2, 3" → "= n/4".

## sol1-why
- L1: `n = 4m` → divisors `8m + 1`, `8m − 1`.
- L2: `n³ = 64m³ = m · 64m²`.
- L3: `(8m − 1)(8m + 1) = 64m² − 1` (show as one row; then `64m² = (8m−1)(8m+1) + 1`).
- L4: `n³ = m(8m−1)(8m+1) + m` with the `m` at the end boxed.
- L5: arrows from both divisors into the product ("goes in evenly"), the trailing `+ m` labelled "left over"; note `m < 8m − 1`.
- L6: `12³ = 1728`, m = 3. L7: `1728 = 3 · 23 · 25 + 3` (`3·23·25 = 1725`); both cards show remainder 3.

## sol1-count
- L0: `4, 8, 12, …, 100` → `100 ÷ 4 = 25`. **Answer reveal here**: `<Answer>` C = 25 with chime at END of line 0. Keep the badge clear of the list.
- L1: a faint "? other n" question mark over the table's non-multiples.

## sol2-product (chapter "Solution 2: one big divisor")
- L0: `r = s = t`. L1: `n³ − t` is a multiple of `2n+1` and of `2n−1` (two check marks).
- L2: number line with 2n−1 and 2n+1 two apart, both tagged "odd". L3: `gap = 2`, cross through "shared factor 2".
- L4: `n³ − t` is a multiple of `(2n+1)(2n−1) = 4n² − 1`.

## sol2-small
- L0: `4n³ = n(4n² − 1) + n`. L1: `4(n³ − t) − n(4n² − 1) = n − 4t` → "n − 4t is a multiple of 4n² − 1" (keep this in-between row on screen).
- L2: `0 ≤ t ≤ 2n − 2` → `−7n < n − 4t ≤ n`.
- L3–L5: n = 10 example. Number line from −400 to 400 with ticks at −399, 0, 399 (multiples of 399) and a short green window from −70 to 10. L5: only 0 sits in the window. (Draw the window to scale: about 80/800 of the line.)
- L6: `7n < 4n² − 1` for n ≥ 2 → `n − 4t = 0` → `n = 4t`.

## sol2-end
- L0: n = 1: `1 ÷ 1` leaves 0, `1 ÷ 3` leaves 1, red cross.
- L1: "only multiples of 4" + "all multiples of 4 tie (Solution 1)" → 25 (re-show C badge, no second chime needed).
- L2: pill "pick it when you need a proof".

## traps (chapter "Common traps"): four red trap cards, one per line
- A = 1: table with only column n = 4 lit, rest unexplored: "stopped at first tie".
- B = 24: `4, 8, …, 96` = 24, with 100 missing → add 100 → 25.
- D = 26: `25 + 1` (n = 1), card shows r(1) = 1, s(1) = 0, ≠.
- E = 50: all even n; show columns 2, 6, 10: (3,2), (8,7), (13,12), each "off by 1".

## variant (chapter "Your turn: a variant")
- Cards change to `n³ ÷ (4n+1)` and `n³ ÷ (4n−1)`, `1 ≤ n ≤ 100`. try2 pause card `<Countdown seconds={5}>`.

## variant-sol
- L0: `(4n+1)(4n−1) = 16n² − 1`. L1: `16n³ = n(16n² − 1) + n` → `n − 16t` multiple.
- L2: `n ≥ 4` → `n = 16t`. L3: `16, 32, 48, 64, 80, 96` → 6.
- L4: small table n = 1, 2, 3: remainders (1,1) tie, (8,1), (1,5); `6 + 1 = 7`. Answer badge 7 with chime at line end.

## recap (chapter "Recap")
- L0: rule card: "Same remainder on two divisors with no common factor ⇒ the difference is a multiple of their product".
- L1: "small multiple of a big number = 0" with the n = 10 window icon.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
- Hook (96 px): **"Which Leftover Wins?"** (shares no word with the title "When Do These Remainders Tie?").
- Figure: the two division cards big, `n³ ÷ (2n+1)` vs `n³ ÷ (2n−1)`, remainders as `?` with a balance scale between. No numbers from the answer, no 25.

## meta
Title chosen: "When Do These Remainders Tie? | AMC 10 Number Theory" (52 chars). Description ends with a `CHAPTERS` placeholder line to replace with tts.py chapters.
