# Builder brief: 2026-12-22-palindrome-bases-2025

Question `amc_practice_amc10_mock_test_template:c4-068` (AMC 10, level 5). Answer **9 = choice D**.
Palindromic bases: 20 (5,1,5), 44 (1,2,1), 74 (27,27), 80 (25,25), 134 (15,15), 224 (9,9), 404 (5,5), 674 (3,3), 2024 (1,1).
`verify.py` asserts every number below. 60 lines. Hook: "which is bigger / guess first" (more than ten or fewer?).
Sign-off: `<SignOff text="You have got this!" />` on the last recap line.
Related (not a duplicate): `2026-12-01-equal-digits-2024` used a(b+1) for repdigits of 2024; this one is palindromes,
the new work is the three-digit case.

## Global rules
- **Digits are boxed numbers.** Always draw a base-b numeral as a row of rounded boxes, one number per box (27 is ONE box), with a
  small subscript chip "base b". Never write "2727" or "515" as a plain string.
- Never show 9 / "nine bases" / a full list of the 9 bases before `sol1-small` line 3. A running tally chip is fine
  ("two digits: 7", "three digits: 2"), the total appears only on that line (Answer + chime at line end).
- Never show the base 20 match before `sol1-three` line 5. In the intro/question only base 44 (1,2,1) and base 10 (2,0,2,5) are shown.
- Variant answer 5 only on `variant-sol` line 4.
- "a(b+1)" on screen as `a(b+1)`, spoken "a times b plus one": keep the parentheses visible whenever spoken.
- Captions: caption_digits is on; long number lines fit in 2 caption lines (check `sol1-two` line 4 and `variant-sol` line 2).

## Scenes
**intro** (figure from frame 0): big "2025" centre-top. Below, two readouts: `base 10 → [2][0][2][5]` (red ✗, mirror arrow fails)
and `base 44 → [1][2][1]` (green ✓, a mirror line through the middle box). Line 2: two big chips "MORE than 10" / "FEWER than 10"
with a "?" (purple). No other base.

**question**: full prompt card (KaTeX) with the example; L3 highlight the example (base 44 → 1,2,1 boxes). L4 choice row
A 6, B 7, C 8, D 9, E 11 (≥48 px). L5 name line.

**asked**: goal pill "count bases b, 2 ≤ b ≤ 2024, where 2025 is a palindrome". L2: "digits in base b: 0, 1, …, b − 1". L3: one box
containing 27 with label "one digit (base 74)" — fine to show, it doesn't reveal the count.

**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-count**: a horizontal number line of bases 2 … 2024 (log-ish, not to scale is fine but label it with tick numbers only),
split into three coloured bands as the lines land:
- L2: `2025 = 45²`. L3: `base 45 → [1][0][0]` next to `100 in base 10`.
- L4: band "b ≥ 46: 2 digits" (green).
- L5: `12³ = 1728 < 2025 < 2197 = 13³`.
- L6: band "13 ≤ b ≤ 45: 3 digits" (purple), band "2 ≤ b ≤ 12: 4+ digits" (grey).
Keep this 3-band bar as a small header strip in the next three scenes, highlighting the active band.

**sol1-two**:
- L1: boxes `[a][a]` base b. L2: `[a][a]_b = a·b + a = a(b + 1)` (row morph: a·b + a → a(b+1)).
- L3: `a(b+1) = 2025`, condition chip `b ≥ 46` (so b+1 ≥ 47).
- L4–L5: divisor row: 1, 3, 5, 9, 15, 25, 27, 45 greyed out (below 47), then 75, 81, 135, 225, 405, 675, 2025 light up one by one with the voice.
  Optional small note `2025 = 3⁴ · 5²` above the row.
- L6: table row `b+1 = 75 → b = 74, a = 2025 ÷ 75 = 27 → [27][27]`.
- L7: fill the full table (b+1 | b | a): 75|74|27, 81|80|25, 135|134|15, 225|224|9, 405|404|5, 675|674|3, 2025|2024|1. Tally chip "2 digits: 7".
  All a < b (point out lightly, the trap scene revisits 45).

**sol1-three**:
- L1: boxes `[a][c][a]` base b, 13 ≤ b ≤ 45.
- L2: "first digit = how many b² fit in 2025". L3: "last digit = remainder of 2025 ÷ b".
- L4: a 33-cell grid (e.g. 3 rows × 11) of bases 13–45, each cell "b: first | last". Fill it with a fast sweep (left→right), mismatches
  dim grey. Values (b: first, last): 13:11,10 14:10,9 15:9,0 16:7,9 17:7,2 18:6,9 19:5,11 20:5,5 21:4,9 22:4,1 23:3,1 24:3,9 25:3,0
  26:2,23 27:2,0 28:2,9 29:2,24 30:2,15 31:2,10 32:1,9 33:1,12 34:1,19 35:1,30 36:1,9 37:1,27 38:1,11 39:1,36 40:1,25 41:1,16
  42:1,9 43:1,4 44:1,1 45:1,0. During L4 do NOT yet highlight 20 or 44 (fill them dim like the rest, or leave those two cells blank until their line).
