# Builder brief: 2026-12-15-times-eleven-no-carry

Question `amc_practice_amc10_number_theory_template:c2-073` (AMC 10, level 5): S(n) = digit sum of n. For how many
positive integers n < 1000 is S(11n) = 2S(n)? Choices A 285, B 330, C 384, D 385, E 550. **Answer 384 (choice C)**.
`verify.py` checks every number below (brute force + both solutions + traps + variant). 60 lines, `caption_digits: true`
with caption overrides for the S(11n) / abc / 000 lines. Hook pattern: **trap-first** (330 = only three-digit numbers).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).

Title: "Times 11 Doubles the Digit Sum? | AMC 10 Number Theory" (54 chars). Thumb hook: **"Think It's 330?"**
Pairs considered: (1) "Digit Sum of 11n: When Does It Double? | AMC 10 Number Theory" / "Carry or Not?" (61 chars);
(2) "Times 11 Doubles the Digit Sum? | AMC 10 Number Theory" / "Think It's 330?" (chosen);
(3) "Multiply by 11, Double the Digit Sum? | AMC 10 Digit Sum" / "Count Them All" (weaker search end);
(4) "11n Has Twice the Digit Sum: How Many n? | AMC 10 Digit Sums" / "No Carries?" (gives the method away);
(5) "Times 11, Digit Sum Doubles: How Many? | AMC 10 Number Theory" / "Think It's 330?" (61 chars).
(2) beat (5): same promise in 54 chars, so "Number Theory" survives the desktop cut; thumb shares no word with it.

