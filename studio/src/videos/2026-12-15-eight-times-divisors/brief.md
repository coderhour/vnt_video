# Builder brief: 2026-12-15-eight-times-divisors

Question `amc_practice_amc10_number_theory_template:c4-066` (AMC 10, level 5): d(n) = number of positive divisors of n.
Sum of all positive integers n with n = 8·d(n)? Choices A 80 · B 96 · C 128 · **D 176** · E 256 (correct_index 3).
Solutions n = 80 (d = 10) and n = 96 (d = 12). `verify.py` asserts every number below (brute force to 200 000,
both methods, the 16-cell table, the traps, the variant). 60 narration lines. Hook pattern: **surprise** (assigned; fits).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).
Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on recap line 2).

Title: "80 Has 10 Divisors. Who Else? | AMC 10 Number Theory" (52 chars). Thumb hook: **"Find Them ALL"**.
Pairs considered: (1) "80 Has 10 Divisors. Who Else?" / "Find Them ALL" (chosen); (2) "n = 8 × Its Divisor Count?" / "Only 80?";
(3) "Eight Times Its Divisors: Find Every n" / "Just One?"; (4) "Is 80 the Only One?" / "8 × d(n) = n"; (5) "A Number 8× Its Divisor Count" / "How Many?".
(1) beat (2): it leads with a concrete, checkable fact from the problem (numbers beat formulas in the feed), and "Find Them ALL"
shares no word with the title while naming the real task (the sum of ALL solutions).

