# Builder brief: 2026-12-25-just-below-whole-power

Question `amc_practice_amc10_mock_test_template:c2-023` (AMC 10, level 4, no bank figure). 59 lines.
Prompt: What is the units digit of the greatest integer that is not larger than \((2+\sqrt3)^{2024}\)?
Choices A 1, B 2, C 3, D 4, E 5. Answer **C, 3**. Variant (4+√15)^2025 → **7**.
Core trick: add the conjugate power (2−√3)^n to get a whole number, find its units digit (cycle 2, 4, 4), subtract 1.
`verify.py` asserts everything. Hook: "which is bigger / guess first" (assigned). Sign-off "Keep exploring!".
Line numbers are 0-based within a scene.
Related but different video: `2026-12-22-root-three-twins` (factors of 2 in (1+√3)^2024 + (1−√3)^2024).

## Packaging
Title: "Think It's 4? (2+√3)^2024 Units Digit | AMC 10 Number Theory". Thumb hook: **"Fill This Box!"**
Pairs considered (title hook / thumb hook):
1. "Think It's 4? (2+√3)^2024 Units Digit" / "Fill This Box!" (chosen)
2. "(2+√3)^2024 Rounded Down: Last Digit?" / "Not 4!"
3. "1158 Digits, One Question: (2+√3)^2024" / "Which One?"
4. "Just Below a Whole Number: (2+√3)^2024" / "So Close!"
5. "A Tiny Twin Tames (2+√3)^2024" / "Add What?"
1 beats 2 because it keeps the search words "units digit" and names the trap, while the thumb asks for a different action; 4 and 5 give the method away.

## Global rules
- Colours all video: big twin 2+√3 green #0cc281, little twin 2−√3 purple #7b61ff, the twin sum dark #333333, traps red #ef4343.
- "Twin sum" on screen: T_n = (2+√3)^n + (2−√3)^n. The voice never says T; label it "twin sum" first, then T_n.
- Never show nines after the decimal point of any power (13.92…, 524173.99…), nor the words "just below", before `sol1-tiny` L2.
  In intro and question write the giant power only as a symbol, or as digit boxes with a "?" box before the decimal point.
- Never mark 3 or choice C as the answer before `sol1-finish` L3. The digit 4 is not marked right or wrong before L2 there.
- Decimals are never spoken; they are side notes on screen (3.73…, 0.27, 0.0000019). Use "≈" or "…", never "=".
- Variant: no 8 as a units digit before `variant-solve` L2, no 7 before L4.
- Maths ≥ 48 px, `\dfrac` not `\frac`, longest row ends before x = 1880, stage above y = 860.

## Scenes
**intro** L0: from frame 0 two big cards side by side, "2+√3" and "(2+√3)^10", under the question "Closer to a whole number?".
Each card lights on its words. No values on either card. L1: both cards pulse, "Guess!" pill.

**question** (full card, complete from the start of the scene): the prompt with (2+√3)^{2024} large, and choices 1, 2, 3, 4, 5.
L0: highlight the power. L1: highlight "units digit", then "greatest integer that is not larger than". L2: name line, nothing new.

**asked** L0: number line 3 to 4, dot at 2+√3 = 3.73… (73% of the way), arrow dropping left to 3. L1, first half: "3.73…" with ".73…" chopped off → 3; second half: a strip of grey blank digit boxes, "…", the last box "?" in green, then a decimal point and faint blank boxes. Pill "find this digit".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-twin** L0: 2+√3 card, then its mirror 2−√3; the sign is highlighted. L1: column addition: +√3 and −√3 struck, = 4.
L2: under each twin its square with the in-between row: (2+√3)² = 4 + 4√3 + 3 = 7 + 4√3; (2−√3)² = 4 − 4√3 + 3 = 7 − 4√3.
L3: +4√3 and −4√3 struck, = 14. L4: general row (2+√3)^n = p + q√3, (2−√3)^n = p − q√3, with ±q√3 struck,
then on "whole" the box "twin sum = 2p, a whole number".

**sol1-tiny** L0: 1 < √3 < 2, then 0 < 2−√3 < 1 (≈ 0.27).
L1: shrinking purple bars to scale for powers 1, 2, 3: 0.268, 0.072, 0.019 of a unit bar; note "never 0".
L2: row (2+√3)^n = twin sum − (2−√3)^n. Number line W−1 to W, dot a small way left of W (label the gap "tiny"; note "not to scale").
L3: back to the two intro cards: 2+√3 misses 4 by about 0.27; (2+√3)^10 ≈ 524173.999998 misses 524174 by about 0.000002 (tick on the second).
L4: arrow from the dot down to W−1; box "greatest integer = twin sum − 1" (keep it through sol1-finish).
L5: (2+√3)² = 7+4√3 ≈ 13.93, twin sum 14, chop → 13 = 14 − 1 ✓.

