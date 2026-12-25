# Builder brief: 2026-12-25-square-times-sum-1800

Question `amc_practice_amc10_number_theory_template:c2-062` (AMC 10, level 4).
Prompt: How many ordered pairs of integers \((x,y)\) satisfy \(x^3+y^3=x^2y+xy^2+1800\)?
Choices A 4, B 6, C 8, D 10, E 16. **Answer 8 (C)**: (226, 224), (28, 22), (14, 4), (16, −14) and their swaps.
Core trick: factor to (x − y)²(x + y) = 1800, list the square divisors, keep those where gap and sum have the same parity, count both signs of the gap.
Variant: the same equation with 432 → **4**: (55, 53), (9, 3) and their swaps. Twist: here even gaps with ODD sums fail too.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned), the trap is 16.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Some captions are overridden in `narration.json` (`captions`); if you reword such a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Two Cubes and 1800: Find Every Pair | AMC 10 Number Theory". **Thumb hook: "Got them all?"**
Pairs considered: (1) the chosen one; (2) "x³ + y³ = x²y + xy² + 1800: How Many Pairs? | AMC 10" + "Got them all?"; (3) "8 or 16? How Many Integer Pairs Work? | AMC 10 Number Theory" + "Got them all?"; (4) "How Many Pairs? Count Again Before You Answer | AMC 10" + "Miss Any?"; (5) "Don't Expand This Cubic Equation! | AMC 10 Factoring" + "Cubes Vs 1800".
(1) beat (2): it reads at once on a phone, a long formula gets cut; the thumb shows the formula instead. Don't use (3): the intro rules out 16, so "8 or 16?" gives the answer away.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x purple, y green, the gap d = x − y orange, the sum x + y blue. Red only for ✗ and traps.
- **Never show the factored form (x − y)²(x + y) before `sol1-factor[4]`**, and no gap or sum tag before `sol1-list[0]`.
- **Never show any solution pair or a "same parity" verdict before `sol1-table[0]`; 8 as the answer (or C highlighted) before `sol1-table[4]`.** The plain choice row is fine.
- "8 sizes" of gap (`sol1-list[5]`), the sum 8 in the table and "8 pairs" (the answer) are the same number by coincidence. Always print the noun ("8 sizes", "8 pairs"), and no answer styling or chime on the first two.
- **Never show k, m or 225 before `sol2[2]` / `sol2[4]`.**
- **Never show the variant's gap sizes before `variant-a[1]`, or its 4 pairs before `variant-a[5]`.**
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Scenes
**intro** (≤ 8 s). Frame 0: the equation x³ + y³ = x²y + xy² + 1800 big in the centre, "How many integer pairs (x, y)?" under it.
- line 0: a chip "16" pops in below and gets a red ✗.
- line 1: 16 small blank pair cards "( ? , ? )" behind the chip (4 × 4); some wobble. Don't mark which or how many fail (that would give 8 away).

**question**: the FULL card (text, equation, choice row) is up from line 0.
- line 0: the equation lights term by term. line 1: underline "ordered pairs of integers". line 2: each choice lights as it is read.

**asked**: equation on top.
- line 0: Vantee name line, nothing new. line 1: a number line −3 … 3 with the negative side lit, tag "integers: …, −2, −1, 0, 1, 2, …".
- line 2: cards (a, b) and (b, a) with "≠" between them, tag "2 different pairs" (letters, no numbers).
- line 3: goal pill "How many pairs?", tag "look for structure".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-factor** (chapter): rows stack down the left, one per line, the moved terms travel.
- line 0: x³ + y³ − x²y − xy² = 1800.
- line 1: (x³ − x²y) − (xy² − y³) = 1800, then x²(x − y) − y²(x − y) = 1800 ; x² and y² light as said. (Show both rows; the sign flip inside the second bracket needs a small tag "−xy² + y³ = −(xy² − y³)".)
- line 2: both (x − y) glow orange, then (x − y)(x² − y²) = 1800.
- line 3: x² − y² = (x − y)(x + y) as a side note.
- line 4: (x − y)(x − y)(x + y) = 1800 → boxed (x − y)²(x + y) = 1800. Aha beat.

**sol1-list**: d² · (x + y) = 1800 stays on top.
- line 0: tag d = x − y "gap" on the orange factor, "x + y: sum" on the blue one; small note "d < 0 is OK, d² > 0".
- line 1: "d² divides 1800".
- line 2: 1800 = 2³ · 3² · 5² drawn as tiles 2 2 2 | 3 3 | 5 5.
- line 3: d with one 2 → d² takes two 2 tiles ✓ ; with two 2s → d² needs 2⁴, a fourth, missing, dashed red tile ✗.
- line 4: d with one 3 → takes both 3 tiles; one 5 → takes both 5 tiles.
- line 5: d is built from {2 or not} × {3 or not} × {5 or not}; chips 1, 2, 3, 5, 6, 10, 15, 30 appear as read; tag "2 × 2 × 2 = 8 sizes".
- line 6: each chip gets ±; tag "16 gaps"; a dashed circle starts around choice E 16 and stops, "wait!".

