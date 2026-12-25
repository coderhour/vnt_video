# Builder brief: 2026-12-25-one-dot-on-the-way

Question `amc_practice_amc10_mixed_template:c1-452` (AMC 10, level 4).
Prompt: Let \(P = (x,y)\), where \(x\) and \(y\) are integers from \(1\) to \(30\). For how many of these points \(P\) does the segment from \((0,0)\) to \(P\) contain exactly one point with integer coordinates strictly between its endpoints?
Choices (A) 72 (B) 139 (C) 143 (D) 144 (E) 225. Answer **C, 143**. Variant: exactly TWO points between the ends, same range → **63**.
Core trick: P is double its first lattice point, so count dots with no common factor in a 15 × 15 grid.
`verify.py` asserts every number below. 59 lines, `caption_digits: true`; `captions` overrides write coordinates as "(6, 4)". Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **trap-first** (as assigned). Sign-off: `SignOff text="Keep exploring!"` on recap L2.
Duplicate check: `2026-12-24-coprime-grid-thirty` counts gcd = 1 pairs in a 30 × 30 grid. Here the lesson is new (first dot, repeated steps, P = 2M),
and only the row count is alike. So Solution 2 sorts by greatest common factor and reuses the table, not "remove by primes" as there.

## Packaging
Title: "Exactly One Dot: It's Not 225! | AMC 10 Lattice Points" (54). Thumb hook: **"Just the middle?"**
Pairs considered: (1) chosen; (2) "Even x, Even y Isn't Enough! | AMC 10 Lattice Points" / "Think it's 225?" (runner-up: gives away half the
method); (3) "One Stop Between (0,0) and P | AMC 10 Lattice Points" / "Think it's 225?" (flat); (4) "900 Lines, One Dot Each? | AMC 10
Counting" / "Count the stops!" (misreads as a claim); (5) "The Dot That Blocks the Way | AMC 10 GCD" / "Not 225!" (hides the task).
(1) beat (2): it names both the task and the trap, and doesn't say how to solve it.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Just the middle?" at 96 px, "middle" in `#ef4343`. Figure, big, right side: grid
x 0–8, y 0–12, thick purple segment from (0,0) to (8,12), middle dot (4,6) large and green, dots (2,3) and (6,9) large and red, each with a small "!".
No 143, no choice row.

## Global rules
- Never show 143 as a result before sol1-answer L2 (chime at the END of that line); the choice row on the question card is the only exception.
  No running counter passes through 72, 139, 143, 144 or 225; totals jump into place.
- No clear / blocked colouring of the 15 × 15 grid before sol1-count. Before that it is neutral grey.
- Colours: on-the-way or clear = `#0cc281`, blocked or trap = `#ef4343`, segment = `#7b61ff`, neutral dot = `#c9ced6`, mirror line = dashed `#7b61ff`.
- Compute every dot on a segment with gcd, never by hand. y grows UP in all grids, with equal x and y scale (never squash one axis).
- Stage above y ≈ 860, math ≥ 48 px, rows end before x ≈ 1880. `gcd` on screen appears once as a gloss: "greatest common factor (gcd)".

## Widgets
**Walk grid** (left): dots x = 0–8, y = 0–12. `X = 190 + 56·x`, `Y = 810 − 56·y`, dot radius 7 (highlighted 14). Spans X 190–638, Y 138–810. Axes along x = 0 and
y = 0, "(0, 0)" label at the lower left. The lattice points on each segment are exact, so nothing passes "almost" through a highlighted dot; near misses stay grey.
**Small grid** (left): 15 × 15, x, y = 1–15. `X = 170 + 46·(x − 1)`, `Y = 800 − 46·(y − 1)`, radius 13. Spans X 170–814, Y 156–800. Labels "1" and "15" at the ends (48 px).
Mirror line from (1,1) to (15,15), exactly 45°. "y bigger" = the triangle above and left of it. "Row k" = the horizontal row y = k.
If the chapter pill or logo touches a grid, shift the whole grid. Right panel for text: x from 920 to 1860.

## Scenes
**intro** (L0): walk grid from frame 0 with the segment (0,0) → (8,12) drawing, (4,6) highlighted; right: "225?" big. On "wrong" a red cross hits 225; on "extra dots"
(2,3) and (6,9) pop in red.

**question**: the full card is up from the scene start: "P = (x, y), where x and y are integers from 1 to 30. For how many of these points P does the segment from (0, 0) to P
contain exactly one point with integer coordinates strictly between its endpoints?" plus the choice row. L1 underlines "integers from 1 to 30", L2 "segment from (0, 0) to P",
L3 "exactly one" and "strictly between". A small walk grid beside it if it fits.

