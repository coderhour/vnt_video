# Builder brief: 2026-12-25-product-is-triple-sum

Question `amc_practice_amc10_mixed_template:c4-073` (AMC 10, level 4).
Prompt: How many ordered triples \((x, y, z)\) of positive integers with \(x \le y \le z\) satisfy \(xyz = 3(x + y + z)\)?
Choices A 4, B 5, C 6, D 7, E 8. **Answer 6 (C):** (1, 4, 15), (1, 5, 9), (1, 6, 7), (2, 2, 12), (2, 3, 5), (3, 3, 3). No bank figure.
Core trick: z is the largest, so x + y + z ≤ 3z and xy ≤ 9; then check the few cases (or factor each one as a product of shifted terms).
Variant: xyz = 2(x + y + z) → **3**: (1, 3, 8), (1, 4, 5), (2, 2, 4).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Hook pattern: **trap-first** (as assigned): 7, and "these little signs" (x ≤ y ≤ z), paid off on the first two trap cards. Sign-off "You have got this!".
Duplicate check: none. Nearest: `2026-12-25-three-tiles-one-spot` (bounds 1/a + 1/b + 1/c = 1/2, another equation) and `2026-12-25-sum-equals-product-trio` (real numbers, a minimum).
Captions are overridden in `narration.json` (`captions`, keyed by exact line text); if you reword a line, reword its key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py. Line refs are L0, L1… inside each scene.

## Title + thumb hook pairs
1. **"Product = 3 × Sum: How Many Trios? | AMC 10 Number Theory" (57) + "Make It Balance"** (chosen)
2. "xyz = 3(x + y + z): How Many Triples? | AMC 10 Number Theory" + "Find Them All"
3. "1 × 5 × 9 Is 3 × 15. Find the Rest | AMC 10 Number Theory" + "Who Else Works?"
4. "Multiply, or Add and Triple? Same! | AMC 10 Number Theory" + "Spot the Trios"
5. "The Copy Trap: How Many Trios? | AMC 10 Number Theory" + "Order Matters?"
Pair 1 beats the runner-up (2): it says the puzzle in plain words a kid can read at feed size; the raw equation is still in the description and pinned comment for search.

## Global rules
- Letter colours everywhere: x purple `#7b61ff`, y green `#0cc281`, z amber `#f59e0b`. Correct `#21c45d`, wrong `#ef4343`.
- **Never show 6 as the answer (or C highlighted) before `sol1-answer` L0**, and no running total of triples: only the per-case badges "x = 1: 3", "x = 2: 2", "x = 3: 1". The plain choice row is fine.
- **Never show (3, 3, 3), (2, 3, 5) or (2, 2, 12) before `sol1-rest`, or "xy ≤ 9" before `sol1-bound` L2.** Never show the variant's 3 before `variant-a` L6.
- (1, 5, 9) may appear from `asked` L1: it is the example.
- When a value of y is tried, write its fraction before its z. A failed row turns grey with a red tag ("order ✗" or "not whole ✗"), never deleted.
- Maths ≥ 48 px, `\dfrac` not `\frac`, rows end before x ≈ 1880, stage above y ≈ 860. Double the KaTeX backslashes in JS strings.

## Shared pieces
- **Equation banner**: x · y · z = 3(x + y + z) as coloured letter tiles, with x ≤ y ≤ z under it.
- **Bars** (bound scene): three horizontal bars, left edge x = 180, height 70, at y = 300 (x), 410 (y), 520 (z); lengths 100, 170, 330 px. Letters only, no numbers, no tick marks, no grid (the lengths match no solution, asserted).
- **Case table** (sol1, variant-a): columns y | z | check. Header at y ≈ 220, rows 85 px apart, x 960–1840. Left half (x 120–880) holds the equation rows.
- **Found shelf**: chips for found triples along the bottom of the stage (y ≈ 790), grouped by x, no count on it.

## Scenes
**intro** (one line, ≤ 8 s). Frame 0: big equation banner, centred, x ≤ y ≤ z below. L0: a "7" chip pops and gets a red cross on "wrong"; on "little signs" the two ≤ signs pulse. No other number.

