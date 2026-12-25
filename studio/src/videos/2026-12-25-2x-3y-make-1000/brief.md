# Builder brief: 2026-12-25-2x-3y-make-1000

Question `amc_practice_amc10_number_theory_template:c1-512` (AMC 10, level 4)
Prompt: How many ordered pairs \((x, y)\) of positive integers satisfy \(2x + 3y = 1000\) and \(\gcd(x, y) = 1\)?
Core trick: y = 2t, x = 500 − 3t for t = 1…166; a shared factor must divide 1000, so gcd = 1 exactly when t is odd and not a multiple of 5.
Choices (A) 33 (B) 66 (C) 67 (D) 83 (E) 166. Answer **B, 66**. Variant: 2x + 5y = 196 with gcd(x, y) = 1 → **9**.
`verify.py` asserts every number below. 55 lines. `caption_digits: true` plus `captions` overrides. Line numbers are 0-based (L0 = first line).
Hook pattern: **trap-first** (83, choice D). Sign-off `SignOff text="Keep exploring!"` on recap L2.
Duplicate check: `2026-12-14-perimeter-100-no-factor` (coprime sides with a fixed sum, no coefficients), `2026-12-25-four-plus-nine-five-ways` and
`2026-12-01-six-ten-fifteen-thousand` (count solutions, no gcd condition). None combines a parameter with a gcd test. Not duplicates.
Left out on purpose: a third method (halve the equation and use inclusion-exclusion, 166 − 83 − 33 + 16 = 66), for length.

## Packaging
Title: "2x + 3y = 1000: Which Pairs Survive? | AMC 10 Number Theory" (59). Thumb hook: **"Share Nothing?"**
Pairs considered: (1) chosen; (2) "Build 1000 From 2s and 3s: How Many Ways? | AMC 10 GCD" / "Share Nothing?" ("how many ways" is a different question, answer 166);
(3) "83 or 66? Count the Pairs | AMC 10 Number Theory" / "Which One?" (shows the answer); (4) "Can You Count These 2x + 3y Pairs? | AMC 10 GCD Problem" / "All 166?";
(5) "The Forgotten Five | AMC 10 Number Theory" / "Who's Missing?" (gives away the key prime). (1) beat (2): it asks the real question and leads with the exact equation a kid would search.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Share Nothing?" at 96 px, "Nothing?" in `#ef4343`. Figure, big: `2x + 3y = 1000` over a bar of tiles
2, 2, 2, 3, 3 with "x tiles" / "y tiles" labels. No 66, no t, no primes, no choice row.

## Global rules
- Never show 66 before `sol1-count` L3 (chime at the END of that line). The choice row on the question card is the only exception. Totals jump into place; no counter rolls through a choice value.
- 83 appears in `intro` L0 as the struck-out tempting answer, then not again before `sol1-count` L0 (choice rows aside).
- Never mark 2 and 5 as the primes to test before `sol1-key` L2. Never show t before `sol1-trade` L3.
- Never show 9 as the variant's answer, or 2 and 7 as its primes, before `variant-sol`.
- Colours: x and short tiles = purple `#7b61ff`; y and long tiles = orange `#f59e0b`; pass = green `#0cc281`; fail and traps = `#ef4343`; t = dark text in a blue `#3b82f6` pill.
- "Share a factor" always means a factor bigger than 1: keep a small chip "factor > 1" where it is said.
- Stage above y ≈ 860, maths ≥ 48 px, one idea per row, rows end before x ≈ 1880.

## Recurring widget: the tile bar
Scale 40 px per unit, tile height 110, y from 260 to 370. Short tile (2) = 80 px, long tile (3) = 120 px, value printed inside, a thin white gap drawn inside the tile (never change the widths).
- Left part x 200–600 (10 units), torn break x 600–760 marked "…", right part x 760–1240 (12 units). Bracket above from 200 to 1240, label "1000". The break hides 978 units; tag "not all tiles shown".
- All short (t = 0): 5 short tiles left, 6 right. Trade 1: the last three short tiles (x 1000–1240) become two long. Trade 2: x 760–1000 the same.
- After 166 trades: two short tiles (x 200–360), two long tiles (x 360–600), the break, four long tiles (x 760–1240).
- Trade motion: the three short tiles lift out together and two long tiles drop in; the gap is exactly 240 px both ways.
Right panel x 1300–1860 holds the counters x and y.

## Scenes
**intro**: `2x + 3y = 1000` big, with the tile bar (after 2 trades) under it, from frame 0. L0: "83" appears in a tilted card, then a red strike on "wrong". L1: three pair tiles drift under the bar, blank except "(x, y)", with "keep or throw away?".

**question** (L0 name line): the full card is up from the scene start: "How many ordered pairs (x, y) of positive integers satisfy 2x + 3y = 1000 and gcd(x, y) = 1?" plus the choice row.
L1: underline "positive integers", then `2x + 3y = 1000`. L2: underline `\gcd(x,y)=1`.

