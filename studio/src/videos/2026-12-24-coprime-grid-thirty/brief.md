# Builder brief: 2026-12-24-coprime-grid-thirty

Question `amc_practice_amc10_mock_test_template:c2-074`: how many ordered pairs (x, y), 1 ≤ x ≤ 30, 1 ≤ y ≤ 30, have gcd(x, y) = 1?
Choices (A) 278 (B) 540 (C) 555 (D) 556 (E) 600. Answer **C, 555**. Variant: x, y from 1 to 12 → **91**.
`verify.py` asserts every number below. 57 lines, `caption_digits: true`. Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **which is bigger / guess first**. Sign-off `SignOff text="You have got this!"` on recap L2.
Duplicate check: no existing video counts coprime pairs (`2026-12-21-phi-of-n-is-twelve` solves φ(n) = 12, a different task).

## Packaging
Title: "How Many of 900 Pairs Have GCD 1? | AMC 10 Number Theory" (56). Thumb hook: **"Think it's 556?"** (trap D).
Pairs considered: (1) chosen; (2) "900 Dots, One Mirror | AMC 10 Number Theory" / "Think it's 556?" (hides what is asked);
(3) "GCD 1 on a 30 × 30 Grid | AMC 10 Number Theory" / "More or Less Than Half?" (long hook); (4) "Coprime Pairs From 1 to 30 |
AMC 10 Number Theory" / "Off by One!" ("coprime" is jargon, and it nearly gives the answer away); (5) "Don't Double the Corner! |
AMC 10 Number Theory" / "278 × 2?" (gives the method away). (1) beat (2): it has the searchable "GCD 1" and is a question by itself.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Think it's 556?" at 96 px, "556" in `#ef4343`. Figure, big, right side: the lower-left
12 × 12 part of the grid (big dots, coprime dots green, others light grey, dashed purple diagonal). At thumb size 30 × 30 is mush.
No 555, no choice row, no label giving a count.

## Global rules
- Never show 555 before sol1-answer L1 (chime at the END of that line). The question card's choice row is the only exception.
  No running counter may pass through 278, 540, 555, 556 or 600; totals jump into place.
- **No coprime colouring of the grid before sol1-table L4.** In intro, question, asked and try1 all 900 dots are one neutral grey.
- Don't write "φ" on screen without a gloss; the header is "how many x work". Write gcd as KaTeX `\gcd`.
- Colours: works = `#0cc281`, removed = `#ef4343`, mirror line = `#7b61ff` dashed, neutral dot = `#c9ced6`.
  Prime colours: 2 = `#7b61ff`, 3 = `#f59e0b`, 5 = `#3b82f6`.
- Stage above y ≈ 860, math ≥ 48 px, one idea per KaTeX row, rows end before x ≈ 1880.

## Recurring widget: the grid
Every pair is a dot. x grows right, y grows UP, one shared helper:
`X = 150 + 24·(x − 1)`, `Y = 822 − 24·(y − 1)`, radius 8. Spans X 150–846, Y 126–822. Axis labels: "x" and "y", with "1" and "30" at the
ends (48 px, outside the dots; shift the whole grid right if they clash with the logo or chapter pill, never squash one axis).
The mirror line runs from the corner dot (1,1) at bottom-left to (30,30) at top-right, exactly 45°.
**y bigger = the triangle above and left of the line.** "Row k" = the horizontal row y = k; its x < k dots are left of the line.
Compute every colour with `gcd(x, y)`; never hand-type dots. Right panel for text and equations: x from 920 to 1860.

## Scenes
**intro** (L0, one line): grey grid from frame 0. Panel: "900 pairs", then two cards "share a factor > 1" and "no shared factor > 1"
with a "?" on each and "which is more?" as the words land. No counts.

**question** (L0 name line): the full card is up from the scene start: "How many ordered pairs of positive integers (x, y) with 1 ≤ x ≤ 30 and
1 ≤ y ≤ 30 satisfy gcd(x, y) = 1?" plus the choice row. L1: underline gcd(x, y) = 1. L2: underline both ranges.

**asked**: L0 chip "gcd(x, y) = 1 → no shared factor > 1". L1: `\gcd(8,15)=1` with a green check, then `\gcd(8,12)=4` with a red cross; put
"8 = 4 × 2, 12 = 4 × 3" under it. L2: "(2, 3)" and "(3, 2)" as two separate cards with "≠" between them.

**try1**: PauseCard, question still visible, `Countdown seconds={5}`.

**sol1-mirror** ("Solution 1: fold the grid"):
- L0: the grid sweeps in row by row; "30 × 30 = 900". L1: dashed mirror line draws; the dots (8,15) and (15,8) swap places by an arc.
- L2: `\gcd(8,15) = \gcd(15,8) = 1`; tint both triangles the same pale colour, label them "same count".
- L3: the 30 diagonal dots enlarge; ring (7,7), `\gcd(7,7) = 7`, red cross; the diagonal dots from (2,2) to (30,30) turn red.
- L4: (1,1) turns green and pulses, tag "corner dot (1, 1)". This is the scene's strong beat.
- L5: plan row `\text{total} = 2 \times (\text{one side}) + 1`; the 1 is linked to the corner dot.