**question**: the FULL question card (prompt text, equation, choice row) is up from L0.
- L0 marks "positive integers", then x ≤ y ≤ z. L1 marks xyz, then 3(x + y + z), then "How many". L2 lights each choice as read. L3 nothing new.

**asked**
- L0: "product = 3 × sum", linked to the two sides of the equation.
- L1: tiles 1, 5, 9: 1 × 5 × 9 = 45 ; 1 + 5 + 9 = 15 ; 3 × 15 = 45 ; green check.
- L2: ≤ signs glow: "smallest first" ; tag "ties are OK (=)". Do not use a real solution as the tie example.

**try1** (pause): `<Countdown seconds={5}>`, question and choices visible.

**sol1-bound** (chapter): bars left, rows right.
- L0: banner only, tag "find a limit".
- L1: the three bars; the x bar and the y bar stretch (dashed ghost extensions, own ends stay marked) to the length of z. Row: x + y + z ≤ z + z + z = 3z.
- L2: rows xyz = 3(x + y + z) ≤ 9z, then divide by z: **xy ≤ 9** boxed (aha beat). xy ≤ 9 stays on screen as a pill for the rest of solution 1.
- L3: x = 4 → y ≥ 4 → 4 × 4 = 16 > 9, red cross.
- L4: three case tabs: x = 1, x = 2, x = 3.

**sol1-rule**: tab x = 1 active.
- L0: 1 · y · z = 3(1 + y + z), then yz = 3 + 3y + 3z.
- L1: yz − 3z = 3 + 3y, then (y − 3)z = 3 + 3y.
- L2: the right side tagged "positive", so y − 3 > 0, y > 3 ; y = 1, 2, 3 crossed out on a small strip 1…9.
- L3: z = (3 + 3y)/(y − 3), boxed.

**sol1-one**: rule on the left, case table on the right.
- L0: y strip 4…9 lit (pill xy ≤ 9 with x = 1 → y ≤ 9) ; row y = 4: 15/1 = 15 ✓ ; chip (1, 4, 15).
- L1: y = 5: 18/2 = 9 ✓, chip (1, 5, 9) ; y = 6: 21/3 = 7 ✓, chip (1, 6, 7).
- L2: y = 7: 24/4 = 6, "order ✗" ; (1, 7, 6) with an arrow to the chip (1, 6, 7), "same numbers".
- L3: y = 8: 27/5 "not whole ✗" ; y = 9: 30/6 = 5 "order ✗" ; badge "x = 1: 3".

**sol1-rest**: tab x = 2, table cleared.
- L0: 2y ≤ 9, y ≥ 2 → y = 2, 3, 4.
- L1: 2yz = 3(2 + y + z) → 2yz − 3z = 6 + 3y → (2y − 3)z = 6 + 3y → z = (6 + 3y)/(2y − 3).
- L2: y = 2: 12/1 = 12 ✓ ; y = 3: 15/3 = 5 ✓ ; chips (2, 2, 12), (2, 3, 5).
- L3: y = 4: 18/5 "not whole ✗" ; badge "x = 2: 2".
- L4: tab x = 3 ; 3y ≤ 9 and y ≥ 3 → y = 3 ; 3 · 3 · z = 3(3 + 3 + z) → 9z = 18 + 3z → 6z = 18 → z = 3.
- L5: chip (3, 3, 3) ; 3 × 3 × 3 = 27 ; 3 × (3 + 3 + 3) = 3 × 9 = 27 ✓ ; badge "x = 3: 1".

**sol1-answer**: all six chips in three groups, 3 + 2 + 1 = 6, chip **6 · C**, light confetti, chime at the END of the line.