- L5: base 20 cell turns green; side working `2025 = 5·400 + 1·20 + 5 → [5][1][5]`.
- L6: base 44 cell turns green; `2025 = 1·44² + 2·44 + 1 → [1][2][1]`.
- L7: tally chip "3 digits: 2".

**sol1-small**:
- L1: list of 11 numerals, boxes (each digit < 10 here, so boxes small): 2: 11111101001, 3: 2210000, 4: 133221, 5: 31100, 6: 13213,
  7: 5622, 8: 3751, 9: 2700, 10: 2025, 11: 1581, 12: 1209 (as boxes; 11 → [1][5][8][1], 12 → [1][2][0][9]).
- L2: each gets a red ✗ in a quick sweep. Tally "4+ digits: 0".
- L3: `7 + 2 + 0 = 9` big; Answer badge "D  9" with chime at line end; the intro's "FEWER than 10" chip pops green.

**sol2**:
- L1: the 33-cell grid shrinks to the side. L2: row `last digit = a ⇒ b | 2025 − a` (since a < b, remainder a means 2025 − a is a multiple of b).
- L3: group table, one row per first digit (10 rows):
  a=1: b 32–45, test 2024 | a=2: 26–31, 2023 | a=3: 23–25, 2022 | a=4: 21–22, 2021 | a=5: 19–20, 2020 | a=6: 18, 2019 |
  a=7: 16–17, 2018 | a=9: 15, 2016 | a=10: 14, 2015 | a=11: 13, 2014. (No base has first digit 8: just skip it.)
- L4–L5: row a=1 highlighted; `2024 = 44 × 46` → green ✓ base 44.
- L6: row a=5; `2020 = 20 × 101` → green ✓ base 20.
- L7: remaining rows get red ✗; show `2023 = 7 × 17²` on the a=2 row (the one spoken). Factorizations for others available if wanted:
  2022 = 2·3·337, 2021 = 43·47, 2019 = 3·673, 2018 = 2·1009, 2016 = 2⁵·3²·7 (15 ∤ 2016), 2015 = 5·13·31, 2014 = 2·19·53.

**sol2-bonus**: L1 `2025 = 45² = (44 + 1)²`. L2: `(44+1)² = 1·44² + 2·44 + 1 → [1][2][1]` beside `11² = 121 = (10+1)²`.
L3: chip "10 checks vs 33".

**traps**: one red trap card per line:
- L1 B 7: "two-digit only: 7 + 0" (the 7 two-digit bases, three-digit missing).
- L2 C 8: "7 + base 44 = 8, base 20 missed" (show [5][1][5] faded with ✗-missed tag).
- L3–L4 A 6: "7 − 1 = 6: skipped base 2024", show `base 2024 → [1][1]` with ✓ "still a palindrome".
- L5 E 11: "11 > 9: only 9 bases work".
- L6: `base 44 → [45][45]?` struck red; "45 is not a digit in base 44 (digits 0–43)"; real form [1][2][1].

**variant**: card "For how many bases b, 2 ≤ b ≤ 224, is 225 a palindrome?" Then **try2** pause, `<Countdown seconds={5}>`.

**variant-sol**:
- L1: `225 = 15²`, band "b ≥ 16: 2 digits".
- L2: divisors 1,3,5,9,15 grey; 25, 45, 75, 225 light → bases 24 [9][9], 44 [5][5], 74 [3][3], 224 [1][1]. Tally 4.
- L3: `6³ = 216 ≤ 225 < 343 = 7³`, bases 7–15: groups a=4 (7): 221 ✗; a=3 (8): 222 ✗; a=2 (9,10): 223 ✗; a=1 (11–15): 224 = 14 × 16 ✓ → base 14 [1][2][1].
- L4: bases 2–6: 11100001, 22100, 3201, 1400, 1013 all ✗; `4 + 1 + 0 = 5`, Answer "5" chime at line end.

**recap**: one-sentence card (key idea), then SignOff "You have got this!".

## Thumb
Chip "AMC 10 Practice". Hook (96 px): **"More Than 10?"** (shares no word with the title).
Figure: huge "2025" with two boxed readouts under it: `[1][2][1]` base 44 (green, mirror line) and `[?][?][?]` base ? (purple),
small mirror arrows. No count, no 9, no choice row.

## Title / thumb pairs considered
1. "2025 as a Palindrome: How Many Bases? | AMC 10 Number Theory" + "More Than 10?" (chosen)
2. "Which Bases Make 2025 a Palindrome? | AMC 10 Number Theory" + "More Than 10?"
3. "Base 44 Gives 1, 2, 1. What Else? | AMC 10 Number Theory" + "Same Backwards?"
4. "2025 Backwards in Base b: How Many? | AMC 10 Bases" + "Mirror Numbers?"
5. "Same Both Ways: 2025 in Every Base | AMC 10 Number Theory" + "Count Them All?"
Chosen 1 over 2: it front-loads "2025" and "Palindrome" (the search words) and asks the count question that matches the guess hook.
