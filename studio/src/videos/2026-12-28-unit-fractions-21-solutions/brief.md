# Builder brief: 2026-12-28-unit-fractions-21-solutions

Question `amc_practice_amc10_mixed_template:c1-079` (AMC 10, level 4). Answer **5 = choice C** (index 2; the numbers are 24, 40, 54, 56, 88).
Variant (exactly 27 solutions, n ≤ 100) = **7** (30, 42, 48, 66, 70, 78, 80).
Parent: `2026-12-24-unit-fractions-nine-solutions` (exactly 9 solutions). `narration.json` and `verify.py` are the contract.
Lines are L1 = first line of a scene. 1920x1080, stage above y ≈ 860, maths ≥ 48 px, `\dfrac`, badge "AMC 10-style · Level 4".
Both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n \le 100\) does the equation \(\frac{1}{x} + \frac{1}{y} = \frac{1}{n}\) have exactly \(21\) ordered pairs of positive integer solutions \((x, y)\)?"
Choices: A \(3\), B \(4\), C \(5\), D \(6\), E \(8\).

## What differs from the parent
- Copy as is: `sol1-clear`, `sol2-share`, `try1` (question card and choices swapped), first row of `asked`.
- `sol1-divisors` = parent's `sol1-nine` without the 97 card; 6 is now OUT, not a winner.
- New: `intro`, `sol1-shape` L4–L6, all of `sol1-count`, `sol2-count` L2–L4, `traps`, `variant`, `variant-sol`.
- Leftovers to remove: 97, "6 or 97", 32, 30, `n = p × q`, `n = p⁴` (only the variant uses `p⁴q`), 16 and 81 as answers, 14 + 9 + 5 + 2, 60, 15 solutions.

## Not on screen too early
- 1024 = 2¹⁰: the power form only from `sol1-shape` L5 (the intro shows plain 1024).
- `p³ × q` only from `sol1-shape` L6. Of the five numbers, none before `sol1-count` L2; 54 not before L4.
- No total 5 and no green C before `sol1-count` L6. No running counter. The neutral choice row is fine.
- 72, 8, 27 as "numbers that get in" only in `traps`. Variant: no shapes before `variant-sol`, no 7 total before its L5.

## Colours
`x` and its bracket green `#0cc281`, `y` and its bracket purple `#7b61ff`, wrong / too big red `#ef4343`. `p`, `q` = different primes, always; write "prime" under them the first time.
A solution is an ordered pair: (7, 42) and (42, 7) are separate, (12, 12) appears once.

## Scenes
**intro** (frame 0): one big equation `\dfrac1x+\dfrac1y=\dfrac1{1024}`, small "x, y positive integers". L1 pulses 1024. L2 badge "exactly 21 solutions", then a second card `\dfrac1x+\dfrac1y=\dfrac1{?}` with "smaller n?".

**question**: full prompt card from the first frame. L1 highlights the equation, L2 "ordered pairs of positive integer solutions", L3 "n ≤ 100" and "exactly 21". L4 choice row 3, 4, 5, 6, 8, each pulsing as read, none kept. L5 name line.

**asked**: n = 2. L1 rows `1/3 + 1/6 = 1/2`, `1/6 + 1/3 = 1/2`, `1/4 + 1/4 = 1/2` with (3, 6), (6, 3), (4, 4). L2 "n = 2 → 3 solutions", goal pill "exactly 21 solutions, n ≤ 100".

**try1**: calm pause card, question + choices.

**sol1-clear** (every row stays):
- L1 `1/x + 1/y = 1/6`, chip "n = 6". L2 `× 6xy` on each term, cancelled letters struck, result `6y + 6x = xy`.
- L3 `xy − 6x − 6y = 0`, then `xy − 6x − 6y + 36 = 36`.
- L4 `(x − 6)(y − 6) = 36` boxed; beside it a 2×2 table, headers `x, −6` / `y, −6`, cells `xy, −6y, −6x, +36`.
- L5 a bar 1/6 cut into unequal parts 1/x and 1/y (40 % / 60 %); `1/x < 1/6 → x > 6`; both brackets "> 0".