**sol1-check**: number line on the bottom half, equation d² · sum = 1800 on top.
- line 0: d = 1: 1² · 1800 = 1800, sum = 1800.
- line 1: number line 898 to 902, one tick per integer. Suggested: tick t at X = 960 + 300·(t − 900), Y = 640. The centre 900 (tag "half the sum", 1800 ÷ 2 = 900); y at X = 810, x at X = 1110, orange brackets "½" on each side.
- line 2: x's dot sits between ticks: 900½ (red ✗); y's reads 899½.
- line 3: x + y = (x − y) + 2y ; 2y tagged "always even".
- line 4: rule card "gap and sum: both even or both odd".
- line 5: x = (sum + gap) ÷ 2, "even ÷ 2 ✓ integer"; y = x − gap ✓ integer.

**sol1-table**: a table with columns "gap size", "gap²", "sum = 1800 ÷ gap²", "match?". All 8 rows are up at line 0 with the match column blank.
| 1 | 2 | 3 | 5 | 6 | 10 | 15 | 30 |
|---|---|---|---|---|---|---|---|
| 1 | 4 | 9 | 25 | 36 | 100 | 225 | 900 |
| 1800 | 450 | 200 | 72 | 50 | 18 | 8 | 2 |
| ✗ | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ | ✓ |

(drawn lying down, as here, it fits under y = 520 and leaves room below)
- line 0: columns 1, 3, 5, 15 tagged "odd / even" ✗ and dimmed. line 1: 2, 6, 10, 30 tagged "even / even" ✓.
- line 2: column 30 lights; number line from −16 to 18, tick t at X = 960 + 45·(t − 1), Y = 700: centre 1, y = −14 at X = 285, x = 16 at X = 1635, "15" on each side.
- line 3: the arrows swap: d = 30 → (16, −14), d = −30 → (−14, 16).
- line 4: the four columns each drop two pair cards: (226, 224) (224, 226), (28, 22) (22, 28), (14, 4) (4, 14), (16, −14) (−14, 16). "4 sizes × 2 signs = 8 pairs", answer chip **8 · C**, light confetti, chime at the END of the line.

**sol2** (chapter): d² · sum = 1800 on top.
- line 0: "both odd?" line 1: odd × odd × odd = odd ✗ 1800 even → "both even".
- line 2: x − y = 2k, x + y = 2m. line 3: (2k)² · 2m = 4k² · 2m = 8mk² = 1800.
- line 4: ÷ 8 on both sides → m · k² = 225.
- line 5: 225 = 15² ; k = ±1, ±3, ±5, ±15. line 6: x = m + k, y = m − k, with a small table k = 1, 3, 5, 15 → m = 225, 25, 9, 1 → (226, 224), (28, 22), (14, 4), (16, −14), "± swaps"; "8 pairs".
- line 7: tip card "Even number? Halve first."

**traps** (chapter): choice row on top from the first frame, C green. One card per line, order E, A, B, D.
- line 0, E 16: 8 sizes × 2 signs = 16 ; ✗ the four odd sizes 1, 3, 5, 15 fail → 16 − 8 = 8.
- line 1, A 4: only d = 2, 6, 10, 30 ; ✗ d = −2, −6, −10, −30 missing.
- line 2, B 6: the six positive cards ; the cards (16, −14), (−14, 16) slide in, 6 + 2 = 8.
- line 3, D 10: 8 + 2 = 10 ; ✗ e.g. gap 1 gives 900½.

**variant-q** (chapter): new card, x³ + y³ = x²y + xy² + 432, the 432 highlighted. line 1: "How many ordered pairs of integers?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible, no hints drawn.

**variant-a**
- line 0: (x − y)²(x + y) = 432. line 1: 432 = 2⁴ · 3³ ; d holds at most two 2s and one 3 ; sizes 1, 2, 3, 4, 6, 12, all table columns up with sums 432, 108, 48, 27, 12, 3.
- line 2: 1 and 3 odd / even ✗. line 3: 4 and 12 even / odd ✗ (tag "new!"). line 4: 2 → 108 ✓, 6 → 12 ✓.
- line 5: (55, 53) (53, 55) (9, 3) (3, 9), "2 sizes × 2 signs = 4 pairs", chime at the END. No choice letter here (4 is also choice A of the main question: don't show the old choice row).
- line 6: m · k² = 432 ÷ 8 = 54 ; k = ±1, ±3.

**recap** (chapter)
- line 0: (x − y)²(x + y) = 1800, tags "square" and "sum". line 1: checklist "both even or both odd ✓", "+ and − ✓". line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Got them" / "**all?**" (second line red, 96 px).
Figure, big: the equation x³ + y³ = x²y + xy² + 1800 (two rows if needed: "x³ + y³ =" / "x²y + xy² + 1800"), and under it a fan of three blank pair cards "( ? , ? )" running off the edge, so nobody can count them. No solution values, no factored form, no choice row.
