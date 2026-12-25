# Builder brief: 2026-12-24-hundred-apart-square-product

Question `amc_practice_amc10_number_theory_template:c1-636` (AMC 10, level 4): sum of all positive integers n for which n(n + 100) is a perfect square.
Answer **D = 656** (n = 80 and n = 576). `verify.py` asserts everything (complete search, both solutions, traps, variant = 76). 58 lines.
Hook pattern: **surprise** (2 and 8 are not squares, 2 × 8 = 16 is). Sign-off: "Happy solving!".
Chapters: The question / Solution 1: Complete the Square / Solution 2: Share a Factor / Common traps / Your turn: a variant / Recap.
Overlap, known: example 3 of the formula video `2026-11-11-factoring-identities` uses this bank question (algebra only). This is its own explainer: the cut-and-turn picture, the
halves trick, a second solution and a variant are all new. Don't copy that video's scenes.

Title: "When Is n(n + 100) a Square? | AMC 10 Number Theory" · **Thumb hook: "Only 80?"**
Pairs considered: "Two Numbers, 100 Apart, One Square"/"Which n?"; "Not a Square × Not a Square = Square?"/"2 × 8 Did It"; "The Almost-Square Trick"/"Missing Corner!";
"n Times n + 100: Find Them All"/"Don't Stop At One!"; chosen: names the exact puzzle, and the thumb plants the real trap (stopping after one n). It beats the runner-up
"n Times n + 100: Find Them All" because it says "square", the word people search. The title and the thumb share no word.

## Global rules
- Never show 80 or 576 as a value of n, or 656 as a result, before sol1-list lines 2, 3 and 6. The plain choice row may show them. Never highlight D before sol1-list line 6.
- Never show 626 or 130 as sums before sol1-list lines 2 / 3 (626 in the choice row is fine).
- Intro shows only 2 × 8 = 16. Do NOT split it into 2·1 and 2·4 before sol2-share line 1.
- In sol2, no 4, 9, 144 or 169 before sol2-finish lines 2 / 3. Odd-square examples in sol2-gaps use 1, 9, 25, 49 as a plain list; don't pair any of them.
- Variant: never show 324, 81, the sums, or 64 / 12 / 76 before their variant-answer lines (1, 2, 3, 4, 4).
- Colours: n = green #0cc281; the 50 strip / the "+50" / "+100" = purple #7b61ff; m = amber; p and q ink. Red only for wrong or crossed-out things.
- Variables italic (KaTeX). Maths >= 48 px, `\dfrac` for fractions. Stage above y = 860.

## Shared figure A: rectangle to almost-square (sol1-picture; small in sol1-factor, thumb, variant, recap)
Scale 3 px per unit, drawn with n = 120 (NOT a solution, so it gives nothing away). Label sides only `n`, `n + 100`, `50`, `n + 50`, never 120. Tiny note "not to scale for a real n".
- Start: rectangle x 140-800, y 440-800 (660 wide, 360 tall). Left label `n`, bottom label `n + 100`, area label `n(n + 100)`.
- Strip: x 650-800, y 440-800 (150 wide, 360 tall), purple tint. What stays: x 140-650, y 440-800, green tint.
- Move: lift the strip, rotate it 90 degrees about its own centre, land at x 140-500, y 290-440 (360 wide, 150 tall). Centre goes from (725, 620) to (320, 365).
  Keep it clear of the green part while it turns (raise it above first), no overlap frames.
- End: almost-square x 140-650, y 290-800 (510 by 510). Missing corner x 500-650, y 290-440 (150 by 150), dashed red outline, empty fill.
Equation rows go on the right panel, x 900-1860.

## Shared figure B: factor-pair table (sol1-list; variant-answer)
Columns: `u · v` | `u + v = n + 50` | `n`. Rows at y = 330, 450, 570. Row cells fill only as spoken.
`1 · 625` | `626` | `576` ✓; `5 · 125` | `130` | `80` ✓; `25 · 25` | `50` | `0` ✗ (red strike through the row).
Variant: `1 · 81` | `82` | `64` ✓; `3 · 27` | `30` | `12` ✓; `9 · 9` | `18` | `0` ✗; header `u + v = n + 18`.

## Scenes
**intro** (<= 8 s), figure from frame 0: a 2 × 8 block of 16 small squares (2 rows, 8 columns, cell 80 px, centred), labels 2 and 8. L1 small tags "2: not a square", "8: not a square".
L2 cut it between columns 4 and 5 and slide the right 2 × 4 block under the left one: a 4 × 4 square. `2 × 8 = 16 = 4²`, green check.

**question**: full card at once: "What is the sum of all positive integers n for which n(n + 100) is a perfect square?" L1 highlight n(n + 100). L2 highlight "perfect square", then "sum of all". L3 hold.
L4 choices A 80 · B 576 · C 626 pop in as read; L5 D 656 · E 706.
**asked**: L1 `n = 1: 1 × 101 = 101`, with `10² = 100 < 101 < 121 = 11²`, red cross. L2 empty slots `n = ?`, `n = ?`, … with "add them all"; do not draw exactly two slots (use "?, ?, …").
**try1**: pause card, countdown 5 (= hold), question + choices visible.

