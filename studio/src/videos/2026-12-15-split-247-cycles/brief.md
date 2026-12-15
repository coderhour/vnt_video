# Builder brief: 2026-12-15-split-247-cycles

Question `amc_practice_amc10_number_theory_template:c3-014` (AMC 10, level 5): for how many n, 1 ≤ n ≤ 500, is
7ⁿ + 2ⁿ divisible by 247? Choices 28 / 29 / 42 / 55 / 83. **Answer A, 28** (n = 9, 27, …, 495, i.e. n ≡ 9 mod 18).
Checks: `verify.py` (exact brute force + every number on screen). Variant: 3ⁿ + 2ⁿ divisible by 35, 1 ≤ n ≤ 100 → **17**.
Hook pattern: real-world setup (as assigned). Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).
60 lines (at the cap: do not add lines). `caption_digits: true`.

Bank note: the bank's choice_note for 42 ("n = 9, 21, …, 497") is wrong in its detail (497 is not 9 + 12m, and that list
has 41 terms). The script instead explains 42 as jumps of 12 from 3: 3, 15, …, 495 (42 terms; checked). Do not use the
bank's wording on screen.

## Global rules
- Never show 28 as a result (badge, counter, "= 28") before sol1-count L4 ("…The answer is A, twenty-eight!"). Choice row
  in `question` shows all five choices plainly, no highlight. Chime at the END of sol1-count L4.
- Never show "n ≡ 9 (mod 18)" / the 9 highlight in the 19-table before sol1-19 L4. Never show the 13-table ticks before sol1-13 L4/L5.
- Never show 17 before variant-sol L4. Chime at end of that line.
- No counter may tick through 28/29/42/55/83 on its way anywhere (e.g. the count in sol1-count: show "27 jumps" on L3,
  then "28 numbers" on L4; no running 1…28 counter).
- Colours: 13 work = primary green `#0cc281`, 19 work = secondary purple `#7b61ff`, a matching column (sum = prime) = success
  `#21c45d` tint + ✓, traps red `#ef4343`. Stage above y ≈ 860. All digits ≥ 48 px.
- Remainder tables are THE figure. Build each row cell by cell, left to right (no all-at-once pop). Use `\equiv` sparingly:
  label rows in words-plus-math, e.g. row label "7ⁿ ÷ 13 leaves" is too long; use KaTeX row labels `7^n`, `2^n`, `\text{sum}`
  with a small header "remainders by 13" above the table.

## Scenes