**asked** (walk grid): L0: chip "dot = whole number point", rings on both ends of a segment with "ends don't count". L1: segment to (6,4), dot (3,2) lights green, tag "1 dot ✓".
L2: segment to (3,2), nothing lights, tag "0 dots ✗". Clear the first segment before drawing the second (they overlap).

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-step** (walk grid, segment to (8,12)): L0: a small walker leaves (0,0) and stops at (2,3). L1: step arrows "2 across", "3 up" (right, then up). L2: the same right-angled
step repeats, stepping dot to dot: (4,6), (6,9), (8,12), each labelled as it is named. L3: a grey ghost dot with "?" inside the third step (on the segment between (4,6) and (6,9),
hollow and dashed, so it doesn't look like a real grid dot) slides back two whole steps to between (0,0) and (2,3), then a red cross and "nothing before the first dot".
L4: count tags 1, 2, 3 on the three inner dots, "3 dots ✗".

**sol1-half**: L0: a plain segment with two equal steps: start, one dot, P; "1 dot = 2 steps". L1: label the middle dot M; row `P = 2M` (example (6, 4) = 2 × (3, 2)).
L2: `30 \div 2 = 15`; "P: 1 to 30 → M: 1 to 15". L3: small grid sweeps in, neutral grey; `15 \times 15 = 225` in neutral colour. L4: segment start → M with "must be clear".

**sol1-clear** (walk grid): L0: dot (4,6), `4 = 2 \times 2`, `6 = 2 \times 3`. L1: `(4, 6) \div 2 = (2, 3)`; (2,3) turns red on the segment to (4,6). L2: rule row
"shared factor > 1 → blocked". L3: "blocked → shared factor > 1", with (4,6) as 2 steps of (2,3): `(4, 6) = 2 \times (2, 3)`, the 2 lit in both products. L4: "clear = no shared factor > 1".

**sol1-count** (small grid): L0: mirror line draws; (2,3) and (3,2) swap by an arc. L1: dim the lower right triangle, light row y = 6 left of the line; lift out boxes 1–5: strike 2, 3, 4 (they
share 2 or 3 with 6), 1 and 5 green, "row 6 → 2". L2: row 7, boxes 1–6 all green, "row 7 → 6". L3: `15 = 3 \times 5`; boxes 1–14: strike 3, 6, 9, 12, then 5, 10; left 1, 2, 4, 7, 8, 11, 13, 14; "row 15 → 8".
- L4: table, header "row y" / "clear dots": rows 2–10: 1, 2, 2, 4, 2, 6, 4, 6, 4 → **31**.
- L5: rows 11–15: 10, 4, 12, 6, 8 → **40**; `31 + 40 = 71`; the upper left clear dots of the grid turn green.

**sol1-answer** (small grid left): L0: green dots fold over the line, `2 \times 71 = 142`. L1: diagonal dots enlarge; (5,5) red with "shares 5", then (2,2) to (15,15) red, (1,1) green and pulsing.
L2: `142 + 1 = 143`, Answer badge "C) 143", chime at the end. This is the strong motion beat.

**sol2-sort** (small grid): L0: all 225 dots green, "start: 225". L1: dots with greatest common factor exactly 2 turn red, (4,6) labelled. NOT all even-even dots: (4,8) has factor 4 and waits.
L2: they slide onto a 7 × 7 grid at the right, `15 \div 2 \to 7` (rounded down). L3: that 7 × 7 grid shows its own mirror line; "same count, smaller grid".
L4: table rows 2–7 light: `1 + 2 + 2 + 4 + 2 + 6 = 17`, then `2 \times 17 + 1 = 35`.

**sol2-rest**: a table that fills line by line, columns "common factor", "small grid", "dots": 2: 7 × 7, 35 (already there) · L0: 3: 5 × 5, 19 (`2 \times 9 + 1`) ·
L1: 4 and 5: 3 × 3, 7 each (`2 \times 3 + 1`) · L2: 6 and 7: 2 × 2, 3 each (`2 \times 1 + 1`) · L3: 8 to 15: 1 × 1, 1 each → 8.
L4: `35 + 19 + 14 + 6 + 8 = 82`, then `225 - 82 = 143`, green check, chime at the end. L5: two cards: "Rows: build the table", "Sorting: check the total".

**traps** (choice row on top, current one lit; sums in red): L0 E: `15 \times 15 = 225`, "middle is a dot ✓, only dot?". L1: walk grid, segment to (8,12): (4,6) green, (2,3) and (6,9) red.
L2 D: `2 \times (71 + 1) = 144`, "(1, 1) counted twice". L3 A: `71 + 1 = 72`, other side hollow. L4 B: `2 \times (71 - 2) + 1 = 139`, "if 2 dots were missed".

**variant**: card "x and y are integers from 1 to 30. For how many points P = (x, y) does the segment from (0, 0) to P pass exactly TWO whole number points between its ends?"
**try2**: PauseCard, 5 s, card visible. No 63 yet.

**variant-sol**: L0: segment with three equal steps, first dot F, `P = 3F`, example (6, 9) = 3 × (2, 3). L1: `30 \div 3 = 10`, 10 × 10 grid. L2: rows 2–10 of the table, `31`, then `2 \times 31 = 62`.
L3: `62 + 1 = 63`, Answer badge "63", chime at the end.

**recap**: L0: walk grid, first dot, then the steps repeat. L1: P slides back to its first dot, "shrink, then count dots with no shared factor > 1". L2: SignOff card from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