**sol2-one** (chapter)
- L0: tabs x = 1, 2, 3 (with the pill xy ≤ 9) ; tag "factor pairs".
- L1: yz = 3 + 3y + 3z → yz − 3y − 3z = 3 (terms travel).
- L2: + 9 on both sides: yz − 3y − 3z + 9 = 12. Small multiplication box shows why: columns z, −3 ; rows y, −3 ; cells yz, −3y, −3z, **+9**. Then (y − 3)(z − 3) = 12. Aha beat.
- L3: pairs 1 × 12, 2 × 6, 3 × 4 as three rows.
- L4: y ≥ 1 and z ≥ 1, so each factor ≥ −2 ; (−2) × (−2) = 4 < 12 ✗.
- L5: + 3 on each row: (4, 15), (5, 9), (6, 7), then the chips with x = 1.

**sol2-rest**
- L0: 2yz − 3y − 3z = 6 → × 2: 4yz − 6y − 6z = 12 → + 9: 4yz − 6y − 6z + 9 = 21 → (2y − 3)(2z − 3) = 21. Show the first row before the line starts; the × 2 and + 9 rows land on their words.
- L1: y ≥ 2 → 2y − 3 ≥ 1 ; pairs 1 × 21, 3 × 7.
- L2: 2y − 3 = 1 → y = 2, 2z − 3 = 21 → z = 12 ; 2y − 3 = 3 → y = 3, 2z − 3 = 7 → z = 5.
- L3: 3yz = 9 + 3y + 3z → yz = 3 + y + z → yz − y − z = 3 → yz − y − z + 1 = 4 → (y − 1)(z − 1) = 4.
- L4: 2 × 2 → (3, 3) ✓ ; 1 × 4 → (2, 5), so (3, 2, 5), y < x, "order ✗".
- L5: 3 + 2 + 1 = 6 ; tip card "Short list → try each y. Long list → factor."

**traps** (chapter): choice row on top from the first frame, C green. One card per line.
- L0, D 7: 1 × 4 → (3, 2, 5) ✗ → same tiles slide into (2, 3, 5) ; 6 + 1 copy = 7.
- L1, E 8: (3, 2, 5) ✗ and (3, 5, 2) ✗ ; 6 + 2 copies = 8 ; under them x ≤ y ≤ z with the broken sign in red (3 ≤ 2, then 5 ≤ 2).
- L2, A 4: (2, 2, 12) and (3, 3, 3) greyed out ; 6 − 2 = 4 ; "ties are OK".
- L3, B 5: 3 + 2 = 5 ; the missed (3, 3, 3) lights up.

**variant-q** (chapter): banner x · y · z = **2**(x + y + z), x ≤ y ≤ z ; the 2 pulses on "TWO". L1: "How many triples?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: case table again.
- L0: 2(x + y + z) ≤ 6z → xy ≤ 6 ; 3 × 3 = 9 > 6 ✗ ; tabs x = 1, x = 2.
- L1: yz = 2 + 2y + 2z → (y − 2)z = 2 + 2y → z = (2 + 2y)/(y − 2) ; y > 2 and y ≤ 6 → 3, 4, 5, 6.
- L2: y = 3: 8/1 = 8 ✓ ; y = 4: 10/2 = 5 ✓ ; chips (1, 3, 8), (1, 4, 5).
- L3: y = 5: 12/3 = 4 "order ✗" ; y = 6: 14/4 "not whole ✗".
- L4: 2y ≤ 6 → y = 2, 3 ; 2yz = 4 + 2y + 2z → (2y − 2)z = 4 + 2y → z = (4 + 2y)/(2y − 2).
- L5: y = 2: 8/2 = 4 ✓, chip (2, 2, 4) ; y = 3: 10/4 "not whole ✗".
- L6: 2 + 1 = 3, chime at the END. No choice letter here.

**recap** (chapter)
- L0: the bars, x and y stretching to z, then xy ≤ 9.
- L1: tabs x = 1, 2, 3 with their chips ; x ≤ y ≤ z glows.
- L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Make It" / "**Balance**" (second line red, 96 px).
Figure, big, on the right: a level balance scale. Left pan: three "?" tiles (purple, green, amber) with × between them. Right pan: "3 ×" and the same three tiles with + between them, inside big brackets: 3 × (? + ? + ?). No numbers but the 3, no choice row, no ≤ signs.
