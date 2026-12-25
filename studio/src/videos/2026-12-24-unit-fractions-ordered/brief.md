# Brief: 2026-12-24-unit-fractions-ordered (script only; Composition not built yet)
Question `amc_practice_amc8_mock_test_template:c2-796` (Level 5). Answer **9** (choice C, index 2). Variant (1/8) answer **7**.
Prompt (verbatim): "How many ordered pairs of positive whole numbers \((x, y)\) satisfy \(\frac{1}{x} + \frac{1}{y} = \frac{1}{6}\)?"
Choices: A 5, B 8, C 9, D 10, E 18. No figure in the bank. Parent `2026-11-16-unit-fractions-sixth` (TWIN): same equation with a ≤ b, answer 5.
**Everywhere: a → x, b → y** (labels, KaTeX, tags), and "a ≤ b" leaves the question card: the pairs are ORDERED. Hoses keep their names A and B.
Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y = 860.

## Colours (parent's)
Hose A / x = green #0cc281; hose B / y = violet #7b61ff; 6-strips blue #3c83f6; corner amber #f59f0a; found pairs #21c45d; traps #ef4343.

## Never before it is spoken
9 as a COUNT, ✓ on C, "5 + 4". (9 as a value of x in the test list and as a choice is fine.) No pair counter beyond "5 pairs" at sol1-test L8.
No pair such as (7, 42) before sol1-test L2: the parent's intro shows one, remove it. The nine divisors only at sol2-rect L8.
Variant: never the seven divisors or "7 pairs" before variant-answer L2 / L3.

## Scenes
- **intro** L1: Figure H (pool, two hoses, "6 hours" chip), "? h" on each hose, question card + choices from frame 0.
- **question** L2 mark "ordered pairs", "positive whole numbers"; L3 equation row glows; L4 pulse the choices.
- **asked** L1 tags "A: x hours", "B: y hours". L2 1/x, 1/y. L3 the equation. L4 (new) generic tiles (x, y) ⇄ (y, x), "2 different pairs", no numbers.
- **try1** pause card, countdown 5.
- **sol1-squeeze**: the parent's number line 1–14. L1 chip "first: x ≤ y, swap later". L2 grey out 1–6. L3 "1/x ≥ half of 1/6".
  L4 "1/12 → x ≤ 12", grey out 13–14. L5 7–12 pop.
- **sol1-test**: the parent's table (columns x | 1/6 − 1/x | y), one row per line L2–L7, 11 red.
  L8 (new) "5 pairs"; the rows 7, 8, 9, 10 get flipped twins (42, 7), (24, 8), (18, 9), (15, 10); (12, 12) flips onto itself, "same".
  L9 "5 + 4 =". L10 9, C ✓, chime at line end.
- **sol2-clear**: L1 the equation, "× 6xy" under each term. L2 terms become 6y, 6x, xy. L3 boxed "6x + 6y = xy".
- **sol2-rect** L1–L6: the parent's Figure R line for line, relabelled, ending in "(x − 6)(y − 6) = 36".
  L7 (new) "x − 6 = a divisor of 36", "y − 6 = its partner". L8 chips 1 2 3 4 6 9 12 18 36 appear as read, joined in partners
  (1–36, 2–18, 3–12, 4–9, 6 with itself); "9 divisors → 9 ordered pairs ✓". Drop the parent's "add six back" list.
- **traps** (one card per choice)
  - A 5 (L1): only the x ≤ y pairs, never swapped.
  - B 8 (L2): 4 × 2, (12, 12) forgotten (dashed empty slot).
  - D 10 (L3): 5 × 2, (12, 12) counted twice.
  - E 18 (L4): 9 × 2, but the 9 already contain every swap.
- **variant** L1–L2: Figure H as a tank, chip "8 hours", "How many ordered pairs? 1/x + 1/y = 1/8". No choices. **try2** same, countdown 5.
- **variant-answer**: L1 Figure R with 8-strips, "(x − 8)(y − 8) = 64". L2 chips 1 2 4 8 16 32 64. L3 "7 pairs", chime.
  L4 chip 4 and its partner 16 light, "+ 8" → (12, 24); "2/24 + 1/24 = 3/24 = 1/8 ✓".
- **recap** L1 the parent's first card. L2 "each divisor of the area → one ordered pair". L3 SignOff "Happy factoring!".
  Drop the parent's "Swap six for n" and "factor pair" cards (they count unordered pairs).

## Thumb
Hook "Can You Find All?" + big 1/x + 1/y = 1/6 (x green, y violet) with a ⇄ arrow over x and y. No numbers of hours, no 9, no pairs, no choices.
