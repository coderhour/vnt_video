# Build brief: 2026-12-24-number-times-own-factorial

Answer **10! − 1 = 3,628,799 (index 2, choice C)**. Variant: **3×3! + 4×4! + ⋯ + 7×7! = 8! − 3! = 40,314**.
NEAR; nearest `2026-11-18-triple-product-fractions` (telescoping with fractions): same topic only; stock lines reused.

Question `amc_practice_amc8_arithmetic_template:c1-054` (level 4). No figure in the bank; nothing is drawn to scale.
Bank prompt (verbatim): "What is \(1 \times 1! + 2 \times 2! + 3 \times 3! + \cdots + 9 \times 9!\)? Here \(n! = 1 \times 2 \times \cdots \times n\)."
Choices in order: \(9! - 1\), \(10! - 2\), \(10! - 1\), \(10!\), \(11! - 1\).

## Global rules
- 1920×1080, stage above y ≈ 860. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed). `narration.json` and `verify.py` are the contract.
- question: full prompt card and all five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, the question (or variant) card still visible, calm. Variant cards show no choices.
- Show only numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line, the one strong motion beat. Never write a false chained equation.

## Not on screen before
- 10! − 1 marked as the answer: sol1-why L6. "one less than 5!": sol1-small L5. Splitting a term (4! − 3!): sol2 L2.
- Variant: any split term before variant-answer L1; 8! − 3! as the result before L4; 40,314 before L5.

## Scenes
- intro: nine tiles 1×1!, 2×2!, … 9×9! slide into a "+" machine with a "?" display.
- question: L2 definition strip n! = 1 × 2 × ⋯ × n. L3–L4 the sum builds term by term, then "⋯ + 9 × 9!". L5–L6 five chips.
- asked: L1 "3 × 3! = 3 × 6 = 18". L2 "9 × 9!" as a very tall bar with the tag "over 3 million".
- sol1-small: a table, columns "terms added" and "total". L2 rows 1 and 5; L3 rows 23 and 119, the new terms (18, 96) flying in. L4 a "+1" column gives 2, 6, 24, 120, relabelled 2!, 3!, 4!, 5!. L5 row four glows: "total = 5! − 1".
- sol1-why: blocks labelled 5!. L2 one block with a red notch "−1"; five more blocks slide in, six in a row. L3 the six fuse into one block "6!", notch still there. L4 a staircase 5! → 6! → 7! → ⋯ climbs (no labels past 7!). L5 "after term 9: ?". L6 **10! − 1**, chip C ✓.
- sol2: L1 bar 4! cut into four copies of 3!. L2 one copy fades, three remain: "3 × 3! = 4! − 3!". L3 stacked rows "2! − 1!", "3! − 2!", "4! − 3!", ⋯, "10! − 9!" (keep the last row blurred until L5). L4 matching +/− pairs link. L5 they strike out; left: 10! − 1!. L6 tip card.
- traps: L1 "10!" with the "−1" dropped. L2 the staircase stopping at term 8. L3 the staircase with an extra term 10. L4 the first tile left out. L5 parity strip "odd, even, even, ⋯". L6 "sum is odd", chips B and D crossed.
- variant: "3 × 3! + 4 × 4! + ⋯ + 7 × 7! = ?".
- variant-answer: the row stack again: L1 "4! − 3!", "5! − 4!"; L2 cancel lines, last row "8! − 7!"; L3 two empty slots; L4 **8! − 3!**; L5 "40,320 − 6 = 40,314".
- recap: L1 "n × n! = (n + 1)! − n!". L2 the middle folds shut. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
9! − 1 = stopped at 8 × 8!; 10! − 2 = left out the first term; 10! = forgot the leftover 1; 11! − 1 = one term too many.

## Thumb
Hook "Nine Big Products" (red "Big"). Figure: tiles "1 × 1!", "2 × 2!", "3 × 3!", "⋯" stacked by a big "+". No 10!, no split term.

## As built (differs from the plan above)
- traps: each wrong choice is a header chip + a 4-tile term strip joined by "+" (D: all in, "−1" struck; A: 9×9! struck; E: extra 10×10!; B: 1×1! struck), not a staircase. Parity strip (odd, even, even, ⋯), then "the sum is odd" with B and D crossed.
- sol1-small: the "new term" column shows the product (4 × 24 = 96). sol1-why L4: staircase 5!−1 → 6!−1 → 7!−1 → ⋯, labelled 4, 5, 6 terms.
- sol2 and variant-answer: a ladder "3 × 3! = 4! − 3!", plus pieces blue, minus pieces amber; a straight line joins each + number to its − twin one row down. In sol2 the last row's 9! shows when "nine factorial" is said, its 10! (□! before) when "ten factorial" is said.
- Variant card (same on the pause card): "3 × 3! + 4 × 4! + ⋯ + 7 × 7! = ?" with "□! − □!" below (never "?!").
- "n! = 1 × 2 × ⋯ × n" stays on the asked and pause cards. Captions put a sentence-ending factorial in parentheses, so "!" never runs into other punctuation.