## Global rules
- Never show 384, "choice C" highlighted, or a total 9 + 45 + 330 = … before sol1-three line 6 ("The answer is … three hundred
  eighty-four!"). Never show 549 before variant-answer line 5. Running totals must not pass through 384/385 early:
  in sol1-three show the eight products as chips, and only show "= 330" on line 5. In sol2 the squares sum shows "= 385" on line 8
  (after the answer is already revealed, fine), "− 1 = 384" on line 9.
- Column additions are the core visual. Always draw them right-aligned, digit tiles in fixed columns, with column
  headers (ones / tens / hundreds / thousands) light grey, a thin rule under the addends, and the column sum written ABOVE
  the result as a small grey number when it's a raw sum (e.g. "12" over the tens column) before resolving it.
  `10n` row has a faded/grey trailing 0 so "n with a zero on the end" reads at a glance.
- Carry = red `#ef4343` small "1" that flies from the over-full column to the next column's top; the "−9" badge in red.
  No-carry columns get a green check.
- Letters a, b, c: give each its own colour everywhere (a = secondary purple `#7b61ff`, b = primary green `#0cc281`,
  c = orange `#f59e0b`) so "b is the middle digit that touches both" is visible. Keep b's colour consistent in sol2 and the variant.
- The bank's choices order is A 285, B 330, C 384, D 385, E 550: the choice row stays in that order.

## Scenes
**intro** (1 line, ≤ 8 s; chapter "The question" at 0:00). From frame 0: the question in short form, big:
`S(11n) = 2·S(n)`, `n < 1000`, `how many n?` Then on line 1 a red trap card "330?" with a red strike sweeping
through it at "It's wrong". No answer.

**question** (4 lines). Line 2: full question card: "S(n) = sum of the digits of n" (with tiny example S(253) = 2+5+3 = 10 is
NOT needed; keep it short). Line 3–4: "For how many positive whole numbers n < 1000 is S(11n) = 2·S(n)?" + the choice row
(285, 330, 384, 385, 550) at the bottom of the stage (above y≈860). Full question on screen by ~8–10 s.

**asked** (4 lines). Two test cards side by side.
- L1: left card "11 × 23 = 253".
- L2: under it "S(253) = 2+5+3 = 10", "S(23) = 2+3 = 5", "2 × 5 = 10 ✓" (green check) at "It works!".
- L3: right card "11 × 57 = 627", "S(627) = 15".
- L4: "S(57) = 12", "2 × 12 = 24", red "15 ≠ 24 ✗" at "It fails!".

**try1** (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-carry** (chapter "Solution 1: carries, then cases", 8 lines).
- L1: "11n = 10n + n" big, then column addition skeleton appears.
- L2: "10n = n with a 0 on the end" and "S(10n) = S(n)" (e.g. 230 → S = 5, 23 → S = 5).
- L3: rule row: "no carries ⇒ S(11n) = S(10n) + S(n) = 2·S(n)".
- L4: column addition `230 + 23`: columns resolve right to left: 3 (0+3), 5 (3+2), 2 (2+0) → 253, green checks, "no carry".
- L5: column addition `570 + 57`: ones 7 (0+7); tens column shows raw "12" (7+5) highlighted; then the red carry 1 moves to
  hundreds: tens shows 2, hundreds 5+1 = 6 → 627.
- L6: side-by-side mini: "10 in the tens column" → "1 in the hundreds column": red badge "−9". (Ten became one.)
- L7: "without carry: 7 + 12 + 5 = 24", "24 − 9 = 15 = S(627)" (green, matches the asked scene).
- L8: big rule card: "each carry: digit sum − 9" and "we need NO carries" (NO bold).

**sol1-rule** (3 lines).
- L1: general column addition with letter tiles: `a b c 0` over `+ a b c` (right-aligned: abc0 / 0abc). Result row columns
  (right to left): c, b+c, a+b, a. Highlight the b+c and a+b columns.
- L2: two condition chips: "a + b ≤ 9", "b + c ≤ 9".
- L3: a row of three digit tiles a b c with two little arcs joining neighbours, each labelled "≤ 9". Keep this rule card
  visible (small, top-right) through sol1-small and sol1-three.

**sol1-small** (5 lines). A 3-row tally table on the right: "1 digit", "2 digits", "3 digits" with empty counts.
- L1: table appears.
- L2: "11 × 7 = 77" and row "1 digit: 9".
- L3: "ab: a + b ≤ 9, a ≠ 0".
- L4: list a = 1 → b = 0…8 (9 ways), a = 2 → 8 ways… build as a column of bars (lengths 9,8,…,1) as it's spoken.
- L5: "9 + 8 + … + 1 = 45"; row "2 digits: 45".

**sol1-three** (6 lines). Table of b = 0…9 rows: columns "first digit a", "last digit c", "count".
- L1: highlight b (middle tile) touching both neighbours (the two arcs from sol1-rule glow).
- L2: row b=0: "a: 1–9 (9)", "c: 0–9 (10)", "9 × 10 = 90".
- L3: row b=1: "a: 1–8 (8)", "c: 0–8 (9)", "8 × 9 = 72".
- L4: remaining rows fill in on the words: 56, 42, 30, 20, 12, 6, 2, 0 (b = 2…9; b = 9 row: "0 × 1 = 0").
- L5: "sum = 330"; tally row "3 digits: 330". (330 is the hook's trap number: give it a subtle amber outline, not red.)
- L6: "9 + 45 + 330 = 384" big, green Answer + choice C highlighted + chime at line END.

**sol2** (chapter "Solution 2: zeros in front", 10 lines).
- L1–2: tiles "7 → 0 0 7", "45 → 0 4 5" (leading zeros in light grey).
- L3: mini column addition 0070 + 0007 = 0077 (or 450 + 45 = 495 shown as 0450 + 0045) with green checks: same carries.
- L4: three tiles a b c, each "0–9"; b highlighted.
- L5: "a + b ≤ 9 → a = 0 … 9 − b → 10 − b choices".
- L6: "c: 10 − b choices" → "(10 − b)²".
- L7: column of squares b = 0 → 100, b = 1 → 81, 64, … down to b = 9 → 1 (show as small square dot grids 10×10, 9×9, … 1×1 if
  space allows; else numbers).
- L8: "1 + 4 + 9 + … + 100 = 385".
- L9: "000 → n = 0 ✗ (not positive)", "385 − 1 = 384" green.
- L10: tip card "zeros in front → every digit runs free".

**traps** (chapter "Common traps", 7 lines). One trap card per choice, red outline, with its sum:
- L1–2: B "330 = 3-digit only"; then "+ 9 + 45 = 54 numbers below 100 missed" (330 + 54 = 384 may be shown here, answer is out).
- L3: D "385 = kept 000 (n = 0)".
- L4–5: A "285 = Σ(9 − b)² = 81 + 64 + … + 0" (first AND last digit ≥ 1); then green "11 × 20 = 220: S = 4 = 2 × 2 ✓".
- L6–7: E "550 = 10 × 55: checked only b + c ≤ 9"; then "11 × 910 = 10010, S = 2, but 2 × S(910) = 20 ✗"
  with the hundreds column "9 + 1 = 10" carry shown in red.

**variant** (chapter "Your turn: times 101", 2 lines): card "S(101n) = 2·S(n), n < 1000, how many n?" No answer choices.
**try2** (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Times 101: the answer", 5 lines).
- L1: "101n = 100n + n".
- L2: letter column addition `a b c 0 0` + `a b c` right-aligned → columns (right to left) c, b, a+c, b, a. Highlight the
  a+c column only.
- L3: chip "a + c ≤ 9", "b: any of 10". Optional example: 101 × 234 = 23634, S = 18 = 2 × 9 ✓; 101 × 509 = 51409,
  5 + 9 = 14 carries ✗ (both in verify.py) — only if it fits without crowding.
- L4: "a = 0: 10, a = 1: 9, …, a = 9: 1 → 55 pairs".
- L5: "55 × 10 = 550", "− 1 (000) = 549" green Answer + chime at line end.

**recap** (chapter "Recap", 3 lines): L1 rule card "each carry: digit sum − 9"; L2 "digit sums add up exactly ⇒ no carries
⇒ count digits that fit"; L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **330?**" (330 in red). Figure, big: the column addition
`2 3 0 + 2 3 = 2 5 3` with the middle 5 glowing green, and beside it `S(11n) = 2·S(n)?` in KaTeX. No 384, no choice row,
no captions.