**asked**: L0: chip `\gcd(x,y)=1` → "no shared factor > 1". L1: row `(497,\ 2)`, `2\cdot497 + 3\cdot2 = 994 + 6 = 1000`, green check. L2: row `(494,\ 4)`, `988 + 12 = 1000`, tag "both even", red cross.

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-trade** (tile bar):
- L0: bar mixed (after 2 trades); one short tile and one long tile pulse, tagged "2" and "3". L1: bar all short, panel `x = 500,\ y = 0`.
- L2: trade 1 runs; `2+2+2 = 6 = 3+3`; panel `x: 500 \to 497`, `y: 0 \to 2`. L3: trade 2 runs, panel `x = 494, y = 4`; then the boxed pair `y = 2t`, `x = 500 - 3t`, with t = "number of trades". Keep the box small at the top through `sol2-count`.

**sol1-range**:
- L0: `2x + 3y = 1000`; "even" tags under 2x and 1000, then under 3y. L1: "3y even → y even" (3 is odd), `y = 2t`, green check.
- L2: the case t = 0: `(500, 0)` in red, "0 is not positive"; `t \ge 1`. L3: bar after 166 trades, `x = 500 - 3\cdot166 = 500 - 498 = 2`. L4: line of t from 1 to 166 with both ends marked, `1 \le t \le 166`.

**sol1-key** (strong beat):
- L0: tag d above x and above y. L1: `d \mid 2x`, `d \mid 3y`, arrows into the sum: `d \mid 2x + 3y = 1000`. L2: `1000 = 2^3 \cdot 5^3`, the 2 and 5 light.
- L3: two test cards, "share a 2?" and "share a 5?". On-screen note: "a shared factor > 1 always has a prime inside: 2 or 5".

**sol1-test**: the two cards side by side, left x 160–900, right x 1000–1760.
- L0, card 2: `y = 2t` "always even". L1: `500 - 3t`: 500 even, so 3t decides; mini table t = 1, 2, 3, 4 → x = 497, 494, 491, 488 (odd, even, odd, even). Result "t must be odd".
- L2, card 5: `y = 2t`, "2 has no 5 in it, so t must bring it". L3: `500 - 3t` with 500 and 3t both tagged "multiple of 5". Result "t is not a multiple of 5".

**sol1-count**:
- L0: `166 \div 2 = 83`, label "odd t: 1, 3, 5, …, 165". L1: list `5, 15, 25, \ldots, 165` in red, struck. L2: the tens digits of the same list ringed: `0, 1, 2, \ldots, 16` → "17 numbers" (0 counts too).
- L3: `83 - 17 = 66`, Answer badge "B) 66", chime at the end.

**sol2-digit**: one block, t = 1 to 10, ten 130 px cells, x from 240 + 140k (k = 0…9), y 360–490.
- L0: block appears, only the last digits emphasised. L1: 2, 4, 6, 8, 10 fade grey ("even"), 5 goes red ("multiple of 5"), then 1, 3, 7, 9 go green. L2: "4 good in every 10".

**sol2-count**: L0: 16 small block chips in two rows of 8, each "4"; `160 = 16 \times 10`, `16 \times 4 = 64`. L1: six cells 161–166; 161 and 163 green, 165 red, 162, 164, 166 grey. L2: `64 + 2 = 66`, green check, soft chime at the end.
L3: two cards: "Last digit: primes 2 and 5 only" and "List and remove: any primes".

**traps** (choice row on top, the current one lit; spoken order D, E, C, A):
- L0 D: `83` = "odd t only", the "share a 5?" card stamped "forgotten". L1: `t = 5:\ x = 500 - 15 = 485,\ y = 10`; both divided by 5 (`485 = 5\cdot97`, `10 = 5\cdot2`), red cross.
- L2 E: `166` = "every t", both test cards stamped "skipped". L3 C: `83 \div 5 = 16.6`, rounded down to 16, `83 - 16 = 67` in red.
- L4: rows of odd numbers: `1, 3, 5, 7, 9`, "…", `151, 153, 155, 157, 159`, bracket "16 groups"; then a last short row `161, 163, 165`, 165 in red; `16 + 1 = 17`.
- L5 A: `5, 10, 15, \ldots, 165`, `165 \div 5 = 33`, tag "thrown out, not kept".

**variant**: card "How many ordered pairs (x, y) of positive integers satisfy 2x + 5y = 196 and gcd(x, y) = 1?", building over L0–L1. **try2**: PauseCard, 5 s, card visible.

**variant-sol** (one row per line): L0: `y = 2t,\ x = 98 - 5t`. L1: `98 - 5\cdot19 = 3`, `1 \le t \le 19`. L2: `196 = 2^2 \cdot 7^2`; a faded 5 card with "5 doesn't divide 196".
L3: t cells 1–19 in one row (80 px cells, x from 160 + 84(t − 1)): evens fade, "10 odd". L4: 7 goes red, side note `t = 7: (63, 14)`, "both ÷ 7". 14 is already faded.
L5: `10 - 1 = 9`, nine cells green, Answer badge "9 pairs", chime at the end.

**recap**: L0: `2x + 3y = 1000` with d tags under x, y and the total. L1: two steps: "1. primes of the total", "2. count the pairs that pass". L2: SignOff from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