**sol1-divisors**:
- L1 the boxed equation, slots `d × 36/d = 36`. L2 `1 × 36 → x = 6 + 1 = 7, y = 6 + 36 = 42`.
- L3 the other pairs roll in, 3 × 3 grid: 1·36 (7, 42); 2·18 (8, 24); 3·12 (9, 18); 4·9 (10, 15); 6·6 (12, 12); 9·4 (15, 10); 12·3 (18, 9); 18·2 (24, 8); 36·1 (42, 7). Badge "9 solutions", then "need 21" and n = 6 fades with a cross.
- L4 6 → n, 36 → n²: `(x − n)(y − n) = n²`; banner "solutions = number of divisors of n²" (keep as a small chip until the traps).

**sol1-shape**:
- L1 `36 = 2² × 3²`. L2 3 × 3 grid, columns 2⁰ 2¹ 2², rows 3⁰ 3¹ 3², cells 1 2 4 / 3 6 12 / 9 18 36; `3 × 3 = 9`.
- L3 arrows on the exponents `(2 + 1)(2 + 1)`; chip `n = p^a → n² = p^{2a}`, "exponents double, so always even".
- L4 two empty cards "7 × 3" and "21".
- L5 card "21": `20 + 1 = 21`, `n² = p²⁰ → n = p¹⁰`, `2¹⁰ = 1024 > 100 ✗`; the intro equation returns small.
- L6 card "7 × 3": `(6 + 1)(2 + 1) = 21`, `n² = p⁶ q² → n = p³ × q`, "p, q different primes".

**sol1-count**: one row per p, `p³ × q ≤ 100` on top.
- L1 `p = 2: 8 × q ≤ 100`, `8 × 12 = 96 ✓`, `8 × 13 = 104 ✗`, "q ≤ 12".
- L2 prime chips 3 5 7 11 (2 greyed, "same as p"); under them `8×3 = 24`, `8×5 = 40`, `8×7 = 56`, `8×11 = 88`.
- L3 `p = 3: 27 × q ≤ 100`, `27 × 3 = 81 ✓`, `27 × 4 = 108 ✗`, "q ≤ 3"; chip 3 greyed "same as p". L4 chip 2, `27 × 2 = 54`.
- L5 `p = 5: 5³ = 125 ✗`. L6 `4 + 1 = 5`, C green, chime at line END. The one strong motion beat.

**sol2-share** (bar to scale, whole bar = 1/6, five equal pieces):
- L1 label 1/6, cut into 5, first 2 green, last 3 purple, "2 : 3". L2 `1/6 ÷ 5 = 1/30` under one piece.
- L3 brackets `2/30 = 1/15`, `3/30 = 1/10`; `1/15 + 1/10 = 1/6 ✓`, "(15, 10)". L4 4 : 6 written, reduced to 2 : 3.
- L5 `x = \dfrac{6 × 5}{2} = 15`, 2 → 6 arrow ticked, 2 → 5 crossed. Note "if a number divided 2 and 2 + 3, it would divide 3 too, but 2 : 3 is in lowest terms".
- L6 `y = \dfrac{6 × 5}{3} = 10`; then `x = \dfrac{n(r+s)}{r}`, `y = \dfrac{n(r+s)}{s}`; pill "r and s divide n, no shared prime"; note "and every such pair works: r and s cancel into n" (why the count is exact).

**sol2-count**:
- L1 prime tiles 2 and 3, bins "first", "second", "neither"; `3 × 3 = 9`; nine ratio chips 1:1, 2:1, 1:2, 3:1, 1:3, 6:1, 1:6, 2:3, 3:2.
- L2 `24 = 2³ × 3`; the twos' part of the ratio: 2:1 4:1 8:1 (first), 1:2 1:4 1:8 (second), 1:1 (neither).
- L3 `3 + 3 + 1 = 7`; tile 3: first / second / neither = 3; `7 × 3 = 21 ✓`.
- L4 `7 × 3 → p³ × q`, `21 → p¹⁰ (too big)`; chips 24, 40, 54, 56, 88 "5 ✓".
- L5 tip card "product → count fast" / "sharing → see why".