## Global rules
- Never show 176 as a result, a sum, or highlighted before `answer` line 0. (176 appears in the sol1-list table only as a
  candidate cell with d = 10 vs needs 22, marked ✗ like the rest; don't emphasise it.)
- Never show 96 as a solution before `sol1-list` line 3 ("Ninety-six has twelve divisors…"). 80 is fine from frame 0 (hook).
- The choices row (A 80 · B 96 · C 128 · D 176 · E 256) is shown in `question` from line 1 and in try1 (not read aloud, that's fine).
- Notation on screen: d(n), √n, n = 2^a · k (k odd). Use `\dfrac`, ≥ 48 px. "root n" = √n.
- Every in-between row the voice skips goes on screen (see sol1-ceiling, sol2-cases, variant-sol).

## Scenes
**intro** (2 lines, chapter "The question" at 0:00). Frame 0: big "80" with its divisors laid out as 5 pair-arcs:
1·80, 2·40, 4·20, 5·16, 8·10 (10 chips). L0: a counter "10 divisors" ticks up as chips pop, then "80 = 8 × 10" with a green ✓.
L1: "n = 8 · d(n)" appears; a row of "?" cards slides in ("who else?").

**question** (3 lines). L0: card "Let d(n) be the number of positive divisors of n." L1: "What is the sum of all positive integers n
with n = 8·d(n)?" + choices row A–E (full question up by ~8 s). L2 "Hi, I'm Vantee." – nothing new.

**asked** (2). L0: highlight "n = 8 · d(n)" → kid words "n = 8 × (its own divisor count)". L1: "80 ✓" chip, then "every n, added up" with
"SUM of ALL" marked (`Mark`).

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-ceiling** (chapter "Solution 1: Find a ceiling, then list", 7 lines).
L0 strategy pill "Find a ceiling, then list". L1: the 80 pairs again as two columns, small | big: 1|80, 2|40, 4|20 (stop at the 3 spoken;
5|16, 8|10 fade in faint). L2: a vertical line √80 ≈ 8.9 between the columns; every small partner sits left of it ("smaller ≤ √n").
L3: rows: "pairs ≤ √n" → "d(n) ≤ 2√n". L4: "n = 8·d(n) ≤ 8 · 2√n = 16√n". L5: "÷ √n:  √n ≤ 16". L6: "n ≤ 16² = 256", 256 in a
ceiling bar (orange, NOT green: it is a bound, not an answer).

**sol1-cut** (3). L0: "n = 8t,  t = d(n),  1 ≤ t ≤ 32" (32 = 256 ÷ 8 shown). L1: for t odd: divisors of n = {1, 2, 4, 8} × (odd divisor of t)
— show it with t = 5 as the example: 1,2,4,8 × 1,5 → 8 divisors of 40. L2: "d(n) = 4 · d(t) = even, but t odd ✗"; the 16 odd t
values (8, 24, 40, …, 248 as n) grey out in a 4×8 grid of all 32 candidates.

**sol1-list** (5). L0: the 16 survivors remain, a 4×4 table, each cell "n | d(n) | n/8":
16|5|2, 32|6|4, 48|10|6, 64|7|8, 80|10|10, 96|12|12, 112|10|14, 128|8|16, 144|15|18, 160|12|20, 176|10|22, 192|14|24,
208|10|26, 224|12|28, 240|20|30, 256|9|32. L1: column header "d(n) vs n/8". L2: cells 16 and 32 fill in with red ✗ (5 vs 2, 6 vs 4).
L3: cell 80 fills, green ✓ (10 = 10). L4: cell 96 fills, green ✓ (12 = 12). Hold: the remaining 12 cells fill with ✗ in a quick
sweep (left to right, ~3 frames apart) — finish before `answer` L0.

**answer** (1, hold 1.2). L0: "80 + 96 = 176", chime at END of line, Answer badge "D  176", confetti.

**sol2-split** (chapter "Solution 2: Split off the twos", 7). L0 pill "Split off the twos". L1: "n = 2^a · k,  k odd"; example 80 = 2⁴ · 5.
L2: "8 | n  ⇒  a ≥ 3". L3: divisor grid: rows 1, 2, 4, …, 2^a (a+1 rows) × columns = divisors of k (for 80: rows 1,2,4,8,16 × cols 1,5 =
10 cells, matches the hook). L4: "d(n) = (a + 1) · d(k)" (5 × 2 = 10 for 80). L5: "2^a · k = 8 · (a+1) · d(k)". L6: the 8 = 2³ cancels
(strike 2³ out of 2^a): "2^{a−3} · k = (a+1) · d(k)" boxed, stays on screen as the master equation (top band) through sol2-big.

**sol2-cases** (6). A case table on the right, one row per a.
L0 a = 3: "k = 4·d(k)"; under it "odd = even? ✗" (red). L1 a = 4: "2k = 5·d(k)  ⇒  5 | k". L2: rows "d(k) ≤ 2√k", "2k ≤ 10√k", "√k ≤ 5",
"k ≤ 25". L3: three chips k = 5: 10 = 10 ✓, k = 15: 30 vs 20 ✗, k = 25: 50 vs 15 ✗; then "n = 2⁴ · 5 = 80" green.
L4 a = 5: "4k = 6·d(k)" → "2k = 3·d(k)  ⇒  3 | k", "2k ≤ 6√k ⇒ k ≤ 9". L5: k = 3: 6 = 6 ✓, k = 9: 18 vs 9 ✗; "n = 2⁵ · 3 = 96" green.

**sol2-big** (5, hold 1.0). L0: two-column race table "2^{a−3}" vs "a+1": a = 3: 1 | 4, 4: 2 | 5, 5: 4 | 6, then L1: a = 6: 8 | 7 (left
turns green, "8 > 7"), 7: 16 | 8, 8: 32 | 9, 9: 64 | 10 (left bars double, right bars +1: draw as growing bars). L2: "k ≥ d(k)"
(divisors of k all lie in 1…k; example k = 5: divisors 1, 5). L3: "left > right for a ≥ 6 ✗" then "80 + 96 = 176" (176 may show here,
after the reveal). L4: pill "Use it when you know a prime that divides n".

**traps** (chapter "Common traps", 6). One red trap card per choice, card text = the sum/product the voice says:
L0 card A "80: stopped after a = 4" (the a = 5 row 96 shown faded "missed"). L1 card B "96: missed 80 (a = 4)".
L2 card C "128 = 2⁷: d(128) = 8" (list 1,2,4,…,128 = 8 divisors). L3 "8 × 8 = 64 ≠ 128" ✗.
L4 card E "256 = ceiling, not a solution: d(256) = 9". L5 "8 × 9 = 72 ≠ 256" ✗. End with D 176 green.

**variant** (chapter "Your turn: a variant", 1): card "Find every n with n = 4 · d(n)." (no choices).
**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (7, hold 1.2). L0: "n = 2^a · k, k odd;  4 | n ⇒ a ≥ 2". L1: "2^{a−2} · k = (a+1) · d(k)" boxed. L2 a = 2: "k = 3·d(k) ⇒ 3 | k",
"k ≤ 6√k ⇒ k ≤ 36". L3: chips k = 3: 3 vs 6 ✗, 9: 9 = 9 ✓ (d(9) = 3: 1, 3, 9), 15: 15 vs 12 ✗, 21: 21 vs 12 ✗, 27: 27 vs 12 ✗,
33: 33 vs 12 ✗. L4 a = 3: "2k = 4·d(k) ⇒ k = 2·d(k) even, k odd ✗". L5 a = 4: "4k = 5·d(k): 5 | k, 4k ≤ 10√k ⇒ k ≤ 6 ⇒ k = 5:
20 vs 10 ✗"; then "a ≥ 5: 2^{a−2} > a+1 (8 > 6)". L6: "n = 2² · 9 = 36", "d(36) = 9, 4 × 9 = 36" green, chime at end of line.

**recap** (chapter "Recap", 3, hold 2). L0: card "Split off the prime you know divides n, then compare sizes." L1: "d(n) grows slowly → only
small cases survive" (small race bars from sol2-big as the icon). L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` on `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Find Them ALL" at 96 px (ALL in purple #7b61ff or red). Figure, big, right half: the equation
"n = 8 × d(n)" at ~110 px with under it "80 = 8 × 10 ✓" (green) and two more rows "? = 8 × ?" in grey. No 96, no 176, no choices.
Check at scale 0.25 that "Find Them ALL" and "n = 8 × d(n)" read.