**sol1-row**: L0: dim the lower right triangle; "y bigger" on the upper left one. L1: highlight row y = 12 (11 dots, x = 1 to 11); lift
it into a strip of 11 boxes, 1–11 (≥ 76 px), in the panel. L2: `12 = 2 \times 2 \times 3`, "primes: 2 and 3". L3: strike 2, 4, 6, 8, 10 in the
2-colour, then 3 and 9 in the 3-colour (6 is already struck; don't restrike). L4: 1, 5, 7, 11 turn green; "row 12 → 4 pairs".

**sol1-quick**: L0: "29 is prime" and "row 29 → 28 pairs". L1: `30 = 2 \times 3 \times 5`. Then full-width 3 × 10 board of 1–30.
- L2: the evens fall, "15 left" (30 itself falls here, so x < 30 holds; show it striking with a small "30 goes too").
- L3: 3, 9, 15, 21, 27 fall, "10 left"; then 5 and 25 fall, "8 left". Left: 1, 7, 11, 13, 17, 19, 23, 29 in green; "row 30 → 8 pairs".

**sol1-table**: L0: full-width table, 29 chips in 3 rows, each chip = row number k above its count (both ≥ 48 px, about 145 px per
chip), row sum at the right end (x ≈ 1640–1840). Header: "row y" / "how many x work". Chips 11, 12, 29, 30 match earlier scenes.
  - 2–10: 1, 2, 2, 4, 2, 6, 4, 6, 4 → L1 **31**
  - 11–20: 10, 4, 12, 6, 8, 8, 16, 6, 18, 8 → L2 **96**
  - 21–30: 12, 10, 22, 8, 20, 12, 18, 12, 28, 8 → L3 **150**
  - L4: `31 + 96 + 150 = 277`; the table gives way to the grid, whose upper left coprime dots light green bottom row to top.

**sol1-answer** (grid left, equations right): L0: the green dots fold over the line and light the other side; `2 \times 277 = 554`.
L1: corner dot pulses, `554 + 1 = 555`, Answer badge "C) 555", chime at the end. L2: "555 of 900", half marker "half = 450",
`555 > 450`; answer the intro's guess card: "no shared factor > 1" gets the check.

**sol2-remove** ("Solution 2: remove by primes"):
- L0: grid all green again, "start: 900". L1: "bad pair = both are multiples of the same prime".
- L2: dots with x and y both even turn red (a 15 × 15 lattice); `15 \times 15 = 225`.
- L3: table, columns "prime p", "multiples up to 30", "squared": 2: 15, 225 · 3: 10, 100 · 5: 6, 36 · 7: 4, 16 · 11: 2, 4 · 13: 2, 4 ·
  17, 19, 23, 29: 1, 1 each (one merged row "17, 19, 23, 29: 1 each → 1 + 1 + 1 + 1"). Then
  `225+100+36+16+4+4+1+1+1+1 = 389`. L4: `900 - 389 = 511`. Drop the grid from L3 on if space is tight.

**sol2-fix**:
- L0: card "(6, 12)", chips "2 ✓" and "3 ✓", tag "removed twice".
- L1: row of "two primes" products with (30 ÷ product, rounded down) squared: 6: 25 · 10: 9 · 14: 4 · 15: 4 · 21: 1 · 22: 1 · 26: 1;
  show the 6 case as "multiples of 6: 6, 12, 18, 24, 30 → 5 × 5 = 25". `25+9+4+4+1+1+1 = 45`, then `511 + 45 = 556`. Neutral colour for 556.
- L2: card "(30, 30)", `30 = 2 × 3 × 5`. L3: tally "− − −" (2, 3, 5) and "+ + +" (6, 10, 15), "net 0: still counted".
- L4: `556 - 1 = 555`, green check, chime at the end. L5: two cards: "Fold: 29 small counts, just add" and "Remove: 18 counts, mind + and −".

**traps** (choice row on top, the current one lit; each sum in red except the last):
- L0 D: `2 \times (277 + 1) = 556`, corner dot shown twice, "(1, 1) counted twice". L1 A: `277 + 1 = 278`, one triangle plus the corner, other side hollow.
- L2 B: `60\% \times 900 = 540`; E: `\dfrac{2}{3} \times 900 = 600`; tag "guesses, not counts". B then E, in the spoken order.
- L3: two mirrored dots joined by an arc, "pairs → even"; corner dot "+ 1". L4: "even + 1 = odd"; strike 278, 540, 556, 600; 555 stays green.

**variant**: L0–L1 card: "How many ordered pairs (x, y) with 1 ≤ x ≤ 12 and 1 ≤ y ≤ 12 have gcd(x, y) = 1?" with a neutral grey 12 × 12 grid
(same helper, pitch about 52). **try2**: PauseCard, 5 s, card visible. No 91 and no colouring yet.

**variant-sol**: 12 × 12 grid left, equations right. L0: rows 2–10 left of the line light; `31` (tag "from our table"). L1: row 11 `+10`, row 12
`+4`. L2: `31 + 10 + 4 = 45`, fold, `2 \times 45 = 90`. L3: corner dot, `90 + 1 = 91`, Answer badge "91", chime at the end.

**recap**: L0: small grid with mirror line, "(x, y) ↔ (y, x)". L1: three steps light in turn: "count one side", "double it", "add the line once".
L2: SignOff card from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