**sol1-rule** L0: "units digit of the twin sum for power 2024?". L1: with a = 2+√3, b = 2−√3: a+b = 4; ab = 2² − (√3)² = 4 − 3 = 1.
L2: 4·(aⁿ + bⁿ) = (a + b)(aⁿ + bⁿ). L3: expand: aⁿ⁺¹ + bⁿ⁺¹ + ab·aⁿ⁻¹ + ab·bⁿ⁻¹, colour the first pair "next", the second pair "one before", with ab = 1 written over ab.
L4: boxed rule "next = 4 × this − one before" (keep through sol1-list).

**sol1-list**: a table, power n on top (0 to 5), twin sum below: 2, 4, 14, 52, 194, 724.
L0: columns 0 and 1; under column 0 show (2+√3)^0 + (2−√3)^0 = 1 + 1. L1: 4·4 − 2 = 14, tick against the squares' sum.
L2: 4·14 − 4 = 52, 4·52 − 14 = 194, 4·194 − 52 = 724, each on its number. L3: units digits highlighted, brackets under (2, 4, 4) and (2, 4, 4).
L4: arrows from two neighbouring digits to the next one; the pair (2, 4) at n = 0, 1 and at n = 3, 4 glow alike. Units digits only: 4·4 − 2 = 14 → 4; 4·4 − 4 = 12 → 2; 4·2 − 4 = 4.

**sol1-finish** L0: 2024 = 3 × 674 + 2. L1: mini table remainder 0 → 2, 1 → 4, 2 → 4, remainder 2 lit; "twin sum = …4".
L2: number line …3 | …4 with the giant's dot just left of …4, "−1" arrow. L3: "4 − 1 = 3", choice C green, chime at the END of the line.

**sol2-cube** L0: (2+√3)³. L1: rows (7+4√3)(2+√3) = 14 + 7√3 + 8√3 + 12 = 26 + 15√3. L2: 26 + 15√3 = 1 + 25 + 15√3.
L3: = 1 + 5(5 + 3√3), with 5 + 3√3 in a rounded "block" box; note "block = whole + whole·√3".
L4: (1 + 5B)(1 + 5C) = 1 + 5B + 5C + 25BC = 1 + 5(B + C + 5BC); the last bracket is boxed "a block".

**sol2-power** L0: 3 × 674 = 2022; (2+√3)^2022 = 1 + 5 × block.
L1: 2022 + 2 = 2024, then (2+√3)^2024 = (1 + 5 × block)(7 + 4√3) = 7 + 4√3 + 5(c + d√3), "c, d whole numbers".
L2: twin row under it: 7 − 4√3 + 5(c − d√3); strike both pairs of √3 terms. L3: sum = 14 + 10c; "14" and "10c" each on their words.
L4: "…4", then 4 − 1 = 3, tick on C. L5: "When to pick it" card: "small power = 1 + 5 × block".

**traps**: red cards, one per line, each with its sum.
- L0 D "4": twin sum …4, the giant's dot just left of it. (Bank: used the whole number itself, no step down.)
- L1 E "5": 4 + 1 = 5, arrow pointing the wrong way, struck.
- L2 A "1": 2025 = 3 × 675, remainder 0 → twin sum …2, 2 − 1 = 1; "power 2025, not 2024".
- L3 B "2": 4 − 2 = 2; gap bracket "< 1", so one step only.
All are "what you'd get if" stories: don't call them common mistakes.

**variant**: card with (4+√15)^{2025}, the same question, changed numbers highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: 3 < √15 < 4 (9 < 15 < 16), so 0 < 4−√15 < 1. L1: sum 8; product 4² − 15 = 16 − 15 = 1.
L2: "next = 8 × this − one before"; table n = 0…3: 2, 8, 62 (= 8·8 − 2), 488 (= 8·62 − 8), each on its number.
L3: units digits 2, 8, 2, 8 with (2, 8) glowing twice; "odd power → 8". L4: 2025 odd → …8; 8 − 1 = 7, chime at the end.

**recap** L0: 2+√3 and 2−√3 joined by "+", → "whole number". L1: 0 < twin < 1, dot just below the sum, "−1" step.
L2: `<SignOff text="Keep exploring!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook "Fill This Box!" at 96 px. Figure: (2+√3)^{2024} very large; below it a strip of 4 or 5 grey blank digit boxes led by "…",
the last one big, red outline, with "?", followed by a decimal point. No digits after the point, no nines, no 3 or 4, no choices.