**traps**: one red card per choice, green chips 24 40 54 56 88 small in a corner.
- L1 A: chips 24, 40, 56; 54 and 88 dashed "missing". L2 B: `8 × 3, 5, 7, 11` → 4, 54 missing.
- L3 D: `5 + 1 = 6`, `8 × 9 = 72`, "9 = 3 × 3 isn't prime". L4 `72 = 2³ × 3²`, `72² = 2⁶ × 3⁴`, `7 × 5 = 35 ≠ 21`.
- L5 E: `5 + 3 = 8`, extra chips 72, 8, 27 (every n ≤ 100 with a prime to exactly the 3rd power); `8² = 2⁶ → 7`, `27² = 3⁶ → 7`; cross all three.

**variant**: card "For how many positive integers \(n\le100\) does \(\dfrac1x+\dfrac1y=\dfrac1n\) have exactly \(27\) ordered pairs of positive integer solutions?", 27 highlighted. No choices. **try2**: pause card, variant only.

**variant-sol**: L1 `27 = 27`: `n² = p²⁶ → n = p¹³ ≥ 2¹³ = 8192 ✗`. L2 `27 = 9 × 3`: `n² = p⁸ q² → n = p⁴ × q`.
L3 `16 × 3 = 48`, `16 × 5 = 80` (16 × 7 = 112 ✗), `81 × 2 = 162 ✗`; "2 numbers".
L4 `27 = 3 × 3 × 3`: `n = p × q × r`; 2·3·5 = 30, 2·3·7 = 42, 2·3·11 = 66, 2·5·7 = 70, 2·3·13 = 78 (next ones ✗: 2·3·17 = 102, 2·5·11 = 110, 3·5·7 = 105); "5 numbers". L5 `2 + 5 = 7`, chime at line END.

**recap**: L1 `1/x + 1/y = 1/n` morphs into `(x − n)(y − n) = n²`. L2 card `n = p³ × q`, "7 × 3 = 21 divisors". L3 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 3: stops at 24, 40, 56 · B 4: forgets 3³ × 2 = 54 · D 6: treats 9 as a prime, adds 72 · E 8: adds 72, 8 and 27.

## Thumb
Chip "AMC 10 Practice", hook **"Who Matches 1024?"** ("1024?" red). Figure: two cards, `\dfrac1x+\dfrac1y=\dfrac1{1024}` and `\dfrac1x+\dfrac1y=\dfrac1{?}`. No 21, no 5, no 2¹⁰.

## Packaging
`meta.json` is written, `"mp4": "pending"`; replace the line `CHAPTERS` with the chapter lines from `tts.py`.

## As built (Composition.tsx)
- Cues come from `words.json` via `wf()` (throws when a phrase is missing); rest of the timing is line fractions.
- `sol1-divisors`: pills "9 solutions" (grey), "need 21", "n = 6 ✗" instead of a 9-solution card; the "divisors of n²" chip also sits under the two cards of `sol1-shape`.
- `sol1-count`: rows p = 2, 3, 5 stay on screen; at L6 a white-out shows 24 40 56 88 + 54, `4 + 1 = 5` and the choice row with C green. Chime at line end.
- `sol2-count` L4 shows `7 × 3 → p³ × q`, `21 → p¹⁰`, the five chips; L5 the tip cards.
- `traps`: green chips of the five numbers stay at the top; D and E share one card; E results `72² → 35`, `8² = 2⁶ → 7`, `27² = 3⁶ → 7`, each chip struck.
- `variant-sol`: right column = 9 × 3 shape; left rows = 27 alone, 16 ×, 81 × 2, three primes; `2 + 5 = 7` bottom right, chime at line end.
- Recap: one card `n = p³ × q` + "7 × 3 = 21 divisors of n²".
- Intro is one line ("This equation has exactly twenty-one solutions…") so the question card and all choices are up at about frame 200; the choices pulse as they are read.
- Trap D strikes `q = 9 → 72` (not the true 8 × 9 = 72); variant rows read `16 × 3 = 48`, `16 × 5 = 80`.