**sol1-picture** (chapter): L1 rectangle of figure A draws itself with labels. L2 cut line, strip lifts, turns, lands; label its short side `50`. L3 outline the full 510 square, labels `n + 50` below and on the left;
show where from: `n + 50` below (100 minus the 50 cut off), `n + 50` left (n plus the strip's 50). The missing corner pulses dashed red. L4 corner label `50 × 50 = 2500`.
Right panel: `n(n + 100) = (n + 50)^2 - 2500`, landing at the end of L4.
**sol1-factor** (figure A small at left; rows right): L1 `n(n + 100) = m^2`. L2 `(n + 50)^2 - 2500 = m^2`, then the two terms trade sides: `(n + 50)^2 - m^2 = 2500`. L3 `(\text{difference})(\text{sum})`:
`(n + 50 - m)(n + 50 + m) = 2500`. L4 braces under them: p, q; `p · q = 2500`.
**sol1-even**: L1 stack `p = n + 50 - m`, `q = n + 50 + m`; strike -m and +m together; `p + q = 2(n + 50)`. L2 "p + q is even" → two cards: "odd + odd", "even + even" (mixed "odd + even = odd" greyed out).
L3 cross out odd card: "odd × odd = odd", but 2500 is even. L4 `\dfrac{p}{2} · \dfrac{q}{2} = \dfrac{2500}{4} = 625`; name the halves u and v on screen: `u · v = 625`. L5 `u + v = n + 50`, boxed with `u · v = 625`.
**sol1-list**: figure B. L1 the three pairs appear in column 1, plus small `625 = 5 × 5 × 5 × 5`. L2 row 1, L3 row 2, L4 row 3 + strike "n must be positive". L5 side check `80 × 180 = 14400 = 120^2` ✓.
L6 `576 + 80 = 656`, choice D green, chime at the line end.

**sol2-share** (chapter): L1 `2 × 8` → `2 = 2 · 1`, `8 = 2 · 4`, the shared 2 ringed. L2 leftovers `1 = 1^2`, `4 = 2^2` light up. L3 `n = g · A`, `n + 100 = g · B`, note "A and B share no prime".
L4 small example `36 = 2 · 2 · 3 · 3`: each prime in a pair. L5 `n(n + 100) = g^2 · A · B`, so `A · B` is a perfect square (g² is already one: show it dimmed);
prime tokens in two bins A and B, every colour in one bin only and in pairs → `A = a^2`, `B = b^2`. Use neutral coloured tokens without numbers.
**sol2-gaps**: L1 `g · B - g · A = 100` → `B - A = \dfrac{100}{g}`. L2 nine gap chips: 100, 50, 20, 10, 4, 2 (even, one row) and 25, 5, 1 (odd, second row), counts 6 and 3.
L3 above the even row: "A, B both even ✗ (they share a 2)", "both odd ✓". L4 list `1, 9, 25, 49` as `8·0 + 1, 8·1 + 1, 8·3 + 1, 8·6 + 1`; reason, small: `(2k + 1)^2 = 4k(k + 1) + 1` and k(k + 1) is even.
L5 strike all six even chips.
**sol2-finish**: three rows, one per odd gap. Every row shows the finding: gap = (b - a)(b + a). L1 gap 1: `1 = 1 · 1 → a = 0, b = 1` ✗ "n would be 0". L2 gap 5: `5 = 1 · 5 → a = 2, b = 3`, `4` and `9`; `g = 100 ÷ 5 = 20`, `n = 20 × 4 = 80`.
L3 gap 25: `25 = 1 · 25 → a = 12, b = 13`, `144` and `169` (faint: `25 = 5 · 5 → a = 0` ✗). L4 `g = 100 ÷ 25 = 4`, `n = 4 × 144 = 576`; then `80 + 576 = 656` + chime.
L5 two mini cards "Complete the square: quick" / "Share a factor: shows why".

**traps** (chapter): cards with red headers. L1 cards A `80` and B `576` side by side, each with the other row of figure B missing ("? one more"). L2 C: `n + 50 = 626`, forgotten step `626 - 50 = 576` in green.
L3 E: `626 + 130 - 50 = 706`. L4 on card E: `(626 - 50) + (130 - 50) = 576 + 80 = 656`.

**variant** (chapter): card "What is the sum of all positive integers n for which n(n + 36) is a perfect square?"; 36 highlighted. No answer, no choices.
**try2**: pause, countdown 5, variant card visible, plus the plain rectangle labelled `n` and `n + 36` (uncut).
**variant-answer**: L1 almost-square labelled `n + 18`, corner `18 × 18 = 324`, `(n + 18)^2 - m^2 = 324`. L2 `u · v = \dfrac{324}{4} = 81`, `u + v = n + 18`. L3 table B variant: pairs, sums 82, 30, 18, then "- 18" on each row.
L4 64, 12, 0 (0 struck); `64 + 12 = 76`, green + chime. Optional small check `12 × 48 = 24^2`, `64 × 100 = 80^2`.
**recap**: L1 mini figure A, end state, then `(n + 50)^2 - m^2 = p · q`. L2 mini table B with all three rows and the `- 50` column lit. L3 `<SignOff text="Happy solving!" />`.

## Voice watch
"n times n" and single letters p, q, g: if `--check` flags one, add the noun ("the factor p"). "one hundred over g": keep "over". Choices are always read with their letter.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Only / 80?" ("80?" in red, 96 px or more). Figure: figure A end state, big, in the right half: green part, purple strip on top, dashed red missing corner with a "?" inside,
one label `n + 50` below. Over it one white card `n(n + 100) = □²`. No 576, 626 or 656, no choice row.