**intro** (≤ 8 s, figure from frame 0). Stage: a 19 × 13 grid of small kid dots (circles r = 12, spacing 34 px; grid
646 × 442 at x 640–1286, y 150–592), label "247 kids" above it. Right of the grid a sticker pile icon with the tag
`7^n + 2^n` (Tex ≥ 64 px). L2: the tag pulses; a "?" over "none left over". Do NOT label rows/columns 13 and 19 yet
(that's the reveal in sol1-split).

**question** L1: full question card (Tex): "For how many integers n with 1 ≤ n ≤ 500 is 7ⁿ + 2ⁿ divisible by 247?" by ~8 s.
L2: choice row (A) 28 (B) 29 (C) 42 (D) 55 (E) 83 via `Choices`. L3 name line, no visual change.

**asked** L1: `7^{500}` with a long ribbon of digits running off the right edge + chip "423 digits" (verified: 7⁵⁰⁰ has
423 digits; caption says "over four hundred"). L2: ribbon fades; big word "remainders" pill; Tex `7^n + 2^n \div 247 \to`
"remainder 0?" in green.

**try1** pause, `<Countdown seconds={5}>`, question card still visible.

**sol1-split** (chapter). L1: Tex `247 = 13 \times 19`; reuse the intro dot grid and now label 13 rows / 19 columns (the
aha visual: 247 kids = 13 rows of 19). L2: two pills "÷ 13 ✓" (green) AND "÷ 19 ✓" (purple), "AND" in caps between.

**sol1-rule** L1: rule card "next remainder = (remainder × base), then remainder again". L2: `7 \times 7 = 49`,
`49 = 3 \times 13 + 10` → 10 circled. L3: `10 \times 7 = 70 = 5 \times 13 + 5` → 5 circled. (Shows you multiply the
remainder 10, not 49.)

**sol1-13** Table, green: header n = 1…12, rows 7ⁿ: 7 10 5 9 11 12 6 3 8 4 2 1; 2ⁿ: 2 4 8 3 6 12 11 9 5 10 7 1.
Layout: 12 columns × 120 px, x 300–1740 (label column at x 140–290), rows at y 260 / 360 / 460 / sum row 560.
L1: rows fill cell by cell. L2: both "1"s in column 12 ring; bracket "repeats every 12". L3: sum row label "sum" + a target
chip "need 13" (each remainder ≤ 12, so sum ≤ 24). L4: column 3 sum 13 ✓ (5 + 8). L5: column 9 sum 13 ✓ (8 + 5).
L6: fill the other sums greyed: 9 14 [13] 12 17 24 17 12 [13] 14 9 2 ([13] = the two green columns already shown); caption "n leaves 3 or 9 ÷ 12".
L7: chip "n = odd multiple of 3" (green), kept as a sticky note top-right for the rest of Solution 1.

**sol1-19** Table, purple: n = 1…18, 18 columns × 90 px, x 170–1790 (row labels at x 40–160); same row ys.
7ⁿ: 7 11 1 repeating (×6); 2ⁿ: 2 4 8 16 13 7 14 9 18 17 15 11 3 6 12 5 10 1.
L1: 7ⁿ row fills, brackets every 3 columns ("7, 11, 1" repeats). L2: 2ⁿ row fills; column 18 "1" ringed.
L3: chip "need 19" (sums ≤ 36). L4: a scanning highlight steps column to column (step, don't tween), plain pair sums
greyed: 9 15 9 23 24 8 21 20 **19** 24 26 12 10 17 13 12 21 2; column 9 (1 + 18 = 19) lights green ✓.
L5: chip `n = 9 + 18m` → write as words-friendly "n = 9, 27, 45, …" plus `n = 9 + 18 \times (\text{whole number})`.

**sol1-combine** L1: list 9, 27, 45 each tagged "odd ✓ · ×3 ✓" against the green sticky note. L2: "+18" arrows between
them, labels "even + odd = odd", "18 is a multiple of 3".

**sol1-count** Number line 0…500: x = 160 + 3.2·n (0 at 160, 500 at 1760), y = 520. L1: ticks at 9, 27, 45, … drop in
one by one (fast steps, ghosts stay), no count shown. L2: 495 tick (x = 1744) labelled; a red tick at 513 (x ≈ 1802, past
the 500 end mark) with ✗ "too big". L3: arc arrows + label `\dfrac{495 - 9}{18} = 27` jumps. L4: "27 jumps → 28 numbers"
(fence-post picture: 3 posts / 2 gaps inset), then `Answer` badge "A  28" in success green, chime at end of line.

**sol2-13** (chapter). L1: title chip "Power shortcut". L2: `7 \times 2 = 14 = 13 + 1`. L3:
`2^n(7^n + 2^n) = 14^n + 4^n` (show the distribution: 2ⁿ·7ⁿ = 14ⁿ, 2ⁿ·2ⁿ = 4ⁿ). L4: side note "2ⁿ has no factor 13".
L5: `14^n \to 1`, so need `4^n \to 12` ("one less than 13"). L6: `4^3 = 64 = 65 - 1`, `65 = 5 \times 13`. L7: mini row
of 4ⁿ remainders n = 1…6: 4 3 12 9 10 1 (12 in green at n = 3). L8: "n = 3, 9, 15, …" + same green note "odd multiple of 3".

**sol2-19** L1: `7^3 = 343 = 18 \times 19 + 1`. L2: `7^n \to 1` (n multiple of 3; 7³ → 1 so 7⁶, 7⁹… → 1). L3: need
`2^n \to 18` ("one less than 19"). L4: `2^9 = 512 = 513 - 1`, `513 = 27 \times 19`. L5: mini row n = 3, 6, 9, 12, 15, 18 →
8 7 **18** 11 12 1 (only 9 green). L6: arrow from the 18-column "1" looping back: "repeats every 18". L7: "n = 9, 27, …, 495"
and small "28 again" chip (already revealed, fine). L8: "When to pick it" card: "A small power sits next to a multiple of
the prime → use it."

**traps** (chapter). One red card per line, each with its sum/list:
- L1 B 29: list 9, 27, …, 495, **513** with 513 crossed: "513 > 500".
- L2 C 42: "3, 15, 27, …, 495 (jumps of 12)" ; then 15 in the 19-table: `7^{15} + 2^{15} \to 1 + 12 = 13`, not 19 ✗.
- L3 D 55: "9, 18, 27, …, 495 (every multiple of 9)" ; 18 → `1 + 1 = 2` by 19 ✗.
- L4 E 83: "3, 9, 15, …, 495 (odd multiples of 3)" ; green ✓ "÷13", red ✗ "÷19 forgotten".

**variant** (chapter) L1: card "For how many n with 1 ≤ n ≤ 100 is 3ⁿ + 2ⁿ divisible by 35?" **try2** pause,
`<Countdown seconds={5}>`, card visible.

**variant-sol** L1: `35 = 5 \times 7`; mini table by 5, n = 1…4: 3ⁿ: 3 4 2 1; 2ⁿ: 2 4 3 1; sums 5 8 5 2 (5s green) →
"n odd". L2: table by 7, n = 1…6: 3ⁿ: 3 2 6 4 5 1; 2ⁿ: 2 4 1 2 4 1; sums 5 6 **7** 6 9 2 → "n = 3, 9, 15, …". L3: "all odd ✓".
L4: `\dfrac{99 - 3}{6} = 16` jumps → 17 numbers; `Answer` "17", chime at line end.

**recap** (chapter) L1: card "Split the divisor into primes. Track remainders, not giant numbers." L2: two small cycle
rings (13: period 12, 19: period 18) merging into "n = 9 + 18m → count". L3: `<SignOff start={at('recap', 2, 0.1)}
text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): "Too Big to Compute?" with "Too Big" in red. Shares no word with the title
  "When Does 247 Divide 7ⁿ + 2ⁿ? | AMC 10 Number Theory".
- Figure: big Tex `7^{500} + 2^{500}` (≥ 120 px) with a digit ribbon running off the edge, and on the right the 19 × 13
  dot grid labelled "247". No answer, no choices, no tables with green ticks.

## Title + thumb pairs considered (meta.json has #1)
1. "When Does 247 Divide 7ⁿ + 2ⁿ? | AMC 10 Number Theory" (52) + "Too Big to Compute?" ← chosen
2. "Think It's 83? 7ⁿ + 2ⁿ and 247 | AMC 10 Number Theory" + "Forgot 19?"
3. "7ⁿ + 2ⁿ, 500 Values, One Divisor | AMC 10 Number Theory" + "Track Remainders Only"
4. "Split 247 = 13 × 19 and Count | AMC 10 Number Theory" + "423-Digit Numbers?"
5. "Seven to the n Plus Two to the n | AMC 10 Number Theory" + "Which n Work?"
#1 beat #2: it states the puzzle with the problem's own numbers (what people search: "7^n + 2^n divisible by 247"), while
the 83 trap only means something once you know 247 = 13 × 19; #4 gives the key step away.
Query test: "AMC 10 7^n + 2^n divisible by 247", "remainder cycles of powers", "AMC 10 number theory modular arithmetic":
all key words are in the title or the first description lines.
